from flask import Response
from photo_library.save import encode_image
from pipeline import process_image_pipeline


# ------------------------------------------------------------------
# Process the final image at full requested resolution.
# Return the encoded image and dimensions for downloading.
# ------------------------------------------------------------------
def export_image(image, data):
    result = process_image_pipeline(image, data["params"], max_preview_dim=None)
    content, mime = encode_image(result["rgba"], data.get("format", "image/png"), data.get("quality", 0.92))
    return Response(content, mimetype=mime, headers={
        "X-Output-Width": str(result["width"]),
        "X-Output-Height": str(result["height"]),
    })