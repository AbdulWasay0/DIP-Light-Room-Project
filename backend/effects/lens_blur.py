# PixelStudio | Effects / Lens Blur
import numpy as np
import cv2

# ------------------------------------------------------------------
# Start lens_blur_rgba
# Average pixels within a normalized circular aperture.
# ------------------------------------------------------------------
def lens_blur_rgba(rgba: np.ndarray, radius: float) -> np.ndarray:
    # Read RGBA pixels and radius. Return filtered pixels with alpha intact.
    r = min(10, int(round(radius)))
    if r < 1:
        return rgba.copy()
    size = 2 * r + 1
    y, x = np.ogrid[-r:r + 1, -r:r + 1]
    kernel = (x * x + y * y <= r * r).astype(np.float32)
    kernel /= kernel.sum()
    out = rgba.copy()
    out[..., :3] = cv2.filter2D(out[..., :3], -1, kernel, borderType=cv2.BORDER_REPLICATE)
    return out
# End lens_blur_rgba
