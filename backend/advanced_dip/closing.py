# PixelStudio | Advanced DIP / Closing
import cv2
from advanced_dip.shared import _write_gray_to_rgba
from advanced_dip.shared import morphology_inputs

# ------------------------------------------------------------------
# Start closing
# Dilate first, then erode to fill small dark gaps.
# ------------------------------------------------------------------
def closing(out, settings):
    # f • B = (f ⊕ B) ⊖ B
    # Inputs from the card: binaryMode, shape, kernelSize, iterations.
    # Process the working copy out and return RGBA pixels with the original alpha.
    buf, se, iterations = morphology_inputs(out, settings)
    res = cv2.erode(cv2.dilate(buf, se, iterations=iterations), se, iterations=iterations)
    return _write_gray_to_rgba(out, res)
# End closing
