# Editing History and live preview | Replay any selected snapshot from the untouched original.
import io
import base64
from PIL import Image
from pipeline import process_image_pipeline
from crop_transform.geometry import render_transformed_rgba


# ------------------------------------------------------------------
# Start _rgba_to_base64_png
# Losslessly encode the RGBA array and return a PNG data URL for the browser.
# ------------------------------------------------------------------
def _rgba_to_base64_png(rgba) -> str:
    img = Image.fromarray(rgba, mode="RGBA")
    buf = io.BytesIO()
    img.save(buf, format="PNG", compress_level=1)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii")
# End _rgba_to_base64_png


# ------------------------------------------------------------------
# Start render_preview
# Replay the settings in data on image and return histogram bins and preview
# URLs.
# ------------------------------------------------------------------
def render_preview(image, data):
    params = data["params"]
    limit = data.get("maxPreviewDim", 1100)
    skip = data.get("skipCrop", False)
    result = process_image_pipeline(image, params, limit, skip, True)
    result["imageDataUrl"] = _rgba_to_base64_png(result.pop("rgba"))
    if data.get("compareMode"):
        original = render_transformed_rgba(image, params.get("transform", {}), limit, skip)
        result["originalDataUrl"] = _rgba_to_base64_png(original)
    return result
# End render_preview
