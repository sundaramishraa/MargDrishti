"""Loads the real YOLO weights (models/best.pt) once and exposes predict(). Never fabricates detections."""
import os, threading
from pathlib import Path

MODEL_PATH = Path(os.getenv("MODEL_PATH", Path(__file__).resolve().parent.parent / "models" / "best.pt"))
# The supplied model has low recall (val recall ~0.33), so the default threshold is deliberately low.
CONF = float(os.getenv("CONF_THRESHOLD", "0.25"))
IOU = float(os.getenv("IOU_THRESHOLD", "0.45"))
IMGSZ = int(os.getenv("IMG_SIZE", "640"))

class ModelUnavailable(RuntimeError):
    pass

_model = None
_error = None
_lock = threading.Lock()

def load():
    global _model, _error
    try:
        from ultralytics import YOLO
        _model = YOLO(str(MODEL_PATH))
        _error = None
    except Exception as e:  # keep the service alive; callers get a clear error
        _model, _error = None, f"{type(e).__name__}: {e}"

def status():
    names = dict(_model.names) if _model is not None else {}
    return {"model_loaded": _model is not None, "error": _error, "model_path": str(MODEL_PATH), "classes": names, "conf_threshold": CONF}

def predict(frame_bgr):
    """frame_bgr: HxWx3 uint8 numpy array. Returns [{class, confidence, bbox:[x1,y1,x2,y2]}]."""
    if _model is None:
        raise ModelUnavailable(_error or "Model not loaded")
    with _lock:
        r = _model.predict(frame_bgr, conf=CONF, iou=IOU, imgsz=IMGSZ, verbose=False)[0]
    out = []
    for xyxy, c, k in zip(r.boxes.xyxy.tolist(), r.boxes.conf.tolist(), r.boxes.cls.tolist()):
        name = str(_model.names.get(int(k), "pothole"))
        out.append({"class": "pothole" if name.isdigit() else name,  # trained class is literally named "0"
                    "confidence": round(float(c), 4), "bbox": [round(v, 1) for v in xyxy]})
    return out
