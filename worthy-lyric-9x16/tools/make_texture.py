#!/usr/bin/env python3
"""Film texture for every scene: low-frequency blotches, fine grain (dithers gradient banding in 8-bit video) and a vignette.
Writes assets/texture.png (540x960 RGBA, shown at 2x). Seeded, so it is identical on every run."""
import os
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = 540, 960
rng = np.random.default_rng(20261202)

# low-frequency blotches: blurred noise, a soft unevenness like a printed dark sheet
blot = cv2.GaussianBlur(rng.standard_normal((H, W)).astype(np.float32), (0, 0), 60)
blot = (blot - blot.min()) / (blot.max() - blot.min())  # 0..1
grain = rng.standard_normal((H, W)).astype(np.float32)

# vignette: elliptical falloff, darkest in the corners
y, x = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - H / 2) / (H / 2)) ** 2) / np.sqrt(2)
vig = np.clip((r - 0.35) / 0.65, 0, 1) ** 1.6  # 0 in the middle, 1 at the corners

# compose as black-or-white over the ground: alpha carries the strength
lum = 0.5 + 0.5 * (blot - 0.5) + 0.06 * grain  # mid gray +- blotch +- grain
lum = np.clip(lum, 0, 1)
dark = vig * 0.55  # vignette darkens
alpha = np.clip(0.05 + 0.04 * np.abs(grain) + dark, 0, 1)
val = np.clip(lum * (1 - vig), 0, 1)
rgba = np.dstack([val * 255, val * 255, val * 255, alpha * 255]).astype(np.uint8)
out = os.path.join(ROOT, "assets", "texture.png")
cv2.imwrite(out, cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_PNG_COMPRESSION, 9])
print(f"wrote {out} ({os.path.getsize(out) // 1024} KB)")
