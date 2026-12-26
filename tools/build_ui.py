"""UI-Bögen (Grün-/Magenta-Hintergrund) ausschneiden → assets/ui/*.webp

python3 tools/build_ui.py
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'art', 'raw')
OUT = os.path.join(ROOT, 'assets', 'ui')

# Reihenfolge: von oben nach unten, links nach rechts (Zeilen über die Mitte der Teile bestimmt)
SHEETS = {
    'ui_tafeln':  ('green',   ['panel', 'plank', 'banner', 'plaque', 'parchment'], 900),
    'ui_knoepfe': ('green',   ['btn_gold', 'btn_wood', 'btn_round', 'tab_off', 'tab_on', 'counter'], 700),
    'ui_karten':  ('green',   ['card_common', 'card_rare', 'card_epic', 'card_legendary'], 520),
    'ui_symbole': ('magenta', ['ic_village', 'ic_map', 'ic_heroes', 'ic_loot', 'ic_gold', 'ic_amber', 'ic_power', 'ic_gear',
                               'ic_star', 'ic_lock', 'ic_elite', 'ic_rest', 'ic_event', 'ic_boss', 'ic_shop', 'ic_heart'], 256),
    'ui_items':   ('magenta', ['it_sword', 'it_shield', 'it_staff', 'it_ring', 'it_potion', 'it_amulet', 'it_herb', 'it_bow',
                               'it_dagger', 'it_axe', 'it_helmet', 'it_armor', 'it_boots', 'it_book', 'it_mushroom', 'it_crystal'], 256),
}
GROSS = {'ic_loot': 'truhe_offen'}   # zusätzlich in voller Größe des Bogens (Ende der Expedition)
TIGHT = {'ic_amber'}   # Leuchtschein im Bogen ist mit Magenta vermischt → abschneiden
HOLLOW = {'card_common', 'card_rare', 'card_epic', 'card_legendary'}   # Innenfläche durchsichtig machen


def key_alpha(px, key):
    r, g, b = px[..., 0], px[..., 1], px[..., 2]
    if key == 'green':
        d = g - np.maximum(r, b)
    else:
        d = np.minimum(r, b) - g
    a = 1 - np.clip((d - 40) / (150 - 40), 0, 1)
    # Hintergrundfarbe aus halbtransparenten Kanten herausrechnen
    K = np.array([0, 255, 0] if key == 'green' else [255, 0, 255], np.float32)
    aa = np.maximum(a, 0.08)[..., None]
    out = np.clip((px - (1 - aa) * K) / aa, 0, 255)
    # Restschimmer der Schlüsselfarbe an weichen Kanten entfernen (Despill)
    r2, g2, b2 = out[..., 0], out[..., 1], out[..., 2]
    if key == 'green':
        sp = np.clip(g2 - np.maximum(r2, b2), 0, None)
        out = np.dstack([r2, g2 - sp, b2])
    else:
        sp = np.clip(np.minimum(r2, b2) - g2, 0, None)
        out = np.dstack([r2 - sp * 0.8, g2, b2 - sp])
    out = np.where(a[..., None] > 0.97, px, out)
    return out, a


def hollow(rgb, a):
    """Dunkle, gleichmäßige Innenfläche einer Karte ab der Mitte ausfüllen → transparent."""
    h, w = a.shape
    c = rgb[h // 2, w // 2]
    dist = np.abs(rgb - c).sum(-1)
    lab, _ = ndimage.label(dist < 60)
    inner = lab == lab[h // 2, w // 2]
    inner = ndimage.binary_closing(inner, iterations=3)
    soft = ndimage.distance_transform_edt(inner)
    fade = np.clip(soft / 4, 0, 1)
    return a * (1 - fade)


def main():
    os.makedirs(OUT, exist_ok=True)
    report = {}
    for sheet, (key, names, maxside) in SHEETS.items():
        px = np.asarray(Image.open(os.path.join(RAW, sheet + '.webp')).convert('RGB')).astype(np.float32)
        rgb, a = key_alpha(px, key)
        lab, n = ndimage.label(a > 0.5)
        sizes = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))
        keep = [i + 1 for i in np.argsort(-sizes)[:len(names)]]
        boxes = []
        for k in keep:
            ys, xs = np.where(lab == k)
            boxes.append((ys.min(), xs.min(), ys.max() + 1, xs.max() + 1))
        # zeilenweise sortieren
        boxes.sort(key=lambda b: (b[0] + b[2]) / 2)
        rows, cur = [], [boxes[0]]
        for b in boxes[1:]:
            if (b[0] + b[2]) / 2 - (cur[-1][0] + cur[-1][2]) / 2 > 120: rows.append(cur); cur = [b]
            else: cur.append(b)
        rows.append(cur)
        ordered = [b for r in rows for b in sorted(r, key=lambda b: b[1])]
        for name, (y0, x0, y1, x1) in zip(names, ordered):
            pad = 14
            y0, x0 = max(0, y0 - pad), max(0, x0 - pad)
            y1, x1 = min(a.shape[0], y1 + pad), min(a.shape[1], x1 + pad)
            sa = a[y0:y1, x0:x1].copy()
            srgb = rgb[y0:y1, x0:x1]
            # nur das eigene Teil behalten (Nachbarn ausblenden)
            mask = ndimage.binary_dilation(lab[y0:y1, x0:x1] > 0, iterations=pad)
            sa *= mask
            if name in HOLLOW: sa = hollow(srgb, sa)
            if name in TIGHT:
                pink = px[y0:y1, x0:x1, 2] - px[y0:y1, x0:x1, 1]
                sa = sa * (1 - np.clip((pink - 10) / 40, 0, 1))
            im = Image.fromarray(np.dstack([np.clip(srgb, 0, 255), sa * 255]).astype(np.uint8), 'RGBA')
            if name in GROSS: im.save(os.path.join(OUT, GROSS[name] + '.webp'), quality=92, method=6)
            k = min(1, maxside / max(im.size))
            if k < 1: im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            im.save(os.path.join(OUT, name + '.webp'), quality=92, method=6)
            report[name] = im.size
    for k, v in report.items(): print(f'{k:16s} {v}')


if __name__ == '__main__':
    main()
