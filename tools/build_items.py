"""Gegenstands-Symbole aus den Nano-Banana-Bögen (3×3-Raster, Grundausrüstung 5×2) ausschneiden.

Aufruf: python3 tools/build_items.py [bogen …]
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
    # Grundausrüstung der zehn Helden (Raster 5×2)
    'items_g': ['g_holzschild', 'g_rezeptheft', 'g_lehrstab', 'g_wurfdolch', 'g_schmiedehammer',
                'g_jagdbogen', 'g_zahnrad', 'g_gloeckchen', 'g_mondband', 'g_leisetreter'],
    # Fundstücke des Flüsterwalds und drei neue Waffen (Raster 4×3). Feld 8 (Gürteltasche) und Feld 9 (Wächterauge)
    # sind schon gemalt, kommen aber erst mit Paket 2e und Paket 3 ins Spiel.
    'items_f': ['f_wetzstein', 'f_rindenstueck', 'f_mondsplitter', 'f_eschenzweig',
                'f_leuchtpilz', 'f_gluehglas', 'f_runenstein', None,
                'f_waechterauge', 'heldenklinge', 'gluehstab', 'jagdmesser'],
    # Schatz des Flüsterwalds (Paket B, Raster 4×3). Die untere Reihe sind die vier Rezept-Fundstücke (Paket B2).
    'items_h': ['f_wolfsfaehrte', 'f_dornenranke', 'f_keimling', 'f_honigwabe',
                'f_moosherz', 'f_jagdhorn', 'f_feenstaub', 'f_bernsteintropfen',
                'f_reisszahn', 'f_dornenrinde', 'f_honigpilz', 'f_mondlaterne'],
    # Die Familien des Flüsterwalds (Paket V1, Raster 5×4). Leitwolf bis Vollmond sind Glanzstücke, die letzten drei die Brücken-Rezepte.
    'items_v': ['f_baerenkralle', 'f_natternzahn', 'f_klettenkranz', 'f_schlehenzweig', 'f_fliegenpilz',
                'f_nebelmorchel', 'f_sporenbeutel', 'f_hexenroehrling', 'f_irrlicht', 'f_morgentau',
                'f_bienenkorb', 'f_wachssiegel', 'f_loewenzahn', 'f_leitwolf', 'f_urwurzel',
                'f_kroetenkrone', 'f_vollmond', 'f_giftpfeil', 'f_stachelwabe', 'f_sternenhorn'],
    # Der große Rucksack (Paket G, vier Bögen 5×4): die 80 neuen Waldstücke. Ab f_mondwolf auf Bogen 3 auch Leitstücke, Bogen 4 sind Rezepte.
    'items_w1': ['f_phoenixfeder', 'f_geisterkoecher', 'f_wolfsmantel', 'f_sturmfalke', 'f_drachenfalle',
                 'f_stachelgolem', 'f_drachenschuppe', 'f_totempfahl', 'f_moosling', 'f_keilermaske',
                 'f_zauberkauz', 'f_runengeweih', 'f_trollblut', 'f_sternenpanzer', 'f_schlangenranke',
                 'f_regenbogenstein', 'f_spinnenkoenigin', 'f_schneckenburg', 'f_nimmersatt', 'f_drachenhort'],
    'items_w2': ['f_jungbrunnen', 'f_feenglocke', 'f_honigdrache', 'f_bienenritter', 'f_sonnenzepter',
                 'f_schnappmaul', 'f_feenfluegel', 'f_blutfledermaus', 'f_berserkermet', 'f_traumfaenger',
                 'f_sternensand', 'f_zauberspiegel', 'f_seelenfalter', 'f_himmelsglobus', 'f_mondspeer',
                 'f_sternschnuppe', 'f_mondkaefer', 'f_giftapfel', 'f_doppelgaenger', 'f_spukuhr'],
    'items_w3': ['f_giftphiole', 'f_hexenbesen', 'f_hexenring', 'f_bombenpilz', 'f_schleimling',
                 'f_tintenteufel', 'f_basilisk', 'f_giftkobold', 'f_pilzritter', 'f_kristallpilz',
                 'f_runenrabe', 'f_mondwolf', 'f_igelkoenig', 'f_bienenkoenigin', 'f_hexenkessel',
                 'f_steinriese', 'f_wichtelkoenig', 'f_wutpilz', 'f_baumhirte', 'f_hexentrank'],
    'items_w4': ['f_falkenbogen', 'f_runenbaer', 'f_hydra', 'f_greif', 'f_blutkelch',
                 'f_keilerreiter', 'f_dornentroll', 'f_waldkoenig', 'f_dornenkobra', 'f_mondritter',
                 'f_drachenmet', 'f_kerzenwicht', 'f_traumschaf', 'f_hummelbaer', 'f_totenblume',
                 'f_sternenfuchs', 'f_einhorn', 'f_nebelgeist', 'f_himmelswal', 'f_sternenpilz'],
    # Der große Schatz der Kristallgrotte (Paket H, vier Bögen 4×4): Kristall, Erz und Leitstücke, Brücken, Rezepte
    'items_x1': ['f_echogeode', 'f_kristallfee', 'f_kristallmammut', 'f_glasskorpion',
                 'f_glasqualle', 'f_prismalaterne', 'f_kristallthron', 'f_diamantkaefer',
                 'f_kronleuchter', 'f_geisterharfe', 'f_grubenlaterne', 'f_einsiedlerkrebs',
                 'f_hoehlenkrake', 'f_sternmull', 'f_siebenschlaefer', 'f_drachenei'],
    'items_x2': ['f_klopfgeist', 'f_beisshacke', 'f_eisennashorn', 'f_donnerhammer',
                 'f_magnetwicht', 'f_erzwurm', 'f_goldesel', 'f_zahnradmaus',
                 'f_wanderamboss', 'f_maulwurfgraf', 'f_bergherz', 'f_zwergenkoenig',
                 'f_spiegelkoenigin', 'f_runenschmied', 'f_goldenegans', 'f_bodenlosetasche'],
    'items_x3': ['f_splitterluchs', 'f_steinadler', 'f_spiegelkatze', 'f_kristallkugel',
                 'f_smaragdkroete', 'f_kristallwidder', 'f_kristallschwan', 'f_meteor',
                 'f_pilzkrabbe', 'f_rostschnecke', 'f_uhrwerkfalke', 'f_sternenlore',
                 'f_quecksilbergeist', 'f_panzerassel', 'f_glockengeist', 'f_kristalldrache'],
    'items_x4': ['f_kristallnixe', 'f_glasnatter', 'f_bohrkaefer', 'f_donnerbueffel',
                 'f_diamantbaer', 'f_orakel', 'f_goldphoenix', 'f_froschkoenig',
                 'f_saeuredrache', 'f_sternenzug', 'f_schwanenkoenigin', 'f_uhrwerkeule',
                 'f_goldenesvlies', 'f_kometendrache', 'f_geisterkapelle', 'f_saebelzahntiger'],
}
# Raster je Bogen (Spalten, Zeilen); ohne Angabe 3×3
GRID = {'items_g': (5, 2), 'items_f': (4, 3), 'items_h': (4, 3), 'items_v': (5, 4), **{f'items_w{i}': (5, 4) for i in range(1, 5)},
        **{f'items_x{i}': (4, 4) for i in range(1, 5)}}
# Bögen, auf denen die Stücke nicht genau im Raster sitzen: geschnitten wird in der Mitte der breitesten Lücke nahe der Rasterlinie
FREE = {'items_v', *(f'items_{b}{i}' for b in 'wx' for i in range(1, 5))}


# Eingeschlossener Hintergrund (Loch im Ring, Mitte vom Kranz): wie streng, und nur das größte Loch?
HOLES = {'blutstein': (6.5, True, 600), 'dornenkranz': (24.0, False, 30), 'gluecksmuenze': (0, False, 0), 'kraeuterbeutel': (0, False, 0),
         'g_rezeptheft': (0, False, 0), 'g_holzschild': (0, False, 0), 'g_wurfdolch': (0, False, 0), 'g_schmiedehammer': (0, False, 0),
         'g_lehrstab': (0, False, 0), 'g_leisetreter': (0, False, 0),
         # Fundstücke: Lücken zwischen Schnur und Stein, in der Schleife am Glas, zwischen den Zweigen am Stab – helle Glanzlichter bleiben
         'f_gluehglas': (12.0, True, 100), 'f_mondsplitter': (0, False, 0),
         # Schatz des Flüsterwalds: die weiße Blüte am Moosherz, helle Glanzlichter an Wabe, Dose und Fährte bleiben
         'f_moosherz': (0, False, 0), 'f_honigwabe': (0, False, 0), 'f_feenstaub': (0, False, 0), 'f_wolfsfaehrte': (0, False, 0),
         'f_keimling': (0, False, 0),
         # Rezepte: helle Glanzlichter an Zahn und Wabe bleiben
         'f_reisszahn': (0, False, 0), 'f_honigpilz': (0, False, 0),
         # Familien des Flüsterwalds: helle Stellen (Zahn, Stiele, Pusteblume, Mond, Glanzlichter) bleiben
         **{k: (0, False, 0) for k in ('f_baerenkralle', 'f_natternzahn', 'f_fliegenpilz', 'f_nebelmorchel', 'f_sporenbeutel', 'f_hexenroehrling',
                                       'f_irrlicht', 'f_morgentau', 'f_bienenkorb', 'f_wachssiegel', 'f_loewenzahn', 'f_leitwolf', 'f_giftpfeil',
                                       'f_sternenhorn')}}
# Löcher mit weichem Rand (Zahnrad, Schleife, Stirnband, Bogen): (wie nah am Hintergrund der Kern sein muss, Mindestgröße des Kerns,
# bis zu welchem Farbabstand der Rand dazugehört). Das Loch wächst vom Kern aus, solange die Farbe hintergrundnah bleibt –
# so verschwinden auch die hellen Säume in den Ecken, ohne dass helle Teile des Stücks angefressen werden.
SOFT = {'g_zahnrad': (9.0, 60, 44.0), 'g_gloeckchen': (9.0, 60, 44.0), 'g_jagdbogen': (9.0, 200, 44.0), 'g_mondband': (7.0, 600, 30.0),
        'f_wetzstein': (12.0, 40, 44.0), 'gluehstab': (12.0, 25, 44.0),
        # Lücken zwischen Ranke und Blättern, in der Schlaufe des Horns, in der Öse des Tropfens
        'f_dornenranke': (16.0, 12, 38.0), 'f_jagdhorn': (9.0, 40, 26.0), 'f_bernsteintropfen': (20.0, 3, 44.0),
        # Lücken zwischen Ranke und Rinde, zwischen Bügel und Glas der Laterne
        'f_dornenrinde': (12.0, 30, 44.0), 'f_mondlaterne': (9.0, 60, 40.0),
        # Mitte des Kletten- und Zweigwerks, Lücken zwischen Wurzeln, Kronenzacken und in der Öse des Vollmonds
        'f_klettenkranz': (16.0, 4, 44.0), 'f_schlehenzweig': (12.0, 20, 44.0), 'f_urwurzel': (12.0, 20, 44.0), 'f_kroetenkrone': (12.0, 40, 40.0),
        'f_vollmond': (9.0, 60, 40.0), 'f_stachelwabe': (14.0, 8, 44.0)}
# Blasser Schein neben dem Stück (gemalter Schimmer auf dem Weiß): alles, was von außen her heller ist als (ab hier ganz weg, bis hier
# weich auslaufend) – der dunkle Umriss des Stücks hält die Grenze
HALO = {'f_feenstaub': (40.0, 70.0)}


# Runde, fast weiße Fläche, die beim Freistellen nicht löchrig werden darf (Pusteblume): (Mitte x, Mitte y, Halbmesser) in Anteilen der Bogenbreite
DISC = {'f_loewenzahn': (0.4998, 0.4612, 0.0405)}


def soft_holes(cell_dist, region_a, iid):
    thr, mins, grow = SOFT[iid]
    cand, nc = ndimage.label(cell_dist < grow)
    seed, ns = ndimage.label(cell_dist < thr)
    if not nc or not ns:
        return region_a, None
    edge = set(np.unique(np.concatenate([cand[0], cand[-1], cand[:, 0], cand[:, -1]]))) - {0}
    sizes = ndimage.sum(np.ones_like(cell_dist), seed, range(1, ns + 1))
    keep = set()
    for k in range(ns):
        if sizes[k] <= mins:
            continue
        c = int(np.bincount(cand[seed == k + 1]).argmax())
        if c and c not in edge:
            keep.add(c)
    if not keep:
        return region_a, None
    m = np.isin(cand, list(keep))
    a = region_a.copy()
    lo = thr + 3
    a[m] = np.minimum(a[m], np.clip((cell_dist[m] - lo) / (grow - lo), 0, 1))
    return a, m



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


# Bögen des großen Rucksacks: feines Freistellen (fine). Jede Randfarbe wird aus dem Weiß herausgerechnet, deshalb bleibt kein heller Saum,
# und gemaltes Leuchten wird durchscheinend statt milchig.
FINE = {f'items_{b}{i}' for b in 'wx' for i in range(1, 5)}
# Eingeschlossener Hintergrund, je Loch ein Punkt (Bildpunkte im Feld 448×447); True = alles Helle, 'fein' = auch winzige Flecken
HOLE_AT = {'f_geisterkoecher': [(259, 330), (282, 224), (229, 116)], 'f_drachenfalle': True, 'f_zauberkauz': [(232, 396)], 'f_trollblut': [(282, 170)],
           'f_schlangenranke': [(220, 268), (184, 324)], 'f_spinnenkoenigin': [(223, 163)], 'f_nimmersatt': [(319, 198)],
           'f_jungbrunnen': [(203, 106), (243, 106), (156, 187), (289, 186), (183, 193), (263, 193)], 'f_feenglocke': [(223, 192), (227, 164)],
           'f_honigdrache': [(221, 170)], 'f_schnappmaul': [(309, 171), (184, 314)], 'f_berserkermet': [(328, 234)],
           'f_traumfaenger': True, 'f_sternensand': [(281, 228), (166, 229), (148, 118), (300, 120)], 'f_himmelsglobus': True,
           'f_giftphiole': [(267, 175), (288, 384)], 'f_pilzritter': [(157, 305)], 'f_runenrabe': [(372, 128), (372, 168)],
           'f_hexenkessel': [(86, 222), (360, 223), (80, 266), (366, 266)], 'f_steinriese': 'fein', 'f_giftkobold': 'fein',
           'f_falkenbogen': True, 'f_hydra': [(187, 194)], 'f_greif': [(156, 361)], 'f_dornentroll': 'fein',
           'f_dornenkobra': [(288, 348)], 'f_drachenmet': [(177, 338)], 'f_nebelgeist': [(358, 186), (158, 373)],
           # Kristallgrotte (Punkte im Feld 512×512)
           'f_glasskorpion': [(188, 296), (219, 274)], 'f_prismalaterne': [(255, 71)],
           'f_kronleuchter': [(256, 50), (256, 89), (256, 125), (225, 250), (286, 251), (233, 166), (289, 211), (214, 234), (188, 322), (323, 322), (172, 353), (339, 352)],
           'f_geisterharfe': [(193, 235), (231, 217), (247, 222), (263, 229), (278, 237), (293, 243), (309, 248), (326, 251), (342, 251), (360, 249), (379, 244), (400, 236)],
           'f_grubenlaterne': [(239, 117), (256, 106), (255, 146), (194, 272), (317, 272), (193, 369), (318, 369)],
           'f_hoehlenkrake': [(116, 183), (99, 210), (136, 162), (317, 382)], 'f_siebenschlaefer': [(155, 159), (133, 180), (399, 341)],
           'f_magnetwicht': [(199, 376)], 'f_zahnradmaus': [(295, 133), (350, 153)], 'f_bodenlosetasche': [(100, 342), (414, 368)],
           'f_steinadler': [(256, 411)], 'f_bergherz': [(358, 380), (422, 294)], 'f_kristallwidder': [(303, 152), (402, 155)], 'f_rostschnecke': [(219, 202), (162, 209), (141, 257), (161, 302), (216, 311)],
           'f_uhrwerkfalke': [(333, 125), (368, 176), (237, 395)], 'f_sternenlore': [(326, 354), (225, 382), (312, 386), (183, 412)],
           'f_panzerassel': [(196, 307)], 'f_glockengeist': [(276, 80)], 'f_kristalldrache': [(195, 405)],
           'f_kristallnixe': [(325, 144), (166, 143), (360, 192)], 'f_glasnatter': [(173, 177), (274, 342), (165, 366), (360, 383)],
           'f_donnerbueffel': [(146, 140)], 'f_diamantbaer': [(230, 375)], 'f_froschkoenig': [(109, 329)], 'f_schwanenkoenigin': [(197, 409)],
           'f_goldenesvlies': [(197, 121), (225, 129), (289, 159), (345, 154), (381, 159)]}
# Helles, das trotzdem bleibt (Glanz auf dem Mond im Traumfänger)
KEEP_AT = {'f_traumfaenger': [(189, 149), (184, 166), (190, 200)]}
# Gemaltes Leuchten rund ums Stück: bis zu diesem Farbabstand gehört die Fläche außen zum Leuchten (sonst 48)
GLOW = {'f_phoenixfeder': 130, 'f_geisterkoecher': 80, 'f_sturmfalke': 40, 'f_bombenpilz': 130, 'f_kerzenwicht': 110, 'f_sternenfuchs': 120,
        'f_nebelgeist': 90, 'f_mondwolf': 60, 'f_blutkelch': 150, 'f_einhorn': 14, 'f_falkenbogen': 90, 'f_jungbrunnen': 60, 'f_drachenhort': 70}
# Leuchten nur entlang einer Strecke: (x1, y1, x2, y2, Umkreis, Farbabstand) – das Horn, während das helle Fell unberührt bleibt
BEAM = {'f_einhorn': (306, 132, 392, 28, 34, 70), 'f_jungbrunnen': (40, 402, 410, 402, 14, 120)}
# Immer deckend, auch wenn es an das Leuchten grenzt: Ellipsen (x, y, Halbmesser x, Halbmesser y)
SOLID = {'f_kerzenwicht': [(225, 116, 39, 47), (225, 320, 140, 160)],
         'f_kronleuchter': [(187, 240, 16, 32), (326, 242, 16, 32), (195, 290, 28, 32), (315, 290, 28, 32)],
         'f_kristallnixe': [(393, 125, 32, 32), (412, 100, 22, 22), (424, 86, 8, 12)],
         'f_donnerbueffel': [(78, 340, 34, 30), (103, 320, 20, 16)]}
# So kräftig muss eine Farbe mindestens sein, um ganz zu decken (sonst 150): blasser Rauch und blasse Blitze sollen blass bleiben
FULL = {'f_mondwolf': 64.0, 'f_sturmfalke': 90.0}
# Weich auslaufender Ansatz (Hals des Einhorns): ab x, von y bis y
FADE = {'f_einhorn': (150, 352, 402)}
# Weich auslaufender Rauch nach rechts: oberhalb von y, von x0 bis x1
RAUCH = {'f_sternenzug': (196, 172, 262)}
# Gemalter Lichtschein auf dem Weiß soll ganz weg: außen blasser als der erste Wert ist leer, ab dem zweiten bleibt es unverändert
CLEAN = {'f_prismalaterne': (90, 140), 'f_sternmull': (90, 140), 'f_kronleuchter': (50, 110), 'f_sternenlore': (70, 120), 'f_kristallnixe': (80, 130),
         'f_glasskorpion': (70, 120), 'f_goldphoenix': (60, 110)}
# Nur das Hauptstück ohne lose Funken ringsum
SOLO = {'f_kometendrache'}
# Heller Kern eines Blitzes bleibt deckend: (x0, y0, x1, y1) im Feld
BOLT = {'f_donnerbueffel': (0, 60, 270, 190)}
# Krümel, die nicht zum Stück gehören: (x0, y0, x1, y1) im Feld
WIPE = {'f_bienenritter': [(228, 340, 252, 372)]}


def fine(px, iid):
    """Weiche Deckkraft und reine Farbe eines Feldes: Deckkraft = Abstand zum Weiß geteilt durch den kräftigsten Abstand gleich daneben."""
    bg = np.array([254.0, 254.0, 254.0])
    d = np.clip((bg - px).max(axis=2), 0, 255)
    lim = np.full(d.shape, float(GLOW.get(iid, CLEAN[iid][1] if iid in CLEAN else 48)))
    yy, xx = np.mgrid[0:d.shape[0], 0:d.shape[1]] - 80
    if iid in BEAM:
        x1, y1, x2, y2, r, t = BEAM[iid]
        k = np.clip(((xx - x1) * (x2 - x1) + (yy - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2), 0, 1)
        lim[np.hypot(xx - x1 - k * (x2 - x1), yy - y1 - k * (y2 - y1)) < r] = t
    for x, y, rx, ry in SOLID.get(iid, []):
        lim[((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2 < 1] = 20
    lab, _ = ndimage.label(d < lim)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    region = np.isin(lab, list(edge))
    if iid in HOLE_AT:   # das Feld liegt mit 80 Punkten Rand in px
        lab, n = ndimage.label((d < 48) & ~region)
        keep = {lab[y + 80, x + 80] for x, y in KEEP_AT.get(iid, [])}
        core = ndimage.sum(d < 16, lab, range(1, n + 1)) if n else []
        if HOLE_AT[iid] == 'fein':
            core = ndimage.sum(d < 34, lab, range(1, n + 1)) if n else []
            pick = [k for k in range(1, n + 1) if core[k - 1] > 1]
        elif HOLE_AT[iid] is True:
            pick = [k for k in range(1, n + 1) if core[k - 1] > 8 and k not in keep]
        else:
            pick = []
            for x, y in HOLE_AT[iid]:
                w = lab[y + 73:y + 88, x + 73:x + 88]
                c = np.bincount(w[w > 0]) if (w > 0).any() else None
                if c is not None:
                    pick.append(int(c.argmax()))
        region |= np.isin(lab, pick)
    zone = ndimage.binary_dilation(region, iterations=2)
    D = np.maximum(ndimage.maximum_filter(d, 7), FULL.get(iid, 150.0))
    a = np.ones_like(d)
    a[zone] = np.clip((d[zone] - 5) / (D[zone] * 0.92 - 5), 0, 1)
    if iid in CLEAN:
        lo, hi = CLEAN[iid]
        a[region] *= np.clip((d[region] - lo) / (hi - lo), 0, 1)
    if iid in BOLT:
        x0, y0, x1, y1 = (v + 80 for v in BOLT[iid])
        m = d[y0:y1, x0:x1] >= 60
        ker = np.hypot(*np.mgrid[-4:5, -4:5]) <= 4
        core = ndimage.binary_closing(m, ker) & ~m
        a[y0:y1, x0:x1][core] = 1
    if iid in FADE:
        x0, y0, y1 = FADE[iid]
        k = np.clip((yy - y0) / (y1 - y0), 0, 1)
        a = np.where(xx > x0, a * (1 - k * k * (3 - 2 * k)), a)
    if iid in RAUCH:
        y0, x0, x1 = RAUCH[iid]
        k = np.clip((xx - x0) / (x1 - x0), 0, 1)
        a = np.where(yy < y0, a * (1 - k * k * (3 - 2 * k)), a)
    for x0, y0, x1, y1 in WIPE.get(iid, []):
        y0, y1, x0, x1 = y0 + 80, y1 + 80, x0 + 80, x1 + 80
        a[y0:y1, x0:x1][d[y0:y1, x0:x1] < 90] = 0
    aa = np.maximum(a, 1e-3)[..., None]
    return np.where(zone[..., None], np.clip(bg - (bg - px) / aa, 0, 255), px), a


def gap(line, at, end, cell):
    """Mitte der breitesten leeren Stelle höchstens ein Fünftel Feld neben der Rasterlinie at."""
    if at <= 0 or at >= end:
        return max(0, min(end, at))
    lo, hi = at - cell // 5, min(end, at + cell // 5)
    lab, n = ndimage.label(line[lo:hi] < 0.03)
    if not n:
        return at
    k = 1 + int(np.argmax(ndimage.sum(np.ones(hi - lo), lab, range(1, n + 1))))
    xs = np.nonzero(lab == k)[0]
    return lo + int((xs[0] + xs[-1]) // 2)


def main():
    os.makedirs(OUT, exist_ok=True)
    only = sys.argv[1:]   # nur diese Bögen oder Stücke neu schneiden (ohne Angabe: alle)
    for sheet, ids in SHEETS.items():
        nur = {k for k in only if k in ids}
        if only and sheet not in only and not nur:
            continue
        cols, rows = GRID.get(sheet, (3, 3))
        px = b.load(sheet)
        rgb, alpha = b.cut_background(px, islands=False)
        border = np.concatenate([px[0], px[-1], px[:, 0], px[:, -1]])
        dist = np.sqrt(((px - np.median(border, axis=0)) ** 2).sum(axis=2))
        h, w = alpha.shape
        for i, iid in enumerate(ids):
            if not iid or (nur and iid not in nur):
                continue
            r, c = divmod(i, cols)
            y0, y1, x0, x1 = r * h // rows, (r + 1) * h // rows, c * w // cols, (c + 1) * w // cols
            if sheet in FREE:
                y0, y1 = gap(alpha.max(axis=1), y0, h, h // rows), gap(alpha.max(axis=1), y1, h, h // rows)
                line = alpha[y0:y1].max(axis=0)
                x0, x1 = gap(line, x0, w, w // cols), gap(line, x1, w, w // cols)
            cell_rgb = rgb[y0:y1, x0:x1]
            if sheet in FINE:   # Punkte in HOLE_AT zählen vom Rasterfeld aus: Ausschnitt passend verschieben
                gy, gx = r * h // rows, c * w // cols
                fr = np.full((h // rows + 160, w // cols + 160, 3), 254.0)
                Y0, X0 = max(0, gy - 80), max(0, gx - 80)
                Y1, X1 = min(h, gy + h // rows + 80), min(w, gx + w // cols + 80)
                keep = np.zeros((h, w), bool)
                keep[y0:y1, x0:x1] = True
                part = np.where(keep[Y0:Y1, X0:X1, None], px[Y0:Y1, X0:X1], 254.0)
                fr[Y0 - gy + 80:Y1 - gy + 80, X0 - gx + 80:X1 - gx + 80] = part
                cell_rgb, a = fine(fr, iid)
            elif iid in SOFT:
                a, m = soft_holes(dist[y0:y1, x0:x1], alpha[y0:y1, x0:x1], iid)
                if m is not None:   # Farbe am Lochrand vom Hintergrund entmischen, sonst bleibt ein heller Saum
                    bg = np.median(border, axis=0)
                    aa = np.maximum(a, 1e-3)[..., None]
                    cell_rgb = np.where(m[..., None], np.clip((px[y0:y1, x0:x1] - (1 - aa) * bg) / aa, 0, 255), cell_rgb)
            else:
                a = holes(px, dist[y0:y1, x0:x1], alpha[y0:y1, x0:x1], iid)
            if iid in DISC:
                mx, my, rad = (v * w for v in DISC[iid])
                yy, xx = np.mgrid[y0:y1, x0:x1]
                k = np.clip((rad - np.hypot(xx - mx, yy - my)) / 5.0, 0, 1)
                a = np.maximum(a, k)
                cell_rgb = np.where(k[..., None] > 0, px[y0:y1, x0:x1], cell_rgb)
            if iid in HALO:
                lo, hi = HALO[iid]
                cd = dist[y0:y1, x0:x1]
                lab, n = ndimage.label(cd < hi)
                out = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
                hm = np.isin(lab, list(out))
                a = a.copy()
                a[hm] = np.minimum(a[hm], np.clip((cd[hm] - lo) / (hi - lo), 0, 1))
            # nur das Hauptstück und was dicht daran hängt (Funken, Glühen) – keine Krümel vom Nachbarfeld
            lab, n = ndimage.label(ndimage.binary_dilation(a > 0.05, iterations=1 if iid in SOLO else 18))
            if n > 1:
                sizes = ndimage.sum(a, lab, range(1, n + 1))
                a[lab != (int(np.argmax(sizes)) + 1)] = 0
            bx0, by0, bx1, by1 = b.bbox(a, 0.03)
            pad = 6
            bx0, by0 = max(0, bx0 - pad), max(0, by0 - pad)
            bx1, by1 = min(a.shape[1], bx1 + pad), min(a.shape[0], by1 + pad)
            sub = np.dstack([cell_rgb[by0:by1, bx0:bx1], a[by0:by1, bx0:bx1] * 255]).astype(np.uint8)
            img = Image.fromarray(sub, 'RGBA')
            k = SIZE / max(img.size)
            img = img.resize((max(1, round(img.width * k)), max(1, round(img.height * k))), Image.LANCZOS)
            img.save(os.path.join(OUT, iid + '.webp'), quality=90, method=6)
            print(f'  {iid}: {img.size[0]}×{img.size[1]}')


if __name__ == '__main__':
    main()
