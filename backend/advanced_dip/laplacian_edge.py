# PixelStudio | Advanced DIP / Laplacian Edge
import numpy as np
import cv2
from advanced_dip.shared import _to_luminance
from advanced_dip.shared import _write_gray_to_rgba

# ------------------------------------------------------------------
# Start laplacian_edge
# Isotropic second-order derivative edge detector highlighting rapid intensity
# transitions.
# ------------------------------------------------------------------
def laplacian_edge(out, settings):
    # |∇²f| = |f(x+1,y) + f(x-1,y) + f(x,y+1) + f(x,y-1) - 4f(x,y)|
    # This operation has no adjustable settings.
    # Process the working copy out and return RGBA pixels with the original alpha.
    gray = _to_luminance(out)
    k = np.array([[0, 1, 0], [1, -4, 1], [0, 1, 0]], dtype=np.float32)
    lap = cv2.filter2D(gray, cv2.CV_32F, k, borderType=cv2.BORDER_REPLICATE)
    return _write_gray_to_rgba(out, np.abs(lap) * 2.0)
# End laplacian_edge
