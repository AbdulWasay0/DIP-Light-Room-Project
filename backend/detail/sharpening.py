# PixelStudio | Detail / Sharpening
from detail.unsharp_mask import apply_unsharp_mask

# ------------------------------------------------------------------
# Start apply_detail_sharpening
# Use the detail radius with a fixed two-level threshold.
# ------------------------------------------------------------------
def apply_detail_sharpening(rgba, detail):
    # Read RGBA pixels and detail. Return filtered pixels with alpha intact.
    sharpen_amt = float(detail.get("sharpenAmount", 0) or 0)
    if sharpen_amt > 0:
        rgba = apply_unsharp_mask(
            rgba,
            sharpen_amt,
            float(detail.get("sharpenRadius", 1.0) or 1.0),
            2.0,
        )
    return rgba
# End apply_detail_sharpening
