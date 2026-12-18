#!/usr/bin/env python3
"""
Aethelgard Sprite-Builder
=========================
Liest die Rohbögen aus art/raw/, stellt sie frei, schneidet die Posen aus,
skaliert jede Figur einheitlich und schreibt:

  assets/units/<figur>_<pose>.webp
  assets/fx/<effekt>.webp
  js/sprites.js            (Maße + Ankerpunkte für das Spiel)

Neue Figur hinzufügen: Rohbild nach art/raw/ legen, unten in UNITS eintragen,
dann  python3 tools/build_sprites.py  ausführen.
Benötigt: pip install pillow numpy scipy
"""
import json
import os

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'art', 'raw')
OUT_UNITS = os.path.join(ROOT, 'assets', 'units')
OUT_FX = os.path.join(ROOT, 'assets', 'fx')

# Figur: (Zielhöhe der Stehpose in px, [(Rohbild, [Posen in Reihenfolge links→rechts])])
UNITS = {
    'bram':  (300, [('bram_a', ['idle', 'run', 'attack']), ('bram_b', ['skill', 'hit', 'ko'])]),
    'lyra':  (300, [('lyra_a', ['idle', 'run', 'attack']), ('lyra_b', ['skill', 'hit', 'ko'])]),
    'pippa': (300, [('pippa_a', ['idle', 'run', 'attack']), ('pippa_b', ['skill', 'hit', 'ko'])]),
    'kael':  (300, [('kael_a', ['idle', 'run', 'attack']), ('kael_b', ['skill', 'hit', 'ko'])]),
    'elowen': (300, [('elowen_a', ['idle', 'run', 'attack']), ('elowen_b', ['skill', 'hit', 'ko'])]),
    'tilda':  (290, [('tilda_a', ['idle', 'run', 'attack']), ('tilda_b', ['skill', 'hit', 'ko'])]),
    'selene': (300, [('selene_a', ['idle', 'run', 'attack']), ('selene_b', ['skill', 'hit', 'ko'])]),
    'rhen':   (290, [('rhen_a', ['idle', 'run', 'attack']), ('rhen_b', ['skill', 'hit', 'ko'])]),
    'borin': (290, [('borin_a', ['idle', 'run', 'attack']), ('borin_b', ['skill', 'hit', 'ko'])]),
    'lumi':  (300, [('lumi_a', ['idle', 'run', 'attack']), ('lumi_b', ['skill', 'hit', 'ko'])]),
    'funkenkobold': (300, [('funkenkobold_a', ['idle', 'run', 'attack']), ('funkenkobold_b', ['skill', 'hit', 'ko'])]),
    'feuerkobold': (300, [('feuerkobold_a', ['idle', 'run', 'attack']), ('feuerkobold_b', ['hit', 'ko'])]),
    'aschegeist': (300, [('aschegeist_a', ['idle', 'run', 'attack']), ('aschegeist_b', ['hit', 'ko'])]),
    'bernsteinwaechter': (380, [('bernsteinwaechter_a', ['idle', 'run', 'attack']),
                                ('bernsteinwaechter_b', ['skill', 'hit', 'ko'])]),
    'kristallkoloss': (380, [('kristallkoloss_a', ['idle', 'run', 'attack']), ('kristallkoloss_b', ['skill', 'hit', 'ko'])]),
    'turmwaechter':   (380, [('turmwaechter_a', ['idle', 'run', 'attack']), ('turmwaechter_b', ['skill', 'hit', 'ko'])]),
    'mondheuler':     (380, [('mondheuler_a', ['idle', 'run', 'attack']), ('mondheuler_b', ['skill', 'hit', 'ko'])]),
    # Gebietsbewohner: Sammelbögen mit drei Gegnern untereinander, je 5 Posen
    'dornenschleicher': (300, [('gegner_a#0', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'pilzschamane': (300, [('gegner_a#1', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'kristallspinne': (300, [('gegner_a#2', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'spiegelkristall': (300, [('gegner_b#0', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'glutschlange': (300, [('gegner_b#1', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'aschenritter': (300, [('gegner_b#2', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'geisterritter': (300, [('gegner_c#0', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'irrlicht': (300, [('gegner_c#1', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'eisgolem': (300, [('gegner_c#2', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'schneeharpyie': (300, [('gegner_d#0', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'harzwaechter': (300, [('gegner_d#1', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'goldmimik': (300, [('gegner_d#2', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'sturmfalke': (300, [('gegner_e#0', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'windgeist': (300, [('gegner_e#1', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'wolkenwidder': (300, [('gegner_e#2', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'donnerkobold': (300, [('gegner_f#0', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'krabbenritter': (300, [('gegner_f#1', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'quallengeist': (300, [('gegner_f#2', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'anglerfisch': (300, [('gegner_g#0', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'muraenenhexe': (300, [('gegner_g#1', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'moorschlick': (300, [('gegner_g#2', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'sumpfhexe': (300, [('gegner_h#0', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'schnappwurz': (300, [('gegner_h#1', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'moorleiche': (300, [('gegner_h#2', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'gewitterroc': (380, [('gewitterroc#0', ['idle', 'run', 'attack']), ('gewitterroc#1', ['skill', 'hit', 'ko'])]),
    'tiefenkraken': (380, [('tiefenkraken#0', ['idle', 'run', 'attack']), ('tiefenkraken#1', ['skill', 'hit', 'ko'])]),
    'moorhydra': (380, [('moorhydra#0', ['idle', 'run', 'attack']), ('moorhydra#1', ['skill', 'hit', 'ko'])]),
    # Zwielichtburg (Stufe 91–100): vier Burgwächter auf einem Bogen mit 4 Zeilen
    'daemmerritter': (300, [('gegner_i#0', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'schattenweberin': (300, [('gegner_i#1', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'gargyl': (300, [('gegner_i#2', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    'uhrwerkhueter': (300, [('gegner_i#3', ['idle', 'run', 'attack', 'hit', 'ko'])]),
    # Dämmerfürst: Phase 1 (die letzte Pose ist die Verwandlung, sie dient als „ko“) und Phase 2
    'daemmerfuerst': (400, [('daemmerfuerst#0', ['idle', 'run', 'attack']), ('daemmerfuerst#1', ['skill', 'hit', 'ko'])]),
    'daemmerfuerst2': (400, [('daemmerfuerst2#0', ['idle', 'run', 'attack']), ('daemmerfuerst2#1', ['skill', 'hit', 'ko'])]),
    # Rang-V-Formen (erwachte Helden)
    'bram5':  (360, [('bram5_a', ['idle', 'run', 'attack']), ('bram5_b', ['skill', 'hit', 'ko'])]),
    # Sammelbögen: drei Helden untereinander, '#n' = Zeile n
    'elowen5': (360, [('awake1_a#0', ['idle', 'run', 'attack']), ('awake1_b#0', ['skill', 'hit', 'ko'])]),
    'lyra5':   (360, [('awake1_a#1', ['idle', 'run', 'attack']), ('awake1_b#1', ['skill', 'hit', 'ko'])]),
    'kael5':   (360, [('awake1_a#2', ['idle', 'run', 'attack']), ('awake1_b#2', ['skill', 'hit', 'ko'])]),
    'borin5':  (360, [('awake2_a#0', ['idle', 'run', 'attack']), ('awake2_b#0', ['skill', 'hit', 'ko'])]),
    'tilda5':  (360, [('awake2_a#1', ['idle', 'run', 'attack']), ('awake2_b#1', ['skill', 'hit', 'ko'])]),
    'selene5': (360, [('awake2_a#2', ['idle', 'run', 'attack']), ('awake2_b#2', ['skill', 'hit', 'ko'])]),
    'rhen5':   (360, [('awake3_a#0', ['idle', 'run', 'attack']), ('awake3_b#0', ['skill', 'hit', 'ko'])]),
    'lumi5':   (360, [('awake3_a#1', ['idle', 'run', 'attack']), ('awake3_b#1', ['skill', 'hit', 'ko'])]),
    'pippa5':  (360, [('awake3_a#2', ['idle', 'run', 'attack']), ('awake3_b#2', ['skill', 'hit', 'ko'])]),
}
# Figuren, die im Spiel größer gezeichnet werden als normale Helden (Rang-V-Formen)
DEHALO = {'lumi5': {'skill'}}
NODUST = {'borin5': {'run'}, 'tilda5': {'run'}}
GROW = {'bram5': 1.38, 'elowen5': 1.38, 'lyra5': 1.38, 'kael5': 1.38, 'borin5': 1.38, 'tilda5': 1.38, 'selene5': 1.38, 'rhen5': 1.38, 'lumi5': 1.38, 'pippa5': 1.38}
# Bögen mit gemaltem Bodenschatten: der Schatten wird entfernt (das Spiel zeichnet einen eigenen)
SHADOW = {'bram5', 'elowen5', 'lyra5', 'kael5', 'borin5', 'tilda5', 'selene5', 'rhen5', 'lumi5', 'pippa5'}
# Gegnerbögen, die nach rechts schauen: werden gespiegelt (Gegner schauen im Spiel nativ nach links)
MIRROR = {'kristallkoloss', 'turmwaechter', 'mondheuler'}
FOES2 = {'dornenschleicher', 'pilzschamane', 'kristallspinne', 'spiegelkristall', 'glutschlange', 'aschenritter', 'geisterritter', 'irrlicht', 'eisgolem', 'schneeharpyie', 'harzwaechter', 'goldmimik'}
MIRROR |= FOES2
# Figuren, bei denen eingeschlossener Hintergrund (Bogen/Sehne, Laternen) entfernt wird
ISLANDS = {'rhen5', 'lumi5', 'pippa5', 'borin5', 'tilda5', 'selene5', 'bram5', 'elowen5', 'lyra5', 'kael5', 'elowen', 'lyra', 'funkenkobold', 'lumi', 'tilda', 'selene', 'rhen', 'kael', 'bram', 'kristallkoloss', 'turmwaechter'}
# Figuren, bei denen kleine abgelöste Teile außerhalb des Körpers (z. B. Bolzen der Nachbarpose) entfernt werden
TIDY = {'tilda'}
# lockerere Erkennung eingeschlossener Hintergrundreste (Toleranz, Mindestgröße)
ISLAND_TOL = {'rhen5': (13.0, 150), 'lumi5': (13.0, 150), 'pippa5': (13.0, 150), 'borin5': (13.0, 150), 'tilda5': (13.0, 150), 'selene5': (13.0, 150), 'bram5': (13.0, 150), 'elowen5': (13.0, 150), 'lyra5': (13.0, 150), 'kael5': (13.0, 150), 'tilda': (13.0, 150), 'kael': (6.5, 150), 'bram': (13.0, 150)}
FOES3 = {'sturmfalke', 'windgeist', 'wolkenwidder', 'donnerkobold', 'krabbenritter', 'quallengeist', 'anglerfisch', 'muraenenhexe', 'moorschlick', 'sumpfhexe', 'schnappwurz', 'moorleiche', 'gewitterroc', 'tiefenkraken', 'moorhydra'}
# Bosse der Gebiete 7–9: alle 6 Posen auf einem Bogen in 2 Zeilen
GRID_ROWS = {'gewitterroc': 2, 'tiefenkraken': 2, 'moorhydra': 2}
MIRROR |= FOES3; FOES2 |= FOES3 - {'wolkenwidder'}   # helle Wolle wäre sonst als Hintergrundinsel verloren
NODUST['wolkenwidder'] = {'run', 'attack'}
SHADOW |= {'wolkenwidder'}
FOES4 = {'daemmerritter', 'schattenweberin', 'gargyl', 'uhrwerkhueter', 'daemmerfuerst', 'daemmerfuerst2'}
GRID_ROWS.update({'gegner_i': 4, 'daemmerfuerst': 2, 'daemmerfuerst2': 2})
MIRROR |= FOES4; FOES2 |= FOES4
SHADOW |= FOES2; ISLANDS |= FOES2; ISLAND_TOL.update({n: (13.0, 150) for n in FOES2})
# Magenta-Bögen mit kräftigem farbigem Leuchten (z. B. goldene Laterne)
STRONG_KEY = {'lumi'}
# Posen, die über ihre Spalte hinausragen: Teile werden nach Zusammenhang statt nach Spalte zugeordnet
OVERLAP = {'bram5'}
# Alter Monsterbogen: eine Figur pro Zeile, 4 Posen
SHEET_ROWS = ('monsterbogen_1', 92,
              ['eiskobold', 'frostwolf', 'yeti', 'frostgeist', 'feuerkobold',
               'lavagolem', 'aschegeist', 'glitzerkralle', 'hortdrache'],
              ['idle', 'attack', 'hit', 'ko'])
EFFECTS = ('effekte_1', 3, 3, ['bolt', 'flask', 'slash', 'impact', 'heal', 'shard', 'leaves', 'levelup', 'rune'])


def load(name):
    """Rohbild laden. 'bogen#1' = nur Zeile 1 eines Sammelbogens (mehrere Figuren untereinander)."""
    base, _, row = name.partition('#')
    px = np.asarray(Image.open(os.path.join(RAW, base + '.webp')).convert('RGB')).astype(np.float32)
    return grid_row(px, int(row)) if row else px


_GRID = {}
def grid_cell_row(sheet, idx, n=3, **kw):
    """Sammelbogen-Zeile freigestellt: das ganze Bild wird freigestellt, jedes zusammenhängende Teil
    gehört zu der Zeile, in der sein Schwerpunkt liegt (Leuchten darf so über die Zeilengrenze ragen).
    Teile, die zwei Zeilen verbinden (zwei Figuren berühren sich), werden an der Zeilengrenze getrennt.
    Gibt (px, rgb, alpha) für den Bildstreifen dieser Zeile zurück; fremde Teile sind ausgeblendet."""
    base = sheet.partition('#')[0]
    key = (base, tuple(sorted(kw.items())))
    if key not in _GRID:
        px = load(base)
        rgb, alpha = cut_background(px, **kw)
        H = px.shape[0]
        rows = [grid_row_bounds(px, i, n) for i in range(n)]
        hard = np.zeros(H, int)
        for i, (r0, r1) in enumerate(rows):
            hard[r0:r1] = i
        lab, k = ndimage.label(ndimage.binary_dilation(alpha > 0.04, iterations=3))
        own = np.broadcast_to(hard[:, None], alpha.shape).copy()   # Standard: harte Zeilengrenze
        objs = ndimage.find_objects(lab)
        for j, sl in enumerate(objs, 1):
            m = lab[sl] == j
            w = alpha[sl] * m
            per = np.array([w[(hard[sl[0]] == i)].sum() for i in range(n)])
            if per.sum() <= 0:
                continue
            o = own[sl]
            # gehört fast ganz zu einer Zeile: ganzes Teil dorthin (auch was über die Grenze ragt)
            if per.max() >= 0.85 * per.sum():
                o[m] = int(np.argmax(per))
            else:
                # zwei Figuren berühren sich: an der dünnsten Stelle des Teils nahe der Grenze trennen
                for i in range(n - 1):
                    if per[i] <= 0 or per[i + 1] <= 0:
                        continue
                    b = rows[i][1] - sl[0].start
                    r = int(H * 0.08)
                    lo_, hi_ = max(1, b - r), min(m.shape[0] - 1, b + r)
                    prof = w.sum(axis=1)
                    cy = lo_ + int(np.argmin(prof[lo_:hi_])) if hi_ > lo_ else b
                    ys = np.arange(m.shape[0])[:, None]
                    o[m & (ys < cy) & (o >= i)] = i
                    o[m & (ys >= cy) & (o <= i + 1)] = i + 1
            own[sl] = o
        _GRID[key] = (px, rgb, alpha, own)
    px, rgb, alpha, own = _GRID[key]
    a = np.where(own == idx, alpha, 0)
    ys = np.where((a > 0.04).any(axis=1))[0]
    y0, y1 = max(0, ys.min() - 4), min(px.shape[0], ys.max() + 5)
    return px[y0:y1], rgb[y0:y1], np.ascontiguousarray(a[y0:y1])


def grid_row_bounds(px, idx, n=3):
    full = grid_row(px, idx, n, bounds=True)
    return full


def grid_row(px, idx, n=3, bounds=False):
    """Zeile idx von n eines Sammelbogens: Inhaltsbänder über den Abstand zur Hintergrundfarbe finden,
    geschnitten wird in der Mitte der Lücken (so bleibt weiches Leuchten am Rand erhalten)."""
    border = np.concatenate([px[0], px[-1], px[:, 0], px[:, -1]])
    bg = np.median(border, axis=0)
    filled = (np.sqrt(((px - bg) ** 2).sum(axis=2)) > 40).sum(axis=1) > 3
    runs, start = [], None
    for y, v in enumerate(list(filled) + [False]):
        if v and start is None:
            start = y
        elif not v and start is not None:
            runs.append([start, y]); start = None
    while len(runs) > n:   # kleinste Lücke schließen, bis n Bänder übrig sind
        g = int(np.argmin([runs[i + 1][0] - runs[i][1] for i in range(len(runs) - 1)]))
        runs[g][1] = runs[g + 1][1]; del runs[g + 1]
    if len(runs) == n:
        cut = [0] + [(runs[i][1] + runs[i + 1][0]) // 2 for i in range(n - 1)] + [px.shape[0]]
    else:   # Zeilen berühren sich fast: an der leersten Bildzeile nahe der gleichmäßigen Teilung schneiden
        fill = (np.sqrt(((px - bg) ** 2).sum(axis=2)) > 40).sum(axis=1)
        H, r = px.shape[0], int(px.shape[0] * 0.08)
        cut = [0] + [int(H * i / n) - r + int(np.argmin(fill[int(H * i / n) - r:int(H * i / n) + r])) for i in range(1, n)] + [H]
    if bounds:
        return cut[idx], cut[idx + 1]
    return np.ascontiguousarray(px[cut[idx]:cut[idx + 1]])


def cut_background(px, lo=16.0, hi=48.0, islands=False, itol=6.5, isize=600, strong=False):
    """Weiche Freistellung: Hintergrund, der mit dem Bildrand verbunden ist, wird transparent.
    Halbtransparente Kanten (Glühen) werden farblich vom Hintergrund 'entmischt'."""
    glow = None
    h, w, _ = px.shape
    border = np.concatenate([px[0], px[-1], px[:, 0], px[:, -1]])
    bg = np.median(border, axis=0)
    dist = np.sqrt(((px - bg) ** 2).sum(axis=2))
    cand = dist < hi
    lab, _ = ndimage.label(cand)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    region = np.isin(lab, edge[edge > 0])
    # eingeschlossene Hintergrund-Inseln (z. B. zwischen Bogen und Sehne): groß und fast genau Hintergrundfarbe
    tight, nt = ndimage.label(dist < itol) if islands else (None, 0)
    if nt:
        sizes = ndimage.sum(np.ones_like(dist), tight, index=np.arange(1, nt + 1))
        big = np.where(sizes > isize)[0] + 1
        if len(big):
            isl = np.isin(tight, big) & ~region
            isl = ndimage.binary_dilation(isl, iterations=5) & cand
            region |= isl
    alpha = np.ones((h, w), np.float32)
    alpha[region] = np.clip((dist[region] - lo) / (hi - lo), 0, 1)
    if bg[1] < 80 and bg[0] > 180 and bg[2] > 180:
        # Magenta-Hintergrund: Glühen/Schimmer, das mit dem Hintergrund verbunden ist, nach Farbabstand freistellen
        # Leuchten ist hell: sein Grünanteil stammt nur aus dem Leuchten, daraus folgt die Deckkraft.
        # Betroffen sind alle Magenta-Flächen, die echten Hintergrund enthalten (auch eingeschlossene Löcher).
        ex = np.minimum(px[..., 0], px[..., 2]) - px[..., 1]
        if strong:
            spill, ns = ndimage.label(ex > 18)
            pure = np.unique(spill[ex > 200])
            glow = np.isin(spill, pure[pure > 0]) | (ex > 90)   # auch eingeschlossene, stark magentafarbene Flächen
            ka = np.clip(px[..., 1] / 250.0, 0, 1)
        else:
            spill, _ = ndimage.label(ex > 18)
            edge2 = np.unique(np.concatenate([spill[0], spill[-1], spill[:, 0], spill[:, -1]]))
            glow = np.isin(spill, edge2[edge2 > 0])
            ka = np.clip(1 - (ex - 18) / (bg[0] - bg[1] - 18), 0, 1)
        alpha[glow] = np.minimum(alpha[glow], ka[glow])
    a = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.clip((px - (1 - a) * bg) / a, 0, 255)
    if strong and glow is not None:
        # dunkle Magenta-Schatten würden beim Entmischen grün: Grün nicht über Rot/Blau steigen lassen
        g = np.minimum(rgb[..., 1], (rgb[..., 0] + rgb[..., 2]) / 2 + 20)
        rgb[..., 1] = np.where(glow, g, rgb[..., 1])
    return rgb, alpha


def strip_shadow(px, rgb, alpha):
    """Gemalten Bodenschatten entfernen: abgedunkelter Hintergrund (gleicher Farbton, wenig Sättigung)
    im unteren Bereich jeder Figur, der mit dem Hintergrund verbunden ist."""
    border = np.concatenate([px[0], px[-1], px[:, 0], px[:, -1]])
    bg = np.median(border, axis=0)
    lum = px.mean(axis=2)
    chroma = px.max(axis=2) - px.min(axis=2)
    # Farbton wie der Hintergrund: Verhältnis der Kanäle passt
    rel = px / np.maximum(bg, 1)
    flat = (rel.max(axis=2) - rel.min(axis=2)) < 0.12
    cand = flat & (chroma < 45) & (lum > 120) & (alpha > 0)
    soft = alpha < 0.999
    lab, _ = ndimage.label(cand | (alpha < 0.05))
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    conn = np.isin(lab, edge[edge > 0]) & cand
    h = px.shape[0]
    rows = np.where((alpha > 0.5).any(axis=1))[0]
    y0 = rows.max() - int(0.16 * (rows.max() - rows.min())) if len(rows) else h
    band = np.zeros_like(alpha, bool); band[y0:] = True
    kill = conn & band
    out = alpha.copy(); out[kill] = 0
    return rgb, out


def column_splits(alpha, n, x0=0):
    """Trennlinien zwischen n Posen: jeweils die 'leerste' Spalte nahe der gleichmäßigen Teilung."""
    w = alpha.shape[1] - x0
    prof = alpha[:, x0:].sum(axis=0)
    cuts = [x0]
    for i in range(1, n):
        c = int(w * i / n)
        r = int(w * 0.12)
        seg = prof[c - r:c + r]
        cuts.append(x0 + c - r + int(np.argmin(seg)))
    cuts.append(alpha.shape[1])
    return cuts


def tidy(alpha, cuts):
    """Kleine abgelöste Teile entfernen, die in ihrer Spalte außerhalb des Hauptkörpers liegen."""
    alpha = alpha.copy()
    for i in range(len(cuts) - 1):
        a = alpha[:, cuts[i]:cuts[i + 1]]
        lab, n = ndimage.label(ndimage.binary_dilation(a > 0.08, iterations=3))
        if n < 2:
            continue
        sizes = ndimage.sum(a > 0.08, lab, range(1, n + 1))
        main = lab == (int(np.argmax(sizes)) + 1)
        xs = np.where(main.any(axis=0))[0]
        far = ndimage.distance_transform_edt(~main)
        for k in range(1, n + 1):
            m = lab == k
            if sizes[k - 1] < 0.03 * sizes.max():
                mx = np.where(m.any(axis=0))[0]
                outside = mx[-1] < xs[0] + 0.12 * (xs[-1] - xs[0]) or mx[0] > xs[-1] - 0.12 * (xs[-1] - xs[0])
                if outside or far[m].min() > 30:
                    a[m] = 0
    return alpha


def bbox(alpha, thr=0.08):
    ys, xs = np.where(alpha > thr)
    if len(xs) == 0:
        return None
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def save_rgba(rgb, alpha, path, scale):
    img = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), 'RGBA')
    if scale != 1:
        img = img.resize((max(1, round(img.width * scale)), max(1, round(img.height * scale))), Image.LANCZOS)
    img.save(path, quality=90, method=6)
    return img.size


def dedust(p, sat_max=0.16):
    """Graue Staubwolken neben dem Körper entfernen (getrennte, farblose Teile)."""
    a, rgb = p['alpha'], p['rgb']
    lab, n = ndimage.label(ndimage.binary_dilation(a > 0.04, iterations=2))
    if n < 2:
        return p
    mass = ndimage.sum(a, lab, range(1, n + 1))
    big = int(np.argmax(mass)) + 1
    f = rgb.astype(float) / (255.0 if rgb.max() > 1.5 else 1.0)
    sat = f.max(axis=2) - f.min(axis=2)
    a = a.copy()
    for k in range(1, n + 1):
        m = lab == k
        if k != big and (sat[m] * a[m]).sum() / max(a[m].sum(), 1e-6) < sat_max:
            a[m] = 0
    bx0, by0, bx1, by1 = bbox(a)
    return dict(rgb=rgb[by0:by1, bx0:bx1], alpha=a[by0:by1, bx0:bx1],
                ax=float((a[by0:by1, bx0:bx1].sum(axis=0) * np.arange(bx1 - bx0)).sum() / a.sum()), ay=float(by1 - by0))


def dehalo(p, thr=0.6):
    """Halbdurchsichtigen Lichtschein um die Figur entfernen, nur der Körper bleibt."""
    a = np.where(p['alpha'] < thr, 0, p['alpha'])
    lab, n = ndimage.label(a > 0)
    if n:
        big = int(np.argmax(ndimage.sum(a > 0, lab, range(1, n + 1)))) + 1
        a = np.where(lab == big, a, 0)
    bx0, by0, bx1, by1 = bbox(a)
    a = a[by0:by1, bx0:bx1]
    return dict(rgb=p['rgb'][by0:by1, bx0:bx1], alpha=a,
                ax=float((a.sum(axis=0) * np.arange(bx1 - bx0)).sum() / a.sum()), ay=float(by1 - by0))


def extract_by_parts(rgb, alpha, cuts, despeck=False):
    """Jedes zusammenhängende Teil gehört zu der Pose, in deren Spalte sein Schwerpunkt liegt.
    despeck: winzige Splitter weit weg vom Körper (z. B. Striche der Nachbarpose) fallen weg."""
    lab, n = ndimage.label(ndimage.binary_dilation(alpha > 0.04, iterations=4))
    cx = ndimage.center_of_mass(alpha, lab, range(1, n + 1))
    mass = ndimage.sum(alpha, lab, range(1, n + 1))
    owner = np.zeros(n + 1, int) - 1
    for k, (_, x) in enumerate(cx, 1):
        owner[k] = max(0, min(len(cuts) - 2, int(np.searchsorted(cuts, x, side='right')) - 1))
    if despeck:
        for i in range(len(cuts) - 1):
            ks = [k for k in range(1, n + 1) if owner[k] == i]
            if len(ks) < 2:
                continue
            big = max(ks, key=lambda k: mass[k - 1])
            far = ndimage.distance_transform_edt(lab != big)
            for k in ks:
                if k != big and mass[k - 1] < 0.004 * mass[big - 1] and far[lab == k].min() > 60:
                    owner[k] = -1
    poses = []
    for i in range(len(cuts) - 1):
        a = np.where(owner[lab] == i, alpha, 0)
        bx0, by0, bx1, by1 = bbox(a)
        sub_a = a[by0:by1, bx0:bx1]
        sub_rgb = rgb[by0:by1, bx0:bx1]
        cxp = float((sub_a.sum(axis=0) * np.arange(sub_a.shape[1])).sum() / sub_a.sum())
        poses.append(dict(rgb=sub_rgb, alpha=sub_a, ax=cxp, ay=float(sub_a.shape[0])))
    return poses


def extract_poses(rgb, alpha, cuts, rows=None):
    poses = []
    y0, y1 = rows or (0, alpha.shape[0])
    for i in range(len(cuts) - 1):
        a = alpha[y0:y1, cuts[i]:cuts[i + 1]].copy()
        # Bruchstücke der Nachbarpose entfernen: kleine Teile, die den Schnittrand berühren
        lab, n = ndimage.label(a > 0.08)
        if n > 1:
            sizes = ndimage.sum(np.ones_like(a), lab, range(1, n + 1))
            total = sizes.sum()
            for k in range(1, n + 1):
                m = lab == k
                xs = np.where(m.any(axis=0))[0]
                touches = xs[0] <= 1 or xs[-1] >= a.shape[1] - 2
                if touches and sizes[k - 1] < 0.08 * total:
                    a[ndimage.binary_dilation(m, iterations=2)] = 0
        b = bbox(a)
        bx0, by0, bx1, by1 = b
        sub_a = a[by0:by1, bx0:bx1]
        sub_rgb = rgb[y0:y1, cuts[i]:cuts[i + 1]][by0:by1, bx0:bx1]
        # Ankerpunkt: Schwerpunkt (x) auf Fußhöhe (unterer Rand)
        cx = float((sub_a.sum(axis=0) * np.arange(sub_a.shape[1])).sum() / sub_a.sum())
        poses.append(dict(rgb=sub_rgb, alpha=sub_a, ax=cx, ay=float(sub_a.shape[0])))
    return poses


def write_unit(name, poses_by_name, target_h, manifest):
    idle = poses_by_name['idle']
    k = target_h / idle['alpha'].shape[0]
    info = {'h': target_h, 'poses': {}}
    for pose, p in poses_by_name.items():
        w, h = save_rgba(p['rgb'], p['alpha'], os.path.join(OUT_UNITS, f'{name}_{pose}.webp'), k)
        info['poses'][pose] = {'w': w, 'h': h, 'ax': round(p['ax'] * k, 1), 'ay': round(p['ay'] * k, 1)}
    # Große Standpose für Vorschauen (Gebiet, Sammlung) in voller Auflösung
    kb = min(1, 640 / idle['alpha'].shape[0])
    bw, bh = save_rgba(idle['rgb'], idle['alpha'], os.path.join(OUT_UNITS, f'{name}_big.webp'), kb)
    info['big'] = [bw, bh]
    if name in GROW:
        info['grow'] = GROW[name]
    manifest['units'][name] = info
    print(f'  {name}: {", ".join(info["poses"])} · groß {bw}×{bh}')


def main():
    os.makedirs(OUT_UNITS, exist_ok=True)
    os.makedirs(OUT_FX, exist_ok=True)
    manifest = {'units': {}, 'fx': {}}
    # Schnellmodus: ONLY=name1,name2 baut nur diese Figuren und behält den Rest aus js/sprites.js
    only = set(filter(None, os.environ.get('ONLY', '').split(',')))
    if only:
        with open(os.path.join(ROOT, 'js', 'sprites.js')) as f:
            manifest = json.loads(f.read().split('AG.SPRITES = ', 1)[1].rstrip().rstrip(';'))

    for name, (target_h, sheets) in UNITS.items():
        if only and name not in only:
            continue
        by = {}
        for sheet, pose_names in sheets:
            tol, size = ISLAND_TOL.get(name, (6.5, 600))
            kw = dict(islands=name in ISLANDS, itol=tol, isize=size, strong=name in STRONG_KEY)
            if '#' in sheet:
                px, rgb, alpha = grid_cell_row(sheet, int(sheet.partition('#')[2]), n=GRID_ROWS.get(sheet.partition('#')[0], 3), **kw)
            else:
                px = load(sheet)
                rgb, alpha = cut_background(px, **kw)
            if name in SHADOW:
                rgb, alpha = strip_shadow(px, rgb, alpha)
            cuts = column_splits(alpha, len(pose_names))
            ex = (lambda r, a, c: extract_by_parts(r, a, c, despeck='#' in sheet)) if name in OVERLAP or '#' in sheet else extract_poses
            if name in TIDY:
                alpha = tidy(alpha, cuts)
            for pn, p in zip(pose_names, ex(rgb, alpha, cuts)):
                if name in MIRROR:
                    p = dict(rgb=p['rgb'][:, ::-1], alpha=p['alpha'][:, ::-1],
                             ax=p['alpha'].shape[1] - p['ax'], ay=p['ay'])
                if pn in NODUST.get(name, ()):
                    p = dedust(p)
                if pn in DEHALO.get(name, ()):
                    p = dehalo(p)
                by[pn] = p
        write_unit(name, by, target_h, manifest)

    if only:
        with open(os.path.join(ROOT, 'js', 'sprites.js'), 'w') as f:
            f.write('/* Automatisch erzeugt von tools/build_sprites.py – nicht von Hand bearbeiten */\n')
            f.write('window.AG = window.AG || {};\nAG.SPRITES = ' + json.dumps(manifest, separators=(',', ':')) + ';\n')
        print('fertig (nur ' + ', '.join(sorted(only)) + ')')
        return

    sheet, skip, names, pose_names = SHEET_ROWS
    rgb, alpha = cut_background(load(sheet))
    prof = (alpha[:, skip:] > 0.08).sum(axis=1) > 0
    rows, start = [], None
    for y, v in enumerate(list(prof) + [False]):
        if v and start is None:
            start = y
        elif not v and start is not None:
            if y - start > 40:
                rows.append((start, y))
            start = None
    for name, (r0, r1) in zip(names, rows):
        if name in UNITS: continue   # gibt es schon als eigenen, hochaufgelösten Bogen
        band = alpha[r0:r1]
        cuts = column_splits(band, 4, skip)
        poses = extract_poses(rgb[r0:r1], band, cuts)
        write_unit(name, dict(zip(pose_names, poses)), 240 if name not in ('glitzerkralle', 'hortdrache') else 340, manifest)

    # Effekte: schwarzer Hintergrund -> Alpha über Helligkeit ("unscreen")
    sheet, cols, rws, fx_names = EFFECTS
    px = load(sheet)
    a = np.clip(px.max(axis=2) / 255.0 * 1.25, 0, 1)
    rgb = np.clip(px / np.maximum(a, 1e-3)[..., None], 0, 255)
    H, W = a.shape
    for i, fname in enumerate(fx_names):
        cx, cy = i % cols, i // cols
        x0, x1 = W * cx // cols, W * (cx + 1) // cols
        y0, y1 = H * cy // rws, H * (cy + 1) // rws
        sa = a[y0:y1, x0:x1].copy()
        sa[sa < 0.05] = 0
        b = bbox(sa, 0.05)
        bx0, by0, bx1, by1 = b
        w, h = save_rgba(rgb[y0:y1, x0:x1][by0:by1, bx0:bx1], sa[by0:by1, bx0:bx1],
                         os.path.join(OUT_FX, f'{fname}.webp'), min(1, 360 / max(bx1 - bx0, by1 - by0)))
        manifest['fx'][fname] = {'w': w, 'h': h}
    print('  Effekte:', ', '.join(fx_names))

    with open(os.path.join(ROOT, 'js', 'sprites.js'), 'w') as f:
        f.write('/* Automatisch erzeugt von tools/build_sprites.py – nicht von Hand bearbeiten */\n')
        f.write('window.AG = window.AG || {};\nAG.SPRITES = ' + json.dumps(manifest, separators=(',', ':')) + ';\n')
    print('fertig')


if __name__ == '__main__':
    main()
