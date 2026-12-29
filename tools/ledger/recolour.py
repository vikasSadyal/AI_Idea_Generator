"""Turns the yellow parts of the finished drawings into the lime accent, and their purple into our violet.
Run once from the site folder, on freshly drawn pictures: python tools/ledger/recolour.py"""
import colorsys
import numpy as np
from PIL import Image

ACCENT = "#c8ff62"  # --color-accent in src/app/globals.css
HUE = colorsys.rgb_to_hsv(*(int(ACCENT[i:i + 2], 16) / 255 for i in (1, 3, 5)))[0] * 360
VIOLET = -9  # degrees from the drawings' purple to --color-cover

def recolour(im):
    im = im.convert("RGBA")
    a = np.array(im.convert("RGB")).astype(float) / 255
    top, low = a.max(-1), a.min(-1)
    c = top - low
    safe = np.where(c == 0, 1, c)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    hue = np.where(top == r, ((g - b) / safe) % 6, np.where(top == g, (b - r) / safe + 2, (r - g) / safe + 4)) * 60
    sat = c / np.where(top == 0, 1, top)
    # Both changes fade out at the ends of their range, so nothing gets a hard outline.
    yellow = np.clip((hue - 18) / 10, 0, 1) * np.clip((74 - hue) / 8, 0, 1)
    purple = np.clip((hue - 235) / 15, 0, 1) * np.clip((315 - hue) / 15, 0, 1)
    hue = (hue + yellow * (HUE - hue) + purple * VIOLET) % 360
    f = lambda n: top - top * sat * np.clip(np.minimum((n + hue / 60) % 6, 4 - (n + hue / 60) % 6), 0, 1)
    out = Image.fromarray((np.stack([f(5), f(3), f(1)], -1) * 255).round().astype("uint8"), "RGB")
    out.putalpha(im.getchannel("A"))
    return out

if __name__ == "__main__":
    for name in ("public/factory-back.webp", "public/factory-front.webp", "public/menu.webp"):
        im = Image.open(name)
        out = recolour(im)
        (out if im.mode == "RGBA" else out.convert("RGB")).save(name, quality=88, method=6)
