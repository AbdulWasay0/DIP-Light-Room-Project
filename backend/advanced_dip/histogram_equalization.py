# PixelStudio | Advanced DIP / Histogram Equalization
import numpy as np
import cv2
from pixels import clamp255
from advanced_dip.shared import _to_luminance
from advanced_dip.shared import _write_gray_to_rgba

# ------------------------------------------------------------------
# Start histogram_equalization
# Use cumulative pixel counts to spread common intensity levels over a wider
# range.
# ------------------------------------------------------------------
def histogram_equalization(out, settings):
    # s_k = round(((CDF(k) - CDF_min) / (N - CDF_min)) · 255)
    # Inputs from the card: grayscaleOnly.
    # Process the working copy out and return RGBA pixels with the original alpha.
    gray_u8 = clamp255(_to_luminance(out))
    eq = cv2.equalizeHist(gray_u8)
    if settings.get("grayscaleOnly"):
        return _write_gray_to_rgba(out, eq)
    old_y = np.maximum(1.0, _to_luminance(out))[..., None]
    ratio = eq.astype(np.float32)[..., None] / old_y
    out[..., :3] = clamp255(out[..., :3].astype(np.float32) * ratio)
    return out
# End histogram_equalization
