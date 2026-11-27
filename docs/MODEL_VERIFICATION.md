# best.pt verification report

Run in a sandbox on 2026-11-23. **Status: VERIFIED to load and run; accuracy is WEAK.**

## Environment (exact versions tested)
Python 3.11 · PyTorch 2.14.1 (CPU) · torchvision 0.29.2 · Ultralytics 8.3.237 (same version that trained the model) · OpenCV headless · CPU only.

## 1. Load test — PASSED
`YOLO("models/best.pt")` loaded without errors. Task `detect`, 11,135,987 parameters (YOLOv8s-class), **1 class: `{0: '0'}`**.
The class is literally named `"0"`; the AI service maps it to `pothole`.

## 2. Single-image inference — PASSED
Image: public sample photo of a water-filled pothole (612×408), via the service's own `model.predict()`.

| conf threshold | detections | details |
|---|---|---|
| 0.25 (service default) | 1 | class pothole, **confidence 0.5686**, bbox [55.5, 123.6, 554.5, 254.3] |
| 0.10 | 2 | the same box, plus a low-confidence 0.1612 box inside it (duplicate-like) |

Visual check: the box covers the pothole correctly but is loose (it includes cracked asphalt around the rim). ~230–350 ms per image on CPU.

## 3. Accuracy check on labelled data — measured, and it is WEAK
150 random images from the public "Pothole Dataset" (IVCNZ 2020, 1,243 YOLO-labelled images), IoU ≥ 0.5 matching:

| conf | GT boxes | TP | FP | FN | precision | recall | images with ≥1 correct hit |
|---|---|---|---|---|---|---|---|
| 0.25 | 509 | 163 | 163 | 346 | **0.50** | **0.32** | 100 / 150 (67%) |
| 0.10 | 509 | 181 | 275 | 328 | 0.40 | 0.36 | 109 / 150 (73%) |

This agrees with the metrics stored inside the weights (precision 0.59, recall 0.33, mAP50 0.39). Caveat: I do not know whether this dataset overlaps the model's training data, so real-world Delhi performance could be worse.
**Interpretation:** the model finds roughly one in three potholes and about half its detections are wrong. Fine for a demo with human verification (the app's design), not for unattended decisions. Fine-tune on Delhi road images to improve it.

## 4. Service end-to-end — PASSED
FastAPI `/health` → `model_loaded: true`. `POST /detect/image` returned 1 pothole + annotated JPEG. `POST /detect/video` processed a 60-frame test video, returned an annotated MP4 (served at `/outputs/...`).
**Video counting caveat:** a stitched test video of 3 different photos (9 detections in total) produced 7 "unique potholes": the heuristic tracker merged 2 pairs at the hard scene cuts. Real continuous footage has no hard cuts, but the count is an estimate; validate on real dashcam video.

## 5. Not tested
Real Delhi road imagery · GPU · video GPS metadata extraction (needs `ffprobe` + a GPS-tagged file) · very large videos.

## Reproduce
`cd ai-service && python tests/verify_model.py [your_image.jpg]` (downloads the public sample if no image is given).
