# PixelStudio | Advanced DIP / Opening
# Removes small bright objects/noise while preserving the overall size of larger bright regions.
import cv2
from advanced_dip.shared import _write_gray_to_rgba
from advanced_dip.shared import morphology_inputs

# Start opening
def opening(out, settings):
    # f ∘ B = (f ⊖ B) ⊕ B
    # Inputs from the card: binaryMode, shape, kernelSize, iterations.
    # Process the working copy out and return RGBA pixels with the original alpha.
    buf, se, iterations = morphology_inputs(out, settings)
    res = cv2.dilate(cv2.erode(buf, se, iterations=iterations), se, iterations=iterations)
    return _write_gray_to_rgba(out, res)
# End opening
