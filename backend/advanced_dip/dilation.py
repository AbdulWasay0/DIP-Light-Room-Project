# PixelStudio | Advanced DIP / Dilation
import cv2
from advanced_dip.shared import _write_gray_to_rgba
from advanced_dip.shared import morphology_inputs

# ------------------------------------------------------------------
# Start dilation
# Expands bright foreground regions and bridges small dark gaps or broken
# strokes.
# ------------------------------------------------------------------
def dilation(out, settings):
    # (f ⊕ B)(x,y) = max_{(i,j)∈B} f(x+i, y+j)
    # Inputs from the card: binaryMode, shape, kernelSize, iterations.
    # Process the working copy out and return RGBA pixels with the original alpha.
    buf, se, iterations = morphology_inputs(out, settings)
    res = cv2.dilate(buf, se, iterations=iterations)
    return _write_gray_to_rgba(out, res)
# End dilation
