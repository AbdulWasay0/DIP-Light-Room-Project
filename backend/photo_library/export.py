# Photo Library | Render at full resolution, preserving requested output dimensions.
from flask import Response
from photo_library.save import encode_image
from pipeline import process_image_pipeline


# ------------------------------------------------------------------
# Start export_image
# Render image with the settings in data and return encoded bytes with size
# headers.
# ------------------------------------------------------------------
def export_image(image, data):
    result = process_image_pipeline(image, data["params"], max_preview_dim=None)
    content, mime = encode_image(result["rgba"], data.get("format", "image/png"), data.get("quality", 0.92))
    return Response(content, mimetype=mime, headers={
        "X-Output-Width": str(result["width"]),
        "X-Output-Height": str(result["height"]),
    })
# End export_image
