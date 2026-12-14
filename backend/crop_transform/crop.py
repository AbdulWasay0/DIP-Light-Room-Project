# PixelStudio | Crop Transform / Crop


# ------------------------------------------------------------------
# Start crop
# Convert normalized crop fractions to a bounded pixel rectangle.
# ------------------------------------------------------------------
def crop(img, transform):
    # Apply transform to Pillow image img. Return the transformed image.
    iw, ih = img.size
    crop = transform.get("crop") or {"x": 0.0, "y": 0.0, "w": 1.0, "h": 1.0}
    cx = max(0, int(round(float(crop.get("x", 0.0)) * iw)))
    cy = max(0, int(round(float(crop.get("y", 0.0)) * ih)))
    cw = max(1, min(iw - cx, int(round(float(crop.get("w", 1.0)) * iw))))
    ch = max(1, min(ih - cy, int(round(float(crop.get("h", 1.0)) * ih))))

    if cx != 0 or cy != 0 or cw != iw or ch != ih:
        img = img.crop((cx, cy, cx + cw, cy + ch))
    return img
# End crop
