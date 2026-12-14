# PixelStudio | Pixels
# All pages. Round fractional intensities once and saturate to the byte range.
import numpy as np

# Start clamp255
def clamp255(arr: np.ndarray) -> np.ndarray:
    # Round arr to the nearest integer and return clipped unsigned byte values.
    return np.clip(np.rint(arr), 0, 255).astype(np.uint8)
# End clamp255
