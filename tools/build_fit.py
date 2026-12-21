"""Misst, wie jedes Ausrüstungsbild in seinem Rucksackfeld liegen muss, und schreibt js/fit.js.
Aufruf nach neuen oder geänderten Bildern in assets/items/ oder assets/ui/it_*:  python3 tools/build_fit.py
Je Bild: [b, h, mx, my,  winkel, b2, h2, mx2, my2]
  b, h, mx, my   Umriss des Motivs, wie es gemalt ist (Anteil der Bildkante; Mitte gegen die Bildmitte)
  winkel         Grad, um die das Bild gedreht wird, damit ein schräg gemaltes, langes Motiv aufrecht steht (0 = nicht lang)
  b2 … my2       Umriss nach dieser Drehung
Dazu je Bild der kleinste Kreis um das Motiv (für die runden Medaillons der Rucksack-Leiste): [mx, my, r]
  mx, my         Mitte des Kreises gegen die Bildmitte, r = Halbmesser (alles als Anteil der Bildkante)"""
import glob, json, math, os
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = 256


def box(a):
    ys, xs = np.nonzero(a > 40)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    return [(x1 - x0) / N, (y1 - y0) / N, ((x0 + x1) / 2 - N / 2) / N, ((y0 + y1) / 2 - N / 2) / N]


def fit(path):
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
    while rot <= -90: rot += 180
    while rot > 90: rot -= 180
    out = [round(float(v), 3) for v in box(a)]
    # lang und schräg gemalt? Dann aufrichten. Aufrechte Motive (Laterne) und kompakte (Schild, Buch) bleiben, wie sie sind.
    if math.sqrt(l1 / l2) >= 1.5 and abs(rot) > 12:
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


res, rund = {}, {}
for p in sorted(glob.glob(os.path.join(ROOT, 'assets/items/*.webp'))):
    n = os.path.basename(p)[:-5]
    if not n.startswith('tr_'): res['itm-' + n] = fit(p); rund['itm-' + n] = circle(p)
for p in sorted(glob.glob(os.path.join(ROOT, 'assets/ui/it_*.webp'))):
    k = 'it-' + os.path.basename(p)[3:-5].replace('_', '-')
    res[k] = fit(p); rund[k] = circle(p)
rows = lambda d: ',\n'.join(f"  '{k}': {json.dumps(v, separators=(',', ':'))}" for k, v in d.items())
open(os.path.join(ROOT, 'js/fit.js'), 'w', encoding='utf-8').write(
    '/* Lage der Ausrüstungsbilder im Rucksackfeld – erzeugt von tools/build_fit.py, nicht von Hand ändern */\nAG.FIT = {\n' + rows(res) + '\n};\n'
    + '/* Kleinster Kreis um jedes Motiv (Medaillons der Rucksack-Leiste): [mx, my, r] */\nAG.FITC = {\n' + rows(rund) + '\n};\n')
print(len(res), 'Bilder;', sum(1 for v in res.values() if v[4]), 'davon aufgerichtet')
for k, v in res.items():
    if v[4]: print(' ', k.ljust(22), v[4:])
