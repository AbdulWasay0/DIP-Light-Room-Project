# PixelStudio | Crop Transform / Straighten
import math
from PIL import Image

# ------------------------------------------------------------------
# Start straighten
# Rotate around the center and zoom to hide empty corners.
# ------------------------------------------------------------------
def straighten(img, transform):
    # Apply transform to Pillow image img. Return the transformed image.
    straighten = float(transform.get("straighten", 0.0))
    if abs(straighten) > 0.05:
        iw, ih = img.size
        rad = math.radians(abs(straighten))
        zoom_fix = max(
            (iw * math.cos(rad) + ih * math.sin(rad)) / iw,
            (iw * math.sin(rad) + ih * math.cos(rad)) / ih,
        )
        # Rotate without expanding canvas, then scale up around center
        rotated = img.rotate(-straighten, resample=Image.Resampling.BICUBIC, expand=False)
        zw = max(1, int(round(iw * zoom_fix)))
        zh = max(1, int(round(ih * zoom_fix)))
        zoomed = rotated.resize((zw, zh), Image.Resampling.BICUBIC)
        left = (zw - iw) // 2
        top = (zh - ih) // 2
        img = zoomed.crop((left, top, left + iw, top + ih))
    return img
# End straighten
