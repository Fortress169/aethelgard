/* Kampfsimulation: 8 Reihen × 4 Spalten (0–3 Gegner, 4–7 Helden), Echtzeit mit festen Schritten */
window.AG = window.AG || {};
(function () {
  const ROWS = 8, COLS = 4;
  const cheb = (a, b) => Math.max(Math.abs(a.r - b.r), Math.abs(a.c - b.c));
  const rnd = (a, b) => a + Math.random() * (b - a);
  let UID = 1;

  /* Synergien: ab wie vielen verschiedenen Helden aktiv */
  const TRAIT_NEED = { waldvolk: 2, tierblut: 2, waechter: 1, arkan: 1, alchemie: 1, klinge: 1 };
  const TRAIT_EFFECT = {
    waldvolk: 'Waldvolk-Helden regenerieren 1 % Leben pro Sekunde.',
    tierblut: 'Tierblut-Helden greifen 25 % schneller an.',
    waechter: 'Helden in den hinteren zwei Reihen erhalten +20 Rüstung.',
    arkan: 'Fähigkeiten verursachen 30 % mehr Schaden.',
    alchemie: 'Alle Heilungen und Schilde wirken 35 % stärker.',
    klinge: 'Klingen-Helden erhalten +20 % kritische Trefferchance.'
  };

  function traitCounts(heroIds) {
    const n = {};
    new Set(heroIds).forEach(id => AG.HEROES[id].traits.forEach(t => { n[t] = (n[t] || 0) + 1; }));
    return Object.keys(n).map(t => ({ id: t, n: n[t], need: TRAIT_NEED[t], on: n[t] >= TRAIT_NEED[t] }))
      .sort((a, b) => (b.on - a.on) || (b.n - a.n));
  }

  function makeUnit(o) {
    const cb = AG.COMBAT[o.kind] || {};
    const u = Object.assign({
      uid: UID++, side: 'foe', size: 1, stars: 1, traits: [],
      range: cb.range || 1, proj: cb.proj || null, hitFx: cb.hitFx || null, skill: cb.skill || null,
      maxMana: cb.skill ? (cb.mana || 100) : 0, mana: cb.startMana || 0, crit: cb.crit || 0, boss: !!cb.boss
    }, o);
    if (!o.size) u.size = cb.size || 1;
    Object.assign(u, {
      hp: u.stats.hp, maxHp: u.stats.hp, atk: u.stats.atk, def: u.stats.def, spd: u.stats.spd,
      px: u.c, py: u.r, alive: true, shield: 0, cd: rnd(0.2, 0.6), target: null, retarget: 0,
      anim: null, wind: null, flash: 0, knock: 0, kx: 0, ky: 0, stun: 0, koT: 0, glow: 0,
      face: u.side === 'hero' ? 1 : -1, phase: Math.random() * 6.28
    });
    return u;
  }

  function foeStats(kind, scale) {
    const b = AG.COMBAT[kind], k = 1 + (scale - 1) * 0.45;
    return { hp: b.hp * k * (b.boss ? 1.3 : 1.6), atk: b.atk * k * (b.boss ? 2.9 : 2.6), def: b.def * (1 + (scale - 1) * 0.25), spd: b.spd };
  }

  function Sim(units) {
    this.units = units; this.time = 0; this.proj = []; this.events = []; this.over = null;
    const heroes = units.filter(u => u.side === 'hero');
    this.traits = traitCounts(heroes.map(h => h.kind));
    const on = {}; this.traits.forEach(t => { if (t.on) on[t.id] = true; });
    this.on = on;
    heroes.forEach(h => {
      if (on.tierblut && h.traits.includes('tierblut')) h.spd *= 1.25;
      if (on.klinge && h.traits.includes('klinge')) h.crit += 0.2;
      if (on.waechter && h.r >= 6) h.def += 20;
    });
  }

  const P = Sim.prototype;
  P.emit = function (e) { this.events.push(e); };
  P.fx = function (name, at, o = {}) {
    this.emit(Object.assign({ t: 'fx', name, r: at.py != null ? at.py : at.r, c: at.px != null ? at.px : at.c,
      h: 0.45, s: 0.9, dur: 0.5 }, o));
  };
  P.enemiesOf = function (u) { return this.units.filter(x => x.alive && x.side !== u.side); };
  P.alliesOf = function (u) { return this.units.filter(x => x.alive && x.side === u.side); };
  P.anim = function (u, pose, dur) { u.anim = { pose, t: 0, dur }; };

  P.pickTarget = function (u) {
    let best = null, bd = 1e9;
    for (const e of this.enemiesOf(u)) {
      const d = cheb(u, e) + Math.hypot(e.r - u.r, e.c - u.c) * 0.01 + (e === u.target ? -0.3 : 0);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  };

  /* Breitensuche zum nächsten freien Feld, von dem aus das Ziel in Reichweite ist */
  P.nextStep = function (u, t) {
    const occ = new Set(this.units.filter(x => x.alive && x !== u).map(x => x.r * COLS + x.c));
    const start = u.r * COLS + u.c, prev = new Map([[start, -1]]), q = [start];
    while (q.length) {
      const cur = q.shift(), r = (cur / COLS) | 0, c = cur % COLS;
      if (cur !== start && Math.max(Math.abs(r - t.r), Math.abs(c - t.c)) <= u.range) {
        let s = cur; while (prev.get(s) !== start) s = prev.get(s);
        return { r: (s / COLS) | 0, c: s % COLS };
      }
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc, k = nr * COLS + nc;
        if ((dr || dc) && nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !occ.has(k) && !prev.has(k)) {
          prev.set(k, cur); q.push(k);
        }
      }
    }
    return null;
  };

  P.damage = function (src, tgt, base, o = {}) {
    if (!tgt.alive) return 0;
    const crit = !o.noCrit && Math.random() < src.crit;
    let d = base * 100 / (100 + tgt.def * 3 * (o.magic ? 0.5 : 1)) * rnd(0.92, 1.08) * (crit ? 1.6 : 1);
    d = Math.max(1, Math.round(d));
    let ab = 0;
    if (tgt.shield > 0) { ab = Math.min(tgt.shield, d); tgt.shield -= ab; }
    tgt.hp -= d - ab;
    tgt.flash = 0.16;
    const dx = tgt.px - src.px, dy = tgt.py - src.py, l = Math.hypot(dx, dy) || 1;
    tgt.knock = 0.18; tgt.kx = dx / l; tgt.ky = dy / l;
    if (tgt.maxMana) tgt.mana = Math.min(tgt.maxMana, tgt.mana + 6);
    if (!tgt.anim || tgt.anim.pose === 'run' || tgt.anim.pose === 'hit') this.anim(tgt, 'hit', 0.24);
    this.emit({ t: 'dmg', u: tgt, v: d, crit, shield: ab, src });
    if (tgt.hp <= 0) this.kill(tgt);
    return d;
  };

  P.heal = function (src, tgt, amt) {
    if (!tgt.alive) return;
    amt = Math.round(amt * (this.on.alchemie && src.side === 'hero' ? 1.35 : 1));
    const real = Math.min(amt, tgt.maxHp - tgt.hp);
    tgt.hp += real;
    if (real >= 1) this.emit({ t: 'heal', u: tgt, v: Math.round(real) });
  };

  P.kill = function (u) {
    u.alive = false; u.hp = 0; u.shield = 0; u.wind = null; u.stun = 0;
    this.anim(u, 'ko', 99); u.koT = 0;
    this.emit({ t: 'ko', u });
  };

  P.attack = function (u) {
    const t = u.target, rate = Math.min(1.7, Math.max(0.8, u.spd));
    this.anim(u, 'attack', 0.42 / rate);
    u.wind = { t: 0.17 / rate, fn: () => {
      if (u.proj) this.shoot(u, t, u.proj, () => this.damage(u, t, u.atk));
      else if (t.alive) {
        this.damage(u, t, u.atk);
        this.fx(u.hitFx || 'impact', t, { s: u.hitFx === 'slash' ? 1.1 : 0.7, dur: 0.32, rot: u.hitFx === 'slash' ? (u.face > 0 ? 0 : Math.PI) : Math.random() * 6 });
      }
      if (u.maxMana) u.mana = Math.min(u.maxMana, u.mana + 10);
    } };
    u.cd = 1 / u.spd;
  };

  P.shoot = function (u, t, kind, onHit, from) {
    const p = { kind, src: u, tgt: t, x: from ? from.c : u.px, y: from ? from.r : u.py, h0: from ? from.h : 0.5,
      tx: t.px, ty: t.py, onHit, speed: kind === 'bolt' ? 9 : kind === 'flask' ? 6 : 7.5, trail: [] };
    p.len = Math.hypot(p.tx - p.x, p.ty - p.y) || 0.01; p.go = 0;
    this.proj.push(p);
  };

  P.cast = function (u) {
    u.mana = 0; u.cd = 0.5 / u.spd + 0.3;
    this.anim(u, 'skill', 0.8); u.glow = 0.8;
    const amp = this.on.arkan && u.side === 'hero' ? 1.3 : 1;
    const near = (c, r) => this.enemiesOf(u).filter(e => cheb(e, c) <= r);
    const S = {
      barkwall: () => {
        const k = this.on.alchemie ? 1.35 : 1;
        u.shield += u.maxHp * 0.25 * k;
        this.fx('rune', u, { h: 0.02, s: 1.5, dur: 0.9, flat: true });
        this.fx('leaves', u, { h: 0.5, s: 1.2, dur: 0.7 });
        this.alliesOf(u).filter(a => a !== u && cheb(a, u) <= 1).forEach(a => {
          a.shield += a.maxHp * 0.15 * k; this.fx('leaves', a, { h: 0.5, s: 0.8, dur: 0.6 });
        });
        this.emit({ t: 'shout', u, text: 'Borkenwall' });
      },
      starfall: () => {
        const t = u.target && u.target.alive ? u.target : this.pickTarget(u);
        if (!t) return;
        const ts = [t, ...near(t, 1).filter(e => e !== t)];
        ts.forEach((e, i) => setTimeoutSim(this, i * 0.09, () => {
          if (!e.alive) return;
          this.shoot(u, e, 'star', () => {
            this.damage(u, e, u.atk * 2 * amp, { magic: true });
            this.fx('levelup', e, { s: 1.1, dur: 0.45 });
          }, { r: e.py - 2.6, c: e.px + 0.7, h: 1.2 });
        }));
        this.emit({ t: 'shout', u, text: 'Sternenregen' });
      },
      spores: () => {
        const al = this.alliesOf(u).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp).slice(0, 2);
        al.forEach(a => {
          this.heal(u, a, a.maxHp * 0.15 + u.atk * 1.2 * amp);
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
      }
    };
    u.wind = { t: 0.32, fn: S[u.skill] };
  };

  function setTimeoutSim(sim, t, fn) { (sim.timers || (sim.timers = [])).push({ t, fn }); }

  P.step = function (dt) {
    if (this.over) return;
    this.time += dt;
    if (this.timers) this.timers = this.timers.filter(x => (x.t -= dt) > 0 || (x.fn(), false));
    for (const u of this.units) {
      u.flash = Math.max(0, u.flash - dt); u.knock = Math.max(0, u.knock - dt); u.glow = Math.max(0, u.glow - dt);
      if (u.anim) { u.anim.t += dt; if (u.anim.t >= u.anim.dur) u.anim = null; }
      if (!u.alive) { u.koT += dt; continue; }
      if (this.on.waldvolk && u.side === 'hero' && u.traits.includes('waldvolk') && u.hp < u.maxHp) {
        u.regenAcc = (u.regenAcc || 0) + u.maxHp * 0.01 * dt;
        if (u.regenAcc >= 12) { this.heal(u, u, u.regenAcc); u.regenAcc = 0; }
      }
      u.cd = Math.max(0, u.cd - dt);
      if (u.stun > 0) { u.stun -= dt; continue; }
      // laufen
      const dx = u.c - u.px, dy = u.r - u.py, dist = Math.hypot(dx, dy);
      u.moving = dist > 0.001;
      if (u.moving) {
        const s = Math.min(dist, 2.6 * dt);
        u.px += dx / dist * s; u.py += dy / dist * s;
        if (Math.abs(dx) > 0.05) u.face = Math.sign(dx);
        continue;
      }
      if (u.wind) { u.wind.t -= dt; if (u.wind.t <= 0) { const f = u.wind.fn; u.wind = null; f && f(); } continue; }
      if (u.anim && (u.anim.pose === 'attack' || u.anim.pose === 'skill')) continue;
      u.retarget -= dt;
      if (!u.target || !u.target.alive || u.retarget <= 0) { u.target = this.pickTarget(u); u.retarget = 0.9; }
      const t = u.target;
      if (!t) continue;
      if (Math.abs(t.px - u.px) > 0.08) u.face = Math.sign(t.px - u.px);
      if (cheb(u, t) <= u.range) {
        if (u.cd <= 0) (u.maxMana && u.mana >= u.maxMana) ? this.cast(u) : this.attack(u);
      } else {
        const s = this.nextStep(u, t);
        if (s) { u.r = s.r; u.c = s.c; }
        else u.retarget = 0;
      }
    }
    // Geschosse
    this.proj = this.proj.filter(p => {
      if (p.tgt.alive) { p.tx = p.tgt.px; p.ty = p.tgt.py; }
      const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), s = p.speed * dt;
      p.trail.push([p.x, p.y, p.go / p.len]); if (p.trail.length > 7) p.trail.shift();
      if (d <= s) { if (p.tgt.alive) p.onHit(); return false; }
      p.x += dx / d * s; p.y += dy / d * s; p.go += s; p.ang = Math.atan2(dy, dx);
      return true;
    });
    if (!this.units.some(u => u.alive && u.side === 'foe')) this.over = 'win';
    else if (!this.units.some(u => u.alive && u.side === 'hero')) this.over = 'lose';
    else if (this.time > 90) this.over = 'lose';
  };

  AG.Sim = { ROWS, COLS, TRAIT_NEED, TRAIT_EFFECT, traitCounts, makeUnit, foeStats, Sim, cheb };
})();
