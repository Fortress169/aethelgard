/* Erzeugt und prüft Tagesprüfungen. Läuft im Spiel (Seite geladen), Aufruf über tools/gen_challenges.js.
   Jede Aufgabe kommt nur ins Spiel, wenn der Löser eine sicher gewinnende Lösung findet. */
window.GEN = (function () {
  const { ROWS, COLS } = AG.Sim, DT = 1 / 30;
  let R = Math.random;
  const seed = s => { let x = (s * 2654435761) >>> 0 || 1; R = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; Math.random = R; };
  const pick = a => a[Math.floor(R() * a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const HEROES = Object.keys(AG.HEROES);
  const FOES = ['funkenkobold', 'feuerkobold', 'aschegeist', 'frostgeist', 'eiskobold', 'frostwolf', 'yeti', 'lavagolem'];
  const BOSSES = ['bernsteinwaechter', 'kristallkoloss', 'turmwaechter', 'mondheuler', 'glitzerkralle', 'hortdrache'];
  const AFX = ['dornen', 'eisenhaut', 'raserei', 'lebensraub', 'flink', 'rufer', 'frost', 'anfuehrer'];
  const role = id => AG.HEROES[id].role;

  /* Ausrüstung: Waffe (+ Nebenhand), Rüstung, oft Helm – passend zur Klasse */
  function gear(id, rar) {
    const ok = sl => Object.keys(AG.ITEMS).filter(k => { const I = AG.ITEMS[k]; return !I.boss && I.type !== 'material' && rar.includes(I.rarity) && AG.slotsFor(id, k).includes(sl); });
    const out = [], w = pick(ok('weapon'));
    if (w) out.push(w);
    if (w && !AG.twoHand(w) && R() < 0.7) { const o = ok('offhand').filter(k => k !== w); if (o.length) out.push(pick(o)); }
    const a = ok('armor'); if (a.length) out.push(pick(a));
    if (R() < 0.6) { const h = ok('helm'); if (h.length) out.push(pick(h)); }
    if (R() < 0.4) { const t = ok('trinket'); if (t.length) out.push(pick(t)); }
    return out;
  }

  function heroUnit(h, r, c, st) {
    const [id, lv, s0, items] = h, stars = st || s0;
    const stats = AG.calcStats(id, lv, stars, items.map(i => ({ id: i })));
    const u = AG.Sim.makeUnit({ kind: id, side: 'hero', r, c, stats, traits: AG.HEROES[id].traits, stars });
    u.px = c; u.py = r; return u;
  }
  function foeUnits(f) {
    const fight = { scale: f.s, mul: 1, call: f.call };
    return f.foes.map(x => AG.Battle.foeUnit(fight, x));
  }

  /* Aufstellungen: kluge Rollen-Aufstellung und Varianten davon */
  const PLANS = [
    { tank: [[4, 1], [4, 3], [4, 2]], assassin: [[4, 0], [4, 4], [5, 0], [5, 4]], support: [[5, 2], [5, 1], [5, 3]], back: [[6, 1], [6, 3], [6, 2], [6, 0], [6, 4]] },
    { tank: [[4, 2], [4, 1], [4, 3]], assassin: [[4, 4], [4, 0], [5, 4]], support: [[6, 2], [5, 2], [6, 1]], back: [[6, 0], [6, 4], [6, 1], [6, 3], [5, 1]] },
    { tank: [[4, 0], [4, 4], [4, 2]], assassin: [[5, 0], [5, 4], [4, 1]], support: [[5, 2], [6, 2], [5, 1]], back: [[6, 1], [6, 3], [6, 0], [6, 4], [5, 3]] }
  ];
  function place(ids, plan) {
    const used = new Set(), at = {};
    const take = (id, cand) => { for (const [r, c] of cand) if (!used.has(r * COLS + c)) { used.add(r * COLS + c); at[id] = [r, c]; return true; } return false; };
    const order = { tank: 0, assassin: 1, support: 2, mage: 3, ranger: 3 };
    [...ids].sort((a, b) => order[role(a)] - order[role(b)]).forEach(id => {
      const R0 = role(id), k = R0 === 'mage' || R0 === 'ranger' ? 'back' : R0;
      if (!take(id, PLANS[plan][k])) for (let r = 4; r <= 6 && !at[id]; r++) for (let c = 0; c < 5 && !at[id]; c++) take(id, [[r, c]]);
    });
    return at;
  }

  function fight(team, f, at) {   // team: [[id,lv,st,items]]
    const hs = team.map(h => heroUnit(h, at[h[0]][0], at[h[0]][1]));
    const sim = new AG.Sim.Sim([...hs, ...foeUnits(f)]);
    while (!sim.over && sim.time < 120) { sim.step(DT); sim.events.length = 0; }
    return sim.over === 'win';
  }
  const rate = (team, f, at, n) => { let w = 0; for (let i = 0; i < n; i++) w += fight(team, f, at) ? 1 : 0; return w / n; };

  /* Gegner einer Prüfung */
  function foesFor(kinds, n, boss, elite, aff) {
    const foes = [], used = new Set();
    const put = (k, rows) => { for (const row of rows) for (const c of shuffle([0, 1, 2, 3, 4])) if (!used.has(row * 5 + c)) { used.add(row * 5 + c); foes.push([k, row, c]); return; } };
    if (boss) { foes.push([boss, 1, 2]); [1, 2, 3, 6, 7, 8].forEach(i => used.add(i)); }
    while (foes.length < n) { const k = pick(kinds); put(k, (AG.COMBAT[k].range || 1) > 1 ? [0, 1, 2] : [2, 1, 0]); }
    if (elite) shuffle(foes.map((_, i) => i)).filter(i => !boss || i).slice(0, elite).forEach(i => { foes[i][3] = 1; });
    if (aff.length) foes.forEach((f, i) => { if (f[3] || (boss && i === 0)) { f[3] = f[3] || 0; f[4] = aff.slice(); } });
    return foes;
  }
  const weakest = kinds => [...kinds].sort((a, b) => AG.COMBAT[a].hp - AG.COMBAT[b].hp)[0];

  /* Skala suchen, bei der die beste Lösung gerade noch sicher gewinnt (Ziel ≈ goal) */
  function tune(f, test, goal, lo = 0.3, hi = 8) {
    for (let i = 0; i < 9; i++) { const m = Math.sqrt(lo * hi); f.s = m; if (test() >= goal) lo = m; else hi = m; }
    f.s = Math.round(lo * 100) / 100;
  }

  const combos = (a, k) => { const out = []; const go = (i, cur) => { if (cur.length === k) return out.push(cur.slice()); for (let j = i; j < a.length; j++) { cur.push(a[j]); go(j + 1, cur); cur.pop(); } }; go(0, []); return out; };

  /* ---------- Anspruchsvoll: 7 Helden, 5 aufs Feld, 3 Kämpfe ---------- */
  function normal(s) {
    seed(s);
    const lv = 3 + Math.floor(R() * 6), rar = pick([['common', 'rare'], ['rare'], ['rare', 'epic']]);
    let ids;
    do { ids = shuffle(HEROES.slice()).slice(0, 7); } while (!ids.some(i => role(i) === 'tank') || !ids.some(i => ['mage', 'ranger'].includes(role(i))));
    const two = shuffle(ids.slice()).slice(0, 2);
    const H = ids.map(id => [id, lv, two.includes(id) ? 2 : 1, gear(id, rar)]);
    const kinds = shuffle(FOES.slice()).slice(0, 3), boss = pick(BOSSES), aff = shuffle(AFX.slice());
    const F = [
      { n: 'Die Vorhut', foes: foesFor(kinds, 4, null, 0, []) },
      { n: 'Der Hinterhalt', foes: foesFor(kinds, 5, null, 1, [aff[0]]) },
      { n: AG.ENEMIES[boss].name, foes: foesFor(kinds, 4, boss, 0, R() < 0.5 ? [aff[1]] : [aff[1], aff[2]]) }
    ];
    F.forEach(f => { f.call = weakest(kinds); f.s = 1; });
    const team = 5, sol = [], stats = [];
    for (const f of F) {
      // 1) grob: alle Auswahlen × Aufstellungen, je 3 Kämpfe
      const cand = [];
      for (const c of combos(H, team)) for (let p = 0; p < PLANS.length; p++) cand.push({ c, at: place(c.map(h => h[0]), p) });
      // Skala so wählen, dass grob etwa ein Drittel der Möglichkeiten noch gewinnt
      let lo = 0.3, hi = 8;
      for (let i = 0; i < 7; i++) { const m = Math.sqrt(lo * hi); f.s = m; const ok = cand.filter(x => (x.q = rate(x.c, f, x.at, 1)) > 0).length / cand.length; if (ok >= 0.22) lo = m; else hi = m; }
      f.s = lo;
      cand.forEach(x => { x.w = rate(x.c, f, x.at, 3); });
      const top = cand.sort((a, b) => b.w - a.w).slice(0, 5);
      // 2) fein: beste Lösung ≈ 90 % Sieg
      let best = top[0];
      tune(f, () => { let bw = 0; top.forEach(x => { x.v = rate(x.c, f, x.at, 8); if (x.v > bw) { bw = x.v; best = x; } }); return bw; }, 0.95, f.s * 0.6, f.s * 2);
      f.s = Math.round(f.s * 0.93 * 100) / 100;   // etwas Luft: Anspruchsvoll, nicht teuflisch
      const final = rate(best.c, f, best.at, 30);
      // planlos: zufällige Auswahl, gleiche Rollen-Aufstellung
      const naive = cand.reduce((a, x) => a + rate(x.c, f, x.at, 1), 0) / cand.length;
      // gierig: einfach die stärksten fünf in Standard-Aufstellung – darf nicht sicher klappen
      const pw = h => { const x = AG.calcStats(h[0], h[1], h[2], h[3].map(i => ({ id: i }))); return x.hp + x.atk * 8; };
      const greedyC = H.slice().sort((a, b) => pw(b) - pw(a)).slice(0, team);
      const greedy = rate(greedyC, f, place(greedyC.map(h => h[0]), 0), 8);
      if (final < 0.9 || naive > 0.3 || greedy > 0.5) return null;
      sol.push(best.c.map(h => [h[0], best.at[h[0]][0], best.at[h[0]][1]]));
      stats.push({ final, naive: Math.round(naive * 100) / 100, greedy });
    }
    return { team, h: H, f: F.map(f => ({ n: f.n, s: f.s, foes: f.foes, call: f.call })), sol, _q: stats };
  }

  /* ---------- Schwer: Laden mit festen Helden, 5 Kämpfe + Boss, 3 Herzen ---------- */
  function hard(s) {
    seed(s);
    const lv = 3 + Math.floor(R() * 6), rar = pick([['common'], ['common', 'rare'], ['rare']]);
    let ids;
    do { ids = shuffle(HEROES.slice()).slice(0, 8); } while (!ids.some(i => role(i) === 'tank') || !ids.some(i => ['mage', 'ranger'].includes(role(i))));
    const H = ids.map(id => [id, lv, 1, gear(id, rar)]);
    const kinds = shuffle(FOES.slice()).slice(0, 3), boss = pick(BOSSES), aff = shuffle(AFX.slice());
    const F = [
      { n: 'Erste Welle', foes: foesFor(kinds, 3, null, 0, []), k: 0.55 },
      { n: 'Zweite Welle', foes: foesFor(kinds, 4, null, 0, []), k: 0.65 },
      { n: 'Dritte Welle', foes: foesFor(kinds, 4, null, 1, [aff[0]]), k: 0.75 },
      { n: 'Vierte Welle', foes: foesFor(kinds, 5, null, 0, []), k: 0.85 },
      { n: 'Fünfte Welle', foes: foesFor(kinds, 5, null, 1, [aff[1]]), k: 0.95 },
      { n: AG.ENEMIES[boss].name, foes: foesFor(kinds, 4, boss, 0, [aff[2], aff[3]]), k: 1 }
    ];
    F.forEach(f => { f.call = weakest(kinds); });
    const team = 5, coins = 10;
    // beste Ziel-Truppe gegen den Boss: 5 aus 6, die ersten zwei als ★★
    const tmpBoss = Object.assign({}, F[5], { s: 1.5 });
    let best = null;
    for (const c of combos(H, team)) {
      const at = place(c.map(h => h[0]), 0);
      for (let lo = 0; lo < c.length; lo++) {   // wer ★★ wird
        const cc = c.map((h, i) => [h[0], h[1], i === lo || i === (lo + 1) % c.length ? 2 : 1, h[3]]);
        const w = rate(cc, tmpBoss, at, 3);
        if (!best || w > best.w) best = { w, ids: [cc[lo][0], cc[(lo + 1) % c.length][0], ...c.map(h => h[0]).filter((_, i) => i !== lo && i !== (lo + 1) % c.length)] };
      }
    }
    const sol = { ids: best.ids };
    // Lauf eines Bots: klug (kauft die Lösung) oder planlos (kauft irgendwas)
    function runBot(smart, S0) {
      const spec = { h: H, f: F, team, coins, sol };
      AG.CHALLENGES = { n: [], h: [spec] };
      const S = AG.Save.state; S.chal = { day: AG.Challenge.today(), won: { h: 1 }, loss: {} };
      AG.UI.view = () => {}; AG.UI.go = () => {};
      AG.Challenge.start('h');
      const r = S.run, E = AG.Expedition;
      const want = id => smart ? sol.ids.includes(id) : true;
      const shop = () => {
        for (let g = 0; g < 12; g++) {
          let bought = false;
          for (let i = 0; i < 4; i++) {
            const id = r.shop[i]; if (!id || !want(id) || !E.canBuy(i)) continue;
            if (smart) { const have = r.army.filter(a => a.id === id); const stars = have.reduce((a, x) => a + (x.st === 2 ? 3 : 1), 0); if (stars >= (sol.ids.indexOf(id) < 2 ? 3 : 1)) continue; }
            E.buy(i); bought = true;
          }
          if (!smart && !bought) { const i = r.shop.findIndex((id, j) => id && E.canBuy(j)); if (i >= 0) { E.buy(i); continue; } }
          if (!bought && r.coins >= (smart ? 3 : 99)) { E.reroll(); continue; }
          if (!bought) break;
        }
        r.recruit = false;
      };
      for (let i = 0; i < F.length; i++) {
        const f = r.floors[i][0].fight;
        while (true) {
          shop();
          // aufs Feld: stärkste zuerst (★★ vor ★), höchstens team
          const army = r.army.slice().sort((a, b) => b.st - a.st || (smart ? sol.ids.indexOf(a.id) - sol.ids.indexOf(b.id) : 0)).filter((a, j, l) => l.findIndex(x => x.id === a.id) === j).slice(0, team);
          const at = place(army.map(a => a.id), 0);
          const teamH = army.map(a => { const h = H.find(x => x[0] === a.id); return [h[0], h[1], a.st, h[3]]; });
          const win = fight(teamH, Object.assign({}, f, { s: S0 * F[i].k }), at);
          r.intBase = r.coins;
          if (win) { r.coins += f.reward.coins; E.complete(r.floors[i][0].id); E.afterFight(); break; }
          E.loseHeart(); r.coins += 3; E.afterFight();
          if (r.over) return false;
        }
      }
      return true;
    }
    const succ = (smart, S0, n) => { let w = 0; for (let i = 0; i < n; i++) w += runBot(smart, S0) ? 1 : 0; return w / n; };
    let lo = 0.3, hi = 8;
    for (let i = 0; i < 8; i++) { const m = Math.sqrt(lo * hi); if (succ(true, m, 8) >= 0.85) lo = m; else hi = m; }
    const S0 = Math.round(lo * 100) / 100;
    const final = succ(true, S0, 20), naive = succ(false, S0, 12);
    AG.Challenge.leave();
    if (final < 0.8 || naive > 0.3) return null;
    return { team, coins, h: H, f: F.map(f => ({ n: f.n, s: Math.round(S0 * f.k * 100) / 100, foes: f.foes, call: f.call })), sol, _q: { final, naive } };
  }

  return { normal, hard };
})();
