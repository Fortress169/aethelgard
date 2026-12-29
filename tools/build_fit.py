"""Misst, wie jedes Ausrüstungsbild in seinem Rucksackfeld liegen muss, und schreibt js/fit.js.
Aufruf nach neuen oder geänderten Bildern in assets/items/ oder assets/ui/it_*:  python3 tools/build_fit.py
Je Bild: [b, h, mx, my,  winkel, b2, h2, mx2, my2]
  b, h, mx, my   Umriss des Motivs, wie es gemalt ist (Anteil der Bildkante; Mitte gegen die Bildmitte)
  winkel         Grad, um die das Bild gedreht wird, damit ein schräg gemaltes, langes Motiv aufrecht steht (0 = nicht lang)
  b2 … my2       Umriss nach dieser Drehung
Dazu je Bild der kleinste Kreis um das Motiv (für die runden Medaillons der Rucksack-Leiste): [mx, my, r]
  mx, my         Mitte des Kreises gegen die Bildmitte, r = Halbmesser (alles als Anteil der Bildkante)
Und für Waldstücke in freier Form (js/forest.js), wie das Bild darin liegt: AG.FORMFIT (siehe poly)"""
import glob, json, math, os, re
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = 256


def box(a):
    ys, xs = np.nonzero(a > 40)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    return [(x1 - x0) / N, (y1 - y0) / N, ((x0 + x1) / 2 - N / 2) / N, ((y0 + y1) / 2 - N / 2) / N]


def fit(path, liegt=False):
    """liegt: Das Stück ist breiter als hoch (2x1). Ist das Motiv selbst schon breit, bleibt es, wie es gemalt ist."""
    im = Image.open(path).convert('RGBA')
    im.thumbnail((N, N), Image.LANCZOS)
    sq = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    sq.paste(im, ((N - im.width) // 2, (N - im.height) // 2))
    a = np.asarray(sq)[:, :, 3].astype(float)
    ys, xs = np.nonzero(a > 40)
    w = a[ys, xs]
    mx, my = np.average(xs, weights=w), np.average(ys, weights=w)
    xx, yy, xy = np.average((xs - mx) ** 2, weights=w), np.average((ys - my) ** 2, weights=w), np.average((xs - mx) * (ys - my), weights=w)
    th = 0.5 * math.atan2(2 * xy, xx - yy)                      # Längsachse gegen die Waagrechte (y zeigt nach unten)
    l1 = (xx + yy) / 2 + math.hypot((xx - yy) / 2, xy)
    l2 = (xx + yy) / 2 - math.hypot((xx - yy) / 2, xy)
    rot = -90 - math.degrees(th)                               # CSS-Drehung (im Uhrzeigersinn positiv), nach der die Achse senkrecht steht
    if liegt: rot -= 90                                        # hier soll die Achse liegen
    while rot <= -90: rot += 180
    while rot > 90: rot -= 180
    out = [round(float(v), 3) for v in box(a)]
    # lang und schräg gemalt? Dann aufrichten. Aufrechte Motive (Laterne) und kompakte (Schild, Buch) bleiben, wie sie sind.
    if math.sqrt(l1 / l2) >= 1.5 and abs(rot) > 12 and not (liegt and out[0] >= out[1] * 0.9):
        # auf doppelt so großer Fläche drehen: lange Motive liegen auf der Diagonale und reichen bis in die Ecken
        big = Image.new('RGBA', (N * 2, N * 2), (0, 0, 0, 0)); big.paste(sq, (N // 2, N // 2))
        r = big.rotate(-rot, resample=Image.BICUBIC)                # PIL dreht gegen den Uhrzeigersinn, daher das Minus
        ra = np.asarray(r)[:, :, 3].astype(float)
        ys, xs = np.nonzero(ra > 40)
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        out += [round(rot)] + [round(float(v), 3) for v in ((x1 - x0) / N, (y1 - y0) / N, ((x0 + x1) / 2 - N) / N, ((y0 + y1) / 2 - N) / N)]
    else:
        out += [0]
    return out


def circle(path):
    """Kleinster Kreis um alle deckenden Punkte des Motivs (Näherung nach Bădoiu und Clarkson, auf 0,1 % der Bildkante genau)"""
    im = Image.open(path).convert('RGBA')
    im.thumbnail((N, N), Image.LANCZOS)
    sq = Image.new('RGBA', (N, N), (0, 0, 0, 0))
    sq.paste(im, ((N - im.width) // 2, (N - im.height) // 2))
    a = np.asarray(sq)[:, :, 3] > 40
    pts = []                                                    # nur der Rand zählt: je Zeile der erste und der letzte deckende Punkt
    for y in np.nonzero(a.any(axis=1))[0]:
        xs = np.nonzero(a[y])[0]
        pts += [(xs[0], y), (xs[0], y + 1), (xs[-1] + 1, y), (xs[-1] + 1, y + 1)]
    pts = np.array(pts, dtype=float)
    c = pts.mean(axis=0)
    for i in range(1, 3000):
        far = pts[np.argmax(((pts - c) ** 2).sum(axis=1))]
        c = c + (far - c) / (i + 1)
    r = math.sqrt(((pts - c) ** 2).sum(axis=1).max())
    return [round(float((c[0] - N / 2) / N), 3), round(float((c[1] - N / 2) / N), 3), round(float(r / N), 3)]


# ---------- Freie Formen (Winkel, Haken, Treppe, T, Kreuz) ----------
# Das Bild soll seine Form so gut füllen wie möglich und nirgends überstehen. Maße wie im Rucksack: Feld 46, Fuge 3, Ecken 8 Punkte rund.
CELL, GAP, ROUND, RAND, F = 46, 3, 8, 2.5, 256


def forms():
    """id → Feldermuster, z. B. ['X.', 'XX'] (steht in js/forest.js am Stück)"""
    t = '\n'.join(open(os.path.join(ROOT, f), encoding='utf8').read() for f in ('js/forest.js', 'js/cave.js'))
    return {m[1]: m[2].split('/') for m in re.finditer(r"\['(\w+)', '[^'\n]*',[^\]\n]*?'([X.]+(?:/[X.]+)+)'", t)}


def lying():
    """Stücke mit zwei Feldern nebeneinander"""
    t = '\n'.join(open(os.path.join(ROOT, f), encoding='utf8').read() for f in ('js/forest.js', 'js/cave.js'))
    return {m[1] for m in re.finditer(r"\['(\w+)', '[^'\n]*',[^\]\n]*?'2x1'", t)}


# Was steht oder hängt, wird nicht schräg gelegt, nur damit es etwas größer ins Feld passt
GERADE = {'f_kristallthron', 'f_kronleuchter', 'f_sternenzug'}


def mask(rows):
    z, h, w = 4, len(rows), len(rows[0]); P = CELL + GAP
    im = Image.new('1', ((w * P - GAP) * z, (h * P - GAP) * z)); d = ImageDraw.Draw(im); R = RAND
    on = lambda x, y: 0 <= y < h and 0 <= x < w and rows[y][x] == 'X'
    for y in range(h):
        for x in range(w):
            if not on(x, y): continue
            a, b = x * P, y * P
            d.rounded_rectangle([(a + R) * z, (b + R) * z, (a + CELL - R) * z, (b + CELL - R) * z], radius=(ROUND - R) * z, fill=1)
            if on(x + 1, y): d.rectangle([(a + 23) * z, (b + R) * z, (a + P + 23) * z, (b + CELL - R) * z], fill=1)
            if on(x, y + 1): d.rectangle([(a + R) * z, (b + 23) * z, (a + CELL - R) * z, (b + P + 23) * z], fill=1)
    a = np.pad(np.asarray(im.resize((w * P - GAP, h * P - GAP), Image.BOX).convert('L')) > 127, 16)
    r = ROUND; yy, xx = np.mgrid[-r:r + 1, -r:r + 1]
    a = ndimage.binary_closing(a, xx * xx + yy * yy <= r * r + .5)[16:-16, 16:-16].copy()      # innen liegende Ecken sind ausgerundet
    top = [x for x in range(w) if on(x, 0)]                                                     # oben links sitzt das Zeichen der Familie
    H, W = a.shape; yy, xx = np.mgrid[0:H, 0:W]; a[(xx - top[0] * P - 5) ** 2 + (yy - 5) ** 2 < 9 ** 2] = False
    return a


def poly(path, rows):
    """Größtes Bild, das ganz in der Form liegt: [Kante des Bilds, Winkel, Mitte x, Mitte y] in Punkten"""
    im = Image.open(path).convert('RGBA'); im.thumbnail((N, N), Image.LANCZOS)
    sq = Image.new('L', (N, N)); sq.paste(im.getchannel('A'), ((N - im.width) // 2, (N - im.height) // 2))
    free = mask(rows); H, W = free.shape; bad = np.fft.rfft2((~free).astype(float), s=(F, F)); best = None

    def place(r, s):
        k = max(1, round(r.width * s / N)); m = np.asarray(r.resize((k, k), Image.BILINEAR)) > 50
        ys, xs = np.nonzero(m); y0, x0 = ys.min(), xs.min(); m = m[y0:ys.max() + 1, x0:xs.max() + 1]; h, w = m.shape
        if h > H or w > W: return None
        c = np.fft.irfft2(bad * np.conj(np.fft.rfft2(m.astype(float), s=(F, F))), s=(F, F))[:H - h + 1, :W - w + 1]
        ok = np.argwhere(c < 0.5)
        if not len(ok): return None
        y, x = ok[np.argmin(((ok - ok.mean(axis=0)) ** 2).sum(axis=1))]                         # mitten im Spielraum
        return s, x - x0 + k / 2, y - y0 + k / 2

    for g in [0] if os.path.basename(path)[:-5] in GERADE else range(-45, 46, 5):
        r = sq.rotate(-g, expand=True, resample=Image.BILINEAR); r = r.crop((0, 0, max(r.size), max(r.size)))
        lo, hi = (best[0] if best else 30.0), 190.0; p = place(r, lo * 1.002)
        if p is None: continue
        while hi - lo > 0.5:
            mid = (lo + hi) / 2; q = place(r, mid)
            if q: lo, p = mid, q
            else: hi = mid
        best = (p[0], g, p[1], p[2])
    return [round(float(best[0]), 1), best[1], round(float(best[2]), 1), round(float(best[3]), 1)]


res, rund, liegt = {}, {}, lying()
for p in sorted(glob.glob(os.path.join(ROOT, 'assets/items/*.webp'))):
    n = os.path.basename(p)[:-5]
    if not n.startswith('tr_'): res['itm-' + n] = fit(p, n[2:] in liegt); rund['itm-' + n] = circle(p)
for p in sorted(glob.glob(os.path.join(ROOT, 'assets/ui/it_*.webp'))):
    k = 'it-' + os.path.basename(p)[3:-5].replace('_', '-')
    res[k] = fit(p); rund[k] = circle(p)
lage = {'itm-f_' + k: poly(os.path.join(ROOT, 'assets/items/f_' + k + '.webp'), v) for k, v in forms().items()}
rows = lambda d: ',\n'.join(f"  '{k}': {json.dumps(v, separators=(',', ':'))}" for k, v in d.items())
open(os.path.join(ROOT, 'js/fit.js'), 'w', encoding='utf-8').write(
    '/* Lage der Ausrüstungsbilder im Rucksackfeld – erzeugt von tools/build_fit.py, nicht von Hand ändern */\nAG.FIT = {\n' + rows(res) + '\n};\n'
    + '/* Kleinster Kreis um jedes Motiv (Medaillons der Rucksack-Leiste): [mx, my, r] */\nAG.FITC = {\n' + rows(rund) + '\n};\n'
    + '/* Wie das Bild in einer freien Form liegt (Feld 46, Fuge 3): [Kante des Bilds, Winkel, Mitte x, Mitte y] */\nAG.FORMFIT = {\n' + rows(lage) + '\n};\n')
print(len(lage), 'freie Formen')
print(len(res), 'Bilder;', sum(1 for v in res.values() if v[4]), 'davon aufgerichtet')
for k, v in res.items():
    if v[4]: print(' ', k.ljust(22), v[4:])
