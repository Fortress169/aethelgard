/* Expedition: Pfadkarte mit 3 Abschnitten, Herzen, Sternfunken und Segen */
(function () {
  const SECTIONS = 3, PER = 4;             // 3 Abschnitte × 4 Stationen
  const FLOORS = SECTIONS * PER;
  const HEARTS = 3;
  const hurt = r => { if (r.hearts > 1) { r.hearts--; r.lostHearts = (r.lostHearts || 0) + 1; return '−1 Herz.'; } return 'Zum Glück nur ein Kratzer.'; };   // nie das letzte Herz
  const LOSS_COINS = 3;    // Trostgeld nach einer Niederlage: genug, um für den Neuversuch nachzurüsten
  const START_COINS = 10;   // leere Hand zu Beginn: Gratis-Wahl + Startkapital für etwa drei weitere Helden
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* Wer im Gebiet wohnt (Flüsterwald hat eigene Kobolde) */
  const POOL = { fluesterwald: { foes: ['funkenkobold', 'feuerkobold', 'aschegeist'], boss: 'bernsteinwaechter' } };
  /* ab der 3. Stufe eines Gebiets kommen seine zwei besonderen Bewohner dazu (k = Stufe im Gebiet) */
  const EXTRA_FROM = 3;
  function poolFor(regionId, k) {
    const r = AG.REGIONS.find(x => x.id === regionId), base = POOL[regionId] || { foes: r.enemies, boss: r.boss || null };
    return k >= EXTRA_FROM && r.extra ? { foes: [...base.foes, ...r.extra], base: base.foes, boss: base.boss } : { ...base, base: base.foes };
  }

  const KINDS = {
    fight: { name: 'Kampf', icon: 'i-swords' },
    elite: { name: 'Elite', icon: 'i-skull' },
    boss:  { name: 'Boss', icon: 'i-boss' },
    rest:  { name: 'Lagerfeuer', icon: 'i-rest' },
    event: { name: 'Begegnung', icon: 'i-event' },
    shop:  { name: 'Händler', icon: 'i-shop' }
  };

  /* v: [Wert auf Karten mit den einfachen Ereignissen, Wert auf Karten mit Figuren (run.enc)] – dort sind alle Segen etwa so viel wert wie
     Eichenkraft. Welcher gilt: AG.Expedition.blessVal · txt(Wert) = der Satz dazu (AG.Expedition.blessText) */
  const pc = v => `+${Math.round(v * 100)}\u00a0%`;
  const BLESSINGS = {
    eichenkraft:  { name: 'Eichenkraft',    v: [0.2, 0.2],   txt: v => `${pc(v)} Leben für alle Helden.`,          icon: 'i-heart' },
    funkenklinge: { name: 'Funkenklinge',   v: [0.15, 0.4],  txt: v => `${pc(v)} Angriff für alle Helden.`,        icon: 'i-swords' },
    flinkepfoten: { name: 'Flinke Pfoten',  v: [0.15, 0.4],  txt: v => `${pc(v)} Angriffstempo für alle Helden.`,  icon: 'it-boots' },
    sternenstaub: { name: 'Sternenstaub',   v: [35, 30],     txt: (v, enc) => enc ? `Helden starten mit voller Mana. Nach\u00a0jeder Fähigkeit +${v}\u00a0Mana.` : `Helden starten jeden Kampf mit +${v} Mana.`, icon: 'it-crystal' },
    rindenhaut:   { name: 'Rindenhaut',     v: [12, 22],     txt: v => `+${v} Rüstung für alle Helden.`,          icon: 'it-shield' },
    zweitesherz:  { name: 'Zweites Herz',   v: [1, 1],       txt: () => '+1 Herz (auch über das Maximum).',      icon: 'i-heart' },
    gluecksfund:  { name: 'Glücksfund',     v: [2, 2],       txt: v => `Jeder Sieg bringt +${v * AG.Expedition.purse()} Sternfunken extra.`, icon: 'i-coin' }
  };
  /* Training am Lagerfeuer, je Mal: [Angriff, Leben] ohne und mit Figuren auf der Karte */
  const TRAIN = [[0.08, 0], [0.1, 0.1]];

  /* Monoton verbinden: jede Station bekommt Vorgänger, Linien kreuzen sich nie */
  function link(a, b) {
    const n = a.length, m = b.length;
    a.forEach((node, i) => {
      const lo = Math.floor(i * m / n), hi = Math.max(lo, Math.ceil((i + 1) * m / n) - 1);
      for (let j = lo; j <= hi; j++) node.next.push(b[j].id);
    });
  }

  function fightFor(regionId, sec, step, kind, stage) {
    const r = AG.REGIONS.find(x => x.id === regionId), danger = r.danger || 1;
    // Stärke der Gegner kommt von der Stufe auf dem Pfad (tier), unabhängig von den Totenköpfen der Anzeige
    const st = AG.stage(stage || (AG.pathRegions().indexOf(r) + 1) * AG.PATH_PER), P0 = poolFor(regionId, st.k);
    // Harte Stelle: statt des Bosses führt der zäheste Bewohner als Wächter die Gruppe an
    const guard = kind === 'boss' && st.kind === 'guard';
    const P = guard ? { foes: P0.foes, boss: null } : P0;
    // Eigener Boss ist schon für sich stark (−0.2); ohne eigenen Boss führt ein Anführer die Gruppe an
    const scale = st.tier + sec * 0.14 + step * 0.03 + (kind === 'elite' ? 0.2 : kind === 'boss' && P.boss ? -0.2 : 0);
    let n = Math.min(6, 3 + (sec >= 1 ? 1 : 0) + (step >= 2 ? 1 : 0) - (kind === 'elite' && sec >= 1 ? 1 : 0));
    let foes = [];
    const used = new Set();
    const put = (k, rows) => {
      for (const row of rows) {
        const cols = shuffle([0, 1, 2, 3, 4]);
        for (const c of cols) if (!used.has(row * 5 + c)) { used.add(row * 5 + c); foes.push([k, row, c]); return; }
      }
    };
    const echoGuard = guard && r.echoes;
    if (echoGuard) {
      // Zwielichtburg, harte Stelle: zwei Echos alter Bosse als Champions statt eines Anführers
      echoesFor(st).forEach((k, i) => foes.push([k, 1, i ? 3 : 1, 1]));
      [1, 3, 6, 8].forEach(i => used.add(i));
      n = 4;
    } else if (kind === 'boss') {
      // ohne eigenen Boss: der zäheste Bewohner des Gebiets als großer Anführer, dazu mehr Gefolge
      const lead = P.boss || [...P0.base].sort((a, b) => AG.COMBAT[b].hp - AG.COMBAT[a].hp)[0];
      foes.push(P.boss ? [lead, 1, 2] : [lead, 1, 2, 2]); [1, 2, 3, 6, 7, 8].forEach(i => used.add(i));   // Boss braucht Platz
      n = 4;
    }
    // Gefolge eines Anführers: keine zweite Kopie von ihm, damit er herausragt
    const escort = kind === 'boss' && !P.boss ? P.foes.filter(k => k !== foes[0][0]) : P.foes;
    for (let i = foes.length; i < n; i++) {
      const k = pick(escort), ranged = (AG.COMBAT[k].range || 1) > 1;
      put(k, ranged ? [0, 1, 2] : [2, 1, 0]);
    }
    // Elite: ein bzw. zwei Champions – größer, stärker, mit Aura
    if (kind === 'elite') shuffle(foes.map((f, i) => i)).slice(0, sec === 0 ? 1 : 2).forEach(i => { foes[i][3] = 1; });
    // Zwielichtburg: Spiegelbilder deiner Helden (ab der 2. Stufe) und in Elite-Kämpfen ein Echo eines alten Bosses
    if (r.mirrors && kind !== 'boss' && st.k >= 2) {
      const trupp = mirrorPool(), n2 = kind === 'elite' || sec >= 1 ? 1 : Math.random() < 0.5 ? 1 : 0;
      shuffle(foes.map((f, i) => i).filter(i => !foes[i][3])).slice(0, n2).forEach(i => { foes[i][0] = 'spiegel_' + pick(trupp); });
    }
    if (r.echoes && kind === 'elite') {
      const i = foes.findIndex(f => !f[3] && !/^spiegel_/.test(f[0]));
      if (i >= 0) foes[i][0] = pick(r.echoes);
    }
    // Eigenschaften: fest je Stufe und Station, damit man sich beim Neuversuch darauf einstellen kann
    const aff = affixesFor(st, sec, step, kind);
    if (aff.length) {
      const fin = sec === SECTIONS - 1 && step === PER - 1;
      if (kind === 'elite' && fin) {
        // Schlusskampf einer Stufe: der erste Champion ist immer dieselbe Art (so zeigt ihn die Karte)
        const ck = champOf(st), ci = foes.findIndex(f => f[3]);
        if (ci >= 0 && foes[ci][0] !== ck) foes[ci][0] = ck;
      }
      foes.forEach(f => { if (f[3] || (kind === 'boss' && f === foes[0])) { f[3] = f[3] || 0; f[4] = aff; } });
    }
    // Großangriffe (Gegner mit Uhr): anfangs statt eines Kampfplans, später zusätzlich
    const BG = bigsFor(st, kind, sec, step);
    // Kampfplan (benannte Taktik) – sonst einzelne Rollen wie bisher
    const plan = BG && BG.solo ? null : planFor(st, kind);
    if (plan) {
      const PL = AG.PLANS[plan];
      fitForPlan(foes, PL, P.foes);
      // Nahkampf-Rollen zuerst, damit Bannerträger oder Fallensteller ihnen keinen Nahkämpfer wegnehmen; der Schildträger zuletzt – er stellt sich vor die anderen
      const rank = r => /^(meuchler|rammbock)$/.test(r) ? 0 : r === 'schild' ? 2 : 1, ord = PL.roles.map((ro, i) => i).sort((a, b) => rank(PL.roles[a]) - rank(PL.roles[b]));
      assignRoles(foes, { pool: ord.map(i => PL.roles[i]), n: PL.roles.length, cols: PL.cols && ord.map(i => PL.cols[i]), traps: PL.traps });
    } else if (!BG) assignRoles(foes, rolesFor(st, kind, sec));
    const big = BG ? placeBigs(foes, BG.ids, P.foes) : [];
    const hasPlan = plan && AG.PLANS[plan].roles.every((ro, i, a) => foes.filter(f => f[5] === ro).length >= a.filter(x => x === ro).length);
    const NAMES = r.names || AG.REGIONS.find(x => x.id === 'fluesterwald').names;
    const name = guard ? `${/tor$/.test(st.name) ? 'Das' : 'Die'} ${st.name}` : kind === 'boss' ? (P.boss ? AG.ENEMIES[P.boss].name : (r.leader || 'Der Anführer')) : pick(NAMES[kind]);
    const gold = Math.round((kind === 'boss' ? 160 : kind === 'elite' ? 90 : 45) * (1 + (danger - 1) * 0.5) + sec * 15);
    const reward = { gold, coins: kind === 'boss' ? 0 : kind === 'elite' ? 7 : 4, amber: guard ? 1 + Math.ceil(danger / 2) : kind === 'boss' ? 2 + danger : kind === 'elite' ? 1 : 0,
      item: kind === 'elite' || kind === 'boss', chance: kind === 'fight' };
    // Gegner wachsen mit: später hat man meist schon verschmolzene ★★-Helden. Dazu der Ausgleich für den Rucksack (AG.PACK.EASE),
    // für die Fundstücke (AG.PACK.FIND; fm merkt sich der Kampf, damit die Probe ihn der Gruppe zurechnen kann) und der feste
    // Aufschlag für Sternfelder (AG.PACK.STARS; für alle gleich, sx merkt sich der Kampf). af: der Zuschlag ab Stufe 21 (AG.PACK.AFTER)
    const fm = AG.PACK.finds(st.n, sec), sx = AG.PACK.stars(st.n, sec), af = AG.PACK.after(st.n, sec, step), mul = (1 + sec * 0.1) * AG.PACK.ease(st.n, sec) * af * fm * sx;
    const out = { name, plan: hasPlan ? plan : undefined, big: big.length ? big : undefined, boss: kind === 'boss', guard, elite: kind === 'elite', scale, mul, zh: st.n > 2 * AG.PATH_PER && af > 1 ? AG.zaeh(st.n, af) : undefined, fm: fm > 1 ? fm : undefined, sx: sx > 1 ? sx : undefined, foes, reward, aff, call: [...P0.base].sort((a, b) => AG.COMBAT[a].hp - AG.COMBAT[b].hp)[0] };
    // Endboss: welche zwei Echos er bei der Verwandlung ruft
    if (kind === 'boss' && P.boss && AG.COMBAT[P.boss].next) out.echoes = echoesFor(st);
    return out;
  }
  /* Großangriffe eines Kampfes (AG.BIG, region.bigs: Stufe im Gebiet → Großangriff).
     Bis region.bigMix gibt es sie nur allein (solo: kein Kampfplan, keine Rollen), damit man beides einzeln lernt:
     normale Kämpfe zur Hälfte, die Elite des ersten Abschnitts immer. Ab bigMix kommen sie zum Kampfplan dazu.
     Normale Kämpfe haben höchstens einen, Elite höchstens zwei verschiedene, der Boss seinen eigenen. */
  function bigsFor(st, kind, sec, step) {
    const r = st.region, m = r.bigs;
    if (!m) return null;
    if (kind === 'boss') return st.kind === 'boss' && r.bossBig ? { ids: [r.bossBig], solo: false } : null;
    const at = Object.keys(m).map(Number).filter(x => x <= st.k).sort((a, b) => a - b), old = r.oldBigs || [], open = [...old, ...at.map(x => m[x])];
    if (!at.length) return null;
    // der neueste steht vorn, solange er neu ist (drei Stufen lang) – danach kommen alle gleich oft
    const mix = st.k >= (r.bigMix || 99), now = st.k - at[at.length - 1] < 3, nw = now ? open[open.length - 1] : pick(open), fresh = !!m[st.k];
    if (kind === 'elite') {
      if (!mix && sec !== 0) return null;
      // dazu ein zweiter anderer – nie zwei der gleichen Art, damit man auf dem Brett jeden sofort erkennt
      const rest = shuffle(open.filter(x => AG.BIG[x].kind !== AG.BIG[nw].kind));
      return { ids: [nw, ...rest].slice(0, 2), solo: !mix };
    }
    const pool = open.filter(x => !AG.BIG[x].elite);
    if (!pool.length) return null;
    const nf = now ? pool[pool.length - 1] : pick(pool);
    // ein gerade neuer Großangriff steht gleich am Anfang der Stufe, damit man ihn kennenlernt
    const first = sec === 0 && step === 0 && fresh && nf === nw;
    if (!first && Math.random() >= 0.5) return null;
    // … und zwar allein, ohne Kampfplan
    return { ids: [first || pool.length === 1 || Math.random() < 0.6 ? nf : pick(pool.filter(x => x !== nf))], solo: !mix || first };
  }
  /* Träger bestimmen: ein Gegner der passenden Art ohne Rolle (Champions zuletzt); fehlt er, wird ein anderer dazu.
     Feld-Angriffe bekommen ihre festen Felder (f[6]), der Träger steht im Eintrag f[7]. */
  function placeBigs(foes, ids, pool) {
    const C = f => AG.COMBAT[f[0]], out = [];
    const ok = f => !f[5] && !f[7] && !AG.VARIANT[f[0]];
    ids.forEach(id => {
      const B = AG.BIG[id];
      let f;
      if (B.boss) f = foes.find(x => x[0] === B.by);
      else {
        // Rufer (hold) stehen hinten: der hinterste Kandidat zuerst
        const free = foes.filter(x => ok(x) && !C(x).boss && x[3] !== 2).sort((a, b) => (a[3] ? 1 : 0) - (b[3] ? 1 : 0) || (B.hold ? a[1] - b[1] : 0));
        f = free.find(x => x[0] === B.by);
        // niemand von seiner Art da: ein freier Gegner wird zu einem (am liebsten einer, der ohnehin gleich kämpft)
        if (!f) { const same = x => ((C(x).range || 1) > 1) === ((AG.COMBAT[B.by].range || 1) > 1);
          f = free.filter(x => !x[3]).sort((a, b) => (same(b) ? 1 : 0) - (same(a) ? 1 : 0) || (B.hold ? a[1] - b[1] : 0))[0]; if (f) f[0] = B.by; }
        // … und rücken in die hinterste Reihe, wenn dort noch ein Feld frei ist
        if (f && B.hold && !f[3] && f[1] > 0) { const cs = [0, 1, 2, 3, 4].filter(c => !foes.some(x => x[1] === 0 && x[2] === c)).sort((a, b) => Math.abs(a - f[2]) - Math.abs(b - f[2]));
          if (cs.length) { f[1] = 0; f[2] = cs[0]; } }
      }
      if (!f) return;
      for (let i = 3; i < 7; i++) if (f[i] === undefined) f[i] = 0;
      f[7] = id;
      if (id === 'funkenregen') {
        // fünf Felder als Kreuz, nahe seiner Spalte; zwei Kreuze eines Kampfes liegen nie in derselben Spalte
        const taken = foes.filter(x => x !== f && x[7] === id && x[6]).map(x => x[6][0][1]);
        const cs = [1, 2, 3].filter(c => !taken.includes(c)).sort((a, b) => Math.abs(a - f[2]) - Math.abs(b - f[2]) || Math.random() - 0.5), c = cs[0];
        f[6] = [[5, c], [4, c], [6, c], [5, c - 1], [5, c + 1]];
      }
      if (id === 'eiszapfen') f[6] = [2, 3, 4, 5, 6].map(r => [r, f[2]]);   // eine ganze Spalte
      if (id === 'bernsteinflut') {
        // zwei der drei Heldenreihen, abwechselnd; die dritte bleibt frei
        const rows = shuffle([4, 5, 6]).slice(0, 2);
        f[6] = rows;
      }
      out.push(id);
    });
    return out;
  }
  /* Kampfplan eines Kampfes: der neueste des Gebiets kommt am häufigsten; Elite, harte Stelle und Boss nehmen die schweren */
  function planFor(st, kind) {
    const r = st.region, keys = m => Object.keys(m || {}).map(Number).filter(x => x <= st.k).sort((a, b) => a - b);
    if (!r.plans) return null;
    if (kind === 'boss' && st.kind === 'boss') return r.bossPlan || null;
    // m: die neuen Pläne des Gebiets, old: was man aus früheren Gebieten schon kennt
    const hard = kind !== 'fight' && (keys(r.elitePlans).length || r.oldElite), m = hard ? r.elitePlans : r.plans, old = (hard ? r.oldElite : r.oldPlans) || [];
    const at = keys(m), L = [...old, ...at.map(x => m[x])];
    if (!L.length) return null;
    const now = at.length && (!old.length || st.k - at[at.length - 1] < 3), nw = L[L.length - 1];
    if (!now) return pick(L);
    return kind === 'boss' || L.length === 1 || Math.random() < 0.55 ? nw : pick(L.slice(0, -1));
  }
  /* Ein Plan braucht Nahkämpfer für Meuchler, Rammbock und Schildträger: fehlen sie, treten Nahkämpfer des Gebiets an die Stelle von Schützen */
  function fitForPlan(foes, PL, pool) {
    const C = k => AG.COMBAT[k];
    const melee = k => (C(k).range || 1) <= 1 && !['mimic', 'blink'].includes(C(k).ab);
    const big = f => C(f[0]).boss || f[3] === 2 || AG.VARIANT[f[0]];
    const MEL = ['meuchler', 'rammbock', 'schild'], want = PL.roles.filter(r => MEL.includes(r)).length;
    const mk = pool.filter(melee);
    if (!mk.length) return;
    let have = foes.filter(f => !big(f) && melee(f[0])).length;
    // Schützen: wer nicht für Fallensteller oder Bannerträger gebraucht wird (Champions zuletzt)
    const keep = PL.roles.length - want;
    const cand = foes.filter(f => !big(f) && !melee(f[0])).sort((a, b) => (a[3] ? 1 : 0) - (b[3] ? 1 : 0));
    for (let i = 0; have < want && i < cand.length - Math.min(keep, cand.length - 1); i++) { cand[i][0] = pick(mk); have++; }
  }
  /* Gegnerrollen (AG.FOE_ROLES): ab bestimmten Stufen bekommen einige Gegner feste Aufgaben */
  function rolesFor(st, kind, sec) {
    const open = Object.keys(AG.FOE_ROLES).filter(k => st.n >= AG.FOE_ROLES[k].from).sort((a, b) => AG.FOE_ROLES[a].from - AG.FOE_ROLES[b].from);
    if (!open.length) return [];
    const n = kind === 'fight' ? (st.n < 11 ? (Math.random() < 0.6 ? 1 : 0) : 1 + (st.n >= 30 && sec >= 1 && Math.random() < 0.5 ? 1 : 0))
      : kind === 'elite' ? 1 + (st.n >= 20 ? 1 : 0) + (st.n >= 50 && sec >= 1 ? 1 : 0)
      : 1 + (st.n >= 30 ? 1 : 0);
    const n2 = n + (st.n >= 91 ? 1 : 0);   // Zwielichtburg: die schwersten Kombinationen
    // eine gerade neue Rolle kommt zuerst dran, damit man sie kennenlernt
    const pool = shuffle(open.slice()), nw = open[open.length - 1];
    if (st.n - AG.FOE_ROLES[nw].from < 3) { pool.splice(pool.indexOf(nw), 1); pool.unshift(nw); }
    return { pool, n: n2 };
  }
  function assignRoles(foes, R) {
    if (!R.n) return;
    const C = f => AG.COMBAT[f[0]];
    const big = f => C(f).boss || f[3] === 2 || (AG.VARIANT[f[0]] && f[3]);
    const bigs = foes.filter(big);
    // Felder, die ein großer Boss mit seinem Bild belegt (seine Reihe und darüber, eine Spalte zu jeder Seite)
    const blocked = (r, c) => bigs.some(b => r <= b[1] && Math.abs(c - b[2]) <= 1);
    const free = f => !f[5] && !big(f) && !AG.VARIANT[f[0]];
    // Nahkämpfer, die sich normal bewegen (Mimik schläft, Irrlicht springt selbst)
    const melee = f => (C(f).range || 1) <= 1 && !['mimic', 'blink'].includes(C(f).ab);
    const at = (r, c) => foes.find(f => f[1] === r && f[2] === c);
    // f auf (r, c) setzen; wer dort steht, tauscht den Platz (Große und Rollenträger bleiben stehen)
    const moveTo = (f, r, c) => {
      if (blocked(r, c)) return false;
      const o = at(r, c);
      if (o === f) return true;
      if (o && (big(o) || o[5])) return false;
      if (o) { o[1] = f[1]; o[2] = f[2]; }
      f[1] = r; f[2] = c; return true;
    };
    const byCol = (f, r) => [0, 1, 2, 3, 4].sort((a, b) => Math.abs(a - f[2]) - Math.abs(b - f[2])).some(c => moveTo(f, r, c));
    const pickOne = (list, sort) => list.filter(free).sort(sort)[0];
    let got = 0;
    R.pool.forEach((role, ri) => {
      if (got >= R.n) return;
      let f;
      if (role === 'rammbock') { f = pickOne(foes.filter(melee), (a, b) => C(b).hp - C(a).hp); if (f && !byCol(f, 2)) f = null; }
      else if (role === 'meuchler') f = pickOne(foes.filter(melee), (a, b) => C(a).hp - C(b).hp);
      else if (role === 'banner') {
        f = pickOne(foes, (a, b) => Math.abs(a[1] - 1) - Math.abs(b[1] - 1));
        // dorthin, wo er die meisten Nachbarn anfeuert
        if (f) { const near = (r, c) => foes.filter(x => x !== f && Math.max(Math.abs(x[1] - r), Math.abs(x[2] - c)) === 1).length;
          const spots = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) spots.push([r, c]);
          spots.sort((a, b) => near(b[0], b[1]) - near(a[0], a[1]) || Math.abs(a[0] - 1) - Math.abs(b[0] - 1) || Math.abs(a[1] - 2) - Math.abs(b[1] - 2)).some(([r, c]) => moveTo(f, r, c)); }
      }
      else if (role === 'belagerer') { f = pickOne(foes, (a, b) => (C(b).range || 1) - (C(a).range || 1)); if (f && !byCol(f, 0)) f = null; }
      else if (role === 'schild') {
        f = pickOne(foes.filter(melee), (a, b) => C(b).def - C(a).def);
        if (f) {
          // die Spalte mit den meisten Gegnern dahinter – im Kampfplan die des Mitstreiters, der dort eine Rolle hat
          const cols = [0, 1, 2, 3, 4].filter(c => !blocked(2, c)).map(c => ({ c, n: foes.filter(x => x !== f && x[2] === c && x[1] < 2).reduce((a, x) => a + (R.cols && x[5] ? 3 : 1), 0) }))
            .sort((a, b) => b.n - a.n || Math.abs(a.c - 2) - Math.abs(b.c - 2));
          const ok = cols.some(({ c, n }) => n > 0 && moveTo(f, 2, c));
          if (!ok) {
            // niemand dahinter: einen Mitstreiter hinter ihn stellen
            if (!byCol(f, 2)) f = null;
            else { const m = foes.find(x => x !== f && free(x) && x[1] === 2); if (!(m && moveTo(m, 1, f[2]))) f = null; }
          }
        }
      }
      else if (role === 'priester') {
        // ein Fernkämpfer in der Mitte seines Trupps (Reihe 1, wo die meisten Verbündeten um ihn stehen)
        f = pickOne(foes.filter(x => !['mimic', 'blink'].includes(C(x).ab)), (a, b) => (C(b).range || 1) - (C(a).range || 1));
        if (f) {
          const near = c => foes.filter(x => x !== f && Math.abs(x[1] - 1) <= 1 && Math.abs(x[2] - c) <= 1).length;
          if (![0, 1, 2, 3, 4].sort((a, b) => near(b) - near(a) || Math.abs(a - 2) - Math.abs(b - 2)).some(c => moveTo(f, 1, c))) f = null;
        }
      }
      else if (role === 'spiegler') { f = pickOne(foes.filter(melee), (a, b) => C(b).hp - C(a).hp); if (f && !byCol(f, 2)) f = null; }
      else if (role === 'frostweber' || role === 'sturmrufer' || role === 'totenrufer') {
        f = pickOne(foes, (a, b) => (C(b).range || 1) - (C(a).range || 1));
        if (f && role !== 'frostweber') byCol(f, 0);
      }
      else if (role === 'seelenbinder') f = pickOne(foes, (a, b) => (C(b).range || 1) - (C(a).range || 1) || a[1] - b[1]);
      else if (role === 'tintenwerfer') {
        f = pickOne(foes, (a, b) => (C(b).range || 1) - (C(a).range || 1));
        if (f) { const near = c => foes.filter(x => x !== f && Math.abs(x[1] - 1) <= 1 && Math.abs(x[2] - c) <= 1).length;
          [0, 1, 2, 3, 4].sort((a, b) => near(b) - near(a) || Math.abs(a - 2) - Math.abs(b - 2)).some(c => moveTo(f, 1, c)); }
      }
      else if (role === 'fallensteller') {
        f = pickOne(foes, (a, b) => (C(b).range || 1) - (C(a).range || 1));
        if (f) {
          // zwei Fallen auf deiner Seite, nahe seiner Spalte
          const cc = Math.min(3, Math.max(1, f[2])), cells = [], out = [];
          for (let r = 4; r <= 6; r++) for (let c = cc - 1; c <= cc + 1; c++) cells.push([r, c]);
          // Fallen nie direkt nebeneinander (sonst wäre ein Feld ein einziges Fallennest)
          shuffle(cells).forEach(q => { if (out.length < (R.traps || 2) && out.every(o => Math.abs(q[0] - o[0]) + Math.abs(q[1] - o[1]) >= 2)) out.push(q); });
          f[6] = out;
        }
      }
      else if (role === 'dieb') f = pickOne(foes.filter(melee), (a, b) => C(a).hp - C(b).hp);
      else if (role === 'sturzflieger') f = pickOne(foes.filter(melee), (a, b) => C(a).hp - C(b).hp);
      else if (role === 'strudel') { f = pickOne(foes.filter(melee), (a, b) => C(b).hp - C(a).hp); if (f && !byCol(f, 2)) f = null; }
      else if (role === 'zwilling') {
        // zwei gleiche Gegner, sonst zwei beliebige
        const fr = foes.filter(free), by = {};
        fr.forEach(x => (by[x[0]] = by[x[0]] || []).push(x));
        const same = Object.values(by).find(l => l.length >= 2), pair = same ? same.slice(0, 2) : fr.length >= 2 ? fr.slice(0, 2) : null;
        if (pair) { pair[1][5] = 'zwilling'; f = pair[0]; }
      }
      else if (role === 'brandstifter') {
        f = pickOne(foes, (a, b) => (C(b).range || 1) - (C(a).range || 1));
        if (f) {
          byCol(f, 0); // er zündelt aus der hintersten Reihe
          // drei Brandfelder auf deiner Seite, nahe seiner Spalte: eine Reihe, eine Spalte oder ein Winkel
          const c = f[2], cc = Math.min(3, Math.max(1, c)), s = c < 2 ? 1 : -1, k = Math.floor(Math.random() * 4);
          f[6] = k === 0 ? [[4, cc - 1], [4, cc], [4, cc + 1]] : k === 1 ? [[5, cc - 1], [5, cc], [5, cc + 1]]
            : k === 2 ? [[4, c], [5, c], [6, c]] : [[4, c], [5, c], [5, c + s]];
        }
      }
      if (f) {
        f[5] = role; got++;
        // Kampfplan: Wunschspalte (Zahl oder Auswahl), Rammbock und Spiegler bleiben in Reihe 2
        const want = R.cols && R.cols[ri];
        if (want != null) {
          const cs = [].concat(want); shuffle(cs);
          const rows = role === 'rammbock' ? [2] : [f[1], 2, 1, 0];
          cs.some(c => rows.some(r => moveTo(f, r, c)));
        }
      }
    });
    // spätere Tausche dürfen einem Schildträger nicht die Schützlinge nehmen
    foes.forEach(f => { if (f[5] === 'schild' && !foes.some(x => x !== f && x[2] === f[2] && x[1] < f[1])) f[5] = 0; });
    foes.forEach(f => { if (f[5]) for (let i = 3; i < 5; i++) if (f[i] === undefined) f[i] = 0; if (f[5] !== 'brandstifter' && f[5] !== 'fallensteller') f.length = Math.min(f.length, 6); });
  }
  /* zwei Echos je Stufe, fest (so zeigt sie auch die Karte) */
  function echoesFor(st) {
    const E = st.region.echoes || [], R = srng(st.n * 173 + 11), a = Math.floor(R() * E.length);
    let b = Math.floor(R() * (E.length - 1)); if (b >= a) b++;
    return [E[a], E[b]];
  }
  /* Helden, die als Spiegelbild auftreten können: dein Trupp */
  function mirrorPool() {
    let t = [];
    try { t = AG.Expedition.trupp(); } catch (e) { t = []; }
    return t.length ? t : ['bram', 'lyra', 'pippa'];
  }

  /* fester Zufall aus einer Zahl */
  const srng = seed => { let x = (seed * 2654435761) >>> 0 || 1; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; };
  const AFX = ['dornen', 'eisenhaut', 'raserei', 'lebensraub', 'flink', 'rufer', 'frost', 'anfuehrer'];
  /* Eigenschaften eines Kampfes: im Flüsterwald keine, danach Elite 1, harte Stelle und Boss 1 (ab dem 3. Gebiet 2) */
  function affixesFor(st, sec, step, kind) {
    const n = st.idx < 1 ? 0 : kind === 'elite' ? 1 : kind === 'boss' ? (st.idx >= 2 ? 2 : 1) : 0;
    if (!n) return [];
    const fin = sec === SECTIONS - 1 && step === PER - 1, R = srng(st.n * 97 + (fin ? 0 : 1 + sec * 7 + step)), pool = AFX.slice(), out = [];
    while (out.length < n) out.push(pool.splice(Math.floor(R() * pool.length), 1)[0]);
    return out;
  }
  /* Champion im Schlusskampf einer normalen Stufe */
  function champOf(st) { const f = poolFor(st.region.id, st.k).foes, R = srng(st.n * 131 + 5); return f[Math.floor(R() * f.length)]; }
  /* Für die Karte: wer führt den Schlusskampf an und welche Eigenschaften hat er */
  function finalAffix(n) {
    const st = AG.stage(n), kind = st.kind === 'normal' ? 'elite' : 'boss';
    return { aff: affixesFor(st, SECTIONS - 1, PER - 1, kind), champ: st.kind === 'normal' ? champOf(st) : null };
  }

  function generate(regionId, stage) {
    const fin = AG.stage(stage).kind === 'normal' ? 'elite' : 'boss';   // Ende der Stufe: Elite, Wächter oder Boss
    const floors = [], X = AG.Expedition;
    // Mit Figuren (js/encounters.js): Im ersten und im zweiten Abschnitt liegt auf Ebene 2 oder 3 je eine Reihe aus zwei Begegnungen, sonst nirgends eine
    const enc = X.encOn() ? { at: [0, 1].map(s => s * PER + 1 + Math.floor(Math.random() * 2)), who: X.encPick(stage) } : null;
    let id = 0;
    for (let f = 0; f < FLOORS; f++) {
      const sec = Math.floor(f / PER), step = f % PER;
      const last = step === PER - 1;
      let kinds;
      if (last) kinds = [sec === SECTIONS - 1 ? fin : 'elite'];
      else if (f === 0) kinds = ['fight', 'fight', 'fight'];
      else if (enc && enc.at.includes(f)) kinds = ['event', 'event'];
      else {
        const n = Math.random() < 0.5 ? 3 : 2;
        kinds = Array.from({ length: n }, () => {
          const x = Math.random();
          return x < 0.5 ? 'fight' : x < 0.7 ? (enc ? 'fight' : 'event') : x < 0.85 ? 'rest' : 'shop';
        });
        if (!kinds.includes('fight')) kinds[0] = 'fight';
        if (step === PER - 2 && !kinds.includes('rest') && Math.random() < 0.6) kinds[kinds.length - 1] = 'rest';
        // gleiche Nicht-Kampf-Stationen nebeneinander vermeiden
        kinds = kinds.map((k, i) => (i && k !== 'fight' && k === kinds[i - 1]) ? 'fight' : k);
      }
      floors.push(kinds.map((t, i) => {
        const node = { id: id++, f, sec, step, t, x: kinds.length === 1 ? 0.5 : 0.18 + 0.64 * i / (kinds.length - 1) + rnd(-0.05, 0.05), next: [] };
        if (t === 'fight' || t === 'elite' || t === 'boss') node.fight = fightFor(regionId, sec, step, t, stage);
        if (enc && t === 'event') node.who = enc.who[enc.at.indexOf(f)][i];
        return node;
      }));
    }
    for (let f = 0; f < FLOORS - 1; f++) link(floors[f], floors[f + 1]);
    return floors;
  }

  AG.Expedition = {
    KINDS, BLESSINGS, SECTIONS, PER, FLOORS, HEARTS, _fight: fightFor, pool: poolFor, finalAffix, echoesFor,

    /* Trupp = die Helden aus der Sammlung, die auf diese Expedition mitkommen */
    collection() { const S = AG.Save.state; return Object.keys(AG.HEROES).filter(k => S.heroes[k] && S.heroes[k].unlocked); },
    truppSize() { return 4 + Math.min(5, AG.Save.state.buildings.gildenhalle); },
    teamSize() { const r = AG.Save.state.run; return r && r.daily ? r.team : 3 + Math.ceil(Math.min(5, AG.Save.state.buildings.gildenhalle) / 2); },
    /* wer auf einem Gildenauftrag ist, kann nicht mit */
    home() { const away = AG.GUILD.open() ? AG.GUILD.away() : []; return this.collection().filter(k => !away.includes(k)); },
    armyMax() { return this.teamSize() + 5; },   // 5 Bank-Mulden
    trupp() {
      const S = AG.Save.state, col = this.home(), max = this.truppSize();
      let t = (S.trupp || []).filter(k => col.includes(k));
      if (t.length < 3) t = col.slice(0, max);
      return S.trupp = t.slice(0, max);
    },

    /* Neu freigeschaltete Helden kommen gleich in den Trupp, solange Platz ist */
    addToTrupp(id) {
      const S = AG.Save.state;
      if (!S.trupp) return;
      if (!S.trupp.includes(id) && S.trupp.length < this.truppSize()) S.trupp.push(id);
    },

    /* Eine Stufe des Pfads als Expedition beginnen */
    start(stage, pots = []) {
      const S = AG.Save.state, trupp = this.trupp(), regionId = AG.stage(stage).region.id;
      S.run = { v: 2, sx: 1, mg: 2, bg: 2, region: regionId, stage, floors: generate(regionId, stage), at: null, done: [], lost: [], lostHearts: 0,
        hearts: HEARTS, maxHearts: HEARTS, coins: START_COINS, blessings: [], gold: 0, amber: 0, items: [], phase: 'map' };
      if (this.encOn()) S.run.enc = 1;
      S.run.e5 = 3;   // Gegner in der Stärke ab 0.9.158 (staerkeFix)
      S.run.w3 = 1;   // seit 0.9.119: nach jedem Sieg eins von drei. Ältere laufende Expeditionen enden nach ihren alten Regeln, denn ihre Gegner sind darauf geeicht
      // Tränke aus dem Regal: werden beim Aufbruch verbraucht und wirken die ganze Expedition
      const A = AG.ALCH.st(); S.run.pots = [];
      pots.forEach(i => { const id = A.shelf[i]; if (id) S.run.pots.push(id); });
      A.shelf = A.shelf.filter((_, i) => !pots.includes(i));
      if (this.pot('lebenstrank')) { S.run.hearts++; S.run.maxHearts++; }
      if (this.pot('funkenelixier')) S.run.coins += 5;
      this.initArmy(S.run, trupp);
      this.initPack(S.run);
      AG.Save.write();
      AG.UI.view('expedition');
      this.calSoon();
    },

    /* Eichung (Flüsterwald, Kämpfe mit Kampfplan oder Großangriff): Jeder dieser Kämpfe wird einmal gemessen – an vielen sinnvollen
       Aufstellungen der Mustergruppe seiner Stufe (AG.MUSTER: so stark, wie man dort üblicherweise ankommt, ordentlich gepackt):
       Um welchen Faktor müssten die Gegner schwächer sein, damit der vorgesehene Anteil dieser Aufstellungen gewinnt (PLAN_K.share)?
       Um genau diesen Faktor werden sie stärker oder schwächer (fight.cal, höchstens PLAN_K.cal). Das Ergebnis hängt nur am Kampf,
       nicht am Spieler: Die Gegner sind für alle gleich stark. Wer stärker ist als die Mustergruppe oder besser packt, hat es
       leichter, wer schwächer ist, schwerer – das zeigt die Gefahr-Anzeige (AG.Battle.danger).
       Obendrauf kommt der Zuschlag der Stufe (PLAN_K.tune), an ganzen Expeditionen gemessen.
       fight.need: was der Kampf danach von der Mustergruppe verlangt (der Zuschlag der Stufe; nur wenn die Grenze griff, etwas anderes). fight.av = 4 kennzeichnet dieses Verfahren.
       Gemessen wird im Hintergrund auf der Karte (calSoon) – und sofort, wenn ein Kampf vorher angesehen oder betreten wird. */
    calibrate(node) {
      const r = this.run(), f = node && node.fight;
      if (!this.measurable(r, f)) return;
      // läuft die Probe für diesen Kampf gerade im Hintergrund, wird sie hier zu Ende gerechnet
      const J = this._job && this._job.n === node && this._job.r === r ? this._job : null;
      if (J) this._job = null;
      const g = J ? J.g : this.measure(r, node);
      let res; while (!(res = g.next()).done);
      this.applyCal(node, res.value, r.stage);
    },
    /* Expedition aus einer Version vor 0.9.106: Dort waren die Kämpfe an einer Mustergruppe in grauer Grundausrüstung geeicht (davor,
       bis 0.9.98, zogen die Gegner dem eigenen Trupp nach). Schon vermessene Kämpfe bleiben, wie
       sie sind (fight.old) – ihre Gefahr schätzt eine einfache Probe. Was noch nicht vermessen war, wird wie jeder neue Kampf geeicht. */
    oldFights(r) {
      r.mg = 2;
      (r.floors || []).forEach(fl => fl.forEach(n => { const f = n.fight; if (f && (f.need != null || f.adapt != null)) { f.old = 1; delete f.need; delete f.av; } }));
      AG.Save.write();
    },
    /* Expedition aus einer Version vor 0.9.109: Dort trafen Feld-Angriffe nach der Aufstellung. Wer noch bevorsteht und schon geeicht war,
       wird mit der neuen Regel noch einmal geeicht. Der Kampf, in dem man gerade steht, bleibt gleich stark. */
    bigFix(r) {
      r.bg = 2;
      if (r.daily || !r.floors) return;
      const here = r.at == null ? null : r.floors.flat().find(n => n.id === r.at), at = here ? here.f : -1;
      r.floors.flat().forEach(n => { const f = n.fight;
        if (!f || n.f <= at || f.need == null || !(f.big || []).some(id => AG.BIG[id] && AG.BIG[id].kind === 'feld')) return;
        f.mul = (f.mul || 1) / (f.cal || 1); delete f.cal; delete f.need; delete f.av; delete f.zh;
      });
      AG.Save.write();
    },
    /* Expedition aus Version 0.9.97: Dort zogen die Gegner je Spieler nach, um so viel, wie dessen Gruppe aus ihren Sternfeldern holte
       (fight.sm). Das ist zurückgenommen – wer gut packt, soll es merken. Stattdessen gilt für alle derselbe feste Aufschlag
       (AG.PACK.STARS), den neue Kämpfe von Haus aus tragen (fight.sx). */
    starFix(r) {
      r.sx = 1;
      if (r.daily || !r.floors) return;
      r.floors.forEach(fl => fl.forEach(n => {
        const f = n.fight;
        if (!f) return;
        if (f.sm > 0 && f.sm !== 1) f.mul = (f.mul || 1) / f.sm;
        delete f.sm;
        const sx = AG.PACK.stars(r.stage, n.sec || 0);
        if (sx > 1 && f.sx == null) { f.mul = (f.mul || 1) * sx; f.sx = sx; }
      }));
      AG.Save.write();
    },
    fightKind(f) { return f.boss ? (f.guard ? 'guard' : 'boss') : f.elite ? 'elite' : 'fight'; },
    /* Mit welchem Anteil ihrer Aufstellungen soll die Mustergruppe diesen Kampf gewinnen? Von Abschnitt zu Abschnitt weniger, denn
       mit dem Rucksack wächst, was man selbst dazutun kann. Vor der Stufe 5 bleibt es beim ersten Abschnitt. */
    shareFor(f, sec, stage) { const v = AG.PLAN_K.share[this.fightKind(f)];
      return Array.isArray(v) ? v[(stage || 1) < 5 ? 0 : Math.max(0, Math.min(v.length - 1, sec || 0))] : v; },
    measure(r, n) { return AG.Battle.calSteps(n.fight, r.stage, n.sec || 0, this.packIndex(n), this.shareFor(n.fight, n.sec, r.stage)); },
    /* Feste, geeichte Gegner: überall, wo es die Mustergruppe gibt und die Kämpfe Kampfplan oder Großangriff haben (Flüsterwald ab Stufe 3) */
    fixedOn(stage) { const s = AG.stage(stage), R = AG.MUSTER.on(stage) && s.region; return !!(R && (R.oldPlans || Object.keys(R.plans || {}).some(k => k <= s.k))); },
    measurable(r, f) { return !!(r && f && !r.daily && AG.MUSTER.on(r.stage) && (f.plan || f.big) && f.need == null && !f.old); },
    applyCal(n, hi, stage) {
      const f = n.fight, i = this.packIndex(n), r = this.run();
      if (f.need != null) return;
      // Karte aus einer älteren Version: Was dort noch ungeeicht ist, bekommt den Zuschlag von damals
      const tab = r && r.tt ? r.tt : !r || r.w3 ? 'tune' : r.enc ? 'tune118' : 'before', t = AG.planTune(stage, n.sec || 0, i, n.step === 3, tab);
      const r3 = v => Math.round(v * 1000) / 1000, K = AG.PLAN_K, neu = /^tune(121|153|155)?$/.test(tab), [lo, up] = neu ? K.cal : [0.5, 4.5], c = Math.max(lo, Math.min(up, t / hi));
      f.cal = r3(c); f.mul = (f.mul || 1) * c; f.need = r3(hi * c); f.av = 4;
      if (neu && t > 1) f.zh = AG.zaeh(stage, t, tab === 'tune153' ? [0.2] : undefined);
      AG.Save.write();
    },
    /* Hintergrund: alle Kämpfe, die noch kommen, vorab eichen – pro Bild höchstens ein paar Millisekunden, nie während eines Kampfes */
    calSoon() {
      if (this._aq) return;
      const tick = () => {
        this._aq = null;
        const r = this.run();
        if (!r) { this._job = null; return; }
        if (AG.Battle.active && AG.Battle.active()) { this._aq = setTimeout(tick, 400); return; }
        const t0 = performance.now(), at = r.at == null ? -1 : this.node(r.at).f;
        while (performance.now() - t0 < 5) {
          if (!this._job || this._job.r !== r) {
            const n = r.floors.flat().find(x => x.f > at && this.measurable(r, x.fight));
            if (!n) { this._job = null; return; }
            this._job = { n, r, g: this.measure(r, n) };
          }
          const res = this._job.g.next();
          if (res.done) { const J = this._job; this._job = null; this.applyCal(J.n, res.value, J.r.stage); }
        }
        this._aq = setTimeout(tick, 16);
      };
      this._aq = setTimeout(tick, 300);
    },

    /* Start mit leerer Hand: eine Gratis-Wahl im Laden plus Startkapital */
    initArmy(r, trupp) {
      r.trupp = trupp.slice(); r.army = []; r.nextU = 1; r.free = 1; r.recruit = true;
      this.rollShop(r);
    },

    run() {
      const r = AG.Save.state.run;
      if (!r || r.v !== 2) return null;
      if (!r.sx) this.starFix(r);
      if ((r.mg || 0) < 2) this.oldFights(r);
      if ((r.bg || 0) < 2) this.bigFix(r);
      if (r.pack && !r.gr && !r.daily) { if (AG.treasureAt(r.stage)) { this.grotteFix(r); r.e5 = 3; } else this.waldFix(r); }
      if (r.pack && (r.e5 || 0) < 3) this.staerkeFix(r);
      if (!r.army) {   // Expedition aus einer älteren Version: alle Helden der Sammlung mitnehmen
        const f = AG.Save.state.formation || {};
        this.initArmy(r, this.collection().slice(0, this.truppSize()));
        r.army = this.collection().slice(0, this.teamSize()).map(id => ({ u: r.nextU++, id, st: 1, at: f[id] || null }));
        r.free = 0; r.recruit = false;
      }
      return r;
    },

    node(id) { const r = this.run(); for (const fl of r.floors) for (const n of fl) if (n.id === id) return n; return null; },

    /* ---------- Anheuern (wie im Autobattler-Laden) ---------- */
    rollShop(r) { if (r.daily) return AG.Challenge.fillShop(r); r.shop = Array.from({ length: 4 }, () => pick(r.trupp)); },
    price(id) { const r = this.run(); return r && r.free ? 0 : AG.HEROES[id].cost; },
    copies(id, st = 1) { return this.run().army.filter(a => a.id === id && a.st === st).length; },
    /* Würde ein Kauf drei Gleiche ergeben? Dann geht er auch mit voller Bank */
    mergesOnBuy(id) { return this.copies(id, 1) >= 2; },
    canBuy(i) {
      const r = this.run(), id = r.shop[i];
      if (!id) return false;
      if (r.coins < this.price(id)) return false;
      return r.army.length < this.armyMax() || this.mergesOnBuy(id);
    },
    buy(i) {
      const r = this.run(), id = r.shop[i];
      if (!this.canBuy(i)) return null;
      r.coins -= this.price(id); if (r.free) r.free = 0;
      r.army.push({ u: r.nextU++, id, st: 1, at: null });
      r.shop[i] = null;
      const up = this.merge();
      if (up) AG.Daily.track('merge');
      this.packFill(r);   // ein neuer Held bringt seine Stücke ins Angebot
      AG.Save.write();
      return up;
    },
    /* Drei gleiche Helden (gleiche Sterne) werden zu einem stärkeren */
    merge() {
      const r = this.run(); let up = null, again = true;
      while (again) {
        again = false;
        for (const a of r.army) {
          if (a.st >= 3) continue;
          const same = r.army.filter(b => b.id === a.id && b.st === a.st);
          if (same.length < 3) continue;
          const keep = same.find(b => b.at) || same[0];
          const gone = same.filter(b => b !== keep).slice(0, 2);
          r.army = r.army.filter(b => !gone.includes(b));
          keep.st++; up = keep; again = true;
          break;
        }
      }
      return up;
    },
    sellValue(a) { return AG.HEROES[a.id].cost * Math.pow(3, a.st - 1); },
    sell(u) {
      const r = this.run(), a = r.army.find(x => x.u === u);
      if (!a || r.army.length <= 1) return 0;
      r.army = r.army.filter(x => x !== a);
      const v = this.sellValue(a); r.coins += v;
      this.packFill(r);   // Stücke eines Helden, der die Gruppe verlässt, verschwinden aus dem Angebot
      AG.Save.write();
      return v;
    },
    toggleFreeze() { const r = this.run(); r.frozen = !r.frozen; AG.Save.write(); return r.frozen; },
    reroll() {
      const r = this.run();
      if (r.coins < 1) return false;
      r.coins -= 1; r.frozen = false; this.rollShop(r); AG.Save.write();
      return true;
    },

    /* Welche Stationen jetzt wählbar sind */
    reachable() {
      const r = this.run();
      if (!r || r.over || r.bless || this.giftWaits(r)) return [];
      if (r.at === null) return r.floors[0].map(n => n.id);
      return this.node(r.at).next;
    },

    has(b) { const r = this.run(); return !!(r && r.blessings.includes(b)); },
    pot(p) { const r = AG.Save.state.run; return r && r.pots ? r.pots.filter(x => x === p).length : 0; },

    /* Segen wirken auf die Werte der Helden während der Expedition */
    applyStats(st) {
      const r = r2(), V = b => this.has(b) ? this.blessVal(b, r) : 0;
      st.hp *= 1 + V('eichenkraft');
      st.atk *= 1 + V('funkenklinge');
      if (this.pot('kraftbruehe')) st.atk *= 1 + 0.15 * this.pot('kraftbruehe');
      if (this.pot('rindensud')) st.hp *= 1 + 0.2 * this.pot('rindensud');
      st.spd *= 1 + V('flinkepfoten');
      st.def += V('rindenhaut');
      if (r.training) { const [a, h] = this.trainVal(r); st.atk *= 1 + r.training * a; st.hp *= 1 + r.training * h; }
      if (r.leben) st.hp *= 1 + r.leben;   // Pilzkreis
      return st;
    },
    /* Sternenstaub: Mana zu Beginn, auf Karten mit Figuren volle Mana und dazu Mana nach jeder Fähigkeit */
    startMana() { const r = this.run(); return !this.has('sternenstaub') ? 0 : r && r.enc ? 100 : this.blessVal('sternenstaub'); },
    startUp(u) {
      const m = u.maxMana ? this.startMana() : 0, r = this.run(); if (!m) return u;
      u.mana = Math.min(u.maxMana - 1, u.mana + m);
      if (r && r.enc) u.perks = Object.assign({}, u.perks, { manaOnCast: ((u.perks || {}).manaOnCast || 0) + this.blessVal('sternenstaub') });
      return u;
    },
    blessVal(b, r = this.run()) { return BLESSINGS[b].v[r && r.enc ? 1 : 0]; },
    blessText(b, r = this.run()) { return BLESSINGS[b].txt(this.blessVal(b, r), !!(r && r.enc)); },
    /* Training: [Angriff, Leben] je Mal, und in Worten für n Mal */
    trainVal(r = this.run()) { return TRAIN[r && r.enc ? 1 : 0]; },
    trainText(n = 1, r = this.run()) { const [a, h] = this.trainVal(r); return h ? (a === h ? `${pc(a * n)} Angriff und Leben` : `${pc(a * n)} Angriff, ${pc(h * n)} Leben`) : `${pc(a * n)} Angriff`; },
    /* Kampfwerte eines Helden der Gruppe (in der Tagesprüfung: feste Werte).
       Mit Rucksack zählt nur, was dort für ihn liegt – und nur, solange er auf dem Feld steht (field = wer dort steht). */
    unitStats(a, field) {
      const r = AG.Save.state.run;
      if (r && r.daily) return AG.Challenge.stats(a);
      return this.applyStats(r && r.pack ? AG.heroStats(a.id, a.st, null, this.packItems(a, field, r)) : AG.heroStats(a.id, a.st));
    },
    lastFloor() { return this.run().floors.length - 1; },

    enter(id) {
      const r = this.run(), n = this.node(id);
      if (!this.reachable().includes(id)) return;
      if (n.fight) {
        r.node = id; r.phase = 'prep'; AG.Save.write();
        AG.Battle.openNode(n);
      } else {
        AG.Screens.expedition.station(n);
      }
    },

    /* Station abschließen (auch Kämpfe) */
    complete(id, lost) {
      const r = this.run();
      r.at = id; r.done.push(id); if (lost) r.lost.push(id); else AG.Daily.track('node');
      const n = this.node(id);
      if (!lost && n.t === 'elite' && n.f < FLOORS - 1) r.bless = this.rollBlessings();
      if (!lost) this.winOpen(n, r);
      // allererste Expedition: nach dem ersten gewonnenen Elitekampf öffnet der Rucksack
      if (!lost && (n.t === 'elite' || n.t === 'boss') && this.packOn(r)) this.packUnlock();
      AG.Save.write();
    },

    rollBlessings() {
      const r = this.run();
      const free = Object.keys(BLESSINGS).filter(b => b === 'zweitesherz' || !r.blessings.includes(b));
      return shuffle(free).slice(0, 3);
    },

    takeBlessing(b) {
      const r = this.run();
      r.blessings.push(b); delete r.bless; delete r.bf;
      if (b === 'zweitesherz') { r.hearts++; r.maxHearts++; }
      AG.Save.write();
    },

    /* Belohnung eines gewonnenen Kampfes */
    reward(fight) {
      const S = AG.Save.state, r = this.run(), w = fight.reward;
      const coins = this.winCoins(fight); this.winUsed(r);
      const gold = Math.round(w.gold * (this.master(r.region) ? 1.1 : 1) * (1 + 0.4 * this.pot('glueckstropfen')));
      S.gold += gold; S.amber += w.amber || 0;
      r.gold += gold; r.amber += w.amber || 0; r.coins += coins;
      let item = null;
      if (fight.guard) item = this.giveItem(Math.random() < 0.4 ? 'epic' : 'rare');
      else if (fight.boss) {
        // Bosse haben eigene Stücke, die es nur bei ihnen gibt
        const boss = fight.foes.map(f => f[0]).find(k => AG.COMBAT[k] && AG.COMBAT[k].boss);
        const own = Object.keys(AG.ITEMS).filter(k => AG.ITEMS[k].boss && AG.ITEMS[k].boss === boss);
        item = own.length && Math.random() < 0.5 ? this.giveItem(null, pick(own)) : this.giveItem(Math.random() < 0.25 ? 'legendary' : 'epic');
      } else if (w.item) item = this.giveItem(Math.random() < 0.3 ? 'epic' : 'rare');
      else if (w.chance && Math.random() < 0.25) item = this.giveItem('common');
      return { gold, amber: w.amber || 0, coins, item };
    },

    /* Ein Gegenstand der Seltenheit; Boss-Stücke gibt es nur beim jeweiligen Boss */
    giveItem(rarity, id) {
      const r = this.run();
      if (!id) {
        // ohne Angabe: meist Gewöhnliches, selten Legendäres; eine Liste heißt „eine davon“
        if (!rarity) { const x = Math.random(); rarity = x < 0.5 ? 'common' : x < 0.85 ? 'rare' : x < 0.98 ? 'epic' : 'legendary'; }
        if (Array.isArray(rarity)) rarity = pick(rarity);
        // meist etwas, das die eigenen Helden tragen können
        const fit = Math.random() < 0.75 && AG.lootPool(rarity, true), ids = fit && fit.length ? fit : AG.lootPool(rarity);
        id = pick(ids.length ? ids : AG.lootPool());
      }
      AG.addItem(id);
      r.items.push(id);
      return id;
    },

    /* Nach jedem Kampf: frischer Laden */
    /* Zinsen: je 5 gesparte Sternfunken (Stand beim Kampfbeginn) +1, höchstens +2 */
    INT_STEP: 5, INT_MAX: 2,
    interest(coins) { return Math.min(this.INT_MAX, Math.floor((coins || 0) / this.INT_STEP)); },
    afterFight() {
      const r = this.run();
      r.lastInt = this.interest(r.intBase); r.coins += r.lastInt; delete r.intBase;
      if (r.daily === 'n') { AG.Save.write(); return; }   // Anspruchsvoll: feste Truppe, kein Laden
      // eingefroren: die übrigen Helden bleiben auf ihrem Platz, gekaufte Plätze füllen sich neu; danach taut der Laden auf
      if (r.frozen) { r.frozen = false; if (r.daily) AG.Challenge.fillShop(r, true); else r.shop = r.shop.map(id => id || pick(r.trupp)); }
      else this.rollShop(r);
      this.packAfterFight(r);
      if (!r.over) r.recruit = true;
      AG.Save.write();
    },

    /* Niederlage: der Kampf bleibt stehen, dafür etwas Trostgeld für den Neuversuch */
    consolation() { const r = this.run(); if (r.over) return 0; const n = LOSS_COINS * this.purse(r); r.coins += n; AG.Save.write(); return n; },

    loseHeart() {
      const r = this.run();
      r.hearts = Math.max(0, r.hearts - 1); r.lostHearts = (r.lostHearts || 0) + 1;
      if (!r.hearts) r.over = 'lose';
      AG.Save.write();
    },

    /* Expedition abbrechen: Gold und Beute bleiben (sie liegen schon im Spielstand), Sterne gibt es keine. Wer noch keine Station
       betreten hat, bekommt seine Tränke zurück. */
    untouched(r) { return !r.done.length && r.at == null; },
    quit() {
      const r = this.run(); if (!r || r.daily || r.over) return;
      if (this.untouched(r)) AG.ALCH.st().shelf.push(...(r.pots || []));
      this.end();
    },

    /* Stufe geschafft: Sterne nach verlorenen Herzen, nächste Stufe frei; beim Boss ist das Gebiet befreit */
    finishStage() {
      const S = AG.Save.state, r = this.run(), P = S.path, st = AG.stage(r.stage);
      r.stars = Math.max(1, 3 - (r.lostHearts || 0));
      r.best = r.stars > (P.stars[r.stage] || 0);
      P.stars[r.stage] = Math.max(P.stars[r.stage] || 0, r.stars);
      if (r.stage >= P.reached) { r.opened = r.stage < AG.stageCount(); P.reached = Math.min(AG.stageCount() + 1, r.stage + 1); }
      if (st.kind === 'boss') {
        const reg = st.region, rs = S.regions[reg.id] = S.regions[reg.id] || {};
        if (!rs.cleared) {   // erster Sieg über den Boss: ein neuer Held schließt sich an
          const locked = Object.keys(AG.HEROES).filter(k => !S.heroes[k].unlocked);
          if (locked.length) { const h = pick(locked); S.heroes[h].unlocked = true; r.newHero = h; this.addToTrupp(h); }
          S.shards = (S.shards || 0) + this.BOSS_SHARDS; r.shards = this.BOSS_SHARDS;   // und Sternsplitter für den Aufstieg
          if (r.stage === AG.stageCount()) { r.finale = true; S.finale = Date.now(); }   // Dämmerfürst zum ersten Mal besiegt: Abspann
        }
        rs.cleared = true;
        const nx = AG.pathRegions()[st.idx + 1];
        if (nx) (S.regions[nx.id] = S.regions[nx.id] || {}).unlocked = true;
      }
      r.over = 'win';
      AG.Save.write();
    },

    /* ---------- Sternentruhen: je Gebiet bei 10, 20 und 30 Sternen ---------- */
    CHEST_AT: [10, 20, 30],
    BOSS_SHARDS: 3,
    starsIn(regionId) {
      const P = AG.Save.state.path, i = AG.pathRegions().findIndex(r => r.id === regionId);
      let n = 0; for (let k = 1; k <= AG.PATH_PER; k++) n += P.stars[i * AG.PATH_PER + k] || 0;
      return n;
    },
    chests(regionId) { return AG.Save.state.path.chests[regionId] || [0, 0, 0]; },
    master(regionId) { return !!this.chests(regionId)[2]; },
    chestReward(regionId, i) {
      const a = AG.pathRegions().findIndex(r => r.id === regionId) + 1;
      return [{ gold: 150 * a, item: 'rare', shards: 2 }, { amber: 2 + a, shards: 3 }, { item: 'epic', master: true, shards: 5 }][i];
    },
    openChest(regionId, i) {
      const S = AG.Save.state, c = this.chests(regionId).slice();
      if (c[i] || this.starsIn(regionId) < this.CHEST_AT[i]) return null;
      const w = this.chestReward(regionId, i), out = { gold: w.gold || 0, amber: w.amber || 0, shards: w.shards || 0, item: null, master: !!w.master };
      S.gold += out.gold; S.amber += out.amber; S.shards = (S.shards || 0) + out.shards;
      if (w.item) { const ids = AG.lootPool(w.item, true); out.item = pick(ids); out.uid = AG.addItem(out.item).uid; }
      c[i] = 1; S.path.chests[regionId] = c;
      AG.Save.write();
      return out;
    },

    /* Gewertet wird eine Expedition mit mindestens einem gewonnenen Kampf – auch eine verlorene oder abgebrochene. Nach jeder kommt etwas Neues dazu (AG.UNLOCKS ex). */
    counts(r) { return !!r && !r.daily && r.done.some(id => { const n = r.floors.flat().find(x => x.id === id); return n && n.fight && !(r.lost || []).includes(id); }); },
    end() {
      const S = AG.Save.state;
      if (this.counts(S.run)) { S.ex = (S.ex || 0) + 1; if (S.run.ts) S.gx = (S.gx || 0) + 1; }
      if (S.run && S.run.daily) AG.Challenge.leave(); else delete S.run;
      AG.Save.write();
      AG.UI.refreshTop();
      AG.UI.go('map', true);
    },

    /* ---------- Stationen ohne Kampf ---------- */
    /* Ereignisse: eine sichere und eine riskante Wahl (risk). Ein Ereignis nimmt nie das letzte Herz.
       run gibt den Text zurück, bei einem Fehlschlag [Text, true] */
    EVENTS: [
      { id: 'gluehwuermchen', title: 'Der Glühwürmchen-Reigen',
        text: 'Ein Schwarm Glühwürmchen tanzt über einer Lichtung und lockt dich vom Weg.',
        a: [{ label: 'Dem Schwarm folgen', risk: 1, run: r => { if (Math.random() < 0.7) { r.coins += 7; return '+7 Sternfunken – sie führen dich zu einem Funkennest.'; }
              const v = Math.min(2, r.coins); r.coins -= v; return [`Irrlichter führen dich im Kreis${v ? ` … −${v} Sternfunken` : ' – zum Glück hattest du nichts zu verlieren'}.`, true]; } },
            { label: 'Ausruhen und zusehen', run: r => { if (r.hearts < r.maxHearts) { r.hearts++; return 'Das Leuchten beruhigt dich. +1 Herz.'; } r.coins += 2; return 'Du fühlst dich ausgeruht. +2 Sternfunken.'; } }] },
      { id: 'wanderer', title: 'Der müde Wanderer',
        text: 'Ein alter Igel mit Wanderstab sitzt am Wegrand und seufzt.',
        a: [{ label: 'Ihm 3 Sternfunken schenken', need: 3, run: r => { r.coins -= 3; AG.Expedition.giveItem(['rare', 'epic']); return 'Er drückt dir zum Dank etwas Glänzendes in die Pfote. Neuer Gegenstand!'; } },
            { label: 'Freundlich grüßen', run: r => { r.coins += 1; return 'Er lächelt und schenkt dir einen Sternfunken.'; } }] },
      { id: 'pilzkreis', title: 'Der Pilzkreis',
        text: 'Ein Ring aus leuchtenden Pilzen summt leise. Man sagt, wer hineintritt, wird stärker – oder müder.',
        a: [{ label: 'Hineintreten', risk: 1, run: r => { if (Math.random() < 0.65) { r.training = (r.training || 0) + 1; return 'Kraft durchströmt deine Helden. +8 % Angriff für diese Expedition.'; } return [`Dir wird schwindelig … ${hurt(r)}`, true]; } },
            { label: 'Vorsichtig umgehen', run: () => 'Du lässt den Kreis in Ruhe. Sicher ist sicher.' }] },
      { id: 'truhe', title: 'Die moosige Truhe',
        text: 'Halb im Moos versunken steht eine alte Truhe. Das Schloss ist verrostet.',
        a: [{ label: 'Aufbrechen', risk: 1, run: r => { const x = Math.random();
              if (x < 0.55) { AG.Expedition.giveItem(['rare', 'rare', 'rare', 'epic']); return 'Darin liegt ein Gegenstand!'; }
              if (x < 0.75) { r.coins += 2; return 'Nur ein paar Funken … +2 Sternfunken.'; }
              return [`Eine Dornenfalle schnappt zu! ${hurt(r)}`, true]; } },
            { label: 'Liegen lassen', run: r => { r.coins += 1; return 'Neben der Truhe findest du einen Sternfunken.'; } }] },
      { id: 'honigbaum', title: 'Der Honigbaum',
        text: 'In einem hohlen Baum glänzt goldener Honig. Es summt verdächtig laut.',
        a: [{ label: 'Honig naschen', risk: 1, run: r => { if (Math.random() < 0.6) { r.coins += 3; if (r.hearts < r.maxHearts) { r.hearts++; return 'Süß und stärkend! +1 Herz und +3 Sternfunken.'; } r.coins += 2; return 'Süß und stärkend! +5 Sternfunken.'; }
              return [`Die Bienen sind wach! ${hurt(r)}`, true]; } },
            { label: 'Weiterziehen', run: r => { r.coins += 1; return 'Ein Tropfen klebt am Weg – er glitzert wie ein Sternfunke. +1 Sternfunken.'; } }] },
      { id: 'brunnen', title: 'Der Wunschbrunnen',
        text: 'Ein alter Brunnen, tief und still. Am Grund glitzern unzählige Sternfunken.',
        a: [{ label: '4 Funken hineinwerfen', need: 4, risk: 1, run: r => { r.coins -= 4; if (Math.random() < 0.5) { r.bless = AG.Expedition.rollBlessings(); return 'Das Wasser beginnt zu leuchten – ein Wunsch wird wahr. Wähle einen Segen!'; }
              return ['Das Wasser bleibt still. Die Funken sind fort.', true]; } },
            { label: 'Einen Wunsch flüstern', run: r => { r.coins += 1; return 'Ein einzelner Funke steigt aus der Tiefe. +1 Sternfunken.'; } }] }
    ],

    SHOP: [
      { id: 'heart', label: 'Heiltee', desc: '+1 Herz', cost: 5, ok: r => r.hearts < r.maxHearts, run: r => { r.hearts++; } },
      { id: 'item', label: 'Beutestück', desc: 'Zufälliger Gegenstand', cost: 8, run: () => { AG.Expedition.giveItem(['common', 'rare', 'epic']); } },
      { id: 'bless', label: 'Segenstrank', desc: 'Wähle einen Segen', cost: 12, run: r => { r.bless = AG.Expedition.rollBlessings(); } }
    ]
  };
  const r2 = () => AG.Expedition.run() || {};

  /* Gegenstand in den Beutel legen (Material stapelt) */
  /* fit: nur Stücke, die mindestens ein Held der Sammlung tragen kann */
  AG.lootPool = (rarity, fit) => {
    const own = fit ? Object.keys(AG.HEROES).filter(h => AG.Save.state.heroes[h] && AG.Save.state.heroes[h].unlocked) : null;
    return Object.keys(AG.ITEMS).filter(k => { const I = AG.ITEMS[k]; return I.type !== 'material' && !I.boss && !I.base && (!rarity || I.rarity === rarity)
      && (!own || own.some(h => AG.canWear(h, k))); });
  };

  AG.addItem = function (id) {
    const S = AG.Save.state;
    if (AG.ITEMS[id].type === 'material') {
      const b = S.bag.find(x => x.id === id);
      if (b) { b.qty = (b.qty || 1) + 1; b.isNew = 1; return b; }
    }
    const b = { uid: S.nextUid++, id, isNew: 1 }; S.bag.push(b); return b;
  };
})();
