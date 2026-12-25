// Seitenskript: Test-Spieler für den Rucksack im Lauf, mit den echten Regeln (Angebot, Preise, Verschmelzen, Sternfelder, Kristalle).
// LP.start(r, plan) · LP.visit(sec, i, last) kauft und packt vor dem i-ten Kampf · LP.team() → [{ id, st, stats }]
window.LP = (() => {
  const E = AG.Expedition, P = AG.PACK, S = () => AG.Save.state; let r, plan, spent, STEPS = 700, WST = 300, only = null, LAM = .012, ROLLS = 3, MIN = 3;
  const cost = k => E.packPrice(k, r); let bonus = 0, ups = new Set(); const cost0 = k => { const g = E.piece(k, r); return P.price(g.id, g.s); }, shape = (k, rot) => AG.shapeOf(E.piece(k, r).id, rot);
  const stats = a => E.applyStats(AG.villageStats(AG.calcStats(a.id, S().heroes[a.id].level, a.st, E.packItems(a, r.army, r)), S().buildings.schmiede, S().buildings.alchemie, AG.rankOf(a.id)));
  // BAL: Angriff und Schutz sollen beide stimmen (geometrisches Mittel) statt nur die Summe der Kampfkraft
  let BAL = 0; const pw = list => { r.pack.it = list; return r.army.reduce((x, a) => x + AG.statPower(a.id, stats(a)), 0); };
  const val = list => { if (!BAL) return pw(list); r.pack.it = list; let A = 0, D = 0; r.army.forEach(a => { const s = stats(a), p = AG.statPower(a.id, s), d = AG.statPower(a.id, Object.assign({}, s, { atk: 0 })); D += d; A += p - d; }); return 2 * Math.sqrt(A * D); };
  // Lage eines Stücks als Bitmaske (freie Formen!): [Reihen 0–2, Reihen 3–5], null = ragt hinaus
  const BM = new Map(), tn = k => AG.turnsOf(E.piece(k, r).id), rt = k => Math.floor(Math.random() * tn(k));
  const box = q => { const [W, H] = E.packSize(r), id = E.piece(q.k, r).id, key = id + ',' + (q.r || 0) + ',' + q.x + ',' + q.y + ',' + W + H; let m = BM.get(key); if (m !== undefined) return m;
    m = [0, 0]; for (const [cx, cy] of AG.cellsOf(id, q.r || 0)) { const x = q.x + cx, y = q.y + cy; if (x < 0 || y < 0 || x >= W || y >= H) { m = null; break; } m[y > 2 ? 1 : 0] |= 1 << ((y % 3) * 8 + x); } BM.set(key, m); return m; }, hit = (a, b) => (a[0] & b[0]) !== 0 || (a[1] & b[1]) !== 0;
  const put = (l, q) => { const B = box(q); if (!B) return null; return [...l.filter(o => o.k !== q.k && !hit(box(o), B)), q]; };
  const legal = l => { let a = 0, b = 0; for (const q of l) { const m = box(q); if (!m || m[0] & a || m[1] & b) return false; a |= m[0]; b |= m[1]; } return true; };
  const rn = () => Math.random(), ri = n => Math.floor(rn() * n);
  const offers = () => r.gshop.map((k, i) => ({ k, i })).filter(o => o.k > 0 && (!only || E.piece(o.k, r).h || only.includes(E.piece(o.k, r).id)));
  const gift = k => !!(E.isGift && E.isGift(k, r));
  const sell = k => { if (gift(k)) { E.packTake(k, r); const i = r.gshop.findIndex(x => !(x > 0)); r.gshop[i >= 0 ? i : 0] = k; return; } const v = E.packRefund(k, r); E.packTake(k, r); spent -= v; r.coins += v; if (!E.piece(k, r).h) r.gear = r.gear.filter(g => g.k !== k); };
  // eine neue Lage übernehmen: Gekauftes bezahlen, Übriges in die Seitentasche (Fundstücke) oder zurückgeben
  const take = list => { const own = r.pack.it0, now = new Set(list.map(q => q.k)); r.pack.it = list;
    r.gshop.forEach((k, i) => { if (k > 0 && now.has(k)) { const c = cost(k); spent += c; r.coins -= c; r.gshop[i] = -1; delete E.piece(k, r).fr; E.piece(k, r).b = c; } });
    const side = E.sideList(r).filter(Boolean); side.forEach(k => { if (now.has(k)) E.setSide(E.sideList(r).indexOf(k), 0, r); });
    own.forEach(q => { if (now.has(q.k)) return; const g = E.piece(q.k, r), f = E.sideFree(r); if (!g.h && f >= 0) E.setSide(f, q.k, r); else sell(q.k); }); };
  // Verschmelzen: ein Fundstück aus der Auslage auf ein gleiches eigenes, oder zwei eigene
  const merge = lam => { for (let g = 0; g < 6; g++) { let did = false; const own = E.packOwn(r).filter(k => !E.piece(k, r).h);
      for (const k of own) for (const o of [...own.filter(x => x !== k).map(x => ({ k: x, i: -1 })), ...offers()]) { if (did || E.piece(o.k, r).h) continue; const to = E.mergeTo(o.k, k, r); if (!to || to.mix || !E.packHas(k, r)) continue; const c = o.i >= 0 ? cost(o.k) : 0; if (c > r.coins) continue;
        const me = E.piece(k, r), v0 = val(r.pack.it), s0 = me.s || 1; me.s = s0 + 1; const v1 = val(r.pack.it); if (v1 < v0 * (1 + lam * c * .5)) { me.s = s0; continue; }
        me.b = (me.b || 0) + (E.piece(o.k, r).b || 0) + c; if (o.i >= 0) { spent += c; r.coins -= c; r.gshop[o.i] = -1; } else E.packTake(o.k, r); r.gear = r.gear.filter(x => x.k !== o.k); did = true; }
      if (!did && plan && E.mixOn()) did = mixUp(lam);
      if (!did) break; } };
  let MIXED = 0;
  const mixUp = lam => { const all = E.packOwn(r).filter(k => !E.piece(k, r).h && E.packHas(k, r)), more = [...E.packOwn(r).filter(k => !E.piece(k, r).h).map(k => ({ k, i: -1 })), ...offers()];
    for (const k of all) for (const o of more) { if (o.k === k || E.piece(o.k, r).h) continue; const to = E.mergeTo(o.k, k, r); if (!to || !to.mix) continue; const c = o.i >= 0 ? cost(o.k) : 0; if (c > r.coins) continue;
      const me = E.piece(k, r), was = { id: me.id, s: me.s }, l0 = r.pack.it.slice(), v0 = val(l0); me.id = to.id; if (to.s > 1) me.s = to.s; else delete me.s; const rest = l0.filter(q => q.k !== o.k && q.k !== k), at = l0.find(q => q.k === k), [W, H] = E.packSize(r), cs = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let t = 0, tt = tn(k); t < tt; t++) { const q = { k, x, y, r: t }, B = box(q); if (B && !rest.some(z => hit(box(z), B))) cs.push([Math.abs(x - at.x) + Math.abs(y - at.y) + rn(), q]); }
      cs.sort((a, b) => a[0] - b[0]); let l1 = null, v1 = 0; cs.slice(0, 14).forEach(c => { const l = [...rest, c[1]], v = val(l) * (l.length < l0.length ? 1.02 : 1); if (v > v1) { v1 = v; l1 = l; } });
      if (!l1 || v1 < v0 * (1 + lam * c * .5)) { me.id = was.id; if (was.s) me.s = was.s; else delete me.s; r.pack.it = l0; continue; }
      me.b = (me.b || 0) + (E.piece(o.k, r).b || 0) + c; r.pack.it = l1; if (o.i >= 0) { spent += c; r.coins -= c; r.gshop[o.i] = -1; } else E.packTake(o.k, r); r.gear = r.gear.filter(x => x.k !== o.k); MIXED++; return true; }
    return false; };
  // mit Plan: Auslage und Eigenes zusammen neu packen (Suchlauf mit begrenzter Geduld)
  const anneal = (lam, steps) => { const own = r.pack.it.slice(); r.pack.it0 = own; const U = [...E.packOwn(r), ...offers().map(o => o.k)], buy = new Set(offers().map(o => o.k)); if (!U.length) return;
    const pay = l => l.reduce((c, q) => c + (buy.has(q.k) ? cost(q.k) : 0), 0), sc = l => { const c = pay(l); return c > r.coins ? -1 : val(l) * (1 - lam * c); };
    let cur = own, v = sc(cur), best = cur, bv = v; const [W, H] = E.packSize(r), T0 = v * .02;
    for (let n = 0; n < steps; n++) { const T = T0 * Math.pow(.02, n / steps), a = rn(); let l;
      if (a < .45 || cur.length < 2) { const u = U.filter(k => !cur.some(q => q.k === k)); if (!u.length) continue; const k = u[ri(u.length)]; l = put(cur, { k, x: ri(W), y: ri(H), r: rt(k) }); }
      else if (a < .5) l = cur.filter((q, j) => j !== n % cur.length);
      else if (a < .78) { const q = cur[ri(cur.length)]; l = put(cur, { k: q.k, x: ri(W), y: ri(H), r: rt(q.k) }); }
      else { const i = ri(cur.length), j = ri(cur.length); if (i === j) continue; l = cur.slice(); l[i] = { k: cur[i].k, x: cur[j].x, y: cur[j].y, r: rt(cur[i].k) }; l[j] = { k: cur[j].k, x: cur[i].x, y: cur[i].y, r: rt(cur[j].k) }; if (!legal(l)) l = null; }
      if (!l) continue; const w = sc(l); if (w < 0) continue; if (w > v || rn() < Math.exp((w - v) / T)) { cur = l; v = w; if (v > bv) { bv = v; best = l; } } }
    r.pack.it = own; take(best); };
  // ohne Plan: kauft das Stück, das gerade am meisten bringt, legt es auf einen der drei besten Plätze und räumt nie um
  const casual = lam => { const [W, H] = E.packSize(r);
    for (let g = 0; g < 8; g++) { const own = r.pack.it.slice(), v0 = val(own); let top = null;
      offers().forEach(o => { const c = cost(o.k); if (c > r.coins) return; const c0 = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let t = 0, tt = tn(o.k); t < tt; t++) { const l = put(own, { k: o.k, x, y, r: t }); if (l) c0.push([val(l), l]); } if (!c0.length) return; c0.sort((a, b) => b[0] - a[0]); const pick = c0[ri(Math.min(3, c0.length))]; const q = (pick[0] / v0 - 1) / Math.max(c, .5); if (q > lam && (!top || q > top.q)) top = { q, l: pick[1] }; });
      r.pack.it = own; if (!top) break; r.pack.it0 = own; take(top.l); } };
  return {
    set(o) { if (o.bal != null) BAL = o.bal; if (o.steps) STEPS = o.steps; if (o.lam != null) LAM = o.lam; if (o.rolls != null) ROLLS = o.rolls; if (o.min != null) MIN = o.min; only = o.only || null; },
    start(run, p) { r = run; plan = p; spent = 0; r.coins = 0; r.pack.it = []; bonus = 0; ups = new Set(); },
    /* eins von drei nach einem Sieg: das, was gerade am meisten bringt */
    wahl() { const L0 = r.pack.it.slice(), [W, H] = E.packSize(r), g0 = r.gshop; r.gshop = []; let b = null; for (let j = 0; j < 3; j++) { const g = E.newFind(r); r.gshop.push(g.k); let bv = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (let t = 0, tt = tn(g.k); t < tt; t++) { const l = put(L0, { k: g.k, x, y, r: t }); if (l) bv = Math.max(bv, val(l)); } if (!b || bv * (.9 + .2 * rn()) > b[0]) b = [bv, g]; } r.pack.it = L0; r.gshop.filter(k => k !== b[1].k).forEach(k => { r.gear = r.gear.filter(g => g.k !== k); }); b[1].fr = 1; r.gshop = [...g0, b[1].k]; },
    lead(id) { const g = { k: E.nextK(r), h: null, id, p: 0, fr: 1 }; r.gear.push(g); r.gshop.push(g.k); return g.k; },
    bonus(n) { bonus += n; }, up(id) { ups.add(id); },
    visit(sec, i, last) { const T = E.TYP, ids = r.trupp.slice(0, r.trupp.length > 4 && i < AG.MUSTER.fifth ? 4 : 9), n = r.trupp.length;
      let nn = 0; r.army = ids.map((id, j) => ({ u: 100 + j, id, st: ups.has(id) || nn++ < sec ? 2 : 1, at: [4 + (j % 3), j] })); r.nextU = 200;
      r.coins = Math.max(0, Math.round(T.perFight * (i + 1) - T.late[Math.max(0, Math.min(3, n - 3))] + bonus) - spent); r.gear.forEach(g => { delete g.b; }); E.packFill(r, true); if (i > 0 && window.WAHL) this.wahl();
      const lam = last ? .002 : plan ? LAM : .012, rolls = plan ? ROLLS : 1;
      for (let t = 0; t <= rolls; t++) { if (E.mergeOn()) merge(lam); plan ? anneal(lam, STEPS) : casual(lam); if (E.mergeOn()) merge(lam); if (t === rolls || r.coins < (last ? 2 : plan ? MIN : 4)) break; r.coins--; spent++; E.packFill(r, true); }
      if (plan) { r.gshop = r.gshop.map(k => gift(k) ? k : -1); anneal(0, STEPS); } r.pack.it0 = null; if (window.WAHL) { r.gshop.splice(r.gr ? P.WALD.OFFER : P.OFFER); r.gear = r.gear.filter(g => g.h || E.packOwn(r).includes(g.k) || r.gshop.includes(g.k)); } },
    // fester Fundstück-Satz, dazu Ausrüstung für den Rest der Sternfunken, bestmöglich gelegt (Suchlauf); finds: [[id, Sterne], …]
    pack(run, sec, i, finds, coins, steps) { r = run; const ids = r.trupp.slice(0, 5); r.army = ids.map((id, j) => ({ u: 100 + j, id, st: j < sec ? 2 : 1, at: [4 + (j % 3), j] })); r.gear = r.gear.filter(g => g.h); r.pack.side = [0, 0];
      const fk = finds.map(([id, st]) => { const g = { k: E.nextK(r), h: null, id, p: 0 }; if (st > 1) g.s = st; if (AG.FINDS[id].fx.grow) g.gr = AG.FINDS[id].fx.grow * st * (window.WINS || 6); if (window.KT && ((KT.K[id] || {}).a || {}).wolf) g.gr = 100 * KT.K[id].a.wolf * st * (window.KILLS || 35); r.gear.push(g); return g.k; }), all = r.gear.map(g => g.k), [W, H] = E.packSize(r), need = l => fk.every(k => l.some(q => q.k === k));
      const pay = l => l.reduce((c, q) => c + cost(q.k), 0), sc = l => pay(l) > coins ? -1 : val(l) * Math.pow(.8, fk.filter(k => !l.some(q => q.k === k)).length);
      let cur = [], v = sc(cur), best = null, bv = 0; const T0 = v * .06;
      for (let n = 0; n < steps; n++) { const T = T0 * Math.pow(.01, n / steps), a = rn(); let l;
        if (a < .4 || cur.length < 2) { const u = all.filter(k => !cur.some(q => q.k === k)); { const k = u[ri(u.length)]; l = put(cur, { k, x: ri(W), y: ri(H), r: rt(k) }); } }
        else if (a < .46) { const j = ri(cur.length); l = cur.filter((q, m) => m !== j); }
        else if (a < .75) { const q = cur[ri(cur.length)]; l = put(cur, { k: q.k, x: ri(W), y: ri(H), r: rt(q.k) }); }
        else { const i2 = ri(cur.length), j = ri(cur.length); if (i2 === j) continue; l = cur.slice(); l[i2] = { k: cur[i2].k, x: cur[j].x, y: cur[j].y, r: rt(cur[i2].k) }; l[j] = { k: cur[j].k, x: cur[i2].x, y: cur[i2].y, r: rt(cur[j].k) }; if (!legal(l)) l = null; }
        if (!l) continue; const w = sc(l); if (w < 0) continue; if (w > v || rn() < Math.exp((w - v) / T)) { cur = l; v = w; if (v > bv && need(l)) { bv = v; best = l; } } }
      if (best) r.pack.it = best; spent = best ? pay(best) : 0; r.coins = 0; return best ? bv : 0; },
    // Umräumen nach echtem Ergebnis: need(team) klein = gut; fk = Pflicht-Fundstücke bleiben drin
    async climb(it, coins, need, n0, steps) { const [W, H] = E.packSize(r), fk = it.map(q => q.k).filter(k => !E.piece(k, r).h), all = r.gear.map(g => g.k), pay = l => l.reduce((c, q) => c + cost(q.k), 0); let cur = it, v = n0;
      for (let n = 0; n < steps; n++) { let l = null; for (let g = 0; g < 200 && !l; g++) { const a = rn();
          if (a < .3) { const u = all.filter(k => !cur.some(q => q.k === k)); const k = u[ri(u.length || 1)]; l = u.length ? put(cur, { k, x: ri(W), y: ri(H), r: rt(k) }) : null; }
          else if (a < .6) { const q = cur[ri(cur.length)]; l = put(cur, { k: q.k, x: ri(W), y: ri(H), r: rt(q.k) }); }
          else { const i = ri(cur.length), j = ri(cur.length); if (i === j) continue; l = cur.slice(); l[i] = { k: cur[i].k, x: cur[j].x, y: cur[j].y, r: rt(cur[i].k) }; l[j] = { k: cur[j].k, x: cur[i].x, y: cur[i].y, r: rt(cur[j].k) }; if (!legal(l)) l = null; }
          if (l && (pay(l) > coins || !fk.every(k => l.some(q => q.k === k)) || val(l) < val(cur) * .8)) l = null; }
        if (!l) break; r.pack.it = l; const w = need(this.team()); if (w < v) { cur = l; v = w; } await new Promise(z => setTimeout(z, 0)); }
      r.pack.it = cur; spent = pay(cur); return v; },
    // Glanzstück-Wahl: mit Plan das, was im eigenen Rucksack am meisten bringt, sonst irgendeins
    gift() { const w = E.choice(r); if (!w || !w.opt) return null; const opt = w.opt.slice(); let id = opt[ri(opt.length)]; if (w === r.gl && !r.ts) { E.giftTake(id); return id.slice(2); }   // Leitstück im Wald: alle etwa gleich stark, darum nach Lust
      if (plan) { const pk = () => JSON.stringify({ gl: r.gl, ch: r.ch, gshop: r.gshop, gear: r.gear, it: r.pack.it, side: r.pack.side, coins: r.coins, nk: r.nextK }), keep = pk(), sp = spent; let bv = -1;
        for (const o of opt) { r.coins = 0; E.giftTake(o); if (E.mergeOn()) merge(0); anneal(0, WST); const v = val(r.pack.it); if (v > bv) { bv = v; id = o; } const z = JSON.parse(keep); r.gl = z.gl; if (z.ch) r.ch = z.ch; else delete r.ch; r.gshop = z.gshop; r.gear = z.gear; r.pack.it = z.it; r.pack.side = z.side; r.coins = z.coins; if (z.nk != null) r.nextK = z.nk; spent = sp; } r.pack.it0 = null; }
      E.giftTake(id); return id.slice(2); },
    /* Begegnung: was auswählen? Mit Plan das, was den Rucksack am stärksten macht, sonst irgendeins */
    choose(who, o, A) { if (!plan) { const a = A.map(q => q.list[ri(q.list.length)]); return a.length > 1 && a[1].f === a[0].f ? [a[0], A[1].list.find(x => x.f !== a[0].f)] : a; }
      const L0 = r.pack.it.slice(), [W, H] = E.packSize(r), top = (list, f) => list.map(t => [f(t), t]).sort((a, b) => b[0] - a[0])[0];
      const wth = (g, m) => { const o0 = JSON.stringify(g); Object.assign(g, m); const v = val(L0); Object.keys(g).forEach(k => delete g[k]); Object.assign(g, JSON.parse(o0)); return v; };
      const put1 = (f, s) => { const g = { k: E.nextK(r), h: null, id: f, p: 0 }; if (s > 1) g.s = s; r.gear.push(g); let bv = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const l = put(L0, { k: g.k, x, y, r: 0 }); if (l) bv = Math.max(bv, val(l)); } r.pack.it = L0; r.gear = r.gear.filter(x => x !== g); return bv; };
      let out; if (A[0].list[0].h) { const keep = r.army.map(a => a.st); out = [top(A[0].list, t => { const a = r.army.find(x => x.u === t.u), s = a.st; a.st = 2; const v = val(L0); a.st = s; return v; })[1]]; }
      else if (who === 'tausch') { let b = null; A[0].list.forEach(a => A[1].list.forEach(c => { if (a.f === c.f || !L0.some(q => q.k === a.k)) return; const v = wth(E.piece(a.k, r), { id: c.f, s: Math.min(3, (a.s || 1) + 1) }); if (!b || v > b[0]) b = [v, a, c]; })); out = b ? [b[1], b[2]] : [A[0].list[0], A[1].list.find(x => x.f !== A[0].list[0].f)]; }
      else if (who === 'spiegelsee') out = [top(A[0].list, t => put1(t.f, Math.min(3, (t.s || 1) + 1)))[1]];
      else if (A[0].list[0].k && who === 'schleifer' && o === 0) out = [top(A[0].list, t => wth(E.piece(t.k, r), { sl: 3 }) + (t.s || 1))[1]];
      else if (A[0].list[0].k) out = [top(A[0].list, t => wth(E.piece(t.k, r), { s: Math.min(3, (t.s || 1) + (who === 'pilzkreis' ? 2 : 1)) }))[1]];
      else out = [top(A[0].list, t => put1(t.f, t.s))[1]];
      r.pack.it = L0; return out; },
    mixed() { const n = MIXED; MIXED = 0; return n; },
    team() { return r.army.map(a => ({ id: a.id, st: a.st, stats: stats(a) })); },
    power() { return pw(r.pack.it); },
    info() { const kr = E.krSecs(r, r.army), lv = E.starLevels(r); return { coins: r.coins, spent, st: r.pack.it.filter(q => E.piece(q.k, r).h).length, cells: E.packCells(r).used, gold: [...lv.values()].reduce((a, b) => a + b, 0), cells: E.packCells(r).used, f: r.pack.it.map(q => E.piece(q.k, r)).filter(g => !g.h).map(g => g.id.slice(2) + (g.s || 1) + (kr.get(g.k) ? '@' + kr.get(g.k).e : AG.FINDS[g.id].glut ? '@' + (z => z.g0 + '-' + z.gmax + '/' + z.gev)(E.glow(g.k, r)) : '') + '>' + E.findFor(g.k, r, r.army).map(a => a.id[0]).join('')) }; }
  };
})();
