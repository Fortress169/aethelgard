/* Die echten Zahlen eines Fundstücks: was es dem Helden bringt, für den es wirkt („+34 Mana“, „228 Schaden für jeden“).
   Aus ihnen entstehen die Sätze (js/regel.js) und die Zeilen der Auswertung (js/bilanz.js). Niemand schreibt sie von Hand: Sie kommen aus den Werten
   in js/forest.js und js/data.js, dadurch stimmen sie immer mit dem Kampf überein.

     AG.zahlen(f, o)      f = Sorte oder Stand im Rucksack (Expedition.findState), f.von = Zahl der Sterne vorher
                          o.k = Nummer des Stücks im Rucksack: Dann gilt es für den Helden, für den es dort wirkt
                          o.hs = Helden, für die es wirkt (Einträge der Gruppe) · sonst sucht es sich den aus der Gruppe, dem es am meisten bringt
       → [{ n: Zahl, w: Wort dahinter, k: Wort im schmalen Feld, u: Einheit neben anderen, q: Wirkung, o: Zahl vorher (nur mit f.von) }] oder null
     AG.zahlenText(f, o)  alles in einer Zeile: „+34 Angriff, 15 % Tempo“ */
(function () {
  const Q = AG.FIND, F = AG.FINDS, NB = '\u00a0';
  const komma = v => String(v).replace('.', ',');
  const zahl = v => v >= 9.95 ? '' + Math.round(v) : komma(Math.round(v * 10) / 10), pct = v => `${Math.abs(v) >= 0.0995 ? Math.round(v * 100) : komma(Math.round(v * 1000) / 10)}${NB}%`;
  const W = (n, w, k) => ({ n, w, k: k || w, u: w });

  /* v(Held, Wert) = [Zahl, Wort, Wort im schmalen Feld, Einheit neben anderen] · mehr: steht vorn, wenn es mehrere sind */
  const gift = (c, v) => [zahl(c.S.atk * v * (1 + c.up.crown)), 'Schaden pro Sekunde', 'Schaden je Sek.', 'je Sek.'], prozent = w => (c, v) => ['+' + pct(v), w[0], w[0], w[1]];
  const WAS = {
    atk: { mehr: 1, v: (c, v) => ['+' + zahl(c.S.atk * v), 'Angriff'] }, wolf: { mehr: 1, v: (c, v) => ['+' + zahl(c.S.atk * v), 'Angriff'] }, krit: { mehr: 1, v: prozent(['kritische Treffer', 'Krit']) },
    tempo: { mehr: 1, v: (c, v) => [pct(Math.min(v, Q.HASTE_MAX)), 'schneller', 'schneller', 'Tempo'] }, def: { mehr: 1, v: (c, v) => ['+' + zahl(v), 'Rüstung'] }, amp: { v: (c, v) => [pct(v), 'stärker'] }, mana: { v: (c, v) => ['+' + Math.round(v), 'Mana'] },
    heil: { v: (c, v) => ['+' + zahl(c.S.hp * v * (1 + c.up.healUp)), 'Leben'] }, schild: { v: (c, v) => ['+' + zahl(c.S.hp * v), 'Schild'] },
    gift: { v: gift }, nebel: { v: gift }, knall: { v: (c, v) => [zahl(v), 'Sekunden Gift auf einmal', 'Sek. Gift auf einmal', ''] },
    prall: { v: (c, v) => [pct(v), 'der Schildstärke als Schaden', 'vom Schild'] }, bruch: { v: (c, v) => [pct(v), 'weniger Rüstung'] }, beben: { v: (c, v) => [pct(v), 'weniger Rüstung für jeden', 'weniger Rüstung'] }, dumpf: { v: (c, v) => [zahl(v), 'Sekunden betäubt', 'Sek. betäubt'] },
    stich: { v: (c, v) => [zahl(c.S.hp * v), 'Schaden'] }, stachel: { v: (c, v) => [zahl(c.S.def * v), 'Schaden'] }, biene: { v: (c, v) => [zahl(c.S.atk * v), 'Schaden'] },
    irr: { v: (c, v) => [zahl(c.S.atk * v), 'Schaden für jeden', 'Schaden für jeden', 'Schaden'] }, hieb: { v: (c, v) => [zahl(c.S.atk * v), 'Schaden'] }
  };
  /* Werte, die immer gelten: c.B = Grundwerte des Helden, auf die sich die Prozente beziehen */
  const FEST = {
    atkP: { v: (c, v) => ['+' + zahl(c.B.atk * v), 'Angriff'] }, hpP: { v: (c, v) => ['+' + zahl(c.B.hp * v), 'Leben'] }, crit: { v: prozent(['kritische Treffer', 'Krit']) }, def: { v: (c, v) => ['+' + zahl(v), 'Rüstung'] },
    amp: { v: (c, v) => [pct(v), 'stärker'] }, healUp: { v: (c, v) => ['+' + pct(v), 'Heilung'] }, hold: { v: (c, v) => ['+' + pct(v), 'Schilde'] }
  };
  const wert = (D, c, v) => { const [n, w, k, u] = D.v(c, v); return { n, w, k: k || w, u: u == null ? w : u }; };
  const fest = (c, fx, m) => Object.keys(fx).filter(k => FEST[k]).map(k => Object.assign(wert(FEST[k], c, fx[k] * m), { q: k }));

  /* ---------- Fundstücke des Flüsterwalds ---------- */
  const wald = (c, f) => {
    const D = AG.waldDef(f), m = AG.waldM(f), s = AG.findStars(f), j = D.je, jn = f.jn || 0, x = D.fx;
    if (D.kopie) return [W('2×', 'die gleiche Wirkung', 'gleiche Wirkung')];
    if (D.w.length) { const K = Object.keys(D.a); return K.length ? [...K.filter(k => WAS[k].mehr), ...K.filter(k => !WAS[k].mehr)].map(k => Object.assign(wert(WAS[k], c, D.a[k] * m), { q: k })) : [W('+1', 'Wirkung für jedes davon', 'Wirkung für jedes')]; }
    if (j) { const mal = j.t !== 'ecke' && jn > 0 ? jn : 1; return j.st ? [W('+' + pct(j.st * s * mal), 'auf alle ihre Zahlen', 'stärker')] : fest(c, j.fx, m * mal); }
    if (D.nb) return [W(pct((D.nb.st || D.nb.fl) * s), D.nb.st ? 'stärker' : 'öfter')];
    if (D.eq) return [W('+1', 'Anlass für solche Stücke')];
    if (D.alle) return [W(pct(D.alle.st * (D.alle.t === 'farben' ? jn || 1 : 1)), 'stärker')];
    if (x.gold) return [W('+' + x.gold * s, 'Sternfunken nach jedem Sieg', 'Sternfunken')];
    if (x.egg) return [W(String(x.egg), 'Siege, dann schlüpft er', 'Siege')];
    if (x.bag) return [W('6×6', 'Felder sofort')];
    if (x.rost) return [W('−' + pct(x.rost), 'Rüstung je Treffer')];
    if (x.hold && D.glanz) return [W('2×', 'so viel Schutz')];
    if (x.grow) { const v = x.grow * s / 100; return [wert(FEST.atkP, c, v), wert(FEST.hpP, c, v)]; }
    if (x.ward) return [wert(WAS.schild, c, x.wardUp)];
    if (x.lift) return [W('+1', 'Stern für jedes davon', 'Stern für jedes')];
    if (x.rise) return [W(pct(x.rise), 'seines Lebens')];
    if (x.full) return [W('2×', 'jede Fähigkeit')];
    if (x.crown) return [W(`${zahl(1 + x.crown)}×`, 'so viel Schaden')];
    if (x.root) return [W('100' + NB + '%', 'Schaden für jeden')];
    return fest(c, x, m);
  };

  /* ---------- Kristallgrotte ---------- */
  const lv = (v, s) => Array.isArray(v) ? v[s - 1] : v * s;
  const KR = {
    zap: (c, x, s) => ({ n: zahl(c.S.atk * x.zap * s), w: 'Schaden für jeden', k: 'Schaden für jeden', u: 'Schaden' }),
    kshield: (c, x, s) => wert(WAS.schild, c, x.kshield * s), kheal: (c, x, s) => wert(WAS.heil, c, x.kheal * s), kmana: (c, x, s) => wert(WAS.mana, c, x.kmana * s),
    khaste: (c, x, s) => ({ n: pct(x.khaste * s), w: 'schneller', k: 'schneller', u: 'Tempo' }), kice: (c, x, s) => ({ n: zahl(lv(x.kice, s)), w: 'Sekunden eingefroren', k: 'Sekunden im Eis', u: 'Sek.' }),
    kecho: (c, x, s) => ({ n: `${s}×`, w: 'jedes Sternfeld daneben', k: 'jedes Sternfeld', u: 'Sternfeld' }),
    amp: (c, x, s) => ({ n: pct(x.amp * s), w: 'stärkere Fähigkeit', k: 'stärker', u: 'stärker' }), fork: (c, x, s) => ({ n: '−' + s, w: 'Sekunden', k: 'Sekunden', u: 'Sek.' })
  };
  const frueher = s => [W('−' + s, s > 1 ? 'Sekunden Wartezeit' : 'Sekunde Wartezeit')];
  const GROTTE = {
    f_quarzsplitter: (c, x, s) => [W(pct(x.amp * s), 'stärker')], f_grubenhacke: (c, x, s) => [W(pct(lv(x.pierce, s)), 'der Rüstung zählt nicht', 'Rüstung zählt nicht')], f_tropfstein: (c, x, s) => fest(c, { hpP: x.hpP }, s),
    f_katzengold: (c, x, s) => [wert(WAS.krit, c, x.crit * s), { n: '+' + pct(x.critDmg * s), w: 'Krit-Schaden', k: 'Krit-Schaden', u: 'Schaden' }], f_geode: (c, x, s) => [wert(WAS.schild, c, x.startShield * s)],
    f_spinnenseide: (c, x, s) => [W(pct(lv(x.slow, s)), 'langsamer')], f_stimmgabel: (c, x, s) => frueher(s), f_klangschale: (c, x, s) => [wert(WAS.atk, c, x.tone * s)], f_kristallkugel: (c, x, s) => frueher(x.orb * s),
    f_prisma: () => [W('2×', 'jede Wirkung')], f_wunschstern: () => [W('Immer', 'golden')], f_kristallharfe: () => [W('+1', 'Wirkung für jeden Kristall', 'Wirkung für jeden')], f_diamantherz: (c, x) => [W(`${zahl(1 + x.hold)}×`, 'so viel Schaden')]
  };
  const grotte = (c, f) => { const x = F[f.id].fx, s = AG.findStars(f), G = GROTTE[f.id]; return G ? G(c, x, s) : Object.keys(KR).filter(k => x[k]).map(k => KR[k](c, x, s)); };

  /* ---------- Für welchen Helden? ---------- */
  /* Die Gruppe der laufenden Expedition, sonst die aus dem Dorf. → { id, S: Werte im Kampf, base: Werte ohne Fundstücke } */
  const gruppe = o => {
    const E = AG.Expedition, r = E.run();
    if (r && r.army && r.army.length) {
      const field = E.fieldArmy(r, true), all = o.hs && o.hs.length ? o.hs : null, mine = field.filter(a => r.pack && E.packOf(a.id, r).length), L = all || (mine.length ? mine : field.length ? field : r.army);
      return L.map(a => ({ id: a.id, S: E.unitStats(a, field), base: () => r.pack && !r.daily ? E.applyStats(AG.heroStats(a.id, a.st, null, E.packItems(a, field, r).filter(x => !F[x.id]))) : E.unitStats(a, field) }));
    }
    const L = E.trupp(), ids = L.length ? L : ['bram'];
    return ids.map(id => ({ id, S: AG.heroStats(id), base: () => AG.heroStats(id) }));
  };
  const EREIGNIS = { getroffen: S => S.hp * (100 + S.def * 3), krit: (S, C) => (S.crit + (C.crit || 0) + .02) * S.spd, treffer: S => S.spd, faehig: (S, C) => 1 / (C.mana || 100), heil: S => S.hp, schild: S => S.hp };
  const NUTZEN = { hp: S => S.hp, atk: S => S.atk, sp: S => S.atk * S.spd, def: S => S.def, zauber: (S, C, H) => (H.role === 'mage' ? 2 : H.role === 'support' ? 1.5 : 1) / (C.mana || 100) };
  const WEM = { atk: 'sp', wolf: 'sp', krit: 'sp', tempo: 'sp', def: 'hp', amp: 'zauber', mana: 'zauber', heil: 'hp', schild: 'hp', gift: 'atk', nebel: 'atk', knall: 'atk', stich: 'hp', stachel: 'def', biene: 'atk', irr: 'atk', hieb: 'atk', atkP: 'sp', hpP: 'hp', crit: 'sp', healUp: 'hp', grow: 'sp', root: 'hp', crown: 'atk', full: 'zauber', critDmg: 'sp',
    zap: 'atk', kshield: 'hp', kheal: 'hp', kmana: 'zauber', khaste: 'sp', pierce: 'sp', slow: 'sp', startShield: 'hp', tone: 'sp', orb: 'zauber', harp: 'zauber', hold: 'hp', rise: 'hp' };
  /* Aus der Gruppe der, dem Stück f am meisten bringt: oft genug sein Anlass, dazu der passende Wert */
  const waehle = (f, L) => {
    if (L.length < 2) return L[0];
    const D = F[f.id].wald ? AG.waldDef(f) : F[f.id], R = [...(D.w || []), ...Object.keys(D.eq || {})].filter(w => EREIGNIS[w]).map(w => EREIGNIS[w]), N = [...Object.keys(D.a || {}), ...Object.keys((D.je && D.je.fx) || {}), ...Object.keys(D.fx || {})].filter(k => WEM[k]).map(k => NUTZEN[WEM[k]]);
    const T = [...R, ...N]; if (!T.length) return L[0];
    const P = T.map(g => { const v = L.map(h => g(h.S, AG.COMBAT[h.id], AG.HEROES[h.id])), m = Math.max(...v) || 1; return v.map(x => x / m); }), sum = L.map((h, i) => P.reduce((a, p) => a * p[i], 1));
    return L[sum.indexOf(Math.max(...sum))]; };

  AG.zahlen = (f0, o0) => {
    const f = typeof f0 === 'string' ? { id: f0 } : f0, D = F[f.id], E = AG.Expedition, r = E.run(), o = Object.assign({}, o0); if (!D) return null;
    if (o.k != null && !o.hs && r && r.pack && E.packHas(o.k, r)) { const field = E.fieldArmy(r, true); if (D.wald) { const w = E.wald(r, field).get(o.k); o.hs = w && w.hs; } else o.hs = E.findFor(o.k, r, field); }
    const h = waehle(f, gruppe(o)); if (!h) return null;
    let B = null; const up = { healUp: 0, crown: 0 }; (h.S.finds || []).forEach(x => { up.healUp += x.healUp || 0; up.crown = Math.max(up.crown, x.crown || 0); });
    const c = { S: h.S, up, get B() { return B || (B = h.base()); } }, bau = q => D.wald ? wald(c, q) : grotte(c, q), v = bau(f); if (!v.length) return null;
    if (f.von) { const alt = bau(Object.assign({}, f, { s: f.von, von: 0 })); v.forEach((x, i) => { if (alt[i] && alt[i].n !== x.n) x.o = alt[i].n; }); }
    return v;
  };
  AG.zahlenText = (f, o) => { const v = AG.zahlen(f, o); return v ? v.map(x => `${x.n} ${v.length > 1 ? x.u : x.w}`.trim()).join(', ') : ''; };
})();
