# PixelStudio | Detail / Gaussian Filter
import numpy as np
import cv2

# ------------------------------------------------------------------
# Start gaussian_blur_rgba
# Smooth neighboring RGB values using a Gaussian with standard deviation sigma.
# ------------------------------------------------------------------
def gaussian_blur_rgba(rgba: np.ndarray, sigma: float) -> np.ndarray:
    # Read RGBA pixels and sigma. Return filtered pixels with alpha intact.
    if sigma <= 0.1:
        return rgba.copy()
    out = rgba.copy()
    rgb = out[..., :3]
    out[..., :3] = cv2.GaussianBlur(rgb, (0, 0), sigmaX=sigma, sigmaY=sigma, borderType=cv2.BORDER_REPLICATE)
    return out
# End gaussian_blur_rgba
