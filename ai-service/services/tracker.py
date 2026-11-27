"""Lightweight cross-frame de-duplication so one pothole seen in many frames counts once.
Heuristic: greedy matching by IoU or centre distance (the camera moves, so boxes drift)."""
import math

def iou(a, b):
    x1, y1, x2, y2 = max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3])
    inter = max(0, x2 - x1) * max(0, y2 - y1)
    u = (a[2]-a[0])*(a[3]-a[1]) + (b[2]-b[0])*(b[3]-b[1]) - inter
    return inter / u if u > 0 else 0.0

def centre(b):
    return ((b[0]+b[2])/2, (b[1]+b[3])/2)

class Tracker:
    def __init__(self, frame_diag, max_gap_frames, dist_frac=0.12, min_iou=0.2):
        self.tracks, self.next_id = [], 1
        self.max_dist, self.max_gap, self.min_iou = frame_diag * dist_frac, max_gap_frames, min_iou

    def update(self, dets, frame_idx, t):
        """dets: list of {confidence, bbox}. Returns the track id assigned to each det."""
        used, ids = set(), []
        for d in dets:
            best, best_score = None, None
            for tr in self.tracks:
                if tr["id"] in used or frame_idx - tr["last"] > self.max_gap:
                    continue
                dist = math.dist(centre(d["bbox"]), centre(tr["bbox"]))
                ov = iou(d["bbox"], tr["bbox"])
                if ov >= self.min_iou or dist <= self.max_dist:
                    score = dist - ov * self.max_dist  # lower is better
                    if best_score is None or score < best_score:
                        best, best_score = tr, score
            if best is None:
                best = {"id": self.next_id, "hits": 0, "conf": 0.0}
                self.next_id += 1
                self.tracks.append(best)
            best.update(bbox=d["bbox"], last=frame_idx)
            best["hits"] += 1
            if d["confidence"] >= best["conf"]:
                best.update(conf=d["confidence"], best_bbox=d["bbox"], best_frame=frame_idx, best_t=t)
            used.add(best["id"]); ids.append(best["id"])
        return ids

    def confirmed(self, min_hits):
        return [t for t in self.tracks if t["hits"] >= min_hits]
