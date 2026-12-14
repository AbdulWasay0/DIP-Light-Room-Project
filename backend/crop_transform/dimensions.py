# Crop & Transform and Export | Compute pixel dimensions without rendering a full image.
import math


# ------------------------------------------------------------------
# Start dimensions
# Use source width, height and transform to return rotated, cropped and output
# sizes.
# ------------------------------------------------------------------
def dimensions(width, height, transform):
    if transform.get("rotate90", 0) % 180 == 90:
        width, height = height, width
    crop = transform.get("crop") or {}
    # Match the original interface rounding for positive, fractional pixels.
    w = max(1, math.floor(width * crop.get("w", 1) + 0.5))
    h = max(1, math.floor(height * crop.get("h", 1) + 0.5))
    return dict(rotatedW=width, rotatedH=height, croppedW=w, croppedH=h,
                outW=transform.get("resizeW") or w, outH=transform.get("resizeH") or h)
# End dimensions


# ------------------------------------------------------------------
# Start change_size
# Respect the cropped aspect ratio when the padlock is active.
# ------------------------------------------------------------------
def change_size(dims, transform, axis, value):
    # Use the edited axis and value with cropped dims to return a resize patch.
    w, h = dims["croppedW"], dims["croppedH"]
    size = max(16, min(8000, float(value or 0) or (w if axis == "W" else h)))
    patch = {"resize" + axis: size}
    if transform.get("lockAspect"):
        other = "H" if axis == "W" else "W"
        patch["resize" + other] = max(16, math.floor(size * (h / w if axis == "W" else w / h) + 0.5))
    return patch
# End change_size


# ------------------------------------------------------------------
# Start aspect_crop
# Convert the selected ratio key into a centered crop patch for the rotated
# dims.
# ------------------------------------------------------------------
def aspect_crop(dims, transform, key):
    if key == "free":
        return {"aspectRatio": key}
    if key == "custom":
        ratio = (transform.get("customRatioW") or 4) / max(1, transform.get("customRatioH") or 3)
    else:
        w, h = map(int, key.split(":"))
        ratio = w / h
    # Normalize the target rectangle to the rotated frame and center it.
    target = ratio * dims["rotatedH"] / dims["rotatedW"]
    w, h = min(0.85, 0.85 * target), min(0.85, 0.85 / target)
    return dict(aspectRatio=key, crop=dict(x=(1-w)/2, y=(1-h)/2, w=w, h=h))
# End aspect_crop
