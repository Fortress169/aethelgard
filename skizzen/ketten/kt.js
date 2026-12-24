// Probe „Ketten“: Wann · Was · Pause. Aufsatz auf das laufende Spiel (nur für Messung und Skizzen)
window.KT = (() => {
  const C = { delay: .1, zon: true, log: null }, F = AG.FINDS, P = AG.Sim.Sim.prototype, E = AG.Expedition;
  // w = Wann (eins reicht), p = Pause in Sekunden, z = Zünder (löst berührte Fundstücke aus), a = Was mit Wert je Stern
  const Z = [2.5, 2, 1.5], K = {
    f_wetzstein: { w: ['krit'], p: Z, z: 1 }, f_baerenkralle: { w: ['krit'], p: 1, a: { atk: .06 } }, f_natternzahn: { w: ['krit'], p: 1, a: { gift: .12 } },
    f_jagdhorn: { w: ['faellt', 'start'], p: 5, a: { tempo: .5 } }, f_wolfsfaehrte: { w: ['faellt'], p: 1, a: { wolf: .01 } }, f_leitwolf: { w: ['faellt'], p: 3, a: { atk: .15, spd: .08 } },
    f_dornenranke: { w: ['getroffen'], p: 1, a: { stich: .05 } }, f_rindenstueck: { w: ['getroffen'], p: Z, z: 1 }, f_klettenkranz: { w: ['getroffen'], p: 1, a: { def: 3 } },
    f_moosherz: { w: ['uhr'], p: 5, a: { schild: .08 } }, f_schlehenzweig: { w: ['schild'], p: 1, a: { stich: .06 } },
    f_honigwabe: { w: ['heil'], p: Z, z: 1 }, f_loewenzahn: { w: ['faehig'], p: 2, a: { heil: .05 } }, f_bienenkorb: { w: ['heil'], p: 1, a: { biene: .8 } }, f_wachssiegel: { w: ['heil'], p: 1, a: { schild: .03 } },
    f_mondsplitter: { w: ['faehig', 'start'], p: 3, a: { mana: 20 } }, f_gluehglas: { w: ['faehig'], p: Z, z: 1 }, f_irrlicht: { w: ['faehig'], p: 2, a: { irr: 1.2 } }, f_morgentau: { w: ['faehig'], p: 2, a: { amp: .12 } },
    f_leuchtpilz: { w: ['uhr'], p: 2, a: { heil: .02 } }, f_fliegenpilz: { w: ['treffer'], p: 1, a: { gift: .08 } }, f_nebelmorchel: { w: ['faehig'], p: 3, a: { nebel: .08 } }, f_sporenbeutel: { w: ['gift'], p: Z, z: 1 }, f_hexenroehrling: { w: ['gift'], p: 1, a: { heil: .02 } }
  };
  // Rezepte: beide Wann, beide Was
  const mixK = id => { const m = F[id].mix.map(x => K[x]).filter(Boolean); if (!m.length) return null; const p = m.map(x => x.p); return { w: [...new Set(m.flatMap(x => x.w))], p: p.length > 1 ? (p.every(Array.isArray) || p.some(Array.isArray) ? Z.map((_, i) => Math.max(...p.map(q => Array.isArray(q) ? q[i] : q))) : Math.max(...p)) : p[0], z: m.some(x => x.z) ? 1 : 0, a: Object.assign({}, ...m.map(x => x.a || {})) }; };
  const PASS = { f_eschenzweig: { crit: .7 }, f_runenstein: { hpP: .18 }, f_keimling: { grow: 3 }, f_waechterauge: F.f_waechterauge.fx, f_urwurzel: { root: .4 }, f_bernsteintropfen: F.f_bernsteintropfen.fx, f_vollmond: F.f_vollmond.fx, f_kroetenkrone: F.f_kroetenkrone.fx, f_feenstaub: F.f_feenstaub.fx };
  const forest = Object.keys(F).filter(k => !F[k].gb);
  forest.forEach(id => { if (F[id].mix) { const q = mixK(id); if (q) K[id] = q; F[id].fx = Object.assign({ kt: 1 }, ...F[id].mix.map(x => PASS[x] || {})); } else F[id].fx = K[id] ? { kt: 1 } : PASS[id]; if (K[id] && K[id].z) F[id].med = 1; });
  // Nachbarn mitgeben
  const st0 = E.findState; E.findState = function (k, r, f) { r = r || this.run(); const s = st0.call(this, k, r, f); s.nb = this.packHas(k, r) ? this.packTouch(k, r).filter(o => this.isFind(o, r)) : []; s.nz = s.nb.filter(o => (K[this.piece(o, r).id] || {}).z).length; s.na = s.nb.filter(o => K[this.piece(o, r).id]).length; return s; };
  const cs = AG.calcStats; AG.calcStats = function (id, l, s, items) { const st = cs.apply(this, arguments); (st.finds || []).forEach(x => { const q = (items || []).find(i => i.k === x.k && i.nb); if (q) { x.nb = q.nb; x.nz = q.nz; x.na = q.na; } }); return st; };
  // Schätzung für den Packer: wie oft löst jedes Fundstück in dieser Lage aus? (Ketten über Zünder und über Heilung, Schild, Gift)
  const G = { treffer: 1, krit: .7, getroffen: 1.2, faehig: .045, heil: .04, schild: .03, gift: 0, faellt: .12, start: .02, uhr: 9 }, memo = new WeakMap();
  const rates = (r, f) => { const L = r.pack.it, key = L.map(q => { const g = E.piece(q.k, r); return g.id + (g.s || 1); }).join() + f.length; let m = memo.get(L); if (m && m.key === key) return m.R; const R = new Map(), N = [];
    L.forEach(q => { const g = E.piece(q.k, r), d = g && !g.h && K[g.id]; if (!d) return; const us = E.findFor(q.k, r, f).map(a => a.id); if (!us.length) return; const s = E.findStars(q.k, r), v = E.kinOf(q.k, r).length, p = Array.isArray(d.p) ? d.p[Math.min(3, s) - 1] : d.p; N.push({ k: q.k, d, us, p, r: 0, nb: E.packTouch(q.k, r) }); });
    for (let t = 0; t < 6; t++) N.forEach(n => { let l = 0; n.d.w.forEach(w => { l += G[w] * (w === 'faellt' ? 1 : n.us.length); N.forEach(o => { if (o === n) return; const a = o.d.a || {}, y = w === 'heil' ? a.heil : w === 'schild' ? a.schild : w === 'gift' ? a.gift || a.nebel : 0; if (y) l += o.r * o.us.filter(u => n.us.includes(u)).length; }); }); let zl = 0; N.forEach(o => { if (o.d.z && o.nb.includes(n.k) && C.zon) zl += o.r; }); if (n.d.z) { l += zl; zl = 0; } n.r = (l ? 1 / (n.p + 1 / l) : 0) + zl; });
    N.forEach(n => R.set(n.k, n.r)); memo.set(L, { key, R }); return R; };
  const fs1 = E.findState; E.findState = function (k, r, f) { r = r || this.run(); const s = fs1.call(this, k, r, f); if (K[s.id] && this.packHas(k, r)) s.rt = rates(r, f || this.fieldArmy(r)).get(k) || 0; return s; };
  const cs1 = AG.calcStats; AG.calcStats = function (id, l, s, items) { const st = cs1.apply(this, arguments); (st.finds || []).forEach(x => { const q = (items || []).find(i => i.k === x.k && i.rt != null); if (q) x.rt = q.rt; }); return st; };
  const sp = AG.statPower; AG.statPower = function (id, s) { const p = sp.call(this, id, s), D = s.atk * 3.2, B = s.atk * 4 * (s.spd + .3) * .6, T = s.hp * .35; let x = 0; (s.finds || []).forEach(f => { const k = K[f.id]; if (!k) return; const m = f.kt * (f.rt || 0), a = k.a || {};
      x += B * m * ((a.atk || 0) * 9 + (a.spd || 0) * 9 + (a.tempo || 0) * 4 + (a.amp || 0) * 2.5) + D * m * ((a.gift || 0) * 9 + (a.nebel || 0) * 22 + (a.biene || 0) + (a.irr || 0) * 1.9) + s.hp * .11 * m * (a.stich || 0) * 25 + T * m * 11 * ((a.heil || 0) + (a.schild || 0) * 1.2) + T * m * (a.def || 0) * .08 + (a.mana || 0) * m * 10; }); return p + x; };
  // ----- Kampf
  const live = (sim, k) => sim.units.filter(h => h.alive && !h.bench && h.side === 'hero' && h.fd && h.fd[k]), near = (sim, u, n) => sim.enemiesOf(u).filter(e => !e.bench && !(e.riseT > sim.time)).sort((a, b) => Math.hypot(a.px - u.px, a.py - u.py) - Math.hypot(b.px - u.px, b.py - u.py) || a.uid - b.uid).slice(0, n);
  const pause = f => { const p = K[f.id].p; return Array.isArray(p) ? p[Math.min(3, f.s) - 1] : p; };
  
  P.ktInit = function () { const m = this.kt = {}; this.ktQ = []; this.units.forEach(u => { for (const k in u.fd) { const f = u.fd[k]; if (K[f.id] && !m[k]) { m[k] = { k: +k, id: f.id, s: f.s, w: K[f.id].w, p: pause(f), nb: f.nb || [], nx: K[f.id].w.includes('uhr') ? K[f.id].p[0] || K[f.id].p : 0, c: 0, ch: 0 }; } } }); };
  P.ktEv = function (u, w) { if (!u.fd) return; if (!this.kt) this.ktInit(); for (const k in u.fd) { const c = this.kt[k]; if (c && c.w.includes(w)) this.ktFire(c, 0, w); } };
  P.ktFire = function (c, chain, why) { if (c.nx > this.time && !(chain && !K[c.id].z)) return; if (!chain || K[c.id].z) c.nx = this.time + c.p; c.c++; if (chain) c.ch++; this.ktQ.push([this.time + C.delay, c.k]); if (C.log) C.log.push([+this.time.toFixed(2), c.id.slice(2), chain ? 'von ' + chain : why]); };
  P.ktHurt = function (u, f, e, v, o) { const d0 = u.sDmg || 0; this.damage(u, e, Math.max(1, Math.round(v)), Object.assign({ noCrit: true, guarded: true, back: true, kri: 1, star: f.k }, o)); const r = u.fd && Object.values(u.fd).find(x => x.root); if (r) this.enemiesOf(u).filter(x => x !== e && !x.bench && Math.max(Math.abs(x.r - e.r), Math.abs(x.c - e.c)) <= 1).forEach(x => this.damage(u, x, Math.max(1, Math.round(v * r.root)), Object.assign({ noCrit: true, guarded: true, back: true, kri: 1 }, o))); f.gd += (u.sDmg || 0) - d0; };
  P.ktAct = function (k) { const c = this.kt[k], def = K[c.id], a = def.a || {}, us = live(this, k); if (!us.length) return;
    us.forEach((u, i) => { const f = u.fd[k], m = f.kt; if (!i) f.c++; if (!u.alive) return;
      if (a.atk || a.spd) this.fdGrow(u, f, (a.atk || 0) * m, (a.spd || 0) * m);
      if (a.wolf) { this.fdGrow(u, f, a.wolf * m, 0); if (!i) c.grown = (c.grown || 0) + a.wolf * f.s; }
      if (a.def) { u.def += a.def * m; u.fdDef = (u.fdDef || 0) + a.def * m; }
      if (a.tempo) { u.fdHT = this.time + 5; u.fdHV = a.tempo * m; }
      if (a.amp) { u.perks = Object.assign({}, u.perks, { amp: ((u.perks || {}).amp || 0) + a.amp * m }); }
      if (a.mana && u.maxMana) u.mana = Math.min(u.maxMana, u.mana + a.mana * m);
      if (a.heil) { const h0 = u.sHeal || 0; this.heal(u, u, u.maxHp * a.heil * m, true, true); f.gh += (u.sHeal || 0) - h0; }
      if (a.schild) { this.shieldUp(u, u, u.maxHp * a.schild * m); f.gs += u.maxHp * a.schild * m; }
      if (a.gift || a.nebel) { const t = u.target && u.target.alive && u.target.side === 'foe' ? [u.target] : near(this, u, 1); (a.nebel ? this.enemiesOf(u).filter(e => !e.bench) : t).forEach(e => this.poison(u, e, u.atk * (a.gift || a.nebel) * m, f)); this.ktEv(u, 'gift'); }
      if (a.stich) near(this, u, 1).forEach(e => { this.emit({ t: 'fly', kind: 'thorn', u, to: e }); this.ktHurt(u, f, e, u.maxHp * a.stich * m, { raw: true }); });
      if (a.biene) near(this, u, 1).forEach(e => { this.emit({ t: 'fly', kind: 'bee', u, to: e }); this.ktHurt(u, f, e, u.atk * a.biene * m, { raw: true }); });
      if (a.irr) near(this, u, 3).forEach(e => { this.emit({ t: 'fly', kind: 'wisp', u, to: e }); this.ktHurt(u, f, e, u.atk * a.irr * m, { magic: true }); }); });
    if (us[0].fd[k]) this.emit({ t: 'find', u: us[0], k: +k, quiet: 1 });
    if (def.z && C.zon) c.nb.forEach(o => { const q = this.kt[o]; if (q && live(this, o).length) this.ktFire(q, c.id.slice(2)); }); };
  P.fdTap = function (u, f) { if (K[f.id]) return; f.c++; };
  P.fdHit = function (u, t, crit) { this.ktEv(u, 'treffer'); if (crit) this.ktEv(u, 'krit'); };
  P.fdTaken = function (u) { this.ktEv(u, 'getroffen'); }; P.fdHeal = function (u, real, over) { if (real + Math.max(0, over || 0) > 0) this.ktEv(u, 'heil'); }; P.fdShield = function (u, v) { if (v > 0) this.ktEv(u, 'schild'); };
  P.fdHorn = function (u) { if (this.time === 0) this.ktEv(u, 'start'); }; P.fdLead = function (u) { this.ktEv(u, 'faellt'); }; P.fdSwarm = P.fdSpread = P.fdRoot = function () {};
  P.fdCast = function (u) { this.ktEv(u, 'faehig'); const f = Object.values(u.fd).find(x => x.full); if (f && u.alive) this.timers.push({ t: .45, again: f.k, src: u, tgt: u }); };
  const step = P.step; P.step = function (dt) { if (!this.over && this.kt) { for (const k in this.kt) { const c = this.kt[k]; if (c.nx <= this.time && c.w.includes('uhr') && live(this, k).length) this.ktFire(c, 0, 'uhr'); } while (this.ktQ.length && this.ktQ[0][0] <= this.time) this.ktAct(this.ktQ.shift()[1]); } else if (!this.kt && this.units.some(u => u.fd)) this.ktInit(); return step.call(this, dt); };
  const mix = () => forest.forEach(id => { if (F[id].mix) { const q = mixK(id); if (q) Object.assign(K[id], q); } });
  const ff = AG.findFx; AG.findFx = f => { const e = ff(f); if (K[f.id] && (K[f.id].a || {}).wolf && f.gr) e.atkP = (e.atkP || 0) + f.gr / 100; return e; };
  return { K, C, F, mix };
})();
