# PixelStudio | Effects / Gaussian Blur
from detail.gaussian_filter import gaussian_blur_rgba

# ------------------------------------------------------------------
# Start apply_effects_gaussian_blur
# Convert blur slider units into a Gaussian standard deviation.
# ------------------------------------------------------------------
def apply_effects_gaussian_blur(rgba, effects):
    # Read RGBA pixels and effects. Return filtered pixels with alpha intact.
    eff_blur = float(effects.get("gaussianBlur", 0) or 0)
    if eff_blur > 0:
        rgba = gaussian_blur_rgba(rgba, eff_blur * 0.6)
    return rgba
# End apply_effects_gaussian_blur
