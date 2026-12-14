# PixelStudio | Color / Adjustments
import numpy as np
from pixels import clamp255
from light.tone_curve import build_curve_lut
from light.adjustments import build_light_lut
from color.white_balance import white_balance
from color.rgb_channel_mixer import rgb_channel_mixer
from color.hsl_mixer import hsl_mixer
from color.color_grading import color_grading
from color.grayscale import grayscale
from color.sepia import sepia

# ------------------------------------------------------------------
# Start apply_light_and_color
# Light and Color. Compose tone tables, then process RGB planes without changing
# alpha.
# ------------------------------------------------------------------
def apply_light_and_color(rgba: np.ndarray, params: dict) -> np.ndarray:
    # Index RGB channels through the tone tables and return a color-adjusted RGBA copy.
    """Apply Light LUT, Tone Curve LUTs, White Balance, RGB Gains, HSL, Vibrance/Sat, Grading, Grayscale, Sepia."""
    out = rgba.copy()
    light = params.get("light", {})
    curve = params.get("curve", {})
    color = params.get("color", {})
    hsl_cfg = params.get("hsl", {})
    grading = params.get("grading", {})

    # 1. Light + Tone Curve LUTs
    light_lut = build_light_lut(light)
    rgb_lut = build_curve_lut(curve.get("rgb"))
    r_lut = build_curve_lut(curve.get("r"))
    g_lut = build_curve_lut(curve.get("g"))
    b_lut = build_curve_lut(curve.get("b"))

    comp_r = r_lut[rgb_lut[light_lut]]
    comp_g = g_lut[rgb_lut[light_lut]]
    comp_b = b_lut[rgb_lut[light_lut]]

    r = comp_r[out[..., 0]].astype(np.float32)
    g = comp_g[out[..., 1]].astype(np.float32)
    b = comp_b[out[..., 2]].astype(np.float32)

    # 2. White Balance & RGB Channels
    r, g, b = white_balance(r, g, b, color)

    r, g, b = rgb_channel_mixer(r, g, b, color)

    # 3. HSL Selective, Hue Shift, Vibrance, Saturation
    r, g, b = hsl_mixer(r, g, b, color, hsl_cfg)

    # 4. 3-Way Color Grading
    r, g, b = color_grading(r, g, b, grading)

    # 5. Grayscale & Sepia
    r, g, b = grayscale(r, g, b, color)

    r, g, b = sepia(r, g, b, color)

    out[..., 0] = clamp255(r)
    out[..., 1] = clamp255(g)
    out[..., 2] = clamp255(b)
    return out
# End apply_light_and_color
