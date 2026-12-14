# PixelStudio | Effects / Texture
import numpy as np
import cv2

# ------------------------------------------------------------------
# Start apply_texture
# Boost fine structure using the difference from a narrow blur.
# ------------------------------------------------------------------
def apply_texture(rgb_f, texture):
    # Use texture on floating RGB planes. Return values before final byte rounding.
    if texture != 0:
        fine_blur = cv2.GaussianBlur(rgb_f, (0, 0), sigmaX=1.2, borderType=cv2.BORDER_REPLICATE)
        factor = (texture / 100.0) * 0.9
        rgb_f = np.clip(rgb_f + (rgb_f - fine_blur) * factor, 0.0, 255.0)
    return rgb_f
# End apply_texture
