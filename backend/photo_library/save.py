# Photo Library | Encode the edited pixels for a local browser download.
from PIL import Image
import io


# ------------------------------------------------------------------
# Start encode_image
# Use format_name and fractional quality to return encoded RGBA data and a MIME
# type.
# ------------------------------------------------------------------
def encode_image(rgba, format_name, quality):
    pil_out = Image.fromarray(rgba, mode="RGBA")
    buf = io.BytesIO()
    fmt = format_name.lower()
    q = max(10, min(100, int(round(quality * 100))))

    if fmt in ("image/jpeg", "image/jpg"):
        pil_out.convert("RGB").save(buf, format="JPEG", quality=q)
        media_type = "image/jpeg"
    elif fmt == "image/webp":
        pil_out.save(buf, format="WEBP", quality=q)
        media_type = "image/webp"
    else:
        pil_out.save(buf, format="PNG")
        media_type = "image/png"
    return buf.getvalue(), media_type
# End encode_image
