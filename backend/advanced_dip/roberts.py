# PixelStudio | Advanced DIP / Roberts
import numpy as np
from scipy import ndimage
from advanced_dip.shared import _to_luminance
from advanced_dip.shared import _write_gray_to_rgba

# ------------------------------------------------------------------
# Start roberts
# Fast 2×2 diagonal difference operator sensitive to high-frequency diagonal
# edges.
# ------------------------------------------------------------------
def roberts(out, settings):
    # G_x = f(x,y) - f(x+1,y+1),  G_y = f(x+1,y) - f(x,y+1)
    # This operation has no adjustable settings.
    # Process the working copy out and return RGBA pixels with the original alpha.
    gray = _to_luminance(out)
    kx = np.array([[1, 0], [0, -1]], dtype=np.float32)
    ky = np.array([[0, 1], [-1, 0]], dtype=np.float32)
    gx = ndimage.convolve(gray, kx, mode="nearest")
    gy = ndimage.convolve(gray, ky, mode="nearest")
    mag = np.hypot(gx, gy) * 1.5
    return _write_gray_to_rgba(out, mag)
# End roberts
