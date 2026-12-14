# PixelStudio | Local Flask API used by all nine editor pages.
from pathlib import Path
import socket
import os
import secrets
import json
from flask import Flask, request, abort
from werkzeug.exceptions import HTTPException
from photo_library.management import image_count, get_image, remove_image, clear_library
from photo_library.upload import upload_image
from photo_library.export import export_image
from editing_history.preview import render_preview
from crop_transform.dimensions import dimensions, change_size, aspect_crop
from light.tone_curve import build_curve_lut
from presets.apply import DEFAULTS, PRESETS, apply_preset

root = Path(__file__).resolve().parent
app = Flask(__name__, static_folder=str(root.parent / "frontend/build"), static_url_path="")
app.json.sort_keys = False
app.config.update(
    SECRET_KEY=os.environ.get("SECRET_KEY") or secrets.token_hex(32),
    SESSION_COOKIE_SECURE=bool(os.environ.get("RENDER")),
    SESSION_COOKIE_SAMESITE="Lax",
)
if os.environ.get("RENDER"):
    app.config["MAX_CONTENT_LENGTH"] = 26 * 1024 * 1024
catalog = json.loads((root / "advanced_dip/catalog.json").read_text(encoding="utf8"))


# ------------------------------------------------------------------
# Start editor
# Serve the compiled editor HTML from the local build directory.
# ------------------------------------------------------------------
@app.get("/")
def editor():
    return app.send_static_file("index.html")
# End editor


# ------------------------------------------------------------------
# Start error_response
# Translate a Flask HTTP error into a JSON detail and its original status code.
# ------------------------------------------------------------------
@app.errorhandler(HTTPException)
def error_response(error):
    return {"detail": error.description}, error.code
# End error_response


# ------------------------------------------------------------------
# Start health
# Count resident originals and return the local engine status.
# ------------------------------------------------------------------
@app.get("/api/health")
def health():
    return {"status": "ok", "engine": "python", "imagesLoaded": image_count()}
# End health


# ------------------------------------------------------------------
# Start settings
# Precompute all eight sets once per editor load so preset clicks stay instant.
# ------------------------------------------------------------------
@app.get("/api/editor")
def settings():
    # Return the catalog, defaults and independent parameter sets for the Presets page.
    presets = [dict(id=p["id"], name=p["name"], description=p["description"],
                    params=apply_preset(p)) for p in PRESETS]
    return dict(defaults=DEFAULTS, presets=presets, catalog=catalog)
# End settings


# ------------------------------------------------------------------
# Start curve
# Interpolate the posted control points and return 256 levels for the SVG graph.
# ------------------------------------------------------------------
@app.post("/api/curve")
def curve():
    return build_curve_lut(request.get_json()["points"]).tolist()
# End curve


# ------------------------------------------------------------------
# Start geometry
# Read source dimensions and transform controls. Return displayed sizes or a
# requested edit patch.
# ------------------------------------------------------------------
@app.post("/api/geometry")
def geometry():
    data = request.get_json()
    transform = data["transform"]
    dims = dimensions(data["width"], data["height"], transform)
    if "aspect" in data:
        return aspect_crop(dims, transform, data["aspect"])
    if "axis" in data:
        return change_size(dims, transform, data["axis"], data["value"])
    return dims
# End geometry


# ------------------------------------------------------------------
# Start upload
# Pass the multipart file to the library and return thumbnail metadata.
# ------------------------------------------------------------------
@app.post("/api/images/upload")
def upload():
    return upload_image(request.files.get("file"))
# End upload


app.add_url_rule("/api/images/<image_id>", view_func=remove_image, methods=["DELETE"])
app.add_url_rule("/api/images", view_func=clear_library, methods=["DELETE"])


# ------------------------------------------------------------------
# Start edit_request
# Read JSON and return the validated settings envelope, rejecting missing
# parameters.
# ------------------------------------------------------------------
def edit_request():
    data = request.get_json()
    if not isinstance(data, dict) or not isinstance(data.get("params"), dict):
        abort(400, description="Expected editor parameters.")
    return data
# End edit_request


# ------------------------------------------------------------------
# Start process
# Look up image_id and return its rendered preview and histogram data.
# ------------------------------------------------------------------
@app.post("/api/images/<image_id>/process")
def process(image_id):
    return render_preview(get_image(image_id), edit_request())
# End process


# ------------------------------------------------------------------
# Start export
# Look up image_id and return the requested full-size file response.
# ------------------------------------------------------------------
@app.post("/api/images/<image_id>/export")
def export(image_id):
    return export_image(get_image(image_id), edit_request())
# End export


if __name__ == "__main__":
    # Windows can allow a second Flask listener to share a port and split the library.
    with socket.socket() as probe:
        if probe.connect_ex(("127.0.0.1", 8100)) == 0:
            print("Port 8100 is in use. Check http://127.0.0.1:8100/api/health before starting another backend.")
            raise SystemExit(0)
    app.run(host="127.0.0.1", port=8100, threaded=True)
