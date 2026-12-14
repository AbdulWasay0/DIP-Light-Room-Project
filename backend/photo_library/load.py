# Photo Library | Decode the uploaded bytes and honor the camera orientation.
from PIL import Image, ImageOps
import io


# ------------------------------------------------------------------
# Start load_image
# Open raw file bytes, apply EXIF orientation and return a detached Pillow
# image.
# ------------------------------------------------------------------
def load_image(raw):
    with Image.open(io.BytesIO(raw)) as source:
        return ImageOps.exif_transpose(source)
# End load_image
