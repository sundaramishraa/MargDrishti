import os, uuid, shutil, subprocess, tempfile, base64
import cv2
from . import model
from .tracker import Tracker
from .gps import from_video

OUTPUT_DIR = os.getenv("OUTPUT_DIR", os.path.join(os.path.dirname(os.path.dirname(__file__)), "outputs"))
SAMPLE_INTERVAL_S = float(os.getenv("VIDEO_SAMPLE_INTERVAL_S", "0.25"))  # run YOLO every N seconds
MAX_SECONDS = float(os.getenv("VIDEO_MAX_SECONDS", "120"))
MIN_HITS = int(os.getenv("VIDEO_MIN_HITS", "2"))  # a pothole must appear in >=2 sampled frames to count
os.makedirs(OUTPUT_DIR, exist_ok=True)

def _draw(frame, dets, scale):
    for d in dets:
        x1, y1, x2, y2 = [int(v * scale) for v in d["bbox"]]
        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 2)
        cv2.putText(frame, f"P{d['track']} {d['confidence']:.2f}", (x1, max(14, y1 - 5)), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 255), 2)

def process(path):
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        raise ValueError("Could not open video")
    fps = cap.get(cv2.CAP_PROP_FPS) or 25.0
    w, h = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    if not w or not h:
        raise ValueError("Invalid video dimensions")
    stride = max(1, round(fps * SAMPLE_INTERVAL_S))
    scale = min(1.0, 1280 / w)
    ow, oh = int(w * scale) // 2 * 2, int(h * scale) // 2 * 2
    raw = os.path.join(tempfile.gettempdir(), f"{uuid.uuid4().hex}_raw.mp4")
    writer = cv2.VideoWriter(raw, cv2.VideoWriter_fourcc(*"mp4v"), fps, (ow, oh))
    tracker = Tracker((w**2 + h**2) ** 0.5, max_gap_frames=stride * 4)
    summary, current, idx, sampled = [], [], 0, 0
    while True:
        ok, frame = cap.read()
        if not ok or idx / fps > MAX_SECONDS:
            break
        if idx % stride == 0:
            dets = model.predict(frame)  # raises ModelUnavailable if weights failed to load
            ids = tracker.update(dets, idx, idx / fps)
            current = [{**d, "track": i} for d, i in zip(dets, ids)]
            sampled += 1
            if dets:
                summary.append({"frame": idx, "time_s": round(idx / fps, 2), "count": len(dets)})
        out = cv2.resize(frame, (ow, oh)) if scale < 1 else frame
        _draw(out, current, scale)  # boxes persist until the next sampled frame
        writer.write(out)
        idx += 1
    cap.release(); writer.release()
    if sampled == 0:
        raise ValueError("Video has no readable frames")
    min_hits = MIN_HITS if sampled >= 4 else 1
    tracks = tracker.confirmed(min_hits)

    # Extract real video frames/crops for each confirmed pothole track
    crops = {}
    cap_crop = cv2.VideoCapture(path)
    if cap_crop.isOpened():
        for t in tracks:
            f_num = t.get("best_frame", 0)
            cap_crop.set(cv2.CAP_PROP_POS_FRAMES, f_num)
            r_ok, r_frame = cap_crop.read()
            if r_ok and r_frame is not None:
                fh, fw = r_frame.shape[:2]
                bx = t.get("best_bbox", [0, 0, fw, fh])
                x1, y1, x2, y2 = [int(v) for v in bx]
                ann = r_frame.copy()
                cv2.rectangle(ann, (x1, y1), (x2, y2), (0, 0, 255), max(2, fw // 400))
                cv2.putText(ann, f"POTH-{t['id']} {t['conf']:.2f}", (x1, max(20, y1 - 6)), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 255), 2)
                pad_x = int(max(30, (x2 - x1) * 0.25))
                pad_y = int(max(30, (y2 - y1) * 0.25))
                cx1 = max(0, x1 - pad_x)
                cy1 = max(0, y1 - pad_y)
                cx2 = min(fw, x2 + pad_x)
                cy2 = min(fh, y2 + pad_y)
                crop_mat = ann[cy1:cy2, cx1:cx2] if (cx2 > cx1 and cy2 > cy1) else ann
                if crop_mat.shape[1] > 640:
                    ch_new = int(crop_mat.shape[0] * (640 / crop_mat.shape[1]))
                    crop_mat = cv2.resize(crop_mat, (640, ch_new))
                ok_enc, buf = cv2.imencode(".jpg", crop_mat, [cv2.IMWRITE_JPEG_QUALITY, 85])
                if ok_enc:
                    crops[t["id"]] = f"data:image/jpeg;base64,{base64.b64encode(buf).decode()}"
        cap_crop.release()

    name = f"{uuid.uuid4().hex}.mp4"; final = os.path.join(OUTPUT_DIR, name)
    if shutil.which("ffmpeg"):  # re-encode to H.264 so browsers can play it
        r = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", final], timeout=600)
        if r.returncode != 0: shutil.move(raw, final)
        elif os.path.exists(raw): os.remove(raw)
    else:
        shutil.move(raw, final)
    return {
        "width": w, "height": h, "fps": round(fps, 2), "frames_sampled": sampled, "sample_interval_s": SAMPLE_INTERVAL_S,
        "total_unique_potholes": len(tracks),
        "detections": [
            {
                "class": "pothole",
                "track_id": t["id"],
                "confidence": round(t["conf"], 4),
                "bbox": t["best_bbox"],
                "frame": t["best_frame"],
                "time_s": round(t["best_t"], 2),
                "hits": t["hits"],
                "crop_b64": crops.get(t["id"])
            }
            for t in tracks
        ],
        "frame_summary": summary[:400], "annotated_video_path": f"/outputs/{name}", "gps": from_video(path),
        "note": "Unique counts use a heuristic tracker and should be verified by inspection."
    }
