# PixelStudio | Advanced DIP / Sobel
import numpy as np
import cv2
from advanced_dip.shared import _to_luminance
from advanced_dip.shared import _write_gray_to_rgba

# ------------------------------------------------------------------
# Start sobel
# Detects horizontal and vertical edges using 3×3 gradient kernels with central
# smoothing weight 2.
# ------------------------------------------------------------------
def sobel(out, settings):
    # |∇f| = √(G_x² + G_y²),  G_x = [-1 0 1; -2 0 2; -1 0 1] * f
    # This operation has no adjustable settings.
    # Process the working copy out and return RGBA pixels with the original alpha.
    gray = _to_luminance(out)
    w_center = 2.0
    kx = np.array([[-1, 0, 1], [-w_center, 0, w_center], [-1, 0, 1]], dtype=np.float32)
    ky = np.array([[-1, -w_center, -1], [0, 0, 0], [1, w_center, 1]], dtype=np.float32)
    gx = cv2.filter2D(gray, cv2.CV_32F, kx, borderType=cv2.BORDER_REPLICATE)
    gy = cv2.filter2D(gray, cv2.CV_32F, ky, borderType=cv2.BORDER_REPLICATE)
    mag = np.hypot(gx, gy)
    return _write_gray_to_rgba(out, mag)
# End sobel
