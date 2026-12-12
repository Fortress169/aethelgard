#!/usr/bin/env python3
"""
Aethelgard Sprite-Cutter
------------------------
Nimmt ein generiertes Bild (z. B. aus Nano Banana) mit einfarbigem Hintergrund,
entfernt den Hintergrund und schneidet die einzelnen Posen/Icons heraus.

Erwartetes Layout:
  * Figuren:  1 Zeile, 4 Posen nebeneinander  (idle, attack, hit, ko)
  * Icons:    beliebiges Raster, Objekte durch Hintergrund getrennt

Beispiele:
  python3 tools/cut_sprites.py roh/bram.png --name bram --out assets/heroes
  python3 tools/cut_sprites.py roh/monster.png --rows --names eiskobold,frostwolf --out assets/enemies
  python3 tools/cut_sprites.py roh/items.png --icons --names schwert,schild,stab --out assets/items

Ergebnis pro Figur: <name>_idle.webp, <name>_attack.webp, <name>_hit.webp, <name>_ko.webp
Alle Posen einer Figur bekommen dieselbe Leinwandgröße und stehen auf derselben
Fußlinie, damit im Spiel nichts springt.
"""
import argparse
import os
import sys
from collections import deque

from PIL import Image, ImageFilter

POSES = ["idle", "attack", "hit", "ko"]


def bg_color(im):
    w, h = im.size
    px = im.load()
    samples = [px[x, y] for x in range(0, w, max(1, w // 40)) for y in (0, h - 1)]
    samples += [px[x, y] for y in range(0, h, max(1, h // 40)) for x in (0, w - 1)]
    samples.sort(key=lambda c: sum(c[:3]))
    return samples[len(samples) // 2][:3]


def remove_background(im, tol):
    """Flood-fill vom Rand: nur zusammenhängender Hintergrund wird transparent,
    gleiche Farben innerhalb der Figur bleiben erhalten."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    bg = bg_color(im)
    t2 = tol * tol

    def is_bg(c):
        return (c[0] - bg[0]) ** 2 + (c[1] - bg[1]) ** 2 + (c[2] - bg[2]) ** 2 <= t2

    mask = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.append((x, 0)); q.append((x, h - 1))
    for y in range(h):
        q.append((0, y)); q.append((w - 1, y))
    while q:
        x, y = q.pop()
        i = y * w + x
        if mask[i] or not is_bg(px[x, y]):
            continue
        mask[i] = 1
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))

    alpha = Image.frombytes("L", (w, h), bytes(0 if m else 255 for m in mask))
    # weiche Kante + Farbsaum (Halo) reduzieren
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7))
    im.putalpha(alpha)
    return im


def spans(profile, min_gap, min_size):
    """Findet zusammenhängende Bereiche mit Inhalt in einem 1D-Profil."""
    out, start, gap = [], None, 0
    for i, v in enumerate(profile):
        if v:
            if start is None:
                start = i
            gap = 0
        elif start is not None:
            gap += 1
            if gap >= min_gap:
                end = i - gap + 1
                if end - start >= min_size:
                    out.append((start, end))
                start, gap = None, 0
    if start is not None and len(profile) - start >= min_size:
        out.append((start, len(profile)))
    return out


def col_profile(a, box):
    x0, y0, x1, y1 = box
    px = a.load()
    return [any(px[x, y] > 40 for y in range(y0, y1, 2)) for x in range(x0, x1)]


def row_profile(a, box):
    x0, y0, x1, y1 = box
    px = a.load()
    return [any(px[x, y] > 40 for x in range(x0, x1, 2)) for y in range(y0, y1)]


def split_objects(a, box, min_gap, min_size):
    x0, y0, x1, y1 = box
    objs = []
    for cx0, cx1 in spans(col_profile(a, box), min_gap, min_size):
        sub = (x0 + cx0, y0, x0 + cx1, y1)
        rs = spans(row_profile(a, sub), min_gap, min_size)
        if rs:
            objs.append((x0 + cx0, y0 + rs[0][0], x0 + cx1, y0 + rs[-1][1]))
    return objs


def save_set(im, boxes, names, out, pad, fmt, max_h=512):
    os.makedirs(out, exist_ok=True)
    bh = max(b[3] - b[1] for b in boxes)
    k = min(1.0, (max_h - pad * 2) / bh)
    W = int(max(b[2] - b[0] for b in boxes) * k) + pad * 2
    H = int(bh * k) + pad * 2
    for box, name in zip(boxes, names):
        crop = im.crop(box)
        if k < 1:
            crop = crop.resize((max(1, int(crop.width * k)), max(1, int(crop.height * k))), Image.LANCZOS)
        canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        # horizontal zentriert, unten bündig (gemeinsame Fußlinie)
        canvas.paste(crop, ((W - crop.width) // 2, H - pad - crop.height), crop)
        path = os.path.join(out, f"{name}.{fmt}")
        canvas.save(path, quality=90) if fmt == "webp" else canvas.save(path)
        print("  ->", path, canvas.size)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("src")
    ap.add_argument("--out", required=True)
    ap.add_argument("--name", help="Name der Figur (1 Zeile mit 4 Posen)")
    ap.add_argument("--names", help="Kommagetrennte Namen (für --rows oder --icons)")
    ap.add_argument("--rows", action="store_true", help="Mehrere Figuren untereinander, je 4 Posen")
    ap.add_argument("--icons", action="store_true", help="Raster aus Einzel-Icons")
    ap.add_argument("--skip-left", type=int, default=0, help="Linken Rand ignorieren (z. B. Beschriftung)")
    ap.add_argument("--tol", type=int, default=38, help="Farbtoleranz Hintergrund")
    ap.add_argument("--gap", type=int, default=6, help="Mindestabstand zwischen Objekten (px)")
    ap.add_argument("--max-height", type=int, default=512, help="Zielhöhe der Figuren")
    ap.add_argument("--fmt", default="webp", choices=["webp", "png"])
    args = ap.parse_args()

    im = remove_background(Image.open(args.src), args.tol)
    a = im.getchannel("A")
    W, H = im.size
    area = (args.skip_left, 0, W, H)
    min_size = max(12, min(W, H) // 40)

    if args.rows or args.icons:
        rows = spans(row_profile(a, area), args.gap, min_size * 2)
        names = (args.names or "").split(",") if args.names else []
        if args.icons:
            boxes = []
            for ry0, ry1 in rows:
                boxes += split_objects(a, (area[0], ry0, W, ry1), args.gap, min_size)
            names = names + [f"icon_{i}" for i in range(len(names), len(boxes))]
            for b, n in zip(boxes, names):
                save_set(im, [b], [n], args.out, 8, args.fmt)
            return
        for idx, (ry0, ry1) in enumerate(rows):
            boxes = split_objects(a, (area[0], ry0, W, ry1), args.gap, min_size)
            boxes = [b for b in boxes if (b[2] - b[0]) * (b[3] - b[1]) > min_size * min_size * 4]
            name = names[idx] if idx < len(names) else f"figur_{idx}"
            if len(boxes) != 4:
                print(f"! {name}: {len(boxes)} Objekte statt 4 gefunden – Zeile übersprungen", file=sys.stderr)
                continue
            print(name)
            save_set(im, boxes, [f"{name}_{p}" for p in POSES], args.out, 6, args.fmt, args.max_height)
        return

    if not args.name:
        ap.error("--name fehlt")
    boxes = split_objects(a, area, args.gap, min_size)
    boxes = sorted(boxes, key=lambda b: (b[2] - b[0]) * (b[3] - b[1]), reverse=True)[:4]
    boxes.sort(key=lambda b: b[0])
    if len(boxes) != 4:
        sys.exit(f"Nur {len(boxes)} Posen gefunden – Hintergrund einheitlicher machen oder --tol erhöhen.")
    save_set(im, boxes, [f"{args.name}_{p}" for p in POSES], args.out, 6, args.fmt, args.max_height)


if __name__ == "__main__":
    main()
