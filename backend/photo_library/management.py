# Photo Library | The signed cookie holds an owner ID, never the photo itself.
import secrets
from time import monotonic
from threading import RLock
from flask import abort, session, current_app

images = {}
lock = RLock()


# ------------------------------------------------------------------
# Start expire_images
# Called under the lock. Release idle hosted originals after 30 minutes.
# ------------------------------------------------------------------
def expire_images():
    if current_app.config.get("SESSION_COOKIE_SECURE"):
        cutoff = monotonic() - 1800
        for key, (_, last_used) in list(images.items()):
            if last_used < cutoff:
                del images[key]
# End expire_images


# ------------------------------------------------------------------
# Start store_image
# Associate the decoded image with this browser and its last access time.
# ------------------------------------------------------------------
def store_image(image_id, image):
    owner = session.setdefault("library", secrets.token_hex(16))
    with lock:
        expire_images()
        images[owner, image_id] = image, monotonic()
# End store_image


# ------------------------------------------------------------------
# Start image_count
# Only count the current visitor's originals.
# ------------------------------------------------------------------
def image_count():
    with lock:
        expire_images()
        return sum(owner == session.get("library") for owner, _ in images)
# End image_count


# ------------------------------------------------------------------
# Start get_image
# Find the original by ID for this browser and refresh its last access time.
# ------------------------------------------------------------------
def get_image(image_id):
    # A restart clears RAM, so an old tab may refer to a missing original.
    # Find image_id in memory and return its original Pillow image or a 404.
    key = (session.get("library"), image_id)
    with lock:
        expire_images()
        if key not in images:
            abort(404, description="Image missing. Import it again.")
        image, _ = images[key]
        images[key] = image, monotonic()
        return image
# End get_image


# ------------------------------------------------------------------
# Start remove_image
# Release the original for image_id and return its deletion receipt.
# ------------------------------------------------------------------
def remove_image(image_id):
    with lock:
        images.pop((session.get("library"), image_id), None)
    return {"deleted": image_id}
# End remove_image


# ------------------------------------------------------------------
# Start clear_library
# Release only this browser's originals.
# ------------------------------------------------------------------
def clear_library():
    with lock:
        for key in list(images):
            if key[0] == session.get("library"):
                del images[key]
    return {"cleared": True}
# End clear_library
