# PixelStudio | Detail / Median Filter
import numpy as np
import cv2

# ------------------------------------------------------------------
# Start median_filter_rgba
# Replace each channel with its local median to suppress impulse noise.
# ------------------------------------------------------------------
def median_filter_rgba(rgba: np.ndarray, kernel_size: int = 3) -> np.ndarray:
    # Read RGBA pixels and kernel_size. Return filtered pixels with alpha intact.
    k = 5 if kernel_size == 5 else 3
    out = rgba.copy()
    out[..., :3] = cv2.medianBlur(out[..., :3], k)
    return out
# End median_filter_rgba
