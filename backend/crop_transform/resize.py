# PixelStudio | Crop Transform / Resize
from PIL import Image

# ------------------------------------------------------------------
# Start resize
# Use Lanczos resampling and limit only the preview dimensions.
# ------------------------------------------------------------------
def resize(img, transform, max_preview_dim):
    # max_preview_dim caps the long side. skip_crop exposes the entire frame for the overlay.
    # Apply transform, max_preview_dim to Pillow image img. Return the transformed image.
    rw = transform.get("resizeW")
    rh = transform.get("resizeH")
    if rw and rh and int(rw) > 0 and int(rh) > 0:
        if max_preview_dim:
            r_scale = min(1.0, max_preview_dim / float(max(int(rw), int(rh))))
            fw = max(1, int(round(int(rw) * r_scale)))
            fh = max(1, int(round(int(rh) * r_scale)))
        else:
            fw, fh = int(rw), int(rh)
        if (fw, fh) != img.size:
            img = img.resize((fw, fh), Image.Resampling.LANCZOS)
    return img
# End resize
