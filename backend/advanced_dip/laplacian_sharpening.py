# PixelStudio | Advanced DIP / Laplacian Sharpening
import numpy as np
import cv2
from pixels import clamp255

# ------------------------------------------------------------------
# Start laplacian_sharpening
# Enhances fine edges by subtracting the second-order spatial derivative
# (Laplacian) from the image.
# ------------------------------------------------------------------
def laplacian_sharpening(out, settings):
    # g = f - c · ∇²f,  where ∇²f = f(x+1,y)+f(x-1,y)+f(x,y+1)+f(x,y-1)-4f(x,y)
    # Inputs from the card: strength, diagonal.
    # Process the working copy out and return RGBA pixels with the original alpha.
    strength = float(np.clip(float(settings.get("strength", 100)) / 100.0, 0.0, 2.0))
    use_8 = bool(settings.get("diagonal", False))
    if use_8:
        k = np.array([[1, 1, 1], [1, -8, 1], [1, 1, 1]], dtype=np.float32)
    else:
        k = np.array([[0, 1, 0], [1, -4, 1], [0, 1, 0]], dtype=np.float32)
    rgb_f = out[..., :3].astype(np.float32)
    lap = cv2.filter2D(rgb_f, cv2.CV_32F, k, borderType=cv2.BORDER_REPLICATE)
    out[..., :3] = clamp255(rgb_f - strength * lap)
    return out
# End laplacian_sharpening
