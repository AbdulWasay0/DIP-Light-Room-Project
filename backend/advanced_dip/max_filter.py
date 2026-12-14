# PixelStudio | Advanced DIP / Max Filter
import numpy as np
import cv2

# ------------------------------------------------------------------
# Start max_filter
# Replaces each pixel with the brightest value in its neighborhood (removes dark
# pepper noise).
# ------------------------------------------------------------------
def max_filter(out, settings):
    # g(x,y) = max{ f(x+i, y+j) }
    # Inputs from the card: kernelSize.
    # Process the working copy out and return RGBA pixels with the original alpha.
    k = int(np.clip(round(float(settings.get("kernelSize", 3))), 3, 7))
    if k % 2 == 0:
        k += 1
    kernel = np.ones((k, k), dtype=np.uint8)
    out[..., :3] = cv2.dilate(out[..., :3], kernel, borderType=cv2.BORDER_REPLICATE)
    return out
# End max_filter
