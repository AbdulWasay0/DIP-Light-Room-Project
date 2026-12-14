# PixelStudio | Advanced DIP / Canny
import numpy as np
import cv2
from pixels import clamp255
from advanced_dip.shared import _to_luminance
from advanced_dip.shared import _write_gray_to_rgba

# ------------------------------------------------------------------
# Start canny
# Smooth noise, locate sharp brightness changes and thin the edges. Keep weak
# edges connected to strong ones using two thresholds.
# ------------------------------------------------------------------
def canny(out, settings):
    # Gaussian(σ) -> Sobel |∇f|, θ -> Non-Max Suppression -> Hysteresis (T_low, T_high)
    # Inputs from the card: sigma, lowThreshold, highThreshold.
    # Process the working copy out and return RGBA pixels with the original alpha.
    sigma = float(np.clip(float(settings.get("sigma", 1.2)), 0.5, 3.0))
    low_t = float(np.clip(float(settings.get("lowThreshold", 40)), 5, 200))
    high_t = max(low_t + 10.0, float(np.clip(float(settings.get("highThreshold", 110)), 10, 255)))
    gray_u8 = clamp255(_to_luminance(out))
    smoothed = cv2.GaussianBlur(gray_u8, (0, 0), sigmaX=sigma, borderType=cv2.BORDER_REPLICATE)
    edges = cv2.Canny(smoothed, low_t, high_t, L2gradient=True)
    return _write_gray_to_rgba(out, edges)
# End canny
