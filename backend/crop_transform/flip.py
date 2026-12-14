# PixelStudio | Crop Transform / Flip
from PIL import Image

# ------------------------------------------------------------------
# Start flip
# Mirror horizontal and vertical axes independently.
# ------------------------------------------------------------------
def flip(img, transform):
    # Apply transform to Pillow image img. Return the transformed image.
    if transform.get("flipH"):
        img = img.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    if transform.get("flipV"):
        img = img.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    return img
# End flip
