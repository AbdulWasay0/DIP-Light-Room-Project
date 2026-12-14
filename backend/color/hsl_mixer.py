# PixelStudio | Color / Hsl Mixer
import numpy as np
import math
from color.conversions import _rgb_to_hsl_vec
from color.conversions import _hsl_to_rgb_vec
from color.hue import hue
from color.vibrance import vibrance
from color.saturation import saturation

HSL_CENTERS = [
    ("red", 0.0, 35.0),
    ("orange", 30.0, 30.0),
    ("yellow", 60.0, 35.0),
    ("green", 120.0, 55.0),
    ("aqua", 180.0, 45.0),
    ("blue", 240.0, 45.0),
    ("purple", 280.0, 35.0),
    ("magenta", 320.0, 40.0),
]

# ------------------------------------------------------------------
# Start hsl_mixer
# Feather eight hue bands with cosine weights before global presence
# adjustments.
# ------------------------------------------------------------------
def hsl_mixer(r, g, b, color, hsl_cfg):
    # Adjust the r, g, b planes using color, hsl_cfg. Return three updated planes.
    sat_adj = float(color.get("saturation", 0)) / 100.0
    vib_adj = float(color.get("vibrance", 0)) / 100.0
    hue_shift = float(color.get("hue", 0))
    use_hsl = any(
        (hsl_cfg.get(k, {}).get("h", 0) != 0 or hsl_cfg.get(k, {}).get("s", 0) != 0 or hsl_cfg.get(k, {}).get("l", 0) != 0)
        for k, _, _ in HSL_CENTERS
    )

    if use_hsl or sat_adj != 0.0 or vib_adj != 0.0 or hue_shift != 0.0:
        rgb_f = np.stack([r, g, b], axis=-1) / 255.0
        h, s, l = _rgb_to_hsl_vec(rgb_f)

        if use_hsl:
            sat_mask = s > 0.01
            dh = np.zeros_like(h)
            ds = np.zeros_like(s)
            dl = np.zeros_like(l)
            for key, center, width in HSL_CENTERS:
                adj = hsl_cfg.get(key, {})
                ah, as_, al = float(adj.get("h", 0)), float(adj.get("s", 0)), float(adj.get("l", 0))
                if ah == 0.0 and as_ == 0.0 and al == 0.0:
                    continue
                dist = np.abs(h - center) % 360.0
                dist = np.where(dist > 180.0, 360.0 - dist, dist)
                in_range = sat_mask & (dist < width)
                if np.any(in_range):
                    w = np.zeros_like(h)
                    w[in_range] = 0.5 * (1.0 + np.cos((math.pi * dist[in_range]) / width))
                    dh += (ah / 100.0) * 30.0 * w
                    ds += (as_ / 100.0) * w
                    dl += (al / 100.0) * 0.35 * w
            h = (h + dh + 360.0) % 360.0
            s = np.clip(s * (1.0 + ds), 0.0, 1.0)
            l = np.clip(l + dl, 0.0, 1.0)

        h = hue(h, hue_shift)
        s = vibrance(s, vib_adj)
        s = saturation(s, sat_adj)

        rgb_u8 = _hsl_to_rgb_vec(h, s, l).astype(np.float32)
        r, g, b = rgb_u8[..., 0], rgb_u8[..., 1], rgb_u8[..., 2]
    return r, g, b
# End hsl_mixer
