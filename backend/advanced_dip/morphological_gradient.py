# PixelStudio | Advanced DIP / Morphological Gradient
import cv2
from advanced_dip.shared import _write_gray_to_rgba
from advanced_dip.shared import morphology_inputs

# ------------------------------------------------------------------
# Start morphological_gradient
# Highlights object boundaries by taking the difference between dilation and
# erosion.
# ------------------------------------------------------------------
def morphological_gradient(out, settings):
    # ∇_M f = (f ⊕ B) - (f ⊖ B)
    # Inputs from the card: binaryMode, shape, kernelSize, iterations.
    # Process the working copy out and return RGBA pixels with the original alpha.
    buf, se, iterations = morphology_inputs(out, settings)
    dil = cv2.dilate(buf, se, iterations=iterations)
    ero = cv2.erode(buf, se, iterations=iterations)
    res = cv2.subtract(dil, ero)
    return _write_gray_to_rgba(out, res)
# End morphological_gradient
