/* Kampfsimulation: 8 Reihen × 4 Spalten (0–3 Gegner, 4–7 Helden), Echtzeit mit festen Schritten */
window.AG = window.AG || {};
(function () {
  const ROWS = 7, COLS = 5, HERO_ROW = 4;   // Reihe 3 bleibt beim Aufstellen frei (Niemandsland)
  const cheb = (a, b) => Math.max(Math.abs(a.r - b.r), Math.abs(a.c - b.c));
  const rnd = (a, b) => a + Math.random() * (b - a);
  let UID = 1;

  /* Synergien: ab wie vielen verschiedenen Helden aktiv */
  /* Synergien: jede braucht mindestens 2 verschiedene Helden; Sylvaner und Lunari haben eine zweite Stufe mit 3 */
  const TRAIT_TIERS = { sylvaner: [2, 3], lunari: [2, 3], eisenklan: [2], grenzlaeufer: [2], waechter: [2], arkan: [2], alchemie: [2], klinge: [2], schuetze: [2] };
  const TRAIT_VAL = { sylvaner: [0.01, 0.02], lunari: [40, 70], eisenklan: [0.25], grenzlaeufer: [0.25], waechter: [25], arkan: [0.35], alchemie: [0.4], klinge: [0.25], schuetze: [0.25] };
  const pc = v => Math.round(v * 100) + ' %';
  const TRAIT_TEXT = {
    sylvaner: v => `Sylvaner heilen ${pc(v)} Leben pro Sekunde`,
    eisenklan: v => `Eisenklan +${pc(v)} Leben`,
    lunari: v => `Lunari starten mit ${v} Mana`,
    grenzlaeufer: v => `Grenzläufer greifen ${pc(v)} schneller an`,
    waechter: v => `+${v} Rüstung für die hinteren zwei Reihen`,
    arkan: v => `Fähigkeiten aller Helden +${pc(v)} Schaden`,
    alchemie: v => `Heilung und Schilde aller Helden +${pc(v)}`,
    klinge: v => `Klingen +${pc(v)} kritische Trefferchance`,
    schuetze: v => `Schützen +${pc(v)} Angriff`
  };
  /* Kurzform der zweiten Stufe für Übersichten */
  const TRAIT_MORE = { sylvaner: v => pc(v), lunari: v => v + ' Mana' };
  const traitLine = t => `Ab ${TRAIT_TIERS[t][0]}: ${TRAIT_TEXT[t](TRAIT_VAL[t][0])}` +
    TRAIT_TIERS[t].slice(1).map((need, i) => `, ab ${need}: ${TRAIT_MORE[t](TRAIT_VAL[t][i + 1])}`).join('');
  const TRAIT_NEED = {}; Object.keys(TRAIT_TIERS).forEach(t => { TRAIT_NEED[t] = TRAIT_TIERS[t][0]; });
  /* Wert der erreichten Stufe (0 = aus) */
  const tv = (on, t) => on[t] ? TRAIT_VAL[t][on[t] - 1] : 0;
  /* Text für Tipps: alle Stufen, die erreichte hervorgehoben */
  function traitInfo(t, n = 0) {
    const T = AG.TRAITS[t];
    return `<b>${T.name}</b><br>` + TRAIT_TIERS[t].map((need, i) => `<span class="${n >= need ? 'tt-on' : 'tt-off'}">Ab ${need} im Team: ${TRAIT_TEXT[t](TRAIT_VAL[t][i])}</span>`).join('<br>');
  }

  function traitCounts(heroIds) {
    const n = {};
    new Set(heroIds).forEach(id => AG.HEROES[id].traits.forEach(t => { n[t] = (n[t] || 0) + 1; }));
    return Object.keys(n).map(t => {
      const tiers = TRAIT_TIERS[t], tier = tiers.filter(x => n[t] >= x).length, next = tiers.find(x => n[t] < x) || null;
      return { id: t, n: n[t], need: tiers[0], tier, next, max: tiers[tiers.length - 1], on: tier > 0 };
    }).sort((a, b) => (b.tier - a.tier) || (b.n - a.n));
  }

  /* Womit ein kritischer Treffer den Schaden malnimmt. Krit über 100 % verfällt nicht, sondern macht jeden Treffer stärker. */
  const critMul = u => 1.6 + ((u.perks || {}).critDmg || 0) + Math.max(0, u.crit - 1);
  const FD_KEYS = ['thorns', 'healUp', 'lowShield', 'horn', 'ward', 'rise', 'pierce', 'slow', 'tone', 'orb', 'harp', 'hold',
    'poi', 'poiCast', 'critPoi', 'spread', 'poiHeal', 'crown', 'critAtk', 'lead', 'hitDef', 'shThorn', 'root', 'wisp', 'dew', 'full', 'bees', 'over', 'castHeal'];
  function makeUnit(o) {
    const cb = AG.COMBAT[o.kind] || {};
    const u = Object.assign({
      uid: UID++, side: 'foe', size: 1, stars: 1, traits: [],
      range: cb.range || 1, proj: cb.proj || null, hitFx: cb.hitFx || null, skill: cb.skill || null,
      maxMana: cb.skill ? (cb.mana || 100) : 0, mana: cb.startMana || 0, crit: cb.crit || 0, boss: !!cb.boss,
      dive: !!cb.dive, cleave: cb.cleave || 0, ab: cb.ab || null, fly: !!cb.fly
    }, o);
    if (!o.size) u.size = cb.size || 1;
    Object.assign(u, {
      hp: u.stats.hp, maxHp: u.stats.hp, atk: u.stats.atk, def: u.stats.def, spd: u.stats.spd,
      px: u.c, py: u.r, alive: true, shield: 0, cd: rnd(0.2, 0.6), target: null, retarget: 0,
      anim: null, wind: null, flash: 0, knock: 0, kx: 0, ky: 0, stun: 0, koT: 0, glow: 0,
      face: u.side === 'hero' ? 1 : -1, phase: Math.random() * 6.28
    });
    // Ausrüstung: Krit, Lebensraub, Regeneration, Startmana und Kniffe
    const st = u.stats;
    u.crit += st.crit || 0; u.ls = st.ls || 0; u.regen = st.regen || 0; u.perks = st.perks || {};
    if (st.mana && u.maxMana) u.mana = Math.min(u.maxMana - 1, u.mana + st.mana);
    // erfüllte Sternfelder aus dem Rucksack: je Stück ein Zählwerk (siehe „Sternfelder“ weiter unten)
    u.sf = null;
    if (st.stars && st.stars.length) { u.sf = {}; st.stars.forEach(x => { u.sf[x.k] = { id: x.id, lv: x.lv, n: 0, cd: 0, used: 0, c: 0, gd: 0, gh: 0, gs: 0, gb: 0, gm: 0, gt: 0 }; }); }
    // Fundstücke aus dem Rucksack, die im Kampf wirken: je Fundstück ein Stand (siehe „Fundstücke“ weiter unten)
    u.fd = null; u.fdK = null;
    if (st.finds && st.finds.length) { u.fd = {}; u.fdK = {};
      st.finds.forEach(x => { u.fd[x.k] = Object.assign({ c: 0, used: 0, gd: 0, gh: 0, gs: 0, gb: 0, gm: 0, gt: 0 }, x); FD_KEYS.forEach(key => { if (x[key]) u.fdK[key] = x.k; }); }); }
    // Aufstieg: ab Rang III das Talent des Helden, auf Rang V das Meisterstück
    u.rank = st.rank || 1; u.tal = u.side === 'hero' && u.rank >= 3 ? u.kind : null; u.master = u.side === 'hero' && u.rank >= 5;
    if (u.tal === 'elowen') { u.range += 1; u.firstCrit = 1; }
    if (u.tal === 'lyra' && u.maxMana) u.mana = Math.min(u.maxMana - 1, u.mana + u.maxMana * 0.4);
    return u;
  }

  /* Positions-Stärken der Helden: hängen von der Rolle und dem Startfeld ab */
  const POS = {
    tank:     { name: 'Beschützer', where: 'vordersten Reihe', text: '+20 % Leben und fängt 25 % des Schadens ab, den Verbündete direkt neben ihm erleiden.', ok: (r, c) => r === HERO_ROW },
    ranger:   { name: 'Ruhige Hand', where: 'hintersten Reihe', text: '+15 % Angriff.', ok: (r, c) => r === ROWS - 1 },
    mage:     { name: 'Ruhige Hand', where: 'hintersten Reihe', text: '+15 % Angriff.', ok: (r, c) => r === ROWS - 1 },
    assassin: { name: 'Flanke', where: 'äußeren Spalte', text: '+15 % kritische Trefferchance.', ok: (r, c) => c === 0 || c === COLS - 1 },
    support:  { name: 'Nahe Hand', where: 'neben Verbündeten', text: 'Heilt und schützt direkte Nachbarn 30 % stärker.', ok: null }
  };
  /* Für die Anzeige: Stärke eines Helden auf einem Feld (allies: Felder der anderen Helden auf dem Brett) */
  function posInfo(kind, r, c, allies) {
    const P = POS[AG.HEROES[kind] && AG.HEROES[kind].role];
    if (!P) return null;
    const on = P.ok ? P.ok(r, c) : (allies || []).some(a => Math.max(Math.abs(a.r - r), Math.abs(a.c - c)) === 1);
    return { name: P.name, where: P.where, text: P.text, on, adj: !P.ok };
  }

  const FOE_K = 0.9;
  function foeStats(kind, scale) {
    const b = AG.COMBAT[kind], k = FOE_K * (1 + (scale - 1) * 0.45);
    return { hp: b.hp * k * (b.boss ? 1.3 : 1.6), atk: b.atk * k * (b.boss ? 2.9 : 2.6), def: b.def * (1 + (scale - 1) * 0.25), spd: b.spd };
  }

  /* Gegnerrollen: feste Regeln, die man schon beim Aufstellen auf dem Brett sieht.
     hs: Helden auf dem Brett (r, c, kind) – beim Ziehen auch gedachte Positionen */
  const heroRole = h => (AG.HEROES[h.kind] || {}).role;
  const isTank = h => heroRole(h) === 'tank';
  /* Klingentänzer jagen Rollenträger, Fernkämpfer zuerst Belagerer (null = normale Zielwahl) */
  function huntTarget(u, foes) {
    const hr = heroRole(u), want = hr === 'assassin' ? (e => e.role || bigHunt(e, hr)) : hr === 'ranger' ? (e => RANGER_HUNT.includes(e.role) || bigHunt(e, hr)) : null;
    if (!want) return null;
    let best = null, bd = 1e9;
    for (const e of foes) if (want(e)) { const d = cheb(u, e) + Math.hypot(e.r - u.r, e.c - u.c) * 0.01; if (d < bd) { bd = d; best = e; } }
    return best;
  }
  /* Großangriffe: Klingentänzer jagen jeden Träger, Fernkämpfer die, die aus der Ferne wirken (Bosse nie) */
  const bigHunt = (e, hr) => !!(e.big && !e.boss && AG.BIG[e.big] && (AG.HERO_ANSWER[hr].bigs || []).includes(e.big));
  /* Ziel-Angriffe zählen nach der Aufstellung (r0/c0): Der Gezeichnete steht beim Kampfbeginn fest. Beim Aufstellen sind das die gedachten Plätze. */
  const R0 = h => h.r0 != null ? h.r0 : h.r, C0 = h => h.c0 != null ? h.c0 : h.c;
  /* Ziel-Angriff: der Held in der Spalte des Trägers, bei mehreren der hinterste (Aschenmal) oder der vorderste (front: Fangnetz);
     steht dort keiner, zählt die nächste Spalte */
  function bigTarget(f, hs) {
    const fc = C0(f), v = AG.BIG[f.big] && AG.BIG[f.big].front ? -1 : 1;
    return hs.slice().sort((a, b) => Math.abs(C0(a) - fc) - Math.abs(C0(b) - fc) || (R0(b) - R0(a)) * v || C0(a) - C0(b))[0] || null;
  }
  /* Was ein Großangriff vorhat (für die Anzeige beim Aufstellen und im Kampf): die markierten Felder, die markierte Reihe oder das Ziel */
  function bigPlan(f, hs) {
    const B = AG.BIG[f.big];
    if (!B) return null;
    if (f.bigRows) return { kind: B.kind, row: f.bigRows[(f.bigI || 0) % f.bigRows.length] };
    if (B.kind === 'feld') return { kind: B.kind, cells: f.bigCells || [] };
    if (B.kind === 'ziel') return { kind: B.kind, t: bigTarget(f, hs) };
    return { kind: B.kind };
  }
  /* Feld-Angriffe treffen, wer beim Einschlag dort steht, wo es einschlägt – so, wie man es auf dem Brett sieht (px/py) */
  const bigIn = (p, h) => { const r = Math.round(h.py), c = Math.round(h.px); return p.cells ? p.cells.some(x => x[0] === r && x[1] === c) : r === p.row; };
  /* Bernsteinflut: die Reihe, in der gerade die meisten Helden stehen (bei Gleichstand die mit den zäheren) */
  function bigRow(hs) {
    const top = Math.max(1, ...hs.map(h => h.maxHp || 0)), s = {};
    hs.forEach(h => { const r = Math.round(h.py); s[r] = (s[r] || 0) + 1 + 0.3 * (h.maxHp || 0) / top; });
    const k = Object.keys(s).sort((a, b) => s[b] - s[a] || b - a)[0];
    return k == null ? null : +k;
  }
  /* Schützende Hand: ein Unterstützer direkt daneben halbiert Rollen-Treffer */
  const RANGER_HUNT = ['belagerer', 'brandstifter', 'priester', 'frostweber', 'dieb', 'tintenwerfer', 'sturmrufer', 'totenrufer'];
  const DIRS8 = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
  /* Sturmrufer: die vollste Heldenreihe wird von seiner Seite weggeweht; wer an Wand oder Nachbarn prallt, nimmt Schaden */
  function gustPlan(f, hs, occ) {
    const n = {}; hs.forEach(h => { n[h.r] = (n[h.r] || 0) + 1; });
    const rows = Object.keys(n).map(Number).sort((a, b) => n[b] - n[a] || b - a);
    if (!rows.length) return null;
    const row = rows[0], dir = f.c <= 2 ? 1 : -1, taken = new Set(occ.filter(o => !(o.r === row && hs.includes(o))).map(o => o.r * COLS + o.c)), moves = [];
    hs.filter(h => h.r === row).sort((a, b) => (b.c - a.c) * dir).forEach(h => {
      const c = h.c + dir, ok = c >= 0 && c < COLS && !taken.has(row * COLS + c);
      moves.push({ h, to: ok ? c : h.c, crash: !ok }); taken.add(row * COLS + (ok ? c : h.c));
    });
    return { row, dir, moves };
  }
  /* Strudel: Helden im Umkreis von zwei Feldern werden ein Feld zu ihm gezogen (Verteidiger halten stand) */
  function pullPlan(f, hs, occ) {
    const taken = new Set(occ.map(o => o.r * COLS + o.c)), pulls = [];
    hs.filter(h => cheb(h, f) <= 2 && cheb(h, f) >= 1).sort((a, b) => cheb(a, f) - cheb(b, f)).forEach(h => {
      if (isTank(h)) { pulls.push({ h, hold: true }); return; }
      const r = h.r - Math.sign(h.r - f.r), c = h.c - Math.sign(h.c - f.c), ok = !taken.has(r * COLS + c) && cheb({ r, c }, f) >= 1;
      if (ok) { taken.delete(h.r * COLS + h.c); taken.add(r * COLS + c); }
      pulls.push({ h, r: ok ? r : h.r, c: ok ? c : h.c, stuck: !ok });
    });
    return { pulls };
  }
  /* Seelenbinder: das vorderste Paar direkt nebeneinander stehender Helden (nahe seiner Spalte) */
  function soulPair(f, hs) {
    let best = null, bs = 1e9;
    hs.forEach((a, i) => hs.slice(i + 1).forEach(b => {
      if (cheb(a, b) !== 1) return;
      const s = (a.r + b.r) * 10 + Math.abs(a.c - f.c) + Math.abs(b.c - f.c);
      if (s < bs) { bs = s; best = [a, b]; }
    }));
    return best;
  }
  /* Sturzflieger: der Held mit den wenigsten Nachbarn; hat er einen Nachbarn, fängt der ihn ab */
  function diveTarget(hs) {
    const nb = h => hs.filter(x => x !== h && cheb(x, h) === 1).length;
    const t = hs.slice().sort((a, b) => nb(a) - nb(b) || b.r - a.r || Math.abs(a.c - 2) - Math.abs(b.c - 2))[0];
    return t ? { t, block: nb(t) > 0, guard: hs.find(x => x !== t && cheb(x, t) === 1) || null } : null;
  }
  /* Zauber: alles, was Magier austeilen, und magische Fähigkeiten der Helden */
  const isSpell = (src, o) => src.side === 'hero' && !o.raw && !o.kri && (o.magic || heroRole(src) === 'mage');
  /* erstes Ziel eines Helden ohne Jagd (wie pickTarget beim Kampfbeginn) */
  function firstTarget(u, foes) {
    let best = null, bd = 1e9;
    for (const e of foes) { const d = cheb(u, e) + Math.hypot(e.r - u.r, e.c - u.c) * 0.01; if (d < bd) { bd = d; best = e; } }
    return best;
  }
  const sheltered = (t, hs) => hs.some(x => x !== t && heroRole(x) === 'support' && cheb(x, t) === 1);
  function rolePlan(f, hs, foes) {
    const occ = [...hs, ...(foes || [])];
    if (f.role === 'priester' || f.role === 'tintenwerfer' || f.role === 'totenrufer') return { r: f.r, c: f.c };
    if (f.role === 'frostweber') return { cells: [3, 4, 5, 6].map(r => [r, f.c]) };
    if (f.role === 'fallensteller') return { cells: (f.traps || []).filter(t => t[2]).map(t => [t[0], t[1]]) };
    if (f.role === 'dieb') return { left: f.stealT != null ? f.stealT : STEAL_T };
    if (f.role === 'zwilling') return { mate: (foes || []).find(x => x !== f && x.role === 'zwilling') || null };
    if (f.role === 'sturmrufer') return gustPlan(f, hs, occ);
    if (f.role === 'strudel') return { r: f.r, c: f.c, ...pullPlan(f, hs, occ) };
    if (f.role === 'seelenbinder') { const p = soulPair(f, hs); return p ? { a: p[0], b: p[1] } : null; }
    if (f.role === 'sturzflieger') return diveTarget(hs);
    if (f.role === 'spiegler') return { mages: foes ? hs.filter(h => heroRole(h) === 'mage' && firstTarget(h, foes) === f) : [] };
    if (f.role === 'meuchler') {
      if (!hs.length) return null;
      // seine Spalte – ist sie leer, die nächste mit Helden
      let col = f.c;
      if (!hs.some(h => h.c === col)) col = hs.slice().sort((a, b) => Math.abs(a.c - f.c) - Math.abs(b.c - f.c) || a.c - b.c)[0].c;
      const inCol = hs.filter(h => h.c === col), tanks = inCol.filter(isTank).sort((a, b) => a.r - b.r);
      return tanks.length ? { t: tanks[0], block: true } : { t: inCol.sort((a, b) => b.r - a.r)[0], block: false };
    }
    if (f.role === 'rammbock') {
      const col = hs.filter(h => h.c === f.c && h.r > f.r).sort((a, b) => a.r - b.r), t = col[0] || null, block = !!t && isTank(t);
      // die Wucht trifft auch alle dahinter, bis ein Verteidiger sie auffängt
      const also = []; if (t && !block) for (const h of col.slice(1)) { if (isTank(h)) break; also.push(h); }
      return { t, block, end: t ? t.r - 1 : ROWS - 1, also };
    }
    if (f.role === 'brandstifter') {
      // feste Brandfelder auf deiner Seite; zeigt, wer dort steht
      const cells = f.fireCells || [];
      return { cells, hit: hs.filter(h => cells.some(([r, c]) => h.r === r && h.c === c)) };
    }
    if (f.role === 'belagerer') {
      const n = {}; hs.forEach(h => { n[h.r] = (n[h.r] || 0) + 1; });
      const rows = Object.keys(n).map(Number).sort((a, b) => n[b] - n[a] || b - a);
      return rows.length ? { row: rows[0], n: n[rows[0]] } : null;
    }
    return null;
  }

  function Sim(units, snap) {
    this.units = units; this.time = 0; this.proj = []; this.timers = []; this.hazards = []; this.events = []; this.over = null; this.kr = null;
    const heroes = units.filter(u => u.side === 'hero');
    this.traits = traitCounts(heroes.map(h => h.kind));
    const on = {}; this.traits.forEach(t => { if (t.tier) on[t.id] = t.tier; });
    this.on = on;
    if (snap) return;
    heroes.forEach(h => {
      const has = t => on[t] && h.traits.includes(t);
      if (has('grenzlaeufer')) h.spd *= 1 + tv(on, 'grenzlaeufer');
      if (has('eisenklan')) { h.maxHp *= 1 + tv(on, 'eisenklan'); h.hp = h.maxHp; }
      if (has('lunari') && h.maxMana) h.mana = Math.min(h.maxMana - 1, h.mana + tv(on, 'lunari'));
      if (has('schuetze')) h.atk *= 1 + tv(on, 'schuetze');
      if (has('klinge')) h.crit += tv(on, 'klinge');
      if (on.waechter && h.r >= ROWS - 2) h.def += tv(on, 'waechter');
      const role = (AG.HEROES[h.kind] || {}).role, ps = POS[role];
      if (ps && ps.ok && ps.ok(h.r, h.c)) {
        if (role === 'tank') { h.guard = true; h.maxHp *= 1.2; h.hp = h.maxHp; }
        else if (role === 'assassin') h.crit += 0.15;
        else h.atk *= 1.15;
      }
      if (role === 'support') h.nearHand = true;
      const K = h.perks || {};
      if (K.fullMana && h.maxMana) h.mana = h.maxMana;
      if (K.startShield) h.shield += h.maxHp * K.startShield;
    });
    // Gegner-Eigenschaften, die von Anfang an wirken
    units.forEach(u => {
      if (!u.aff || u.affOn) return;
      u.affOn = 1;
      if (u.aff.includes('eisenhaut')) u.shield += u.maxHp * 0.3;
      if (u.aff.includes('flink')) { u.spd *= 1.3; u.fast = 1.3; }
      if (u.aff.includes('lebensraub')) u.ls = (u.ls || 0) + 0.25;
    });
    this.abilStart();
    this.talentsStart(heroes);
    heroes.forEach(h => { if (h.sf) this.sfStart(h); if (h.fd) { this.fdHorn(h); if (h.shield > 0) this.fdShield(h, h.shield); } });
    // Kristalle: je Kristall eine Uhr für alle seine Träger (siehe „Kristalle“ weiter unten)
    heroes.forEach(h => { for (const k in h.fd) { const f = h.fd[k]; if (f.every) (this.kr = this.kr || {})[k] = this.kr[k] || Object.assign({ k: f.k, id: f.id, s: f.s, every: f.every, t: 0, last: -9, n: 0 }, f.x2 ? { x2: 1 } : null); } });
  }
  const has = (u, a) => !!(u.aff && u.aff.includes(a));
  const ABIL_T = { mend: 4, bulwark: 6, lure: 7, weave: 6, clock: 8 };   // Takt der wiederkehrenden Fähigkeiten (Sekunden)

  const P = Sim.prototype;
  /* Talente, die zu Kampfbeginn wirken */
  P.talentsStart = function (heroes) {
    const foes = this.units.filter(x => x.side === 'foe' && x.alive);
    heroes.filter(h => h.tal && !h.bench).forEach(h => {
      if (h.tal === 'bram') {
        foes.slice().sort((a, b) => cheb(a, h) - cheb(b, h)).slice(0, 2).forEach(e => { e.stun = Math.max(e.stun, 1.5); });
        this.emit({ t: 'shout', u: h, text: 'Wurzelgriff' });
      }
      if (h.tal === 'lumi') { this.emit({ t: 'shout', u: h, text: 'Lichtschild' }); }
      if (h.tal === 'lumi') heroes.filter(a => a !== h && !a.bench && cheb(a, h) === 1).forEach(a => this.shieldUp(h, a, a.maxHp * 0.15));
      if (h.tal === 'rhen' && foes.length) {
        // hinter die gegnerische Reihe: freies Feld neben dem hintersten Gegner
        const back = foes.slice().sort((a, b) => a.r - b.r)[0];
        const occ = new Set(this.units.filter(x => x.alive && !x.bench).map(x => x.r * COLS + x.c)), spots = [];
        for (let r = 0; r < HERO_ROW; r++) for (let c = 0; c < COLS; c++) if (!occ.has(r * COLS + c) && cheb({ r, c }, back) === 1) spots.push({ r, c, d: r + Math.abs(c - back.c) * 0.1 });
        const sp = spots.sort((a, b) => a.d - b.d)[0];
        if (sp) { h.r = sp.r; h.c = sp.c; h.px = sp.c; h.py = sp.r; h.target = back; this.fx('rune', h, { h: 0.02, s: 1.2, dur: 0.7, flat: true }); this.emit({ t: 'shout', u: h, text: 'Schattenschritt' }); }
      }
    });
  };
  /* Angeborene Fähigkeiten der Gegner zu Kampfbeginn */
  P.abilStart = function () {
    this.units.filter(u => u.ab && u.alive && !u.bench).forEach(u => {
      if (ABIL_T[u.ab]) u.abT = ABIL_T[u.ab] * 0.6;
      if (u.fly) u.fast = (u.fast || 1) * 1.4;
      if (u.ab === 'mimic') u.sleep = true;
      if (u.ab === 'blink') {
        // hinter die Helden: freies Feld neben dem hintersten Helden
        const hs = this.units.filter(x => x.alive && x.side !== u.side && !x.bench);
        if (!hs.length) return;
        const back = hs.slice().sort((a, b) => b.r - a.r || Math.abs(a.c - u.c) - Math.abs(b.c - u.c))[0];
        const occ = new Set(this.units.filter(x => x.alive && !x.bench).map(x => x.r * COLS + x.c)), spots = [];
        for (let r = HERO_ROW; r < ROWS; r++) for (let c = 0; c < COLS; c++)
          if (!occ.has(r * COLS + c) && cheb({ r, c }, back) <= 2) spots.push({ r, c, d: cheb({ r, c }, back) - r * 0.3 + Math.abs(c - u.c) * 0.1 });
        const sp = spots.sort((a, b) => a.d - b.d)[0];
        if (sp) { u.r = sp.r; u.c = sp.c; u.px = sp.c; u.py = sp.r; u.target = back; this.fx('rune', u, { h: 0.02, s: 1.1, dur: 0.7, flat: true }); }
      }
    });
    this.roleStart();
    this.bigStart();
    if (this.units.some(u => u.ab === 'blink' && u.alive && u.r >= HERO_ROW)) this.emit({ t: 'shout', u: this.units.find(u => u.ab === 'blink' && u.r >= HERO_ROW), text: 'Irrweg', col: AG.FOE_ABIL.blink.color });
  };
  /* Rollen zu Kampfbeginn: Meuchler springt, Rammbock stürmt, Belagerer lädt */
  P.roleStart = function () {
    const hs = this.units.filter(x => x.alive && x.side === 'hero' && !x.bench);
    this.units.filter(u => u.role && u.alive && !u.bench && u.side === 'foe').forEach(u => {
      const p = rolePlan(u, hs);
      if (u.role === 'belagerer') { u.siegeT = 3; return; }
      if (u.role === 'brandstifter') { u.fireT = 1.2; u.fireAcc = 0; return; }
      if (u.role === 'priester') { u.healT = 4; return; }
      if (u.role === 'frostweber') { this.emit({ t: 'shout', u, text: 'Frostweber!', col: AG.FOE_ROLES.frostweber.color }); return; }
      if (u.role === 'dieb') { u.stealT = STEAL_T; return; }
      if (u.role === 'sturmrufer') { u.gustT = 3; return; }
      if (u.role === 'strudel') { u.pullT = 4; return; }
      if (u.role === 'totenrufer') { u.raise = 1; return; }
      if (u.role === 'seelenbinder') {
        if (p && p.a && p.b) { p.a.soul = p.b; p.b.soul = p.a; p.a.soulSrc = p.b.soulSrc = u; this.emit({ t: 'shout', u, text: 'Seelenband!', col: AG.FOE_ROLES.seelenbinder.color }); }
        return;
      }
      if (!p || ((u.role === 'meuchler' || u.role === 'sturzflieger') && !p.t)) return;
      if (u.role === 'meuchler' || u.role === 'sturzflieger') {
        // Landefeld: beim Beschützer davor, sonst hinter dem Ziel; erst dieselbe Spalte
        const t = p.t, occ = new Set(this.units.filter(x => x.alive && !x.bench && x !== u).map(x => x.r * COLS + x.c)), spots = [];
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          const d = cheb({ r, c }, t);
          if (d < 1 || d > 2 || occ.has(r * COLS + c)) continue;
          spots.push({ r, c, s: d * 10 + (p.block ? (r < t.r ? 0 : 3) : (r > t.r ? 0 : r === t.r ? 1 : 3)) + Math.abs(c - t.c) * 1.5 });
        }
        const sp = spots.sort((a, b) => a.s - b.s)[0];
        if (!sp) return;
        const dive = u.role === 'sturzflieger';
        u.r = sp.r; u.c = sp.c; u.fix = dive && p.block && p.guard ? p.guard : t; u.ambush = dive && p.block ? 0 : 1; u.dash = 1; u.fast0 = u.fast || 1; u.fast = 5;
        this.fx('rune', u, { h: 0.02, s: 1, dur: 0.6, flat: true });
        // im Kampfplan: nach dem Sprung kurz im Schatten (nicht zu treffen)
        if (u.plan && !dive && !p.block) u.phaseT = u.shadeT = this.time + AG.PLAN_FX.shade;
        this.emit({ t: 'shout', u, text: p.block ? 'Abgefangen!' : dive ? 'Sturzflug!' : 'Meuchler!', col: AG.FOE_ROLES[u.role].color });
      } else if (u.role === 'rammbock') {
        u.r = p.end; u.ramT = p.t; u.dash = 1; u.fast0 = u.fast || 1; u.fast = 4;
        if (p.t) { u.fix = p.t; p.t.stun = Math.max(p.t.stun, 0.6); }   // das Ziel steht wie angewurzelt
        this.emit({ t: 'shout', u, text: 'Rammbock!', col: AG.FOE_ROLES.rammbock.color });
      }
    });
  };
  P.shelter = function (t) {
    if (t.side !== 'hero' || !sheltered(t, this.units.filter(x => x.alive && x.side === 'hero' && !x.bench))) return 1;
    if (!(t.shelSaid > this.time)) { t.shelSaid = this.time + 2; this.emit({ t: 'shout', u: t, text: 'Schützende Hand', col: '#5fcf7a' }); }
    return 0.5;
  };
  /* Rammbock kommt an: umrennen, abgeblockt oder gegen die Wand */
  P.ram = function (u) {
    const t = u.ramT; u.ramT = null;
    if (t && t.alive && cheb(u, t) <= 1) {
      if (isTank(t)) {
        this.damage(u, t, u.atk * 0.4); u.stun = Math.max(u.stun, 3); this.damage(t, u, t.atk * 1.5);
        this.fx('impact', t, { s: 1.3, dur: 0.4 }); this.emit({ t: 'shake', v: 3 });
        this.emit({ t: 'shout', u: t, text: 'Abgeblockt!', col: '#6aa8ff' });
      } else {
        this.damage(u, t, t.maxHp * (u.plan ? AG.PLAN_FX.ram : 0.45) * this.shelter(t), { raw: true, noCrit: true }); t.stun = Math.max(t.stun, u.plan ? AG.PLAN_FX.ramStun : 2.5);
        this.fx('impact', t, { s: 1.6, dur: 0.45 }); this.emit({ t: 'shake', v: 6 });
        this.emit({ t: 'shout', u: t, text: 'Umgerannt!', col: AG.FOE_ROLES.rammbock.color });
        // Wucht: wer dahinter in der Spalte steht, wird mitgerissen (ein Verteidiger fängt sie auf)
        const hs = this.units.filter(h => h.alive && !h.bench && h.side === t.side && h.c === t.c && h.r > t.r).sort((a, b) => a.r - b.r);
        for (const h of hs) {
          if (isTank(h)) { this.emit({ t: 'shout', u: h, text: 'Aufgefangen', col: '#6aa8ff' }); break; }
          this.damage(u, h, h.maxHp * (u.plan ? AG.PLAN_FX.ram : 0.45) * 0.5 * this.shelter(h), { raw: true, noCrit: true }); h.stun = Math.max(h.stun, 1.5);
          this.fx('impact', h, { s: 1.1, dur: 0.35 });
        }
      }
    } else if (!t) {
      u.stun = Math.max(u.stun, 4); this.fx('impact', u, { h: 0.6, s: 1.2, dur: 0.4 }); this.emit({ t: 'shake', v: 3 });
      this.emit({ t: 'shout', u, text: 'Gegen die Wand!', col: AG.FOE_ROLES.rammbock.color });
    }
    u.fix = null;
  };
  /* Belagerer: kündigt die Reihe mit den meisten Helden an und beschießt sie */
  /* Brandstifter: seine Felder brennen, solange er lebt – wer darauf steht, verliert 10 % Leben pro Sekunde */
  P.fireTick = function (u, dt) {
    if (u.fireT > 0) { u.fireT -= dt; if (u.fireT <= 0) { this.anim(u, 'attack', 0.5); this.emit({ t: 'shout', u, text: 'Brandstifter!', col: AG.FOE_ROLES.brandstifter.color }); } return; }
    u.fireAcc += dt;
    if (u.fireAcc < 0.5) return;
    const k = u.fireAcc; u.fireAcc = 0;
    this.enemiesOf(u).filter(h => !h.bench && !(h.riseT > this.time) && u.fireCells.some(([r, c]) => Math.round(h.py) === r && Math.round(h.px) === c))
      .forEach(h => { this.damage(u, h, h.maxHp * 0.1 * k * this.shelter(h), { raw: true, noCrit: true, guarded: true }); });
  };
  const STEAL_T = 15;
  /* Fallensteller: wer auf eine scharfe Falle tritt, sitzt fest (Verteidiger treten sie einfach los) */
  P.trapTick = function (u) {
    for (const tr of u.traps) {
      if (!tr[2]) continue;
      const h = this.units.find(x => x.alive && !x.bench && x.side !== u.side && Math.round(x.py) === tr[0] && Math.round(x.px) === tr[1] && !(x.riseT > this.time));
      if (!h) continue;
      tr[2] = 0;
      this.fx('shard', h, { s: 1, dur: 0.5 });
      if (isTank(h)) { this.emit({ t: 'shout', u: h, text: 'Losgetreten', col: '#5fcf7a' }); continue; }
      this.damage(u, h, h.maxHp * (u.plan ? AG.PLAN_FX.trap : 0.12) * this.shelter(h), { raw: true, noCrit: true, guarded: true });
      h.stun = Math.max(h.stun, u.plan ? AG.PLAN_FX.trapStun : 3); h.wind = null;
      h.preyT = this.time + h.stun + 1.5;   // wer festsitzt, wird zur Beute
      this.emit({ t: 'shout', u: h, text: 'Falle!', col: AG.FOE_ROLES.fallensteller.color });
    }
  };
  /* Dieb: lebt er nach 15 s noch, flieht er mit Sternfunken */
  P.stealTick = function (u, dt) {
    u.stealT -= dt;
    if (u.stealT > 0) return;
    u.stealT = 0; u.fled = 1; u.alive = false; u.hp = 0; u.shield = 0; u.wind = null; u.hidden = true;
    this.fx('shard', u, { s: 1.3, dur: 0.6 });
    this.emit({ t: 'steal', u, n: 3 });
    this.emit({ t: 'shout', u, text: 'Gestohlen! −3', col: AG.FOE_ROLES.dieb.color });
  };
  /* Sturmrufer: alle 7 s eine Böe über die vollste Reihe (1,3 s vorher angesagt) */
  P.gustTick = function (u, dt) {
    u.gustT -= dt;
    const hs = this.units.filter(x => x.alive && x.side !== u.side && !x.bench && !(x.riseT > this.time));
    if (u.gustRow == null && u.gustT <= 1.3) {
      const p = gustPlan(u, hs, this.units.filter(x => x.alive && !x.bench));
      if (!p) { u.gustT = 2; return; }
      u.gustRow = p.row; u.gustDir = p.dir; u.gustAt = this.time + Math.max(0, u.gustT);
    }
    if (u.gustT > 0) return;
    const row = u.gustRow; u.gustRow = null; u.gustT = 7;
    const p = gustPlan(u, hs.filter(h => h.r === row), this.units.filter(x => x.alive && !x.bench));
    this.anim(u, 'skill', 0.6);
    if (!p) return;
    p.moves.forEach(m => {
      const h = m.h;
      if (m.crash) {
        this.damage(u, h, h.maxHp * 0.12 * this.shelter(h), { raw: true, noCrit: true });
        h.stun = Math.max(h.stun, 1.5); this.fx('impact', h, { s: 1.2, dur: 0.4 });
      } else { h.c = m.to; h.target = null; h.retarget = 0; h.wind = null; h.dash = 1; h.fast0 = h.fast || 1; h.fast = 4; }
    });
    this.emit({ t: 'shake', v: 3 });
    if (!u.abSaid) { u.abSaid = 1; this.emit({ t: 'shout', u, text: 'Sturmböe!', col: AG.FOE_ROLES.sturmrufer.color }); }
  };
  /* Strudel: alle 8 s zieht er Helden im Umkreis von zwei Feldern ein Feld zu sich */
  P.pullTick = function (u, dt) {
    u.pullT -= dt;
    if (u.pullT > 0) return;
    u.pullT = 8;
    const hs = this.units.filter(x => x.alive && x.side !== u.side && !x.bench && !(x.riseT > this.time));
    const p = pullPlan(u, hs, this.units.filter(x => x.alive && !x.bench));
    this.anim(u, 'skill', 0.6); this.fx('rune', u, { h: 0.02, s: 2.6, dur: 0.9, flat: true });
    p.pulls.forEach(m => {
      const h = m.h;
      if (m.hold) { this.emit({ t: 'shout', u: h, text: 'Hält stand', col: '#5fcf7a' }); return; }
      this.damage(u, h, h.maxHp * 0.08, { raw: true, noCrit: true });
      h.stun = Math.max(h.stun, 0.6);
      if (!m.stuck) { h.r = m.r; h.c = m.c; h.target = null; h.retarget = 0; h.wind = null; h.dash = 1; h.fast0 = h.fast || 1; h.fast = 4; }
    });
    if (p.pulls.length && !u.abSaid) { u.abSaid = 1; this.emit({ t: 'shout', u, text: 'Strudel!', col: AG.FOE_ROLES.strudel.color }); }
  };
  /* Frostweber: Helden in seiner Spalte (vom Niemandsland an) sind eingefroren und werden langsamer */
  P.iced = function (u) {
    if (u.side !== 'hero') return false;
    return this.units.some(x => x.alive && x.role === 'frostweber' && x.c === u.c && u.r >= 3);
  };
  /* Tintenwerfer: in seine Wolke (direkt um ihn herum) sehen Fernkämpfer nicht hinein – außer Fernkämpfer mit scharfem Auge */
  P.inked = function (e) {
    return e.side === 'foe' && this.units.some(x => x.alive && x.role === 'tintenwerfer' && x.side === e.side && cheb(x, e) <= 1);
  };
  /* Priester: heilt alle 4 s sich und alle Verbündeten in seinem Kreis (direkt um ihn herum) um 10 % */
  P.prayTick = function (u, dt) {
    u.healT -= dt;
    if (u.healT > 0) return;
    u.healT = 4;
    this.anim(u, 'skill', 0.6);
    const fr = this.units.filter(x => x.alive && !x.bench && x.side === u.side && cheb(x, u) <= 1 && !(x.riseT > this.time));
    fr.forEach(x => { this.heal(u, x, x.maxHp * 0.1, true); this.fx('heal', x, { s: 1, dur: 0.8, rise: true }); });
    this.fx('rune', u, { h: 0.02, s: 2.2, dur: 0.9, flat: true });
    if (!u.abSaid) { u.abSaid = 1; this.emit({ t: 'shout', u, text: 'Priester!', col: AG.FOE_ROLES.priester.color }); }
  };
  P.siegeTick = function (u, dt) {
    u.siegeT -= dt;
    if (u.siegeRow == null && u.siegeT <= 1.3) {
      const p = rolePlan(u, this.units.filter(x => x.alive && x.side !== u.side && !x.bench));
      if (!p) { u.siegeT = 2; return; }
      u.siegeRow = p.row; u.siegeAt = this.time + Math.max(0, u.siegeT);
    }
    if (u.siegeT > 0) return;
    const row = u.siegeRow; u.siegeRow = null; u.siegeT = 5;
    if (row == null) return;
    this.anim(u, 'attack', 0.5);
    // je voller die Reihe, desto härter trifft es jeden darin
    const hit = this.enemiesOf(u).filter(h => !h.bench && h.r === row);
    hit.forEach(h => { this.damage(u, h, h.maxHp * 0.07 * hit.length * this.shelter(h), { raw: true, noCrit: true }); this.fx('impact', h, { s: 1.3, dur: 0.4 }); });
    this.emit({ t: 'shake', v: 4 });
    if (!u.abSaid) { u.abSaid = 1; this.emit({ t: 'shout', u, text: 'Belagerer!', col: AG.FOE_ROLES.belagerer.color }); }
  };
  /* ---------- Großangriffe: Gegner mit Uhr ---------- */
  P.bigStart = function () {
    const car = this.units.filter(u => u.big && AG.BIG[u.big] && u.alive && !u.bench && u.side === 'foe');
    if (!car.length) return;
    // Plätze aus der Aufstellung merken (für Ziel-Angriffe)
    this.units.filter(u => !u.bench).forEach(u => { if (u.r0 == null) { u.r0 = u.r; u.c0 = u.c; } });
    car.forEach(u => { u.bigT = u.bigMax = u.bigFirst || AG.BIG_K.first; u.bigN = 0; u.bigI = 0; u.bigSt = u.stun; if (AG.BIG[u.big].arm) this.armUp(u); });
  };
  /* Kristallpanzer: ein Schild, der nur steht, solange die Uhr läuft (bigArm = was von ihm noch übrig ist, bigArm0 = sein voller Wert) */
  P.armUp = function (u) { u.bigArm0 = u.maxHp * AG.BIG[u.big].arm; u.bigArm = u.bigArm0; u.shield += u.bigArm; };
  P.armOff = function (u, rest) { u.shield = Math.max(0, u.shield - u.bigArm); u.bigArm = 0; u.bigDue = null; u.bigT = null; u.bigRest = rest; };
  P.armBreak = function (u) {
    const B = AG.BIG[u.big];
    this.armOff(u, B.broken); u.bigBroke = (u.bigBroke || 0) + 1;
    u.stun = u.bigSt = Math.max(u.stun, B.daze); u.wind = null;
    this.emit({ t: 'armor', u, broke: 1 }); this.emit({ t: 'shake', v: 6 });
    this.emit({ t: 'shout', u, text: 'Zersplittert!', col: AG.BIG_KIND[B.kind].color, big: 1 });
  };
  /* Die Uhr läuft ab, der Name erscheint, kurz darauf wirkt der Angriff; dann lädt die Uhr neu.
     Betäubte Gegner zählen nicht weiter (bigTick läuft nur, wenn sie handeln können). */
  P.bigTick = function (u, dt) {
    const K = AG.BIG_K, B = AG.BIG[u.big];
    // Pause ohne Panzer: Danach wächst er neu, und mit ihm läuft die Uhr
    if (u.bigRest != null) {
      if ((u.bigRest -= dt) > 0) return;
      u.bigRest = null; u.bigT = u.bigMax = K.every; this.armUp(u);
      this.anim(u, 'skill', 0.6); this.emit({ t: 'armor', u });
      return;
    }
    if (u.bigDue != null) {
      if ((u.bigDue -= dt) > 0) return;
      u.bigDue = null; u.bigT = u.bigMax = K.every;
      this.bigHit(u, B);
      return;
    }
    u.bigT -= dt * (B.haste && u.hp < u.maxHp * 0.5 ? B.haste : 1);
    if (u.bigT > 0) return;
    u.bigT = 0; u.bigDue = K.cast; u.bigN++;
    this.anim(u, 'skill', 0.7);
    this.emit({ t: 'shout', u, text: B.name + '!', col: AG.BIG_KIND[B.kind].color, big: 1 });
  };
  /* Stören: Fähigkeiten der Helden und Betäubungen werfen die Uhr zurück – nie über eine volle Uhr hinaus, höchstens einmal je K.lock Sekunden */
  P.disturb = function (u) {
    const K = AG.BIG_K;
    if (!u.alive || u.bigT == null || u.bigDue != null || u.bigLock > this.time) return;
    u.bigLock = this.time + K.lock;
    const was = u.bigT;
    u.bigT = Math.min(u.bigMax, u.bigT + K.back);
    if (u.bigT - was > 0.05) this.emit({ t: 'disturb', u, v: u.bigT - was });
  };
  P.bigHit = function (u, B) {
    const all = this.enemiesOf(u).filter(h => !h.bench && !(h.riseT > this.time)), hs = all.filter(h => h.r0 != null);
    const col = AG.BIG_KIND[B.kind].color, p = bigPlan(u, hs);
    // Wächterauge: Wen es schützt, den verfehlt der Großangriff – so oft, wie es Sterne hat. Dabei bekommen alle Helden
    // einen Schild (je Großangriff einmal, egal wie viele Träger er getroffen hätte)
    let up = 0;
    const ward = h => {
      const s = fdOf(h, 'ward');
      if (!s || s.used >= s.ward) return false;
      s.used++; if (B.dmg) s.gb += h.maxHp * B.dmg;
      if (s.wardUp && !up++) this.alliesOf(h).filter(x => !x.bench).forEach(x => { const s0 = x.shield; this.shieldUp(h, x, x.maxHp * s.wardUp); s.gs += x.shield - s0; });
      this.fx('shard', h, { h: 0.45, s: 0.8, dur: 0.4 }); this.fdFire(h, s, { text: AG.FINDS[s.id].word });
      return true;
    };
    if (B.kind === 'feld') p.hit = all.filter(h => bigIn(p, h) && !ward(h));
    if (u.bigRows) {
      // Bernsteinflut: Wer in der markierten Reihe steht, erstarrt. Danach markiert der Wächter die Reihe, in der jetzt die meisten stehen.
      p.hit.forEach(h => {
        h.stun = Math.max(h.stun, B.stun); h.wind = null;
        if (B.dmg) this.damage(u, h, h.maxHp * B.dmg, { raw: true, noCrit: true });
        this.fx('shard', h, { h: 0.15, s: 1.1, dur: 0.6, rot: -Math.PI / 2 });
        this.fx('impact', h, { h: 0.1, s: 1.1, dur: 0.4 });
        this.emit({ t: 'shout', u: h, text: 'Versiegelt', col });
      });
      this.emit({ t: 'bighit', u, hit: p.hit, row: p.row });
      const next = bigRow(all.filter(h => h.alive));
      u.bigRows = [next == null ? p.row : next]; u.bigI = 0;
      this.emit({ t: 'shake', v: 7 });
    } else if (B.kind === 'feld') {
      // Funkenregen: trifft alle, die auf einem der markierten Felder stehen
      // Eiszapfen: dasselbe für eine ganze Spalte, dazu friert ein, wen es trifft
      p.hit.forEach(h => {
        this.fx('impact', h, { h: 0.1, s: 1.2, dur: 0.45 }); this.damage(u, h, h.maxHp * B.dmg, { raw: true, noCrit: true });
        if (B.stun && h.alive) { h.stun = Math.max(h.stun, B.stun); h.wind = null; h.iceT = this.time + B.stun; this.emit({ t: 'shout', u: h, text: B.word, col: '#8fdcff' }); }
      });
      this.emit({ t: 'bighit', u, hit: p.hit });
      this.emit({ t: 'shake', v: 5 });
    } else if (B.kind === 'panzer') {
      // Kristallsturm: Der Panzer hat gehalten – er birst nach außen und trifft alle Helden
      const hit = all.filter(h => !ward(h));
      this.armOff(u, B.rest);
      this.emit({ t: 'armor', u, storm: 1 }); this.emit({ t: 'bighit', u, hit });
      hit.forEach(h => { this.fx('shard', h, { h: 0.45, s: 1.1, dur: 0.5 }); this.fx('impact', h, { h: 0.3, s: 1.2, dur: 0.45 }); this.damage(u, h, h.maxHp * B.dmg, { raw: true, noCrit: true }); });
      this.emit({ t: 'shake', v: 9 });
    } else if (B.kind === 'ziel') {
      const t = bigTarget(u, hs);
      if (!t) return;
      if (ward(t)) { this.emit({ t: 'bighit', u, hit: [] }); return; }
      if (B.net) {
        // Fangnetz: Der Gefangene kann nichts tun, bis das Netz zerfällt
        t.stun = Math.max(t.stun, B.net); t.netT = this.time + B.net; t.wind = null;
        this.fx('impact', t, { h: 0.3, s: 1, dur: 0.4 });
        this.emit({ t: 'shout', u: t, text: B.word, col });
        this.emit({ t: 'bighit', u, hit: [t] });
        return;
      }
      // Aschenmal: der Gezeichnete zieht alle Gegner auf sich (pickTarget), bis das Mal verblasst
      t.markT = this.time + B.mark;
      this.alliesOf(u).forEach(a => { a.retarget = 0; });
      this.fx('rune', t, { h: 0.02, s: 1.1, dur: 0.7, flat: true });
      this.emit({ t: 'shout', u: t, text: 'Gezeichnet', col });
      this.emit({ t: 'bighit', u, hit: [t] });
    } else if (B.kind === 'ruf') {
      this.howlT = this.time + B.dur; this.howlK = B.atk;
      // Wächterauge: Wen es schützt, den lässt das Geheul kalt – gegen ihn schlagen die Gegner so lange nicht härter zu (fdWT)
      hs.forEach(h => { if (ward(h)) h.fdWT = this.howlT; });
      this.alliesOf(u).filter(a => !a.bench).forEach(a => this.fx('levelup', a, { s: a === u ? 1.5 : 1, dur: 0.6 }));
      this.emit({ t: 'bighit', u });
      this.emit({ t: 'shake', v: 4 });
    }
  };
  /* Wiederkehrende Fähigkeiten: Heilsporen und Aschenwall */
  P.abilTick = function (u, dt) {
    if ((u.abT -= dt) > 0) return;
    u.abT = ABIL_T[u.ab];
    const al = this.alliesOf(u);
    if (u.ab === 'mend') {
      const a = al.filter(x => x.hp < x.maxHp * 0.95 && cheb(x, u) <= 3).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
      if (!a) { u.abT = 1; return; }
      this.heal(u, a, a.maxHp * 0.12);
      this.fx('heal', a, { s: 1.1, dur: 0.8, rise: true });
      this.anim(u, 'attack', 0.5);
      if (!u.abSaid) { u.abSaid = 1; this.emit({ t: 'shout', u, text: AG.FOE_ABIL.mend.name, col: AG.FOE_ABIL.mend.color }); }
    } else if (u.ab === 'bulwark') {
      const ns = al.filter(x => x !== u && cheb(x, u) === 1);
      if (!ns.length) { u.abT = 1; return; }
      ns.forEach(x => { x.shield = Math.min(x.maxHp * 0.3, x.shield + x.maxHp * 0.12); this.fx('rune', x, { h: 0.02, s: 0.9, dur: 0.6, flat: true }); });
      if (!u.abSaid) { u.abSaid = 1; this.emit({ t: 'shout', u, text: AG.FOE_ABIL.bulwark.name, col: AG.FOE_ABIL.bulwark.color }); }
    } else if (u.ab === 'lure') {
      // Köderlicht: der hinterste Held wird auf ein freies Feld direkt vor den Anglerfisch gezogen
      const hs = this.enemiesOf(u).filter(h => !h.bench && !h.boss && cheb(h, u) >= 2);
      const occ = new Set(this.units.filter(x => x.alive && !x.bench).map(x => x.r * COLS + x.c)), spots = [];
      for (let r = u.r - 1; r <= u.r + 1; r++) for (let c = u.c - 1; c <= u.c + 1; c++)
        if (r >= 0 && r < ROWS && c >= 0 && c < COLS && !occ.has(r * COLS + c)) spots.push({ r, c, d: Math.abs(r - (u.r + (u.side === 'foe' ? 1 : -1))) + Math.abs(c - u.c) * 0.5 });
      const h = hs.sort((a, b) => (u.side === 'foe' ? b.r - a.r : a.r - b.r) || cheb(b, u) - cheb(a, u))[0], sp = spots.sort((a, b) => a.d - b.d)[0];
      if (!h || !sp) { u.abT = 1.5; return; }
      h.r = sp.r; h.c = sp.c; h.stun = Math.max(h.stun, 0.6); h.target = u;
      this.fx('rune', h, { h: 0.02, s: 1, dur: 0.6, flat: true });
      this.anim(u, 'attack', 0.5);
      this.emit({ t: 'shout', u, text: AG.FOE_ABIL.lure.name, col: AG.FOE_ABIL.lure.color });
    } else if (u.ab === 'weave') {
      // Schattenfaden: der am stärksten bedrängte Verbündete und sein nächster Nachbar teilen sich den Schaden
      const al2 = al.filter(x => !x.bench && !(x.linkT > this.time));
      const a = al2.slice().sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
      const b = a && al2.filter(x => x !== a).sort((x, y) => cheb(x, a) - cheb(y, a))[0];
      if (!a || !b) { u.abT = 1.5; return; }
      [a, b].forEach((x, i) => { x.link = i ? a : b; x.linkT = this.time + 5; this.fx('rune', x, { h: 0.02, s: 0.9, dur: 0.6, flat: true }); });
      this.anim(u, 'attack', 0.5);
      this.say(u, 'weave');
    } else if (u.ab === 'clock') {
      // Uhrwerk: raubt allen Helden einen Teil ihres Manas
      const hs = this.enemiesOf(u).filter(h => !h.bench && h.maxMana);
      if (!hs.length) { u.abT = 2; return; }
      hs.forEach(h => { h.mana = Math.max(0, h.mana - h.maxMana * 0.15); this.fx('rune', h, { h: 0.02, s: 0.8, dur: 0.5, flat: true }); });
      this.fx('levelup', u, { s: 1.2, dur: 0.6 });
      this.anim(u, 'attack', 0.5);
      this.say(u, 'clock');
    }
  };
  /* Giftpfütze auf ein Feld legen (gleiches Feld wird nur aufgefrischt) */
  P.puddle = function (src, r, c, dps, dur) {
    const old = this.hazards.find(z => z.r === r && z.c === c);
    if (old) { old.t = Math.max(old.t, dur); old.dps = Math.max(old.dps, dps); old.src = src; return; }
    this.hazards.push({ r, c, t: dur, dur, dps, src, side: src.side, acc: 0 });
  };
  /* Nachwachsen: ein neuer Kopf heilt etwas und macht stärker */
  P.regrow = function (u) {
    u.atk *= 1.12; this.heal(u, u, u.maxHp * 0.08, true);
    this.fx('levelup', u, { s: 1.6, dur: 0.8 }); this.fx('leaves', u, { h: 0.8, s: 1.3, dur: 0.7 });
    this.emit({ t: 'shout', u, text: 'Neuer Kopf!', col: AG.FOE_ABIL.regrow.color });
  };
  /* Teilung: zwei kleine Schlicke an freien Feldern nahe dem besiegten */
  P.split = function (u) {
    const occ = new Set(this.units.filter(x => x.alive).map(x => x.r * COLS + x.c)), spots = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const d = Math.max(Math.abs(r - u.r), Math.abs(c - u.c));
      if (!occ.has(r * COLS + c) && d <= 1) spots.push({ r, c, d: d + Math.random() * 0.3 });
    }
    spots.sort((a, b) => a.d - b.d).slice(0, 2).forEach(p => {
      const st = Object.assign({}, u.stats, { hp: u.maxHp * 0.35, atk: u.atk * 0.6 });
      const m = makeUnit({ kind: u.kind, side: u.side, r: p.r, c: p.c, stats: st, size: u.size * 0.68 });
      m.ab = null; m.summoned = true; m.cd = 0.5; m.px = u.px; m.py = u.py;
      this.units.push(m);
      this.emit({ t: 'spawn', u: m });
    });
    this.fx('flask', u, { h: 0.3, s: 1.2, dur: 0.6 });
    this.emit({ t: 'shout', u, text: AG.FOE_ABIL.split.name, col: AG.FOE_ABIL.split.color });
  };
  /* Dämmerfürst, Phase 2: neue Gestalt und Fähigkeit, zwei Boss-Echos, sofort die Ewige Dämmerung */
  P.transform = function (u) {
    const N = AG.COMBAT[AG.COMBAT[u.kind].next];
    u.transT = 0; u.kind = AG.COMBAT[u.kind].next; u.skill = N.skill; u.size = N.size; u.ab = null;
    u.fly = !!N.fly; u.fast = N.fly ? 1.4 : 1; u.spd = N.spd; u.atk *= 1.15; u.mana = u.maxMana; u.cd = 0.4;
    this.fx('levelup', u, { s: 2.4, dur: 1 });
    this.emit({ t: 'shake', v: 10 });
    this.emit({ t: 'transform', u });
    this.emit({ t: 'shout', u, text: 'Schattengestalt!', col: AG.FOE_ABIL.ascend.color });
    // zwei Echos alter Bosse erscheinen an freien Feldern nahe dem Fürsten
    const occ = new Set(this.units.filter(x => x.alive).map(x => x.r * COLS + x.c)), spots = [];
    for (let r = 0; r < HERO_ROW; r++) for (let c = 0; c < COLS; c++)
      if (!occ.has(r * COLS + c)) spots.push({ r, c, d: Math.abs(r - u.r) + Math.abs(c - u.c) * 0.8 + Math.random() * 0.3 });
    spots.sort((a, b) => a.d - b.d);
    (u.echoes || []).slice(0, spots.length).forEach((e, i) => {
      const m = makeUnit({ kind: e.kind, side: u.side, r: spots[i].r, c: spots[i].c, stats: Object.assign({}, e.stats) });
      m.summoned = true; m.cd = 0.8;
      this.units.push(m);
      this.fx('rune', m, { h: 0.02, s: 1.3, dur: 0.9, flat: true }); this.fx('levelup', m, { s: 1.3, dur: 0.7 });
      this.emit({ t: 'spawn', u: m });
    });
  };
  P.emit = function (e) { this.events.push(e); };
  /* Name der Fähigkeit einmal pro Einheit ausrufen, damit man sie im Kampf erkennt */
  P.say = function (u, ab) { if (u.abSaid) return; u.abSaid = 1; this.emit({ t: 'shout', u, text: AG.FOE_ABIL[ab].name, col: AG.FOE_ABIL[ab].color }); };
  P.fx = function (name, at, o = {}) {
    this.emit(Object.assign({ t: 'fx', name, r: at.py != null ? at.py : at.r, c: at.px != null ? at.px : at.c,
      h: 0.45, s: 0.9, dur: 0.5 }, o));
  };
  P.enemiesOf = function (u) { return this.units.filter(x => x.alive && x.side !== u.side); };
  P.alliesOf = function (u) { return this.units.filter(x => x.alive && x.side === u.side); };
  P.anim = function (u, pose, dur) { u.anim = { pose, t: 0, dur }; };

  P.pickTarget = function (u) {
    if (u.fix && u.fix.alive && !(u.fix.riseT > this.time)) return u.fix;
    if (u.side === 'hero') { const h = huntTarget(u, this.enemiesOf(u).filter(e => !(e.riseT > this.time))); if (h) return h; }
    // Aschenmal: solange ein Held gezeichnet ist, greifen ihn alle Gegner an
    else { const m = this.enemiesOf(u).find(e => e.markT > this.time && !e.bench); if (m) return m; }
    // Tinte: Helden mit Fernangriff (außer Fernkämpfern) wählen nichts in der Wolke, solange es andere Ziele gibt
    const inkBlind = u.side === 'hero' && (u.range || 1) > 1 && heroRole(u) !== 'ranger';
    const pool = this.enemiesOf(u).filter(e => !(e.riseT > this.time)), seen = inkBlind ? pool.filter(e => !this.inked(e)) : pool;
    let best = null, bd = 1e9;
    // Springer (z. B. Wölfe) wollen an die hinteren Helden, solange der Weg frei ist
    const dive = u.dive && !(u.blockedT > this.time);
    for (const e of (seen.length ? seen : pool)) {
      const d = (dive ? cheb(u, e) * 0.15 - (u.side === 'foe' ? e.r : -e.r) * 2 : cheb(u, e)) + Math.hypot(e.r - u.r, e.c - u.c) * 0.01 + (e === u.target ? -0.3 : 0) + (e.preyT > this.time ? -2.5 : 0);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  };

  /* Breitensuche zum nächsten freien Feld, von dem aus das Ziel in Reichweite ist */
  P.nextStep = function (u, t) {
    const alive = this.units.filter(x => x.alive && x !== u);
    const occ = new Set(alive.map(x => x.r * COLS + x.c));
    const start = u.r * COLS + u.c, prev = new Map([[start, -1]]), depth = new Map([[start, 0]]), q = [start];
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
    let best = null, bestD = Infinity, bestScore = Infinity;
    while (q.length) {
      const cur = q.shift(), r = (cur / COLS) | 0, c = cur % COLS, d = depth.get(cur);
      if (d > bestD) break;
      if (cur !== start && !occ.has(cur) && Math.max(Math.abs(r - t.r), Math.abs(c - t.c)) <= u.range) {
        // Ziel-Feld wählen, auf dem man nicht direkt hinter einem Verbündeten steht (übersichtlicher)
        const hide = alive.filter(x => x.side === u.side && x.c === c && Math.abs(x.r - r) === 1).length;
        const score = hide * 2 + Math.abs(c - u.c) * 0.3 + Math.hypot(r - t.r, c - t.c) * 0.1;
        if (score < bestScore) { best = cur; bestScore = score; bestD = d; }
        continue;
      }
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc, k = nr * COLS + nc;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && (!occ.has(k) || u.fly) && !prev.has(k)) {
          prev.set(k, cur); depth.set(k, d + 1); q.push(k);
        }
      }
    }
    if (best === null) return null;
    if (u.fly) return { r: (best / COLS) | 0, c: best % COLS };
    let s = best; while (prev.get(s) !== start) s = prev.get(s);
    return { r: (s / COLS) | 0, c: s % COLS };
  };

  const NOP = {};
  /* Wie stark Fähigkeiten wirken: Arkan-Synergie und Ausrüstung */
  const ampOf = (sim, u) => (u.side === 'hero' ? 1 + tv(sim.on, 'arkan') : 1) * (1 + ((u.perks || NOP).amp || 0)) * (u.master ? 1.4 : 1);

  const RAGE_T = 60;
  P.damage = function (src, tgt, base, o = {}) {
    if (!tgt.alive) return 0;
    if (tgt.sleep) this.wake(tgt);
    if (tgt.riseT > this.time) return 0;   // Ruhelos: steht gerade wieder auf
    // Geistgestalt: unverwundbar
    if (tgt.phaseT > this.time) {
      if (!o.raw && !(tgt.immSaid > this.time) && !(tgt.transT > this.time) && !(tgt.stoneT > this.time)) { tgt.immSaid = this.time + 1; this.emit({ t: 'shout', u: tgt, text: tgt.shadeT > this.time ? 'Im Schatten' : 'Immun', col: AG.FOE_ABIL.phase.color }); }
      if (tgt.sfPK && tgt.sf && tgt.sf[tgt.sfPK] && src !== tgt) { const w = sfWould(tgt, base, o); tgt.sf[tgt.sfPK].gb += w; if (tgt.sfPE) this.echoGain(tgt, tgt.sfPE, 'gb', w); }
      return 0;
    }
    // Sternfelder des Getroffenen: ein Treffer prallt ab oder geht daneben (nicht bei Brand, Gift, Fallen und Zurückgeworfenem)
    if (tgt.sf && src !== tgt && !o.guarded && !o.back && this.sfBlock(src, tgt, base, o)) return 0;
    // Sternfeld des Angreifers: die verstärkte Fähigkeit
    if (src.sfAT > this.time && !o.raw && (this.casting === src || o.skill)) { base *= 1 + src.sfAV; o.amped = 1; }
    // Großangriff: eine Fähigkeit eines Helden wirft seine Uhr zurück
    if (tgt.bigT != null && src.side === 'hero' && (this.casting === src || o.skill)) this.disturb(tgt);
    if (src.bite && !o.raw) { base *= 2; src.bite = 0; }
    // Meuchler: der erste Stich sitzt – ein großer Teil des Lebens, außer beim Beschützer
    if (src.ambush && !o.raw) { src.ambush = 0; if (!isTank(tgt)) { this.damage(src, tgt, tgt.maxHp * (src.plan ? AG.PLAN_FX.ambush : 0.4) * this.shelter(tgt), { raw: true, noCrit: true }); if (src.plan) tgt.stun = Math.max(tgt.stun, AG.PLAN_FX.ambushStun); this.fx('slash', tgt, { s: 1.3, dur: 0.35 }); if (!tgt.alive) return 0; } }
    const SP = src.perks || NOP, TP = tgt.perks || NOP;
    let crit = !o.noCrit && Math.random() < src.crit;
    if (src.firstCrit && !o.noCrit) { crit = true; src.firstCrit = 0; }
    if (o.crit) crit = true;   // Sternfeld: dieser Treffer sitzt
    o.didCrit = crit;
    // Anführer: Gegner direkt neben ihm schlagen härter zu
    if (!o.raw && src.side === 'foe' && this.units.some(x => x.alive && x !== src && x.side === src.side && has(x, 'anfuehrer') && cheb(x, src) === 1)) base *= 1.2;
    // Kriegsgeheul: alle Gegner schlagen eine Weile härter zu
    let wardK = 0;
    if (!o.raw && src.side === 'foe' && this.howlT > this.time) { if (tgt.fdWT > this.time) wardK = this.howlK || 0; else base *= 1 + (this.howlK || 0); }
    // Bannerträger: Gegner direkt neben ihm schlagen härter zu
    if (!o.raw && src.side === 'foe' && this.units.some(x => x.alive && x !== src && x.role === 'banner' && x.side === src.side && cheb(x, src) === 1)) base *= 1.5;
    // Schildträger: wer hinter ihm in seiner Spalte steht, ist vor Angriffen aus der Ferne geschützt
    if (!o.raw && tgt.side === 'foe' && cheb(src, tgt) >= 2 && heroRole(src) !== 'mage' && this.units.some(x => x.alive && x.role === 'schild' && x !== tgt && x.side === tgt.side && x.c === tgt.c && x.r > tgt.r)) base *= 0.25;
    const fP = o.raw ? null : fdOf(src, 'pierce'), dm = 3 * (o.magic ? 0.5 : 1);   // Grubenhacke: ein Teil der Rüstung zählt nicht
    let d = o.raw ? base : base * 100 / (100 + tgt.def * dm * (fP ? 1 - fP.pierce : 1)) * rnd(0.92, 1.08) * (crit ? critMul(src) : 1);
    // Raserei: zieht sich ein Kampf, schlagen alle immer härter zu – so endet jeder Kampf mit einem echten Sieger
    if (this.time > RAGE_T) d *= 1 + (this.time - RAGE_T) * 0.12;
    // Krabbenpanzer: hält viel ab, bis er bricht
    if (tgt.ab === 'shell' && !tgt.shellBroken) d *= 0.6;
    // Schwurbund: hält mehr aus, solange ein Verbündeter neben ihm steht
    if (tgt.ab === 'oath' && !o.raw && this.units.some(x => x.alive && x !== tgt && x.side === tgt.side && !x.bench && cheb(x, tgt) === 1)) { d *= 0.65; this.say(tgt, 'oath'); }
    d = Math.max(1, Math.round(d));
    if (wardK) { const fW = fdOf(tgt, 'ward'); if (fW) fW.gb += d * wardK; }   // was das Geheul obendrauf gelegt hätte
    if (tgt.role && isSpell(src, o)) {
      // Spiegler: nimmt nur 30 % eines Zaubers und wirft 70 % auf den Zaubernden zurück
      if (tgt.role === 'spiegler') {
        const back = Math.round(Math.min(d * 0.7, src.maxHp * 0.2));
        d = Math.max(1, Math.round(d * 0.3));
        if (back > 0 && src.alive && !o.mirror) {
          this.damage(tgt, src, back, { raw: true, noCrit: true, guarded: true, mirror: true });
          this.fx('shard', src, { s: 0.9, dur: 0.4 });
          if (!(tgt.mirSaid > this.time)) { tgt.mirSaid = this.time + 2.5; this.emit({ t: 'shout', u: tgt, text: 'Gespiegelt!', col: AG.FOE_ROLES.spiegler.color }); }
        }
      }
      // Magier unterbrechen das Gebet des Priesters
      if (tgt.role === 'priester' && heroRole(src) === 'mage' && tgt.healT != null) {
        if (tgt.healT < 3.9 && !(tgt.intSaid > this.time)) { tgt.intSaid = this.time + 2.5; this.emit({ t: 'shout', u: tgt, text: 'Unterbrochen', col: '#5fcf7a' }); }
        tgt.healT = 4;
      }
    }
    // Schattenfaden: die Hälfte trifft den verbundenen Partner
    if (!o.link && tgt.linkT > this.time && tgt.link && tgt.link.alive && d >= 2) {
      const part = Math.round(d * 0.5); d -= part;
      this.damage(src, tgt.link, part, { raw: true, noCrit: true, guarded: true, link: true });
    }
    // Beschützer daneben fängt einen Teil ab (nach seiner eigenen Rüstung)
    if (!o.guarded && tgt.side === 'hero' && !tgt.guard && d >= 4) {
      const g = this.units.find(x => x.guard && x.alive && x.side === tgt.side && cheb(x, tgt) === 1);
      if (g) {
        const part = Math.round(d * 0.25), m = o.raw ? 0 : 3 * (o.magic ? 0.5 : 1);
        d -= part;
        this.damage(src, g, Math.max(1, part * (100 + tgt.def * m) / (100 + g.def * m)), { raw: true, noCrit: true, guarded: true });
      }
    }
    // Sternfelder des Getroffenen: schwere Treffer nur halb, der Angreifer wird betäubt
    if (tgt.sf && src !== tgt && !o.guarded && !o.back) d = this.sfSoften(src, tgt, d, o);
    let ab = 0;
    // Statistik: nur was wirklich ankommt (kein Überschuss beim letzten Schlag)
    const fH = tgt.shield > 0 ? fdOf(tgt, 'hold') : null, hold = fH ? 1 + fH.hold : 1;   // Diamantherz: Schilde halten doppelt so viel aus
    const eff = Math.min(d, Math.max(0, tgt.hp) + tgt.shield * hold);
    src.sDmg = (src.sDmg || 0) + eff; tgt.sTaken = (tgt.sTaken || 0) + eff;
    if (src.q && !o.back) src.q[(o.skill || this.casting === src || o.raw ? 's' : 'b') + (crit && !o.crit ? 'c' : 'n')] += eff;
    if (tgt.q) { const sh = Math.min(d, tgt.shield * hold), Q = tgt.q; Q.ab += sh; Q.hp += eff - sh; if (!o.raw && src !== tgt) Q[o.magic ? 'dm' : 'dp'] += eff; }
    if (o.amped) this.ampGain(src, 'gd', eff);
    if (fP && tgt.def > 0) fP.gd += eff * (1 - (100 + tgt.def * dm * (1 - fP.pierce)) / (100 + tgt.def * dm));
    if (src.fdUp && !o.raw) this.fdUpGain(src, eff);
    if (tgt.fdDef && !o.raw) { const f = fdOf(tgt, 'hitDef'); if (f) f.gb += eff * ((100 + tgt.def * dm) / (100 + (tgt.def - tgt.fdDef) * dm) - 1); }
    if (src.toneV && !o.raw) { const fO = fdOf(src, 'tone'); if (fO) fO.gd += eff * src.toneV / (1 + src.toneV); }   // Klangschale: ihr Anteil am Angriff
    // Spinnenseide: Wer gebremst zuschlägt, hätte in derselben Zeit mehr angerichtet
    if (src.silkT > this.time && tgt.side === 'hero' && src.silkU) { const w = this.units.find(x => x.uid === src.silkU), f = w && w.fd && w.fd[src.silkK]; if (f) f.gb += eff * src.silkV / (1 - src.silkV); }
    if (tgt.shield > 0) { ab = Math.min(tgt.shield * hold, d); tgt.shield = Math.max(0, tgt.shield - ab / hold); if (fH) fH.gb += ab * (1 - 1 / hold); }
    tgt.hp -= d - ab;
    // Kristallpanzer: Treffer nagen zuerst an ihm; ist er weg, zerspringt er
    if (tgt.bigArm > 0 && ab > 0 && (tgt.bigArm = Math.max(0, tgt.bigArm - ab)) <= 0.5 && tgt.hp > 0) this.armBreak(tgt);
    if (!o.dot) tgt.flash = 0.16;
    // Seelenband: der gebundene Partner leidet mit (halber Schaden)
    if (!o.soul && tgt.soul && tgt.soul.alive && tgt.soulSrc && tgt.soulSrc.alive && d >= 2) {
      const p = tgt.soul;
      this.timers.push({ t: 0.05, soul: 1, src: tgt.soulSrc, tgt: p, v: Math.round(d * 0.5 * this.shelter(p)) });
    }
    const dx = tgt.px - src.px, dy = tgt.py - src.py, l = Math.hypot(dx, dy) || 1;
    if (!o.dot) { tgt.knock = 0.18; tgt.kx = dx / l; tgt.ky = dy / l; }
    // Mana nur aus echten Treffern – nicht aus Gift-, Brand- und Feuerticks (sonst zaubert man auf einer Pfütze ohne Pause)
    if (tgt.maxMana && !(o.raw && o.guarded)) tgt.mana = Math.min(tgt.maxMana, tgt.mana + 6);
    if (!o.dot && (!tgt.anim || tgt.anim.pose === 'run' || tgt.anim.pose === 'hit')) this.anim(tgt, 'hit', 0.24);
    if (!o.dot) this.emit({ t: 'dmg', u: tgt, v: d, crit, shield: ab, src, star: o.star });
    // Kniffe des Getroffenen: Notschild, Wiederaufstehen
    if (TP.lowShield && !tgt.lowUsed && tgt.hp > 0 && tgt.hp < tgt.maxHp * 0.3) {
      const s0 = tgt.shield; tgt.lowUsed = 1; this.shieldUp(tgt, tgt, tgt.maxHp * TP.lowShield); if (tgt.q) tgt.q.lo += tgt.shield - s0;
      this.fx('rune', tgt, { h: 0.02, s: 1.3, dur: 0.8, flat: true });
    }
    const fL = fdOf(tgt, 'lowShield');   // Moosherz
    if (fL && !fL.used && tgt.hp > 0 && tgt.hp < tgt.maxHp * AG.FIND.LOW) {
      fL.used = 1; const s0 = tgt.shield; this.shieldUp(tgt, tgt, tgt.maxHp * fL.lowShield); fL.gs += tgt.shield - s0;
      this.fx('rune', tgt, { h: 0.02, s: 1.3, dur: 0.8, flat: true }); this.fdFire(tgt, fL, { text: AG.FINDS[fL.id].word });
    }
    if (tgt.sf && tgt.hp > 0 && tgt.hp < tgt.maxHp * 0.5) this.sfLow(tgt);
    if (tgt.tal === 'borin' && !tgt.standUsed && tgt.hp > 0 && tgt.hp < tgt.maxHp * 0.3) {
      tgt.standUsed = 1; this.shieldUp(tgt, tgt, tgt.maxHp * 0.35);
      this.fx('rune', tgt, { h: 0.02, s: 1.4, dur: 0.8, flat: true }); this.emit({ t: 'shout', u: tgt, text: 'Standhaft' });
    }
    if (tgt.side === 'hero' && tgt.hp > 0 && tgt.hp < tgt.maxHp * 0.3 && !tgt.potUsed) {
      const pip = this.units.find(x => x.tal === 'pippa' && x.alive && x !== tgt && cheb(x, tgt) === 1);
      if (pip) { tgt.potUsed = 1; this.heal(pip, tgt, tgt.maxHp * 0.35); this.fx('heal', tgt, { s: 1.2, dur: 0.9, rise: true }); this.emit({ t: 'shout', u: pip, text: 'Notfalltrank' }); }
    }
    if (tgt.ab === 'ascend' && !tgt.ascended && tgt.hp < tgt.maxHp * 0.5) {
      // Verwandlung: bei halbem Leben bricht die Rüstung auf (ein großer Treffer tötet ihn dabei nicht)
      tgt.ascended = 1; tgt.hp = Math.max(tgt.hp, tgt.maxHp * 0.4); tgt.shield = 0; tgt.burnT = 0;
      tgt.phaseT = tgt.transT = this.time + 2.2; tgt.stun = 2.2; tgt.wind = null; tgt.mana = 0;
      this.anim(tgt, 'ko', 2.2);
      this.fx('levelup', tgt, { s: 2.2, dur: 1.2 }); this.fx('rune', tgt, { h: 0.02, s: 1.8, dur: 1.4, flat: true });
      this.emit({ t: 'shake', v: 8 });
      this.emit({ t: 'shout', u: tgt, text: 'Die Rüstung bricht!', col: AG.FOE_ABIL.ascend.color });
      return d;
    }
    if (tgt.hp <= 0 && tgt.ab === 'undying' && !tgt.risen) {
      // Ruhelos: fällt um und steht nach kurzer Zeit mit halbem Leben wieder auf
      tgt.risen = 1; tgt.hp = 1; tgt.shield = 0; tgt.burnT = 0; tgt.riseT = this.time + 1.6; tgt.stun = 1.6; tgt.wind = null;
      this.anim(tgt, 'ko', 1.5);
      return d;
    }
    if (tgt.hp <= 0) {
      if (src.tal === 'kael' && src.alive && !(TP.revive && !tgt.revived)) { src.hasteT = this.time + 3; this.emit({ t: 'shout', u: src, text: 'Blutrausch' }); }
      if (TP.revive && !tgt.revived) {
        tgt.revived = 1; tgt.hp = tgt.maxHp * TP.revive; tgt.stun = 0; if (tgt.q) tgt.q.rv += tgt.hp;
        this.fx('levelup', tgt, { s: 1.4, dur: 0.7 });
        this.emit({ t: 'shout', u: tgt, text: 'Bernsteinglanz' });
      } else if (fdOf(tgt, 'rise') && !fdOf(tgt, 'rise').used) {
        // Bernsteintropfen: wer fallen würde, steht einmal je Kampf wieder auf
        const fR = fdOf(tgt, 'rise');
        fR.used = 1; tgt.hp = tgt.maxHp * fR.rise; tgt.stun = 0; fR.gh += tgt.hp;
        this.fx('levelup', tgt, { s: 1.4, dur: 0.7 }); this.fdFire(tgt, fR, { text: AG.FINDS[fR.id].word });
      } else if (this.downRole(tgt)) return d;
      else { this.kill(tgt); if (tgt.ab === 'split') this.split(tgt); }
    }
    if (tgt.ab === 'shell' && !tgt.shellBroken && tgt.alive && tgt.hp < tgt.maxHp * 0.5) {
      tgt.shellBroken = 1;
      this.fx('shard', tgt, { h: 0.4, s: 1.2, dur: 0.6 });
      this.emit({ t: 'shout', u: tgt, text: 'Panzer bricht!', col: AG.FOE_ABIL.shell.color });
    }
    if (tgt.ab === 'regrow' && tgt.alive) {
      if (!tgt.rg1 && tgt.hp < tgt.maxHp * 2 / 3) { tgt.rg1 = 1; this.regrow(tgt); }
      else if (!tgt.rg2 && tgt.hp < tgt.maxHp / 3) { tgt.rg2 = 1; this.regrow(tgt); }
    }
    if (tgt.ab === 'stone' && !tgt.stoned && tgt.alive && tgt.hp < tgt.maxHp * 0.5) {
      // Steinhaut: kurz unverwundbar und reglos, heilt sich dabei
      tgt.stoned = 1; tgt.phaseT = tgt.stoneT = this.time + 2.5; tgt.stun = Math.max(tgt.stun, 2.5); tgt.wind = null;
      this.heal(tgt, tgt, tgt.maxHp * 0.2, true);
      this.fx('shard', tgt, { h: 0.4, s: 1.1, dur: 0.6 });
      this.emit({ t: 'shout', u: tgt, text: AG.FOE_ABIL.stone.name, col: AG.FOE_ABIL.stone.color });
    }
    if (tgt.ab === 'phase' && !tgt.phased && tgt.alive && tgt.hp < tgt.maxHp * 0.5) {
      tgt.phased = 1; tgt.phaseT = this.time + 3;
      this.fx('rune', tgt, { h: 0.02, s: 1.3, dur: 0.9, flat: true });
      this.emit({ t: 'shout', u: tgt, text: AG.FOE_ABIL.phase.name, col: AG.FOE_ABIL.phase.color });
    }
    // Fundstücke des Angreifers: Treffer und kritische Treffer (Irrlichter treffen auch, Kristallblitze, Bienen und Gift nicht)
    if (src.fd && !o.raw && (!o.kri || o.hit) && eff > 0 && src !== tgt) this.fdHit(src, tgt, crit);
    if (o.raw) return d;
    if (tgt.fd && eff > 0 && src !== tgt) this.fdTaken(tgt);
    // Spiegelglanz: ein Teil kommt zum Angreifer zurück, egal aus welcher Entfernung
    if (tgt.ab === 'mirror' && src.alive && src !== tgt && eff > 0) this.damage(tgt, src, Math.max(1, Math.round(eff * 0.3)), { raw: true, noCrit: true, back: true });
    // Eiskörper: Nahkämpfer, die ihn treffen, werden langsamer
    if (tgt.ab === 'chill' && src.alive && cheb(src, tgt) <= 1) src.slowT = this.time + 2;
    // Nesselgift: wer zuschlägt, wird kurz gelähmt (nicht öfter als alle 3 s)
    if (tgt.ab === 'nettle' && src.alive && src !== tgt && cheb(src, tgt) <= 1 && !(src.nettleT > this.time)) {
      src.nettleT = this.time + 3; src.stun = Math.max(src.stun, 0.7); this.fx('bolt', src, { h: 0.5, s: 0.8, dur: 0.4 }); this.say(tgt, 'nettle');
    }
    // Frost: das Ziel wird kurz langsamer
    if (has(src, 'frost') && tgt.alive) tgt.slowT = this.time + 2.5;
    // Spinnenseide: jeder Treffer bremst (die stärkste zählt)
    const fS = fdOf(src, 'slow');
    if (fS && tgt.alive && tgt.side !== src.side && (!(tgt.silkT > this.time) || fS.slow >= tgt.silkV)) { tgt.silkT = this.time + AG.FIND.SLOW_T; tgt.silkV = fS.slow; tgt.silkU = src.uid; tgt.silkK = fS.k; }
    // Rufer: bei halbem Leben kommen zwei Schergen
    if (has(tgt, 'rufer') && !tgt.called && tgt.alive && tgt.hp < tgt.maxHp * 0.5) { tgt.called = 1; this.summon(tgt); }
    // Lebensraub und Krit-Heilung sammeln sich, damit nicht jede Kleinigkeit eine Zahl zeigt
    const steal = eff * ((src.ls || 0) + (crit ? SP.critHeal || 0 : 0));
    if (steal > 0 && src.alive) {
      src.lsAcc = (src.lsAcc || 0) + steal;
      if (src.q) { src.q.ls += eff * (src.ls || 0); if (crit) src.q.ch += eff * (SP.critHeal || 0); }
      if (src.lsAcc >= 8) { const h0 = src.sHeal || 0; this.heal(src, src, src.lsAcc, true); src.lsAcc = 0; if (src.q) src.q.lh += (src.sHeal || 0) - h0; }
    }
    // Dornen: ein Teil kommt ungebremst zurück
    const fT = fdAll(tgt, 'thorns'), th = (TP.thorns || 0) + fdSum(fT, 'thorns');   // Kniff der Ausrüstung, Dornenranke und Dornenrinde zusammen
    if (th && src.alive && src !== tgt && eff > 0) {
      const d0 = tgt.sDmg || 0;
      this.damage(tgt, src, Math.max(1, Math.round(eff * th)), { raw: true, noCrit: true, back: true });
      if (fT) fT.forEach(f => { f.gd += ((tgt.sDmg || 0) - d0) * f.thorns / th; });
      if (tgt.q) tgt.q.th += ((tgt.sDmg || 0) - d0) * (TP.thorns || 0) / th;
      if (tgt.fd) this.fdRoot(tgt, src, eff * th);
    }
    if (has(tgt, 'dornen') && src.alive && src !== tgt && eff > 0 && cheb(src, tgt) <= 1) this.damage(tgt, src, Math.max(1, Math.round(eff * 0.2)), { raw: true, noCrit: true, back: true });
    return d;
  };

  /* ---------- Fundstücke: Wirkungen aus dem Rucksack, die im Kampf geschehen (AG.FINDS) ---------- */
  /* u.fd = { Fundstück: { id, k, s, <Wirkung: Wert>, c, used, gd, gh, gs, gb } } – c = wie oft ausgelöst, used = verbraucht,
     gd/gh/gs/gb = Ertrag (Schaden, Heilung, Schild, abgewehrt). u.fdK = { Wirkung: Fundstück }: Jede Sorte zählt je Held einmal.
     Am Helden selbst: fdHT/fdHV = Tempo des Jagdhorns bis · wie viel, fdWT = das Kriegsgeheul prallt am Wächterauge ab bis.
     Nur Zahlen, damit der Stand das Speichern übersteht.
     Dornenranke, Honigwabe, Moosherz und Bernsteintropfen wirken in damage() und heal(), das Wächterauge in bigHit(), die Grubenhacke in
     damage(). Am Gegner: silkT/silkV = von der Spinnenseide gebremst bis · wie viel, silkU/silkK = von wem und welchem Fundstück. */
  function fdOf(u, key) { return u.fd && u.fdK && u.fdK[key] != null ? u.fd[u.fdK[key]] : null; }
  /* Dieselbe Wirkung von zwei Sorten (ein Rezept-Fundstück und eins seiner Teile) zählt zusammen: alle Fundstücke des Helden damit, sonst null */
  function fdAll(u, key) {
    const one = fdOf(u, key);
    if (!one) return null;
    let out = null; for (const k in u.fd) if (u.fd[k][key]) (out = out || []).push(u.fd[k]);
    return out;
  }
  const fdSum = (list, key) => { let v = 0; if (list) for (const f of list) v += f[key]; return v; };
  /* Auslösen: zählt mit und meldet es der Anzeige (text = das Wort über dem Helden; quiet = nur das Medaillon leuchtet) */
  P.fdFire = function (u, s, o) { s.c++; this.emit(Object.assign({ t: 'find', u, k: s.k }, o)); };
  /* Jagdhorn: zu Kampfbeginn und nach jedem besiegten Gegner eine Weile mehr Tempo. Das Wort steht nur da, wenn das Tempo neu
     einsetzt – läuft es noch, wird es verlängert und nur das Medaillon leuchtet. */
  P.fdHorn = function (u) {
    const all = fdAll(u, 'horn');
    if (!all || !u.alive) return;
    const was = u.fdHT > this.time;
    u.fdHT = this.time + AG.FIND.HORN_T; u.fdHV = fdSum(all, 'horn');   // Jagdhorn und Sternenhorn zusammen
    all.forEach((s, i) => this.fdFire(u, s, was || i ? { quiet: 1 } : { text: `+${Math.round(u.fdHV * 100)}\u00a0% Tempo` }));
  };

  /* ---------- Fundstücke der fünf Familien: „wenn …, dann …“ ---------- */
  /* Am Anfang jeder Kette steht ein Held: ein Treffer, eine Fähigkeit, eine Heilung, ein Schild. Was ein Fundstück auslöst, ist selbst kein
     Treffer und keine Fähigkeit (raw oder kri) – so kann kein Auslöser sich selbst wieder anstoßen.
     Am Helden: fdUp = { Fundstück: [Angriff, Tempo] } Zuwachs in diesem Kampf (Bärenkralle, Leitwolf), fdUA/fdUS = beides zusammengezählt,
       fdDef = Rüstung aus dem Klettenkranz, fdSw = es sammeln sich Bienen oder Schlehen (f.acc), again = seine Fähigkeit wirkt gerade zum zweiten Mal.
     Am Vergifteten: po = [[wer, Träger, Fundstück, Schaden je Sekunde], …] – wer = wem der Schaden gehört, Träger und Fundstück = wem er gutgeschrieben
       wird (der Sporenbeutel eines anderen kann ihn weitergetragen haben), poN = wann er das nächste Mal wirkt.
     Nur Zahlen und Listen, damit der Stand das Speichern übersteht. */
  /* Auslösen, das oft vorkommt: zählt jedes Mal, das Medaillon leuchtet höchstens zweimal je Sekunde */
  P.fdTap = function (u, f) { f.c++; if (!(f.em > this.time)) { f.em = this.time + 0.5; this.emit({ t: 'find', u, k: f.k, quiet: 1 }); } };
  /* Auslösen mit einer Zahl am Helden (Mana, Heilung): Was ein Fundstück in zweieinhalb Sekunden bringt, steht in einer Zahl */
  P.fdPool = function (u, f, v, kind) { const E = this.fdE || (this.fdE = {}), e = E[f.k] || (E[f.k] = { v: 0, t: 0 }); e.v += v; if (e.v >= 1 && e.t <= this.time) { e.t = this.time + 2.5; this.fdFire(u, f, { v: Math.round(e.v), kind }); e.v = 0; } else f.c++; };
  /* Alle Helden auf dem Feld, für die dieses Fundstück wirkt */
  const fdMates = (sim, k) => sim.units.filter(h => h.alive && !h.bench && h.side === 'hero' && h.fd && h.fd[k]);
  /* Die n nächsten Gegner, die man treffen kann */
  const nearest = (sim, u, n) => sim.enemiesOf(u).filter(e => !e.bench && !(e.riseT > sim.time)).sort((a, b) => Math.hypot(a.px - u.px, a.py - u.py) - Math.hypot(b.px - u.px, b.py - u.py) || a.uid - b.uid).slice(0, n);

  /* Gift: Schaden je Sekunde bis zum Ende des Kampfes, mehrere Vergiftungen zählen zusammen. Die Krötenkrone legt ihren Teil obendrauf. */
  const poiAdd = (t, a, b, k, v) => { const e = t.po.find(x => x[0] === a && x[1] === b && x[2] === k); if (e) e[3] += v; else t.po.push([a, b, k, v]); };
  P.poison = function (u, t, dps, f) {
    if (!t.alive || t.side === u.side) return;
    if (!t.po) { t.po = []; t.poN = this.time + AG.FIND.POI_T; }
    poiAdd(t, u.uid, u.uid, f.k, dps);
    const c = fdOf(u, 'crown'); if (c) { poiAdd(t, u.uid, u.uid, c.k, dps * c.crown); this.fdTap(u, c); }
    this.fdTap(u, f);
  };
  P.poiTick = function (t) {
    if (this.time < t.poN || t.riseT > this.time) return;
    t.poN = this.time + AG.FIND.POI_T;
    const by = new Map(); t.po.forEach(e => { const l = by.get(e[0]); if (l) l.push(e); else by.set(e[0], [e]); });
    for (const [id, list] of by) {
      const u = this.units.find(x => x.uid === id); if (!u) continue;
      const dps = list.reduce((a, e) => a + e[3], 0), d0 = u.sDmg || 0;
      this.damage(u, t, Math.max(1, Math.round(dps * AG.FIND.POI_T)), { raw: true, noCrit: true, guarded: true, dot: 1 });
      const got = (u.sDmg || 0) - d0;
      list.forEach(e => { const w = e[1] === id ? u : this.units.find(x => x.uid === e[1]), f = w && w.fd && w.fd[e[2]]; if (f) f.gd += got * e[3] / dps; });
      // Hexenröhrling: Das Gift heilt den, dem es gehört – einmal je Sekunde, mit einer Grenze (Gift wächst ohne Ende, die Heilung nicht)
      const h = got > 0 && u.alive ? fdOf(u, 'poiHeal') : null;
      if (h) {
        h.acc = (h.acc || 0) + got * h.poiHeal; if (!h.hN) h.hN = this.time + 1;
        if (this.time >= h.hN - 1e-6) { const h0 = u.hp; this.heal(u, u, Math.min(h.acc, u.maxHp * AG.FIND.POI_H * h.poiHeal), true, true); h.acc = 0; h.hN = this.time + 1; h.gh += u.hp - h0; if (u.hp > h0) this.fdTap(u, h); }
      }
      if (!t.alive) return;
    }
  };
  /* Sporenbeutel: Fällt ein vergifteter Gegner, springt ein Teil seines Gifts auf zwei andere (der stärkste Beutel zählt) */
  P.fdSpread = function (t) {
    const w = this.units.filter(h => h.alive && !h.bench && h.side !== t.side && fdOf(h, 'spread')).sort((a, b) => fdOf(b, 'spread').spread - fdOf(a, 'spread').spread)[0]; if (!w) return;
    const s = fdOf(w, 'spread'), es = this.units.filter(x => x !== t && x.alive && !x.bench && x.side === t.side).sort((a, b) => Math.hypot(a.px - t.px, a.py - t.py) - Math.hypot(b.px - t.px, b.py - t.py)).slice(0, 2);
    es.forEach(e => { if (!e.po) { e.po = []; e.poN = this.time + AG.FIND.POI_T; } t.po.forEach(x => poiAdd(e, x[0], w.uid, s.k, x[3] * s.spread)); this.emit({ t: 'fly', kind: 'spore', u: t, to: e }); });
    if (es.length) this.fdTap(w, s);
  };

  /* Zuwachs an Angriff und Tempo bis zum Kampfende: Bärenkralle je kritischem Treffer, Leitwolf je besiegtem Gegner */
  P.fdGrow = function (u, f, a, s) {
    const U = u.fdUp = u.fdUp || {}, e = U[f.k] = U[f.k] || [0, 0], a0 = 1 + (u.fdUA || 0), s0 = 1 + (u.fdUS || 0);
    e[0] += a; e[1] += s; u.fdUA = a0 - 1 + a; u.fdUS = s0 - 1 + s;
    u.atk *= (a0 + a) / a0; u.spd *= (s0 + s) / s0;
  };
  P.fdUpGain = function (u, eff) { for (const k in u.fdUp) { const e = u.fdUp[k], f = u.fd && u.fd[k]; if (f) f.gd += eff * (1 - 1 / ((1 + e[0] / (1 + u.fdUA - e[0])) * (1 + e[1] / (1 + u.fdUS - e[1])))); } };
  P.fdLead = function (u) { const f = fdOf(u, 'lead'); if (!f) return; this.fdGrow(u, f, f.lead, f.lead / 2);
    // das Wort steht nur über einem der Träger, die anderen leuchten mit
    this.fdFire(u, f, fdMates(this, f.k)[0] !== u ? { quiet: 1 } : { text: `+${Math.round((u.fdUp[f.k][0]) * 100)}\u00a0% Angriff` }); };
  /* Treffer landen: Angriffe, Fähigkeiten und Irrlichter */
  P.fdHit = function (u, t, crit) {
    if (crit) {
      const a = fdOf(u, 'critAtk'); if (a && (a.n = (a.n || 0) + 1) <= AG.FIND.CRIT_N) { this.fdGrow(u, a, a.critAtk, 0); this.fdTap(u, a); }
      const p = fdOf(u, 'critPoi'); if (p) this.poison(u, t, u.atk * p.critPoi, p);
    }
    const l = fdAll(u, 'poi'); if (l) l.forEach(f => this.poison(u, t, u.atk * f.poi, f));
  };
  /* Treffer einstecken: Klettenkranz */
  P.fdTaken = function (u) { const h = fdOf(u, 'hitDef'); if (h && (h.n = (h.n || 0) + 1) <= AG.FIND.HIT_N) { u.def += h.hitDef; u.fdDef = (u.fdDef || 0) + h.hitDef; this.fdTap(u, h); } };
  /* Urwurzel: Was zurückgeworfen wird, trifft auch die Gegner neben dem Angreifer */
  P.fdRoot = function (u, src, v) {
    const f = fdOf(u, 'root'); if (!f) return;
    const d0 = u.sDmg || 0, es = this.enemiesOf(u).filter(e => e !== src && !e.bench && !(e.riseT > this.time) && cheb(e, src) <= 1);
    es.forEach(e => this.damage(u, e, Math.max(1, Math.round(v * f.root)), { raw: true, noCrit: true, back: true, guarded: true }));
    f.gd += (u.sDmg || 0) - d0; if (es.length) this.fdTap(u, f);
  };
  /* Heilung kommt an: Bienen sammeln sich, was zu viel ist, wird mit dem Wachssiegel zum Schild */
  P.fdHeal = function (u, real, over) {
    const l = real > 0 ? fdAll(u, 'bees') : null; if (l) { l.forEach(f => { f.acc = (f.acc || 0) + real * f.bees; }); u.fdSw = 1; }
    const w = over > 0 ? fdOf(u, 'over') : null;
    if (w) { const v = Math.min(over * w.over, u.maxHp * AG.FIND.WAX - u.shield); if (v >= 1) { const s0 = u.shield; this.shieldUp(u, u, v); w.gs += u.shield - s0; this.fdTap(u, w); } }
  };
  /* Schild bekommen: Der Schlehenzweig trifft mit dessen Stärke */
  P.fdShield = function (u, v) { const f = fdOf(u, 'shThorn'); if (f && v > 0) { f.acc = (f.acc || 0) + v * f.shThorn; u.fdSw = 1; } };
  /* Bienen und Schlehen fliegen gesammelt los, höchstens einmal je Sekunde: ein Schwarm, eine Zahl */
  P.fdSwarm = function (u) {
    let rest = 0;
    for (const k in u.fd) {
      const f = u.fd[k]; if (!(f.acc > 0) || !(f.bees || f.shThorn)) continue;
      if (f.acc < Math.max(5, u.maxHp * 0.01) || f.nx > this.time) { rest = 1; continue; }
      const e = nearest(this, u, 1)[0]; if (!e) { rest = 1; continue; }
      const d0 = u.sDmg || 0; f.nx = this.time + AG.FIND.SWARM_T;
      this.emit({ t: 'fly', kind: f.bees ? 'bee' : 'thorn', u, to: e });
      this.damage(u, e, Math.round(f.acc), { raw: true, noCrit: true, guarded: true, star: f.k }); f.acc = 0;
      f.gd += (u.sDmg || 0) - d0; this.fdTap(u, f);
    }
    if (!rest) u.fdSw = 0;
  };
  /* Nach jeder Fähigkeit */
  P.fdCast = function (u) {
    const p = fdOf(u, 'poiCast'); if (p) this.enemiesOf(u).filter(e => !e.bench).forEach(e => this.poison(u, e, u.atk * p.poiCast, p));
    const w = fdOf(u, 'wisp');
    if (w) {
      const d0 = u.sDmg || 0;
      nearest(this, u, AG.FIND.WISP_N).forEach(e => { this.emit({ t: 'fly', kind: 'wisp', u, to: e }); this.damage(u, e, u.atk * w.wisp, { magic: true, noCrit: true, back: true, kri: 1, hit: 1, star: w.k }); });
      w.gd += (u.sDmg || 0) - d0; this.fdTap(u, w);
    }
    if (!u.alive) return;
    const dews = fdAll(u, 'dew');
    if (dews) dews.forEach(f => { let m = 0; fdMates(this, f.k).forEach(h => { if (h === u || !h.maxMana) return; const x = Math.min(f.dew, h.maxMana - h.mana); h.mana += x; m += x; }); if (m > 0) { f.gm += m; this.fdPool(u, f, m, 'mana'); } });
    const l = fdOf(u, 'castHeal');
    if (l) { const h0 = u.sHeal || 0; fdMates(this, l.k).forEach(h => { this.heal(u, h, h.maxHp * l.castHeal, true, true); this.fx('heal', h, { s: 0.8, dur: 0.7, rise: true }); }); const v = (u.sHeal || 0) - h0; l.gh += v; this.fdPool(u, l, v, 'heal'); }
    const f = fdOf(u, 'full'); if (f && u.alive) { this.timers.push({ t: 0.45, again: f.k, src: u, tgt: u }); }
  };
  /* Vollmond: Die Fähigkeit wirkt gleich noch einmal, neben Verwandten stärker. Sie löst dabei nichts Weiteres aus. */
  P.fdAgain = function (u, k) {
    const f = u.fd && u.fd[k]; if (!f || u.bench) return;
    const p0 = u.perks, x = Math.max(0, f.full - 1), d0 = u.sDmg || 0, h0 = u.sHeal || 0;
    if (x) u.perks = Object.assign({}, p0, { amp: (1 + (p0.amp || 0)) * (1 + x) - 1 });
    const n0 = this.timers.length; u.again = 1; u.glow = 0.8;
    try { this.skill(u); } finally { u.again = 0; u.perks = p0; }
    this.timers.slice(n0).forEach(t => { t.fk = k; t.more = 1 + x; });   // Geschosse: ihr Treffer kommt erst noch
    f.gd += (u.sDmg || 0) - d0; f.gh += (u.sHeal || 0) - h0; this.fdTap(u, f);
  };

  /* ---------- Kristalle: laden sich auf und entladen sich für alle ihre Träger ---------- */
  /* sim.kr = { Kristall: { k, id, s, every, t, last, n, orb, x2, re, due, nx, nh } } – every = Sekunden bis zur Entladung, t = geladen, last = letzte Entladung,
     n = wie oft, orb = { Kristallkugel: Sekunden, die sie dazugegeben hat }.
     Prisma: x2 = entlädt sich doppelt, re = wann die zweite Entladung kommt, nx = wie viele davon. Kristallharfe: due = die Harfe, die ihn als
     Nächstes zusätzlich entlädt, nh = { Harfe: wie oft }. Diese Entladungen verbrauchen nicht, was er geladen hat.
     Die Träger sind die Helden mit diesem Fundstück in u.fd. Nur Zahlen, damit der Stand das Speichern übersteht.
     Am Helden: krHT/krHV/krHK = Tempo des Sonnensteins bis · wie viel · von welchem, toneV = Angriff aus der Klangschale,
     krM = Mana des Saphirs, das nach der nächsten Fähigkeit bereitliegt. */
  const krOf = (sim, k) => sim.units.filter(u => u.alive && !u.bench && u.fd && u.fd[k]);
  P.krTick = function (dt) {
    for (const k in this.kr) {
      const c = this.kr[k], us = krOf(this, k);
      if (!us.length) continue;   // kein Träger steht mehr: Er lädt nicht weiter
      c.t = Math.min(c.every, c.t + dt);
      if (c.re && this.time >= c.re - 1e-6) { c.re = 0; c.nx = (c.nx || 0) + 1; this.krFire(c, us, 1); continue; }
      if (this.time - c.last < AG.FIND.K.min - 1e-6) continue;
      if (c.due) { const o = c.due; c.due = 0; (c.nh = c.nh || {})[o] = (c.nh[o] || 0) + 1; }
      else if (c.t >= c.every) c.t = 0;
      else continue;
      c.last = this.time; if (c.x2) c.re = this.time + AG.FIND.K.again;
      this.krFire(c, us);
    }
  };
  /* Entladung für alle Träger us. again: die zweite des Prismas */
  P.krFire = function (c, us, again) {
    c.n++;
    us.forEach(u => {
      const f = u.fd[c.k], t = u.target && u.target.alive && !(u.target.riseT > this.time) ? u.target : this.enemiesOf(u).filter(e => !e.bench && !(e.riseT > this.time)).sort((a, b) => cheb(a, u) - cheb(b, u))[0];
      if (!u.alive) return;
      const say = o => this.emit(Object.assign({ t: 'find', u, k: c.k }, o));
      f.c++;
      if (f.kshield) { const s0 = u.shield; this.shieldUp(u, u, u.maxHp * f.kshield); f.gs += u.shield - s0; say({ v: Math.round(u.shield - s0), kind: 'shield' }); }
      if (f.kheal) {
        const h0 = u.hp; this.heal(u, u, u.maxHp * f.kheal, true, true); f.gh += u.hp - h0; say({ v: Math.round(u.hp - h0), kind: 'heal' });
        if (u.hp > h0) this.fx('heal', u, { s: 0.8, dur: 0.7, rise: true });
      }
      if (f.kmana) {
        // was über volles Mana hinausgeht, wartet auf die nächste Fähigkeit (krM, höchstens eine ganze Füllung)
        const m = u.maxMana ? Math.min(f.kmana, u.maxMana - u.mana) : 0, x = u.maxMana ? Math.min(f.kmana - m, u.maxMana - 1 - (u.krM || 0)) : 0;
        u.mana += m; if (x > 0) u.krM = (u.krM || 0) + x;
        f.gm += m + Math.max(0, x); say({ v: Math.round(m + Math.max(0, x)), kind: 'mana' });
      }
      if (f.khaste) { u.krHT = (again && u.krHT > this.time ? u.krHT : this.time) + AG.FIND.SUN_T; u.krHV = f.khaste; u.krHK = c.k; say({ text: `+${Math.round(f.khaste * 100)}\u00a0% Tempo` }); }
      if (f.kice) {
        // eingefroren: wie eine volle Betäubung; die Uhr eines Großangriffs steht so lange still, springt aber nicht zurück.
        // Wer auftaut, ist ICE_T Sekunden lang geschützt (iceF) – dann trifft es den nächsten Gegner daneben. So steht niemand für immer still.
        const free = e => !e.bench && !(e.riseT > this.time) && !(e.iceF > this.time), z = t && free(t) ? t
          : this.enemiesOf(u).filter(free).sort((a, b) => Math.hypot(a.px - u.px, a.py - u.py) - Math.hypot(b.px - u.px, b.py - u.py))[0];
        if (z) {
          f.gt += sfStun(z, f.kice); z.iceT = Math.max(z.iceT || 0, this.time + z.stun); z.iceF = z.iceT + AG.FIND.ICE_T;
          if (z.bigT != null) z.bigSt = Math.max(z.bigSt || 0, z.stun);
        }
        say(z ? { at: z, text: AG.FINDS[c.id].word || 'Eingefroren' } : { quiet: 1 });
      }
      if (f.zap && t) {
        const two = [t, this.enemiesOf(u).filter(e => e !== t && !e.bench && !(e.riseT > this.time)).sort((a, b) => Math.hypot(a.px - t.px, a.py - t.py) - Math.hypot(b.px - t.px, b.py - t.py))[0]], d0 = u.sDmg || 0;
        two.forEach(e => { if (!e || !e.alive) return; this.fx('bolt', e, { h: 0.5, s: 1, dur: 0.4 }); this.damage(u, e, u.atk * f.zap, { magic: true, noCrit: true, back: true, kri: 1, star: c.k }); });
        f.gd += (u.sDmg || 0) - d0; say();
      }
      if (f.kecho) { say(); if (u.sf) (f.ek || []).forEach(k => { if (u.sf[k] && u.alive) this.sfEcho(u, u.sf[k], AG.STAR.fx(u.sf[k].id, u.sf[k].lv), k, f.kecho, c.k); }); }
      const o = fdOf(u, 'tone');
      if (o) { const v0 = u.toneV || 0; u.toneV = v0 + o.tone; u.atk *= (1 + u.toneV) / (1 + v0); this.fdFire(u, o, { quiet: 1 }); }
    });
  };
  /* Kristallkugel: Die Fähigkeit lädt alle Kristalle ihres Trägers weiter auf */
  P.krOrb = function (u) {
    const o = fdOf(u, 'orb'); if (!o || !this.kr) return;
    let got = 0;
    for (const k in this.kr) if (u.fd[k]) { const c = this.kr[k], t0 = c.t; c.t = Math.min(c.every, c.t + o.orb); if (c.t > t0) { got = 1; c.orb = c.orb || {}; c.orb[o.k] = (c.orb[o.k] || 0) + c.t - t0; } }
    if (got) o.c++;
  };
  /* Kristallharfe: Nach der Fähigkeit entladen sich alle Kristalle ihres Trägers zusätzlich, sobald ihre Pause vorbei ist */
  P.krHarp = function (u) {
    const o = fdOf(u, 'harp'); if (!o || !this.kr) return;
    let got = 0;
    for (const k in this.kr) if (u.fd[k]) { this.kr[k].due = o.k; got = 1; }
    if (got) this.fdFire(u, o, { quiet: 1 });
  };

  /* ---------- Sternfelder: Wirkungen aus dem Rucksack, die im Kampf als Ereignis auslösen (AG.STAR) ---------- */
  /* u.sf = { Stück: { id, lv, n, cd, used, c, g… } } – n = Zählwerk, cd = Uhr, used = verbraucht, c = wie oft ausgelöst,
     gd/gh/gs/gb/gm/gt = Ertrag (Schaden, Heilung, Schild, abgewehrt, Mana, Sekunden betäubt), e/ek = Ladungen aus welchem Echokristall.
     Nur Zahlen, damit der Stand das Speichern übersteht.
     Am Helden selbst: sfHT/sfHV/sfHK = Tempo bis · wie viel · von welchem Stück, sfAT/sfAV/sfAK = verstärkte Fähigkeit, sfPK = unverwundbar durch;
     sfHE/sfAE/sfWE/sfPE = von welchem Echokristall das gerade kommt (für dessen Ertrag). */
  const sfEach = (u, fn) => { for (const k in u.sf) { const s = u.sf[k]; fn(s, AG.STAR.fx(s.id, s.lv), +k); } };
  // was der Treffer ohne Abwehr etwa angerichtet hätte (für den Ertrag „abgewehrt“)
  const sfWould = (tgt, base, o) => o.raw ? base : base * 100 / (100 + tgt.def * 3 * (o.magic ? 0.5 : 1));
  /* Auslösen: zählt mit und meldet es der Anzeige. at = an wem das Zeichen steht (sonst am Träger), text/v/kind = Wort oder Zahl dazu */
  P.sfFire = function (u, k, s, o) { s.c++; this.emit(Object.assign({ t: 'star', u, k }, o)); };
  const sfHaste = f => ({ text: `+${Math.round(f.v * 100)}\u00a0% Tempo` });
  P.sfBurn = function (u, t, f, k) { t.burnT = this.time + f.dur; t.burnDps = u.atk * f.v; t.burnSrc = u; t.burnSf = k; t.burnEk = 0; };
  /* Betäubung durch einen Treffer (Hammer, Hornhelm): Sie kostet den Betäubten die volle Zeit – auch sein nächster Schlag wartet
     so lange. Sonst verpufft sie, wenn er ohnehin gerade ausholt (beim Gegenstoß immer). → Sekunden, die dazukamen */
  const sfStun = (t, sec) => { const add = Math.max(0, sec - t.stun); t.stun += add; t.cd += add; return add; };
  P.sfStart = function (u) {
    const twin = {};
    sfEach(u, (s, f, k) => {
      if (f.every) s.cd = f.t === 'block' ? f.every - f.dur : f.every;   // Schildwall: every = von Wall zu Wall
      // dasselbe Zählwerk zweimal (ein Stück in jeder Hand): Das zweite läuft versetzt, sonst träfen beide immer denselben Treffer
      if (f.n && AG.STAR.RING[f.t] === 'seg') { const key = f.t + f.n; if (twin[key]) s.n = Math.floor(f.n / 2); twin[key] = 1; }
      if (f.t === 'startHaste') { s.used = 1; u.sfHT = f.dur; u.sfHV = f.v; u.sfHK = k; u.sfHE = 0; this.sfFire(u, k, s, sfHaste(f)); }
    });
  };
  /* Uhren: Schild, Heilung, Mana, Dornenstoß und Schildwall lösen von selbst aus; der Gegenstoß wartet geladen auf den nächsten Treffer */
  P.sfTick = function (u, dt) {
    sfEach(u, (s, f, k) => { if (f.every && !(s.cd > 0 && (s.cd -= dt) > 0)) this.sfDue(u, s, f, k); });
  };
  /* Eine Uhr ist abgelaufen: auslösen, wenn es gerade etwas bringt, und neu aufziehen – sonst bleibt sie bereit (cd 0) */
  P.sfDue = function (u, s, f, k) {
    const T = f.t;
    if (T === 'tickShield') { const s0 = u.shield; this.shieldUp(u, u, u.maxHp * f.v); s.gs += u.shield - s0; s.cd += f.every; this.sfFire(u, k, s, { v: Math.round(u.shield - s0), kind: 'shield' }); }
    else if (T === 'tickHeal') {
      if (u.hp >= u.maxHp) { s.cd = 0; return; }
      const h0 = u.hp; this.heal(u, u, u.maxHp * f.v, true, true); s.gh += u.hp - h0; s.cd += f.every; this.sfFire(u, k, s, { v: Math.round(u.hp - h0), kind: 'heal' });
    } else if (T === 'tickMana') {
      if (!u.maxMana || u.mana >= u.maxMana) { s.cd = 0; return; }
      const m = Math.min(f.v, u.maxMana - u.mana); u.mana += m; s.gm += m; s.cd += f.every; this.sfFire(u, k, s, { v: Math.round(m), kind: 'mana' });
    } else if (T === 'tickThorns') {
      const es = this.enemiesOf(u).filter(e => !e.bench && cheb(e, u) <= 1 && !(e.riseT > this.time));
      if (!es.length) { s.cd = 0; return; }
      const d0 = u.sDmg || 0;
      es.forEach(e => { this.damage(u, e, u.maxHp * f.v, { raw: true, noCrit: true, back: true, star: k }); this.fx('leaves', e, { h: 0.4, s: 0.8, dur: 0.5 }); });
      s.gd += (u.sDmg || 0) - d0; s.cd += f.every; this.sfFire(u, k, s);
    } else if (T === 'block') {
      // Schildwall: f.dur Sekunden lang prallt alles ab (sfBlock)
      if (!(u.sfWT > this.time + f.dur)) { u.sfWT = this.time + f.dur; u.sfWE = 0; }
      u.sfWK = k; u.sfWW = 0; s.cd += f.every;
      this.fx('rune', u, { h: 0.02, s: 1.2, dur: 0.8, flat: true }); this.sfFire(u, k, s, { text: 'Schildwall' });
    } else s.cd = 0;
  };
  /* Ein normaler Treffer des Helden (Nahkampf oder Geschoss): Zählwerke laufen mit */
  P.basic = function (u, t) {
    if (!u.sf) { const d0 = u.sDmg || 0, d = this.damage(u, t, u.atk); this.hasteGain(u, (u.sDmg || 0) - d0); return d; }
    const o = {}, post = [];
    let mul = 1;
    sfEach(u, (s, f, k) => {
      const T = f.t;
      if (T === 'nthCrit') { if (++s.n >= f.n) { s.n = 0; o.crit = true; mul *= f.x || 1; o.star = k; post.push([s, f, k]); } }
      else if (T === 'nthPower') { if (++s.n >= f.n) { s.n = 0; mul *= f.x; o.star = k; post.push([s, f, k]); } }
      // dasselbe Stück in beiden Händen: Der schwere Krit zählt nur einmal
      else if (T === 'lowCrit') { if (t.hp < t.maxHp * f.at) { o.crit = true; if (f.x && !o.lowX) { mul *= f.x; o.lowX = 1; } o.star = k; post.push([s, f, k]); } }
      else if (T === 'nthMana' || T === 'nthStun' || T === 'nthBurn' || T === 'nthExtra') { if (++s.n >= f.n) { s.n = f.n; post.push([s, f, k]); } }
      else if (T === 'critHaste') post.push([s, f, k]);
    });
    const d0 = u.sDmg || 0, d = this.damage(u, t, u.atk * mul, o), eff = (u.sDmg || 0) - d0;
    post.forEach(([s, f, k]) => {
      const T = f.t;
      if (T === 'nthPower') { s.gd += eff * (1 - 1 / f.x); this.sfFire(u, k, s); }   // Ertrag: was über einen einfachen Treffer hinausgeht
      else if (T === 'nthCrit' || T === 'lowCrit') {
        // Ertrag: der Mehrschaden gegenüber einem normalen Treffer – ganz, wenn er sonst kein Krit geworden wäre, sonst nur das „schwer“
        const cm = critMul(u), x = f.x || 1, pc = Math.min(1, u.crit);
        s.gd += eff * (pc * (1 - 1 / x) + (1 - pc) * (1 - 1 / (x * cm)));
        this.sfFire(u, k, s);
      } else if (T === 'nthMana') {
        if (!u.maxMana) return;
        const m = Math.min(f.v, u.maxMana - u.mana); u.mana += m; s.gm += m; s.n = 0; this.sfFire(u, k, s, { v: Math.round(m), kind: 'mana' });
      } else if (T === 'nthStun') {
        if (!t.alive || d <= 0) return;
        s.gt += sfStun(t, f.s); s.n = 0; this.sfFire(u, k, s, { at: t, text: 'Betäubt' });
      } else if (T === 'nthBurn') {
        if (!t.alive || d <= 0) return;
        this.sfBurn(u, t, f, k); s.n = 0; this.sfFire(u, k, s, { at: t, text: 'Entzündet' });
      } else if (T === 'nthExtra') {
        const e = this.enemiesOf(u).filter(x => x !== t && !x.bench && !(x.riseT > this.time)).sort((a, b) => cheb(a, t) - cheb(b, t))[0];
        if (!e) return;
        s.n = 0; this.timers.push({ t: 0.08, src: u, tgt: e, kind: u.proj || 'leaf', mult: f.v, pas: 1, sf: k }); this.sfFire(u, k, s);
      } else if (T === 'critHaste') {
        if (o.didCrit && d > 0 && !(u.sfHT > this.time)) { u.sfHT = this.time + f.dur; u.sfHV = f.v; u.sfHK = k; u.sfHE = 0; this.sfFire(u, k, s, sfHaste(f)); }
      }
    });
    this.hasteGain(u, eff);
    return d;
  };
  /* Tempo aus dem Rucksack (Sternfeld, Jagdhorn und Sonnenstein zählen zusammen): der Anteil der zusätzlichen Treffer zählt als Ertrag */
  const hasteOf = (sim, u) => 1 + (u.sfHT > sim.time ? u.sfHV : 0) + (u.fdHT > sim.time ? u.fdHV : 0) + (u.krHT > sim.time ? u.krHV : 0);
  const silkOf = (sim, u) => u.silkT > sim.time ? 1 - u.silkV : 1;
  P.hasteGain = function (u, eff) {
    const a = u.sfHT > this.time && u.sf && u.sf[u.sfHK] ? u.sfHV : 0, h = u.fdHT > this.time ? fdAll(u, 'horn') : null, b = h ? u.fdHV : 0, e = u.krHT > this.time && u.fd && u.fd[u.krHK] ? u.krHV : 0;
    if (a) { const g = eff * a / (1 + a + b + e); u.sf[u.sfHK].gd += g; if (u.sfHE) this.echoGain(u, u.sfHE, 'gd', g); }
    if (b) h.forEach(f => { f.gd += eff * f.horn / (1 + a + b + e); });
    if (e) u.fd[u.krHK].gd += eff * e / (1 + a + b + e);
  };
  /* Fähigkeit: vorher (verstärken) … */
  P.sfCast = function (u) {
    sfEach(u, (s, f, k) => {
      const T = f.t;
      if (T !== 'firstCast' && T !== 'nthCast') return;
      const own = T === 'firstCast' ? !s.used : ++s.n >= f.n, more = s.e > 0;   // more: eine Ladung aus dem Echokristall kommt dazu
      if (!own && !more) return;
      if (own) { s.used = 1; s.n = 0; }
      if (more) s.e--;
      u.sfAT = this.time + 1.5; u.sfAV = f.v * (own && more ? 2 : 1); u.sfAK = k; u.sfAE = more ? (own ? 0.5 : 1) : 0; this.sfFire(u, k, s, { text: 'Verstärkt' });
    });
  };
  /* … und danach (das Ziel ist der Gegner, den der Held gerade angreift) */
  P.sfCastEnd = function (u) { sfEach(u, (s, f, k) => this.sfAfter(u, s, f, k)); };
  P.sfAfter = function (u, s, f, k) {
    const T = f.t, t = u.target && u.target.alive && !(u.target.riseT > this.time) ? u.target : null;
    if (T === 'castStun') { if (t) { t.stun = Math.max(t.stun, f.s); s.gt += f.s; this.sfFire(u, k, s, { at: t, text: 'Betäubt' }); } }   // wie jede Betäubung durch eine Fähigkeit
    else if (T === 'castBurn') { if (t) { this.sfBurn(u, t, f, k); this.sfFire(u, k, s, { at: t, text: 'Entzündet' }); } }
    else if (T === 'castHealAll') {
      const h0 = u.sHeal || 0;
      // eine Zahl am Träger für alle zusammen (statt einer je Verbündetem)
      this.alliesOf(u).forEach(a => { if (a.hp < a.maxHp) { this.heal(u, a, a.maxHp * f.v, true, true); this.fx('heal', a, { s: 0.8, dur: 0.7, rise: true }); } });
      if ((u.sHeal || 0) > h0) { s.gh += u.sHeal - h0; this.sfFire(u, k, s, { v: Math.round(u.sHeal - h0), kind: 'heal' }); }
    } else if (T === 'castMana') {
      let m = 0;
      this.alliesOf(u).forEach(a => { if (a !== u && a.maxMana && a.mana < a.maxMana) { const x = Math.min(f.v, a.maxMana - a.mana); a.mana += x; m += x; } });
      if (m > 0) { s.gm += m; this.sfFire(u, k, s, { v: Math.round(m), kind: 'mana' }); }
    } else if (T === 'castBack') {
      const m = Math.min(f.v, u.maxMana - u.mana);
      if (m > 0) { u.mana += m; s.gm += m; this.sfFire(u, k, s, { v: Math.round(m), kind: 'mana' }); }
    } else if (T === 'castShield') { const s0 = u.shield; this.shieldUp(u, u, u.maxHp * f.v); s.gs += u.shield - s0; this.sfFire(u, k, s, { v: Math.round(u.shield - s0), kind: 'shield' }); }
  };
  /* Getroffen werden: Der Treffer prallt am Schildwall ab oder geht daneben → true */
  P.sfBlock = function (src, tgt, base, o) {
    const W = tgt.sfWT > this.time && tgt.sf[tgt.sfWK];
    if (W) {
      const w = sfWould(tgt, base, o); W.gb += w; if (tgt.sfWE) this.echoGain(tgt, tgt.sfWE, 'gb', w); tgt.sfMiss = this.time;
      // Im Wall prallt oft vieles auf einmal ab: Funken höchstens dreimal je Sekunde, das Wort nur beim ersten Treffer je Wall
      if (!(tgt.sfWS > this.time)) { tgt.sfWS = this.time + 0.3; this.fx('shard', tgt, { h: 0.45, s: 0.7, dur: 0.35 }); }
      if (!tgt.sfWW) { tgt.sfWW = 1; this.emit({ t: 'star', u: tgt, k: tgt.sfWK, text: 'Abgeprallt' }); }
      return true;
    }
    let hit = false;
    sfEach(tgt, (s, f, k) => {
      if (hit || f.t !== 'nthDodge' || (!(s.e > 0) && ++s.n < f.n)) return;
      const w = sfWould(tgt, base, o); s.gb += w; hit = true;
      if (s.e > 0) { s.e--; this.echoGain(tgt, s.ek, 'gb', w); } else s.n = 0;   // eine Ladung aus dem Echokristall geht vor tgt.sfMiss = this.time;
      this.fx('shard', tgt, { h: 0.45, s: 0.7, dur: 0.35 });
      this.sfFire(tgt, k, s, { text: 'Ausgewichen' });
    });
    return hit;
  };
  /* Der Treffer kommt an: schwere schwächer; wer im Nahkampf zuschlägt, wird betäubt */
  P.sfSoften = function (src, tgt, d, o) {
    sfEach(tgt, (s, f, k) => {
      const T = f.t;
      if (T === 'heavyCut') {
        if (d > tgt.maxHp * f.at) {
          // mit einer Ladung aus dem Echokristall prallt der schwere Treffer ganz ab
          const own = Math.max(1, Math.round(d * (1 - f.v))), h = s.e > 0 ? 1 : own; s.gb += d - h; if (s.e > 0) { s.e--; this.echoGain(tgt, s.ek, 'gb', own - h); } d = h; o.star = k;
          // gezählt wird jeder Treffer, das Zeichen dazu gibt es höchstens einmal je Sekunde – sonst leuchtete es ohne Pause
          if (tgt.sfCS > this.time) s.c++; else { tgt.sfCS = this.time + 1; this.sfFire(tgt, k, s); }
        }
      }
      else if (T === 'riposte') {
        if (s.cd > 0 || o.raw || !src.alive || src.side === tgt.side || cheb(src, tgt) > 1) return;
        s.cd = f.every; s.gt += sfStun(src, f.s); this.sfFire(tgt, k, s, { at: src, text: 'Betäubt' });
      }
    });
    return d;
  };
  /* Unter halbem Leben: einmal je Kampf */
  P.sfLow = function (u) {
    sfEach(u, (s, f, k) => {
      const T = f.t;
      if (s.used) return;
      if (T === 'lowHeal') { s.used = 1; const h0 = u.hp; this.heal(u, u, u.maxHp * f.v, true, true); s.gh += u.hp - h0; this.fx('heal', u, { s: 1, dur: 0.8, rise: true }); this.sfFire(u, k, s, { v: Math.round(u.hp - h0), kind: 'heal' }); }
      else if (T === 'lowPhase') {
        s.used = 1; u.phaseT = this.time + f.s; u.sfPK = k; u.sfPE = 0; this.fx('rune', u, { h: 0.02, s: 1.2, dur: 0.8, flat: true }); this.sfFire(u, k, s, { text: 'Unverwundbar' });
        if (f.h) { const h0 = u.hp; this.heal(u, u, u.maxHp * f.h, true, true); s.gh += u.hp - h0; this.fx('heal', u, { s: 1, dur: 0.8, rise: true }); }
      }
    });
  };
  /* Ein Gegner ist besiegt */
  P.sfKill = function (u) {
    sfEach(u, (s, f, k) => {
      if (f.t !== 'killHeal' || u.hp >= u.maxHp) return;
      const h0 = u.hp; this.heal(u, u, u.maxHp * f.v, true, true); s.gh += u.hp - h0; this.sfFire(u, k, s, { v: Math.round(u.hp - h0), kind: 'heal' });
    });
  };

  /* Echokristall k0: Das goldene Sternfeld s löst sofort n-mal aus, ganz gleich, worauf es sonst wartet. Zählwerke und Uhren laufen davon
     unberührt weiter. Schläge und Schüsse kommen als zusätzliche Treffer, Uhren und „nach jeder Fähigkeit“ mit ihrer vollen Wirkung.
     Was auf die nächste Gelegenheit warten muss (Verstärken, Ausweichen, schwere Treffer), wird als Ladung gemerkt (s.e, höchstens 3).
     Was Zeit gibt (Tempo, Schildwall, Unverwundbar, Betäubung), dauert je weiterem Mal um die Hälfte länger. */
  P.ampGain = function (u, key, v) {   // Anteil der verstärkten Fähigkeit am Ertrag v
    const s = u.sf && u.sf[u.sfAK]; if (!s) return;
    const g = v * u.sfAV / (1 + u.sfAV); s[key] += g; if (u.sfAE) this.echoGain(u, s.ek, key, g * u.sfAE);
  };
  P.echoGain = function (u, k0, key, v) { const f = u.fd && u.fd[k0]; if (f) f[key] += v; };
  P.sfEcho = function (u, s, f, k, n, k0) {
    const T = f.t, long = 1 + (n - 1) / 2, was = {}, t = u.target && u.target.alive && !(u.target.riseT > this.time) ? u.target : null, times = fn => { for (let i = 0; i < n; i++) fn(i); };
    ['gd', 'gh', 'gs', 'gb', 'gm', 'gt'].forEach(g => { was[g] = s[g]; });
    s.ek = k0;
    const blow = (mul, o) => { if (!t || !t.alive) return; const d0 = u.sDmg || 0; this.fx('slash', t, { h: 0.5, s: 1, dur: 0.35 }); this.damage(u, t, u.atk * mul, Object.assign({ star: k, kri: 1 }, o)); s.gd += (u.sDmg || 0) - d0; };
    const quick = dur => { u.sfHT = Math.max(u.sfHT > this.time ? u.sfHT : 0, this.time + dur * long); u.sfHV = f.v; u.sfHK = k; u.sfHE = k0; this.sfFire(u, k, s, sfHaste(f)); };
    if (T === 'nthCrit' || T === 'lowCrit') { if (t) times(() => { blow(f.x || 1, { crit: true }); this.sfFire(u, k, s); }); }
    else if (T === 'nthPower') { if (t) times(() => { blow(f.x); this.sfFire(u, k, s); }); }
    else if (T === 'nthMana') { const m = u.maxMana ? Math.min(f.v * n, u.maxMana - u.mana) : 0; if (m > 0) { u.mana += m; s.gm += m; this.sfFire(u, k, s, { v: Math.round(m), kind: 'mana' }); } }
    else if (T === 'nthStun' || T === 'riposte' || T === 'castStun') { if (t) { const add = sfStun(t, f.s * long); s.gt += add; this.sfFire(u, k, s, { at: t, text: add > 0 ? 'Betäubt' : '' }); } }
    else if (T === 'nthBurn' || T === 'castBurn') { if (t) { this.sfBurn(u, t, Object.assign({}, f, { v: f.v * long }), k); t.burnEk = k0; this.sfFire(u, k, s, { at: t, text: 'Entzündet' }); } }
    else if (T === 'nthExtra') {
      const es = this.enemiesOf(u).filter(x => !x.bench && !(x.riseT > this.time)).sort((a, b) => (a === t) - (b === t) || cheb(a, u) - cheb(b, u));
      if (es.length) times(i => { this.timers.push({ t: 0.08 + i * 0.12, src: u, tgt: es[i % es.length], kind: u.proj || 'leaf', mult: f.v, pas: 1, sf: k, ek: k0 }); this.sfFire(u, k, s); });
    }
    else if (T === 'startHaste' || T === 'critHaste') quick(f.dur);
    else if (T === 'firstCast' || T === 'nthCast' || T === 'nthDodge' || T === 'heavyCut') { s.e = Math.min(3, (s.e || 0) + n); this.sfFire(u, k, s, { quiet: 1 }); }
    else if (T === 'block') {
      u.sfWT = Math.max(u.sfWT > this.time ? u.sfWT : 0, this.time + f.dur * long); u.sfWK = k; u.sfWW = 0; u.sfWE = k0;
      this.fx('rune', u, { h: 0.02, s: 1.2, dur: 0.8, flat: true }); this.sfFire(u, k, s, { text: 'Schildwall' });
    }
    else if (T === 'lowPhase') { u.phaseT = Math.max(u.phaseT > this.time ? u.phaseT : 0, this.time + 1.5 * long); u.sfPK = k; u.sfPE = k0; this.fx('rune', u, { h: 0.02, s: 1.2, dur: 0.8, flat: true }); this.sfFire(u, k, s, { text: 'Unverwundbar' }); }
    else if (T === 'lowHeal' || T === 'killHeal') { const h0 = u.hp; this.heal(u, u, u.maxHp * f.v * n, true, true); s.gh += u.hp - h0; if (u.hp > h0) { this.fx('heal', u, { s: 0.8, dur: 0.7, rise: true }); this.sfFire(u, k, s, { v: Math.round(u.hp - h0), kind: 'heal' }); } }
    else if (f.every) times(() => { const cd = s.cd; this.sfDue(u, s, f, k); s.cd = cd; });
    else times(() => this.sfAfter(u, s, f, k));
    for (const g in was) this.echoGain(u, k0, g, s[g] - was[g]);
  };

  /* Goldmimik erwacht: der erste Biss trifft doppelt */
  P.wake = function (u) {
    u.sleep = false; u.bite = 1; u.cd = Math.min(u.cd, 0.3);
    this.fx('levelup', u, { s: 1.1, dur: 0.6 });
    this.emit({ t: 'shout', u, text: 'Erwacht!', col: AG.FOE_ABIL.mimic.color });
  };

  /* Treffer-Fähigkeiten: Dornengriff, Glutbiss, Harzklumpen */
  P.onHit = function (u, t, dealt) {
    if (!u.ab || (!dealt && t.sfMiss === this.time)) return;   // abgeprallt oder ausgewichen (Sternfeld): auch die Nebenwirkung bleibt aus
    // Lebenssog: heilt den schwächsten Verbündeten
    if (u.ab === 'drain' && dealt > 0) {
      const a = this.alliesOf(u).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
      if (a && a.hp < a.maxHp) { this.heal(u, a, dealt * 0.6, true); this.fx('heal', a, { s: 0.9, dur: 0.6, rise: true }); this.say(u, 'drain'); }
    }
    if (u.ab === 'puddle') { this.puddle(u, t.r, t.c, u.atk * 0.3, 4); this.say(u, 'puddle'); }
    if (!t.alive) return;
    if (u.ab === 'root' && (u.hitN = (u.hitN || 0) + 1) % 3 === 0) {
      t.stun = Math.max(t.stun, 1); this.fx('leaves', t, { h: 0.2, s: 0.9, dur: 0.6 });
      if (!u.abSaid) { u.abSaid = 1; this.emit({ t: 'shout', u, text: AG.FOE_ABIL.root.name, col: AG.FOE_ABIL.root.color }); }
    }
    if (u.ab === 'burn') { t.burnT = this.time + 3; t.burnDps = u.atk * 0.22; t.burnSrc = u; }
    if (u.ab === 'sticky') t.slowT = this.time + 3;
    if (u.ab === 'curse' && t.alive) { t.curseT = this.time + 4; this.say(u, 'curse'); }
    // Böenstoß: jeder zweite Treffer weht das Ziel ein Feld zurück
    if (u.ab === 'gust' && !t.boss && (u.hitN = (u.hitN || 0) + 1) % 2 === 0) {
      const nr = t.r + (t.side === 'hero' ? 1 : -1);
      if (nr >= 0 && nr < ROWS && !this.units.some(x => x.alive && !x.bench && x.r === nr && x.c === t.c)) {
        t.r = nr; this.fx('leaves', t, { h: 0.4, s: 0.9, dur: 0.5 });
        if (!u.abSaid) { u.abSaid = 1; this.emit({ t: 'shout', u, text: AG.FOE_ABIL.gust.name, col: AG.FOE_ABIL.gust.color }); }
      }
    }
    // Rammstoß: der erste Stoß nach einem Anlauf betäubt
    if (u.ab === 'charge') {
      if (!(u.lastHitT > (u.movedAt || 0))) {
        t.stun = Math.max(t.stun, 1.2); this.fx('impact', t, { s: 1.3, dur: 0.4 }); this.emit({ t: 'shake', v: 4 });
        this.emit({ t: 'shout', u, text: AG.FOE_ABIL.charge.name, col: AG.FOE_ABIL.charge.color });
      }
      u.lastHitT = this.time;
    }
    // Kettenblitz: springt auf bis zu zwei Nachbarn des Ziels
    if (u.ab === 'chain') this.enemiesOf(u).filter(e => e !== t && !e.bench && cheb(e, t) === 1).slice(0, 2).forEach(e => {
      this.damage(u, e, u.atk * 0.5, { magic: true, noCrit: true }); this.fx('bolt', e, { h: 0.5, s: 0.9, dur: 0.35 }); this.say(u, 'chain');
    });
  };

  /* Rufer: zwei Schergen auf freie Felder nahe dem Rufer */
  P.summon = function (u) {
    const c0 = u.call; if (!c0) return;
    const occ = new Set(this.units.filter(x => x.alive).map(x => x.r * COLS + x.c)), spots = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const d = Math.max(Math.abs(r - u.r), Math.abs(c - u.c));
      if (!occ.has(r * COLS + c) && d >= 1 && d <= 2) spots.push({ r, c, d: d + (r > u.r ? 0.5 : 0) + Math.random() * 0.3 });
    }
    spots.sort((a, b) => a.d - b.d).slice(0, 2).forEach(p => {
      const m = makeUnit({ kind: c0.kind, side: 'foe', r: p.r, c: p.c, stats: Object.assign({}, c0.stats) });
      m.summoned = true; m.cd = 0.6;
      this.units.push(m);
      this.fx('levelup', m, { s: 1.1, dur: 0.6 });
      this.emit({ t: 'spawn', u: m });
    });
    this.emit({ t: 'shout', u, text: 'Rufer!', col: AG.AFFIX.rufer.color });
  };

  /* plain: ohne Synergie und Nähe (Lebensraub, Regeneration) · quiet: ohne Zahl (die Zahl zeigt dann das Sternfeld selbst) */
  P.heal = function (src, tgt, amt, plain, quiet) {
    if (!tgt.alive) return;
    const amped = !plain && this.casting === src && src.sfAT > this.time;   // Sternfeld: die verstärkte Fähigkeit
    amt = Math.round(amt * (amped ? 1 + src.sfAV : 1) * (src.side === 'hero' && !plain ? 1 + tv(this.on, 'alchemie') : 1) * (src.nearHand && !plain && src !== tgt && cheb(src, tgt) === 1 ? 1.3 : 1));
    if (tgt.curseT > this.time) amt = Math.round(amt * 0.5);   // Sumpffluch
    const hu = fdAll(tgt, 'healUp'), up = fdSum(hu, 'healUp');   // Honigwabe und Honigpilz: Heilung wirkt stärker
    if (up) amt = Math.round(amt * (1 + up));
    const real = Math.min(amt, tgt.maxHp - tgt.hp);
    tgt.hp += real;
    if (up) hu.forEach(f => { f.gh += real * f.healUp / (1 + up); });
    src.sHeal = (src.sHeal || 0) + real;
    if (tgt.fd && tgt.side === 'hero') this.fdHeal(tgt, real, amt - real);
    if (src.q && this.casting === src && !plain) { src.q.sh += real; src.q.sa += real * (this.healAtk || 0); }
    if (amped) this.ampGain(src, 'gh', real);
    if (real >= 1 && !quiet) this.emit({ t: 'heal', u: tgt, v: Math.round(real) });
  };

  /* Schild verleihen (zählt in der Statistik als Schutz) */
  P.shieldUp = function (src, tgt, amt) {
    const amped = this.casting === src && src.sfAT > this.time;
    if (amped) amt *= 1 + src.sfAV;
    if (src.nearHand && src !== tgt && cheb(src, tgt) === 1) amt *= 1.3;
    if (tgt.curseT > this.time) amt *= 0.5;
    tgt.shield += amt; src.sHeal = (src.sHeal || 0) + amt;
    if (tgt.q) tgt.q.sg += amt;
    if (tgt.fd) this.fdShield(tgt, amt);
    if (src.q && this.casting === src) src.q.ss += amt;
    if (amped) this.ampGain(src, 'gs', amt);
  };

  /* Zwillinge und Totenrufer: ein Gefallener geht nur zu Boden und steht wieder auf */
  P.downRole = function (t) {
    const down = (sec, hp, txt, col) => {
      t.hp = 1; t.shield = 0; t.burnT = 0; t.riseT = this.time + sec; t.riseHp = hp; t.riseTxt = txt; t.riseCol = col; t.stun = sec; t.wind = null;
      this.anim(t, 'ko', sec - 0.1);
    };
    if (t.role === 'zwilling') {
      const m = this.units.find(x => x !== t && x.alive && x.role === 'zwilling' && x.side === t.side);
      if (m && m.riseT > this.time) { this.kill(m); return false; }   // beide kurz nacheinander: aus
      if (m) { down(4, 0.5, 'Zwilling erwacht', AG.FOE_ROLES.zwilling.color); this.emit({ t: 'shout', u: m, text: 'Schnell, der Zwilling!', col: AG.FOE_ROLES.zwilling.color }); return true; }
      return false;
    }
    const nec = this.units.find(x => x.alive && x !== t && x.role === 'totenrufer' && x.side === t.side && x.raise && !(x.riseT > this.time));
    if (nec && !t.boss && !t.summoned) {
      nec.raise = 0; down(2.5, 0.6, 'Erweckt', AG.FOE_ROLES.totenrufer.color);
      this.anim(nec, 'skill', 0.6); this.emit({ t: 'shout', u: nec, text: 'Totenrufer!', col: AG.FOE_ROLES.totenrufer.color });
      return true;
    }
    return false;
  };
  P.kill = function (u) {
    u.alive = false; u.hp = 0; u.shield = 0; u.wind = null; u.stun = 0;
    this.anim(u, 'ko', 99); u.koT = 0;
    this.emit({ t: 'ko', u });
    if (u.side === 'foe') for (const h of this.units) if (h.alive && h.side === 'hero') { if (h.sf) this.sfKill(h); if (h.fd) { this.fdHorn(h); this.fdLead(h); } }
    if (u.po) this.fdSpread(u);
  };

  P.attack = function (u) {
    const t = u.target;
    // Raserei ab halbem Leben, Frost bremst
    if (has(u, 'raserei') && !u.raged && u.hp < u.maxHp * 0.5) { u.raged = 1; this.emit({ t: 'shout', u, text: 'Raserei!', col: AG.AFFIX.raserei.color }); }
    const spd = u.spd * (u.raged ? 1.5 : 1) * (u.hasteT > this.time ? 1.4 : 1) * hasteOf(this, u) * silkOf(this, u) / (u.slowT > this.time ? 1.35 : 1) / (this.iced(u) ? 1.7 : 1), rate = Math.min(1.7, Math.max(0.6, spd));
    this.anim(u, 'attack', 0.42 / rate);
    u.wind = { t: 0.17 / rate, act: 'attack', tgt: t };
    u.cd = 1 / spd;
  };

  P.resolve = function (u, w) {
    if (w.act === 'skill') return this.skill(u);
    const t = w.tgt;
    if (u.proj) {
      this.shoot(u, t, u.proj, 'basic');
      if (u.tal === 'tilda' && (u.atkN = (u.atkN || 0) + 1) % 4 === 0)
        this.enemiesOf(u).filter(e => e !== t && cheb(e, t) === 1).forEach((e, i) => this.timers.push({ t: 0.08 + i * 0.06, src: u, tgt: e, kind: u.proj, mult: 0.6, pas: 1 }));
    }
    else if (t.alive) {
      const dealt = this.basic(u, t);
      this.onHit(u, t, dealt);
      this.splash(u, t);
      this.fx(u.hitFx || 'impact', t, { s: u.hitFx === 'slash' ? 1.1 : 0.7, dur: 0.32, rot: u.hitFx === 'slash' ? (u.face > 0 ? 0 : Math.PI) : Math.random() * 6 });
    }
    if (u.maxMana) u.mana = Math.min(u.maxMana, u.mana + 10);
  };

  P.hitProj = function (p) {
    const u = p.src, t = p.tgt, f2 = p.fk && u.fd && u.fd[p.fk], dA = u.sDmg || 0;
    if (p.eff === 'star') {
      const amp = ampOf(this, u) * (p.more || 1);
      this.damage(u, t, u.atk * 2 * amp, { magic: true, skill: true });
      this.fx('levelup', t, { s: 1.1, dur: 0.45 });
    } else if (p.mult) {
      const d0 = u.sDmg || 0;
      this.damage(u, t, u.atk * p.mult, { magic: !!p.magic, skill: !p.pas, star: p.sf });
      if (p.sf && u.sf && u.sf[p.sf]) { u.sf[p.sf].gd += (u.sDmg || 0) - d0; if (p.ek) this.echoGain(u, p.ek, 'gd', (u.sDmg || 0) - d0); }   // Sternfeld: der zweite Schuss
      if (p.stun) t.stun = Math.max(t.stun, p.stun);
      this.fx('impact', t, { s: 0.8, dur: 0.32 });
    } else { const dealt = this.basic(u, t); this.onHit(u, t, dealt); this.splash(u, t); }
    if (f2) f2.gd += (u.sDmg || 0) - dA;   // Vollmond: die zweite Fähigkeit
  };

  /* Wucht: normale Treffer streifen alle direkt neben dem Ziel */
  P.splash = function (u, t) {
    if (!u.cleave || !u.alive) return;
    this.enemiesOf(u).filter(e => e !== t && cheb(e, t) === 1).forEach(e => {
      this.damage(u, e, u.atk * u.cleave, { noCrit: true });
      this.fx('impact', e, { s: 0.5, dur: 0.25 });
    });
  };

  P.shoot = function (u, t, kind, eff, from, extra) {
    const p = { kind, eff, src: u, tgt: t, ...(extra || {}), x: from ? from.c : u.px, y: from ? from.r : u.py, h0: from ? from.h : 0.5,
      tx: t.px, ty: t.py, speed: kind === 'bolt' ? 9 : kind === 'flask' ? 6 : 7.5, trail: [] };
    p.len = Math.hypot(p.tx - p.x, p.ty - p.y) || 0.01; p.go = 0;
    this.proj.push(p);
  };

  P.cast = function (u) {
    u.mana = Math.min(u.maxMana - 1, ((u.perks || NOP).manaOnCast || 0) + (u.krM || 0)); if (u.krM) u.krM = 0;
    u.cd = 0.5 / u.spd + 0.3;
    if (u.q) u.q.n++;
    this.anim(u, 'skill', 0.8); u.glow = 0.8;
    u.wind = { t: 0.32, act: 'skill' };
  };

  P.skill = function (u) {
    if (u.sf && !u.again) this.sfCast(u);
    const amp = ampOf(this, u);
    const near = (c, r) => this.enemiesOf(u).filter(e => cheb(e, c) <= r);
    const S = {
      barkwall: () => {
        const k = (1 + tv(this.on, 'alchemie')) * (1 + ((u.perks || NOP).amp || 0)) * (u.master ? 1.4 : 1);
        this.shieldUp(u, u, u.maxHp * 0.25 * k);
        this.fx('rune', u, { h: 0.02, s: 1.5, dur: 0.9, flat: true });
        this.fx('leaves', u, { h: 0.5, s: 1.2, dur: 0.7 });
        this.alliesOf(u).filter(a => a !== u && cheb(a, u) <= 1).forEach(a => {
          this.shieldUp(u, a, a.maxHp * 0.15 * k); this.fx('leaves', a, { h: 0.5, s: 0.8, dur: 0.6 });
        });
        this.emit({ t: 'shout', u, text: 'Borkenwall' });
      },
      starfall: () => {
        const t = u.target && u.target.alive ? u.target : this.pickTarget(u);
        if (!t) return;
        const ts = [t, ...near(t, 1).filter(e => e !== t)];
        ts.forEach((e, i) => this.timers.push({ t: i * 0.09, src: u, tgt: e }));
        this.emit({ t: 'shout', u, text: 'Sternenregen' });
      },
      spores: () => {
        const al = this.alliesOf(u).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp).slice(0, 2);
        al.forEach(a => {
          const byAtk = u.atk * 1.2 * amp, all = a.maxHp * 0.15 + byAtk;
          this.healAtk = byAtk / all; this.heal(u, a, all);
          this.fx('heal', a, { s: 1.2, dur: 0.9, rise: true });
        });
        this.fx('flask', u, { h: 1.05, s: 0.55, dur: 0.6, rise: true });
        this.emit({ t: 'shout', u, text: 'Sporenwolke' });
      },
      whirl: () => {
        this.fx('slash', u, { s: 1.9, dur: 0.45, spin: true });
        let es = near(u, 1);
        if (!es.length && u.target && u.target.alive) es = [u.target];
        es.forEach(e => { this.damage(u, e, u.atk * 1.5 * amp); this.fx('impact', e, { s: 0.7, dur: 0.3 }); });
        this.emit({ t: 'shout', u, text: 'Klingenwirbel' });
      },
      runebash: () => {
        const k = (1 + tv(this.on, 'alchemie')) * (1 + ((u.perks || NOP).amp || 0)) * (u.master ? 1.4 : 1);
        this.shieldUp(u, u, u.maxHp * 0.2 * k);
        this.fx('rune', u, { h: 0.02, s: 1.6, dur: 0.9, flat: true });
        near(u, 1).forEach(e => { this.damage(u, e, u.atk * 0.8 * amp); e.stun = Math.max(e.stun, 1.2); this.fx('impact', e, { s: 0.9, dur: 0.35 }); });
        this.emit({ t: 'shake', v: 4 });
        this.emit({ t: 'shout', u, text: 'Runenwall' });
      },
      volley: () => {
        const t = u.target && u.target.alive ? u.target : this.pickTarget(u);
        if (!t) return;
        const rest = this.enemiesOf(u).filter(e => e !== t).sort(() => Math.random() - 0.5).slice(0, 2);
        [t, ...rest].forEach((e, i) => this.timers.push({ t: i * 0.12, src: u, tgt: e, kind: u.proj, mult: 1.5 * amp }));
        this.fx('leaves', u, { h: 0.6, s: 1.1, dur: 0.6 });
        this.emit({ t: 'shout', u, text: 'Blättersalve' });
      },
      salvo: () => {
        const t = u.target && u.target.alive ? u.target : this.pickTarget(u);
        if (!t) return;
        for (let i = 0; i < 5; i++) this.timers.push({ t: i * 0.11, src: u, tgt: t, kind: u.proj, mult: 0.75 * amp });
        this.emit({ t: 'shout', u, text: 'Zahnradhagel' });
      },
      moonbeam: () => {
        const t = u.target && u.target.alive ? u.target : this.pickTarget(u);
        if (!t) return;
        const dealt = this.damage(u, t, u.atk * 2.4 * amp, { magic: true });
        t.stun = Math.max(t.stun, 1.5);
        if (u.tal === 'selene') {   // Mondsegen: der schwächste Verbündete wird geheilt
          const a = this.units.filter(x => x.alive && x.side === u.side && x.hp < x.maxHp).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
          if (a) { this.healAtk = 1; this.heal(u, a, dealt * 0.5); this.fx('heal', a, { s: 1.1, dur: 0.8, rise: true }); }
        }
        this.fx('levelup', t, { s: 1.4, dur: 0.6 });
        this.fx('rune', t, { h: 0.02, s: 1.1, dur: 0.7, flat: true });
        this.emit({ t: 'shout', u, text: 'Mondstrahl' });
      },
      shadowstrike: () => {
        const es = this.enemiesOf(u);
        if (!es.length) return;
        const t = es.sort((a, b) => a.hp - b.hp)[0];
        // hinter das schwächste Ziel springen, wenn dort Platz ist
        const free = (r, c) => r >= 0 && r < ROWS && c >= 0 && c < COLS && !this.units.some(x => x.alive && x !== u && x.r === r && x.c === c);
        const spots = [[t.r - 1, t.c], [t.r, t.c - 1], [t.r, t.c + 1], [t.r + 1, t.c], [t.r - 1, t.c - 1], [t.r - 1, t.c + 1], [t.r + 1, t.c - 1], [t.r + 1, t.c + 1]];
        const sp = spots.find(([r, c]) => free(r, c));
        this.fx('slash', u, { s: 1.2, dur: 0.3 });
        if (sp) { u.r = sp[0]; u.c = sp[1]; u.px = u.c; u.py = u.r; }
        u.target = t;
        this.damage(u, t, u.atk * 2.3 * amp);
        this.fx('slash', t, { s: 1.4, dur: 0.4, rot: Math.random() * 6 });
        this.emit({ t: 'shout', u, text: 'Schattenstoß' });
      },
      radiance: () => {
        this.alliesOf(u).forEach(a => {
          const byAtk = u.atk * 0.9 * amp, all = a.maxHp * 0.08 + byAtk;
          this.healAtk = byAtk / all; this.heal(u, a, all);
          this.fx('heal', a, { s: 1, dur: 0.8, rise: true });
        });
        this.fx('levelup', u, { s: 1.6, dur: 0.7 });
        this.emit({ t: 'shout', u, text: 'Lichtregen' });
      },
      eruption: () => {
        const t = u.target && u.target.alive ? u.target : this.pickTarget(u);
        if (!t) return;
        [t, ...near(t, 1).filter(e => e !== t)].forEach(e => {
          this.damage(u, e, u.atk * 1.5, { noCrit: true });
          e.stun = Math.max(e.stun, 1.3);
          this.fx('shard', e, { h: 0.15, s: 1.2, dur: 0.6, rot: -Math.PI / 2 });
          this.fx('impact', e, { h: 0.1, s: 1.1, dur: 0.4 });
        });
        this.emit({ t: 'shake', v: 10 });
        this.emit({ t: 'shout', u, text: 'Bernsteinbruch' });
      },
      crystalquake: () => {
        const t = u.target && u.target.alive ? u.target : this.pickTarget(u);
        if (!t) return;
        [t, ...near(t, 1).filter(e => e !== t)].forEach((e, i) => {
          this.damage(u, e, u.atk * 1.4, { noCrit: true });
          e.stun = Math.max(e.stun, 1.1);
          this.fx('shard', e, { h: 0.15, s: 1.3, dur: 0.7, rot: -Math.PI / 2 });
          this.fx('impact', e, { h: 0.1, s: 1.1, dur: 0.4 });
        });
        this.emit({ t: 'shake', v: 10 });
        this.emit({ t: 'shout', u, text: 'Kristallbeben' });
      },
      lanternsweep: () => {
        this.fx('slash', u, { s: 2.4, dur: 0.5, spin: true });
        let es = near(u, 2);
        if (!es.length && u.target && u.target.alive) es = [u.target];
        es.forEach(e => { this.damage(u, e, u.atk * 1.2, { noCrit: true }); this.fx('impact', e, { s: 0.8, dur: 0.35 }); });
        this.emit({ t: 'shake', v: 6 });
        this.emit({ t: 'shout', u, text: 'Laternenschwung' });
      },
      moonhowl: () => {
        this.enemiesOf(u).forEach(e => {
          this.damage(u, e, u.atk * 0.4, { noCrit: true, magic: true });
          e.stun = Math.max(e.stun, 0.6);
          this.fx('rune', e, { h: 0.02, s: 0.9, dur: 0.7, flat: true });
        });
        this.heal(u, u, u.maxHp * 0.05);
        this.fx('levelup', u, { s: 1.8, dur: 0.8 });
        this.emit({ t: 'shake', v: 5 });
        this.emit({ t: 'shout', u, text: 'Mondgeheul' });
      },
      thunderstorm: () => {
        const es = this.enemiesOf(u).filter(e => !e.bench).sort(() => Math.random() - 0.5).slice(0, 4);
        es.forEach((e, i) => this.timers.push({ t: i * 0.16, src: u, tgt: e, kind: 'bolt', mult: 1.3, stun: 0.5, sky: 1 }));
        this.fx('levelup', u, { s: 1.8, dur: 0.8 });
        this.emit({ t: 'shake', v: 6 });
        this.emit({ t: 'shout', u, text: 'Gewittersturm' });
      },
      tentacles: () => {
        // bevorzugt die hinteren Helden
        const es = this.enemiesOf(u).filter(e => !e.bench).sort((a, b) => (u.side === 'foe' ? b.r - a.r : a.r - b.r) + Math.random() * 1.5 - 0.75).slice(0, 3);
        es.forEach(e => {
          this.damage(u, e, u.atk * 1.2, { noCrit: true });
          e.stun = Math.max(e.stun, 0.9);
          this.fx('slash', e, { h: 0.1, s: 1.5, dur: 0.5, rot: -Math.PI / 2 });
          this.fx('impact', e, { h: 0.1, s: 1.2, dur: 0.4 });
          this.fx('rune', e, { h: 0.02, s: 1, dur: 0.6, flat: true });
        });
        this.emit({ t: 'shake', v: 9 });
        this.emit({ t: 'shout', u, text: 'Tentakelschlag' });
      },
      venombreath: () => {
        const t = u.target && u.target.alive ? u.target : this.pickTarget(u);
        if (!t) return;
        [t, ...near(t, 1).filter(e => e !== t)].forEach(e => {
          this.damage(u, e, u.atk * 0.9, { noCrit: true, magic: true });
          this.fx('flask', e, { h: 0.3, s: 1.1, dur: 0.5 });
        });
        for (let r = t.r - 1; r <= t.r + 1; r++) for (let c = t.c - 1; c <= t.c + 1; c++)
          if (r >= HERO_ROW - 1 && r < ROWS && c >= 0 && c < COLS && (u.side === 'foe' ? r >= HERO_ROW : true)) this.puddle(u, r, c, u.atk * 0.25, 4);
        this.emit({ t: 'shake', v: 6 });
        this.emit({ t: 'shout', u, text: 'Giftatem' });
      },
      duskreap: () => {
        // Dämmerschnitt: die ganze Reihe des Ziels
        const t = u.target && u.target.alive ? u.target : this.pickTarget(u);
        if (!t) return;
        this.enemiesOf(u).filter(e => !e.bench && e.r === t.r).forEach(e => {
          this.damage(u, e, u.atk * 1.3, { noCrit: true });
          this.fx('slash', e, { h: 0.4, s: 1.6, dur: 0.45, rot: u.face > 0 ? 0 : Math.PI });
        });
        this.emit({ t: 'shake', v: 7 });
        this.emit({ t: 'shout', u, text: 'Dämmerschnitt' });
      },
      duskfall: () => {
        // Ewige Dämmerung: Schaden an allen, und vier Sekunden lang nur noch Nahkampf
        this.darkT = this.time + 4;
        this.enemiesOf(u).filter(e => !e.bench).forEach(e => {
          this.damage(u, e, u.atk * 0.6, { noCrit: true, magic: true });
          e.blindT = this.time + 4;
          if (!e.range0) { e.range0 = e.range; e.range = 1; }
          this.fx('rune', e, { h: 0.02, s: 1, dur: 0.8, flat: true });
        });
        this.fx('levelup', u, { s: 2.2, dur: 1 });
        this.emit({ t: 'shake', v: 8 });
        this.emit({ t: 'shout', u, text: 'Ewige Dämmerung' });
      }
    };
    this.casting = u;
    try { S[u.skill] && S[u.skill](); } finally { this.casting = null; }
    if (u.again) return;   // das zweite Mal durch den Vollmond löst nichts Weiteres aus
    if (u.sf && u.alive) this.sfCastEnd(u);
    if (u.fd && u.alive) { this.krOrb(u); this.krHarp(u); this.fdCast(u); }
  };

  P.step = function (dt) {
    if (this.over) return;
    this.time += dt;
    if (this.kr) this.krTick(dt);
    this.timers = this.timers.filter(x => {
      if ((x.t -= dt) > 0) return true;
      const e = x.tgt;
      if (!e.alive || !x.src.alive) return false;
      if (x.again) { this.fdAgain(x.src, x.again); return false; }
      if (x.soul) { if (x.v > 0) { this.damage(x.src, e, x.v, { raw: true, noCrit: true, guarded: true, soul: true }); this.fx('rune', e, { h: 0.4, s: 0.6, dur: 0.3 }); } return false; }
      if (x.kind) this.shoot(x.src, e, x.kind, 'skill', x.sky ? { r: e.py - 2.8, c: e.px + 0.3, h: 1.5 } : null, { mult: x.mult, magic: !x.sf, stun: x.stun, pas: x.pas, sf: x.sf, ek: x.ek, fk: x.fk });
      else this.shoot(x.src, e, 'star', 'star', { r: e.py - 2.6, c: e.px + 0.7, h: 1.2 }, x.fk ? { fk: x.fk, more: x.more } : null);
      return false;
    });
    for (const u of this.units) {
      u.flash = Math.max(0, u.flash - dt); u.knock = Math.max(0, u.knock - dt); u.glow = Math.max(0, u.glow - dt);
      if (u.anim) { u.anim.t += dt; if (u.anim.t >= u.anim.dur) u.anim = null; }
      if (u.range0 && !(u.blindT > this.time && u.alive)) { u.range = u.range0; u.range0 = 0; }   // Ewige Dämmerung vorbei
      if (!u.alive) { u.koT += dt; continue; }
      // Großangriff: jede neue Betäubung wirft die Uhr zurück
      if (u.bigT != null) { if (u.stun > (u.bigSt || 0) + 0.01) this.disturb(u); u.bigSt = u.stun; }
      if (u.transT && this.time >= u.transT) this.transform(u);
      if (u.riseT && this.time >= u.riseT) {
        u.riseT = 0; u.hp = u.maxHp * (u.riseHp || 0.5);
        this.fx('levelup', u, { s: 1.3, dur: 0.7 }); this.fx('leaves', u, { h: 0.5, s: 1.1, dur: 0.6 });
        this.emit({ t: 'shout', u, text: u.riseTxt || AG.FOE_ABIL.undying.name, col: u.riseCol || AG.FOE_ABIL.undying.color });
        u.riseHp = u.riseTxt = u.riseCol = null;
      }
      const rg = (u.regen || 0) + (this.on.sylvaner && u.side === 'hero' && u.traits.includes('sylvaner') ? tv(this.on, 'sylvaner') : 0);
      if (rg && u.hp < u.maxHp) {
        u.regenAcc = (u.regenAcc || 0) + u.maxHp * rg * dt;
        if (u.regenAcc >= 12) { const h0 = u.sHeal || 0; this.heal(u, u, u.regenAcc, true); u.regenAcc = 0; const got = (u.sHeal || 0) - h0; if (u.q) u.q.rg += got * (u.regen || 0) / rg;
          // Honigpilz: gq = was er selbst heilt, ohne den Teil, um den er sich dabei verstärkt (gp – der steckt schon in gh)
          for (const k in u.fd) { const f = u.fd[k]; if (!f.rg) continue; const own = got * f.rg / rg, dbl = own * f.healUp / (1 + fdSum(fdAll(u, 'healUp'), 'healUp')); f.gq = (f.gq || 0) + own - dbl; f.gp = (f.gp || 0) + dbl; } }
      }
      if (u.po) { this.poiTick(u); if (!u.alive) continue; }
      if (u.fdSw) this.fdSwarm(u);
      // Brand: Schaden über Zeit in kleinen Schüben
      if (u.burnT > this.time) {
        u.burnAcc = (u.burnAcc || 0) + u.burnDps * dt;
        if (u.burnAcc >= 6 || u.burnT - this.time < dt) {
          const src = u.burnSrc && u.burnSrc.alive ? u.burnSrc : u, d0 = src.sDmg || 0;
          this.damage(src, u, Math.round(u.burnAcc), { raw: true, noCrit: true, guarded: true }); u.burnAcc = 0;
          if (u.burnSf && src !== u && src.sf && src.sf[u.burnSf]) { src.sf[u.burnSf].gd += (src.sDmg || 0) - d0; if (u.burnEk) this.echoGain(src, u.burnEk, 'gd', (src.sDmg || 0) - d0); }   // Brand aus einem Sternfeld
          if (!u.alive) continue;
        }
      }
      // Brandfelder brennen weiter, auch wenn ihr Brandstifter betäubt ist; Fallen schnappen immer zu
      if (u.role === 'brandstifter' && u.fireT != null && u.fireCells) this.fireTick(u, dt);
      if (u.role === 'fallensteller' && u.traps) this.trapTick(u);
      u.cd = Math.max(0, u.cd - dt);
      if (u.sf) this.sfTick(u, dt);
      if (u.sleep) {
        if (this.enemiesOf(u).some(e => !e.bench && cheb(e, u) <= 1)) this.wake(u); else continue;
      }
      if (u.ab && ABIL_T[u.ab]) this.abilTick(u, dt);
      if (u.stun > 0) { u.stun -= dt; continue; }
      if (u.role === 'belagerer' && u.siegeT != null) this.siegeTick(u, dt);
      if (u.role === 'priester' && u.healT != null) this.prayTick(u, dt);
      if (u.role === 'dieb' && u.stealT != null) { this.stealTick(u, dt); if (!u.alive) continue; }
      if (u.role === 'sturmrufer' && u.gustT != null) this.gustTick(u, dt);
      if (u.role === 'strudel' && u.pullT != null) this.pullTick(u, dt);
      if (u.bigT != null || u.bigRest != null) this.bigTick(u, dt);
      // laufen
      const dx = u.c - u.px, dy = u.r - u.py, dist = Math.hypot(dx, dy);
      u.moving = dist > 0.001;
      if (u.moving) {
        const s = Math.min(dist, 2.6 * (u.fast || 1) * hasteOf(this, u) * silkOf(this, u) / (u.slowT > this.time ? 1.3 : 1) / (!u.dash && this.iced(u) ? 1.6 : 1) * dt);
        u.px += dx / dist * s; u.py += dy / dist * s;
        u.movedAt = this.time;
        if (Math.abs(dx) > 0.05) u.face = Math.sign(dx);
        continue;
      }
      if (u.dash) { u.dash = 0; u.fast = u.fast0 || 1; if (u.role === 'rammbock') { this.ram(u); continue; } }
      if (u.wind) { u.wind.t -= dt; if (u.wind.t <= 0) { const w = u.wind; u.wind = null; this.resolve(u, w); } continue; }
      if (u.anim && (u.anim.pose === 'attack' || u.anim.pose === 'skill')) continue;
      u.retarget -= dt;
      if (!u.target || !u.target.alive || u.retarget <= 0) { u.target = this.pickTarget(u); u.retarget = 0.9; }
      // Rufer bleiben auf ihrem Platz: sie wehren sich nur gegen den, der in Reichweite kommt
      if (u.hold && (!u.target || cheb(u, u.target) > u.range)) { const n = this.enemiesOf(u).find(h => h.alive && !h.bench && !(h.riseT > this.time) && cheb(u, h) <= u.range); if (n) u.target = n; }
      const t = u.target;
      if (!t) continue;
      if (Math.abs(t.px - u.px) > 0.08) u.face = Math.sign(t.px - u.px);
      if (cheb(u, t) <= u.range) {
        if (u.cd <= 0) (u.maxMana && u.mana >= u.maxMana) ? this.cast(u) : this.attack(u);
      } else if (u.hold) { u.retarget = Math.min(u.retarget, 0.3); } else {
        const s = this.nextStep(u, t);
        if (s) { u.r = s.r; u.c = s.c; }
        else { u.retarget = 0; if (u.dive) u.blockedT = this.time + 2; }
      }
    }
    // Giftpfützen: schaden allen Gegnern, die darauf stehen
    this.hazards = this.hazards.filter(z => {
      z.t -= dt; z.acc += z.dps * dt;
      if (z.acc >= 8 || z.t <= 0) {
        const src = z.src && z.src.alive ? z.src : null;
        this.units.filter(x => x.alive && !x.bench && x.side !== z.side && x.r === z.r && x.c === z.c && !(x.riseT > this.time))
          .forEach(x => this.damage(src || x, x, Math.round(z.acc), { raw: true, noCrit: true, guarded: true }));
        z.acc = 0;
      }
      return z.t > 0;
    });
    // Geschosse
    this.proj = this.proj.filter(p => {
      if (p.tgt.alive) { p.tx = p.tgt.px; p.ty = p.tgt.py; }
      const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), s = p.speed * dt;
      p.trail.push([p.x, p.y, p.go / p.len]); if (p.trail.length > 7) p.trail.shift();
      if (d <= s) { if (p.tgt.alive) this.hitProj(p); return false; }
      p.x += dx / d * s; p.y += dy / d * s; p.go += s; p.ang = Math.atan2(dy, dx);
      return true;
    });
    if (!this.units.some(u => u.alive && u.side === 'foe')) this.over = 'win';
    else if (!this.units.some(u => u.alive && u.side === 'hero')) this.over = 'lose';
    else {
      if (!this.rage && this.time > RAGE_T) { this.rage = 1; this.emit({ t: 'rage' }); }
      // Notbremse (praktisch unerreichbar): wer anteilig mehr Leben übrig hat, gewinnt
      if (this.time > 150) {
        const pct = side => { const a = this.units.filter(u => u.side === side && !u.summoned), l = a.filter(u => u.alive); return l.reduce((s, u) => s + u.hp, 0) / Math.max(1, a.reduce((s, u) => s + u.maxHp, 0)); };
        this.over = pct('hero') >= pct('foe') ? 'win' : 'lose';
      }
    }
  };

  /* Speichern/Laden: Verweise auf Einheiten werden zu IDs */
  const REF = ['target', 'tgt', 'src', 'burnSrc', 'link', 'fix', 'ramT', 'soul', 'soulSrc'];
  function strip(o) {
    const r = {};
    for (const k in o) {
      if (k[0] === '_' || typeof o[k] === 'function') continue;
      const v = o[k];
      r[k] = REF.includes(k) ? (v ? v.uid : null) : (v && typeof v === 'object' && !Array.isArray(v) ? strip(v) : v);
    }
    return r;
  }
  /* ---------- Was jedes Stück im Rucksack gebracht hat (für den Reiter „Rucksack“ nach dem Kampf) ---------- */
  /* Mitschreiben beginnt mit dem echten Kampf (nie in den unsichtbaren Messungen). u.q sammelt je Held nur Summen:
     bn/bc = Schaden aus normalen Treffern (ohne/mit Krit), sn/sc = aus Fähigkeiten und Brand, th = Dornen der Ausrüstung,
     dp/dm = eingesteckt aus normalen/magischen Treffern, hp/ab = davon aus Leben/Schild, sg = erhaltener Schild (st beim Start, lo Notschild),
     sh/sa/ss = Heilung (davon aus Angriff) und Schild der Fähigkeit, rg/lh = Regeneration/Lebensraub (ls, ch: Anteile), rv = Wiederaufstehen,
     n = Fähigkeiten, m0/c0/d0 = Mana, Krit und Rüstung beim Start. u.gl = seine Stücke und Fundstücke beim Kampfbeginn. */
  function trackGear(sim, lists) {
    sim.units.forEach(u => {
      const gl = u.side === 'hero' && lists.get(u);
      if (!gl) return;
      u.gl = gl;
      u.q = { bn: 0, bc: 0, sn: 0, sc: 0, th: 0, dp: 0, dm: 0, hp: 0, ab: 0, sg: u.shield, st: u.perks.startShield ? u.maxHp * u.perks.startShield : 0, lo: 0,
        sh: 0, sa: 0, ss: 0, rg: 0, lh: 0, ls: 0, ch: 0, rv: 0, n: 0, m0: u.mana, c0: u.crit, d0: u.def };
    });
  }
  /* Was hätte dem Helden ohne ein Stück gefehlt? A = seine Werte mit allem, B = ohne dieses Stück (gleiche Rechnung wie unitStats).
     use = welcher Teil der Schilde der Gruppe wirklich etwas aufgehalten hat (0…1).
     → { d: Schaden, b: abgefangen, h: Heilung }; ein Stück kann in einem Punkt auch kosten (Tempo schwerer Rüstung). */
  function gearYield(u, A, B, use) {
    const Q = u.q, P1 = A.perks || NOP, P2 = B.perks || NOP, out = { d: 0, b: 0, h: 0 };
    if (!Q) return out;
    const dif = k => (A[k] || 0) - (B[k] || 0), prk = k => (P1[k] || 0) - (P2[k] || 0), part = (k, sum) => P1[k] ? sum * prk(k) / P1[k] : 0;
    const atk = B.atk / A.atk, spd = B.spd / A.spd, hp = B.hp / A.hp, amp = (1 + (P2.amp || 0)) / (1 + (P1.amp || 0));
    // Krit: So viele der gelandeten Krits wären ohne das Stück gewöhnliche Treffer gewesen
    const c1 = Math.min(1, Q.c0), c2 = Math.max(0, Math.min(1, Q.c0 - dif('crit'))), m1 = 1.6 + (P1.critDmg || 0) + Math.max(0, Q.c0 - 1), m2 = 1.6 + (P2.critDmg || 0) + Math.max(0, Q.c0 - dif('crit') - 1);
    const cr = c1 > 0 ? (c2 / c1 * m2 + (1 - c2 / c1)) / m1 : 1;
    // Mana: Anteil an allem, was die gewirkten Fähigkeiten gekostet haben
    const max = u.maxMana - 1, own = Q.m0 < max ? Q.m0 - (A.mana || 0) : (AG.COMBAT[u.kind].startMana || 0), m0 = P2.fullMana ? Q.m0 : Math.min(max, Math.max(0, own + (B.mana || 0)));
    const back = Math.min(max, P1.manaOnCast || 0) - Math.min(max, P2.manaOnCast || 0), mana = Q.n > 0 ? Math.max(0, 1 - (Math.max(0, Q.m0 - m0) + back * (Q.n - 1)) / (Q.n * u.maxMana)) : 1;
    out.d = (Q.bn + Q.bc) - (Q.bn + Q.bc * cr) * atk * spd + (Q.sn + Q.sc) - (Q.sn + Q.sc * cr) * atk * amp * mana + part('thorns', Q.th);
    // Rüstung und Leben: was ohne das Stück mehr durchgekommen wäre, und welchen Teil der Treffer sein Leben getragen hat; dazu Schilde, soweit sie etwas aufgehalten haben
    const dd = dif('def'), D = Q.d0, less = (sum, k) => sum * ((100 + D * k) / Math.max(20, 100 + (D - dd) * k) - 1);
    out.b = less(Q.dp, 3) + less(Q.dm, 1.5) + Q.hp * (1 - hp) + (part('startShield', Q.st) + part('lowShield', Q.lo) + Q.ss * (1 - hp * amp * mana)) * use;
    const L = Q.ls + Q.ch;
    out.h = Q.sh - (Q.sh - Q.sa + Q.sa * atk * amp) * mana + (A.regen ? Q.rg * dif('regen') / A.regen : 0) + part('revive', Q.rv)
      + (L > 0 ? Q.lh * ((A.ls ? Q.ls * dif('ls') / A.ls : 0) + part('critHeal', Q.ch)) / L : 0);
    return out;
  }
  P.snapshot = function () {
    return { time: this.time, over: this.over, darkT: this.darkT || 0, howlT: this.howlT || 0, howlK: this.howlK || 0, kr: this.kr ? strip(this.kr) : null, units: this.units.map(u => strip(u)),
      proj: this.proj.map(p => strip(p)), timers: this.timers.map(t => strip(t)), hazards: this.hazards.map(z => strip(z)) };
  };
  function restore(snap) {
    const units = snap.units.map(u => Object.assign({}, u));
    const by = {}; units.forEach(u => { by[u.uid] = u; });
    const fix = o => { REF.forEach(k => { if (k in o) o[k] = o[k] != null ? by[o[k]] || null : null; });
      if (o.wind) fix(o.wind); return o; };
    units.forEach(fix);
    units.forEach(u => { if (u.side === 'hero' && AG.HEROES[u.kind]) u.traits = AG.HEROES[u.kind].traits; });
    UID = Math.max(UID, ...units.map(u => u.uid + 1));
    const sim = new Sim(units, true);
    sim.time = snap.time; sim.over = snap.over; sim.darkT = snap.darkT || 0; sim.howlT = snap.howlT || 0; sim.howlK = snap.howlK || 0; sim.kr = snap.kr || null;
    sim.proj = snap.proj.map(p => fix(Object.assign({}, p))).filter(p => p.src && p.tgt);
    sim.timers = snap.timers.map(t => fix(Object.assign({}, t))).filter(t => t.src && t.tgt);
    sim.hazards = (snap.hazards || []).map(z => fix(Object.assign({}, z)));
    return sim;
  }

  AG.Sim = { ROWS, COLS, HERO_ROW, restore, rolePlan, bigPlan, bigTarget, bigRow, gustPlan, pullPlan, huntTarget, sheltered, firstTarget, STEAL_T, TRAIT_NEED, TRAIT_TIERS, traitInfo, traitLine, traitCounts, posInfo, makeUnit, foeStats, trackGear, gearYield, Sim, cheb };
})();
