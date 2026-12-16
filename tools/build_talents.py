"""Sammelbild Talente (weißer Hintergrund, 4×3) → assets/ui/*.webp

python3 tools/build_talents.py
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'art', 'raw', 'talente.webp')
OUT = os.path.join(ROOT, 'assets', 'ui')
NAMES = ['ic_shard', 'ic_rank', 'tal_bram', 'tal_borin', 'tal_kael', 'tal_rhen', 'tal_elowen', 'tal_tilda',
         'tal_lyra', 'tal_selene', 'tal_pippa', 'tal_lumi']
SIZE = 256

img = np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
H, W, _ = img.shape
ch, cw = H // 3, W // 4
for i, name in enumerate(NAMES):
    r, c = divmod(i, 4)
    px = img[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw]
    d = 255 - px.min(-1)                      # Abstand zu Weiß
    core = ndimage.binary_fill_holes(d > 70)  # festes Motiv samt hellen Innenflächen
    core = ndimage.binary_opening(core, iterations=2)
    a = np.clip(d / 70, 0, 1)                 # weicher Schein außen
    a = np.where(core, 1, a)
    a = ndimage.gaussian_filter(a, 0.6) * (d > 3) + core * 0
    a = np.maximum(a, core.astype(np.float32))
    aa = np.maximum(a, 0.05)[..., None]
    rgb = np.clip((px - (1 - aa) * 255) / aa, 0, 255)
    rgb = np.where(core[..., None], px, rgb)
    ys, xs = np.where(a > 0.04)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.dstack([rgb, a * 255])[y0:y1, x0:x1].astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    s = max(im.size); pad = int(s * 0.04); S = s + 2 * pad
    can = Image.new('RGBA', (S, S), (0, 0, 0, 0)); can.paste(im, ((S - im.size[0]) // 2, (S - im.size[1]) // 2))
    can.resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(OUT, name + '.webp'), quality=88, method=6)
    print(name, rgba.shape)
