# Photo Library | The signed cookie holds an owner ID, never the photo itself.
import secrets
from time import monotonic
from threading import RLock
from flask import abort, session, current_app

images = {}
lock = RLock()


# Start expire_images
def expire_images():
    # Called under the lock. Release idle hosted originals after 30 minutes.
    if current_app.config.get("SESSION_COOKIE_SECURE"):
        cutoff = monotonic() - 1800
        for key, (_, last_used) in list(images.items()):
            if last_used < cutoff:
                del images[key]
# End expire_images


# Start store_image
def store_image(image_id, image):
    # Associate the decoded image with this browser and its last access time.
    owner = session.setdefault("library", secrets.token_hex(16))
    with lock:
        expire_images()
        images[owner, image_id] = image, monotonic()
# End store_image


# Start image_count
def image_count():
    # Only count the current visitor's originals.
    with lock:
        expire_images()
        return sum(owner == session.get("library") for owner, _ in images)
# End image_count


# Start get_image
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


# Start remove_image
def remove_image(image_id):
    # Release the original for image_id and return its deletion receipt.
    with lock:
        images.pop((session.get("library"), image_id), None)
    return {"deleted": image_id}
# End remove_image


# Start clear_library
def clear_library():
    # Release only this browser's originals.
    with lock:
        for key in list(images):
            if key[0] == session.get("library"):
                del images[key]
    return {"cleared": True}
# End clear_library
