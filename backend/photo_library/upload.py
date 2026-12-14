import uuid
import io
import base64
from PIL import Image
from flask import abort
from photo_library.load import load_image
from photo_library.management import store_image


# ------------------------------------------------------------------
# Upload image and generate a lightweight thumbnail for the filmstrip.
# ------------------------------------------------------------------
# Upload image
def upload_image(file):
    if not file:
        abort(400, description="Choose an image first.")
    raw = file.read()
    # Check if the file is a valid image and load it
    try:
        pil_img = load_image(raw)
    except (ValueError, OSError, Image.DecompressionBombError):
        abort(400, description="Unable to decode this image.")

    # Generate lightweight filmstrip thumbnail (max 160px)
    thumb = pil_img.copy()
    thumb.thumbnail((160, 160), Image.Resampling.LANCZOS)
    if thumb.mode != "RGB":
        thumb = thumb.convert("RGB")
    #Temporary buffer to hold the thumbnail image in memory
    t_buf = io.BytesIO()
    thumb.save(t_buf, format="JPEG", quality=80)
    thumb_url = "data:image/jpeg;base64," + base64.b64encode(t_buf.getvalue()).decode("ascii")

    #Image identifier for storage and retrieval
    image_id = f"img_{uuid.uuid4().hex[:12]}"
    store_image(image_id, pil_img.convert("RGBA"))

    return {
        "id": image_id, "name": file.filename or "untitled",
        "format": file.content_type or "image/png", "size": len(raw),
        "width": pil_img.width, "height": pil_img.height, "thumbnailUrl": thumb_url,
    }