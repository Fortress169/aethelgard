"""Gegenstands-Symbole aus den Nano-Banana-Bögen (3×3-Raster) ausschneiden.

Aufruf: python3 tools/build_items.py
Liest art/raw/items_*.webp, schreibt assets/items/{id}.webp (längste Seite 256 px).
"""
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

sys.path.insert(0, os.path.dirname(__file__))
import build_sprites as b  # noqa: E402

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'items')
SIZE = 256

# Reihenfolge im Raster, zeilenweise; None = leeres Feld
SHEETS = {
    'items_a': ['rostzahn', 'weidenbogen', 'mondsichel', 'klanhammer', 'funkenschleuder', 'glutklinge',
                'schattenbiss', 'weltenast', None],
    'items_b': ['lederwams', 'reisestiefel', 'kettenhemd', 'mooskapuze', 'klanhelm', 'sternenrobe',
                'wurzelpanzer', 'windlaeufer', 'drachenschuppen'],
    'items_c': ['gluecksmuenze', 'wolfszahn', 'kraeuterbeutel', 'mondtropfen', 'blutstein', 'foliant',
                'dornenkranz', 'glutherz', None],
    # Helme und Schuhe (seit den fünf Ausrüstungsplätzen) – wird eingelesen, sobald das Bild da ist
    'items_d': ['lederkappe', 'federhut', 'eulenmaske', 'mondkrone', 'wanderschuhe', 'eisenstiefel',
                'schattensohlen', 'siebenmeilen', 'rindenschild'],
}


# Eingeschlossener Hintergrund (Loch im Ring, Mitte vom Kranz): wie streng, und nur das größte Loch?
HOLES = {'blutstein': (6.5, True, 600), 'dornenkranz': (24.0, False, 30), 'gluecksmuenze': (0, False, 0), 'kraeuterbeutel': (0, False, 0)}


def holes(px, cell_dist, region_a, iid):
    thr, largest, mins = HOLES.get(iid, (6.5, False, 600))
    if not thr:
        return region_a
    lab, n = ndimage.label(cell_dist < thr)
    if not n:
        return region_a
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = ndimage.sum(np.ones_like(cell_dist), lab, range(1, n + 1))
    cand = [k + 1 for k in range(n) if k + 1 not in edge and sizes[k] > mins]
    if largest and cand:
        cand = [max(cand, key=lambda k: sizes[k - 1])]
    a = region_a.copy()
    for k in cand:
        m = ndimage.binary_dilation(lab == k, iterations=4) & (cell_dist < 48)
        a[m] = np.minimum(a[m], np.clip((cell_dist[m] - 16) / 32, 0, 1))
    return a


def main():
    os.makedirs(OUT, exist_ok=True)
    for sheet, ids in SHEETS.items():
        px = b.load(sheet)
        rgb, alpha = b.cut_background(px, islands=False)
        border = np.concatenate([px[0], px[-1], px[:, 0], px[:, -1]])
        dist = np.sqrt(((px - np.median(border, axis=0)) ** 2).sum(axis=2))
        h, w = alpha.shape
        for i, iid in enumerate(ids):
            if not iid:
                continue
            r, c = divmod(i, 3)
            y0, y1, x0, x1 = r * h // 3, (r + 1) * h // 3, c * w // 3, (c + 1) * w // 3
            a = holes(px, dist[y0:y1, x0:x1], alpha[y0:y1, x0:x1], iid)
            # nur das Hauptstück und was dicht daran hängt (Funken, Glühen) – keine Krümel vom Nachbarfeld
            lab, n = ndimage.label(ndimage.binary_dilation(a > 0.05, iterations=18))
            if n > 1:
                sizes = ndimage.sum(a, lab, range(1, n + 1))
                a[lab != (int(np.argmax(sizes)) + 1)] = 0
            bx0, by0, bx1, by1 = b.bbox(a, 0.03)
            pad = 6
            bx0, by0 = max(0, bx0 - pad), max(0, by0 - pad)
            bx1, by1 = min(a.shape[1], bx1 + pad), min(a.shape[0], by1 + pad)
            sub = np.dstack([rgb[y0:y1, x0:x1][by0:by1, bx0:bx1], a[by0:by1, bx0:bx1] * 255]).astype(np.uint8)
            img = Image.fromarray(sub, 'RGBA')
            k = SIZE / max(img.size)
            img = img.resize((max(1, round(img.width * k)), max(1, round(img.height * k))), Image.LANCZOS)
            img.save(os.path.join(OUT, iid + '.webp'), quality=90, method=6)
            print(f'  {iid}: {img.size[0]}×{img.size[1]}')


if __name__ == '__main__':
    main()
