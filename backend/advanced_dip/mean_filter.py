# PixelStudio | Advanced DIP / Mean Filter
import numpy as np
import cv2

# ------------------------------------------------------------------
# Start mean_filter
# Smooths image and reduces Gaussian/uniform noise by averaging local
# neighborhoods.
# ------------------------------------------------------------------
def mean_filter(out, settings):
    # g(x,y) = (1 / k²) · Σ f(x+i, y+j)
    # Inputs from the card: kernelSize.
    # Process the working copy out and return RGBA pixels with the original alpha.
    k = int(np.clip(round(float(settings.get("kernelSize", 3))), 3, 9))
    if k % 2 == 0:
        k += 1
    out[..., :3] = cv2.blur(out[..., :3], (k, k), borderType=cv2.BORDER_REPLICATE)
    return out
# End mean_filter
