# PixelStudio | Advanced DIP / Negative


# ------------------------------------------------------------------
# Start negative
# Inverts intensity levels to enhance white or gray detail embedded in dark
# regions.
# ------------------------------------------------------------------
def negative(out, settings):
    # s = (L - 1) - r,  where L = 256 for 8-bit images
    # This operation has no adjustable settings.
    # Process the working copy out and return RGBA pixels with the original alpha.
    out[..., :3] = 255 - out[..., :3]
    return out
# End negative
