# PixelStudio | Advanced DIP / Unsharp Mask
from detail.unsharp_mask import apply_unsharp_mask

# ------------------------------------------------------------------
# Start unsharp_mask
# Sharpens edges by adding a scaled high-pass mask (original minus Gaussian-
# blurred) above a threshold.
# ------------------------------------------------------------------
def unsharp_mask(out, settings):
    # g = f + k · (f - G_σ * f)  when |f - G_σ * f| ≥ T
    # Inputs from the card: amount, radius, threshold.
    # Process the working copy out and return RGBA pixels with the original alpha.
    return apply_unsharp_mask(
        out,
        float(settings.get("amount", 100)),
        float(settings.get("radius", 1.5)),
        float(settings.get("threshold", 0)),
    )
# End unsharp_mask
