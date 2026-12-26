/* Laden der Expedition mit zwei Reitern: Helden (anheuern, Feld und Bank) und Rucksack (Angebot, packen).
   Beide Seiten haben dasselbe Gerüst: Reiter, vier Karten, Hauptteil, Infofeld, Knöpfe.
   Ziehen: Karte → Rucksack kauft, im Rucksack räumt um, Rucksack → Kartenreihe gibt zurück. Liegt dort schon etwas, rückt es zur Seite
   (schon beim Ziehen sieht man, wohin), und passt ein Stück nur gedreht in eine Lücke, dreht es sich von selbst.
   Held → andere Reihe stellt auf oder setzt auf die Bank, Held → „Verkauf“ verkauft. Alles geht auch mit Antippen.
   Gedrückt halten zeigt die Karte eines Helden mit Werten und Fähigkeit.
   Was davon wann offen ist, steht in AG.UNLOCKS.
   Fundstücke liegen wie Ausrüstung im Rucksack, gehören aber keinem Helden: Ein grüner Punkt auf der Fuge zeigt, wessen Stück sie
   berühren und stärken. Waldfunde tragen oben links das Zeichen ihrer Familie; berühren sich zwei Verwandte, verbindet sie eine goldene
   Lasche. Zieht man ein Fundstück auf ein passendes Stück, verschmelzen oder vereinen sie sich (Expedition.packGoal).
   Verschmolzene tragen ihre Sterne am unteren Rand.
   Rechts am Rucksack hängt die Seitentasche: zwei Plätze zum Aufheben, je einer für ein Stück jeder Größe (verkleinert, matt).
   Zieht man ein Fundstück auf das gleiche, verschmelzen sie sofort – aus der Tasche, aus dem Angebot und im Rucksack. */
(function () {
  const X = AG.Screens.expedition;
  const FULL = 46, G = 3, PAD = 8, SP = 7, SGAP = 6, AIR = 6;  // Rucksack: Feld, Fuge, Lederrand · Seitentasche: Lederrand, Abstand zum Rucksack, Luft am Rand der Fläche
  let C = FULL, PITCH = C + G;                                 // breite Rucksäcke mit Seitentasche haben etwas kleinere Felder (cellFor)
  const setCell = c => { C = c; PITCH = c + G; };
  /* Flüsterwald: Der Rucksack wächst bis 6×6 und füllt die ganze Fläche. Die Karten sind schmal, die Seitentasche ist die sechste Spalte
     daneben (zwei Plätze übereinander, zusammen so hoch wie eine Karte). Statt Punkten und Laschen zeigen Pfeile, was was auslöst. */
  let GR = false;
  const TW = 49, TH = 46, TG = 5, MAX = AG.PACK.WALD.MAX;   // Platz der Seitentasche dort: Breite, Höhe, Abstand
  /* Größe der Felder für W × H Felder auf einer Fläche von w × h Punkten, side: daneben liegt die Seitentasche */
  const cellFor = (W, H, w, h, side) => Math.min(FULL, Math.floor((h - 10 - 2 * PAD - (H - 1) * G) / H),
    Math.floor((w - 2 * AIR - 2 * PAD - (W - 1) * G - (side ? 2 * SP + SGAP : 0)) / (side ? W + 1 : W)));
  /* Die Bilder der Karten zeigen den Rucksack immer in voller Größe, auch wenn der Laden dahinter gerade kleinere Felder hat */
  const full = f => (...a) => { const c = C, g = GR; setCell(FULL); GR = false; try { return f(...a); } finally { setCell(c); GR = g; } };
  const span = n => n * C + (n - 1) * G;
  const GLY = {
    helm: 'M12 3c-4.3 0-7.4 3.1-7.4 7.4V17l-1.4 4h6.9v-8.2H7.4v-2.6h9.2v2.6h-2.7V21h6.9l-1.4-4v-6.6C19.4 6.1 16.3 3 12 3zM11 .6h2V3h-2z',
    bag: 'M9 2h6a2 2 0 0 1 2 2v1.2A6 6 0 0 1 21 11v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-8a6 6 0 0 1 4-5.8V4a2 2 0 0 1 2-2zm0 2v1h6V4zM7 13v2h10v-2zm1 4v3h8v-3z',
    star: 'M12 2l2.9 6.6 7.1.7-5.4 4.8 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.3l7.1-.7z',
    out: 'M4 11h10.2l-3.6-3.6L12 6l6 6-6 6-1.4-1.4 3.6-3.6H4z',
    turn: 'M12 4a8 8 0 1 0 7.7 10.2l-2.4-.7A5.5 5.5 0 1 1 12 6.5c1.5 0 2.9.6 3.9 1.6L13 11h8V3l-3.3 3.3A8 8 0 0 0 12 4z',
    rest: 'M13.5 3a9 9 0 1 0 7.5 13.6A7.5 7.5 0 0 1 13.5 3z',
    ice: 'M11 2h2v4.6l3.2-1.9 1 1.8L13 9v2l1.7 1 3.6-2.1 1 1.8L16.7 13l2.6 1.5-1 1.8-3.6-2.1L13 15.2V17l4.2 2.5-1 1.8L13 19.4V22h-2v-2.6l-3.2 1.9-1-1.8L11 17v-1.8l-1.7-1-3.6 2.1-1-1.8L7.3 13l-2.6-1.5 1-1.8 3.6 2.1L11 11V9L6.8 6.5l1-1.8L11 6.6z',
    info: 'M11 10h2v7h-2zm0-3.5h2v2h-2z',
    find: 'M12 2.5l2.6 6.9 6.9 2.6-6.9 2.6L12 21.5l-2.6-6.9L2.5 12l6.9-2.6z'
  };
  const svg = k => `<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${GLY[k]}"/></svg>`;
  const coin = () => AG.icon('i-star');
  const esc = s => String(s).replace(/\u00AD/g, '');
  const IF = AG.Info;   // Bausteine der Info-Fenster (js/info.js)
  const SRC = {};
  const src = icon => SRC[icon] || (SRC[icon] = (AG.icon(icon).match(/src="([^"]+)"/) || [])[1] || '');

  /* Bild eines Stücks in einem Feld von w × h Punkten. Lange, schräg gemalte Stücke stehen aufrecht (gedreht: liegen).
     Der Umriss des Motivs liegt mit festem Rand im Feld; oben links bleibt Platz für das Gesicht des Trägers.
     num: 'bar' und 'low': Unten bleibt Platz für den Balken der Bilanz (battle.js, packView). Sonst: Über dem Bild steht eine Zahl (Keimling) – es rückt darunter, beim Kristall (num = 'e') nach rechts unten neben seine Sekunden. flat: so schräg, wie es gemalt ist (großes Stück in einem Feld). */
  const picture = (id, rot, w, h, face, num, flat) => {
    const I = AG.pdef(id), Z = !flat && AG.isPoly(id) && AG.FORMFIT && AG.FORMFIT[I.icon];
    if (Z) {   // freie Form: Wie das Bild darin liegt, ist gemessen (Feld 46, Fuge 3). Gedreht wird die ganze Form samt Bild.
      const [bw, bh] = AG.shapeOf(id), W0 = bw * 49 - 3, H0 = bh * 49 - 3, t = (rot || 0) % 4, z = w / (t & 1 ? H0 : W0), [s, a, cx, cy] = Z, f = v => Math.round(v * z * 10) / 10;
      const bz = num === 'bar' || num === 'low', S = bz ? s * 0.9 : s;   // Bilanz: unten Platz für den Balken
      const [x, y] = [[cx, cy], [H0 - cy, cx], [W0 - cx, H0 - cy], [cy, W0 - cx]][t], ang = a + 90 * t;
      return `${polyBg(id, t, w, h, z)}<img class="sp-im" src="${src(I.icon)}" alt="" draggable="false" style="width:${f(S)}px;height:${f(S)}px;left:${f(x - S / 2)}px;top:${f(y - S / 2 - (bz ? 4 : 0))}px${ang ? `;transform:rotate(${ang}deg)` : ''}">`;
    }
    const F = (AG.FIT && AG.FIT[I.icon]) || [1, 1, 0, 0, 0], sh = AG.shapeOf(id), long = !flat && sh[0] !== sh[1];
    let [bw, bh, cx, cy] = F, ang = 0;
    if (long && F[4]) { ang = F[4]; [bw, bh, cx, cy] = F.slice(5); }
    if (rot) { ang += 90; [bw, bh, cx, cy] = [bh, bw, -cy, cx]; }
    const small = w <= C + 3 && h <= C;
    const fam = AG.famsOf(id).length;   // Zeichen der Familie oben links (bei zweien auch oben rechts)
    const m = num === 'bar' ? [5, 6, 14, 6] : num === 'low' ? [4, 5, 11, 5] : num === 'e' ? [9, 4, 4, 9] : num ? [18, 5, 4, 5] : fam > 1 ? [12, 6, 4, 6] : fam ? [9, 4, 4, 9] : !face ? [5, 5, 5, 5] : small ? [9, 4, 4, 9] : w <= C ? [15, 5, 5, 5] : h <= C ? [5, 5, 5, 17] : [7, 7, 7, 7];   // oben, rechts, unten, links
    const aw = w - m[1] - m[3], ah = h - m[0] - m[2], s = Math.min(aw / bw, ah / bh);
    const x = m[3] + aw / 2 - s / 2 - cx * s, y = m[0] + ah / 2 - s / 2 - cy * s, f = v => Math.round(v * 10) / 10;
    return `<img class="sp-im" src="${src(I.icon)}" alt="" draggable="false" style="width:${f(s)}px;height:${f(s)}px;left:${f(x)}px;top:${f(y)}px${ang ? `;transform:rotate(${ang}deg)` : ''}">`;
  };
  AG.packPic = picture;
  /* Umriss einer freien Form als SVG-Pfad: rundum mit Ecken von 8 Punkten, nach innen versetzt um d (für die Linien im Rand) */
  const polyPath = (cells, d = 0) => {
    const on = new Set(cells.map(c => c.join())), has = (x, y) => on.has(x + ',' + y), E = new Map(), P = 49, L = 46;
    const add = (x, y, X, Y, dir, line) => E.set(x + ',' + y, { to: X + ',' + Y, dir, line });   // im Uhrzeigersinn: 0 rechts, 1 runter, 2 links, 3 hoch
    cells.forEach(([x, y]) => {
      if (!has(x, y - 1)) add(x, y, x + 1, y, 0, y * P + d); if (!has(x + 1, y)) add(x + 1, y, x + 1, y + 1, 1, x * P + L - d);
      if (!has(x, y + 1)) add(x + 1, y + 1, x, y + 1, 2, y * P + L - d); if (!has(x - 1, y)) add(x, y + 1, x, y, 3, x * P + d); });
    const loop = []; let k = [...E.keys()][0]; for (let i = 0; i < E.size; i++) { const e = E.get(k); if (!loop.length || loop[loop.length - 1].dir !== e.dir) loop.push(e); k = e.to; }
    if (loop.length > 1 && loop[0].dir === loop[loop.length - 1].dir) loop.pop();
    const V = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    return loop.map((b, i) => { const a = loop[(i + loop.length - 1) % loop.length], out = (b.dir - a.dir + 4) % 4 === 1, R = out ? Math.max(0, 8 - d) : 8 + d;
      const x = a.dir & 1 ? a.line : b.line, y = a.dir & 1 ? b.line : a.line, p = [x - V[a.dir][0] * R, y - V[a.dir][1] * R], q = [x + V[b.dir][0] * R, y + V[b.dir][1] * R];
      return `${i ? 'L' : 'M'}${p.join(' ')}A${R} ${R} 0 0 ${out ? 1 : 0} ${q.join(' ')}`; }).join('') + 'Z';
  };
  /* Die Fläche einer freien Form: Rand und Farbe wie bei den anderen Feldern (Farben aus css/gross.css, .poly). Nur sie nimmt Tipps an –
     in den leeren Ecken ihres Kastens liegen ja andere Stücke. */
  const POLY = new Map(); let polyN = 0;
  const polyBg = (id, rot, w, h, z) => {
    const key = AG.cellsOf(id, rot).join(';'); let o = POLY.get(key);
    if (!o) POLY.set(key, o = [0, 0.75, 2.25].map(d => polyPath(AG.cellsOf(id, rot), d)));
    const g = 'pg' + (polyN = (polyN + 1) % 9999);
    return `<svg class="sp-poly" width="${w}" height="${h}" viewBox="0 0 ${Math.round(w / z * 100) / 100} ${Math.round(h / z * 100) / 100}"><defs><linearGradient id="${g}" x1="0" y1=".1" x2="1" y2=".9"><stop class="a" offset=".25"/><stop class="b" offset=".75"/></linearGradient></defs><path class="ring" d="${o[0]}"/><path class="bg" d="${o[0]}" fill="url(#${g})"/><path class="in" d="${o[2]}"/><path class="rim" d="${o[1]}"/></svg>`;
  };
  /* Wo bei einer freien Form die Zeichen und Sterne sitzen: Zeichen an den Enden der obersten Reihe, Sterne unter der untersten.
     → { l, r } (oberste Reihe), { bl, br } (unterste): Abstand vom linken und vom rechten Rand des Kastens in Feldern */
  const ends = (id, rot) => { const c = AG.cellsOf(id, rot), [w, h] = AG.shapeOf(id, rot), row = y => c.filter(q => q[1] === y).map(q => q[0]), a = row(0), b = row(h - 1);
    return { l: Math.min(...a), r: w - 1 - Math.max(...a), bl: Math.min(...b), br: w - 1 - Math.max(...b) }; };
  AG.packEnds = ends;
  const polyCls = id => AG.isPoly(id) ? 'poly' : '', polyVars = (id, rot) => { if (!AG.isPoly(id)) return ''; const e = ends(id, rot); return `;--sl:${e.l * PITCH}px;--sr:${e.r * PITCH}px;--bl:${e.bl * PITCH}px;--br:${e.br * PITCH}px`; };
  /* Fassung: Das Fundstück, das seit dem Vereinen im Stück steckt, als kleine runde Marke. Sie sitzt dort, wo nie eine Sternmarke
     hinkommt: bei stehenden Stücken unten links (neben dem Griff), bei liegenden oben im letzten Feld (wie dort ein Gesicht säße),
     bei großen oben rechts. */
  const setAt = (w, h) => w <= C ? 'bl' : h <= C ? 'tm' : 'tr';
  const setImg = (f, w, h, on) => f ? `<i class="sp-set ${setAt(w, h)} ${on ? 'on' : ''}"><img src="${src(AG.FINDS[f].icon)}" alt="" draggable="false"></i>` : '';
  /* Sterne eines Fundstücks: s eigene, up = einer mehr durch den Feenstaub (eigene Farbe) */
  const starRow = (s, up) => Array.from({ length: s + (up ? 1 : 0) }, (_, i) => `<img class="${up && i === s ? 'up' : ''}" src="${src('i-star')}" alt="" draggable="false">`).join('');
  /* Was am Fundstück selbst steht: Sterne unten (erst ab zwei, oder wenn der Feenstaub hebt), beim Keimling sein Wachstum oben */
  const findPills = (id, s, up, gr) => `${AG.FINDS[id].fx.grow && gr != null ? `<i class="pill num"><u>+${gr}\u00a0%</u></i>` : ''}${s > 1 || up ? `<i class="pill stars">${starRow(s, up)}</i>` : ''}`;
  const hasNum = id => !!(AG.FINDS[id] && AG.FINDS[id].fx.grow);
  const findCls = id => AG.FINDS[id] ? (AG.FINDS[id].glanz ? 'find glanz' : AG.FINDS[id].kri ? 'find kri' : 'find') + (AG.famsOf(id).length ? ' fam' : '') : '';
  /* Farben eines Stücks: sein Rahmen und bei Waldfunden die der Familie */
  const look = id => `--el:${AG.pcolor(id)};${AG.famVars(id)}`;
  /* Zeichen der Familie am Fundstück: oben links, die zweite Familie eines Brücken-Rezepts oben rechts */
  const signs = id => AG.famsOf(id).map((f, i) => `<i class="fsg${i ? ' r' : ''}" style="--c:${AG.FAMS[f].col}">${AG.famSvg(f)}</i>`).join('');
  /* Kristall: alle wie viel Sekunden er sich entlädt (e), als runde Marke oben links am Stück. x2: neben dem Prisma – entlädt sich doppelt */
  const X2 = '<i class="sp-x2">2×</i>', secsMark = (e, x2) => `<i class="sp-secs"><b>${e}</b>s</i>${x2 ? X2 : ''}`;
  const faceImg = h => `<img class="sp-who" style="--c:${AG.HEROES[h].color}" src="assets/heroes/${AG.picSkin(h)}_face.webp" alt="" draggable="false">`;
  /* Form eines Stücks als kleine Kästchen (px = Kantenlänge) */
  const shapeGlyph = (id, rot, px = 5.5) => { const [w, h] = AG.shapeOf(id, rot), on = new Set(AG.cellsOf(id, rot).map(c => c.join()));
    return `<span class="sp-shape" style="grid-template-columns:repeat(${w},${px}px)">${Array.from({ length: w * h }, (_, i) => on.has(i % w + ',' + Math.floor(i / w)) ? '<u></u>' : '<s></s>').join('')}</span>`; };
  AG.shapeGlyph = shapeGlyph;   // auch für die Wahl-Fenster und den Kodex

  /* Maße des Rucksacks und der Seitentasche daneben. inner = ihr Inhalt; die zwei Riemen sitzen auf Höhe der Plätze. */
  const bagSize = (W, H) => `--sc:${C}px;width:${2 * PAD + span(W)}px;height:${2 * PAD + span(H)}px`;
  const sideX = () => GR ? 0 : SP, sideW = () => GR ? TW : C, sideH = () => GR ? TH : C, sideY = i => GR ? i * (TH + TG) : SP + i * PITCH;
  const sideBox = inner => { const n = AG.PACK.SIDE;
    if (GR) return `<div class="sp-side">${inner}</div>`;
    return `<div class="sp-side" style="--sc:${C}px;width:${2 * SP + C}px;height:${2 * SP + span(n)}px">${Array.from({ length: n }, (_, i) => `<i class="sp-strap" style="top:${sideY(i) + C / 2}px"></i>`).join('')}${inner}</div>`; };
  const sideCell = i => `<i class="sp-cell" data-side="${i}" style="left:${sideX()}px;top:${sideY(i)}px">${GR ? svg('bag') : ''}</i>`;
  /* Ein Stück in der Seitentasche: immer ein Feld groß, große Stücke zeigen unten rechts ihre Form */
  const sideTile = (i, { id, h, rot, s, gr, f }, attr = '', cls = '') => {
    return `<div class="sp-it aside ${h ? '' : findCls(id)} ${cls}" ${attr} style="${look(id)};left:${sideX()}px;top:${sideY(i)}px;width:${sideW()}px;height:${sideH()}px">
      ${picture(id, 0, sideW(), sideH(), !!h, hasNum(id), true)}${h ? faceImg(h) : signs(id) + findPills(id, s || 1, false, gr || 0)}${setImg(f, C, C)}${AG.sizeOf(id) > 1 ? shapeGlyph(id, rot, 4) : ''}</div>`; };

  /* Bild für die Einführungskarte: ein 3×3-Rucksack, in dem die Stücke der Helden schon liegen.
     list = [{ h, id }] – gepackt wird der Reihe nach, was noch Platz findet (große Stücke zuerst, erst ein Stück je Held). */
  AG.packDemo = full(list => {
    const W = 3, H = 3, used = new Set(), out = [], seen = new Set();
    const fits = (x, y, w, h) => { if (x + w > W || y + h > H) return false; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (used.has((y + j) * W + x + i)) return false; return true; };
    const put = g => {
      const sh = AG.shapeOf(g.id);
      for (const rot of sh[0] === sh[1] ? [0] : [0, 1]) { const [w, h] = AG.shapeOf(g.id, rot);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fits(x, y, w, h)) {
          for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used.add((y + j) * W + x + i);
          out.push({ g, x, y, rot, w, h }); return true; } }
      return false;
    };
    const area = g => AG.shapeOf(g.id).reduce((a, b) => a * b), big = list.slice().sort((a, b) => area(b) - area(a));
    big.forEach(g => { if (!seen.has(g.h) && put(g)) seen.add(g.h); });
    big.forEach(g => { if (!out.some(o => o.g === g)) put(g); });
    let h = '';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) h += `<i class="sp-cell" style="left:${PAD + x * PITCH}px;top:${PAD + y * PITCH}px"></i>`;
    out.forEach(o => { const w = span(o.w), hh = span(o.h);
      h += `<div class="sp-it" style="--el:${AG.RARITY[AG.ITEMS[o.g.id].rarity].color};left:${PAD + o.x * PITCH}px;top:${PAD + o.y * PITCH}px;width:${w}px;height:${hh}px">${picture(o.g.id, o.rot, w, hh, true)}${faceImg(o.g.h)}</div>`; });
    return `<div class="sp-bag" style="${bagSize(W, H)}">${h}</div>`;
  });

  /* Mitte der Fuge zwischen dem Feld (x, y) und seinem Nachbarn in Richtung (dx, dy) */
  const seam = (x, y, dx, dy) => `left:${PAD + x * PITCH + C / 2 + dx * PITCH / 2}px;top:${PAD + y * PITCH + C / 2 + dy * PITCH / 2}px`;
  /* ---------- Marken auf den Fugen: Sternmarken und Fundstück-Punkte ---------- */
  /* Eine Sternmarke sitzt auf der Fuge hinter ihrem Sternfeld, bei zwei Dritteln der Fuge – dort berührt sie nie ein Trägerbild.
     Zeigen zwei Stücke auf dieselbe Fuge, teilen sie sich eine Marke: Jede Hälfte gehört dem Stück, auf dem sie liegt.
     Ein Fundstück-Punkt sitzt in der Mitte der Fuge und rückt zur Seite, wenn dort eine Sternmarke liegt.
     Liegt an der Stelle schon eine Fassung oder ein Trägerbild, weichen Marke und Punkt längs der Fuge aus. */
  const STAR_D = 'M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.8 5.9 21.1l1.2-6.9-5-4.8 6.9-.9z';
  const starSvg = `<svg viewBox="0 0 24 24"><path d="${STAR_D}"/></svg>`;
  const R_STAR = 7.5, R_LINK = 5, R_BADGE = 10, R_SIGN = 8.5, R_PFEIL = 11, LUFT = 1.5;
  const T_STAR = [31.5, 36.5, 14.5, 23, 27.5, 19.5], T_LINK = [14.5, 22, 31.5, 9.5, 36.5, 23];
  /* Die Fuge hinter Feld (x, y) in Richtung (dx, dy): Schlüssel, Lage (v = senkrechte Fuge), Seite des Felds (0 = links/oben)
     und at(t) = Punkt auf der Fuge, t Punkte ab Feldanfang. Am Rand des Rucksacks liegt die Marke ganz auf dem Leder. */
  const joint = (x, y, dx, dy, W, H) => {
    const v = dx !== 0, out = x + dx < 0 || y + dy < 0 || x + dx >= W || y + dy >= H, fwd = dx + dy > 0;
    const edge = PAD + (v ? x : y) * PITCH + (fwd ? C : 0) + (out ? (fwd ? -1.5 : 1.5) : (fwd ? 1.5 : -1.5)), base = PAD + (v ? y : x) * PITCH;
    return { key: `${v ? 'v' : 'h'}:${(v ? x : y) + (fwd ? 0 : -1)}:${v ? y : x}`, v, side: fwd ? 0 : 1, at: t => v ? [edge, base + t] : [base + t, edge] };
  };
  /* Die Fugen, an denen sich zwei Stücke berühren (A, B = ihre Felder [[x, y], …]), die längste zuerst:
     [{ v: senkrechte Fuge, line: ihre Lage, from, to: Anfang und Ende, p: Mitte, fwd: B liegt rechts oder unten }] */
  const seams = (A, B) => {
    const on = new Set(B.map(c => c.join())), M = new Map();
    A.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { if (!on.has(x + dx + ',' + (y + dy))) return;
      const v = dx !== 0, fwd = dx + dy > 0, n = (v ? x : y) + (fwd ? 1 : 0), key = (v ? 'v' : 'h') + n + fwd; if (!M.has(key)) M.set(key, { v, fwd, n, at: [] }); M.get(key).at.push(v ? y : x); }));
    const out = [];
    M.forEach(({ v, fwd, n, at }) => { at.sort((a, b) => a - b); let i = 0;
      while (i < at.length) { let j = i; while (at[j + 1] === at[j] + 1) j++;
        const line = PAD + n * PITCH - G / 2, from = PAD + at[i] * PITCH, to = PAD + at[j] * PITCH + C, mid = (from + to) / 2; out.push({ v, fwd, line, from, to, p: v ? [line, mid] : [mid, line] }); i = j + 1; } });
    return out.sort((a, b) => b.to - b.from - a.to + a.from);
  };
  /* Die goldene Lasche zwischen zwei Verwandten: in der Mitte der Fuge s (aus seams) */
  const lasche = s => { const W = s.v ? 13 : 9, H = s.v ? 9 : 13; return `<i class="sp-kin" style="left:${s.p[0] - W / 2}px;top:${s.p[1] - H / 2}px;width:${W}px;height:${H}px"></i>`; };
  const felder = (id, it) => AG.cellsOf(id, it.r != null ? it.r : it.rot).map(([x, y]) => [it.x + x, it.y + y]);
  /* Legt alle Marken: tiles = [{ x, y, w, h, face, set, fam }] (Felder), stars = [{ x, y, dx, dy, … }], links = [{ x, y, dx, dy, gold }], pfeile = [[px, py]] (Pfeile und Laschen liegen schon)
     → { stars: [{ x, y, v, own: [links/oben, rechts/unten] }], links: [[px, py]] (mit .gold: Punkt des Feenstaubs) } */
  const markLayout = (W, H, tiles, stars, links, pfeile = []) => {
    const obs = pfeile.map(p => [p[0], p[1], R_PFEIL]), J = new Map(), out = { stars: [], links: [], eng: 0 };
    tiles.forEach(t => { const tx = PAD + t.x * PITCH, ty = PAD + t.y * PITCH, tw = span(t.w), th = span(t.h);
      if (t.face) obs.push([tx + 11.5, ty + 11.5, R_BADGE]);
      if (t.fam) obs.push([tx + 9.5 + t.e.l * PITCH, ty + 9.5, R_SIGN]);
      if (t.fam > 1) obs.push([tx + tw - 9.5 - t.e.r * PITCH, ty + 9.5, R_SIGN]);
      if (t.set) { const at = setAt(tw, th); obs.push(at === 'bl' ? [tx + 11.5, ty + th - 11.5, R_BADGE] : [tx + tw - (at === 'tm' ? 34.5 : 11.5), ty + 11.5, R_BADGE]); } });
    const slot = s => { const j = joint(s.x, s.y, s.dx, s.dy, W, H); let e = J.get(j.key); if (!e) J.set(j.key, e = { j, own: [null, null], link: false }); return [e, j]; };
    stars.forEach(s => { const [e, j] = slot(s); e.own[j.side] = s; });
    links.forEach(l => { const e = slot(l)[0]; e.link = true; if (l.gold) e.gold = true; });
    const room = (p, r) => obs.reduce((m, o) => Math.min(m, Math.hypot(o[0] - p[0], o[1] - p[1]) - o[2] - r), 99);
    [...J.values()].forEach(e => {
      const has = e.own[0] || e.own[1], ts = has ? T_STAR : [null], tl = e.link ? (has ? T_LINK : [C / 2, 14.5, 31.5]) : [null];
      let best = null;
      search: for (const a of ts) for (const b of tl) {
        const A = a != null ? e.j.at(a) : null, B = b != null ? e.j.at(b) : null;
        const c = Math.min(A ? room(A, R_STAR) : 99, B ? room(B, R_LINK) : 99, A && B ? Math.abs(a - b) - R_STAR - R_LINK : 99);
        if (!best || c > best.c) best = { c, A, B };
        if (c >= LUFT) break search;
      }
      if (best.c < LUFT) out.eng++;
      if (best.A) { obs.push([best.A[0], best.A[1], R_STAR]); out.stars.push({ x: best.A[0], y: best.A[1], v: e.j.v, own: e.own }); }
      if (best.B) { obs.push([best.B[0], best.B[1], R_LINK]); if (e.gold) best.B.gold = true; out.links.push(best.B); }
    });
    return out;
  };
  /* Eine Sternmarke als HTML: own = [Stern links/oben, Stern rechts/unten], jeder { on, rest, key } – key landet in data-s (für die Vorschau beim Ziehen) */
  const starMark = (x, y, v, own, cls = '') => {
    const a = own[0] || own[1], b = own[0] && own[1] ? own[1] : null, st = s => `${s.on ? 'on' : ''} ${s.rest ? 'rest' : ''}`, key = s => s.key ? ` data-s="${s.key}"` : '';
    return `<i class="sp-star ${v ? 'v' : 'h'} ${st(a)} ${cls}"${key(a)} style="left:${x}px;top:${y}px">${starSvg}${b ? `<b class="${st(b)}"${key(b)}>${starSvg}</b>` : ''}</i>`;
  };
  /* Ein fest gepackter Rucksack als Bild: items = [{ id, h, x, y, rot, cls }] (h leer = Fundstück, q = Fragezeichen statt Bild), extra = Marken obenauf */
  const sceneBag = (W, H, items, extra = '') => {
    let h = '';
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) h += `<i class="sp-cell" style="left:${PAD + x * PITCH}px;top:${PAD + y * PITCH}px"></i>`;
    items.forEach(o => { const sh = AG.shapeOf(o.id, o.rot), w = span(sh[0]), hh = span(sh[1]);
      h += `<div class="sp-it ${o.h ? '' : findCls(o.id)} ${o.q ? '' : polyCls(o.id)} ${o.cls || ''}" style="${look(o.id)}${polyVars(o.id, o.rot)};left:${PAD + o.x * PITCH}px;top:${PAD + o.y * PITCH}px;width:${w}px;height:${hh}px">${o.q ? '<b class="sp-q">?</b>' : picture(o.id, o.rot, w, hh, !!o.h, o.e ? 'e' : hasNum(o.id) && o.gr != null)}${o.h ? faceImg(o.h) : (o.q ? '' : signs(o.id)) + findPills(o.id, o.s || 1, false, o.gr)}${o.e ? secsMark(o.e) : ''}${setImg(o.f, w, hh)}</div>`; });
    return `<div class="sp-bag" style="${bagSize(W, H)}">${h}${extra}</div>`;
  };
  /* Für die Karten: das Fundstück id, wie es am Finger über dem Feld (x, y) hängt (q: Rezept, dessen Teile geheim bleiben) */
  const hung = (id, x, y, q) => `<div class="sp-it hung ${findCls(id)}" style="${look(id)};left:${PAD + x * PITCH + C * 0.34}px;top:${PAD + y * PITCH - C * 0.3}px;width:${C}px;height:${C}px">${q ? '<b class="sp-q">?</b>' : picture(id, 0, C, C, false, hasNum(id)) + signs(id)}</div>`;
  const ARR2 = ['M12 0.6L19.800 10.600H4.200Z', 'M12 23.400L4.200 13.400H19.800Z'], ARR = 'M12 4.2L20.5 14.8Q21.6 18.8 17.8 18.6L12 16.4 6.2 18.6Q2.4 18.8 3.5 14.8Z';   // Pfeil von einem Stück zum nächsten, einfach und in beide Richtungen
  /* Bilder der Karten „Fundstücke“, „Familien“, „Auslöser“, „Sternfelder“, „Verschmelzen“, „Seitentasche“, „Rezepte“, „Aufladen“, „Leitstücke“, „Der große Rucksack“ und „Vereinen“ */
  AG.packScene = full(kind => {
    if (kind === 'side')   // der volle Rucksack, daneben die Tasche mit einem Fundstück und einem großen Schild
      return `<div class="pk-side">${sceneBag(3, 3, [{ id: 'eichenklinge', h: 'bram', x: 0, y: 0 }, { id: 'f_wetzstein', x: 1, y: 0 }, { id: 'g_rezeptheft', h: 'pippa', x: 2, y: 0 },
        { id: 'g_jagdbogen', h: 'elowen', x: 1, y: 1 }, { id: 'f_leuchtpilz', x: 0, y: 2 }])}${sideBox(sideCell(0) + sideCell(1) + sideTile(0, { id: 'f_wetzstein', rot: 0 }) + sideTile(1, { id: 'g_holzschild', h: 'bram', rot: 0 }))}</div>`;
    if (kind === 'merge') {   // vorher und nachher: Eins wird auf das andere gezogen, daraus wird eins mit zwei Sternen
      const dolch = { id: 'g_wurfdolch', h: 'kael', x: 0, y: 1, rot: 1 };
      return `<div class="pk-eq">${sceneBag(2, 2, [{ id: 'f_wetzstein', x: 0, y: 0, cls: 'goal' }, dolch], hung('f_wetzstein', 0, 0))}
        <span class="pk-arrow">${svg('out')}</span>${sceneBag(2, 2, [{ id: 'f_wetzstein', x: 0, y: 0, cls: 'fz', s: 2 }, dolch])}</div>`;
    }
    if (kind === 'mix') {   // zwei verschiedene werden etwas Neues – welche, verrät die Karte nicht
      const dolch = { id: 'g_wurfdolch', h: 'kael', x: 0, y: 1, rot: 1 };
      return `<div class="pk-eq">${sceneBag(2, 2, [{ id: 'f_wetzstein', q: 1, x: 0, y: 0, cls: 'goal' }, dolch], hung('f_wetzstein', 0, 0, 1))}
        <span class="pk-arrow">${svg('out')}</span>${sceneBag(2, 2, [{ id: 'f_wetzstein', q: 1, x: 0, y: 0, cls: 'fz' }, dolch])}</div>`;
    }
    if (kind === 'find')   // ein Fundstück in der Mitte berührt vier Stücke von vier Helden
      return sceneBag(3, 3, [{ id: 'g_lehrstab', h: 'lyra', x: 0, y: 0, rot: 1 }, { id: 'g_wurfdolch', h: 'kael', x: 2, y: 0 }, { id: 'g_rezeptheft', h: 'pippa', x: 0, y: 1 },
        { id: 'f_wetzstein', x: 1, y: 1 }, { id: 'g_schmiedehammer', h: 'borin', x: 1, y: 2, rot: 1 }],
        [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => `<i class="sp-link" style="${seam(1, 1, dx, dy)}"></i>`).join(''));
    if (kind === 'kin') {   // drei Verwandte, zwei goldene Laschen, außen herum die Stücke der Helden
      const its = [{ id: 'eichenklinge', h: 'bram', x: 0, y: 0 }, { id: 'f_wetzstein', x: 1, y: 0 }, { id: 'f_keilermaske', x: 2, y: 0 }, { id: 'f_wolfsfaehrte', x: 1, y: 1 },
        { id: 'g_wurfdolch', h: 'kael', x: 2, y: 1 }, { id: 'g_schmiedehammer', h: 'borin', x: 0, y: 2, rot: 1 }];
      return sceneBag(3, 3, its, [2, 3].map(i => lasche(seams(felder(its[1].id, its[1]), felder(its[i].id, its[i]))[0])).join(''));
    }
    if (kind === 'charge') {   // vorher und nachher: Der Talisman weckt das Sternfeld der Klinge, der Kristall daneben entlädt sich schneller
      const bag = on => {
        const its = [{ id: 'glutklinge', h: 'kael', x: 0, y: 0 }, { id: 'f_blitzkristall', x: 1, y: 0, e: AG.krSec('f_blitzkristall', on ? 1 : 0), cls: on ? 'mate' : '' }, ...(on ? [{ id: 'runenring', h: 'kael', x: 1, y: 1 }] : [])];
        const tiles = its.map(o => { const sh = AG.shapeOf(o.id); return { x: o.x, y: o.y, w: sh[0], h: sh[1], face: !!o.h }; });
        const M = markLayout(2, 2, tiles, AG.Expedition.starSpots('glutklinge', 0, 0, 0).map(sp => Object.assign(sp, { on })), []);
        return sceneBag(2, 2, its, M.stars.map(m => starMark(m.x, m.y, m.v, m.own)).join('') + `<i class="sp-link" style="${seam(1, 0, -1, 0)}"></i>`);
      };
      return `<div class="pk-eq">${bag(false)}<span class="pk-arrow">${svg('out')}</span>${bag(true)}</div>`;
    }
    if (kind === 'chain') {   // ein Auslöser in der Mitte, ringsum vier Fundstücke, die er auslöst
      const arr = ([dx, dy, turn]) => `<svg class="sp-arr" viewBox="0 0 24 24" style="--c:${AG.FAMS.jagd.col};left:${PAD + PITCH + C / 2 + dx * PITCH / 2 - 8}px;top:${PAD + PITCH + C / 2 + dy * PITCH / 2 - 8}px;width:16px;height:16px;transform:rotate(${turn}deg)"><path d="${ARR}"/><path d="${ARR}"/></svg>`;
      return sceneBag(3, 3, [{ id: 'f_jagdhorn', x: 0, y: 0 }, { id: 'f_phoenixfeder', x: 2, y: 0 }, { id: 'f_giftphiole', x: 0, y: 1 }, { id: 'f_wetzstein', x: 1, y: 1 }, { id: 'f_dornenranke', x: 1, y: 2, rot: 1 }],
        [[1, 0, 90], [-1, 0, 270], [0, 1, 180], [0, -1, 0]].map(arr).join(''));
    }
    if (kind === 'gross') {   // ein Rucksack von 5×5 Feldern, voll mit Stücken in vielen Formen
      setCell(28);
      return `<div class="pk-voll">${sceneBag(5, 5, [['feenfluegel', 0, 0], ['drachenfalle', 3, 0], ['jungbrunnen', 2, 3], ['baerenkralle', 3, 2], ['moosherz', 0, 3], ['giftphiole', 0, 2], ['phoenixfeder', 2, 2], ['irrlicht', 0, 0], ['trollblut', 2, 0]]
        .map(([id, x, y]) => ({ id: 'f_' + id, x, y })))}</div>`;
    }
    if (kind === 'pick' || kind === 'pick2')   // drei goldene Scheiben, eine davon leuchtet: Eins nimmt man mit · die vier neuen
      return `<div class="pk-pick ${kind === 'pick2' ? 'four' : ''}">${(kind === 'pick2' ? ['f_mondwolf', 'f_igelkoenig', 'f_bienenkoenigin', 'f_feenstaub'] : ['f_leitwolf', 'f_vollmond', 'f_bernsteintropfen']).map((id, i) => `<span class="gd${kind === 'pick' && i === 1 ? ' on' : ''}"><img src="${src(AG.FINDS[id].icon)}" alt="" draggable="false"></span>`).join('')}</div>`;
    if (kind === 'star') {   // vorher und nachher: Der Talisman rückt an den Griff, die Sternmarke wird golden
      const bag = on => {
        const its = [{ id: 'glutklinge', h: 'kael', x: 0, y: 0 }, { id: 'runenring', h: 'kael', x: 1, y: on ? 1 : 0, cls: on ? 'mate' : '' }];
        const tiles = its.map(o => { const sh = AG.shapeOf(o.id); return { x: o.x, y: o.y, w: sh[0], h: sh[1], face: true }; });
        const M = markLayout(2, 2, tiles, AG.Expedition.starSpots('glutklinge', 0, 0, 0).map(sp => Object.assign(sp, { on })), []);
        return sceneBag(2, 2, its, M.stars.map(m => starMark(m.x, m.y, m.v, m.own)).join(''));
      };
      return `<div class="pk-eq">${bag(false)}<span class="pk-arrow">${svg('out')}</span>${bag(true)}</div>`;
    }
    // vorher und nachher: Das Fundstück wird auf die Klinge gezogen und steckt danach in ihr
    return `<div class="pk-eq">${sceneBag(2, 2, [{ id: 'eichenklinge', h: 'bram', x: 0, y: 0, cls: 'goal' }], hung('f_wetzstein', 0, 0))}
      <span class="pk-arrow">${svg('out')}</span>${sceneBag(2, 2, [{ id: 'heldenklinge', h: 'bram', x: 0, y: 0, cls: 'fz', f: 'f_wetzstein' }])}</div>`;
  });

  /* Die Waldfunde, die mit der Expedition ex dazukommen, als Reihe kleiner Bilder für die Karte (höchstens acht nebeneinander, die Reihen gleich lang) */
  AG.newFinds = ex => {
    const l = Object.keys(AG.FINDS).filter(id => { const F = AG.FINDS[id]; return F.wald && !F.mix && !F.glanz && F.ex === ex; }), fam = id => { const i = Object.keys(AG.FAMS).indexOf(AG.famsOf(id)[0]); return i < 0 ? 9 : i; }; l.sort((a, b) => fam(a) - fam(b)); if (!l.length) return '';
    const cols = Math.ceil(l.length / Math.ceil(l.length / 8));
    return `<div class="ul-new"><b>${l.length} neue Fundstücke</b><span style="--n:${cols}">${l.map(id => `<i style="${AG.famVars(id)}"><img src="${src(AG.FINDS[id].icon)}" alt="" draggable="false"></i>`).join('')}</span></div>`;
  };

  /* onClose: was nach dem Schließen passiert (Kampf: Aufstellung auffrischen) · tab: Seite, die offen ist ('h' Helden, 'p' Rucksack) */
  X.recruit = function (onClose, tab) {
    const E = AG.Expedition, r = E.run();
    if (!r || document.querySelector('.sheet.recruit')) return;
    const ORDER = Object.keys(AG.HEROES), L = AG.Screens.loot;
    const ui = { tab: tab === 'p' && E.packOpen(r) ? 'p' : 'h', hero: null, sel: null, rot: {} };   // sel: { o: Platz im Angebot } | { p: Stück in Rucksack oder Seitentasche } | { q: 1 } leere Seitentasche
    setCell(FULL); GR = E.waldOn(r);
    const own = k => !!(E.packHas(k, r) || E.sideAt(k, r) >= 0);
    const pack = () => E.packOpen(r);
    /* Einführung: 0 = noch nichts gesehen, 1 = Karte gesehen, 2 = das erste Stück liegt im Rucksack */
    const PK = () => (AG.Save.state.pk = AG.Save.state.pk || {});
    const learning = () => pack() && (PK().seen || 0) < 2;
    /* Das erste Stück der Einführung: das gewählte, sonst das erste kaufbare Ausrüstungsstück (Fundstücke erst danach) */
    const firstBuy = () => {
      const can = (k, i) => k > 0 && !E.packBlock(i, r), gear = r.gshop.findIndex((k, i) => can(k, i) && !E.isFind(k, r));
      return ui.sel && ui.sel.o != null && can(r.gshop[ui.sel.o], ui.sel.o) ? ui.sel.o : gear >= 0 ? gear : r.gshop.findIndex(can);
    };
    const sorted = l => l.slice().sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id) || b.st - a.st || a.u - b.u);
    const stars = n => '★'.repeat(n);
    const name = a => `${AG.HEROES[a.id].name}${a.st > 1 ? ' ' + stars(a.st) : ''}`;
    // Ist der große Rucksack seit dem letzten Blick gewachsen? Dann leuchten die neuen Felder einmal auf, und das Infofeld sagt es (ui.grew = Größe davor)
    if (GR && r.pack) { const z = E.packSize(r), l = r.sz; if (l && (z[0] > l[0] || z[1] > l[1])) { ui.grew = l; ui.glow = 1; } if (!l || z.join() !== l.join()) { r.sz = z; AG.Save.write(); } }

    /* ---------- Kopf: Reiter und Sternfunken ---------- */
    const top = () => `<div class="sp-top">${pack()
      ? `<button class="sp-tab ${ui.tab === 'h' ? 'on' : ''}" data-tab="h">${svg('helm')}<span>Helden</span></button>
         <button class="sp-tab ${ui.tab === 'p' ? 'on' : ''}" data-tab="p">${svg('bag')}<span>Rucksack</span>${ui.tab === 'h' && E.packNews(r) ? '<i class="sp-dot"></i>' : ''}</button>`
      : '<h2 class="sp-title">Laden</h2>'}
      <span class="sp-coins">${coin()}<b>${r.coins}</b></span></div>`;
    const head = (a, b, cls = '') => `<div class="sp-h"><b>${a}</b><span class="${cls}">${b}</span></div>`;
    const fx = (g, cls, html, style = '') => `<div class="sp-fx"><span class="g ${cls}"${style ? ` style="${style}"` : ''}>${g}</span><span class="t">${html}</span></div>`;

    /* ---------- Helden-Seite ---------- */
    // Rollen der kommenden Kämpfe (aktueller Kampf und erreichbare Stationen)
    const next = [...E.reachable(), ...(r.at !== null && !r.done.includes(r.at) ? [r.at] : [])].map(id => E.node(id));
    const soon = new Set(next.flatMap(n => n && n.fight ? n.fight.foes.map(f => f[5]).filter(Boolean) : []));
    const soonB = new Set(next.flatMap(n => n && n.fight ? (n.fight.big || []).filter(id => AG.BIG[id] && !AG.BIG[id].boss) : []));
    const answers = id => { const A = AG.HERO_ANSWER[AG.HEROES[id].role];
      return A ? [...A.roles.filter(x => soon.has(x)).map(x => AG.roleIcon(x)), ...(A.bigs || []).filter(x => soonB.has(x)).map(x => AG.bigIcon(x))] : []; };
    const heroCard = (id, i) => {
      if (!id) return '<div class="rc-card empty"></div>';
      const H = AG.HEROES[id], p = E.price(id), n = E.copies(id, 1), can = E.canBuy(i), up = n >= 2, ans = answers(id);
      return `<button class="rc-card c${H.cost} ${can ? '' : 'off'} ${up ? 'up' : ''}" data-i="${i}" style="--c:${H.color}">
        <span class="rc-art">${AG.portrait(id, 'rc-pic')}
          ${n ? `<span class="rc-pips">${[0, 1].map(k => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span>` : ''}
          ${up ? '<span class="rc-up">★★ Aufstieg</span>' : ''}
          ${ans.length ? `<span class="rc-ans">${ans.slice(0, 2).join('')}</span>` : ''}</span>
        <b>${H.name}</b>
        <span class="rc-role">${AG.ROLES[H.role]}</span>
        <em${r.coins < p ? ' class="arm"' : ''}>${p ? `${coin()}${p}` : 'Gratis'}</em></button>`;
    };
    const heroInfo = () => {
      const a = r.army.find(x => x.u === ui.hero);
      if (a) {
        const H = AG.HEROES[a.id], can = r.army.length > 1;
        const lines = [`<div class="sp-l1"><b>${name(a)}</b><small>${AG.ROLES[H.role]}</small></div>`];
        if (pack()) {
          const fld = E.fieldArmy(r, true), mine = E.packOf(a.id, r), wears = E.wearer(a.id, fld) === a, nf = E.packBoosts(a, fld, r).length;
          const gain = Math.round((AG.heroPower(a.id, null, E.packItems(a, fld, r), a.st) / AG.heroPower(a.id, null, [], a.st) - 1) * 100);
          const cnt = `${mine.length} ${mine.length === 1 ? 'Stück' : 'Stücke'}${nf ? `<i>·</i>${nf} ${nf === 1 ? 'Fundstück' : 'Fundstücke'}` : ''}`;
          lines.push(`<div class="sp-l2">${!mine.length ? '<span class="mut">Im Rucksack liegt noch nichts für diesen Helden.</span>'
            : wears ? `<span class="mut">Rucksack:</span> ${cnt}<i>·</i><span class="up">${gain < 0 ? '−' : '+'}${Math.abs(gain)} % Kampfkraft</span>` : '<span class="warn">Steht nicht auf dem Feld – die Ausrüstung im Rucksack ruht.</span>'}</div>`);
        }
        lines.push(`<div class="sp-l3">${can ? `Verkaufen: auf <b>Verkauf</b> ziehen oder dort antippen <span class="val">+${E.sellValue(a)}</span>${coin()}` : 'Dein letzter Held – er bleibt bei dir.'}</div>`);
        return `<div class="sp-info det"><div class="sp-dt">${lines.join('')}</div></div>`;
      }
      const ans = r.shop.some(id => id && answers(id).length);
      const l2 = !r.army.length ? fx(svg('helm'), 'wood', r.free ? '<b>Dein erster Held ist gratis.</b> Tippe eine Karte an.' : 'Heuere deinen ersten Helden an.')
        : r.frozen ? fx(svg('ice'), 'ice', '<b>Eingefroren:</b> Sie bleiben bis nach dem Kampf.')
        : !(AG.Save.state.tut.seen || {}).hold && r.shop.some(Boolean) ? fx(svg('info'), 'wood', '<b>Karte gedrückt halten</b> zeigt die Fähigkeit.')
        : ans ? fx(svg('info'), 'wood', 'Rollen-Symbol: kontert die nächsten Gegner')
        : fx(svg('out'), 'sell', 'Zum Verkaufen einen Helden auf <b>Verkauf</b> ziehen');
      return `<div class="sp-info">${fx(svg('star'), 'st', `<b>Zinsen nach dem Kampf: +${E.interest(r.coins)}</b> <small>je ${E.INT_STEP} gespart, höchstens +${E.INT_MAX}</small>`)}${l2}</div>`;
    };
    const pageH = () => {
      const team = E.teamSize(), field = sorted(E.onField(r)), bench = sorted(E.onBench(r));
      const slot = a => `<button class="sp-slot hero ${ui.hero === a.u ? 'sel' : ''}" data-u="${a.u}" data-row="${a.at ? 'field' : 'bench'}" style="--c:${AG.HEROES[a.id].color}">
        <span class="f">${AG.face(a.id)}</span>${a.st > 1 ? `<i class="st">${stars(a.st)}</i>` : ''}<small class="nm">${AG.HEROES[a.id].name}</small></button>`;
      const free = (z, n) => Array.from({ length: Math.max(0, n) }, () => `<span class="sp-slot free" data-z="${z}"></span>`).join('');
      return `<div class="sp-page">
        <div class="sp-sec">${head('Anheuern', '3 gleiche → ★★')}
          <div class="rc-shop ${r.frozen ? 'frozen' : ''}">${r.shop.map(heroCard).join('')}</div></div>
        <div class="sp-sec">${head('Auf dem Feld', `${field.length} von ${team}`)}
          <div class="sp-grp">${field.map(slot).join('')}${free('field', team - field.length)}${Array.from({ length: 6 - team }, () => `<button class="sp-slot lock" data-z="lock">${AG.icon('i-lock')}</button>`).join('')}</div></div>
        <div class="sp-sec">${head('Auf der Bank', `${bench.length} von ${E.BENCH}`)}
          <div class="sp-grp">${bench.map(slot).join('')}${free('bench', E.BENCH - bench.length)}
            <button class="sp-slot sell ${ui.hero && r.army.length > 1 ? 'on' : ''}" data-z="sell">${coin()}<small>Verkauf</small></button></div></div>
        ${heroInfo()}</div>`;
    };

    /* ---------- Rucksack-Seite ---------- */
    const rotOf = k => { const it = E.packHas(k, r); return it ? it.r || 0 : ui.rot[k] || 0; };
    const offerCard = (k, i) => {
      if (!(k > 0)) return '<div class="sp-card gone"></div>';
      const g = E.piece(k, r), I = AG.pdef(g.id), sh = AG.shapeOf(g.id, rotOf(k)), blk = E.packBlock(i, r), sel = ui.sel && (ui.sel.o === i || inOffer() === k), up = g.h ? 0 : E.twinStars(g.id, g.s || 1, r);
      // weckt das gewählte, schlafende Stück – oder tritt neben denen zurück, die es wecken
      const wk = !ui.want || ui.want.H.wo !== 'angebot' ? '' : ui.want.H.ks.includes(k) ? 'passt' : up ? '' : 'matt';
      // ein Fundstück, das zurückgegeben wurde, zeigt seine Sterne und (Keimling) sein Wachstum auch auf der Karte
      // golden: Das gleiche Fundstück liegt schon im Rucksack – daraufgezogen wird es so stark
      const fp = g.h ? '' : `${up ? `<i class="up2">${AG.starStr(up)}</i>` : g.nw ? '<i class="plus neu">Neu</i>' : ''}${findPills(g.id, g.s || 1, false, g.gr || null)}`, price = E.packPrice(k, r);
      // schmale Karte: Bild mit dem Zeichen der Familie oder dem Gesicht des Trägers, darunter Form und Preis. Wie es heißt, steht im Infofeld.
      if (GR) return `<button class="sp-card ${g.h ? '' : findCls(g.id)} ${blk ? 'off' : ''} ${blk === 'coins' ? 'poor' : ''} ${sel ? 'sel' : ''} ${up ? 'tw' : ''} ${wk}" data-o="${i}" style="${look(g.id)}" aria-label="${esc(I.name)}">
        <span class="art">${AG.icon(I.icon)}${g.h ? faceImg(g.h) : signs(g.id)}${g.p ? `<i class="plus">+${g.p}</i>` : ''}${g.f ? `<i class="sp-set"><img src="${src(AG.FINDS[g.f].icon)}" alt=""></i>` : ''}${fp}</span>
        <span class="row"><span class="sh">${shapeGlyph(g.id, rotOf(k), GR ? 4 : 5.5)}</span><span class="pr${price ? '' : ' free'}">${coin()}${price}</span></span></button>`;
      return `<button class="sp-card ${g.h ? '' : findCls(g.id)} ${blk ? 'off' : ''} ${blk === 'coins' ? 'poor' : ''} ${sel ? 'sel' : ''} ${up ? 'tw' : ''} ${wk}" data-o="${i}" style="${look(g.id)}">
        <span class="art">${AG.icon(I.icon)}${g.p ? `<i class="plus">+${g.p}</i>` : ''}${g.f ? `<i class="sp-set"><img src="${src(AG.FINDS[g.f].icon)}" alt=""></i>` : ''}${fp}</span><b>${I.short || I.name}</b>
        <span class="for">${g.h ? `${faceImg(g.h)}für ${AG.HEROES[g.h].name}` : AG.famTags(g.id, AG.famsOf(g.id).length > 1) || AG.findKind(g.id)}</span>
        <span class="row"><span class="sh">${shapeGlyph(g.id, rotOf(k), GR ? 4 : 5.5)}</span><span class="pr${E.packPrice(k, r) ? '' : ' free'}">${E.packPrice(k, r) ? coin() + E.packPrice(k, r) : 'Gratis'}</span></span></button>`;
    };
    /* as: stattdessen dieses Stück zeigen (Vorschau beim Vereinen – noch ohne Fassung: Das Fundstück liegt ja noch daneben).
       to: Vorschau beim Verschmelzen ({ id, s, gr }) – das Fundstück zeigt schon, was aus ihm wird; ein noch nicht entdecktes Rezept als Schattenriss.
       e: Kristall – alle wie viel Sekunden er sich hier entlädt, x2: doppelt */
    const tile = (k, x, y, rot, cls = '', as, to, e, x2) => {
      const g = E.piece(k, r), id = as || (to ? to.id : g.id), sh = AG.shapeOf(id, rot), w = span(sh[0]), h = span(sh[1]);
      const pills = g.h ? '' : to ? findPills(id, to.s, to.s < AG.FIND.MAX && E.lifted(k, r), to.gr) : findPills(g.id, g.s || 1, E.lifted(k, r), g.gr || 0);
      return `<div class="sp-it ${g.h ? '' : findCls(secret(to) ? g.id : id)} ${polyCls(id)} ${cls} ${secret(to) ? 'sil' : ''}" data-k="${k}" data-r="${rot || 0}" style="${look(secret(to) ? g.id : id)}${polyVars(id, rot)};left:${PAD + x * PITCH}px;top:${PAD + y * PITCH}px;width:${w}px;height:${h}px">
        ${picture(id, rot, w, h, !!g.h, e ? 'e' : hasNum(id))}${g.h ? faceImg(g.h) : (secret(to) ? '' : signs(id)) + pills}${e ? secsMark(e, x2) : ''}${setImg(g.f, w, h, ui.sel && ui.sel.p === k && ui.sel.s)}<!--zz${k}--></div>`;
    };
    /* Ergibt das Verschmelzen (to = Ergebnis der Regeln) ein Rezept, das der Spielstand noch nicht kennt? Dann bleiben Bild und Name geheim, bis es passiert. */
    const secret = to => !!(to && to.mix && !E.mixKnown(to.id));
    /* Gerade gezeigte Vorschau, nachdem ein Fundstück auf ein passendes Stück gezogen wurde. Es liegt noch, wo es war – auch im Angebot.
       fuseSel: Fundstück f auf Ausrüstung k → { f, k, to } · mergeSel: Fundstück b auf das andere Teil eines Rezepts a → { a, b, to, eng } */
    const here = k => own(k) || r.gshop.includes(k);
    const fuseSel = () => { const { p: f, w: k } = ui.sel || {}, z = f && k && here(f) ? E.packGoal(f, k, r) : null; return z && z.kind === 'fuse' ? { f, k, to: z.to } : null; };
    const mergeSel = () => { const { p: a, m: b } = ui.sel || {}, z = a && b && here(b) ? E.packGoal(b, a, r) : null; return z && z.kind !== 'fuse' ? { a, b, to: z.to, eng: z.eng } : null; };
    /* Das Fundstück im Angebot, um das es in dieser Vorschau geht (sonst 0) */
    const inOffer = () => { const s = ui.sel || {}, k = s.m || (s.w ? s.p : 0); return k && r.gshop.includes(k) ? k : 0; };
    /* Stücke, die sich mit k verbinden lassen: worauf man das Fundstück k ziehen kann, oder welche Fundstücke auf die Ausrüstung k passen */
    const partners = k => E.isFind(k, r) ? E.packGoals(k, 0, r).map(z => z.o) : own(k) ? E.packOwn(r).filter(f => E.fuseTo(f, k, r)) : [];
    /* Zwei gleiche im Rucksack oder in der Tasche: das erste Stück davon (sonst 0) */
    const twin = () => E.packOwn(r).find(k => E.packGoals(k, 0, r).some(z => z.kind === 'join')) || 0;
    /* Die Sternfelder aller gepackten Stücke mit ihrem Stand: [{ k, i, id, x, y, dx, dy, nx, ny, ok, rest }] */
    const starsNow = (grid, field) => E.starsOn() ? r.pack.it.flatMap(it => { const rest = E.packRests(it.k, r, field), id = E.piece(it.k, r).id;
      return E.starsOf(it.k, r, grid).map((sp, i) => Object.assign(sp, { k: it.k, i, id, rest, on: sp.ok, key: it.k + ':' + i })); }) : [];
    /* Wo sich zwei gepackte Stücke berühren (a, b = { k, x, y, r }) */
    const lage = it => felder(E.piece(it.k, r).id, it), fugen = (a, b) => seams(lage(a), lage(b));
    /* Die goldenen Laschen zwischen allen Verwandten, die sich in der Lage list berühren (ok: nur diese Paare) */
    const kinHtml = (list, ok = () => true) => E.kinPairs(r, list).filter(ok).map(z => lasche(fugen(list.find(it => it.k === z.a), list.find(it => it.k === z.b))[0])).join('');
    /* ---------- Schlafende Stücke ---------- */
    /* Ist ein Stück gewählt, das im Kampf nichts tut: was ihm fehlt (n) und welche Stücke es wecken (H) – sonst null */
    const gesucht = () => { const s = ui.sel, k = s && !s.s && !s.m && !s.w && s.p, n = k && E.packHas(k, r) && E.need(k, r); return n ? { k, n, H: E.needHilft(k, n, r) } : null; };
    /* Wohin das „zZ“ an einem schlafenden Stück kommt: möglichst oben rechts, nie auf ein Zeichen, einen Stern oder eine Marke (marks: Mitten im Rucksack) */
    const zzAt = (it, marks) => {
      const g = E.piece(it.k, r), sh = AG.shapeOf(g.id, it.r), w = span(sh[0]), h = span(sh[1]), e = ends(g.id, it.r), n = g.h ? 0 : AG.famsOf(g.id).length, l = PAD + it.x * PITCH, o = PAD + it.y * PITCH;
      const obs = marks.map(m => [m[0] - l, m[1] - o, m[2]]), s = g.h || AG.FINDS[g.id].glanz ? 0 : (g.s || 1) + (E.lifted(it.k, r) ? 1 : 0), mid = (e.bl * PITCH + w - e.br * PITCH) / 2;
      if (g.h || E.isKri(it.k, r)) obs.push([11.5, 11.5, 12]); if (n) obs.push([9.5 + e.l * PITCH, 9.5, 9.5]); if (n > 1) obs.push([w - 9.5 - e.r * PITCH, 9.5, 9.5]);
      if (g.f) { const a = setAt(w, h); obs.push(a === 'bl' ? [11.5, h - 11.5, 11.5] : [w - (a === 'tm' ? 34.5 : 11.5), 11.5, 11.5]); }
      if (s > 1) for (let i = 0; i < s; i++) obs.push([mid + (i - (s - 1) / 2) * 11, h - 8, 6]);
      let best = null;
      AG.cellsOf(g.id, it.r).forEach(([cx, cy]) => [[C - 12, 11], [C - 12, C / 2 + 2], [C - 12, C - 11], [12, C / 2 + 2], [12, C - 11]].forEach(([dx, dy]) => { const x = cx * PITCH + dx, y = cy * PITCH + dy;
        const c = obs.reduce((q, z) => q + Math.max(0, z[2] + 9 - Math.hypot(z[0] - x, z[1] - y)), 0) * 12 + Math.hypot(w - 12 - x, 11 - y); if (!best || c < best.c - 0.01) best = { c, x, y }; }));
      return `<span class="zz" style="left:${(best.x - 10).toFixed(1)}px;top:${(best.y - 11).toFixed(1)}px"><i>z</i><i>Z</i></span>`;
    };
    /* Felder, auf denen das Fehlende liegen müsste: frei und direkt neben dem Stück (links: nur links davon) oder eine freie Ecke */
    const wecker = ({ k, n }, W, H, grid) => {
      const frei = ([x, y]) => x >= 0 && y >= 0 && x < W && y < H && !grid.get(y * W + x);
      const L = n.art === 'ecke' ? [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1]] : n.nah ? lage(E.packHas(k, r)).flatMap(([x, y]) => (n.links ? [[-1, 0]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]).map(([a, b]) => [x + a, y + b])) : [];
      return new Set(L.filter(frei).map(c => c.join()));
    };
    const bagHtml = () => {
      const [W, H] = E.packSize(), field = E.fieldArmy(r, true), fz = fuseSel(), mz = mergeSel(), grid = E.packGrid(r), secs = E.krSecs(r, field);
      // Vorschau eines Rezepts: die Sekunden, wie sie danach wären
      if (mz && mz.to.mix) { const g = E.piece(mz.a, r), id = g.id; g.id = mz.to.id; E.krSecs(r, field, r.pack.it.filter(it => it.k !== mz.b)).forEach((v, k) => secs.set(k, v)); g.id = id; }
      const stars = starsNow(grid, field), sel = !fz && !mz && ui.sel && ui.sel.p && !ui.sel.s ? ui.sel.p : 0;
      // … und worauf man das gewählte Stück ziehen könnte (auch eins aus dem Angebot)
      const goals = new Set(fz || mz || !ui.sel || ui.sel.s ? [] : partners(sel || r.gshop[ui.sel.o] || 0));
      // Partner: Tippt man ein Stück mit erfülltem Sternfeld an, leuchtet, was sein Sternfeld erfüllt (bei Schuhen das freie Feld)
      const mates = new Set(), air = new Set();
      stars.filter(sp => sp.k === sel && sp.ok).forEach(sp => { const o = sp.wish || grid.get(sp.ny * W + sp.nx); if (o) mates.add(o); else air.add(sp.nx + ',' + sp.ny); });
      // Flüsterwald: Es leuchtet, was das gewählte Stück auslöst oder stärkt – und wer es selbst stärkt
      if (GR && sel) { const w = E.wald(r, field), me = w.get(sel); if (me) [...me.nb, ...(me.hf || []), ...me.by].forEach(k => k !== sel && mates.add(k)); }
      // Fundstücke: grüner Punkt, wo sie einen Träger stärken.
      // Feenstaub, Stimmgabel, Prisma und Wunschstern stärken andere Stücke statt Helden: Ihre Punkte sind golden (beim Singkristall beides).
      const links = [];
      if (!GR) r.pack.it.filter(it => E.isFind(it.k, r)).forEach(it => { const up = E.helpFor(it.k, r, field), only = E.helps(it.k, r); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const nx = it.x + dx, ny = it.y + dy, o = nx >= 0 && ny >= 0 && nx < W && ny < H ? grid.get(ny * W + nx) : 0, g = o && E.piece(o, r);
        if (up.includes(o) && !(mz && (mz.b === o || mz.b === it.k))) links.push({ x: it.x, y: it.y, dx, dy, gold: 1 });
        if (only) return;
        if (!g || !g.h) return;
        if (E.wearer(g.h, field) && !(fz && fz.f === it.k) && !(mz && mz.b === it.k)) links.push({ x: it.x, y: it.y, dx, dy });   // in der Vorschau fehlen die Punkte des Fundstücks: Es wäre verbraucht
      }); });
      // Vorschau eines Rezepts: Das neue Stück liegt schon dort und in der Form, in der es liegen wird. Seine beiden Teile verschwinden.
      const neu = mz && mz.to.mix && E.packHas(mz.a, r) ? E.mixSpot(mz.a, mz.b, mz.to.id, r) : null, tasche = !!(neu && neu.side != null);
      const ort = it => !neu || tasche || it.k !== mz.a || neu.stay ? it : { k: it.k, x: neu.x, y: neu.y, r: neu.r };
      const hier = ui.want && !ui.drag ? wecker(ui.want, W, H, grid) : new Set(), schlaf = ui.schlaf = new Set(r.pack.it.filter(it => E.packRests(it.k, r, field)).map(it => it.k)), wk = ui.want && !ui.drag ? ui.want.H.ks : [];
      let h = '';
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) h += `<i class="sp-cell ${air.has(x + ',' + y) ? 'mate' : ''}${hier.has(x + ',' + y) ? ' hier' : ''}${ui.glow && (x >= ui.grew[0] || y >= ui.grew[1]) ? ' neu' : ''}" data-c="${x},${y}" style="left:${PAD + x * PITCH}px;top:${PAD + y * PITCH}px"></i>`;
      r.pack.it.forEach(it => {
        const pair = fz && (it.k === fz.f || it.k === fz.k), mp = mz && (it.k === mz.a || it.k === mz.b);
        if (neu && !tasche && it.k === mz.b) return;
        const at = ort(it);
        const goal = goals.has(it.k), can = !pair && !mp && !goal && E.packGoals(it.k, 0, r).some(z => z.kind === 'join');   // hat einen Zwilling: goldener Rand
        h += tile(it.k, at.x, at.y, at.r, `${sel === it.k ? 'sel' : ''} ${goal ? 'goal' : wk.includes(it.k) ? 'passt' : mates.has(it.k) ? 'mate' : ''} ${schlaf.has(it.k) && !pair && !mp ? 'rest' : ''} ${can ? 'fuse' : ''} ${pair ? (it.k === fz.f ? 'fz used' : 'fz morph') : ''} ${mp ? (it.k === mz.b ? 'fz used' : 'fz') : ''}`,
          fz && it.k === fz.k ? fz.to : null, mz && it.k === mz.a && !tasche ? mz.to : null, secs.has(it.k) && !(mz && it.k === mz.a && !(AG.FINDS[mz.to.id] || {}).kri) ? secs.get(it.k).e : 0, secs.has(it.k) && secs.get(it.k).x2);
      });
      const tiles = r.pack.it.map(it => { const g = E.piece(it.k, r), sh = AG.shapeOf(g.id, it.r); return { x: it.x, y: it.y, w: sh[0], h: sh[1], face: !!g.h, set: !!g.f, fam: g.h ? 0 : AG.famsOf(g.id).length, e: ends(g.id, it.r) }; });
      // Fehlt dem gewählten Stück ein Nachbar, zeigt ein gestricheltes Feld, wo er hingehört (ist dort frei, mit seinem Umriss)
      stars.filter(sp => sp.k === sel && !sp.ok && !sp.rest && sp.nx >= 0 && sp.ny >= 0 && sp.nx < W && sp.ny < H).forEach(sp => { const seek = AG.STAR.SEEK[AG.pieceKind(sp.id)], leer = !grid.get(sp.ny * W + sp.nx) && seek !== 'free';
        h += `<i class="sp-miss${leer ? ' leer' : ''}" style="left:${PAD + sp.nx * PITCH}px;top:${PAD + sp.ny * PITCH}px;width:${C}px;height:${C}px">${leer ? `<img src="${src(AG.STAR.SEEK_ICON[seek])}" alt="" draggable="false">` : ''}</i>`; });
      const AR = GR ? arrows(r.pack.it, field, { sel, no: mz ? mz.to.mix ? [mz.a, mz.b] : [mz.b] : fz ? [fz.f] : [] }) : { html: '', at: [] };
      ui.mit = null;
      if (GR && sel) { const mit = new Set([sel]); (AR.pair || []).forEach(p => { const [a, b] = p.split(',').map(Number); if (a === sel) mit.add(b); if (b === sel) mit.add(a); });
        stars.forEach(sp => { const o = sp.wish || grid.get(sp.ny * W + sp.nx); if (!sp.ok || !o) return; if (sp.k === sel) mit.add(o); if (o === sel) mit.add(sp.k); }); mates.forEach(k => mit.add(k)); goals.forEach(k => mit.add(k)); wk.forEach(k => mit.add(k)); ui.mit = mit; }
      const M = markLayout(W, H, tiles, stars, links, AR.at);
      const stern = M.stars.map(m => [m.x, m.y, 11]);
      r.pack.it.forEach(it => { h = h.replace(`<!--zz${it.k}-->`, () => schlaf.has(it.k) && !(fz && (it.k === fz.f || it.k === fz.k)) && !(mz && (it.k === mz.a || it.k === mz.b)) ? zzAt(it, stern) : ''); });
      M.links.forEach(p => { h += `<i class="sp-link ${p.gold ? 'gold' : ''}" style="left:${p[0]}px;top:${p[1]}px"></i>`; });
      // Laschen zwischen Verwandten – nicht an einem Stück, das in der Vorschau gerade verbraucht wird
      if (GR) h += `<div class="sp-arrs">${sel ? AR.html : AR.at.map(p => `<i class="sp-star on" style="left:${p[0]}px;top:${p[1]}px"></i>`).join('')}</div>`;
      h += `<div class="sp-kins">${kinHtml(r.pack.it, z => (!GR || sel && (z.a === sel || z.b === sel) && !AR.pair.has(z.a + ',' + z.b)) && ![mz && mz.b, fz && fz.f].some(k => k && (k === z.a || k === z.b)))}</div>`;
      h += `<div class="sp-marks">${M.stars.filter(m => !ui.mit || m.own.some(s => s && s.on && ui.mit.has(+s.key.split(':')[0]))).map(m => starMark(m.x, m.y, m.v, m.own)).join('')}</div>`;
      ui.stars = stars;
      // was gerade gilt: erfüllte Sternfelder und Fundstücke, die jemanden stärken (redraw lässt aufleuchten, was neu dazukommt)
      ui.act = new Set([...stars.filter(sp => sp.ok && !sp.rest).map(sp => sp.key), ...r.pack.it.filter(it => E.isFind(it.k, r) && (E.helps(it.k, r) ? E.helpFor(it.k, r, field) : E.findFor(it.k, r, field)).length).map(it => 'f' + it.k)]);
      // „Drehen“: unter der Seitentasche, ohne sie neben dem Rucksack
      const tk = ui.sel && !fz && !mz && !ui.sel.s ? ui.sel.p && own(ui.sel.p) ? ui.sel.p : ui.sel.o != null && r.gshop[ui.sel.o] > 0 ? r.gshop[ui.sel.o] : 0 : 0, dreh = tk && AG.turnsOf(E.piece(tk, r).id) > 1;
      const turn = dreh ? `<button class="sp-turn" data-a="turn">${svg('turn')}<span>Drehen</span></button>` : '', side = E.sideOn();
      if (GR) return grow(W, H, `<div class="sp-bag" style="${bagSize(W, H)}">${h}</div>`);
      return `<div class="sp-bag" style="${bagSize(W, H)}">${h}${side ? '' : turn}</div>${side ? sideHtml(fz, mz, turn) : ''}`;
    };
    /* Solange der Rucksack noch wächst, liegt er in der Mitte der Fläche. Die blasse Fläche zeigt, wie groß er wird, der gestrichelte Umriss den nächsten Schritt. */
    const grow = (W, H, bag) => {
      const st = AG.Save.state.buildings.sattlerei, n0 = E.packGrown(r), all = 2 * PAD + span(MAX), out = [];
      for (let s = n0 + 1; s < 3; s++) { const [w, h] = E.packSizeAt(r.stage, s, st), l = out.length ? out[out.length - 1] : [W, H]; if (w > l[0] || h > l[1]) out.push([w, h]); }
      const ring = ([w, h], cls, t = '') => { const a = 2 * PAD + span(w), b = 2 * PAD + span(h); return `<i class="sp-ring ${cls}" style="left:${(all - a) / 2}px;top:${(all - b) / 2}px;width:${a}px;height:${b}px">${t}</i>`; };
      return `<div class="sp-grow">${bag}${out.length ? `<span class="rh-w">Nach dem nächsten Elitekampf: ${out[0].join(' × ')}</span>` : ''}</div>`;
    };
    /* Pfeile auf den Fugen: von jedem Stück zu denen daneben, die es auslöst (Farbe seiner Familie). Ist ein Stück gewählt, nur dessen Pfeile, dafür größer.
       Sie sitzen in der Mitte der gemeinsamen Kante und weichen Zeichen und Sternen aus.
       list = Lage der Stücke, no = Stücke, die in der Vorschau gerade verbraucht werden → { html, at: [[x, y, Radius]], pair: Paare mit Pfeil } */
    const arrows = (list, field, { sel = 0, no = [] } = {}) => {
      const w = E.wald(r, field, list), at = [], pair = new Set(), R = sel ? 10 : 8, obs = []; let html = '';
      // l/r: oberste Reihe (Zeichen), sl/sr: unterste Reihe (Sterne)
      const box = it => { const id = E.piece(it.k, r).id, sh = AG.shapeOf(id, it.r), e = ends(id, it.r), l = PAD + it.x * PITCH, t = PAD + it.y * PITCH, q = l + span(sh[0]); return { l: l + e.l * PITCH, t, r: q - e.r * PITCH, sl: l + e.bl * PITCH, sr: q - e.br * PITCH, b: t + span(sh[1]) }; };
      const L = new Map(list.map(it => [it.k, it]));
      list.forEach(it => { const g = E.piece(it.k, r), b = box(it), n = g.h ? 0 : AG.famsOf(g.id).length, s = g.h || AG.FINDS[g.id].glanz ? 1 : (g.s || 1) + (E.lifted(it.k, r) ? 1 : 0);
        if (g.h || n) obs.push([b.l + (g.h ? 11.5 : 9.5), b.t + (g.h ? 11.5 : 9.5), g.h ? R_BADGE : R_SIGN]);
        if (n > 1) obs.push([b.r - 9.5, b.t + 9.5, R_SIGN]);
        if (s > 1) for (let i = 0; i < s; i++) obs.push([(b.sl + b.sr) / 2 + (i - (s - 1) / 2) * 11, b.b - 10, 6]); });
      const todo = []; list.forEach(it => { const me = w.get(it.k); if (me && me.nb.length && !no.includes(it.k) && (E.piece(it.k, r).h || !E.waldMiss(it.k, r, field, list))) me.nb.forEach(o => { if (!no.includes(o) && L.has(o) && (!sel || sel === it.k || sel === o)) todo.push([it.k, o]); }); });
      todo.forEach(([a, o]) => {
        const F = fugen(L.get(a), L.get(o)); if (!F.length) return;   // nicht nebeneinander (Leitwolf): Das leuchtet nur auf
        const both = todo.some(q => q[0] === o && q[1] === a); if (both && pair.has(a + ',' + o)) return;   // lösen sich zwei gegenseitig aus, zeigt ein Doppelpfeil in beide Richtungen
        let best = null, dir = 0;
        F.forEach(f => { const mid = (f.from + f.to) / 2, far = (F[0].to - F[0].from - f.to + f.from) * 0.05;   // am liebsten auf der längsten Fuge
          for (let t = f.from + R - 2; t <= f.to - R + 2; t += 1) { const p = f.v ? [f.line, t] : [t, f.line], room = obs.reduce((m, q) => Math.min(m, Math.hypot(q[0] - p[0], q[1] - p[1]) - q[2] - R), 9), c = Math.min(room, 0.5) * 4 - Math.abs(t - mid) * 0.25 - far; if (!best || c > best.c) { best = { c, p }; dir = f.v ? (f.fwd ? 90 : 270) : (f.fwd ? 180 : 0); } } });
        if (!best) return;
        const p = best.p, col = k => { const f = AG.famsOf(w.get(k).as || E.piece(k, r).f || E.piece(k, r).id)[0]; return f ? AG.FAMS[f].col : '#c98a1b'; }, lines = d => `<path d="${d}"/><path d="${d}"/>`;
        obs.push([p[0], p[1], R]); at.push([p[0], p[1], R]); pair.add(a + ',' + o); pair.add(o + ',' + a);
        html += `<svg class="sp-arr${sel ? ' big' : ''}" viewBox="0 0 24 24" style="--c:${col(a)};--c2:${col(o)};left:${p[0] - R}px;top:${p[1] - R}px;width:${2 * R}px;height:${2 * R}px;transform:rotate(${dir}deg)">${both ? `<g>${lines(ARR2[0])}</g><g class="r">${lines(ARR2[1])}</g>` : lines(ARR)}</svg>`;
      });
      return { html, at, pair };
    };
    /* Die Seitentasche */
    const sideHtml = (fz, mz, turn) => {
      const list = E.sideList(r), one = !fz && !mz && ui.sel && !ui.sel.s ? ui.sel.p || r.gshop[ui.sel.o] || 0 : 0, goals = new Set(one > 0 ? partners(one) : []);
      let h = list.map((_, i) => sideCell(i)).join('');
      list.forEach((k, i) => { if (!k) return;
        const g = E.piece(k, r), mp = mz && (k === mz.a || k === mz.b), fp = fz && (k === fz.f || k === fz.k), up = mz && k === mz.a ? mz.to : null;
        const c = mp ? (k === mz.b ? 'fz used' : secret(mz.to) ? 'fz sil' : 'fz') : fp ? (k === fz.f ? 'fz used' : 'fz') : goals.has(k) ? 'goal' : E.packGoals(k, 0, r).some(z => z.kind === 'join') ? 'fuse' : '';
        h += sideTile(i, Object.assign({}, g, { rot: rotOf(k) }, up || {}, fp && k === fz.k ? { id: fz.to } : {}), `data-k="${k}"`, `${c} ${!fz && !mz && ui.sel && ui.sel.p === k ? 'sel' : ''} ${ui.want && !ui.drag && !c && ui.want.H.ks.includes(k) ? 'passt' : ''}`); });
      return sideBox(h + turn);
    };
    /* ---------- Infofeld (Bausteine: js/info.js) ---------- */
    const box = (inner, cls = '') => `<div class="sp-info if ${cls}">${inner}</div>`;
    const list = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} und ${a[a.length - 1]}`;
    const pname = (k, id) => IF.name(id || E.piece(k, r).id), picOf = k => AG.pdef(E.piece(k, r).id).icon;
    /* Rechnen, als läge der Rucksack so: Alle Regeln fragen r.pack.it */
    const withList = (it, fn) => { const was = r.pack.it; r.pack.it = it; try { return fn(); } finally { r.pack.it = was; } };
    // warum ein Stück ruht: sein Träger steht nicht auf dem Feld oder ist gar nicht (mehr) in der Gruppe
    const away = h => `<span class="no"><b>Fehlt:</b> ${AG.HEROES[h].name} ${r.army.some(a => a.id === h) ? 'auf dem Feld' : 'in der Gruppe'}</span>`;
    const ASIDE = '<span class="no">Wirkt nicht in der Seitentasche</span>';
    /* Die Fassung in Worten: kleines Bild des Fundstücks und seine Wirkung */
    const setLine = (f, st = 1, h) => { const x = { id: f, s: st }; return `${IF.mini(f)}${AG.szeneWert(x, h && { hs: r.army.filter(a => a.id === h) })}`; };
    /* Zeile unter dem Namen eines Fundstücks der Grotte: seine Art und womit es sich vereinen lässt (few: wenig Platz neben den Gesichtern) */
    const findLine = (id, few) => { const F = AG.FINDS[id]; return AG.famText(id) + (F.to && E.fuseOn() && !few ? ` · passt zu ${list(F.fits.map(x => AG.KINDS[x].name))}` : ''); };
    const lack = n => n === 1 ? 'Dir fehlt 1 Sternfunke.' : `Dir fehlen ${n} Sternfunken.`;
    /* Was fehlt für den Kauf von Platz i im Angebot? */
    const lacks = i => E.packBlock(i, r) === 'coins' ? lack(E.packPrice(r.gshop[i], r) - r.coins) : 'Kein Platz im Rucksack.';
    /* Rechts neben „Angebot“ steht, was mit der Auswahl hier geht: kaufen, zurückgeben – oder was dafür fehlt */
    const hint = () => {
      const s = ui.sel, k = s ? s.o != null ? r.gshop[s.o] : s.p : 0;
      if (s && (s.m || s.w)) return 'mit dem Knopf unten bestätigen';
      if (s && s.o != null && k > 0) return E.packBlock(s.o, r) ? `<i class="no">${lacks(s.o).slice(0, -1)}</i>` : E.isGift(k, r) ? 'gehört dir: in den Rucksack ziehen' : 'zum Kaufen in den Rucksack ziehen';
      if (k && own(k) && !s.s) return E.isGift(k, r) ? 'zum Zurücklegen hierher ziehen' : `${E.packFresh(k, r) ? 'voller Preis zurück bis zum Kampf' : 'zum Zurückgeben hierher ziehen'}: <b>+${E.packRefund(k, r)}</b>${coin()}`;
      return 'zum Kaufen in den Rucksack ziehen';
    };
    /* Die Sternfelder von Stück k an seinem Platz, mit dem, was dort liegt */
    const spots = k => IF.spots(k, r);
    /* Ein Stück ohne eigenes Sternfeld kann das eines Nachbarn erfüllen: → { id, n } des Nachbarn */
    const wakes = k => { if (!E.starsOn()) return null; const field = E.fieldArmy(r, true);
      for (const it of r.pack.it) { if (it.k === k || !E.piece(it.k, r).h || E.packRests(it.k, r, field)) continue; const sp = spots(it.k); if (sp.some(x => x.ok && x.o === k && !x.wish)) return { k: it.k, id: E.piece(it.k, r).id, n: sp.filter(x => x.ok).length }; }
      return null; };
    /* Infofeld für ein Stück. at: 'live' = es liegt im Rucksack (oder läge beim Loslassen dort), 'side' = in der Seitentasche, 'air' = Angebot oder am Finger */
    const placeOf = k => E.packHas(k, r) ? 'live' : E.sideAt(k, r) >= 0 ? 'side' : 'air';
    const pieceInfo = (k, at = placeOf(k)) => { const n = at === 'live' && E.need(k, r); return n ? nachtInfo(k, n) : wachInfo(k, at); };
    const wachInfo = (k, at) => !E.isFind(k, r) ? gearInfo(k, at) : AG.FINDS[E.piece(k, r).id].wald ? waldInfo(k, at) : findInfo(k, at);
    /* „Drehen“ sitzt im Flüsterwald rechts oben im Infofeld */
    const turnBtn = k => { if (!GR || ui.drag) return ''; return AG.turnsOf(E.piece(k, r).id) > 1 && E.sideAt(k, r) < 0 ? `<button class="if-turn" data-a="turn" aria-label="Drehen">${svg('turn')}</button>` : ''; };
    /* Infofeld eines schlafenden Stücks: die Nacht, darin das Stück und in goldenen Fassungen, was es weckt. Was davon schon da ist
       (im Rucksack, in der Tasche oder im Angebot), leuchtet. Antippen zeigt, was ein Stück macht. */
    const nachtInfo = (k, n) => {
      const id = E.piece(k, r).id, H = E.needHilft(k, n, r), eins = H.L.length > 1, das = `<b>${eins ? 'eins davon' : 'das hier'}</b>`, nm = h => AG.HEROES[h].name, da = h => r.army.some(a => a.id === h);
      const fass = (bild, name, cls = '', tipp = '') => `<div class="${cls}"><button class="f"${tipp ? ` data-a="was" ${tipp}` : ' tabindex="-1"'} aria-label="${name}">${bild}</button><span>${name}</span></div>`, im = icon => `<img src="${src(icon)}" alt="" draggable="false">`;
      const stueck = z => fass(im(AG.pdef(z.id).icon) + (z.h ? faceImg(z.h) : ''), IF.name(z.id, 14), z.da ? 'da' : '', `data-w="${z.id}"${z.h ? ` data-h="${z.h}"` : ''}`), held = h => fass(`<img class="hd" src="assets/heroes/${AG.picSkin(h)}_face.webp" alt="" draggable="false">`, nm(h), da(h) ? 'da' : '', `data-h="${h}"`);
      let u, so;
      if (n.art === 'held') { const hs = n.h ? [n.h] : r.army.slice(0, 3).map(a => a.id); u = n.h ? da(n.h) ? `Stell <b>${nm(n.h)}</b> auf das Feld:` : `Hol <b>${nm(n.h)}</b> in deine Gruppe:` : hs.length ? 'Stell <b>einen Helden</b> auf das Feld:' : 'Heuere zuerst <b>einen Helden</b> an.'; so = [...new Set(hs)].map(held); }
      else if (n.art === 'ecke') { const [W, Z] = E.packSize(), z = Math.min(13, Math.floor(50 / Math.max(W, Z))); u = 'Zieh es in <b>eine Ecke</b>:'; so = [`<div class="da"><div class="eck" style="grid-template-columns:repeat(${W},${z - 2}px);grid-auto-rows:${z - 2}px">${Array.from({ length: W * Z }, (_, i) => `<i${(i % W === 0 || i % W === W - 1) && (i < W || i >= W * (Z - 1)) ? ' class="e"' : ''}></i>`).join('')}</div></div>`]; }
      else if (n.art === 'leer') { u = 'Lass daneben <b>ein Feld</b> frei:'; so = [fass(im(AG.pdef(id).icon), pname(k)), '<div class="da"><div class="f leer"></div><span>Freies Feld</span></div>']; }
      else if (n.art === 'erst') { u = `Weck zuerst <b>${n.ks.length > 1 ? 'eins davon' : 'das hier'}</b> auf:`; so = n.ks.slice(0, 3).map(o => stueck({ id: E.piece(o, r).id, da: 1 }).replace('data-a="was"', `data-go="${o}"`)); }
      else if (!H.L.length) { u = 'Leg <b>Ausrüstung</b> daneben:'; so = [['it-sword', 'Waffe'], ['it-armor', 'Rüstung'], ['it-helmet', 'Helm']].map(z => fass(im(z[0]), z[1])); }
      else { const wer = (n.fuer || []).map(nm);
        u = n.stern ? 'Leg <b>einen goldenen Stern</b> daneben:' : n.was && H.wo !== 'sack' ? `Leg <b>${n.was}</b> daneben:` : n.nah ? `${n.nicht ? 'Es wirkt je Held nur einmal.<br>' : ''}Leg ${das} ${n.links ? 'links ' : ''}daneben:` : wer.length ? `Leg ${das} zu ${wer.length > 2 ? 'denselben Helden' : wer.join(' und ')}:` : `${das.replace('>e', '>E').replace('>d', '>D')} weckt es auf:`; so = H.L.map(stueck); }
      const dreh = turnBtn(k);
      return `<div class="sp-info if nacht${dreh ? ' dr' : ''}"><i class="hi"></i><i class="ra"></i><button class="wer" data-a="was" data-w="${id}" data-k0="${k}" aria-label="Was macht ${esc(pname(k))}?">${im(AG.pdef(id).icon)}<u>i</u></button><span class="zz g"><i>z</i><i>z</i><i>Z</i></span>${dreh}
        <div class="ntx"><div class="t">${pname(k)}<i> ${schlaeft(id)}</i></div><div class="u">${u}</div><div class="so">${so.join('')}</div></div></div>`;
    };
    const schlaeft = id => /(stiefel|schuhe|sohlen|flügel)$/i.test(IF.clean(AG.pdef(id).name)) ? 'schlafen' : 'schläft';
    /* Nichts gewählt, aber manches schläft: ein Streifen Nacht mit den Schläfern */
    const nachtRow = ks => { const viele = ks.length > 1, z = viele && (ks.length > 8 ? ks.length : IF.N[ks.length].replace(/^./, c => c.toUpperCase()));
      return `<div class="if-nacht" data-go="${ks[0]}" role="button"><i>${ks.slice(0, 3).map(k => `<img src="${src(picOf(k))}" alt="" draggable="false">`).join('')}</i><span><b>${viele ? `${z} Stücke schlafen` : `${pname(ks[0])} ${schlaeft(E.piece(ks[0], r).id)}`}</b><small>Antippen zeigt, was ${viele ? 'sie weckt' : 'fehlt'}</small></span></div>`; };
    /* Worauf man Fundstück k ziehen kann, in Worten: { a: fett, b: wohin, o: das andere Stück, s: Sterne danach (nur bei zwei gleichen) } oder null */
    const goalText = k => {
      const zs = E.packGoals(k, 0, r), z = ['join', 'mix', 'fuse'].map(x => zs.find(g => g.kind === x)).find(Boolean); if (!z) return null;
      return z.kind === 'join' ? { o: z.o, s: z.to.s, a: own(k) ? 'Verschmelzen' : `Wird ${AG.starStr(z.to.s)}`, b: 'auf das gleiche ziehen' } : { o: z.o, a: z.kind === 'mix' ? 'Rezept' : 'Vereinen', b: `auf ${pname(z.o)} ziehen` };
    };
    /* Infofeld eines Waldstücks: Kopf und sein Satz „Wann → Was“. Unter dem Namen steht, was ihm fehlt, was mit ihm geht – oder seine Familie. */
    const waldInfo = (k, at) => {
      const g = E.piece(k, r), live = at === 'live', field = E.fieldArmy(r, true), miss = live ? E.waldMiss(k, r, field) : '', F = AG.FINDS[g.id];
      const st = live ? E.findState(k, r, field) : { id: g.id, s: g.s || 1, gr: g.gr || 0 }, w = live && !miss ? E.wald(r, field).get(k) : null, go = live && (ui.drag || miss) ? null : goalText(k), up2 = at === 'air' && go && go.s;
      const art = AG.famText(g.id), up = st.v && !F.glanz ? ` <b class="up">+${IF.pct(AG.REL * st.v)}</b>` : '';
      const line = go ? `<span class="go"><b>${go.a}:</b> ${go.b}</span>` : at === 'side' ? ASIDE : miss ? `<span class="no"><b>Fehlt:</b> ${miss}</span>`
        : w && w.hf ? `${art} · stärkt ${w.hf.length > 1 ? `${IF.N[w.hf.length] || w.hf.length} Stücke` : 'ein Stück'}` : w && F.glanz ? `${art} · für alle Helden` : art + up;
      return box(IF.head({ id: g.id, s: g.s || 1, up: live && E.lifted(k, r), who: w && !w.hf && !F.glanz ? w.hs.map(a => a.id) : [], line, end: turnBtn(k) }) + IF.story(up2 ? Object.assign({}, st, { s: up2, von: st.s }) : st, at === 'side' ? 'aus' : miss ? 'no' : live ? 'on' : 'of', { k }), at === 'side' ? 'aus' : '');
    };
    /* Welche Stücke suchen als Nachbarn einen Talisman, eine Rüstung, …? */
    const SOUGHT = { trinket: 'Waffe mit Sternmarke', armor: 'Helm oder Schild mit Sternmarke', weapon: 'Buch oder Leuchte mit Sternmarke', boots: 'Rüstung mit Sternmarke' };
    const gearInfo = (k, at) => {
      const g = E.piece(k, r), here = !!E.wearer(g.h, E.fieldArmy(r, true)), off = at === 'side' || (at === 'live' && !here), n = E.starsOn() ? AG.STAR.count(g.id) : 0;
      const line = at === 'side' ? ASIDE : !here ? away(g.h) : IF.perk(g.id) || (g.f ? setLine(g.f, g.fs || 1, g.h) : IF.kind(g.id));
      const top = IF.head({ id: g.id, p: g.p, who: [g.h], line, end: turnBtn(k) });
      if (n) return box(top + IF.stats(g.id, g.p) + IF.stars(g.id, at === 'live' ? spots(k) : [], at !== 'live' ? 'of' : off ? 'off' : ''), off ? 'aus' : '');
      // ohne eigenes Sternfeld: Es kann das eines Nachbarn wecken – sonst haben die Werte den ganzen Platz
      const seek = E.starsOn() && SOUGHT[AG.STAR.SOUGHT(g.id)], w = seek && at === 'live' && !off ? wakes(k) : null;
      return box(top + (w ? IF.stats(g.id, g.p) + IF.row({ state: 'on', slots: [{ s: 'ok', icon: AG.pdef(w.id).icon }], a: IF.starLine(w.id, w.n), b: ['Aktiv', `an ${IF.name(w.id)}`] })
        : seek ? IF.stats(g.id, g.p) + IF.row({ state: 'of', slots: [{ s: 'of', g: starSvg }], a: 'Weckt Sternfelder daneben', b: ['Braucht', seek] }) : IF.stats(g.id, g.p, 'big')), off ? 'aus' : '');
    };
    /* Kristallgrotte: Für wen gilt das Fundstück, und was fehlt noch? → { state, a, b } wie bei IF.row */
    const NEED = { lift: ['ein Fundstück', 'f_wetzstein'], fork: ['ein Kristall', 'f_bergkristall'], prism: ['ein Kristall', 'f_bergkristall'], wish: ['ein Stück mit Sternmarke', 'heldenklinge'] };
    const findRow = (k, at, st, who, ups) => {
      const g = E.piece(k, r), F = AG.FINDS[g.id], row = x => x, need = Object.keys(NEED).find(x => F.fx[x]), only = E.helps(k, r), fam = AG.famsOf(g.id)[0], icon = id => AG.pdef(id).icon;
      if (at !== 'live') {
        const z = goalRow(k); if (z) return z;
        return row({ state: 'of', slots: [{ s: 'of', icon: only ? icon(NEED[need][1]) : AG.STAR.SEEK_ICON.weapon }], a: only ? 'Hilft dem Stück daneben' : 'Stärkt den Helden daneben', b: ['Braucht', only ? NEED[need][0] : 'Ausrüstung direkt daneben'] });
      }
      const field = E.fieldArmy(r, true), touch = E.packTouch(k, r), gear = touch.filter(o => E.piece(o, r).h), z = ui.drag ? '' : goalRow(k);
      if (z) return z;
      // liegt daneben das andere Teil eines bekannten Rezepts, nur mit anderen Sternen?
      const odd = E.mixOn() ? touch.find(o => { const id = AG.mixOf(g.id, E.piece(o, r).id); return id && E.mixKnown(id); }) : 0;
      if (odd) return row({ state: 'no', slots: [{ s: 'no', icon: picOf(odd) }], a: `Ergibt zusammen ${pname(0, AG.mixOf(g.id, E.piece(odd, r).id))}`, b: ['Fehlt', 'gleich viele Sterne'] });
      if (only) {
        if (ups.length) return row({ state: 'on', slots: [{ s: 'ok', icon: picOf(ups[0]) }], a: `Aktiv für ${ups.length > 1 ? `${IF.N[ups.length]} Stücke` : pname(ups[0])}` });
        if (F.fx.lift && touch.some(o => { const x = E.piece(o, r); return AG.FINDS[x.id] && !AG.FINDS[x.id].glanz; })) return row({ state: 'no', slots: [{ s: 'no', icon: picOf(touch.find(o => AG.FINDS[E.piece(o, r).id])) }], a: 'Mehr als ★★★ geht nicht', b: ['Fehlt', 'ein Fundstück mit weniger Sternen'] });
        return row({ state: 'no', slots: [{ s: 'no', icon: icon(NEED[need][1]) }], a: 'Hilft noch keinem Stück', b: ['Fehlt', `${NEED[need][0]} daneben`] });
      }
      const tune = E.tuneFor(k, r);
      if (!who.length && tune.length) return row({ state: 'on', cls: 'part', slots: [{ s: 'ok', icon: picOf(tune[0]) }], a: 'Aktiv für Kristalle daneben', b: ['Fehlt', 'Ausrüstung daneben'] });
      if (!who.length) {
        const same = E.findFor(k, r, field).length, h = gear.length && E.piece(gear[0], r).h;
        return row(same ? { state: 'no', slots: [{ s: 'no', icon: F.icon }], a: 'Wirkt je Held nur einmal', b: ['Fehlt', 'Ausrüstung eines anderen Helden'] }
          : gear.length ? { state: 'no', slots: [{ s: 'no', icon: picOf(gear[0]) }], a: 'Stärkt noch niemanden', b: ['Fehlt', `${AG.HEROES[h].name} ${r.army.some(a => a.id === h) ? 'auf dem Feld' : 'in der Gruppe'}`] }
          : { state: 'no', slots: [{ s: 'no', icon: AG.STAR.SEEK_ICON.weapon }], a: 'Stärkt noch niemanden', b: ['Fehlt', 'Ausrüstung direkt daneben'] });
      }
      if ((F.fx.harp || F.fx.orb || F.fx.tone) && !who.some(a => E.packBoosts(a, field, r).some(x => AG.FINDS[x.id].kri))) return row({ state: 'no', slots: [{ s: 'no', icon: AG.FINDS.f_bergkristall.icon }], a: 'Bewirkt noch nichts', b: ['Fehlt', `ein Kristall für ${who.length > 1 ? 'dieselben Helden' : AG.HEROES[who[0].id].name}`] });
      if (F.fx.kecho && !F.mix && !st.ek.length) return row({ state: 'no', slots: [{ s: 'no', g: starSvg }], a: 'Bewirkt noch nichts', b: ['Fehlt', 'ein goldener Stern daneben'] });
      const KIN = AG.famsOf(g.id).length > 1 ? ['einen Verwandten', 'Verwandte', 'Verwandten'] : IF.KIN[fam] || [], names = who.map(a => AG.HEROES[a.id].name), mine = gear.filter(o => who.some(a => a.id === E.piece(o, r).h)), base = F.kri ? AG.krSec(g.id, 0, AG.findStars(st)) : 0;
      return row({ state: 'on', slots: [{ s: 'ok', icon: picOf(mine[0]) }], a: `Aktiv für ${names.length > 3 ? `${IF.N[names.length]} Helden` : list(names)}`,
        b: F.kri ? st.e < base ? `${base - st.e} ${base - st.e > 1 ? 'Sekunden' : 'Sekunde'} schneller durch Nachbarn` : 'schneller neben goldenen Sternen'
          : F.fam && st.v ? `${F.kin ? `+${IF.pct(F.kin * st.v)} Leben` : `+${IF.pct(AG.REL * st.v)}`} durch ${st.v > 1 ? `${IF.N[st.v]} ${KIN[1]}` : KIN[0]} daneben`
          : fam ? `noch stärker neben anderen ${KIN[2]}` : `durch ${mine.length > 1 ? `${IF.N[mine.length]} Stücke` : pname(mine[0])} daneben` });
    };
    /* Zeile zu dem, worauf man Fundstück k ziehen kann ('' = nichts) */
    const goalRow = k => { const z = goalText(k); return z ? { state: 'gold', a: z.a, b: z.b } : ''; };
    const findInfo = (k, at) => {
      const g = E.piece(k, r), F = AG.FINDS[g.id], live = at === 'live', field = E.fieldArmy(r, true), lift = E.helps(k, r);
      // Jede Sorte zählt je Held einmal, die stärkste: Genannt wird nur, für wen dieses Stück wirklich zählt
      const who = live && !lift ? E.findFor(k, r, field).filter(a => E.packBoosts(a, field, r).some(x => x.k === k)) : [], ups = live && lift ? E.helpFor(k, r, field) : [];
      const st = live ? E.findState(k, r, field) : { id: g.id, s: g.s || 1, gr: g.gr || null, v: 0 }, up = at === 'air' ? E.twinStars(g.id, g.s || 1, r) : 0; if (!who.length) st.n = 0;
      const z = at === 'side' ? { state: 'aus' } : findRow(k, at, st, who, ups), base = F.kri ? AG.krSec(g.id, 0, AG.findStars(st)) : 0;
      const line = at === 'side' ? ASIDE : z.state === 'gold' ? `<span class="go"><b>${z.a}:</b> ${z.b}</span>` : z.state === 'no' ? `<span class="no"><b>Fehlt:</b> ${z.b[1]}</span>` : z.state === 'of' ? `Braucht ${z.b[1]}`
        : F.kri && st.e < base ? `${AG.famText(g.id)} · <b class="up">${base - st.e} ${base - st.e > 1 ? 'Sekunden' : 'Sekunde'} schneller</b>` : findLine(g.id, who.length > 1);
      return box(IF.head({ id: g.id, s: g.s || 1, up: live && E.lifted(k, r), who: who.map(a => a.id), line }) + IF.story(up ? Object.assign({}, st, { s: up, von: st.s }) : st, { of: 'of', gold: live && (who.length || ups.length) ? 'on' : 'of' }[z.state] || z.state, { k }), at === 'side' ? 'aus' : '');
    };
    /* Infofeld für die Fassung eines vereinten Stücks (Marke angetippt): das Fundstück, das darin steckt */
    const setInfo = k => {
      const g = E.piece(k, r), on = !!E.wearer(g.h, E.fieldArmy(r, true)), st = { id: g.f, s: g.fs || 1 };
      return box(IF.head({ id: g.f, s: st.s, who: on ? [g.h] : [], line: on ? `Steckt in ${pname(k)}` : away(g.h) }) + IF.story(on ? E.packSets(g.h, r, E.fieldArmy(r, true)).find(x => x.k === k) || st : st, on ? 'on' : 'no', { hs: r.army.filter(a => a.id === g.h) }));
    };
    /* Vorschau im Flüsterwald: Der Knopf steht rechts oben neben dem Namen, im Zug steht dort „Loslassen“ */
    const cost = k => { const n = r.gshop.includes(k) ? E.packPrice(k, r) : 0; return n ? ` <i class="pr">${n}${coin()}</i>` : ''; };   // liegt es noch im Angebot, steht der Preis auf dem Knopf
    const goEnd = (act, text) => act ? `<button class="if-do" data-a="${act}">${text}</button>` : `<span class="if-do drop">${text}</span>`;
    const go = (left, act, text) => `<div class="if-go">${left}${act ? `<button data-a="${act}">${text}</button>` : `<span class="drop">${text}</span>`}</div>`;
    /* Infofeld beim Verschmelzen: was entsteht, für wen – und der Knopf dazu (im Zug genügt Loslassen). Ein neues Rezept verrät seine Wirkung,
       aber noch nicht seinen Namen. */
    /* Was der Platz davon hat: frei werdende Felder oder Taschenplätze – oder dass das neue Stück in die Seitentasche muss */
    const mergeLine = z => {
      if (z.eng) return '<span class="no"><b>Fehlt:</b> Platz für das neue Stück</span>';
      const at = z.to.mix ? E.mixSpot(z.a, z.b, z.to.id, r) : null, felder = n => `${n} ${n > 1 ? 'Felder' : 'Feld'}`, into = E.packHas(z.a, r) || at && at.x != null;
      if (at && at.side != null && E.packHas(z.a, r)) return 'In die Tasche';
      const n = (E.packHas(z.a, r) ? cells(z.a) : 0) + (E.packHas(z.b, r) ? cells(z.b) : 0) - (into ? AG.sizeOf(z.to.id) : 0);
      return n > 0 ? `+${felder(n)} frei` : n < 0 ? `+${felder(-n)} nötig` : E.sideAt(z.b, r) >= 0 ? '+1 Platz frei' : 'Kein Feld nötig';
    };
    const mergeInfo = z => {
      const id = z.to.id, who = E.findFor(z.a, r, E.fieldArmy(r, true), id), up = z.to.s < AG.FIND.MAX && E.lifted(z.a, r), now = ui.drag && !z.ask, q = secret(z.to), von = z.to.mix ? 0 : z.to.s - 1 + (E.lifted(z.a, r) ? 1 : 0);
      return box(IF.head({ id, q, name: q ? 'Neues Rezept' : '', line: IF.sterne(z.to.s > 1 || up ? z.to.s : 0, up) + mergeLine(z), end: z.eng ? '' : goEnd(now ? '' : 'merge', now ? 'Loslassen' : 'Verschmelzen' + cost(z.b)) }) + IF.story({ id, s: z.to.s + (up ? 1 : 0), gr: z.to.gr || 0, von }, 'of', { hs: who }));
    };
    const cells = k => AG.sizeOf(E.piece(k, r).id);
    /* Die Fassung als Zeile: was das eingesetzte Fundstück weiter bewirkt */
    const setRow = (id, s, h) => { const o = { hs: r.army.filter(a => a.id === h) }; return IF.row({ state: 'of', slots: [{ s: 'of', icon: AG.FINDS[id].icon }], a: AG.szeneWert({ id, s }, o), b: AG.szene({ id, s }, o).l.c }); };
    /* Infofeld beim Vereinen: was entsteht, für wen, mit welchen Werten – und der Knopf dazu */
    const fuseInfo = z => {
      const g = E.piece(z.k, r), f = E.piece(z.f, r), n = E.starsOn() ? AG.STAR.count(z.to) : 0, me = E.packHas(z.k, r);
      // das neue Stück hat ein Sternfeld: zeigen, ob es an seinem Platz schon erfüllt wäre (das Fundstück ist dann fort)
      const sp = n && me ? withList(r.pack.it.filter(it => it.k !== z.f), () => { const was = g.id; g.id = z.to; try { return spots(z.k); } finally { g.id = was; } }) : [];
      if (GR) return box(IF.head({ id: z.to, p: g.p, line: E.packHas(z.f, r) ? `${(c => c > 1 ? `+${c} Felder` : '+1 Feld')(cells(z.f))} frei` : E.sideAt(z.f, r) >= 0 ? '+1 Platz frei' : 'Kein Feld nötig', end: goEnd('fuse', 'Vereinen' + cost(z.f)) }) + (n ? IF.stats(z.to, g.p) + IF.stars(z.to, sp, me ? '' : 'of') : IF.stats(z.to, g.p) + setRow(f.id, f.s || 1, g.h)));
      return box(IF.head({ id: z.to, p: g.p, who: [g.h], line: n ? setLine(f.id, f.s || 1, g.h) : IF.kind(z.to) })
        + (n ? IF.stars(z.to, sp, me ? '' : 'of') : setRow(f.id, f.s || 1, g.h)) + go(IF.stats(z.to, g.p, 'klein'), 'fuse', 'Vereinen' + cost(z.f)));
    };
    /* Warten alle Sternfelder noch? (mindestens eins liegt im Rucksack, keins ist erfüllt – ruhende Stücke zählen nicht) */
    const starIdle = () => { if (!E.starsOn()) return null; const st = starsNow(E.packGrid(r), E.fieldArmy(r, true)).filter(sp => !sp.rest); return st.length > 0 && !st.some(sp => sp.ok) ? st[0] : null; };
    const ruhInfo = (up, row) => box(`<div class="rh-z"><b>${up}</b><small>Kampfkraft<br>durch den Rucksack</small></div>${row}`, 'rh');
    /* Nichts gewählt: der Merksatz, darunter was der Rucksack zusammen bringt und was gerade ansteht */
    const idleInfo = (rule, area, row) => box(`<div class="if-say">${rule}</div>${area}${row}`, area ? '' : 'idle');
    const sum = field => {
      if (!r.pack.it.length || !field.length) return '';
      const pow = pack => field.reduce((n, a) => n + AG.heroPower(a.id, null, pack ? E.packItems(a, field, r) : [], a.st), 0), up = Math.round((pow(1) / pow(0) - 1) * 100);
      const st = E.starsOn() ? starsNow(E.packGrid(r), field) : [], fs = r.pack.it.filter(it => E.isFind(it.k, r)).length, on = r.pack.it.filter(it => E.isFind(it.k, r) && !E.packRests(it.k, r, field)).length;
      const L = [[`${up < 0 ? '−' : '+'}${Math.abs(up)}\u00a0%`, 'Kampfkraft'], ...(fs ? [[`${on}/${fs}`, 'Fundstücke']] : []), ...(st.length ? [[`${st.filter(sp => sp.ok && !sp.rest).length}/${st.length}`, 'Sternfelder']] : [])];
      return IF.cols(L, L.map(x => x[0]).join('').length > 13 ? 'sum eng' : 'sum');
    };
    const packInfo = () => {
      const s = ui.sel, fz = fuseSel(), mz = mergeSel(), row = IF.row;
      if (fz) return fuseInfo(fz);
      if (mz) return mergeInfo(mz);
      if (s && s.p && s.s && E.packHas(s.p, r) && E.piece(s.p, r).f) return setInfo(s.p);
      if (s && s.p && own(s.p)) return pieceInfo(s.p);
      if (s && s.q && E.sideOn()) { const n = E.sideList(r).filter(k => !k).length; return idleInfo('Seitentasche', IF.say(n ? `${n} ${n > 1 ? 'Plätze' : 'Platz'} frei` : 'Voll', 'für Stücke jeder Größe'), row({ state: 'of', slots: [{ s: 'of', g: svg('bag') }], a: 'Zum Aufheben', b: 'Was hier liegt, wirkt nicht im Kampf' })); }
      if (s && s.o != null && r.gshop[s.o] > 0) return pieceInfo(r.gshop[s.o]);
      const field = E.fieldArmy(r, true), lazy = r.pack.it.filter(it => E.packRests(it.k, r, field)).map(it => it.k);
      const zwei = twin(), f1 = E.packOwn(r).find(k => E.packGoals(k, 0, r).some(z => z.kind === 'fuse')), wait = starIdle();
      const nothing = !r.gshop.some(k => k > 0) && !E.packPool(r).length, fi = learning() ? firstBuy() : -1, fg = fi >= 0 && E.piece(r.gshop[fi], r);
      const of = (g, a, b) => row({ state: 'of', slots: [{ s: 'of', g: svg(g) }], a, b });
      const l2 = fg && fg.h ? row({ state: 'of', slots: [{ s: 'of', icon: AG.pdef(fg.id).icon }], a: `${pname(0, fg.id)} für ${AG.HEROES[fg.h].name}`, b: L.stats(AG.ITEMS[fg.id]).map(x => `${L.fmt(x, AG.itemStats({ id: fg.id, plus: fg.p || 0 })[x])} ${AG.STATS[x].name}`).join(', ') })
        : ui.grew ? row({ state: 'gold', slots: [{ s: 'add', g: svg('bag') }], a: 'Dein Rucksack ist gewachsen', b: `${(n => n > 1 ? `${n} neue Felder` : 'Ein neues Feld')(E.packCells(r).all - ui.grew[0] * ui.grew[1])}` })
        : zwei ? row({ state: 'gold', slots: [{ s: 'add', icon: picOf(zwei) }], a: 'Verschmelzen möglich', b: `${pname(zwei)}: Zieh beide aufeinander`, go: zwei })
        : lazy.length ? nachtRow(lazy)
        : wait ? row({ state: 'no', slots: [{ s: 'no', icon: picOf(wait.k) }], a: 'Ein Sternfeld wartet', b: 'Antippen zeigt, was fehlt', go: wait.k })
        : f1 ? row({ state: 'gold', slots: [{ s: 'add', icon: picOf(f1) }], a: 'Vereinen möglich', b: `Zieh ${pname(f1)} auf ${pname(E.packGoals(f1, 0, r).find(z => z.kind === 'fuse').o)}`, go: f1 })
        : r.gfrozen ? of('ice', 'Angebot eingefroren', 'Es bleibt bis nach dem Kampf')
        : !r.army.length ? of('helm', 'Noch kein Held dabei', 'Jeder bringt seine Ausrüstung mit')
        : E.findsOn() && !r.pack.it.some(it => E.isFind(it.k, r)) ? row({ state: 'of', slots: [{ s: 'of', icon: AG.FINDS.f_wetzstein.icon }], a: 'Fundstücke stärken Helden', b: 'deren Ausrüstung sie berühren' })
        : nothing ? of('bag', 'Alles gepackt', 'Mehr Ausrüstung legst du im Dorf an')
        : of('info', 'Umräumen kostet nichts', 'Antippen zeigt die Werte');
      if (GR && r.pack.it.length && field.length) return ruhInfo((/<b>([^<]*)<\/b>/.exec(sum(field)) || [])[1] || '+0 %', l2);
      return idleInfo('Nur was im Rucksack liegt, wirkt im Kampf.', sum(field), l2);
    };
    const pageP = () => {
      // was hier zum ersten Mal ausliegt, trägt die Marke „Neu“ und steht ab jetzt im Sammelalbum
      if (r.gshop.filter(k => k > 0 && E.isFind(k, r)).map(k => E.findSeen(k, r)).some(Boolean)) AG.Save.write();
      const c = E.packCells(r);
      return `<div class="sp-page">
        <div class="sp-sec" data-z="offers">${head('Angebot', GR && !ui.sel ? '' : hint(), 'ht')}
          <div class="sp-offers ${r.gfrozen ? 'frozen' : ''}">${r.gshop.map(offerCard).join('')}<div class="sp-back">${svg('out')}<span>Zurückgeben</span><b></b></div>${GR && E.sideOn() ? sideHtml(fuseSel(), mergeSel(), '') : ''}</div></div>
        <div class="sp-sec">${GR ? '' : head('Rucksack', '')}
          <div class="sp-table">${bagHtml()}</div></div>
        ${packInfo()}</div>`;
    };

    /* ---------- Knöpfe ---------- */
    const btns = () => {
      const p = ui.tab === 'p', canRoll = p ? E.packCanRoll(r) : r.coins >= 1, ice = p ? r.gfrozen : r.frozen;
      return `<div class="rc-btns">
        <button class="btn ghost rc-roll" data-a="roll" ${AG.UI.no(canRoll ? '' : r.coins < 1 ? lack(1) : 'Mehr gibt es hier gerade nicht zu finden.')}>Neu <small>${coin()}1</small></button>
        <button class="btn ghost rc-lock ${ice ? 'on' : ''}" data-a="lock" aria-label="${ice ? 'Auftauen' : 'Einfrieren'}" aria-pressed="${!!ice}">${AG.icon('i-lock')}</button>
        <button class="btn primary big" data-a="done" ${AG.UI.no(r.army.length ? '' : 'Heuere zuerst mindestens einen Helden an.')}>${onClose ? 'Aufstellen ›' : E.giftWaits(r) ? 'Zur Wahl ›' : 'Zur Karte ›'}</button></div>`;
    };
    /* Rucksack und Seitentasche müssen nebeneinander auf die Fläche passen: Sie ist so breit wie das Fenster ohne Rand, ihre Höhe steht im CSS (--th) */
    const fitCell = () => { if (!el || !r.pack) return; const cs = getComputedStyle(el), px = v => parseFloat(v) || 0;
      if (GR) { const n = Math.max(...E.packSize()); return setCell(Math.min(76, Math.floor((313 - 2 * PAD - (n - 1) * G) / n))); }   // für jede Größe gleich: Nichts verschiebt sich, wenn er wächst
      setCell(cellFor(...E.packSize(), el.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight), px(cs.getPropertyValue('--th')) || 234, E.sideOn())); };
    const draw = () => { E.tidyField(r); if (!pack()) ui.tab = 'h'; fitCell(); ui.want = ui.tab === 'p' ? gesucht() : null; r.pack && r.pack.it.forEach(it => { ui.rot[it.k] = it.r; }); return top() + (ui.tab === 'p' ? pageP() : pageH()) + btns(); };

    let el = null;
    const s = AG.UI.sheet('', { center: true, cls: `narrow station recruit shop${GR ? ' gross' : ''}${GR && !E.sideOn() ? ' ohne' : ''}` });
    el = s.el; el.parentNode.classList.add('shop-wrap'); el.innerHTML = draw(); setTimeout(() => ruhe());   // erst jetzt zeichnen: Die Größe der Felder richtet sich nach dem Fenster (fitCell)
    const q = x => el.querySelector(x), qa = x => [...el.querySelectorAll(x)];
    /* Infofeld im Flüsterwald: Name und Zeile darunter passen sich dem Platz neben Gesichtern und Knopf an */
    const fitInfo = () => { const n = q('.sp-info.if'); if (GR && n && n.querySelector('.if-h')) IF.fit(n); if (n && n.matches('.nacht')) fitNacht(n); const z = q('.if-nacht b'); if (z) eng(z, 15, 12); };
    /* Schrift so weit verkleinern, bis die Zeile passt */
    const eng = (n, von, bis) => { n.style.fontSize = ''; for (let f = von; n.scrollWidth > n.clientWidth && f > bis;) n.style.fontSize = `${f = Math.max(bis, f - 0.4)}px`; return n.scrollWidth <= n.clientWidth; };
    const fitNacht = n => { const t = n.querySelector('.t'); if (!eng(t, GR ? 17 : 18, 13.4)) { t.querySelector('i').remove(); eng(t, 17, 12.5); }   // langer Name: Dass es schläft, zeigt schon das Bild
      eng(n.querySelector('.u'), 14, 12); n.querySelectorAll('.so span').forEach(s => eng(s, 12, 10)); };
    const setInfoHtml = h => { const n = q('.sp-info'); if (n) { n.outerHTML = h; fitInfo(); } };
    fitInfo();
    let closed = false;
    const close = () => {
      if (closed) return;
      if (!r.army.length) return AG.UI.toast('Heuere zuerst mindestens einen Helden an.', '', 'i-heroes');
      closed = true; this.lastTab = ui.tab;
      delete r.recruit; AG.Save.write(); AG.UI.untip && AG.UI.untip(); s.close();
      this._shop = null;
      if (onClose) onClose(); else this.refresh();
    };
    const ruhe = () => { if (!GR) return; el.classList.add('ruhig'); const m = ui.tab === 'p' && ui.sel ? ui.mit : null; el.classList.toggle('wahl', !!m); el.classList.toggle('leer', !ui.sel);
      if (m) el.querySelectorAll('.sp-bag .sp-it').forEach(n => { const k = +n.dataset.k; n.classList.toggle('mit', m.has(k)); }); };
    const redraw = () => {
      if (closed) return;
      const was = ui.act, schlief = ui.schlaf; ui.act = null;
      if (ui.sel || ui.moved) ui.grew = null;
      el.innerHTML = draw(); ruhe(); fitInfo(); if (ui.tab === 'p') ui.glow = 0;
      if (was && ui.act) lit([...ui.act].filter(x => !was.has(x)));
      if (ui.tab === 'p') { if (schlief) erwacht([...schlief].filter(k => !ui.schlaf.has(k) && E.packHas(k, r))); staub(); }
      // Sternfunken oben im Kampf gleich mitzählen
      const bc = AG.Battle && AG.Battle.active() && AG.Battle.q('coins'); if (bc) bc.textContent = r.coins;
      lesson();
    };
    /* Was seit eben gilt, leuchtet kurz auf: die Sternmarke im Rucksack und die Zeile im Infofeld */
    const lit = neu => {
      if (!neu.length) return;
      neu.forEach(x => { const n = q(`.sp-marks [data-s="${x}"]`); if (n) n.classList.add('lit'); });
      const row = q('.sp-info .if-r.on'); if (row) row.classList.add('pop');
    };
    /* Aufgewacht: Hinter dem Stück drehen sich kurz goldene Strahlen */
    const erwacht = ks => ks.forEach(k => { const n = q(`.sp-bag .sp-it[data-k="${k}"]`); if (!n) return; const w = Math.max(n.offsetWidth, n.offsetHeight) + 80, s = document.createElement('i');
      s.className = 'sp-strahl'; s.style.cssText = `width:${w}px;height:${w}px;left:${n.offsetLeft + n.offsetWidth / 2 - w / 2}px;top:${n.offsetTop + n.offsetHeight / 2 - w / 2}px`; n.classList.add('erwacht'); n.parentNode.appendChild(s); setTimeout(() => { s.remove(); n.classList.remove('erwacht'); }, 1700); });
    /* Sternenstaub führt von jedem Stück, das weckt (im Angebot oder in der Tasche), zum Schläfer */
    const staub = () => { const z = ui.want; if (!z || ui.drag || !['angebot', 'tasche'].includes(z.H.wo)) return;
      const ziel = q(`.sp-bag .sp-it[data-k="${z.k}"]`), R = el.getBoundingClientRect(), f = el.offsetWidth / R.width; if (!ziel) return;
      const ort = n => { const b = n.getBoundingClientRect(); return { x: (b.left + b.width / 2 - R.left) * f - el.clientLeft, o: (b.top - R.top) * f - el.clientTop, u: (b.bottom - R.top) * f - el.clientTop }; };
      const Z = ort(ziel); let h = '';
      // Über Schrift und andere Stücke läuft kein Staub
      const frei = [...el.querySelectorAll('.sp-h b, .sp-h span, .sp-ring span, .sp-it, .sp-side .sp-cell, .sp-card')].filter(n => n !== ziel).map(n => n.getBoundingClientRect()).filter(b => b.width).map(b => [(b.left - R.left) * f - el.clientLeft - 4, (b.top - R.top) * f - el.clientTop - 4, (b.right - R.left) * f - el.clientLeft + 4, (b.bottom - R.top) * f - el.clientTop + 4]), dort = (x, y) => frei.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3]);
      z.H.ks.forEach(k => { const n = z.H.wo === 'angebot' ? q(`.sp-card[data-o="${r.gshop.indexOf(k)}"]`) : q(`.sp-side .sp-it[data-k="${k}"]`); if (!n) return; const A = ort(n), P = [[A.x, A.u + 12], [A.x, A.u + 46], [Z.x, Z.o - 46], [Z.x, Z.o - 2]];
        const B = t => [0, 1].map(i => (1 - t) ** 3 * P[0][i] + 3 * (1 - t) ** 2 * t * P[1][i] + 3 * (1 - t) * t * t * P[2][i] + t ** 3 * P[3][i]), W = [[0, 0]]; let l = 0, v = B(0);
        for (let i = 1; i <= 200; i++) { const w = B(i / 200); l += Math.hypot(w[0] - v[0], w[1] - v[1]); W.push([l, i / 200]); v = w; }
        const m = Math.max(3, Math.round(l / 33) * 3); for (let i = 0; i <= m; i++) { const [x, y] = B(W.find(w => w[0] >= i / m * l - 1e-6)[1]).map(c => +c.toFixed(1)), q = 4.6; if (dort(x, y)) continue;
          h += `<g transform="translate(${x} ${y})"><g style="animation-delay:${(i * 0.09).toFixed(2)}s">${i % 3 ? '<circle r="2.6" fill="#ffd65e" stroke="#c97b10" stroke-width=".9"/>' : `<path d="M0 ${-q}L${q * .3} ${-q * .3}L${q} 0L${q * .3} ${q * .3}L0 ${q}L${-q * .3} ${q * .3}L${-q} 0L${-q * .3} ${-q * .3}Z" fill="#fff6d2" stroke="#d98a12" stroke-width=".9"/>`}</g></g>`; } });
      if (h) el.insertAdjacentHTML('beforeend', `<svg class="sp-staub">${h}</svg>`); };
    /* Fundstücke, Familien, Auslöser, Vereinen, Verschmelzen, Sternfelder und Aufladen erklärt der Laden im passenden Moment, falls die Karte dazu noch nicht kam:
       sobald das erste Fundstück ausliegt, zwei Verwandte beisammen sind, sich zum ersten Mal etwas vereinen oder verschmelzen lässt (auch mit dem Angebot) bzw. das erste Stück mit Sternmarke
       im Rucksack oder der erste Kristall im Angebot liegt (aber erst nach dem ersten eigenen Kauf). Die Seitentasche erklärt er beim ersten Blick darauf. */
    let teaching = false;
    /* Karte nach kurzer Pause zeigen – nie, während der Finger gerade etwas zieht */
    const calm = (ms, fn) => setTimeout(() => { if (closed) return; if (d || ui.drag) return calm(120, fn); fn(); }, ms);
    const lesson = () => {
      if (closed || teaching || !pack() || ui.tab !== 'p' || ui.drag || d || (PK().seen || 0) < 2) return;
      const S = AG.Save.state, U = S.unl || (S.unl = {});
      const starry = k => { const g = E.piece(k, r); return !!(g && g.h && AG.STAR.count(g.id)); }, mz = mergeSel();
      // zwei Verwandte beisammen: beide gepackt, in der Tasche oder als Geschenk im Angebot
      const relatives = () => { const f = [...E.packOwn(r), ...r.gshop.filter(k => E.isGift(k, r))].flatMap(k => AG.famsOf(E.piece(k, r).id)); return new Set(f).size < f.length; };
      const id = E.findsOn() && !U.fundstuecke && r.gshop.some(k => k > 0 && E.isFind(k, r)) ? 'fundstuecke' : E.findsOn() && !U.familien && relatives() ? 'familien' : E.sideOn() && !U.seitentasche ? 'seitentasche' : E.fuseOn() && !U.vereinen && [...E.packOwn(r), ...r.gshop].some(k => k > 0 && E.packGoals(k, 0, r).some(z => z.kind === 'fuse')) ? 'vereinen'
        : GR && AG.unl('ausloeser') && !U.ausloeser && r.pack.it.some(it => (AG.FINDS[E.piece(it.k, r).id] || {}).z) ? 'ausloeser'
        : E.mergeOn() && !U.verschmelzen && [...E.packOwn(r), ...r.gshop].some(k => k > 0 && E.packGoals(k, 0, r).some(z => z.kind === 'join')) ? 'verschmelzen'
        : E.mixOn() && !U.rezepte && mz && mz.to.mix ? 'rezepte'
        : E.starsOn() && !U.sternfelder && (r.pack.it.some(it => starry(it.k)) || r.gshop.some(k => k > 0 && starry(k))) ? 'sternfelder'
        : E.kriOn() && !U.aufladen && [...r.pack.it.map(it => it.k), ...r.gshop].some(k => k > 0 && E.isKri(k, r)) ? 'aufladen' : null;
      if (!id) return;
      U[id] = 1; AG.Save.write(); teaching = true;
      calm(350, () => AG.Unlock.card(AG.unlockDef(id), () => { teaching = false; lesson(); }));
    };
    /* Vierteldrehungen von Lage a nach b, auf dem kürzeren Weg (−1, 1 oder 2) */
    const viertel = (a, b) => { const v = (b - a + 4) % 4; return v === 3 ? -1 : v; };
    /* Neu zeichnen und dabei jedes Stück, das jetzt woanders liegt, von seinem alten Platz herübergleiten lassen (nach Tippen und Drehen) */
    const glide = () => {
      const list = () => qa('.sp-table .sp-it[data-k], .sp-side .sp-it[data-k]'), was = new Map(list().map(n => [n.dataset.k, Object.assign({ rot: n.dataset.r }, { b: n.getBoundingClientRect() })]));
      redraw();
      list().forEach(n => { const w = was.get(n.dataset.k), b = n.getBoundingClientRect(); if (!w || !n.animate) return; const a = w.b;
        const dx = a.left + a.width / 2 - b.left - b.width / 2, dy = a.top + a.height / 2 - b.top - b.height / 2, turned = w.rot != null && n.dataset.r != null ? viertel(+w.rot, +n.dataset.r) : 0;
        if (Math.abs(dx) + Math.abs(dy) < 1 && !turned) return;
        n.animate([{ transform: `translate(${dx}px,${dy}px)${turned ? ` rotate(${-90 * turned}deg)` : ''}` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); });
    };
    const nope = node => { if (!node) return; node.classList.remove('nope'); void node.offsetWidth; node.classList.add('nope'); };
    /* Geht nicht: Das Stück wackelt, und eine Blase direkt daran sagt, warum (wie bei den gesperrten Knöpfen, js/griff.js) */
    const sagt = (node, was) => { if (!node) return AG.UI.toast(was, '', 'i-lock'); nope(node); AG.UI.tip(node, `<p>${was}</p>`, 'why-t'); };

    /* ---------- Antippen ---------- */
    const tapHero = u => { ui.hero = ui.hero === u ? null : u; redraw(); };
    /* Einen Helden aus dem Angebot anheuern (Antippen der Karte oder Knopf in der großen Heldenkarte) */
    const hire = i => {
      const id = r.shop[i]; if (!id) return;
      if (!E.canBuy(i)) return sagt(q(`.rc-card[data-i="${i}"]`), r.coins < E.price(id) ? lack(E.price(id) - r.coins) : 'Deine Gruppe ist voll. Verkaufe zuerst einen Helden.');
      const up = E.buy(i);
      if (up) AG.UI.toast(`<b>${AG.HEROES[up.id].name} ${stars(up.st)}</b> – drei wurden zu einem!`, 'good', AG.face(up.id));
      ui.hero = null; redraw();
    };
    /* Gedrückt halten: der Helden-Bildschirm (js/held.js), für Karten im Angebot ({ i }) und Helden der Gruppe ({ u }).
       Die Pfeile blättern im Angebot oder in der Gruppe, je nachdem, was man gehalten hat */
    const peek = ({ i, u }) => {
      const S = AG.Save.state, seen = S.tut.seen = S.tut.seen || {}, field = E.fieldArmy(r, true);
      const pos = a => a.at ? AG.Sim.posInfo(a.id, a.at[0], a.at[1], r.army.filter(x => x !== a && x.at).map(x => ({ r: x.at[0], c: x.at[1] }))) : null;
      const L = u ? r.army.slice().sort((a, b) => !a.at - !b.at || (a.at && b.at ? a.at[0] - b.at[0] || a.at[1] - b.at[1] : a.u - b.u)).map(a => ({ id: a.id, st: a.st, a, pos: pos(a), bench: !field.includes(a) }))
        : r.shop.map((id, n) => ({ id, st: 1, offer: n })).filter(e => e.id);
      const at = L.findIndex(e => u ? e.a.u === u : e.offer === i);
      if (at < 0) return;
      if (!seen.hold) { seen.hold = 1; AG.Save.write(); }
      const zu = { t: 'Schließen' };
      AG.Held.open({ list: L, i: at, field, roles: [...soon], bigs: [...soonB], onClose: redraw,
        foot: e => e.a ? [...(r.army.length > 1 ? [{ t: `Verkaufen +${E.sellValue(e.a)}${coin()}`, run: () => sellHero(e.a.u) }] : []), Object.assign({ gold: 1 }, zu)]
          : [zu, { t: `Anheuern ${E.price(e.id) ? `<span class="cost${r.coins < E.price(e.id) ? ' low' : ''}">${E.price(e.id)}${coin()}</span>` : 'gratis'}`, gold: 1, off: E.canBuy(e.offer) ? '' : r.coins < E.price(e.id) ? lack(E.price(e.id) - r.coins) : 'Deine Gruppe ist voll. Verkaufe zuerst einen Helden.', run: () => hire(e.offer) }] });
    };
    const sellHero = u => {
      const a = r.army.find(x => x.u === u); if (!a) return;
      if (r.army.length <= 1) { redraw(); return sagt(q(`[data-z=sell]`), 'Dein letzter Held bleibt bei dir.'); }
      const v = E.sell(u); ui.hero = null;
      if (v) AG.UI.toast(`${AG.HEROES[a.id].name} verkauft: +${v} Sternfunken`, '', AG.face(a.id));
      redraw();
    };
    const moveHero = (u, zone) => {
      const a = r.army.find(x => x.u === u); if (!a) return false;
      if (zone === 'field' && !a.at) { if (!E.toField(u)) { AG.UI.toast('Das Feld ist voll.', '', 'i-heroes'); return false; } }
      else if (zone === 'bench' && a.at) { if (!E.toBench(u)) { AG.UI.toast('Die Bank ist voll.', '', 'i-heroes'); return false; } }
      else return false;
      return true;
    };
    const buyAt = (i, x, y, rot) => {
      const k = r.gshop[i];
      if (!E.packBuy(i, x, y, rot)) return false;
      delete ui.rot[k]; ui.sel = { p: k };
      if ((PK().seen || 0) < 2) { PK().seen = 2; AG.Save.write(); }
      return true;
    };
    const buySide = (i, slot) => { const k = r.gshop[i]; if (!E.sideBuy(i, slot)) return false; ui.sel = { p: k }; if ((PK().seen || 0) < 2) { PK().seen = 2; AG.Save.write(); } return true; };
    /* Verschmelzen (Knopf oder Ablegen auf dem gleichen Fundstück): to = Ergebnis der Regeln */
    const merged = to => {
      ui.sel = to ? { p: to.k } : null; redraw();
      if (!to) return;
      const n = q(`.sp-it[data-k="${to.k}"]`), nm = id => esc(AG.FINDS[id].name); if (n) n.classList.add('born');
      if (to.neu) return found(to);
      AG.UI.toast(to.mix ? `<b>${nm(to.id)}${to.s > 1 ? ' ' + AG.starStr(to.s) : ''}</b> – aus ${nm(to.from[0])} und ${nm(to.from[1])}` : `<b>${nm(to.id)} ${AG.starStr(to.s)}</b> – zwei wurden zu einem!`, 'good', AG.pdef(to.id).icon);
    };
    /* Ein Rezept zum ersten Mal gefunden: Erst leuchtet das neue Stück im Rucksack auf, dann zeigt die Karte, was daraus wurde (steht ab jetzt auch
       im Kodex). Die Pause braucht es auch, damit der Tipp auf „Verschmelzen“ nicht gleich die neue Karte trifft. */
    const found = to => { teaching = true; calm(450, () => foundCard(to)); };
    const foundCard = to => {
      const F = AG.FINDS[to.id], pic = (id, cls = '') => `<span class="mxr ${cls}${AG.FINDS[id].kri ? ' kri' : ''}${AG.famsOf(id).length ? ' fam' : ''}" style="${AG.famVars(id)}"><img src="${src(AG.FINDS[id].icon)}" alt="" draggable="false"></span>`;
      const c = AG.UI.sheet(`<div class="mx-pop-in np ul-card pk-card mxr-card">
          <div class="np-kicker">Rezept entdeckt</div>
          <h3>${esc(F.name)}</h3>
          <div class="ul-pic pk-pic"><div class="mxr-row">${pic(to.from[0])}<b>+</b>${pic(to.from[1])}<b>=</b>${pic(to.id, 'to')}</div><i class="ul-shine"></i></div>
          <div class="mxr-say">${IF.story({ id: to.id, s: to.s })}</div>
          <div class="mx-row one"><button class="mx-btn gold" data-a="ok">Weiter</button></div>
        </div>`, { center: true, cls: 'mx-pop ul-pop', onClose: () => { teaching = false; lesson(); } });
      c.el.querySelector('[data-a=ok]').onclick = c.close;
    };
    /* Blase zu einem Bild im Nachtfeld: was das Stück macht oder wer der Held ist */
    const zeig = (n, { w: id, h, k0: k }) => { if (!id) return AG.UI.heroTip(n, h); if (!AG.FINDS[id]) return AG.UI.itemTip(n, { id, plus: k ? E.piece(+k, r).p : 0 }, h || (k ? E.piece(+k, r).h : null));
      const g = k ? E.piece(+k, r) : { id, s: 1 }; IF.open(n, IF.head({ id, s: g.s || 1, line: AG.famText(id) }) + IF.story({ id, s: g.s || 1, gr: g.gr || 0 }, 'of')); };
    const TIGHT = 'Hier ist es zu eng. Zieh das Stück, dann rücken die anderen.';
    const tap = t => {
      const a = t.closest('[data-a]'), z = t.closest('[data-z]');
      if (t.closest('[data-tab]')) { ui.tab = t.closest('[data-tab]').dataset.tab; ui.hero = ui.sel = null; return redraw(); }
      if (a) {
        const act = a.dataset.a, p = ui.tab === 'p';
        if (act === 'done') return close();
        if (act === 'was') return zeig(a, a.dataset);
        if (act === 'roll') { if (p ? E.packRoll() : E.reroll()) { ui.sel = null; redraw(); } return; }
        if (act === 'lock') { const on = p ? E.packFreeze() : E.toggleFreeze(); AG.UI.toast(p ? (on ? 'Angebot eingefroren' : 'Angebot aufgetaut') : (on ? 'Laden eingefroren' : 'Laden aufgetaut'), '', on ? 'itm-f_eiskristall' : 'i-shop'); return redraw(); }
        if (act === 'fuse') {
          const z = fuseSel(); if (!z) return redraw();
          const was = esc(AG.ITEMS[E.piece(z.k, r).id].name), fn = esc(AG.FINDS[E.piece(z.f, r).id].name), to = E.packFuse(z.f, z.k);
          if (!to) return redraw();
          ui.sel = { p: z.k }; redraw();
          const n = q(`.sp-it[data-k="${z.k}"]`); if (n) n.classList.add('born');
          return AG.UI.toast(`<b>${esc(AG.ITEMS[to].name)}</b> – aus ${was} und ${fn}`, 'good', AG.ITEMS[to].icon);
        }
        if (act === 'merge') {
          const z = mergeSel(); if (!z) return redraw();
          return merged(E.packJoin(z.b, z.a));
        }
        if (act === 'turn' && ui.sel) {
          if (ui.sel.p && E.packHas(ui.sel.p, r)) {
            const aside = E.sideList(r);
            if (!E.packRotate(ui.sel.p)) return sagt(q('.sp-it.sel'), 'Zum Drehen ist hier kein Platz.');
            const out = E.sideList(r).filter(k => k && !aside.includes(k)).map(k => esc(AG.pdef(E.piece(k, r).id).name));
            if (out.length) AG.UI.toast(`Jetzt in der Seitentasche: ${out.join(' und ')}`, '', 'i-pack');
          }
          else { const k = ui.sel.p || r.gshop[ui.sel.o]; ui.rot[k] = ((ui.rot[k] || 0) + 1) % AG.turnsOf(E.piece(k, r).id); }
          return glide();
        }
        return;
      }
      if (ui.tab === 'h') {
        const c = t.closest('[data-i]'), hu = t.closest('[data-u]');
        if (c) return hire(+c.dataset.i);
        if (hu) return tapHero(+hu.dataset.u);
        if (z && z.dataset.z === 'sell') { if (ui.hero) return sellHero(ui.hero); return sagt(z, 'Tippe zuerst einen Helden an oder zieh ihn hierher.'); }
        if (z && z.dataset.z === 'lock') return AG.UI.tip(z, 'Mehr Plätze auf dem Feld bringt die <b>Gildenhalle</b> im Dorf.');
        if (z && (z.dataset.z === 'field' || z.dataset.z === 'bench') && ui.hero) { if (moveHero(ui.hero, z.dataset.z)) ui.hero = null; return redraw(); }
        if (ui.hero) { ui.hero = null; redraw(); }
        return;
      }
      // Zeile im Infofeld, die zu einem Stück führt
      const to = t.closest('[data-go]');
      if (to) { ui.sel = { p: +to.dataset.go }; return redraw(); }
      const card = t.closest('[data-o]'), it = t.closest('[data-k]'), cell = t.closest('[data-c]'), slot = t.closest('[data-side]');
      if (card) { const i = +card.dataset.o; ui.sel = ui.sel && ui.sel.o === i ? null : { o: i }; return redraw(); }
      if (it) {
        const k = +it.dataset.k, cur = ui.sel && ui.sel.p === k && !ui.sel.w && !ui.sel.m ? ui.sel : null;
        // die Fassung eines vereinten Stücks hat ihre eigene Info; ein zweiter Tipp auf dieselbe Stelle wählt ab
        if (t.closest('.sp-set') && it.closest('.sp-bag')) ui.sel = cur && cur.s ? null : { p: k, s: 1 };
        else ui.sel = cur && !cur.s ? null : { p: k };
        return redraw();
      }
      if ((slot || cell) && ui.sel && (ui.sel.m || ui.sel.w)) { ui.sel = null; return redraw(); }   // daneben getippt: Vorschau zu
      if (slot || (!it && t.closest('.sp-side'))) {
        const i = slot ? +slot.dataset.side : -1, s = ui.sel;
        if (i < 0 || !s || s.q) { ui.sel = s && s.q ? null : { q: 1 }; return redraw(); }
        if (s.p) { if (E.sideMove(s.p, i)) ui.sel = { p: s.p }; return glide(); }
        const blk = E.packBlock(s.o, r);
        if (blk) return sagt(q(`[data-o="${s.o}"]`), lacks(s.o));
        buySide(s.o, i);
        return redraw();
      }
      if (cell && ui.sel && !ui.sel.q) {
        const [cx, cy] = cell.dataset.c.split(',').map(Number);
        if (ui.sel.p) {
          const k = ui.sel.p, at = E.packNear(k, cx, cy, rotOf(k), r);
          if (!at || !E.packMove(k, at.x, at.y, at.r)) return sagt(cell, TIGHT);
        } else {
          const i = ui.sel.o, k = r.gshop[i], blk = E.packBlock(i, r);
          if (blk) return sagt(q(`[data-o="${i}"]`), lacks(i));
          const at = E.packNear(k, cx, cy, rotOf(k), r);
          if (!at || !buyAt(i, at.x, at.y, at.r)) return sagt(cell, TIGHT);
        }
        return glide();
      }
      if (ui.sel) { ui.sel = null; redraw(); }
    };

    /* ---------- Ziehen ---------- */
    let d = null;      // laufender Griff
    const rectOf = n => n.getBoundingClientRect();
    const inside = (R, x, y, pad = 0) => x >= R.left - pad && x <= R.right + pad && y >= R.top - pad && y <= R.bottom + pad;
    const LIFT = 26;
    /* Die Kartenreihe zum Zurückgeben – im Flüsterwald ohne die Seitentasche daneben */
    const offersRect = () => { const c = qa('.sp-offers > .sp-card').map(rectOf); return { left: c[0].left, top: c[0].top, right: c[c.length - 1].right, bottom: c[0].bottom, width: c[c.length - 1].right - c[0].left }; };
    /* Das Stück am Finger in Lage rot zeichnen; turn: Es dreht sich gerade um seine Mitte */
    const shape = (rot, turn) => {
      const g0 = E.piece(d.k, r), sh = AG.shapeOf(g0.id, rot), w = span(sh[0]), h = span(sh[1]), g = d.ghost, war = d.rot || 0;
      Object.assign(d, { rot, w, h });
      g.style.width = w + 'px'; g.style.height = h + 'px';
      // die Sternmarken wandern mit: an ihrer Stelle am Rand des Stücks (golden, sobald die Stelle passt)
      d.spots = g0.h && E.starsOn() ? E.starSpots(g0.id, 0, 0, rot) : [];
      g.innerHTML = `<div class="sp-it ${g0.h ? '' : findCls(g0.id)} ${polyCls(g0.id)}" style="${look(g0.id)}${polyVars(g0.id, rot)};left:0;top:0;width:${w}px;height:${h}px">${picture(g0.id, rot, w, h, !!g0.h, E.isKri(d.k, r) ? 'e' : hasNum(g0.id))}${g0.h ? faceImg(g0.h) : signs(g0.id) + findPills(g0.id, g0.s || 1, false, g0.gr || 0)}${E.isKri(d.k, r) ? secsMark(AG.krSec(g0.id, 0, g0.s)) : ''}${setImg(g0.f, w, h)}</div>`
        + d.spots.map((sp, i) => { const v = sp.dx !== 0, e = (v ? sp.x : sp.y) * PITCH + (sp.dx + sp.dy > 0 ? C + 1.5 : -1.5), b = (v ? sp.y : sp.x) * PITCH + T_STAR[0];
          return starMark(v ? e : b, v ? b : e, v, [{ key: 'g' + i }, null]); }).join('');
      if (turn && g.animate) g.animate([{ transform: `rotate(${-3 - 90 * viertel(war, rot)}deg)` }, { transform: 'rotate(-3deg)' }], { duration: 140, easing: 'ease-out' });
    };
    /* Das Bild eines Stücks im Rucksack – rückt es gerade zur Seite und ist dort neu gezeichnet, dieses */
    const tileOf = k => q(`.sp-it[data-n="${k}"]`) || q(`.sp-it[data-k="${k}"]`);
    /* Verdrängtes schon beim Ziehen an seinem neuen Platz zeigen: Es gleitet dorthin und beim Weiterziehen wieder zurück.
       Muss es sich drehen oder in die Tasche, erscheint es dort neu. */
    const shove = list => {
      const key = list.map(o => [o.k, o.x, o.y, o.r, o.side].join()).join('|');
      if (d.shove === key) return;
      d.shove = key;
      el.classList.toggle('shoving', list.length > 0);
      const now = new Set(list.map(o => o.k));
      qa('.sp-new').forEach(n => n.remove());
      qa('.sp-it.slid, .sp-it.out').forEach(n => { n.classList.remove('out'); if (!now.has(+n.dataset.k)) { n.classList.remove('slid'); n.style.transform = ''; } });
      list.forEach(o => {
        const n = q(`.sp-it[data-k="${o.k}"]`), it = E.packHas(o.k, r); if (!n) return;
        if (it && o.side == null && (it.r || 0) === (o.r || 0)) { n.classList.add('slid'); n.style.transform = `translate(${(o.x - it.x) * PITCH}px,${(o.y - it.y) * PITCH}px)`; return; }
        n.classList.remove('slid'); n.style.transform = ''; n.classList.add('out');
        const box = document.createElement('div');
        box.innerHTML = o.side != null ? sideTile(o.side, Object.assign({}, E.piece(o.k, r), { rot: rotOf(o.k) })) : tile(o.k, o.x, o.y, o.r, '', null, null, E.isKri(o.k, r) ? (E.krSecs(r).get(o.k) || { e: 0 }).e : 0);
        const m = box.firstElementChild; m.removeAttribute('data-k'); m.dataset.n = o.k; m.classList.add('sp-new');
        q(o.side != null ? '.sp-side' : '.sp-bag').appendChild(m);
      });
    };
    /* Wohin fällt das Stück, wenn seine Mitte bei (mx, my) hängt? Erst wie es liegt auf freie Felder. Sonst gedreht, wenn genau dort eine
       Lücke dafür ist (freie Formen: am liebsten mit wenig Drehung). Sonst machen andere Platz (wie es liegt, zuletzt gedreht). → { x, y, rot, pl } */
    const spotAt = (mx, my) => {
      const plan = (x, y, rot) => { const key = x + ',' + y + ',' + rot; let p = d.plans.get(key); if (!p) d.plans.set(key, p = { x, y, rot, pl: E.packPlan(d.k, x, y, rot, r) }); return p; };
      const corner = rot => { const sh = AG.shapeOf(d.gid, rot); return [(mx - d.bag.left - PAD - span(sh[0]) / 2) / PITCH, (my - d.bag.top - PAD - span(sh[1]) / 2) / PITCH]; };
      // Ragt es über den Rand, rastet es dort ein: Solange seine Mitte über dem Rucksack hängt, soll es auch hinein
      const [W, H] = E.packSize(), s0 = AG.shapeOf(d.gid, d.rot0), edge = (v, max) => Math.max(0, Math.min(Math.max(0, max), Math.round(v)));
      const [hx, hy] = corner(d.rot0), home = plan(edge(hx, W - s0[0]), edge(hy, H - s0[1]), d.rot0);
      if (AG.turnsOf(d.gid) < 2 || (home.pl.ok && !home.pl.shift.length)) return home;
      const near = E.packRots(d.k, d.rot0, r).slice(1).flatMap(o => { const [ox, oy] = corner(o), lim = d.rot === o ? 0.75 : 0.6, mehr = d.rot === o ? 0 : Math.abs(viertel(d.rot0, o)) * 0.1;   // wer schon gedreht hängt, dreht sich nicht beim kleinsten Wackeln zurück
        return [Math.floor(ox), Math.floor(ox) + 1].flatMap(x => [Math.floor(oy), Math.floor(oy) + 1].map(y => ({ x, y, q: Math.max(Math.abs(x - ox), Math.abs(y - oy)) }))).filter(c => c.q <= lim).map(c => ({ x: c.x, y: c.y, o, q: c.q + mehr })); }).sort((a, b) => a.q - b.q).map(c => plan(c.x, c.y, c.o));
      return near.find(p => p.pl.ok && !p.pl.shift.length) || (home.pl.ok ? home : near.find(p => p.pl.ok) || home);
    };
    /* Auf welches passende Stück im Rucksack zeigt das Fundstück am Finger? (mx, my) = seine Mitte, (x, y) = der Finger, eng = dort, wo es
       hängt, ist kein Platz frei. Es zählt, was man sieht: Liegt es zu einem Drittel über dem Stück, ist das gemeint – bei zwei gleichen schon,
       sobald es irgendwo darauf fiele. Ist rundherum alles voll, genügt der Finger auf dem Stück. → Ziel (packGoal) oder null */
    const goalAt = (mx, my, x, y, eng) => {
      if (!d.goals.length || (d.kind === 'piece' && Math.hypot(x - d.x0, y - d.y0) < 14)) return null;   // gerade erst angehoben: Der Zwilling daneben ist noch nicht gemeint
      const sh = AG.shapeOf(d.gid, d.rot), ox = (mx - d.bag.left - PAD - span(sh[0]) / 2) / PITCH, oy = (my - d.bag.top - PAD - span(sh[1]) / 2) / PITCH;
      const at = (px, py) => [(px - d.bag.left - PAD) / PITCH, (py - d.bag.top - PAD) / PITCH], in1 = ([a, b], cs) => cs.some(([u, v]) => a >= u - 0.04 && a < u + 1.04 && b >= v - 0.04 && b < v + 1.04);
      const me = AG.cellsOf(d.gid, d.rot).map(([u, v]) => [u + ox, v + oy]), mid = at(mx, my), tip = at(x, y);
      let best = null;
      d.goals.forEach(z => {
        if (!z.cells) return;
        const area = me.reduce((n, [a, b]) => n + z.cells.reduce((m, [u, v]) => m + Math.max(0, 1 - Math.abs(a - u)) * Math.max(0, 1 - Math.abs(b - v)), 0), 0), part = area / Math.min(me.length, z.cells.length);
        const on = part >= 0.34 || in1(mid, z.cells) || (z.kind === 'join' && me.some(([a, b]) => z.cells.some(([u, v]) => Math.round(a) === u && Math.round(b) === v))) || (eng && in1(tip, z.cells));
        if (on && (!best || area > best.area)) best = { z, area };
      });
      return best && best.z;
    };
    const startDrag = e => {
      const t = d.t;
      if (d.kind === 'hero') {
        const R = rectOf(t), g = t.cloneNode(true);
        g.classList.add('sp-fly'); g.classList.remove('sel');
        Object.assign(g.style, { width: R.width + 'px', height: R.height + 'px' });
        d.w = R.width; d.h = R.height; d.gx = d.x0 - R.left; d.gy = d.y0 - R.top;
        d.zones = qa('.sp-slot').filter(n => n !== t).map(n => ({ n, R: rectOf(n), z: n.dataset.z || null, u: n.dataset.u ? +n.dataset.u : null, row: n.dataset.row || null }));
        t.classList.add('lifted'); el.classList.add('drag-hero'); d.ghost = g;
        ui.hero = d.u;
        qa('.sp-slot.sel, .sp-chip.sel').forEach(n => n.classList.remove('sel'));
        const info = q('.sp-info'); if (info) info.outerHTML = heroInfo();
      } else {
        const k = d.k, g0 = E.piece(k, r), g = document.createElement('div');
        g.className = 'sp-fly sp-ghost';
        Object.assign(d, { ghost: g, find: !g0.h, gid: g0.id, rot0: rotOf(k), plans: new Map(), shove: '', moved: '' });
        shape(d.rot0);
        // seine Marken im Rucksack verschwinden; teilt es sich eine Marke mit einem Nachbarn, gehört sie jetzt dem allein
        const own = n => n && (n.dataset.s || '').startsWith(k + ':');
        qa('.sp-bag .sp-star').forEach(n => { const b = n.querySelector('b');
          if (own(b)) b.remove();
          else if (own(n)) { if (!b) return n.remove(); n.dataset.s = b.dataset.s; n.classList.toggle('on', b.classList.contains('on')); n.classList.toggle('rest', b.classList.contains('rest')); b.remove(); } });
        d.marks = q('.sp-marks').innerHTML;
        // Mitte des Stücks, vom Finger aus gesehen: Im Rucksack hängt es so am Finger, wie man es gegriffen hat, sonst mittig
        d.ox = d.oy = 0;
        if (d.kind === 'piece' && E.packHas(k, r)) { const R = rectOf(t); d.ox = R.left + R.width / 2 - d.x0; d.oy = R.top + R.height / 2 - d.y0; }
        t.classList.add('lifted');
        d.bag = rectOf(q('.sp-bag')); d.offers = offersRect(); d.side = E.sideOn() ? rectOf(q('.sp-side')) : null; d.show = '';
        // Worauf man es ziehen kann (packGoals), leuchtet den ganzen Zug über golden. Ein unbekanntes Rezept verrät sich erst, wenn man darauf ist.
        d.goals = E.packGoals(k, 1, r).map(z => { const it = E.packHas(z.o, r); return Object.assign(z, { cells: it ? E.cellsAt(z.o, it.x, it.y, it.r, r) : null }); });
        d.goals.forEach(z => { const n = !z.neu && q(`.sp-it[data-k="${z.o}"]`); if (n) n.classList.add('goal'); });
        el.classList.add(d.kind === 'piece' ? 'drag-piece' : 'drag-offer');
        ui.sel = d.kind === 'piece' ? { p: k } : { o: d.i };
        ui.drag = true;
        d.at = ''; liveInfo(null);
        const ht = q('.sp-h .ht'); if (ht) ht.innerHTML = hint();
        if (d.kind === 'piece') { const b = q('.sp-back b'); if (b) { b.innerHTML = `+${E.packRefund(k, r)}${coin()}`; b.previousElementSibling.textContent = E.isGift(k, r) ? 'Zurücklegen' : E.packFresh(k, r) ? 'Voller Preis zurück' : 'Zurückgeben'; if (E.isGift(k, r)) b.textContent = ''; } }
        qa('.sp-it.sel, .sp-card.sel').forEach(n => n.classList.remove('sel'));
      }
      document.body.appendChild(d.ghost);
      d.on = true;
    };
    const clearMarks = () => { qa('.sp-mark').forEach(n => n.remove()); qa('.hit, .near').forEach(n => n.classList.remove('hit', 'near', 'gold')); };
    /* Infofeld im Zug: über einem Ziel zeigt es, was dort entsteht, sonst das gezogene Stück */
    const dragInfo = (kind, o) => {
      const key = kind ? kind + o : '';
      if (d.show === key) return;
      d.show = key; d.at = '';
      // das Fundstück am Finger trägt über dem gleichen schon die Sterne, die es dort bekäme
      if (d.find) { const g = kind === 'join' ? E.mergeTo(o, d.k, r) : E.piece(d.k, r), it = d.ghost.querySelector('.sp-it');
        it.querySelectorAll('.pill').forEach(n => n.remove()); it.insertAdjacentHTML('beforeend', findPills(d.gid, g.s || 1, false, g.gr || 0)); }
      if (!kind) liveInfo(null);
      else { const z = E.packGoal(d.k, o, r); setInfoHtml(kind === 'fuse' ? fuseInfo({ f: d.k, k: o, to: z.to }) : mergeInfo({ a: o, b: d.k, to: z.to, eng: z.eng, ask: kind === 'mix' })); }
    };
    /* Das Fundstück am Finger hängt über einem passenden Stück (z = packGoal): Das leuchtet, das Infofeld zeigt, was entsteht. → true, wenn es so ist */
    const overGoal = z => {
      const kind = z ? z.kind : null, on = z && z.o;
      dragInfo(kind, on);
      if (!kind) return false;
      const n = q(`.sp-it[data-k="${on}"]`); if (n) n.classList.add('hit');
      d.drop = { [kind]: on };
      shove([]); preview(null);
      return true;
    };
    /* Infofeld im Zug: Über dem Rucksack rechnet es, als läge das Stück schon bei at – mit Nachbarn, Verwandten und Sekunden.
       at: { x, y } · 'side' = über der Seitentasche · null = es hängt in der Luft */
    const liveInfo = (at, shift = []) => {
      if (d.show || d.kind === 'hero') return;
      const key = at ? at.x == null ? at : [at.x, at.y, d.rot, shift.map(o => [o.k, o.x, o.y, o.side])].join() : 'air', info = q('.sp-info');
      if (d.at === key || !info) return;
      d.at = key;
      const h = at && at.x != null ? withList(E.packAfter(d.k, at.x, at.y, d.rot, shift, r), () => pieceInfo(d.k, 'live')) : pieceInfo(d.k, at || 'air');
      if (d.html !== h) { d.html = h; setInfoHtml(h); }
    };
    /* Sternfelder beim Ziehen: Wie stünden alle Marken, läge das gezogene Stück bei at = { x, y } (null = es hängt noch in der Luft)?
       Marken im Rucksack und am gezogenen Stück werden golden bzw. blass; neu erfüllte Sternfelder lassen ihre Stücke golden leuchten.
       shift: Stücke, die dafür zur Seite rücken – dann liegen auch ihre Marken schon am neuen Platz. */
    const starPreview = (at, shift = []) => {
      if (!E.starsOn() || d.kind === 'hero') return;
      const [W, H] = E.packSize(), after = at ? E.packAfter(d.k, at.x, at.y, d.rot, shift, r) : r.pack.it.filter(it => it.k !== d.k), grid = E.packGrid(r, [], after);
      const glow = k => { const n = k && k !== d.k && tileOf(k); if (n) n.classList.add('near', 'gold'); };
      const key = at && shift.length ? [at.x, at.y, d.rot].join() : '', was = new Map((ui.stars || []).map(sp => [sp.key, sp])), box = q('.sp-marks');
      if (key) {
        const field = E.fieldArmy(r, true), list = after.filter(o => o.k !== d.k && E.piece(o.k, r).h).flatMap(o => { const id = E.piece(o.k, r).id, rest = E.packRests(o.k, r, field);
          return E.starSpots(id, o.x, o.y, o.r).map((sp, i) => Object.assign(sp, { k: o.k, rest, key: o.k + ':' + i, on: E.starOk(id, sp, grid, r) || !!E.wished(o.k, r, after, grid) })); });
        if (d.moved !== key) {
          const tiles = after.map(o => { const g = E.piece(o.k, r), sh = AG.shapeOf(g.id, o.r); return { x: o.x, y: o.y, w: sh[0], h: sh[1], face: !!g.h, set: !!g.f, e: ends(g.id, o.r) }; });
          box.innerHTML = markLayout(W, H, tiles, list, []).stars.map(m => starMark(m.x, m.y, m.v, m.own)).join('');
        }
        list.forEach(sp => { if (sp.on && !(was.get(sp.key) || {}).ok) glow(sp.k); });
      } else {
        if (d.moved) box.innerHTML = d.marks;
        (ui.stars || []).filter(sp => sp.k !== d.k).forEach(sp => {
          const ok = E.starOk(sp.id, sp, grid, r) || !!E.wished(sp.k, r, after, grid), n = q(`[data-s="${sp.key}"]`);
          if (n) n.classList.toggle('on', ok);
          if (ok && !sp.ok && at) glow(sp.k);
        });
      }
      d.moved = key;
      const wish = at ? E.wished(d.k, r, after, grid) : 0, mine = at ? E.starSpots(d.gid, at.x, at.y, d.rot).map(sp => wish || E.starOk(d.gid, sp, grid, r) ? sp : null) : d.spots.map(() => null);
      mine.forEach((sp, i) => { const n = d.ghost.querySelector(`[data-s="g${i}"]`); if (n) n.classList.toggle('on', !!sp); if (sp) glow(wish || grid.get(sp.ny * W + sp.nx)); });
      // Kristalle: ihre Sekunden, läge das Stück dort – schneller leuchtet auf
      const now = E.krSecs(r, null, after), base = d.find && AG.FINDS[d.gid].kri ? AG.krSec(d.gid, (E.piece(d.k, r) || {}).sl, (E.piece(d.k, r) || {}).s) : 0;
      after.forEach(o => { const n = now.has(o.k) && o.k !== d.k && tileOf(o.k); if (n) setSecs(n, now.get(o.k).e, now.get(o.k).x2); });
      if (base) setSecs(d.ghost, now.has(d.k) ? now.get(d.k).e : base, now.has(d.k) && now.get(d.k).x2);
    };
    /* Verwandte beim Ziehen: Die Laschen sitzen schon so, wie das Stück bei at läge, seine Verwandten leuchten golden */
    const kinPreview = (at, shift = []) => {
      if (d.kind === 'hero' || !E.findsOn()) return;
      const after = at ? E.packAfter(d.k, at.x, at.y, d.rot, shift, r) : r.pack.it.filter(it => it.k !== d.k), h = kinHtml(after, z => !GR || at && (z.a === d.k || z.b === d.k)), box = q('.sp-kins');
      // … und die Pfeile: was hier wen auslösen würde
      if (GR) { const n = q('.sp-arrs'), a = arrows(after, E.fieldArmy(r, true)).html; if (n && d.arrs !== a) { d.arrs = a; n.innerHTML = a; } }
      if (box && d.kins !== h) { d.kins = h; box.innerHTML = h; }
      if (!d.find || !AG.famsOf(d.gid).length) return;
      if (at) E.kinOf(d.k, r, after).forEach(k => { const n = tileOf(k); if (n) n.classList.add('near', 'gold'); });
    };
    /* Schläfer, die aufwachen würden, läge das Stück bei at, sind schon beim Ziehen wach */
    const wachPreview = (at, shift = []) => { if (d.kind === 'hero' || !ui.schlaf || !ui.schlaf.size) return; const after = at && E.packAfter(d.k, at.x, at.y, d.rot, shift, r), key = at ? [at.x, at.y, d.rot, shift.map(o => [o.k, o.x, o.y, o.side])].join() : '';
      if (d.wach === key) return; d.wach = key;
      ui.schlaf.forEach(k => { const n = k !== d.k && tileOf(k); if (n) n.classList.toggle('wach', !!after && after.some(o => o.k === k) && !withList(after, () => E.need(k, r))); }); };
    const preview = (at, shift) => { starPreview(at, shift); kinPreview(at, shift); wachPreview(at, shift); liveInfo(at, shift); };
    /* Sekunden am Stück n auf e stellen; now = der echte Stand (kleiner als der: Die Marke wird golden) · x2: neben dem Prisma */
    const setSecs = (n, e, x2) => {
      const m = n.querySelector('.sp-secs'), z = n.querySelector('.sp-x2'); if (!m) return;
      if (x2 && !z) m.insertAdjacentHTML('afterend', X2); else if (z && !x2) z.remove();
      const b = m.firstChild, was = m.dataset.e ? +m.dataset.e : (m.dataset.e = b.textContent, +b.textContent);
      if (+b.textContent !== e) b.textContent = e;
      m.classList.toggle('up', e < was);
    };
    const moveDrag = e => {
      const x = e.clientX, y = e.clientY;
      clearMarks(); d.drop = null;
      if (d.kind === 'hero') {
        const gx = x - d.gx, gy = y - d.gy - LIFT;
        d.ghost.style.left = gx + 'px'; d.ghost.style.top = gy + 'px';
        const cx = gx + d.w / 2, cy = gy + d.h / 2, a = r.army.find(v => v.u === d.u);
        const hit = d.zones.filter(zn => inside(zn.R, cx, cy, 3)).sort((p, n) => Math.hypot((p.R.left + p.R.right) / 2 - cx, (p.R.top + p.R.bottom) / 2 - cy) - Math.hypot((n.R.left + n.R.right) / 2 - cx, (n.R.top + n.R.bottom) / 2 - cy))[0];
        if (!hit || !a) return;
        const from = a.at ? 'field' : 'bench';
        if (hit.z === 'sell') { if (r.army.length > 1) { d.drop = { sell: 1 }; hit.n.classList.add('hit'); } }
        else if (hit.z && hit.z !== 'lock' && hit.z !== from) { d.drop = { zone: hit.z }; hit.n.classList.add('hit'); }
        else if (hit.u && hit.row !== from) { d.drop = { swap: hit.u }; hit.n.classList.add('hit'); }
        return;
      }
      const B = d.bag, bag = q('.sp-bag'), [W, H] = E.packSize(), mx = x + d.ox, my = y + d.oy - LIFT;   // Mitte des Stücks
      const hang = rot => { if (d.rot !== rot) shape(rot, true); d.ghost.style.left = mx - d.w / 2 + 'px'; d.ghost.style.top = my - d.h / 2 + 'px'; };
      const away = () => { shove([]); preview(null); };
      // Seitentasche: Es zählt die Mitte des Stücks
      if (d.side && inside(d.side, mx, my, 4) && (GR || !(mx < B.right && !inside(d.side, mx, my)))) {
        hang(d.rot0);
        const i = Math.max(0, Math.min(AG.PACK.SIDE - 1, GR ? Math.floor((my - d.side.top + TG / 2) / (TH + TG)) : Math.floor((my - d.side.top - SP + G / 2) / PITCH))), pl = E.sidePlan(d.k, i, r), inside1 = E.sideList(r)[i];
        if (overGoal(d.goals.find(z => z.o === inside1))) return;
        preview(null); if (pl.ok) liveInfo('side');
        if (E.sideAt(d.k, r) === i) return shove([]);
        shove(pl.shift);
        const m = document.createElement('i'); m.className = 'sp-mark ' + (pl.ok ? 'ok' : 'bad'); m.style.left = sideX() + 'px'; m.style.top = sideY(i) + 'px'; q('.sp-side').appendChild(m);
        if (pl.ok) d.drop = { slot: i };
        return;
      }
      // Rückgabe: ein Stück aus dem Rucksack über der Kartenreihe
      if (d.kind === 'piece' && inside(d.offers, x, y - LIFT, 6) && !inside(B, mx, my)) {
        hang(d.rot0);
        d.drop = { back: 1, slot: Math.max(0, Math.min(r.gshop.length - 1, Math.floor((mx - d.offers.left) / (d.offers.width / r.gshop.length)))) };
        q('.sp-offers').classList.add('hit'); dragInfo(); return away();
      }
      if (!inside(B, mx, my, 8)) { hang(d.rot0); dragInfo(); return away(); }
      const { x: ax, y: ay, rot, pl } = spotAt(mx, my), me = E.packHas(d.k, r), same = !!me && me.x === ax && me.y === ay && me.r === rot;
      const goal = goalAt(mx, my, x, y, !pl.ok || pl.shift.length > 0);
      hang(goal ? d.rot : rot);
      if (overGoal(goal)) return;
      pl.cells.filter(([cx, cy]) => cx >= 0 && cy >= 0 && cx < W && cy < H).forEach(([cx, cy]) => {
        const m = document.createElement('i'); m.className = 'sp-mark ' + (pl.ok ? 'ok' : 'bad');
        m.style.left = PAD + cx * PITCH + 'px'; m.style.top = PAD + cy * PITCH + 'px'; bag.appendChild(m);
      });
      shove(pl.shift);
      // ein Fundstück zeigt schon beim Ziehen, wessen Stücke es hier berühren würde
      // Der Feenstaub zeigt die Fundstücke, die er heben würde – und ein Fundstück den Feenstaub, der es hebt. Ebenso Stimmgabel oder Prisma und Kristall.
      // Der Wunschstern lässt die Stücke leuchten, deren Sternmarken er golden macht (starPreview).
      if (pl.ok && d.find) {
        const grid = E.packGrid(r, [d.k], E.packAfter(d.k, ax, ay, rot, pl.shift, r)), field = E.fieldArmy(r, true), me = E.piece(d.k, r), staub = E.lifts(d.k, r), only = E.helps(d.k, r), toKri = o => E.tunes(o, r) || E.gives('prism', o, r);
        const liftable = x => AG.FINDS[x.id] && !AG.FINDS[x.id].glanz && (x.s || 1) < AG.FIND.MAX;
        new Set(pl.cells.flatMap(([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]).map(([x, y]) => x >= 0 && y >= 0 && x < W && y < H ? grid.get(y * W + x) : 0)).forEach(o => {
          const g = o && E.piece(o, r), n = g && tileOf(o);
          if (!n) return;
          if (!g.h) { if (staub ? liftable(g) : (toKri(d.k) && E.isKri(o, r)) || (E.lifts(o, r) && liftable(me)) || (toKri(o) && E.isKri(d.k, r))) n.classList.add('near', 'gold'); return; }
          if (only) return;
          if (E.wearer(g.h, field)) n.classList.add('near');
        });
      }
      preview(pl.ok ? { x: ax, y: ay } : null, pl.shift);
      if (pl.ok && !same) d.drop = { x: ax, y: ay, rot };
    };
    const endDrag = cancel => {
      const D = d; d = null;
      if (!D) return;
      if (!D.on) return;
      clearMarks();
      (ui.stars || []).forEach(sp => { const n = q(`[data-s="${sp.key}"]`); if (n) n.classList.toggle('on', sp.ok); });   // Vorschau der Sternfelder zurück auf den echten Stand
      el.classList.remove('drag-hero', 'drag-piece', 'drag-offer', 'shoving');
      qa('.goal').forEach(n => n.classList.remove('goal'));
      ui.drag = false;
      let done = false;
      if (!cancel && D.drop) {
        if (D.kind === 'hero') {
          if (D.drop.sell) { D.ghost.remove(); return sellHero(D.u); }
          done = D.drop.zone ? moveHero(D.u, D.drop.zone) : E.swapPlace(D.u, D.drop.swap);
          if (done) ui.hero = null;
        } else if (D.drop.back) {
          const g0 = E.piece(D.k, r), v = E.packReturn(D.k, D.drop.slot);
          if (v >= 0) { done = true; ui.sel = null; delete ui.rot[D.k]; AG.UI.toast(`${esc(AG.pdef(g0.id).name)} ${E.isGift(D.k, r) ? 'liegt wieder im Angebot' : `zurückgegeben${v ? `: +${v} Sternfunken` : ''}`}`, '', AG.pdef(g0.id).icon); }
        } else if (D.drop.join) { D.ghost.remove(); return merged(E.packJoin(D.k, D.drop.join));
        } else if (D.drop.mix) ui.sel = { p: D.drop.mix, m: D.k };   // Vorschau mit dem Knopf „Verschmelzen“, das Stück gleitet zurück
        else if (D.drop.fuse) ui.sel = { p: D.k, w: D.drop.fuse };   // ebenso mit dem Knopf „Vereinen“
        else if (D.drop.slot != null) { if (D.kind === 'piece') { done = !!E.sideMove(D.k, D.drop.slot); ui.sel = { p: D.k }; } else done = buySide(D.i, D.drop.slot); }
        else if (D.kind === 'piece') { done = !!E.packMove(D.k, D.drop.x, D.drop.y, D.drop.rot); ui.sel = { p: D.k }; }
        else done = buyAt(D.i, D.drop.x, D.drop.y, D.drop.rot);
      }
      if (done || cancel) { D.ghost.remove(); return redraw(); }
      if (D.kind === 'offer' && !D.drop && E.packBlock(D.i, r) === 'room') AG.UI.toast(lacks(D.i), '', 'i-lock');   // voll: Es lässt sich anheben (vielleicht passt es ja auf ein anderes Stück), aber nirgends ablegen
      // nicht abgelegt: das Stück gleitet zurück, und was zur Seite gerückt war, auch
      if (D.kind !== 'hero') { qa('.sp-new').forEach(n => n.remove()); qa('.sp-it.slid, .sp-it.out').forEach(n => { n.classList.remove('slid', 'out'); n.style.transform = ''; }); }
      const R = D.t.isConnected ? rectOf(D.t) : null;
      if (!R) { D.ghost.remove(); return redraw(); }
      D.ghost.classList.add('home');
      D.ghost.style.left = R.left + (R.width - D.w) / 2 + 'px'; D.ghost.style.top = R.top + (R.height - D.h) / 2 + 'px';
      setTimeout(() => { D.ghost.remove(); redraw(); }, 160);
    };
    const HOLD = 380;   // so lange gedrückt halten, bis die Heldenkarte aufgeht
    /* Eine Karte ziehen, die man nicht kaufen kann: Sie wackelt und sagt, was fehlt */
    const blocked = () => { const i = d.i; d = null; ui.sel = { o: i }; redraw(); sagt(q(`.sp-card[data-o="${i}"]`), lacks(i)); };
    el.addEventListener('pointerdown', e => {
      if (d || closed || (e.pointerType === 'mouse' && e.button !== 0)) return;
      const t = e.target, hu = t.closest('.sp-slot.hero'), it = t.closest('.sp-it'), card = t.closest('.sp-card[data-o]');
      d = { id: e.pointerId, x0: e.clientX, y0: e.clientY, target: t, on: false };
      if (hu) Object.assign(d, { kind: 'hero', t: hu, u: +hu.dataset.u });
      else if (it) Object.assign(d, { kind: 'piece', t: it, k: +it.dataset.k });
      else if (card) Object.assign(d, { kind: ['coins', 'gone'].includes(E.packBlock(+card.dataset.o, r)) ? 'block' : 'offer', t: card, i: +card.dataset.o, k: r.gshop[+card.dataset.o] });
      const rc = t.closest('.rc-card[data-i]');
      if (rc || hu) { const me = d; d.hold = setTimeout(() => { if (d !== me || d.on || closed) return; d = null; peek(rc ? { i: +rc.dataset.i } : { u: +hu.dataset.u }); }, HOLD); }
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ältere Browser: geht auch ohne */ }
    });
    el.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.id) return;
      if (!d.on) {
        if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 8) return;
        clearTimeout(d.hold);
        if (d.kind === 'block') return blocked();
        if (!d.kind) return;
        startDrag(e);
      }
      e.preventDefault();
      moveDrag(e);
    });
    el.addEventListener('pointerup', e => {
      if (!d || e.pointerId !== d.id) return;
      const was = d;
      clearTimeout(was.hold);
      try { el.releasePointerCapture(e.pointerId); } catch (err) { /* schon gelöst */ }
      if (was.on) return endDrag(false);
      d = null;
      if (Math.hypot(e.clientX - was.x0, e.clientY - was.y0) < 12) tap(was.target);
    });
    el.addEventListener('pointercancel', e => { if (d && e.pointerId === d.id) { clearTimeout(d.hold); if (d.on) endDrag(true); else d = null; } });
    el.addEventListener('contextmenu', e => e.preventDefault());

    // Schließen über den Hintergrund zählt wie „Aufstellen“
    if (pack()) new Image().src = 'assets/backgrounds/path_mondruinen.webp';   // die Nacht im Infofeld liegt bereit, bevor sie gebraucht wird
    const bd = el.parentNode && el.parentNode.querySelector('.sheet-backdrop');
    if (bd) bd.onclick = () => { if (performance.now() - (AG.UI._tipT || -1e4) > 450) close(); };   // ein Tipp, der nur eine Blase schließt, schließt nicht auch den Laden
    /* ---------- Einführung ---------- */
    /* Karte beim ersten Laden mit Rucksack (wie die Karten für neue Gebäude) */
    const introCard = () => {
      if (closed || !pack() || PK().seen) return;
      const S = AG.Save.state, has = E.packNews(r), I = AG.unlockDef('rucksack');
      PK().seen = 1; if (S.unl) S.unl.rucksack = 1; AG.Save.write();
      const have = new Set(r.army.map(a => a.id)), list = r.gear.filter(g => have.has(g.h));
      const c = AG.UI.sheet(`<div class="mx-pop-in np ul-card pk-card">
          <div class="np-kicker">Neu im Laden</div>
          <h3>${I.name}</h3>
          <div class="ul-pic pk-pic">${AG.packDemo(list.length ? list : r.gear)}<i class="ul-shine"></i></div>
          <p class="np-text">${I.text}</p>
          <div class="mx-row one"><button class="mx-btn gold" data-a="ok">${has ? 'Zeig her' : 'Verstanden'}</button></div>
        </div>`, { center: true, cls: 'mx-pop ul-pop', onClose: () => { if (has && !closed) { ui.tab = 'p'; ui.hero = ui.sel = null; redraw(); } } });
      c.el.querySelector('[data-a=ok]').onclick = c.close;
    };
    /* Führung bis zum ersten Kauf: Rahmen am Reiter, dann Rahmen an der Karte und ein Punkt, der in den Rucksack wandert */
    const coach = () => {
      if (closed || !learning() || !PK().seen || d || ui.drag || el.parentNode.nextElementSibling) return null;
      if (ui.tab === 'h') return E.packNews(r) ? { el: q('[data-tab=p]') } : null;
      const i = firstBuy(); if (i < 0) return null;
      const k = r.gshop[i], at = E.packSpot(k, r), card = q(`.sp-card[data-o="${i}"]`), bag = q('.sp-bag');
      if (!at || !card || !bag) return null;
      const A = rectOf(card.querySelector('.art')), B = rectOf(bag), [w, h] = AG.shapeOf(E.piece(k, r).id, at.r);
      return { el: card, drag: [A.left + A.width / 2, A.top + A.height / 2, B.left + PAD + at.x * PITCH + span(w) / 2, B.top + PAD + at.y * PITCH + span(h) / 2] };
    };
    this._shop = { ui, redraw, close, coach, learning };
    if (pack() && !PK().seen) setTimeout(introCard, 450);
    lesson();
  };
})();
