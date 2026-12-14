# PixelStudio | Crop Transform / Geometry
import numpy as np
from PIL import Image
from crop_transform.flip import flip
from crop_transform.rotation import rotation
from crop_transform.straighten import straighten
from crop_transform.crop import crop
from crop_transform.resize import resize

# ------------------------------------------------------------------
# Start render_transformed_rgba
# Crop & Transform. Scale the preview first, then apply orientation, crop and
# resize.
# ------------------------------------------------------------------
def render_transformed_rgba(
    pil_img: Image.Image,
    transform: dict,
    max_preview_dim: int = None,
    skip_crop: bool = False,
) -> np.ndarray:
    # max_preview_dim caps the long side. skip_crop exposes the entire frame for the overlay.
    # Orient pil_img using transform. Return a byte array, optionally before cropping.
    src_w, src_h = pil_img.size
    rot90 = ((int(transform.get("rotate90", 0)) % 360) + 360) % 360
    rot_w = src_h if rot90 in (90, 270) else src_w
    rot_h = src_w if rot90 in (90, 270) else src_h

    scale = 1.0
    if max_preview_dim and max(rot_w, rot_h) > max_preview_dim:
        scale = max_preview_dim / float(max(rot_w, rot_h))

    img = pil_img
    if scale < 1.0:
        sw = max(1, int(round(src_w * scale)))
        sh = max(1, int(round(src_h * scale)))
        img = img.resize((sw, sh), Image.Resampling.LANCZOS)

    img = flip(img, transform)

    img = rotation(img, rot90)

    img = straighten(img, transform)

    if skip_crop:
        return np.array(img.convert("RGBA"), dtype=np.uint8)

    img = crop(img, transform)

    img = resize(img, transform, max_preview_dim)

    return np.array(img.convert("RGBA"), dtype=np.uint8)
# End render_transformed_rgba
