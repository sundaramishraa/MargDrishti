import io, os, base64, tempfile, time, glob
import cv2, numpy as np
from fastapi import APIRouter, UploadFile, File, HTTPException
from PIL import Image, ImageOps, UnidentifiedImageError
from services import model
from services import video as video_svc
from services.gps import from_image

router = APIRouter()
MAX_IMAGE = 20 * 1024 * 1024
MAX_VIDEO = int(os.getenv("MAX_VIDEO_BYTES", 100 * 1024 * 1024))

def _cleanup():
    for f in glob.glob(os.path.join(video_svc.OUTPUT_DIR, "*.mp4")):
        if time.time() - os.path.getmtime(f) > 3600:
            try: os.remove(f)
            except OSError: pass

@router.post("/detect/image")
async def detect_image(file: UploadFile = File(...)):
    data = await file.read()
    if len(data) > MAX_IMAGE:
        raise HTTPException(413, "Image too large")
    try:
        pil = ImageOps.exif_transpose(Image.open(io.BytesIO(data)))
        gps = from_image(Image.open(io.BytesIO(data)))  # read EXIF from the untouched file
        rgb = np.array(pil.convert("RGB"))
    except (UnidentifiedImageError, OSError):
        raise HTTPException(400, "Unreadable image")
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
    try:
        dets = model.predict(bgr)
    except model.ModelUnavailable as e:
        raise HTTPException(503, f"AI model unavailable: {e}")
    ann = bgr.copy()
    for i, d in enumerate(dets, 1):
        x1, y1, x2, y2 = map(int, d["bbox"])
        cv2.rectangle(ann, (x1, y1), (x2, y2), (0, 0, 255), max(2, bgr.shape[1] // 400))
        cv2.putText(ann, f"{i}: {d['confidence']:.2f}", (x1, max(18, y1 - 6)), cv2.FONT_HERSHEY_SIMPLEX, max(0.5, bgr.shape[1] / 1600), (0, 0, 255), 2)
    ok, buf = cv2.imencode(".jpg", ann, [cv2.IMWRITE_JPEG_QUALITY, 88])
    return {"width": bgr.shape[1], "height": bgr.shape[0], "total_potholes": len(dets), "detections": dets,
            "annotated_image_b64": base64.b64encode(buf).decode(), "gps": gps}

@router.post("/detect/video")
async def detect_video(file: UploadFile = File(...)):
    _cleanup()
    data = await file.read()
    if len(data) > MAX_VIDEO:
        raise HTTPException(413, "Video too large")
    with tempfile.NamedTemporaryFile(suffix=".mp4", delete=False) as t:
        t.write(data); path = t.name
    try:
        return video_svc.process(path)
    except model.ModelUnavailable as e:
        raise HTTPException(503, f"AI model unavailable: {e}")
    except ValueError as e:
        raise HTTPException(400, str(e))
    finally:
        try: os.remove(path)
        except OSError: pass
