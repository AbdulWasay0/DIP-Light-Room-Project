# PixelStudio | Advanced DIP / Grayscale
from advanced_dip.shared import _to_luminance
from advanced_dip.shared import _write_gray_to_rgba

# ------------------------------------------------------------------
# Start grayscale
# Compute weighted brightness from RGB and copy it to all three channels while
# retaining transparency.
# ------------------------------------------------------------------
def grayscale(out, settings):
    # Y = 0.2126·R + 0.7152·G + 0.0722·B (ITU-R BT.709)
    # This operation has no adjustable settings.
    # Process the working copy out and return RGBA pixels with the original alpha.
    return _write_gray_to_rgba(out, _to_luminance(out))
# End grayscale
