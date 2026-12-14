# PixelStudio | Effects / Sharpening
from detail.unsharp_mask import apply_unsharp_mask

# ------------------------------------------------------------------
# Start apply_effects_sharpening
# Scale the effect amount by 1.1 and use a fixed radius.
# ------------------------------------------------------------------
def apply_effects_sharpening(rgba, effects):
    # Read RGBA pixels and effects. Return filtered pixels with alpha intact.
    eff_sharp = float(effects.get("sharpening", 0) or 0)
    if eff_sharp > 0:
        rgba = apply_unsharp_mask(rgba, eff_sharp * 1.1, 1.0, 1.0)
    return rgba
# End apply_effects_sharpening
