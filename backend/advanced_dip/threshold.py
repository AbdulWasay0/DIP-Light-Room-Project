# PixelStudio | Advanced DIP / Threshold
import numpy as np
from pixels import clamp255
from advanced_dip.shared import _to_luminance
from advanced_dip.shared import _write_gray_to_rgba
from advanced_dip.otsu import _otsu_threshold

# ------------------------------------------------------------------
# Start threshold
# Segments an image into foreground (255) and background (0) using a luminance
# threshold.
# ------------------------------------------------------------------
def threshold(out, settings):
    # s = 255 if Y(x,y) ≥ T else 0
    # Inputs from the card: useOtsu, threshold.
    # Process the working copy out and return RGBA pixels with the original alpha.
    gray_u8 = clamp255(_to_luminance(out))
    thresh = _otsu_threshold(gray_u8) if settings.get("useOtsu") else int(np.clip(settings.get("threshold", 128), 0, 255))
    binary = np.where(gray_u8 >= thresh, 255, 0).astype(np.uint8)
    return _write_gray_to_rgba(out, binary)
# End threshold
