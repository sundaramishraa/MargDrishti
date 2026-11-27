"""Verify best.pt on YOUR machine:  python tests/verify_model.py [path/to/pothole.jpg]
Loads the weights, runs real inference, prints classes / confidences / boxes. Exit code 0 = verified."""
import os, sys, urllib.request
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAMPLE = "https://raw.githubusercontent.com/SanaulMalik/SherlockHoles/master/images/ph.jpg"  # public sample pothole photo

def main():
    from services import model
    import cv2
    model.load(); st = model.status(); print("model status:", st)
    if not st["model_loaded"]:
        print("FAILED to load model:", st["error"]); return 1
    path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "sample_pothole.jpg")
    if not os.path.exists(path):
        print("downloading sample image ..."); urllib.request.urlretrieve(SAMPLE, path)
    img = cv2.imread(path)
    if img is None: print("cannot read image", path); return 1
    dets = model.predict(img)
    print(f"image {path} {img.shape[1]}x{img.shape[0]} -> {len(dets)} detection(s) at conf>={model.CONF}")
    for d in dets: print("  ", d)
    out = os.path.splitext(path)[0] + "_annotated.jpg"
    for d in dets:
        x1, y1, x2, y2 = map(int, d["bbox"]); cv2.rectangle(img, (x1, y1), (x2, y2), (0, 0, 255), 2)
    cv2.imwrite(out, img); print("annotated image written to", out)
    print("RESULT:", "VERIFIED (model loads and detects)" if dets else "model loads but detected nothing on this image")
    return 0 if dets else 2

if __name__ == "__main__": sys.exit(main())
