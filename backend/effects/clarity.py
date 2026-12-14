# PixelStudio | Effects / Clarity
import numpy as np
import cv2

# ------------------------------------------------------------------
# Start apply_clarity
# Weight wide-radius detail by midtone luminance.
# ------------------------------------------------------------------
def apply_clarity(rgb_f, clarity):
    # Use clarity on floating RGB planes. Return values before final byte rounding.
    if clarity != 0:
        wide_blur = cv2.GaussianBlur(rgb_f, (0, 0), sigmaX=6.0, borderType=cv2.BORDER_REPLICATE)
        lum = (0.2126 * rgb_f[..., 0] + 0.7152 * rgb_f[..., 1] + 0.0722 * rgb_f[..., 2]) / 255.0
        mid_weight = (4.0 * lum * (1.0 - lum))[..., None]
        factor = (clarity / 100.0) * 0.75
        rgb_f = np.clip(rgb_f + (rgb_f - wide_blur) * factor * mid_weight, 0.0, 255.0)
    return rgb_f
# End apply_clarity
