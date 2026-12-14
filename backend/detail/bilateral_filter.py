# PixelStudio | Detail / Bilateral Filter
import numpy as np
import cv2
from pixels import clamp255

# ------------------------------------------------------------------
# Start bilateral_filter_rgba
# Blend a spatial and color weighted blur to protect edges.
# ------------------------------------------------------------------
def bilateral_filter_rgba(rgba: np.ndarray, sigma_space: float = 2.0, sigma_color: float = 30.0, strength: float = 100.0) -> np.ndarray:
    # Read RGBA pixels and sigma_space, sigma_color, strength. Return filtered pixels with alpha intact.
    if strength <= 0:
        return rgba.copy()
    out = rgba.copy()
    rgb = out[..., :3]
    d = min(9, max(3, int(round(sigma_space * 3)) | 1))
    filtered = cv2.bilateralFilter(rgb, d=d, sigmaColor=float(sigma_color), sigmaSpace=float(sigma_space))
    blend = float(np.clip(strength / 100.0, 0.0, 1.0))
    if blend < 1.0:
        blended = rgb.astype(np.float32) * (1.0 - blend) + filtered.astype(np.float32) * blend
        out[..., :3] = clamp255(blended)
    else:
        out[..., :3] = filtered
    return out
# End bilateral_filter_rgba
