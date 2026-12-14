# Photo Library | One in-memory library per local Flask process.
from flask import abort

images = {}


# Start get_image
def get_image(image_id):
    # A restart clears RAM, so an old tab may refer to a missing original.
    # Find image_id in memory and return its original Pillow image or a 404.
    if image_id not in images:
        abort(404, description="Image missing. Import it again.")
    return images[image_id]
# End get_image


# Start remove_image
def remove_image(image_id):
    # Release the original for image_id and return its deletion receipt.
    images.pop(image_id, None)
    return {"deleted": image_id}
# End remove_image


# Start clear_library
def clear_library():
    # Release all resident originals and return a confirmation.
    images.clear()
    return {"cleared": True}
# End clear_library
