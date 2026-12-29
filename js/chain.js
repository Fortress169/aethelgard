/* Ketten: was die Fundstücke des Flüsterwalds im Kampf tun (Daten und Regel: js/forest.js, Stand im Rucksack: Expedition.wald).
   Passiert einem Träger das Wann eines Stücks, löst es aus und wirkt für alle seine Träger auf dem Feld. Danach ist sein Nachbar dran:
   Ein Auslöser (z) löst alle Stücke in nb aus, jedes andere die mit „Nachbar löst aus“. Von Stück zu Stück vergehen AG.FIND.LINK_T Sekunden –
   man sieht die Kette laufen. Was ein Stück anrichtet, ist selbst kein Treffer und keine Fähigkeit; Heilung, Schild und Gift zählen dagegen wieder
   als Ereignis. Endlos dreht sich trotzdem nichts: Jedes Wann ruht nach dem Auslösen p Sekunden. Nur wen ein Auslöser anstößt, wirkt immer
   sofort – und Auslöser selbst ruhen auch dann.
   sim.ch = { c: { Stück: { k, id, as, m, p, nb, eq, nx, n, by, gr } }, q: [[wann, Stück, von wem]] }
     m = womit sein Was malgenommen wird · p = Pause · eq = welches Ereignis zählt für ihn auch als ein anderes · nx = { Wann: ruht bis }
     n = wie oft ausgelöst · wy = { wodurch: wie oft } (Ereignis oder Nummer eines Stücks) · by = { Auslöser: wie oft davon durch ihn } · ne = wie oft durch ein Ereignis, das nur dank eines Leitstücks zählt (eq) · gr = Wachstum in diesem Kampf in Prozent (Wolfsfährte)
   Am Helden: fd[Stück] = sein Ertrag (gd/gh/gs/gb/gm, n = wie oft es für ihn gewirkt hat), fdUp/fdUA = Zuwachs an Angriff, fdCr/fdAm/fdDf = { Stück: Krit, Fähigkeiten, Rüstung },
     fdH = { Stück: [bis wann, Tempo] }, am Vergifteten: po. Nur Zahlen und Listen, damit der Stand das Speichern übersteht. */
(function () {
  const P = AG.Sim.Sim.prototype, cheb = AG.Sim.cheb;
  const def = c => AG.FINDS[c.as || c.id];
  const mates = (sim, k) => sim.units.filter(h => h.alive && !h.bench && h.side === 'hero' && h.fd && h.fd[k]);
  const foes = (sim, u) => sim.enemiesOf(u).filter(e => !e.bench && !(e.riseT > sim.time));
  const near = (sim, u, n) => foes(sim, u).sort((a, b) => Math.hypot(a.px - u.px, a.py - u.py) - Math.hypot(b.px - u.px, b.py - u.py) || a.uid - b.uid).slice(0, n);
  const aim = (sim, u) => u.target && u.target.alive && u.target.side !== u.side && !(u.target.riseT > sim.time) ? u.target : near(sim, u, 1)[0];
  const plus = (u, key, k, v) => { const o = u[key] = u[key] || {}; o[k] = (o[k] || 0) + v; };

  const holdOf = AG.Sim.holdOf = u => { let v = 1; for (const k in u.fd) v += u.fd[k].hold || 0; return v; };
  P.crack = function (u, f, e, v) { if (e.def0 == null) e.def0 = e.def; const d = Math.min(e.def, e.def0 * v); if (d <= 0) return; e.def -= d; const o = e.fdCk = e.fdCk || {}; o[f.k] = (o[f.k] || 0) + d; o[f.k + '#'] = u.uid; };

  /* Zu Kampfbeginn: je Stück ein Zählwerk für alle seine Träger */
  P.chStart = function (heroes) {
    const c = {}; let any = 0;
    heroes.forEach(h => { for (const k in h.fd) { const f = h.fd[k]; if (!f.m || c[k]) continue; any = 1;
      c[k] = Object.assign({ k: f.k, id: f.id, m: f.m, p: f.p, nb: f.nb || [], nx: {}, n: 0, by: {}, wy: {} }, f.as ? { as: f.as } : null, f.eq ? { eq: f.eq } : null);
      if (def(c[k]).w.includes('uhr')) c[k].nx.uhr = f.p; } });
    if (any) this.ch = { c, q: [] };
  };
  /* Held u passiert das Ereignis w. Was dank eines Leitstücks auch zählt (eq), ruht für sich. by = welches Stück es bewirkt hat (Nummer, beim Sternfeld „s“ davor) */
  P.chEv = function (u, w, by) {
    if (!this.ch || !u.fd) return;
    const why = by > 0 || (by && by[0] === 's') ? by : w;
    for (const k in u.fd) { const c = this.ch.c[k]; if (!c) continue;
      if (def(c).w.includes(w)) this.chFire(c, w, 0, why); else if (c.eq && c.eq[w]) { const n = c.n; this.chFire(c, 'eq', 0, why); if (c.n > n) c.ne = (c.ne || 0) + 1; } }
  };
  /* Stück c soll auslösen: durch sein Wann w oder durch den Auslöser from (w = 'z'). why = was in der Auswertung als Ursache steht */
  P.chFire = function (c, w, from, why) {
    if (w !== 'z' || def(c).z) { if (c.nx[w] > this.time + 1e-6) return; c.nx[w] = this.time + c.p; }
    if (!mates(this, c.k).length) return;
    c.n++; if (from) c.by[from] = (c.by[from] || 0) + 1;
    const y = from || why || w; c.wy[y] = (c.wy[y] || 0) + 1;
    this.ch.q.push([this.time + AG.FIND.LINK_T, c.k, from || 0]);
  };
  P.chStep = function () {
    const H = this.ch;
    for (const k in H.c) { const t = H.c[k].nx.uhr; if (t != null && t <= this.time + 1e-6 && def(H.c[k]).w.includes('uhr')) this.chFire(H.c[k], 'uhr'); }
    if (!H.q.length) return;
    const now = H.q.filter(e => e[0] <= this.time + 1e-6); if (!now.length) return;
    H.q = H.q.filter(e => e[0] > this.time + 1e-6);
    now.forEach(e => this.chAct(H.c[e[1]], e[2]));
  };
  /* Es wirkt: für jeden Träger, dann ist der Nachbar dran */
  P.chAct = function (c, from) {
    const D = def(c), us = mates(this, c.k); if (!us.length || this.over) return;
    this.emit({ t: 'link', k: c.k, from, u: us[0] });
    us.forEach((u, i) => { const f = u.fd[c.k]; f.n = (f.n || 0) + 1; for (const w in D.a) if (u.alive) WAS[w](this, u, f, D.a[w] * c.m, c, i); this.fdTap(u, f); });
    c.nb.forEach(k => { const o = this.ch.c[k]; if (!o) return; const E = def(o);
      if (D.z && (!D.zs || (E.fam || []).includes(D.zs))) this.chFire(o, 'z', c.k); else if (E.w.includes('nachbar')) this.chFire(o, 'nachbar', c.k); });
  };

  /* Schaden durch ein Stück: kein Treffer im Sinn der Regel. Ein Stich (th) trifft mit der Urwurzel auch die Gegner daneben. */
  P.chHurt = function (u, f, e, v, o) {
    const d0 = u.sDmg || 0, O = Object.assign({ noCrit: true, guarded: true, back: true, kri: 1, star: f.k, q: f.k }, o); delete O.th;
    this.damage(u, e, Math.max(1, Math.round(v)), O); f.gd += (u.sDmg || 0) - d0;
    if (!o.th) return;
    let r = null; for (const k in u.fd) if (u.fd[k].root) r = u.fd[k]; if (!r) return;
    const d1 = u.sDmg || 0, es = foes(this, u).filter(x => x !== e && cheb(x, e) <= 1);
    es.forEach(x => this.damage(u, x, Math.max(1, Math.round(v * r.root)), Object.assign({}, O, { star: r.k, q: r.k }))); r.gd += (u.sDmg || 0) - d1; if (es.length) this.fdTap(u, r);
  };
  /* Was: Wirkung → (Kampf, Träger u, sein Ertrag f, Wert v, Stück c, der wievielte Träger i) */
  const WAS = {
    atk(S, u, f, v) { S.fdGrow(u, f, v, 0); },
    krit(S, u, f, v) { u.crit += v; plus(u, 'fdCr', f.k, v); },
    tempo(S, u, f, v) { (u.fdH = u.fdH || {})[f.k] = [S.time + AG.FIND.HORN_T, v]; },
    amp(S, u, f, v) { u.perks = Object.assign({}, u.perks, { amp: ((u.perks || {}).amp || 0) + v }); plus(u, 'fdAm', f.k, v); },
    def(S, u, f, v) { u.def += v; u.fdDef = (u.fdDef || 0) + v; plus(u, 'fdDf', f.k, v); },
    mana(S, u, f, v) { if (!u.maxMana) return; const x = Math.min(v, u.maxMana - u.mana); if (x > 0) { u.mana += x; f.gm += x; S.fdPool(u, f, x, 'mana'); } },
    heil(S, u, f, v) { const h0 = u.sHeal || 0; S.heal(u, u, u.maxHp * v, true, true, f.k); const g = (u.sHeal || 0) - h0; f.gh += g; if (g > 0) S.fdPool(u, f, g, 'heal'); },
    schild(S, u, f, v) { const s0 = u.shield; S.shieldUp(u, u, u.maxHp * v, f.k); f.gs += u.shield - s0; S.fdPool(u, f, u.shield - s0, 'shield'); },
    gift(S, u, f, v) { const e = aim(S, u); if (!e) return; S.poison(u, e, u.atk * v, f); S.chEv(u, 'gift', f.k); },
    nebel(S, u, f, v) { const es = foes(S, u); es.forEach(e => S.poison(u, e, u.atk * v, f)); if (es.length) S.chEv(u, 'gift', f.k); },
    /* einmal je Auslösen: der Gegner mit dem meisten Gift */
    knall(S, u, f, v, c, i) { if (i) return; const dps = e => (e.po || []).reduce((a, x) => a + x[3], 0), e = foes(S, u).sort((a, b) => dps(b) - dps(a))[0]; if (e && dps(e) > 0) S.chHurt(u, f, e, dps(e) * v, { raw: true }); },
    stich(S, u, f, v) { const e = near(S, u, 1)[0]; if (e) { S.emit({ t: 'fly', kind: 'thorn', u, to: e }); S.chHurt(u, f, e, u.maxHp * v, { raw: true, th: 1 }); } },
    stachel(S, u, f, v) { const e = near(S, u, 1)[0]; if (e) { S.emit({ t: 'fly', kind: 'thorn', u, to: e }); S.chHurt(u, f, e, u.def * v, { raw: true, th: 1 }); } },
    hieb(S, u, f, v) { const e = aim(S, u); if (e) { S.fx('slash', e, { h: 0.5, s: 1, dur: 0.35 }); S.chHurt(u, f, e, u.atk * v, { raw: true }); } },
    biene(S, u, f, v) { const e = near(S, u, 1)[0]; if (e) { S.emit({ t: 'fly', kind: 'bee', u, to: e }); S.chHurt(u, f, e, u.atk * v, { raw: true }); } },
    irr(S, u, f, v) { near(S, u, 3).forEach(e => { S.emit({ t: 'fly', kind: 'wisp', u, to: e }); S.chHurt(u, f, e, u.atk * v, { magic: true }); }); },
    /* Splitter: so viel vom eigenen Schild trifft den Gegner */
    prall(S, u, f, v) { const e = aim(S, u), k = u.fdK && f && holdOf(u); if (e && u.shield > 0) { S.fx('shard', e, { h: 0.5, s: 0.9, dur: 0.35 }); S.chHurt(u, f, e, Math.min(u.shield * (k || 1), u.maxHp * 0.5) * v, { raw: true }); } },
    /* Rüstung brechen: ein Anteil dessen, was der Gegner am Anfang hatte, bis zum Ende des Kampfes */
    bruch(S, u, f, v) { const e = aim(S, u); if (e) S.crack(u, f, e, v); },
    beben(S, u, f, v) { foes(S, u).forEach(e => S.crack(u, f, e, v)); },
    /* betäubt; danach ist der Gegner DUMPF_T Sekunden geschützt, dann trifft es einen anderen */
    dumpf(S, u, f, v, c, i) { if (i) return; const ok = e => !(e.dumpfT > S.time), t = aim(S, u), e = t && ok(t) ? t : near(S, u, 9).find(ok); if (!e) return;
      e.stun = Math.max(e.stun, v); e.wind = null; e.dumpfT = S.time + v + 3; if (e.bigT != null) e.bigSt = Math.max(e.bigSt || 0, e.stun); f.gt = (f.gt || 0) + v; S.fx('impact', e, { s: 0.9, dur: 0.35 }); },
    /* wächst einmal je Auslösen und bleibt für die Expedition (Expedition.packWin) */
    wolf(S, u, f, v, c, i) { S.fdGrow(u, f, v, 0); if (!i) c.gr = (c.gr || 0) + v * 100; }
  };

  /* ---------- Ereignisse ---------- */
  P.fdHit = function (u, t, crit) { for (const k in u.fd) if (u.fd[k].rost && t.alive) this.crack(u, u.fd[k], t, u.fd[k].rost); this.chEv(u, 'treffer'); if (crit) this.chEv(u, 'krit'); };
  P.fdTaken = function (u) { this.chEv(u, 'getroffen'); };
  P.fdHeal = function (u, real, over, by) { if (real > 0 || over > 0) this.chEv(u, 'heil', by); };
  P.fdShield = function (u, v, by) { if (v > 0) this.chEv(u, 'schild', by); };
  P.fdFell = function (u) { this.chEv(u, 'faellt'); };
  P.fdBegin = function (heroes) { this.chStart(heroes); if (this.ch) heroes.forEach(h => { if (h.bench) return; this.chEv(h, 'start'); if (h.shield > 0) this.chEv(h, 'schild'); }); };
  /* Nach jeder Fähigkeit; Vollmond: Sie wirkt gleich noch einmal, zählt für die Fundstücke aber nur einmal */
  P.fdCast = function (u) {
    this.chEv(u, 'faehig');
    for (const k in u.fd) if (u.fd[k].full && u.alive) { this.timers.push({ t: 0.45, again: +k, src: u, tgt: u }); break; }
  };
  P.fdAgain = function (u, k) {
    const f = u.fd && u.fd[k]; if (!f || u.bench) return;
    const d0 = u.sDmg || 0, h0 = u.sHeal || 0, s0 = u.sShield || 0, n0 = this.timers.length; u.again = +k; u.glow = 0.8;
    try { this.skill(u); } finally { u.again = 0; }
    this.timers.slice(n0).forEach(t => { t.fk = k; t.more = 1; });   // Geschosse: ihr Treffer kommt erst noch
    const sh = (u.sShield || 0) - s0; f.gd += (u.sDmg || 0) - d0; f.gs += sh; f.gh += (u.sHeal || 0) - h0 - sh; f.n = (f.n || 0) + 1; this.fdTap(u, f);
  };

  /* ---------- Ertrag dessen, was der Held selbst besser kann ---------- */
  /* Teil eines Treffers (eff), den er Krit, Fähigkeiten und Rüstung aus Stücken verdankt */
  P.fdCritGain = function (u, eff, mul) { const all = Math.max(0.01, u.crit); for (const k in u.fdCr) if (u.fd[k]) u.fd[k].gd += eff * (1 - 1 / mul) * Math.min(1, u.fdCr[k] / all); };
  P.fdAmpGain = function (u, key, v) { const all = 1 + ((u.perks || {}).amp || 0); for (const k in u.fdAm) if (u.fd[k]) u.fd[k][key] += v * u.fdAm[k] / all; };
  P.fdDefGain = function (u, v) { for (const k in u.fdDf) if (u.fd[k]) u.fd[k].gb += v * u.fdDf[k] / u.fdDef; };
  /* Tempo aus Stücken: was gerade läuft, zählt zusammen */
  AG.Sim.fdHaste = (sim, u) => { let v = 0; for (const k in u.fdH) if (u.fdH[k][0] > sim.time) v += u.fdH[k][1]; return Math.min(AG.FIND.HASTE_MAX, v); };
})();
