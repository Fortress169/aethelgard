"""Übergangs-Porträts aus der Standpose, solange keine gemalten Porträts existieren.

Aufruf: python3 tools/make_portraits.py borin lumi
Erzeugt assets/heroes/{name}_portrait.webp (640²) und {name}_face.webp (256²).
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
import build_sprites as b  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), '..')
OUT = os.path.join(ROOT, 'assets', 'heroes')

# Ausschnitt relativ zur Figur: Mitte x, Kopfmitte y, Kantenlänge (Anteil der Figurhöhe)
CROP = {
    'borin': dict(portrait=(0.47, 0.34, 0.60), face=(0.46, 0.25, 0.30), color=(217, 139, 90)),
    'lumi': dict(portrait=(0.50, 0.32, 0.58), face=(0.53, 0.23, 0.27), color=(255, 228, 138)),
}


def backdrop(size, color, seed):
    """Nächtlicher Hintergrund mit warmem Licht in Heldenfarbe und Glühpunkten."""
    yy, xx = np.mgrid[0:size, 0:size] / size
    base = np.array([22, 26, 48], float)
    glow = np.array(color, float) * 0.75
    r = np.sqrt((xx - 0.5) ** 2 + (yy - 0.42) ** 2)
    k = np.clip(1 - r / 0.62, 0, 1) ** 1.6
    img = base + (glow - base * 0.4) * k[..., None]
    vig = np.clip(1 - (r - 0.35) * 0.9, 0.55, 1)
    img = img * vig[..., None]
    out = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB')
    rng = np.random.default_rng(seed)
    dots = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    px = dots.load()
    for _ in range(int(size * 0.05)):
        x, y = rng.integers(0, size, 2)
        rad = max(1, int(size * rng.uniform(0.004, 0.012)))
        a = int(rng.uniform(90, 200))
        for dy in range(-rad, rad + 1):
            for dx in range(-rad, rad + 1):
                if dx * dx + dy * dy <= rad * rad and 0 <= x + dx < size and 0 <= y + dy < size:
                    px[x + dx, y + dy] = (*color, a)
    dots = dots.filter(ImageFilter.GaussianBlur(size * 0.006))
    out = out.convert('RGBA')
    out.alpha_composite(dots)
    return out.filter(ImageFilter.GaussianBlur(size * 0.01))


def figure(name):
    _, sheets = b.UNITS[name]
    sheet, poses = sheets[0]
    rgb, alpha = b.cut_background(b.load(sheet), islands=name in b.ISLANDS)
    cuts = b.column_splits(alpha, len(poses))
    ex = b.extract_by_parts if name in b.OVERLAP else b.extract_poses
    p = ex(rgb, alpha, cuts)[poses.index('idle')]
    return Image.fromarray(np.dstack([p['rgb'], p['alpha'] * 255]).astype(np.uint8), 'RGBA')


def render(fig, spec, size, color, seed):
    cx, cy, side = spec
    fw, fh = fig.size
    s = side * fh
    x0, y0 = cx * fw - s / 2, cy * fh - s / 2
    k = size / s
    big = fig.resize((round(fw * k), round(fh * k)), Image.LANCZOS)
    bg = backdrop(size, color, seed)
    # weicher Schatten hinter der Figur, damit sie sich vom Licht abhebt
    sh = Image.new('RGBA', big.size, (8, 8, 20, 0))
    sh.putalpha(big.getchannel('A').point(lambda v: v * 0.55))
    sh = sh.filter(ImageFilter.GaussianBlur(size * 0.015))
    pos = (round(-x0 * k), round(-y0 * k))
    bg.alpha_composite(sh, (pos[0] + round(size * 0.008), pos[1] + round(size * 0.012)))
    bg.alpha_composite(big, pos)
    return bg.convert('RGB')


def main(names):
    for i, name in enumerate(names):
        c = CROP[name]
        fig = figure(name)
        render(fig, c['portrait'], 640, c['color'], i).save(os.path.join(OUT, f'{name}_portrait.webp'), quality=88, method=6)
        render(fig, c['face'], 256, c['color'], i + 7).save(os.path.join(OUT, f'{name}_face.webp'), quality=88, method=6)
        print('  ', name, 'ok')


if __name__ == '__main__':
    main(sys.argv[1:] or list(CROP))
