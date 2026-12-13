/* Kampfbildschirm: Arena, Aufstellung per Ziehen, Echtzeitkampf, Ergebnis */
(function () {
  const { ROWS, COLS, HERO_ROW } = AG.Sim;
  const IMG_W = 1125, IMG_H = 2000;
  const ROW_Y0 = 0.285, ROW_Y1 = 0.775, ROW_W0 = 0.78, ROW_W1 = 0.78;
  const BENCH_K = 0.66;   // Bank-Helden sind kleiner
  const DT = 1 / 60;

  /* ---------- Bilder ---------- */
  const imgs = {};
  function img(src) {
    if (!imgs[src]) { const i = new Image(); i.src = src; imgs[src] = i; }
    return imgs[src];
  }
  const whiteCache = new Map();
  function white(im) {
    let c = whiteCache.get(im);
    if (!c && im.complete && im.naturalWidth) {
      c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
      whiteCache.set(im, c);
    }
    return c;
  }
  const tintCache = new Map();
  function tint(im, col) {
    const key = im.src + col; let c = tintCache.get(key);
    if (!c && im.complete && im.naturalWidth) {
      c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
      const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
      tintCache.set(key, c);
    }
    return c;
  }
  /* Bühnen-Look: Figuren bekommen einen weichen Lichtsaum (Helden warm, Feinde kühl) */
  const LOOK_OLD = /[?&]look=old/.test(location.search);
  const haloCache = new Map();
  function halo(im, col) {
    const key = im.src + col; let c = haloCache.get(key);
    if (!c && im.complete && im.naturalWidth) {
      const pad = 28, W = im.naturalWidth, H = im.naturalHeight;
      c = document.createElement('canvas'); c.width = W + pad * 2; c.height = H + pad * 2;
      const x = c.getContext('2d');
      x.shadowColor = `rgba(${col},1)`; x.shadowBlur = 9; x.shadowOffsetX = 10000;
      x.drawImage(im, pad - 10000, pad); x.drawImage(im, pad - 10000, pad);
      c.pad = pad; haloCache.set(key, c);
    }
    return c;
  }
  const FALLBACK = { run: 'idle', skill: 'attack', hit: 'idle', ko: 'hit', attack: 'idle' };
  /* Helden ohne eigene Bilder leihen sich vorerst die eines anderen (wird eingefärbt) */
  const sk = kind => AG.SPRITES.units[kind] ? kind : (AG.HEROES[kind] && AG.HEROES[kind].ph) || kind;
  function poseOf(kind, pose) {
    kind = sk(kind);
    const m = AG.SPRITES.units[kind];
    while (pose && !m.poses[pose]) pose = FALLBACK[pose];
    return { pose: pose || 'idle', meta: m.poses[pose || 'idle'], im: img(`assets/units/${kind}_${pose || 'idle'}.webp`) };
  }
  function preload(kinds) {
    kinds.map(sk).forEach(k => Object.keys(AG.SPRITES.units[k].poses).forEach(p => img(`assets/units/${k}_${p}.webp`)));
    Object.keys(AG.SPRITES.fx).forEach(f => img(`assets/fx/${f}.webp`));
  }

  const TRAIL = { ember: '255,140,50', frost: '150,220,255', bolt: '190,150,255', star: '255,220,140', flask: '140,255,170',
    leaf: '150,235,110', moon: '170,185,255', gold: '255,215,110' };
  const GLOW = { ember: ['255,236,170', '255,130,40'], frost: ['235,250,255', '120,200,255'], leaf: ['235,255,210', '110,220,90'],
    moon: ['245,245,255', '150,165,255'], gold: ['255,250,225', '255,195,70'] };
  const ease = t => 1 - Math.pow(1 - t, 3);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  AG.Battle = {
    /* Kampf-Station der Expedition öffnen */
    openNode(node) {
      this.run = AG.Save.state.run; this.node = node; this.fight = node.fight;
      this.build();
      this.setupFight();
    },

    /* Nach dem Neuladen genau dort weitermachen, wo man war */
    resume() {
      const S = AG.Save.state, run = S.run;
      if (!run) return false;
      if (run.v !== 2) { delete S.run; AG.Save.write(); return false; }   // alter Spielstand ohne Pfadkarte
      if (run.node === undefined || run.node === null) return false;
      this.run = run; this.node = AG.Expedition.node(run.node); this.fight = this.node.fight;
      this.build();
      if (run.phase === 'prep' || !run.snap) this.setupFight(true);
      else this.restoreFight();
      return true;
    },

    active() { return !!(this.el && this.el.isConnected); },

    persist() {
      if (!this.active() || !this.run) return;
      if (this.sim && this.run.phase !== 'prep') this.run.snap = this.sim.snapshot();
      AG.Save.write();
    },

    setHeader() {
      const run = this.run, fight = this.fight, region = AG.REGIONS.find(r => r.id === run.region);
      const tag = fight.boss ? 'Boss' : fight.elite ? 'Elite' : `Abschnitt ${this.node.sec + 1}/${AG.Expedition.SECTIONS}`;
      this.q('region').textContent = `${region.name} · ${tag}`;
      this.q('name').textContent = fight.name;
      this.q('dots').innerHTML = Array.from({ length: run.maxHearts }, (_, i) => AG.icon('i-heart', i < run.hearts ? 'on' : 'off')).join('');
      this.q('dots').classList.add('bt-hearts');
      const boss = this.foes.find(f => f.boss);
      this.q('boss').hidden = !boss;
      if (boss) { this.q('bossname').textContent = AG.ENEMIES[boss.kind].name; this.bossU = boss; } else this.bossU = null;
    },

    restoreFight() {
      const run = this.run;
      this.fx = []; this.nums = []; this.shouts = []; this.endT = 0; this.acc = 0;
      this.sim = AG.Sim.restore(run.snap);
      this.heroes = this.sim.units.filter(u => u.side === 'hero');
      this.foes = this.sim.units.filter(u => u.side === 'foe');
      preload([...this.heroes, ...this.foes].map(u => u.kind));
      this.setHeader();
      this.q('result').hidden = true;
      if (run.phase === 'result') { this.phase = 'done'; this.q('bottom').innerHTML = ''; this.showResult(run.res); return; }
      this.phase = this.sim.over ? 'end' : 'fight';
      this.resultShown = false;
      this.renderPrep();
    },

    build() {
      const root = document.createElement('div');
      root.className = 'battle';
      root.innerHTML = `
        <canvas class="bt-canvas"></canvas>
        <div class="bt-vignette"></div>
        <div class="bt-top">
          <div class="bt-stage">
            <span class="kicker" data-b="region"></span>
            <b data-b="name"></b>
            <div class="bt-row"><div class="bt-dots" data-b="dots"></div>
            <div class="bt-boss" data-b="boss" hidden><span data-b="bossname"></span><div class="bt-bossbar"><i data-b="bosshp"></i><em data-b="bosssh"></em></div></div></div>
          </div>
          <div class="bt-btns">
            <button class="icon-btn bt-speed" data-b="speed" aria-label="Tempo">1×</button>
            <button class="icon-btn" data-b="pause" aria-label="Pause">${AG.icon('i-pause')}</button>
          </div>
        </div>
        <div class="bt-banner" data-b="banner"></div>
        <div class="bt-bottom" data-b="bottom"></div>
        <div class="bt-result" data-b="result" hidden></div>`;
      document.getElementById('stage').appendChild(root);
      this.el = root;
      this.q = k => root.querySelector(`[data-b=${k}]`);
      this.cv = root.querySelector('.bt-canvas');
      this.ctx = this.cv.getContext('2d');
      this.bg = img('assets/backgrounds/arena_fluesterwald.webp');
      AG.FX.motes(root, { count: 22, colors: ['200,255,170', '255,220,140', '170,230,255'] });
      this.fit = () => {
        const r = root.getBoundingClientRect();
        this.dpr = Math.min(2, window.devicePixelRatio || 1);
        this.W = r.width; this.H = r.height;
        this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr);
        this.k = Math.max(this.W / IMG_W, this.H / IMG_H);
        this.ox = (this.W - IMG_W * this.k) / 2; this.oy = (this.H - IMG_H * this.k) / 2;
        this.bgc = null;
        // unten: Knöpfe + Merkmale, darüber die Bank, darüber das Feld
        const bot = this.q('bottom'), tw = ROW_W1 / COLS * IMG_W * this.k;
        let y1 = this.oy + ROW_Y1 * IMG_H * this.k;
        if (bot && bot.offsetHeight > 40) {
          const act = bot.querySelector('.bt-actions');
          const bh = act ? bot.offsetHeight : bot.offsetHeight + (this.actH || 64);
          if (act) this.actH = bot.offsetHeight - bot.querySelector('.bt-traits').offsetHeight;
          this.benchY = r.height - bh - 16;
          y1 = Math.min(y1, this.benchY - tw * BENCH_K * 1.04 - tw * 0.28);
        } else this.benchY = r.height - 140;
        this.boardY1 = y1;
      };
      this.fit();
      this.ro = new ResizeObserver(this.fit); this.ro.observe(root);
      this.userPaused = false;
      this.q('pause').onclick = () => {
        this.userPaused = !this.userPaused;
        this.q('pause').classList.toggle('on', this.userPaused);
        this.el.classList.toggle('halted', this.userPaused);
        this.persist();
      };
      const S = AG.Save.state;
      this.speed = S.settings.speed === 2 ? 2 : 1;
      const sp = this.q('speed');
      const showSp = () => { sp.textContent = this.speed + '×'; sp.classList.toggle('on', this.speed === 2); };
      showSp();
      sp.onclick = () => { this.speed = this.speed === 1 ? 2 : 1; S.settings.speed = this.speed; AG.Save.write(); showSp(); };
      this.bindDrag();
      this.last = 0; this.acc = 0; this.clock = 0; this.shake = 0;
      const loop = t => {
        if (!root.isConnected) return this.destroy();
        const dt = Math.min(0.05, (t - (this.last || t)) / 1000); this.last = t;
        if (!this.userPaused && !document.hidden) this.update(dt);
        this.draw();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    },

    destroy() {
      cancelAnimationFrame(this.raf);
      this.ro && this.ro.disconnect();
      if (this.el && this.el.isConnected) this.el.remove();
      this.el = null;
    },

    /* ---------- Geometrie (Bildkoordinaten → Bildschirm) ---------- */
    rowInfo(r) {
      const f = r / (ROWS - 1);
      return { y: ROW_Y0 + (ROW_Y1 - ROW_Y0) * f, w: ROW_W0 + (ROW_W1 - ROW_W0) * f, s: 1 };
    },
    tile(r, c) {
      const ri = this.rowInfo(r), tw = ri.w / COLS;
      const y0 = this.oy + ROW_Y0 * IMG_H * this.k, y1 = this.boardY1 || this.oy + ROW_Y1 * IMG_H * this.k;
      return { x: this.ox + (0.5 + (c - 1.5) * tw) * IMG_W * this.k, y: y0 + (y1 - y0) * (r / (ROWS - 1)),
        tw: tw * IMG_W * this.k, s: ri.s };
    },
    benchSlot(i, n) {
      const tw = ROW_W1 / COLS * IMG_W * this.k * BENCH_K, gap = tw * 1.12;
      return { x: this.W / 2 + (i - (n - 1) / 2) * gap, y: this.benchY, tw, s: 0.78 };
    },

    /* ---------- Kampf vorbereiten ---------- */
    teamSize() { return AG.Expedition.teamSize(); },

    setupFight(quiet) {
      const S = AG.Save.state, run = this.run, fight = this.fight;
      this.phase = 'prep'; run.phase = 'prep'; delete run.snap; delete run.res;
      this.fx = []; this.nums = []; this.shouts = []; this.sim = null; this.endT = 0; this.resultShown = false;
      this.q('result').hidden = true;

      const army = AG.Expedition.run().army;
      const ids = [...new Set(army.map(a => a.id))];
      const max = this.teamSize(), used = new Set();
      let onBoard = 0;
      this.heroes = army.map(a => {
        const st = AG.Expedition.applyStats(AG.heroStats(a.id, a.st));
        const u = AG.Sim.makeUnit({ kind: a.id, side: 'hero', r: ROWS - 1, c: 0, stats: st,
          traits: AG.HEROES[a.id].traits, stars: a.st, au: a.u });
        if (u.maxMana) u.mana = Math.min(u.maxMana - 1, u.mana + AG.Expedition.startMana());
        const f = a.at;
        if (f && f[0] >= HERO_ROW && f[0] < ROWS && onBoard < max && !used.has(f[0] * COLS + f[1])) {
          u.r = f[0]; u.c = f[1]; used.add(u.r * COLS + u.c); onBoard++;
        } else u.bench = true;
        u.px = u.c; u.py = u.r;
        return u;
      });
      // neue Helden: Nahkämpfer nach vorne, Fernkämpfer nach hinten
      this.heroes.filter(h => h.bench).sort((a, b) => a.range - b.range).forEach(h => {
        if (onBoard >= max) return;
        const rows = h.range > 1 ? [5, 4, 3] : [3, 4, 5], cols = [1, 2, 0, 3];
        for (const r of rows) for (const c of cols)
          if (h.bench && !used.has(r * COLS + c)) { h.r = r; h.c = c; h.px = c; h.py = r; h.bench = false; used.add(r * COLS + c); onBoard++; }
      });
      this.foes = fight.foes.map(([k, r, c, el]) => {
        const st = AG.Sim.foeStats(k, fight.scale || 1), mul = fight.mul || 1;
        st.hp *= mul; st.atk *= mul;
        if (!el) return AG.Sim.makeUnit({ kind: k, side: 'foe', r, c, stats: st });
        st.hp *= 1.9; st.atk *= 1.35; st.def *= 1.25;
        return AG.Sim.makeUnit({ kind: k, side: 'foe', r, c, stats: st, elite: true, size: (AG.COMBAT[k].size || 1) * 1.22 });
      });
      preload([...ids, ...this.foes.map(f => f.kind)]);
      this.setHeader();
      this.saveFormation();
      this.renderPrep();
      if (!quiet) this.banner(fight.boss ? 'Bosskampf' : fight.elite ? 'Elitekampf' : 'Kampf', run.done.length === 0 ? 'Ziehe deine Helden auf ihre Felder' : fight.name);
    },

    boardHeroes() { return this.heroes.filter(h => !h.bench); },

    saveFormation() {
      const army = AG.Expedition.run().army;
      this.heroes.forEach(h => { const a = army.find(x => x.u === h.au); if (a) a.at = h.bench ? null : [h.r, h.c]; });
      AG.Save.write();
    },

    renderPrep() {
      const n = this.boardHeroes().length, max = this.teamSize();
      const traits = AG.Sim.traitCounts(this.boardHeroes().map(h => h.kind)).slice(0, 6);
      this.q('bottom').innerHTML = `
        <div class="bt-traits">${traits.map(t => {
          const T = AG.TRAITS[t.id];
          return `<button class="bt-trait ${t.on ? 'on' : ''}" style="--c:${T.color}" data-t="${t.id}">
            <b>${t.n}/${t.need}</b>${T.name}</button>`; }).join('')}</div>
        ${this.phase === 'prep' ? `
        <div class="bt-actions">
          <button class="btn ghost bt-retreat" data-b="retreat">${AG.icon('i-map')}</button>
          <button class="btn ghost bt-shop" data-b="shop">${AG.icon('i-heroes')}<span class="bt-shop-tx"> Anheuern</span> <small>${AG.icon('i-star')}${AG.Expedition.run().coins}</small></button>
          <button class="btn primary big bt-go" data-b="go">${AG.icon('i-swords')} Kämpfen <small>${n}/${max}</small></button>
        </div>` : ''}`;
      this.q('bottom').querySelectorAll('.bt-trait').forEach(b => b.onclick = () => {
        const T = AG.TRAITS[b.dataset.t];
        AG.UI.toast(`<b>${T.name}</b> (ab ${AG.Sim.TRAIT_NEED[b.dataset.t]}): ${AG.Sim.TRAIT_EFFECT[b.dataset.t]}`);
      });
      this.fit();
      if (this.phase !== 'prep') return;
      this.q('go').onclick = () => this.start();
      this.q('retreat').onclick = () => this.back();
      this.q('shop').onclick = () => AG.Screens.expedition.recruit(() => { if (this.phase === 'prep') this.setupFight(true); });
    },

    start() {
      if (!this.boardHeroes().length) return AG.UI.toast('Stelle mindestens einen Helden auf.');
      this.phase = 'fight';
      this.heroes.filter(h => h.bench).forEach(h => { h.hidden = true; });
      this.sim = new AG.Sim.Sim([...this.boardHeroes(), ...this.foes]);
      this.run.phase = 'fight'; this.persist(); this.saveT = 0;
      this.renderPrep();
      this.banner('Kampf!', '', true);
    },

    banner(big, small, quick) {
      const b = this.q('banner');
      b.innerHTML = `<div class="bt-banner-in"><b>${big}</b>${small ? `<span>${small}</span>` : ''}</div>`;
      b.classList.remove('show', 'quick'); void b.offsetWidth;
      b.classList.add('show'); if (quick) b.classList.add('quick');
    },

    /* ---------- Ziehen & Ablegen ---------- */
    bindDrag() {
      const cv = this.cv;
      const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      cv.addEventListener('pointerdown', e => {
        if (this.phase !== 'prep' || this.userPaused) return;
        const p = pos(e);
        const hit = this.heroes.slice().reverse().find(h => {
          const b = h._box; return b && p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1;
        });
        if (!hit) return;
        cv.setPointerCapture(e.pointerId);
        this.drag = { u: hit, x: p.x, y: p.y, dx: hit._foot.x - p.x, dy: hit._foot.y - p.y, moved: false, sx: p.x, sy: p.y };
      });
      cv.addEventListener('pointermove', e => {
        if (!this.drag) return;
        const p = pos(e);
        this.drag.x = p.x; this.drag.y = p.y;
        if (Math.hypot(p.x - this.drag.sx, p.y - this.drag.sy) > 6) this.drag.moved = true;
        this.drag.drop = this.dropAt(p.x + this.drag.dx, p.y + this.drag.dy);
      });
      const end = e => {
        const d = this.drag; this.drag = null;
        if (!d) return;
        if (!d.moved) return this.info(d.u);
        if (d.drop) this.place(d.u, d.drop);
      };
      cv.addEventListener('pointerup', end);
      cv.addEventListener('pointercancel', () => { this.drag = null; });
    },

    dropAt(x, y) {
      let best = null, bd = 1e9;
      for (let r = HERO_ROW; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const t = this.tile(r, c), d = Math.hypot(t.x - x, (t.y - y) * 1.3);
        if (d < bd && d < t.tw * 0.85) { bd = d; best = { r, c }; }
      }
      const bn = this.benchList(true);
      bn.forEach((h, i) => {
        const s = this.benchSlot(i, bn.length), d = Math.hypot(s.x - x, s.y - y);
        if (d < bd && d < s.tw * 0.8) { bd = d; best = { bench: true }; }
      });
      return best;
    },

    benchList(dragging) {
      const b = this.heroes.filter(h => h.bench);
      if (dragging && this.drag && !this.drag.u.bench) b.push(null);
      return b;
    },

    place(u, drop) {
      if (drop.bench) {
        if (!u.bench && this.boardHeroes().length <= 1) return AG.UI.toast('Mindestens ein Held muss kämpfen.');
        u.bench = true;
      } else {
        const other = this.heroes.find(h => !h.bench && h !== u && h.r === drop.r && h.c === drop.c);
        if (other) {
          if (u.bench) { other.bench = true; }
          else { other.r = u.r; other.c = u.c; other.px = other.c; other.py = other.r; }
        } else if (u.bench && this.boardHeroes().length >= this.teamSize()) {
          return AG.UI.toast(`Höchstens ${this.teamSize()} Helden – baue die Gildenhalle aus für mehr.`);
        }
        u.bench = false; u.r = drop.r; u.c = drop.c; u.px = u.c; u.py = u.r;
        this.fx.push({ name: 'impact', r: u.r, c: u.c, h: 0.05, s: 0.5, dur: 0.28, t: 0 });
      }
      this.saveFormation();
      this.renderPrep();
    },

    info(u) {
      const H = AG.HEROES[u.kind], sk2 = AG.SKILLS[AG.COMBAT[u.kind].skill];
      AG.UI.toast(`<b>${H.name} ${'★'.repeat(u.stars)}</b> · ${sk2.name}: ${sk2.desc}`);
    },

    /* ---------- Ablauf ---------- */
    update(dt) {
      dt *= this.phase === 'fight' ? this.speed : 1;
      this.clock += dt;
      this.shake = Math.max(0, this.shake - dt * 14);
      if (this.sim) {
        let rem = dt;
        while (rem > 1e-6) { const s = Math.min(rem, DT * 2); this.sim.step(s); rem -= s; }
        for (const e of this.sim.events) this.onEvent(e);
        this.sim.events.length = 0;
        if (this.sim.over && this.phase === 'fight') { this.phase = 'end'; this.endT = 0; }
        if (this.phase === 'fight' && (this.saveT = (this.saveT || 0) + dt) > 2) { this.saveT = 0; this.persist(); }
      } else {
        // Vorbereitung: nur Atmen
        [...this.heroes, ...this.foes].forEach(u => { if (u.anim) { u.anim.t += dt; if (u.anim.t > u.anim.dur) u.anim = null; } });
      }
      if (this.phase === 'end') {
        this.endT += dt;
        if (this.endT > 1.4 && !this.resultShown) { this.resultShown = true; this.finish(this.sim.over); }
      }
      this.fx = this.fx.filter(f => (f.t += dt) < f.dur);
      this.nums = this.nums.filter(n => (n.t += dt) < 1.0);
      this.shouts = this.shouts.filter(n => (n.t += dt) < 1.3);
      if (this.bossU) {
        const b = this.bossU;
        this.q('bosshp').style.width = (b.hp / b.maxHp * 100) + '%';
        this.q('bosssh').style.width = Math.min(100, b.shield / b.maxHp * 100) + '%';
      }
    },

    onEvent(e) {
      if (e.t === 'fx') this.fx.push(Object.assign({ t: 0 }, e));
      else if (e.t === 'dmg') {
        const u = e.u;
        this.nums.push({ u, r: u.py, c: u.px, v: e.v, crit: e.crit, t: 0, kind: u.side === 'hero' ? 'hurt' : 'dmg',
          jx: (Math.random() - 0.5) * 0.5, stack: this.stackFor(u) });
        if (e.src && e.src.boss) this.shake = Math.max(this.shake, 3);
      } else if (e.t === 'heal') this.nums.push({ u: e.u, r: e.u.py, c: e.u.px, v: e.v, t: 0, kind: 'heal', jx: 0.25, stack: this.stackFor(e.u) });
      else if (e.t === 'shake') this.shake = Math.max(this.shake, Math.min(4, e.v * 0.6));
      else if (e.t === 'shout') this.shouts.push({ u: e.u, text: e.text, t: 0 });
      else if (e.t === 'ko') this.fx.push({ name: 'impact', r: e.u.py, c: e.u.px, h: 0.1, s: 0.8, dur: 0.4, t: 0 });
    },

    stackFor(u) { return this.nums.filter(n => n.u === u && n.t < 0.35).length % 3; },

    finish(res) {
      const E = AG.Expedition, run = this.run, f = this.fight;
      this.resultShown = true;
      if (res === 'win') {
        run.rw = E.reward(f);
        E.complete(this.node.id);
        if (f.boss) E.finishRegion();
        this.fx.push({ name: 'levelup', r: 4, c: 1.5, h: 0.4, s: 3.2, dur: 1.4, t: 0 });
      } else {
        E.loseHeart(); this.setHeader();
        if (!f.boss) E.complete(this.node.id, true);   // Boss bleibt stehen: mit Herzen übrig darf man es nochmal versuchen
      }
      E.afterFight();
      run.phase = 'result'; run.res = res;
      this.persist();
      AG.UI.refreshTop();
      this.showResult(res);
    },

    showResult(res) {
      const run = this.run, f = this.fight, rw = run.rw || {};
      const box = this.q('result');
      this.resultShown = true;
      this.q('bottom').innerHTML = '';
      const hearts = Array.from({ length: run.maxHearts }, (_, i) => AG.icon('i-heart', i < run.hearts ? 'on' : 'off')).join('');
      if (res === 'win') {
        const I = rw.item && AG.ITEMS[rw.item];
        box.innerHTML = `
          <div class="bt-res panel win">
            <div class="kicker">${f.boss ? 'Gebiet befreit' : f.name}</div>
            <h2 class="bt-res-title">Sieg!</h2>
            <div class="bt-loot">
              ${rw.gold ? `<span>${AG.icon('i-coin')}<b>+${rw.gold}</b></span>` : ''}${rw.coins ? `<span>${AG.icon('i-star')}<b>+${rw.coins}</b></span>` : ''}${rw.amber ? `<span>${AG.icon('i-amber')}<b>+${rw.amber}</b></span>` : ''}
            </div>
            ${I ? `<div class="bt-item"><span class="slot mini r-${I.rarity}">${AG.icon(I.icon, 'item')}</span><span><small>${AG.RARITY[I.rarity].name}</small><b>${I.name}</b></span></div>` : ''}
            <div class="bt-mvp">${this.heroes.filter(h => !h.bench).map(h => `
              <div class="medal-sm ${h.alive ? '' : 'down'}" style="--c:${AG.HEROES[h.kind].color}"><span class="rune">${AG.face(h.kind)}</span><i>${AG.HEROES[h.kind].name}</i></div>`).join('')}</div>
            <button class="btn primary big" data-r="next">Weiter</button>
          </div>`;
      } else {
        box.innerHTML = `
          <div class="bt-res panel lose">
            <div class="kicker">${f.name}</div>
            <h2 class="bt-res-title">Niederlage</h2>
            <div class="bt-res-hearts">${hearts}</div>
            <p class="muted center">${run.hearts ? `Du verlierst ein Herz – noch ${run.hearts} übrig.<br>${f.boss ? 'Stärke dich und fordere den Boss erneut heraus.' : 'Die Expedition geht weiter.'}` : 'Keine Herzen mehr – deine Gruppe kehrt heim.<br>Die Beute behältst du.'}</p>
            <button class="btn primary big" data-r="next">${run.hearts ? 'Weiter' : 'Zur Auswertung'}</button>
          </div>`;
      }
      box.hidden = false;
      requestAnimationFrame(() => box.classList.add('show'));
      box.querySelector('[data-r=next]').onclick = () => this.back();
    },

    /* Zurück zur Pfadkarte */
    back() {
      const run = this.run;
      delete run.node; delete run.snap; delete run.res; delete run.rw;
      run.phase = 'map'; AG.Save.write();
      this.destroy();
      AG.UI.refreshTop();
      AG.UI.view('expedition');
    },

    /* ---------- Zeichnen ---------- */
    draw() {
      const c = this.ctx, k = this.k, t = this.clock;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      c.clearRect(0, 0, this.W, this.H);
      const sh = this.shake;
      if (sh > 0.05) c.translate(Math.sin(t * 47) * sh * 0.6, Math.cos(t * 39) * sh * 0.4);
      if (!this.bgc && this.bg.complete && this.bg.naturalWidth) this.bakeBg();
      if (this.bgc) c.drawImage(this.bgc, 0, 0, this.W, this.H);
      this.drawAmbient(c, t);
      this.drawTiles(c, t);

      const units = [...this.foes, ...this.heroes].filter(u => !u.hidden);
      const list = units.map(u => ({ u, ...this.unitPos(u) }));
      list.sort((a, b) => a.y - b.y);
      for (const it of list) this.drawShadow(c, it);
      this.drawFx(c, true);
      for (const it of list) this.drawUnit(c, it, t);
      this.drawProj(c, t);
      this.drawFx(c, false);
      for (const it of list) this.drawBars(c, it);
      this.drawNums(c);
      if (this.drag) this.drawDrag(c, t);
    },

    unitPos(u) {
      if (this.drag && this.drag.u === u) {
        return { x: this.drag.x + this.drag.dx, y: this.drag.y + this.drag.dy, tw: this.tile(ROWS - 2, 1).tw, s: 1.04, lift: 1 };
      }
      if (u.bench) {
        const bn = this.benchList(), i = bn.indexOf(u);
        return this.benchSlot(i, bn.length);
      }
      return this.tile(u.py, u.px);
    },

    bakeBg() {
      const cv = document.createElement('canvas'); cv.width = this.cv.width; cv.height = this.cv.height;
      const g = cv.getContext('2d'); g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const W = this.W, H = this.H;
      if (LOOK_OLD) { g.drawImage(this.bg, this.ox, this.oy, IMG_W * this.k, IMG_H * this.k); this.bgc = cv; return; }
      // weichzeichnen: klein rendern, wieder hochskalieren
      const sm = document.createElement('canvas'); sm.width = Math.ceil(W / 3); sm.height = Math.ceil(H / 3);
      const sg = sm.getContext('2d'); sg.imageSmoothingQuality = 'high';
      sg.drawImage(this.bg, this.ox / 3, this.oy / 3, IMG_W * this.k / 3, IMG_H * this.k / 3);
      g.imageSmoothingQuality = 'high';
      g.drawImage(sm, 0, 0, W, H);
      g.globalAlpha = 0.6; g.drawImage(this.bg, this.ox, this.oy, IMG_W * this.k, IMG_H * this.k); g.globalAlpha = 1;
      // entsättigen
      g.globalCompositeOperation = 'saturation'; g.fillStyle = 'rgba(128,128,128,.4)'; g.fillRect(0, 0, W, H);
      // Zwielicht drüber
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#8e86b8'; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
      // Lichtkegel aufs Spielfeld, Ränder dunkel
      const a = this.tile(0, 0), b = this.tile(ROWS - 1, COLS - 1);
      const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, R = Math.max(W, (b.y - a.y)) * 0.75;
      let gr = g.createRadialGradient(cx, cy, R * 0.3, cx, cy, R);
      gr.addColorStop(0, 'rgba(8,6,20,0)'); gr.addColorStop(1, 'rgba(8,6,20,.55)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.6);
      gr.addColorStop(0, 'rgba(255,200,140,.16)'); gr.addColorStop(1, 'rgba(255,200,140,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.globalCompositeOperation = 'source-over';
      this.bgc = cv;
    },
    glowSprite(col) {
      this._glow = this._glow || {};
      if (!this._glow[col]) {
        const cv = document.createElement('canvas'); cv.width = cv.height = 128;
        const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, `rgba(${col},.42)`); gr.addColorStop(0.35, `rgba(${col},.14)`); gr.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128); this._glow[col] = cv;
      }
      return this._glow[col];
    },

    drawAmbient(c, t) {
      const k = this.k, P = (x, y) => [this.ox + x * IMG_W * k, this.oy + y * IMG_H * k];
      const L = [[0.205, 0.108, 70, '255,190,90'], [0.787, 0.105, 70, '255,190,90'], [0.237, 0.228, 60, '255,150,60'],
        [0.745, 0.228, 60, '255,150,60'], [0.18, 0.27, 34, '255,170,90'], [0.82, 0.258, 34, '255,170,90'],
        [0.215, 0.405, 40, '255,190,110'], [0.18, 0.64, 34, '120,240,230'], [0.875, 0.635, 44, '255,190,110'],
        [0.24, 0.775, 50, '255,190,110'], [0.82, 0.41, 30, '120,240,230'], [0.84, 0.78, 26, '120,240,230']];
      c.save(); c.globalCompositeOperation = 'lighter';
      L.forEach(([x, y, r, col], i) => {
        const [X, Y] = P(x, y), R = r * k * 2.2 * (1 + 0.05 * Math.sin(t * 2.2 + i * 1.7) + 0.03 * Math.sin(t * 3.7 + i));
        c.drawImage(this.glowSprite(col), X - R, Y - R, R * 2, R * 2);
      });
      c.restore();
    },

    tileQuad(c, r, c0) {
      const a = this.tile(r - 0.5, c0 - 0.5), b = this.tile(r - 0.5, c0 + 0.5), d = this.tile(r + 0.5, c0 - 0.5), e = this.tile(r + 0.5, c0 + 0.5);
      const ins = 0.1, mx = (a.x + b.x + d.x + e.x) / 4, my = (a.y + b.y + d.y + e.y) / 4;
      const p = q => [q.x + (mx - q.x) * ins, q.y + (my - q.y) * ins];
      const pts = [p(a), p(b), p(e), p(d)];
      c.beginPath();
      // abgerundetes Viereck
      for (let i = 0; i < 4; i++) {
        const p0 = pts[i], p1 = pts[(i + 1) % 4], p2 = pts[(i + 2) % 4];
        const m1 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], m2 = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2];
        if (i === 0) c.moveTo(m1[0], m1[1]);
        c.quadraticCurveTo(p1[0], p1[1], m2[0], m2[1]);
      }
      c.closePath();
    },

    drawTiles(c, t) {
      const prep = this.phase === 'prep';
      const fade = prep ? 1 : Math.max(0, 1 - (this.sim ? this.sim.time : 0) * 1.5);
      if (fade <= 0) return;
      c.save();
      for (let r = 0; r < ROWS; r++) for (let col = 0; col < COLS; col++) {
        const mine = r >= HERO_ROW;
        this.tileQuad(c, r, col);
        const dropHere = this.drag && this.drag.drop && !this.drag.drop.bench && this.drag.drop.r === r && this.drag.drop.c === col;
        if (mine) {
          c.fillStyle = dropHere ? 'rgba(255,226,160,.30)' : `rgba(20,16,32,${0.3 * fade})`;
          c.fill();
          c.lineWidth = dropHere ? 2 : 1.2;
          c.strokeStyle = dropHere ? 'rgba(255,226,160,.95)' : `rgba(226,181,92,${(this.drag ? 0.8 : 0.55) * fade})`;
          c.stroke();
        } else {
          c.fillStyle = `rgba(30,8,16,${0.18 * fade})`; c.fill();
          c.lineWidth = 1.2; c.strokeStyle = `rgba(226,103,90,${0.38 * fade})`; c.stroke();
        }
      }
      // Bank
      if (prep) {
        const bn = this.benchList(true);
        bn.forEach((h, i) => {
          const s = this.benchSlot(i, bn.length);
          const hot = this.drag && this.drag.drop && this.drag.drop.bench;
          c.beginPath(); c.ellipse(s.x, s.y, s.tw * 0.44, s.tw * 0.17, 0, 0, 6.283);
          c.fillStyle = hot ? 'rgba(255,226,160,.25)' : 'rgba(20,16,32,.45)'; c.fill();
          c.lineWidth = 1.2; c.strokeStyle = hot ? 'rgba(255,226,160,.9)' : 'rgba(226,181,92,.45)'; c.stroke();
        });
        if (bn.length) {
          const s = this.benchSlot(0, bn.length);
          c.font = `700 ${10}px Cinzel, serif`; c.textAlign = 'right';
          c.fillStyle = 'rgba(244,232,208,.75)'; c.fillText('BANK', s.x - s.tw * 0.62, s.y + 3);
        }
      }
      c.restore();
    },

    unitH(u, p) { return p.tw * 1.04 * u.size; },

    drawShadow(c, it) {
      const { u } = it, w = it.tw * 0.36 * u.size;
      const a = u.alive === false ? Math.max(0, 0.35 - u.koT * 0.2) : 0.38;
      c.beginPath(); c.ellipse(it.x, it.y, w, w * 0.32, 0, 0, 6.283);
      c.fillStyle = `rgba(6,4,12,${a})`; c.fill();
      if (u.alive === false || u.bench || this.drag && this.drag.u === u) return;
      const hero = u.side === 'hero', rw = it.tw * 0.34 * Math.max(1, u.size * 0.85);
      c.save();
      c.beginPath(); c.ellipse(it.x, it.y, rw, rw * 0.34, 0, 0, 6.283);
      c.fillStyle = hero ? 'rgba(120,230,210,.14)' : u.elite ? 'rgba(255,170,60,.2)' : 'rgba(240,90,80,.14)'; c.fill();
      c.lineWidth = u.elite ? 3 : 2; c.strokeStyle = hero ? 'rgba(130,235,215,.85)' : u.elite ? 'rgba(255,196,90,.95)' : 'rgba(240,100,85,.85)'; c.stroke();
      if (u.elite) { c.beginPath(); c.ellipse(it.x, it.y, rw * 1.18, rw * 0.4, 0, 0, 6.283); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,150,60,.6)'; c.stroke(); }
      c.restore();
    },

    drawUnit(c, it, t) {
      const u = it.u;
      let pose = u.anim ? u.anim.pose : (u.moving || (this.sim && this.sim.time - (u.movedAt || -9) < 0.18) ? 'run' : 'idle');
      if (!u.alive) pose = 'ko';
      if (this.drag && this.drag.u === u) pose = 'run';
      const P = poseOf(u.kind, pose);
      if (!P.im.complete || !P.im.naturalWidth) return;
      const m = AG.SPRITES.units[sk(u.kind)];
      const H = this.unitH(u, it), sc = H / m.h;
      let x = it.x, y = it.y, sx = 1, sy = 1, rot = 0, alpha = 1;
      const ph = u.phase, prog = u.anim ? u.anim.t / u.anim.dur : 0;
      if (P.pose === 'idle' || (pose === 'run' && P.pose === 'idle')) {
        sy = 1 + 0.022 * Math.sin(t * 2.6 + ph); sx = 1 - 0.01 * Math.sin(t * 2.6 + ph);
      }
      if (pose === 'run') { y -= Math.abs(Math.sin(t * 9 + ph)) * H * 0.03; rot = 0.025 * Math.sin(t * 9 + ph) * u.face; }
      if (pose === 'attack' && u.target) {
        const tp = this.tile(u.target.py, u.target.px), dx = tp.x - x, dy = tp.y - y, l = Math.hypot(dx, dy) || 1;
        const lunge = Math.sin(clamp(prog, 0, 1) * Math.PI) * it.tw * (u.range > 1 ? 0.06 : 0.22);
        x += dx / l * lunge; y += dy / l * lunge;
      }
      if (pose === 'skill') { const p = Math.sin(clamp(prog, 0, 1) * Math.PI); sx = sy = 1 + 0.07 * p; y -= p * H * 0.04; }
      if (u.knock > 0) { const kk = Math.sin(u.knock / 0.18 * Math.PI); x += u.kx * it.tw * 0.05 * kk; y += u.ky * it.tw * 0.025 * kk; }
      if (!u.alive) { alpha = clamp(1.6 - u.koT, 0, 1); y += Math.max(0, u.koT - 0.6) * 6; }
      if (alpha <= 0) return;
      if (this.drag && this.drag.u === u) { y -= 10; sx = sy = 1.06; }

      // Fähigkeits-Leuchten am Boden
      if (u.glow > 0) {
        const g = u.glow / 0.8, col = u.side === 'hero' ? AG.HEROES[u.kind].color : '#ffb347';
        c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = g * 0.8;
        const R = it.tw * 0.6 * u.size, gr = c.createRadialGradient(it.x, it.y, 0, it.x, it.y, R);
        gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = gr; c.beginPath(); c.ellipse(it.x, it.y, R, R * 0.4, 0, 0, 6.283); c.fill(); c.restore();
      }

      // Schild: schimmernde Rindenkugel
      if (u.shield > 1 && u.alive) {
        c.save(); c.globalCompositeOperation = 'lighter';
        const R = H * 0.62, cy = y - H * 0.45, gr = c.createRadialGradient(x, cy, R * 0.55, x, cy, R);
        gr.addColorStop(0, 'rgba(255,226,160,0)'); gr.addColorStop(0.8, `rgba(255,214,140,${0.16 + 0.05 * Math.sin(t * 4)})`);
        gr.addColorStop(1, 'rgba(255,214,140,0)');
        c.fillStyle = gr; c.beginPath(); c.ellipse(x, cy, R * 0.8, R, 0, 0, 6.283); c.fill(); c.restore();
      }
      const native = u.side === 'hero' ? 1 : -1, flip = u.face !== native ? -1 : 1;
      const w = P.meta.w * sc, h = P.meta.h * sc, ax = P.meta.ax * sc, ay = P.meta.ay * sc;
      c.save();
      c.globalAlpha = alpha;
      c.translate(x, y); c.rotate(rot); c.scale(sx * flip, sy);
      if (u.elite && u.alive) {
        const au = tint(P.im, '#ff9a3c');
        if (au) {
          const k = 1.1; c.globalCompositeOperation = 'lighter';
          c.globalAlpha = alpha * (0.6 + 0.2 * Math.sin(t * 3 + ph));
          c.drawImage(au, -ax * k, -ay * k, w * k, h * k);
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = alpha;
        }
      }
      if (!LOOK_OLD && u.alive) {
        const hl = halo(P.im, u.side === 'hero' ? '255,222,160' : '190,120,255');
        if (hl) {
          const q = hl.pad * sc;
          c.globalAlpha = alpha * (u.side === 'hero' ? 0.7 : 0.6);
          c.drawImage(hl, -ax - q, -ay - q, w + q * 2, h + q * 2); c.globalAlpha = alpha;
        }
      }
      c.drawImage(P.im, -ax, -ay, w, h);
      if (sk(u.kind) !== u.kind) {
        const ti = tint(P.im, AG.HEROES[u.kind].color);
        if (ti) { c.globalAlpha = alpha * 0.5; c.drawImage(ti, -ax, -ay, w, h); c.globalAlpha = alpha; }
      }
      if (u.flash > 0) {
        const wh = white(P.im);
        if (wh) { c.globalAlpha = alpha * (u.flash / 0.16) * 0.4; c.drawImage(wh, -ax, -ay, w, h); }
      }
      c.restore();
      // Treffbox für Ziehen
      if (u.side === 'hero') {
        u._box = { x0: x - w * 0.4, x1: x + w * 0.4, y0: y - h, y1: y + it.tw * 0.2 };
        u._foot = { x: it.x, y: it.y };
      }
      it.top = y - H * (P.pose === 'ko' ? 0.55 : 0.98);
      // Sterne (durch Verschmelzen) an den Füßen
      if (u.side === 'hero' && u.stars > 1 && u.alive) {
        c.save(); c.font = `700 ${u.bench ? 11 : 13}px Cinzel, serif`; c.textAlign = 'center';
        c.fillStyle = '#ffd76a'; c.strokeStyle = 'rgba(10,8,16,.9)'; c.lineWidth = 3; c.lineJoin = 'round';
        const st = '★'.repeat(u.stars), sy = it.y + (u.bench ? 13 : it.tw * 0.17);
        c.strokeText(st, it.x, sy); c.fillText(st, it.x, sy); c.restore();
      }
      // Betäubt
      if (u.alive && u.stun > 0) {
        c.save(); c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 3; i++) {
          const a = t * 5 + i * 2.09, sx2 = x + Math.cos(a) * it.tw * 0.22, sy2 = it.top + Math.sin(a) * it.tw * 0.06;
          c.fillStyle = 'rgba(255,220,120,.9)'; c.beginPath(); c.arc(sx2, sy2, 2.4, 0, 6.283); c.fill();
        }
        c.restore();
      }
    },

    drawBars(c, it) {
      const u = it.u;
      if (!u.alive || u.hidden) return;
      if (this.phase === 'prep' && u.side === 'hero' && u.bench) return;
      if (u === this.bossU) return; // Boss-Leben steht oben in der Kopfzeile
      const w = clamp(it.tw * 0.62 * Math.max(1, u.size * 0.75), 38, 84), h = 6;
      const x = it.x - w / 2, y = (it.top || it.y - 60) - 6;
      c.save();
      c.fillStyle = u.elite ? '#e9b04e' : 'rgba(10,8,16,.85)';
      if (u.elite) { roundRect(c, x - 3, y - 3, w + 6, h + 6, 4); c.fill(); c.fillStyle = 'rgba(10,8,16,.9)'; }
      roundRect(c, x - 1.5, y - 1.5, w + 3, h + (u.maxMana ? 6 : 3), 3); c.fill();
      const f = clamp(u.hp / u.maxHp, 0, 1);
      c.fillStyle = u.side === 'hero' ? '#8fd16a' : '#e2675a';
      if (u.side === 'hero' && f < 0.35) c.fillStyle = '#f0c040';
      roundRect(c, x, y, w * f, h, 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x, y, w * f, 1.5);
      if (u.shield > 1) {
        const sw = clamp(u.shield / u.maxHp, 0, 1) * w;
        c.fillStyle = 'rgba(240,236,220,.9)'; roundRect(c, x + Math.min(w * f, w - sw), y, sw, h, 2); c.fill();
      }
      if (u.maxMana) {
        c.fillStyle = 'rgba(40,40,70,.9)'; c.fillRect(x, y + h + 1, w, 3);
        const full = u.mana >= u.maxMana;
        c.fillStyle = full ? '#d2f4ff' : '#6ab8ff'; c.fillRect(x, y + h + 1, w * clamp(u.mana / u.maxMana, 0, 1), 3);
      }
      if (u.elite) { const sk = img('assets/ui/ic_elite.webp'); if (sk.complete) c.drawImage(sk, x - 21, y - 8, 22, 22); }
      c.restore();
    },

    drawFx(c, ground) {
      for (const f of this.fx) {
        if (!!f.flat !== ground) continue;
        const im = img(`assets/fx/${f.name}.webp`), meta = AG.SPRITES.fx[f.name];
        if (!im.complete || !meta) continue;
        const p = this.tile(f.r, f.c), pr = f.t / f.dur;
        const size = p.tw * f.s * (0.7 + 0.4 * ease(Math.min(1, pr * 1.6)));
        const H = p.tw * 1.22 * p.s;
        let y = p.y - H * f.h - (f.rise ? pr * H * 0.3 : 0);
        const a = pr < 0.15 ? pr / 0.15 : 1 - Math.max(0, (pr - 0.45) / 0.55);
        const asp = meta.h / meta.w;
        c.save();
        c.globalAlpha = clamp(a, 0, 1);
        if (!['flask', 'leaves'].includes(f.name)) c.globalCompositeOperation = 'lighter';
        c.translate(p.x, y);
        if (f.flat) c.scale(1, 0.42);
        c.rotate((f.rot || 0) + (f.spin ? pr * 7 : 0));
        c.drawImage(im, -size / 2, -size * asp / 2, size, size * asp);
        c.restore();
      }
    },

    drawProj(c, t) {
      if (!this.sim) return;
      for (const p of this.sim.proj) {
        const a = this.tile(p.y, p.x), prog = clamp(p.go / p.len, 0, 1);
        const H = a.tw * 1.22 * a.s;
        const hgt = H * (p.h0 * (1 - prog) + 0.45 * prog) + (p.kind === 'flask' ? Math.sin(prog * Math.PI) * a.tw * 0.7 : 0);
        const x = a.x, y = a.y - hgt;
        c.save(); c.globalCompositeOperation = 'lighter';
        // Schweif
        p.trail.forEach(([tx, ty, tp], i) => {
          const q = this.tile(ty, tx), qh = q.tw * 1.22 * q.s * (p.h0 * (1 - tp) + 0.45 * tp) + (p.kind === 'flask' ? Math.sin(tp * Math.PI) * q.tw * 0.7 : 0);
          const col = TRAIL[p.kind] || '255,220,140';
          c.fillStyle = `rgba(${col},${0.06 + i * 0.05})`;
          c.beginPath(); c.arc(q.x, q.y - qh, a.tw * (0.04 + i * 0.012), 0, 6.283); c.fill();
        });
        if (GLOW[p.kind]) {
          const col = GLOW[p.kind];
          const R = a.tw * 0.16, g = c.createRadialGradient(x, y, 0, x, y, R);
          g.addColorStop(0, `rgba(${col[0]},1)`); g.addColorStop(0.35, `rgba(${col[1]},.8)`); g.addColorStop(1, `rgba(${col[1]},0)`);
          c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 6.283); c.fill();
          c.restore(); continue;
        }
        c.restore();
        const name = p.kind === 'star' ? 'bolt' : p.kind;
        const im = img(`assets/fx/${name}.webp`), meta = AG.SPRITES.fx[name];
        if (!im.complete || !meta) continue;
        const scr = this.tile(p.ty, p.tx), ang = Math.atan2((scr.y - y) + 0.0001, scr.x - x);
        const sz = a.tw * (p.kind === 'flask' ? 0.42 : 0.75);
        c.save();
        if (p.kind !== 'flask') c.globalCompositeOperation = 'lighter';
        c.translate(x, y);
        c.rotate(p.kind === 'flask' ? t * 9 : ang);
        c.drawImage(im, -sz * 0.6, -sz * meta.h / meta.w / 2, sz, sz * meta.h / meta.w);
        c.restore();
      }
    },

    drawNums(c) {
      c.save(); c.textAlign = 'center';
      for (const n of this.nums) {
        const u = n.u, p = this.tile(n.r, n.c + n.jx), pr = n.t / 1.0;
        const H = this.unitH(u, p);
        const y = p.y - H * 0.78 - (n.stack || 0) * 14 - ease(Math.min(1, pr * 1.3)) * 22;
        const pop = pr < 0.1 ? 0.8 + pr / 0.1 * 0.3 : 1.1 - Math.min(0.1, (pr - 0.1) * 0.8);
        const size = (n.crit ? 17 : n.kind === 'heal' ? 12.5 : 13) * pop;
        c.globalAlpha = pr > 0.65 ? 1 - (pr - 0.65) / 0.35 : 1;
        c.font = `700 ${size}px Cinzel, serif`;
        c.lineWidth = 3.5; c.strokeStyle = 'rgba(16,10,20,.92)'; c.lineJoin = 'round';
        const txt = (n.kind === 'heal' ? '+' : '') + n.v + (n.crit ? '!' : '');
        c.fillStyle = n.kind === 'heal' ? '#9cf07a' : n.crit ? '#ffb347' : n.kind === 'hurt' ? '#ff8f80' : '#fff4dc';
        c.strokeText(txt, p.x, y); c.fillText(txt, p.x, y);
      }
      // Fähigkeitsnamen
      for (const s of this.shouts) {
        const u = s.u, p = this.tile(u.py, u.px), pr = s.t / 1.3;
        const y = p.y - this.unitH(u, p) * 1.12 - pr * 14;
        c.globalAlpha = pr < 0.1 ? pr / 0.1 : pr > 0.7 ? 1 - (pr - 0.7) / 0.3 : 1;
        c.font = 'italic 700 12px Cinzel, serif';
        c.lineWidth = 3; c.strokeStyle = 'rgba(16,10,20,.9)';
        c.fillStyle = u.side === 'hero' ? '#ffe2a0' : '#ffb39a';
        c.strokeText(s.text, p.x, y); c.fillText(s.text, p.x, y);
      }
      c.restore();
    },

    drawDrag(c) {
      const d = this.drag;
      if (!d.drop || d.drop.bench) return;
      const p = this.tile(d.drop.r, d.drop.c);
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.tw * 0.5);
      g.addColorStop(0, 'rgba(255,226,160,.5)'); g.addColorStop(1, 'rgba(255,226,160,0)');
      c.fillStyle = g; c.beginPath(); c.ellipse(p.x, p.y, p.tw * 0.5, p.tw * 0.2, 0, 0, 6.283); c.fill();
      c.restore();
    }
  };

  function roundRect(c, x, y, w, h, r) {
    if (w <= 0) { c.beginPath(); return; }
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
})();
