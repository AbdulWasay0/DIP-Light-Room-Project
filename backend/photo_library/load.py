from PIL import Image, ImageOps
import io

# ------------------------------------------------------------------
# Load_image
# Open raw file bytes and return a PIL image object.
# ------------------------------------------------------------------
def load_image(raw):
    #After opening the image, apply EXIF orientation to ensure correct display
    with Image.open(io.BytesIO(raw)) as source:
        return ImageOps.exif_transpose(source)