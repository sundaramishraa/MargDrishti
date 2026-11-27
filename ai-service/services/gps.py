import re, json, shutil, subprocess

def _dms(v, ref):
    d = float(v[0]) + float(v[1]) / 60 + float(v[2]) / 3600
    return -d if ref in ("S", "W") else d

def from_image(pil_img):
    """GPS from EXIF if present (phone photos often have it)."""
    try:
        g = pil_img.getexif().get_ifd(0x8825)
        if g and 2 in g and 4 in g:
            return {"lat": round(_dms(g[2], g.get(1, "N")), 6), "lng": round(_dms(g[4], g.get(3, "E")), 6)}
    except Exception:
        pass
    return None

def from_video(path):
    """GPS from container metadata (ISO6709, e.g. iPhone .mov / many Android .mp4) via ffprobe, if installed."""
    if not shutil.which("ffprobe"):
        return None
    try:
        out = subprocess.run(["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", path], capture_output=True, text=True, timeout=20).stdout
        tags = json.loads(out).get("format", {}).get("tags", {})
        loc = tags.get("location") or tags.get("com.apple.quicktime.location.ISO6709")
        m = loc and re.match(r"([+-]\d+(?:\.\d+)?)([+-]\d+(?:\.\d+)?)", loc)
        if m:
            return {"lat": float(m.group(1)), "lng": float(m.group(2))}
    except Exception:
        pass
    return None
