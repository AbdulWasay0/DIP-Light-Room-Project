# PixelStudio | Crop Transform / Rotation
from PIL import Image

# ------------------------------------------------------------------
# Start rotation
# Convert clockwise quarter turns to Pillow transpose operations.
# ------------------------------------------------------------------
def rotation(img, rot90):
    # PIL rotate is counter-clockwise; UI rotate90 is clockwise
    # Apply rot90 to Pillow image img. Return the transformed image.
    if rot90 == 90:
        img = img.transpose(Image.Transpose.ROTATE_270)
    elif rot90 == 180:
        img = img.transpose(Image.Transpose.ROTATE_180)
    elif rot90 == 270:
        img = img.transpose(Image.Transpose.ROTATE_90)
    return img
# End rotation
