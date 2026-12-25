/* Kampfbildschirm: Arena, Aufstellung per Ziehen, Echtzeitkampf, Ergebnis */
(function () {
  const { ROWS, COLS, HERO_ROW } = AG.Sim;
  const IMG_W = 1125, IMG_H = 2000;
  /* Steinbrett im Bild (Bildpixel): Reihenkanten, Mitte, Breite je Höhe, Bank-Mulden */
  const EDGE_Y = [569, 665, 773, 884, 1007, 1140, 1288, 1446];
  const CX = 562.5, boardW = y => 685 + (y - 620) * 0.27;
  const BENCH_N = 5, BENCH_Y = 1548, BENCH_DX = 161, BENCH_TW = 118;
  const DT = 1 / 60;
  // Kampftempo: 1× = PACE Kampfsekunden je echter Sekunde, 2× doppelt so viele. Zahlen, Zeichen, Rufe und Aufleuchten laufen höchstens
  // mit READ, damit man sie auch bei 2× noch lesen kann. Am Ergebnis eines Kampfes ändert das Tempo nichts.
  const PACE = 2, READ = 2.6;
  /* Probekämpfe mit festem Zufall: gleiche Lage → gleiches Ergebnis, nichts flackert */
  function seeded(seed, fn) {
    const real = Math.random; let x = seed >>> 0 || 1;
    Math.random = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    try { return fn(); } finally { Math.random = real; }
  }

  /* Standard-Aufstellung für alle Proben: Nahkämpfer vorn, Fernkämpfer hinten, von der Mitte nach außen – in der Reihenfolge, in der die Helden kommen */
  function stdSpot(u, used) {
    for (const r of u.range > 1 ? [6, 5, 4] : [4, 5, 6]) for (const c of [2, 1, 3, 0, 4])
      if (!used.has(r * COLS + c)) { used.add(r * COLS + c); u.r = r; u.c = c; u.px = c; u.py = r; return u; }
    return u;
  }

  /* Sinnvolle Aufstellungen für Proben – so, wie ein Spieler aufstellt, der die Rollen beachtet und die Gruppe beisammenhält:
     Beschützer vorn, Nahkämpfer meist vorn, Fernkämpfer meist hinten. Jede Reihe steht als Block nebeneinander, alle Blöcke
     in einem gemeinsamen Fenster von Spalten; wer wo im Block steht, wie weit links oder rechts die Gruppe steht und ob die
     Reihen versetzt sind, wechselt. Nummer 0 ist die Standard-Aufstellung. Fester Zufall: Dieselbe Nummer ergibt für dieselbe
     Gruppe immer dieselbe Aufstellung. */
  function formSpots(units, i) {
    if (!i) { const used = new Set(); units.forEach(u => stdSpot(u, used)); return units; }
    let x = (i * 2654435761) >>> 0 || 1;
    const R = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    R(); R(); R();
    const rows = { 4: [], 5: [], 6: [] };
    units.forEach(u => {
      const tank = (AG.HEROES[u.kind] || {}).role === 'tank', want = u.range > 1 ? (R() < 0.75 ? [6, 5, 4] : [5, 6, 4]) : tank || R() < 0.7 ? [4, 5, 6] : [5, 4, 6];
      rows[want.find(r => rows[r].length < COLS)].push(u);
    });
    const wide = Math.min(COLS, Math.max(rows[4].length, rows[5].length, rows[6].length) + 1), left = Math.floor(R() * (COLS - wide + 1));
    for (const r of [4, 5, 6]) {
      const g = rows[r];
      for (let j = g.length - 1; j > 0; j--) { const t = Math.floor(R() * (j + 1)), h = g[j]; g[j] = g[t]; g[t] = h; }
      const at = left + Math.floor(R() * (wide - g.length + 1));
      g.forEach((u, j) => { u.r = r; u.c = at + j; u.px = u.c; u.py = r; });
    }
    return units;
  }

  /* Suchverfahren für Vermessung und Gefahr-Anzeige: Um welchen Faktor k müssten die Gegner schwächer sein, damit der Anteil share
     der Proben gewinnt? Jede Probe (won(k, n) – n ist die laufende Nummer und steht für eine eigene Aufstellung) läuft genau bei dem
     Faktor, der nach allen bisherigen am wahrscheinlichsten der gesuchte ist. post: wie gut jeder mögliche Faktor (G Stufen zwischen
     0,2 und 6) zu den Ergebnissen passt. guess: Vorwissen { at: erwarteter Faktor, sd: Unsicherheit } – dann genügen wenige Proben.
     enough(Stand, Unsicherheit, Zahl der Proben): darf vorzeitig aufhören lassen. */
  function* seek(won, share, N, guess, enough) {
    const G = 273, x0 = Math.log(0.2), dx = Math.log(30) / (G - 1), post = new Float64Array(G), off = Math.log(share / (1 - share)), S = AG.PLAN_K.slope;
    if (guess) { const a = Math.log(guess.at); for (let g = 0; g < G; g++) { const z = (x0 + g * dx - a) / guess.sd; post[g] = -z * z / 2; } }
    let wide = 0;   // wie unsicher der Stand noch ist
    const best = () => { let m = -Infinity, sw = 0, sx = 0, sq = 0;
      for (let g = 0; g < G; g++) if (post[g] > m) m = post[g];
      for (let g = 0; g < G; g++) { const w = Math.exp(post[g] - m), x = x0 + g * dx; sw += w; sx += w * x; sq += w * x * x; }
      wide = Math.sqrt(Math.max(0, sq / sw - sx * sx / (sw * sw)));
      return sx / sw; };
    let x = best();
    for (let n = 0; n < N && !(enough && enough(x, wide, n)); n++) {
      const win = yield* won(Math.exp(x), n);
      for (let g = 0; g < G; g++) { const p = Math.min(0.97, Math.max(0.03, 1 / (1 + Math.exp(-((x - x0 - g * dx) / S + off))))); post[g] += Math.log(win ? p : 1 - p); }
      x = best();
    }
    return Math.exp(x);
  }
  /* Jeder Kampf bekommt seine eigenen Probe-Aufstellungen (fest aus der Aufstellung seiner Gegner abgeleitet) – sonst läge der
     Zufall der Auswahl bei allen Kämpfen einer Expedition gleich daneben. */
  const formBase = fight => fight.foes.reduce((a, f, j) => a + (f[1] * COLS + f[2] + 1) * (j + 3), 0) * 131 + 1;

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
  /* Runen der Gegner-Eigenschaften als fertige Bilder (Kreis in Eigenschaftsfarbe, helles Zeichen) */
  const runeCache = {};
  function rune(id) {
    if (!runeCache[id]) {
      const A = AG.AFFIX[id], svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle cx="24" cy="24" r="21.5" fill="${A.color}" stroke="#1a1020" stroke-width="4"/>`
        + `<circle cx="24" cy="24" r="18" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.5"/><g transform="translate(11.5 11.5) scale(1.04)"><path d="${A.d}" fill="#fff" stroke="rgba(26,16,32,.55)" stroke-width="1"/></g></svg>`;
      runeCache[id] = img('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    }
    return runeCache[id];
  }
  const FALLBACK = { run: 'idle', skill: 'attack', hit: 'idle', ko: 'hit', attack: 'idle' };
  /* Helden ohne eigene Bilder leihen sich vorerst die eines anderen (wird eingefärbt) */
  const sk = kind => AG.VARIANT[kind] ? AG.VARIANT[kind].base : AG.SPRITES.units[kind] ? kind : (AG.HEROES[kind] && AG.HEROES[kind].ph) || kind;
  /* Bilder, die erst im Kampf gebraucht werden: zweite Gestalt eines Bosses und seine Echos */
  const later = us => us.flatMap(u => [AG.COMBAT[u.kind] && AG.COMBAT[u.kind].next, ...(u.echoes || []).map(e => e.kind)]).filter(Boolean);
  /* Bildsatz einer Einheit: erwachte Helden (Rang V) haben eine eigene Gestalt */
  const skinOf = u => u.side === 'hero' && u.rank >= 5 && AG.AWAKE[u.kind] && AG.SPRITES.units[u.kind + '5'] ? u.kind + '5' : sk(u.kind);
  function poseOf(kind, pose) {
    kind = sk(kind);
    const m = AG.SPRITES.units[kind];
    while (pose && !m.poses[pose]) pose = FALLBACK[pose];
    return { pose: pose || 'idle', meta: m.poses[pose || 'idle'], im: img(`assets/units/${kind}_${pose || 'idle'}.webp`) };
  }
  function preload(kinds) {
    // Bilder vorab dekodieren und die Treffer-Blitz-Fassung gleich mit anlegen, damit mitten im Kampf nichts hakt
    kinds.map(sk).forEach(k => Object.keys(AG.SPRITES.units[k].poses).forEach(p => {
      const im = img(`assets/units/${k}_${p}.webp`);
      (im.decode ? im.decode() : Promise.resolve()).then(() => white(im)).catch(() => {});
    }));
    Object.keys(AG.SPRITES.fx).forEach(f => img(`assets/fx/${f}.webp`));
  }

  const TRAIL = { ember: '255,140,50', frost: '150,220,255', bolt: '190,150,255', star: '255,220,140', flask: '140,255,170',
    leaf: '150,235,110', moon: '170,185,255', gold: '255,215,110' };
  const GLOW = { ember: ['255,236,170', '255,130,40'], frost: ['235,250,255', '120,200,255'], leaf: ['235,255,210', '110,220,90'],
    moon: ['245,245,255', '150,165,255'], gold: ['255,250,225', '255,195,70'] };
  const ease = t => 1 - Math.pow(1 - t, 3);
  const EMBER_FALL = 0.26;   // Funkenregen, Eiszapfen: Fallzeit
  const ICE = '120,205,255';
  /* Kristallpanzer auf einem Feld von 116 × 122: F Facetten [Ecken, Deckkraft], O Umriss, R Risse (je Viertel Schaden kommt eine Gruppe dazu) */
  const SHELL = (() => { const P = s => s.split(' ').map(q => q.split(',').map(Number)); return {
    F: [['58,0 26,18 58,34', .5], ['58,0 90,18 58,34', .34], ['26,18 6,52 34,58 58,34', .36], ['90,18 110,52 82,58 58,34', .22], ['34,58 58,34 82,58 58,84', .12], ['6,52 34,58 20,100', .3], ['110,52 82,58 96,100', .18],
      ['34,58 58,84 44,118 20,100', .22], ['82,58 58,84 72,118 96,100', .14], ['58,84 44,118 72,118', .26]].map(([q, o]) => [P(q), o]),
    O: P('58,0 90,18 110,52 96,100 72,118 44,118 20,100 6,52 26,18'),
    R: [['94,24 84,36 88,46 76,56', '84,36 74,32'], ['14,72 28,76 32,90 46,94', '28,76 36,66 34,56', '32,90 24,98'], ['60,2 54,18 62,30 52,44 58,58', '52,44 40,42', '62,30 74,24', '104,76 90,80 86,96 74,104', '90,80 82,70']].map(g => g.map(P)) }; })();
  const AIM_N = 3;           // Feld-Angriffe: so viele Proben sagen voraus, wo die Gruppe beim ersten Einschlag steht
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* Kleine Bilder aus dem Rucksack, einmal gemalt und dann nur noch kopiert: Biene, Schlehendorn, Irrlicht, Spore und Giftblase */
  const FLY = { bee: { dur: 0.36, n: 3, lag: 0.13, size: 0.3, bow: 0.12, arc: 0.12 }, thorn: { dur: 0.26, n: 3, lag: 0.1, size: 0.34, bow: 0, arc: 0, turn: 1 },
    wisp: { dur: 0.42, n: 1, lag: 0, size: 0.46, bow: 0.3, arc: 0.3 }, spore: { dur: 0.5, n: 3, lag: 0.12, size: 0.26, bow: 0.2, arc: 0.4 } };
  const SPRITES = {};
  function spriteOf(kind) {
    if (SPRITES[kind]) return SPRITES[kind];
    const cv = document.createElement('canvas'), N = 96; cv.width = cv.height = N;
    const c = cv.getContext('2d'), el = (x, y, rx, ry, fill, st, lw) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.283); if (fill) { c.fillStyle = fill; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } };
    const ball = (x, y, r, stops) => { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([p, col]) => g.addColorStop(p, col)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill(); };
    c.lineCap = c.lineJoin = 'round';
    if (kind === 'bee') {
      el(40, 26, 12, 19, 'rgba(234,246,255,.95)', '#2a1408', 4); el(57, 26, 11, 17, 'rgba(234,246,255,.95)', '#2a1408', 4);
      el(48, 55, 30, 21, '#ffcf3f', '#2a1408', 5); c.strokeStyle = '#2a1408'; c.lineWidth = 7; [[41, 18], [57, 17]].forEach(([x, h]) => { c.beginPath(); c.moveTo(x, 55 - h); c.lineTo(x, 55 + h); c.stroke(); }); el(68, 50, 3.6, 3.6, '#2a1408');
    } else if (kind === 'thorn') {
      c.beginPath(); c.moveTo(88, 48); c.lineTo(16, 36); c.quadraticCurveTo(28, 48, 16, 60); c.closePath(); c.fillStyle = '#7b5a3c'; c.fill(); c.strokeStyle = '#2a1408'; c.lineWidth = 5; c.stroke();
      c.beginPath(); c.moveTo(80, 47); c.lineTo(26, 40); c.strokeStyle = '#c9a77c'; c.lineWidth = 4; c.stroke();
    } else if (kind === 'wisp') {
      ball(48, 52, 44, [[0, 'rgba(190,240,255,.95)'], [0.4, 'rgba(96,176,255,.6)'], [1, 'rgba(70,130,255,0)']]);
      c.beginPath(); c.moveTo(48, 12); c.bezierCurveTo(62, 32, 74, 42, 72, 60); c.bezierCurveTo(70, 80, 26, 80, 24, 60); c.bezierCurveTo(22, 44, 38, 34, 48, 12); c.fillStyle = '#5fb4ff'; c.fill(); c.strokeStyle = '#2b5fae'; c.lineWidth = 3.5; c.stroke();
      ball(48, 60, 20, [[0, '#f4ffff'], [0.6, 'rgba(190,245,255,.9)'], [1, 'rgba(150,225,255,0)']]); el(40, 60, 3.4, 5, '#1f4d8f'); el(56, 60, 3.4, 5, '#1f4d8f');
    } else {   // Giftblase und Spore
      const b = kind === 'bubble';
      el(48, 48, 36, 36, b ? 'rgba(164,82,208,.62)' : 'rgba(150,72,196,.85)', '#ecd0ff', b ? 6 : 4); el(36, 34, 9, 7, 'rgba(255,255,255,.9)');
      if (!b) { el(60, 58, 7, 7, 'rgba(230,190,255,.8)'); el(42, 62, 5, 5, 'rgba(230,190,255,.7)'); }
    }
    return SPRITES[kind] = cv;
  }

  AG.Battle = {
    /* Kampf-Station der Expedition öffnen */
    openNode(node) {
      AG.Expedition.calibrate(node);
      this.run = AG.Save.state.run; this.node = node; this.fight = node.fight;
      this.build();
      this.setupFight();
      this.maybeShop();
    },

    /* Zwischen den Runden: Laden als Popup, danach aufstellen */
    maybeShop() {
      const r = AG.Expedition.run();
      if (r && r.recruit && this.phase === 'prep') setTimeout(() => this.openShop(), 350);
    },
    openShop(tab) { AG.Screens.expedition.recruit(() => { if (this.phase === 'prep') this.setupFight(true); }, tab); },

    /* Nach dem Neuladen genau dort weitermachen, wo man war */
    resume() {
      const S = AG.Save.state, run = S.run;
      if (!run) return false;
      if (run.v !== 2) { delete S.run; AG.Save.write(); return false; }   // alter Spielstand ohne Pfadkarte
      if (run.node === undefined || run.node === null) return false;
      this.run = run; this.node = AG.Expedition.node(run.node); this.fight = this.node.fight;
      this.build();
      if (run.phase === 'prep' || !run.snap) { this.setupFight(true); this.maybeShop(); }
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
      const tag = fight.guard ? 'Harte Stelle' : fight.boss ? 'Boss' : fight.elite ? 'Elite' : `Abschnitt ${this.node.sec + 1}/${AG.Expedition.SECTIONS}`;
      this.q('region').textContent = run.daily ? `Tagesprüfung · Kampf ${this.node.f + 1}/${run.floors.length}`
        : `${run.stage ? `Stufe ${run.stage}` : region.name} · ${tag}`;
      this.q('dots').hidden = run.daily === 'n';
      this.q('coins').parentNode.style.visibility = run.daily === 'n' ? 'hidden' : '';
      this.q('shop').hidden = run.daily === 'n';   // Anspruchsvoll: feste Truppe, kein Laden
      this.q('name').textContent = fight.name;
      this.q('dots').innerHTML = Array.from({ length: run.maxHearts }, (_, i) => AG.icon('i-heart', i < run.hearts ? 'on' : 'off')).join('');
      this.q('coins').textContent = run.coins;
      // Kampfplan: Band am Fuß des Schilds, Antippen erklärt ihn
      const pl = this.q('plan'), PL = fight.plan && AG.PLANS[fight.plan];
      pl.hidden = !PL;
      if (PL) { pl.innerHTML = `<span class="bx-pics">${[...new Set(PL.roles)].map(r => AG.roleIcon(r)).join('')}</span><small>Kampfplan</small><b>${PL.name}</b>`; pl.onclick = () => this.planInfo(fight.plan); }
      // Großangriffe: eigenes Band (allein oder neben dem Kampfplan), Antippen erklärt sie
      const bb = this.q('big'), BG = (fight.big || []).filter(id => AG.BIG[id]);
      bb.hidden = !BG.length; pl.parentNode.classList.toggle('two', !!PL && BG.length > 0);
      if (BG.length) { bb.innerHTML = `<span class="bx-pics">${BG.map(id => AG.bigIcon(id)).join('')}</span><small>${BG.length > 1 ? 'Angriffe' : 'Angriff'}</small><b>${BG.length > 1 ? (PL ? BG.length + '\u00a0Angriffe' : '×' + BG.length) : AG.BIG[BG[0]].name}</b>`; bb.onclick = () => this.bigInfo(fight); }
      const boss = this.foes.find(f => f.boss);
      this.q('boss').hidden = !boss;
      if (boss) { this.q('bossname').textContent = boss.leader ? fight.name : AG.ENEMIES[boss.kind].name; this.bossU = boss; } else this.bossU = null;
      const ba = this.q('bossaff'); ba.innerHTML = boss && boss.aff ? boss.aff.map(a => AG.affixIcon(a)).join('') : '';
      ba.onclick = () => boss && this.foeInfo(boss);
    },

    restoreFight() {
      const run = this.run;
      this.fx = []; this.nums = []; this.shouts = []; this.bigFlash = []; this.embers = []; this.shatter = []; this.flies = []; this.starQ = []; this.endT = 0; this.acc = 0;
      this.sim = AG.Sim.restore(run.snap);
      this.heroes = this.sim.units.filter(u => u.side === 'hero');
      this.foes = this.sim.units.filter(u => u.side === 'foe');
      preload([...[...this.heroes, ...this.foes].map(skinOf), ...later(this.foes)]);
      this.setHeader();
      this.q('result').hidden = true; this.q('pack').hidden = false;
      if (run.phase === 'result') { this.phase = 'done'; this.q('bottom').innerHTML = ''; this.showResult(run.res); return; }
      this.phase = this.sim.over ? 'end' : 'fight';
      this.resultShown = false;
      this.renderPrep();
    },

    build() {
      const root = document.createElement('div');
      root.className = 'battle';
      document.body.classList.add('in-battle');   // Karte dahinter ruht
      this._bossHp = this._bossSh = null;
      root.innerHTML = `
        <canvas class="bt-canvas"></canvas>
        <div class="bx-top">
          <button class="bx-ib" data-b="retreat" aria-label="Zur Karte">${AG.icon('i-map')}</button>
          <div class="bx-title">
            <div class="bx-l1"><small data-b="region"></small><div class="bx-hearts" data-b="dots"></div></div><b data-b="name"></b>
            <div class="bt-boss" data-b="boss" hidden><span data-b="bossname"></span><div class="bt-bossbar"><i data-b="bosshp"></i><u data-b="bosspo"></u><em data-b="bosssh"></em></div><div class="bt-baff" data-b="bossaff"></div></div>
            <div class="bx-bands"><button class="bx-plan" data-b="plan" hidden></button><button class="bx-plan bx-big" data-b="big" hidden></button></div>
          </div>
          <div class="bx-side"><div class="bx-coins">${AG.icon('i-star')}<b data-b="coins"></b></div>
            <button class="bx-shop" data-b="shop">${AG.icon('i-shop')}<span>Laden</span></button></div>
        </div>
        <div class="bt-banner" data-b="banner"></div>
        <canvas class="rk-hl" data-b="packhl" hidden></canvas>
        <div class="rk" data-b="pack"></div>
        <div class="bx-bottom">
          <div class="bx-traits" data-b="bottom"></div>
          <div class="bx-act">
            <button class="bx-go" data-b="go">${AG.icon('i-swords')}<span>Kampf!</span><small data-b="count"></small></button>
            <button class="bx-ib bt-speed" data-b="speed" aria-label="Tempo">1×</button>
            <button class="bx-ib" data-b="pause" aria-label="Pause">${AG.icon('i-pause')}</button>
          </div>
        </div>
        <div class="bx-sell" data-b="sell"><span>Verkaufen</span><b data-b="sellv"></b></div>
        <div class="bt-result" data-b="result" hidden></div>`;
      document.getElementById('stage').appendChild(root);
      this.el = root;
      this.q = k => root.querySelector(`[data-b=${k}]`);
      this.cv = root.querySelector('.bt-canvas');
      this.ctx = this.cv.getContext('2d');
      const reg = AG.REGIONS.find(r => r.id === (this.run && this.run.region)) || {};
      this.bg = img('assets/backgrounds/' + (reg.arena || 'arena_brett') + '.webp');
      AG.FX.motes(root, { count: 22, colors: reg.motes || ['200,255,170', '255,220,140', '170,230,255'] });
      this.fit = () => {
        const r = root.getBoundingClientRect();
        this.dpr = Math.min(2, window.devicePixelRatio || 1);
        this.W = r.width; this.H = r.height;
        this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr);
        this.k = Math.max(this.W / IMG_W, this.H / IMG_H);
        this.ox = (this.W - IMG_W * this.k) / 2; this.oy = (this.H - IMG_H * this.k) / 2;
        this.bgc = null; this.tilesC = null;
        this.layPack();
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
      this.speed = S.settings.tempo === 2 ? 2 : 1;   // (settings.speed war das alte, halb so schnelle Tempo bis 0.9.107)
      const sp = this.q('speed');
      const showSp = () => { sp.textContent = this.speed + '×'; sp.classList.toggle('on', this.speed === 2); };
      showSp();
      sp.onclick = () => { this.speed = this.speed === 1 ? 2 : 1; S.settings.tempo = this.speed; AG.Save.write(); showSp(); };
      this.q('go').onclick = () => this.start();
      this.q('retreat').onclick = () => { if (this.phase === 'prep') this.back(); };
      // Laden mitten aus der Aufstellung: noch einmal umpacken, nachdem man die Gegner gesehen hat
      this.q('shop').onclick = () => { if (this.phase === 'prep') this.openShop(AG.Screens.expedition.lastTab); };
      this.bindDrag();
      this.last = 0; this.acc = 0; this.clock = 0; this.shake = 0;
      const loop = t => {
        if (!root.isConnected) return this.destroy();
        const dt = Math.min(0.05, (t - (this.last || t)) / 1000); this.last = t;
        if (!this.userPaused && !document.hidden) this.update(dt);
        this.syncPack();
        this.draw();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    },

    destroy() {
      cancelAnimationFrame(this.raf);
      document.body.classList.remove('in-battle');
      this.ro && this.ro.disconnect();
      // sanft ausblenden statt hart wegschneiden
      const el = this.el;
      if (el && el.isConnected) { el.classList.add('leaving'); el.style.pointerEvents = 'none'; setTimeout(() => el.remove(), 260); }
      this.el = null;
    },

    /* ---------- Geometrie (Bildkoordinaten → Bildschirm) ---------- */
    /* Reihe (auch halbe Werte) → Bild-y; außerhalb wird weitergerechnet */
    rowY(r) {
      const e = r + 0.5, i = clamp(Math.floor(e), 0, EDGE_Y.length - 2), f = e - i;
      return EDGE_Y[i] + (EDGE_Y[i + 1] - EDGE_Y[i]) * f;
    },
    tile(r, c) {
      const y = this.rowY(r), w = boardW(y) / COLS, k = this.k;
      return { x: this.ox + (CX + (c - (COLS - 1) / 2) * w) * k, y: this.oy + y * k, tw: w * k, s: 1 };
    },
    benchSlot(i) {
      const k = this.k;
      return { x: this.ox + (CX + (i - (BENCH_N - 1) / 2) * BENCH_DX) * k, y: this.oy + BENCH_Y * k, tw: BENCH_TW * k, s: 0.8 };
    },

    /* ---------- Kampf vorbereiten ---------- */
    teamSize() { return AG.Expedition.teamSize(); },

    /* Helden (mit gespeicherter Aufstellung) und Gegner eines Kampfes bauen – ohne Nebenwirkungen */
    makeTeams(fight, auto) {
      const army = AG.Expedition.run().army;
      const max = this.teamSize(), used = new Set();
      let onBoard = 0;
      const heroes = army.map(a => {
        const st = AG.Expedition.unitStats(a);
        const u = AG.Sim.makeUnit({ kind: a.id, side: 'hero', r: ROWS - 1, c: 0, stats: st,
          traits: AG.HEROES[a.id].traits, stars: a.st, au: a.u });
        AG.Expedition.startUp(u);
        const f = a.at;
        if (f && f[0] >= HERO_ROW && f[0] < ROWS && onBoard < max && !used.has(f[0] * COLS + f[1])) {
          u.r = f[0]; u.c = f[1]; used.add(u.r * COLS + u.c); onBoard++;
        } else u.bench = true;
        u.px = u.c; u.py = u.r;
        return u;
      });
      // Neue Helden kommen auf die Bank – aufstellen tut der Spieler selbst.
      // Nur was dort keinen Platz mehr hat (oder für Vorhersagen: auto) wird aufs Feld gesetzt.
      const benched = heroes.filter(h => h.bench);
      const extra = auto ? benched : benched.slice(BENCH_N);
      extra.sort((a, b) => a.range - b.range).forEach(h => {
        if (onBoard >= max) return;
        const rows = h.range > 1 ? [6, 5, 4] : [4, 5, 6], cols = [2, 1, 3, 0, 4];
        for (const r of rows) for (const c of cols)
          if (h.bench && !used.has(r * COLS + c)) { h.r = r; h.c = c; h.px = c; h.py = r; h.bench = false; used.add(r * COLS + c); onBoard++; }
      });
      this.regear(heroes);
      const foes = fight.foes.map(f => this.foeUnit(fight, f));
      return { heroes, foes };
    },

    /* Rucksack: Ein Stück wirkt für seinen Träger, solange er auf dem Feld steht. Nach jedem Umstellen werden die Werte neu gesetzt. */
    regear(heroes) {
      const E = AG.Expedition, r = E.run();
      if (!E.packOn(r)) return;
      const of = h => r.army.find(a => a.u === h.au), field = heroes.filter(h => !h.bench).map(of).filter(Boolean);
      heroes.forEach(h => {
        const a = of(h); if (!a) return;
        const n = AG.Sim.makeUnit({ kind: h.kind, side: 'hero', r: h.r, c: h.c, stats: E.unitStats(a, field), traits: h.traits, stars: h.stars });
        E.startUp(n);
        ['stats', 'hp', 'maxHp', 'atk', 'def', 'spd', 'crit', 'ls', 'regen', 'perks', 'mana', 'sf'].forEach(k => { h[k] = n[k]; });
      });
    },

    /* Stärke eines Kampfes auf Leben und Angriff: mul auf beide, zh macht zäher und dafür sanfter (gleich schwer, aber länger; PLAN_K.tough) */
    foeMul(fight, st) { const m = fight.mul || 1, z = fight.zh || 1; st.hp *= m * z; st.atk *= m / z; return st; },
    /* Ein Gegner: el = 1 Champion (Elite), el = 2 Anführer (Boss eines Gebiets ohne eigenen Boss) */
    foeUnit(fight, [k, r, c, el, aff, role, fire, big]) {
      const u = this._foeUnit(fight, k, r, c, el);
      if (role) u.role = role;
      // Großangriff: Felder bzw. Reihen sind fest; der zweite Träger eines Kampfes kommt etwas später dran
      if (big && AG.BIG[big]) {
        u.big = big;
        if (AG.BIG[big].rows) u.bigRows = (fire || []).slice(); else if (fire) u.bigCells = fire.map(x => x.slice());
        const nth = fight.foes.filter(f => f[7]).findIndex(f => f[1] === r && f[2] === c);
        u.bigFirst = AG.BIG_K.first + Math.max(0, nth) * AG.BIG_K.gap;
        if (AG.BIG[big].hold) u.hold = true;
      }
      // Kampfplan: die Rollenträger tragen den Plan (zäher, härter), die übrigen sind dafür schwächer
      if (fight.plan && role) u.plan = 1;
      if (fight.plan && (role || !AG.COMBAT[k].boss)) { const m = role ? AG.PLAN_K.role : AG.PLAN_K.rest, g = this.planNorm(fight); u.maxHp *= m.hp * g; u.hp = u.maxHp; u.atk *= m.atk * g; }
      // Träger eines Großangriffs halten mehr aus (Champions und Bosse sind schon zäh genug): Zuvorkommen soll eine Entscheidung sein, kein Zufall
      if (u.big && !el && !AG.COMBAT[k].boss) { u.maxHp *= AG.BIG_K.hp; u.hp = u.maxHp; }
      if (role === 'brandstifter' && fire) u.fireCells = fire.map(x => x.slice());
      if (role === 'fallensteller' && fire) u.traps = fire.map(x => [x[0], x[1], 1]);
      // Endboss: die Echos, die er bei der Verwandlung ruft, wachsen mit der Stufe
      if (AG.COMBAT[k].next && fight.echoes) u.echoes = fight.echoes.map(ek => {
        const es = this.foeMul(fight, AG.Sim.foeStats(ek, fight.scale || 1));
        return { kind: ek, stats: es };
      });
      if (aff && aff.length) {
        u.aff = aff.slice();
        // Ausgleich: Eigenschaften sollen Umdenken verlangen, nicht bloß mehr Härte – pro Eigenschaft etwas weniger Leben und Angriff
        const k = Math.pow(0.92, aff.length); u.maxHp *= k; u.hp = u.maxHp; u.atk *= k;
        // Rufer: die Schergen sind die schwächsten Bewohner des Gebiets
        if (aff.includes('rufer')) {
          const ck = fight.call || k; u.call = { kind: ck, stats: this.foeMul(fight, AG.Sim.foeStats(ck, fight.scale || 1)) };
        }
      }
      return u;
    },
    /* Wohin die Großangriffe zielen – einmal beim ersten Öffnen des Kampfes, danach bleibt es fest (nur die Bernsteinflut wandert im Kampf).
       Aschenmal, Fangnetz: Der Träger stellt sich dem richtigen Helden gegenüber. Feld-Angriffe: dorthin, wo die Gruppe beim ersten Einschlag stehen
       wird, wenn sie so bleibt – sonst regnete es auf leere Felder, denn fast alle Helden laufen nach dem Start los. Das zeigen AIM_N
       unsichtbare Kämpfe bis zum ersten Einschlag. Wer umstellt, weicht aus.
       Als Generator, damit die Eichung im Hintergrund dazwischen Luft holen kann. */
    *aimSteps(fight, heroes) {
      const hs = heroes.filter(h => !h.bench), top = k => Math.max(1, ...hs.map(h => h[k] || 0));
      const tA = top('atk'), tH = top('maxHp');
      const free = (r, c, me) => !fight.foes.some(g => g !== me && g[1] === r && g[2] === c);
      fight.foes.forEach(f => {
        const B = AG.BIG[f[7]];
        if (!B || B.kind !== 'ziel') return;
        // Aschenmal: Der Träger stellt sich dem Fernkämpfer gegenüber, der am meisten austeilt (so weit in seiner Reihe Platz ist).
        // Fangnetz: der Spalte, an deren Spitze steht, wer am meisten austeilt – Verteidiger zuletzt.
        const val = h => h ? (B.front ? (AG.HEROES[h.kind].role === 'tank' ? 0.5 : 1) : h.range > 1 ? 2 : 1) * (1 + (h.atk || 0) / tA) : 0;
        const cols = [0, 1, 2, 3, 4].map(c => [c, val(AG.Sim.bigTarget({ c, big: f[7] }, hs))]).sort((a, b) => b[1] - a[1] || Math.abs(a[0] - f[2]) - Math.abs(b[0] - f[2]) || a[0] - b[0]);
        const now = cols.find(x => x[0] === f[2])[1];
        for (const [c, v] of cols) {
          if (c === f[2] || v <= now) break;
          if (free(f[1], c, f)) { f[2] = c; break; }
          // ein einfacher Gegner in seiner Reihe tauscht den Platz mit ihm
          const g = fight.foes.find(x => x !== f && x[1] === f[1] && x[2] === c && !x[3] && !x[5] && !x[7] && !AG.COMBAT[x[0]].boss && (AG.COMBAT[x[0]].size || 1) <= 1);
          if (g) { g[2] = f[2]; f[2] = c; break; }
        }
      });
      const aim = fight.foes.filter(f => f[6] && AG.BIG[f[7]] && AG.BIG[f[7]].kind === 'feld');
      if (!aim.length || !hs.length) return fight;
      // je Träger: wo standen die Helden bei seinem ersten Einschlag? (fällt er vorher, zählt der Zeitpunkt, zu dem er gekommen wäre)
      const seen = aim.map(() => []);
      for (let n = 0; n < AIM_N; n++) {
        const hu = hs.map(h => { const u = AG.Sim.makeUnit({ kind: h.kind, side: 'hero', r: h.r, c: h.c, stats: h.stats, traits: h.traits, stars: h.stars }); u.mana = h.mana; return u; });
        const fu = fight.foes.map(f => this.foeUnit(fight, f)), car = aim.map(f => fu[fight.foes.indexOf(f)]);
        car.forEach(u => { if (u.bigRows) u.bigRows = [-9]; else u.bigCells = []; });   // die Probe selbst trifft niemanden
        const sim = new AG.Sim.Sim([...hu, ...fu]), got = car.map(() => null), late = car.map(() => null);
        const stand = () => hu.filter(u => u.alive).map(u => [Math.round(u.py), Math.round(u.px), 1 + 0.3 * u.maxHp / tH]);
        for (let k = 1; !sim.over && sim.time < 14 && got.some(g => !g); k++) {
          sim.step(DT * 2);
          sim.events.forEach(e => { const i = e.t === 'bighit' ? car.indexOf(e.u) : -1; if (i >= 0 && !got[i]) got[i] = stand(); });
          sim.events.length = 0;
          car.forEach((u, i) => { if (!got[i] && sim.time <= u.bigFirst + AG.BIG_K.cast) late[i] = stand(); });
          if (k % 40 === 0) yield;
        }
        seen.forEach((s, i) => s.push(got[i] || late[i] || []));
        yield;
      }
      aim.forEach((f, i) => {
        const at = seen[i].flat();
        if (AG.BIG[f[7]].column) {
          // Eiszapfen: die Spalte, in der die meisten stehen werden
          const sc = x => at.reduce((a, q) => a + (q[1] === x && q[0] >= 2 ? q[2] : 0), 0);
          const x = [2, 1, 3, 0, 4].sort((a, b) => sc(b) - sc(a) || Math.abs(a - f[2]) - Math.abs(b - f[2]))[0];
          f[6] = [2, 3, 4, 5, 6].map(r => [r, x]);
        } else if (AG.BIG[f[7]].rows) {
          const sc = r => at.reduce((a, q) => a + (q[0] === r ? q[2] : 0), 0);
          f[6] = [[1, 2, 3, 4, 5, 6].sort((a, b) => sc(b) - sc(a) || b - a)[0]];
        } else {
          // das Kreuz liegt immer ganz auf dem Brett und nie in den hinteren Reihen der Gegner
          const cross = (r, c) => [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]];
          const sc = m => cross(...m).reduce((a, [r, c]) => a + at.reduce((x, q) => x + (q[0] === r && q[1] === c ? q[2] : 0), 0), 0);
          f[6] = cross(...[3, 4, 5].flatMap(r => [2, 1, 3].map(c => [r, c])).sort((a, b) => sc(b) - sc(a) || Math.abs(a[1] - f[2]) - Math.abs(b[1] - f[2]) || b[0] - a[0])[0]);
        }
      });
      return fight;
    },
    aimBigs(fight, heroes) { const g = this.aimSteps(fight, heroes); while (!g.next().done); return fight; },
    /* Für Proben (Eichung, Gefahr-Anzeige, Einschätzung auf der Karte): eine Kopie des Kampfes, gezielt auf die angenommene Aufstellung */
    fightCopy(fight) { return Object.assign({}, fight, { foes: fight.foes.map(f => f.map(x => Array.isArray(x) ? x.map(y => Array.isArray(y) ? y.slice() : y) : x)) }); },
    aimedCopy(fight, heroes) { return (fight.big || []).length ? this.aimBigs(this.fightCopy(fight), heroes) : fight; },
    /* Kampfplan: die Gesamtstärke (Leben × Angriff) bleibt beim Faktor PLAN_K.total – der Plan verteilt sie nur um */
    planNorm(fight) {
      let a = 0, b = 0;
      fight.foes.forEach(([k, r, c, el, , role]) => {
        const u = this._foeUnit(fight, k, r, c, el), p = u.maxHp * u.atk;
        const m = role ? AG.PLAN_K.role : AG.COMBAT[k].boss ? { hp: 1, atk: 1 } : AG.PLAN_K.rest;
        a += p; b += p * m.hp * m.atk;
      });
      return b ? Math.sqrt((fight.boss && !fight.guard ? AG.PLAN_K.bossTotal : AG.PLAN_K.total) * a / b) : 1;
    },
    _foeUnit(fight, k, r, c, el) {
      const st = this.foeMul(fight, AG.Sim.foeStats(k, fight.scale || 1)), size = AG.COMBAT[k].size || 1;
      if (!el) return AG.Sim.makeUnit({ kind: k, side: 'foe', r, c, stats: st });
      if (el === 2) {
        st.hp *= 2.2; st.atk *= 1.25; st.def *= 1.2;
        const u = AG.Sim.makeUnit({ kind: k, side: 'foe', r, c, stats: st, elite: true, size: Math.min(1.65, size * 1.45), cleave: 0.5 });
        u.boss = true; u.leader = true; return u;
      }
      st.hp *= 1.9; st.atk *= 1.35; st.def *= 1.25;
      return AG.Sim.makeUnit({ kind: k, side: 'foe', r, c, stats: st, elite: true, size: size * 1.22, cleave: Math.max(0.3, AG.COMBAT[k].cleave || 0) });
    },

    /* Gefahr einschätzen – für die Gruppe, nicht für die Aufstellung, die vom letzten Kampf noch steht.
       · Geeichte Kämpfe (Flüsterwald, Kampfplan oder Großangriff): Gefragt ist dasselbe wie bei der Eichung, nur für die eigene
         Gruppe – um wie viel müssten die Gegner schwächer sein, damit jede dritte sinnvolle Aufstellung gewinnt (unter 1: sie
         dürften sogar stärker sein)? Erst die Rechnung: Kampfkraft der Mustergruppe (für die der Kampf geeicht ist; fight.need,
         siehe AG.Expedition.calibrate) gegen die Kampfkraft der eigenen. Geeicht ist jeder Kampf auf seinen eigenen Anteil
         (AG.Expedition.shareFor); die Drittel-Grenze liegt entsprechend tiefer oder höher (gapK je Schritt auf der Logit-Skala,
         gemessen). Dann n unsichtbare Kämpfe in n verschiedenen Aufstellungen,
         die diese Erwartung prüfen und berichtigen (etwa: kein Beschützer gegen einen Sturmangriff). cut: ab welchem Abstand
         „Leicht", „Machbar", „Gefährlich" endet. Liegt der Kampf nach min Proben klar in einer Stufe (sure), ist Schluss.
       · Alle anderen Kämpfe (ohne Kampfplan und Großangriff, spätere Gebiete, Kämpfe aus Expeditionen vor Version 0.9.99):
         Es entscheidet eine Probe in Standard-Aufstellung bei festen Kraft-Faktoren (probe: gewinnt die Gruppe meist auch mit
         15 % weniger Kraft – oder erst mit 15 % / 50 % mehr?) → free bzw. mit Kampfplan alone. Ebenso in der Tagesprüfung.
       Geeicht an durchgespielten Expeditionen mit sinnvollen Aufstellungen je Kampf (Zahlen in KONZEPT.md). */
    DANGER: { n: 20, min: 8, sure: 2.5, sd: 0.2, gapK: 0.05, cut: [-0.1, 0.05, 0.14],
      probe: [0.85, 1, 1.15, 1.5], free: [0, 1, 2, 3, 3], alone: [0, 1, 2, 2, 3] },
    danger(node) {
      const E = AG.Expedition, r = E.run(), f = node.fight, army = E.fieldArmy(r, true);
      if (!army.length) return null;
      E.calibrate(node);
      // stärkste Helden zuerst – dieselbe Reihenfolge wie in der Vermessung
      const order = army.slice().sort((a, b) => AG.heroPower(b.id) - AG.heroPower(a.id) || b.st - a.st || a.u - b.u), base = order.map(a => E.unitStats(a, army));
      // Dieselbe Gruppe gegen denselben Kampf ergibt dasselbe – beim nächsten Antippen wird nicht noch einmal gerechnet
      const key = JSON.stringify([order.map(a => [a.id, a.st]), base, f.mul, f.need, f.av, f.aim, E.startMana(), r.daily ? 1 : 0]), memo = this._dangers || (this._dangers = new WeakMap()), hit = memo.get(f);
      if (hit && hit.key === key) return hit.res;
      const res = seeded(11, () => this._danger(node, order, base));
      memo.set(f, { key, res });
      return res;
    },
    _danger(node, order, base) {
      const E = AG.Expedition, r = E.run(), f = node.fight, K = this.DANGER;
      const units = k => order.map((a, i) => {
        const st = Object.assign({}, base[i]); st.hp *= k; st.atk *= k;
        const u = AG.Sim.makeUnit({ kind: a.id, side: 'hero', r: ROWS - 1, c: 0, stats: st, traits: AG.HEROES[a.id].traits, stars: a.st });
        E.startUp(u);
        return u;
      });
      const aimed = (f.big || []).length ? this.aimedCopy(f, formSpots(units(1), 0)) : f;
      const run = (hs, fo) => { const sim = new AG.Sim.Sim([...hs, ...fo.foes.map(x => this.foeUnit(fo, x))]);
        while (!sim.over && sim.time < 90) { sim.step(DT * 2); sim.events.length = 0; }
        return sim.over === 'win'; };
      if (r.daily || !(f.plan || f.big) || f.need == null) {
        const wins = k => { let w = 0; for (let i = 0; i < 6; i++) if (run(formSpots(units(k), 0), aimed)) w++; return w >= 4; };
        const P = K.probe, b = wins(P[1]) ? (wins(P[0]) ? 0 : 1) : wins(P[2]) ? 2 : wins(P[3]) ? 3 : 4;
        return { level: (f.plan || f.big ? K.alone : K.free)[b] };
      }
      // Rechnung: Kampfkraft der Mustergruppe × was der Kampf von ihr verlangt ÷ Kampfkraft der eigenen Gruppe
      const mt = E.musterTeam(r.stage, node.sec || 0, E.packIndex(node)), share = E.shareFor(f, node.sec, r.stage);
      const d = mt.reduce((x, m) => x + AG.statPower(m.id, m.stats), 0) * f.need / order.reduce((x, a, i) => x + AG.statPower(a.id, base[i]), 0);
      // Probe: die eigene Gruppe in n sinnvollen Aufstellungen; die Gegner werden dabei so stark gerechnet, wie es der Stand der Suche verlangt
      const own = formBase(f);
      const g = seek(function* (k, n) { return run(formSpots(units(1), own + n), Object.assign({}, aimed, { mul: (aimed.mul || 1) / k })); }, 1 / 3, K.n,
        { at: d * Math.exp(K.gapK * (Math.log(0.5) - Math.log(share / (1 - share)))), sd: K.sd },
        // genug, sobald klar ist, in welcher Stufe der Kampf liegt – die meisten sind weit von jeder Grenze entfernt
        (x, wide, n) => n >= K.min && K.cut.every(c => Math.abs(x - c) > K.sure * wide));
      let res; while (!(res = g.next()).done);
      const m = Math.log(res.value);
      return { level: m <= K.cut[0] ? 0 : m <= K.cut[1] ? 1 : m <= K.cut[2] ? 2 : 3, m, d };
    },

    /* Einschätzung einer Stufe auf der Gebietskarte → { lv: 0 „Gut machbar", 1 „Fordernd", 2 „Schwer", 3 „Sehr schwer", rec, own }.
       · Flüsterwald ab Stufe 3 und Kristallgrotte (feste, an der Mustergruppe geeichte Gegner): Vergleich der Kampfkraft am Ende der Expedition –
         die typische eigene Gruppe (stärkste Helden des Trupps, zwei davon ★★, von ihrer Ausrüstung das, was bis dahin
         in den Rucksack passt, E.packBest) gegen die Mustergruppe der Stufe, beide ohne Fundstücke.
         REC: ab welchem Verhältnis es „Gut machbar", „Fordernd" bzw. „Schwer" heißt (gemessen an durchgespielten Expeditionen, KONZEPT.md).
       · sonst eine Probe: Wie stark müsste dieser Trupp sein, um den Schlusskampf meist (≥ 60 %) zu schlagen? Angenommen wird
         dieselbe typische Gruppe, die Hälfte davon ★★. */
    REC: [1.3, 1.2, 1],
    recPower(stage, trupp) { return seeded(7, () => this._recPower(stage, trupp)); },
    _recPower(stage, trupp) {
      const E = AG.Expedition, ids = trupp.slice().sort((a, b) => AG.heroPower(b) - AG.heroPower(a)).slice(0, E.teamSize());
      const all = trupp.reduce((a, k) => a + AG.heroPower(k), 0), last = E.SECTIONS * 3 - 1;
      if (E.fixedOn(stage)) {
        const typ = E.packBest(ids, last), mine = ids.reduce((x, id, j) => x + AG.heroPower(id, null, typ[id], j < E.SECTIONS - 1 ? 2 : 1), 0);
        const q = mine / E.musterTeam(stage, E.SECTIONS - 1, last, true).reduce((x, m) => x + AG.statPower(m.id, m.stats), 0);
        return { lv: this.REC.filter(v => q < v).length, rec: Math.round(all / q / 50) * 50, own: Math.round(all), q };
      }
      const st = AG.stage(stage), fight = E._fight(st.region.id, E.SECTIONS - 1, E.PER - 1, st.kind === 'normal' ? 'elite' : 'boss', stage);
      const half = Math.floor(ids.length / 2), typ = E.packTypical(ids, E.SECTIONS * 3 - 1), fm = fight.fm || 1;   // fm: was Fundstücke typischerweise bringen
      const team = k => { const used = new Set();
        return ids.map((id, j) => {
          const st = AG.heroStats(id, j < half ? 2 : 1, null, typ[id]); st.hp *= k * fm; st.atk *= k * fm;
          const u = AG.Sim.makeUnit({ kind: id, side: 'hero', r: ROWS - 1, c: 0, stats: st, traits: AG.HEROES[id].traits, stars: j < half ? 2 : 1 });
          return stdSpot(u, used);
        }); };
      const aimed = (fight.big || []).length ? this.aimedCopy(fight, team(1)) : fight;
      const rate = k => {
        let wins = 0;
        for (let i = 0; i < 10; i++) {
          const hs = team(k);
          const foes = aimed.foes.map(f => this.foeUnit(aimed, f));
          const sim = new AG.Sim.Sim([...hs, ...foes]);
          while (!sim.over) { sim.step(DT * 2); sim.events.length = 0; }
          if (sim.over === 'win') wins++;
        }
        return wins / 10;
      };
      let lo = 0.2, hi = 6;
      for (let i = 0; i < 8; i++) { const m = Math.sqrt(lo * hi); if (rate(m) >= 0.6) hi = m; else lo = m; }
      const rec = Math.round(all * hi / 50) * 50, q = rec ? all / rec : 1;
      return { lv: q >= 0.75 ? 0 : q >= 0.55 ? 1 : 3, rec, own: Math.round(all) };
    },
    /* Eichung: Um welchen Faktor müssten die Gegner dieses Kampfes schwächer sein, damit die Mustergruppe der Stufe (AG.MUSTER,
       ordentlich gepackt, vor ihrem i-ten Kampf im Abschnitt sec) mit dem Anteil share ihrer PLAN_K.forms sinnvollen Aufstellungen
       (formSpots) gewinnt? Unter 1: Sie dürften sogar stärker sein. So hängt das Ergebnis nicht am Glück einer einzelnen
       Aufstellung – und nicht am Spieler.
       Als Generator in kleinen Häppchen (gibt nach je 120 Rechenschritten ab), damit die Probe im Hintergrund laufen kann, ohne zu ruckeln. */
    *calSteps(fight, stage, sec, i, share) {
      const mt = AG.Expedition.musterTeam(stage, sec, i);
      // eigener fester Zufall, der über die Häppchen hinweg weiterläuft
      let x = 13;
      const use = fn => { const real = Math.random; Math.random = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
        try { return fn(); } finally { Math.random = real; } };
      const team = form => formSpots(mt.map(m => AG.Sim.makeUnit({ kind: m.id, side: 'hero', r: ROWS - 1, c: 0, stats: Object.assign({}, m.stats), traits: AG.HEROES[m.id].traits, stars: m.st })), form || 0);
      // Feld-Angriffe zielen auf die Standard-Aufstellung – so wie sie im echten Kampf auf die Aufstellung zielen, die beim Öffnen steht
      let aimed = fight;
      const self = this;
      if ((fight.big || []).length) { aimed = this.fightCopy(fight); const g = this.aimSteps(aimed, use(() => team())); while (!use(() => g.next()).done) yield; }
      function* won(k, form) {
        const fo = Object.assign({}, aimed, { mul: (aimed.mul || 1) / k });
        const sim = use(() => new AG.Sim.Sim([...team(form), ...fo.foes.map(f => self.foeUnit(fo, f))]));
        while (!sim.over && sim.time < 90) {
          use(() => { for (let n = 0; n < 120 && !sim.over && sim.time < 90; n++) { sim.step(DT * 2); sim.events.length = 0; } });
          yield;
        }
        return sim.over === 'win';
      }
      const own = formBase(fight);
      return yield* seek((k, n) => won(k, own + n), share, AG.PLAN_K.forms);
    },
    calNeed(fight, stage, sec, i, share) { const g = this.calSteps(fight, stage, sec, i, share); let r; while (!(r = g.next()).done); return r.value; },

    setupFight(quiet) {
      const S = AG.Save.state, run = this.run, fight = this.fight;
      this.phase = 'prep'; run.phase = 'prep'; delete run.snap; delete run.res;
      this.fx = []; this.nums = []; this.shouts = []; this.bigFlash = []; this.embers = []; this.shatter = []; this.flies = []; this.starQ = []; this.sim = null; this.endT = 0; this.resultShown = false;
      this.q('result').hidden = true; this.q('pack').hidden = false;

      const T = this.makeTeams(fight);
      // Großangriffe einmal auf die jetzige Aufstellung richten, danach bleiben sie fest (aim 1: die Zielweise bis 0.9.108). Steht noch
      // nicht die ganze Gruppe auf dem Feld, zählt sie so, wie sie sich von selbst hinstellen würde; ohne Helden wartet das Zielen.
      if ((fight.big || []).length && fight.aim !== 2 && T.heroes.length) {
        const full = T.heroes.filter(h => !h.bench).length >= Math.min(this.teamSize(), T.heroes.length);
        this.aimBigs(fight, full ? T.heroes : this.makeTeams(fight, true).heroes); fight.aim = 2; T.foes = fight.foes.map(f => this.foeUnit(fight, f));
      }
      this.heroes = T.heroes; this.foes = T.foes;
      preload([...new Set(this.heroes.map(skinOf)), ...this.foes.map(f => f.kind), ...later(this.foes)]);
      this.setHeader();
      this.saveFormation();
      this.renderPrep();
      if (!quiet) this.banner(fight.boss ? 'Bosskampf' : fight.elite ? 'Elitekampf' : 'Kampf', run.done.length === 0 ? 'Ziehe deine Helden auf ihre Felder' : fight.name);
      // neue Gegnerrolle: einmal kurz erklären, worauf man auf dem Brett achten muss
      const tut = S.tut;
      // (wartet, bis Laden & Co. zu sind – auch nach dem Laden, wenn der Kampf still neu aufgebaut wird)
      // neuer Kampfplan zuerst (er erklärt seine Rollen mit), sonst eine neue Rolle
      const seen = (tut && tut.seen) || {}, np = fight.plan && !seen['plan_' + fight.plan] ? fight.plan : null;
      const nb = (fight.big || []).some(id => AG.BIG[id] && !seen['big_' + id]);
      const nr = tut && tut.done && (nb ? 'big' : np ? 'plan:' + np : this.foes.map(f => f.role).find(r => r && !seen['role_' + r]));
      if (nr) {
        clearTimeout(this._riT);
        const fid = this.fight, tryIt = (n) => {
          if (this.fight !== fid || this.phase !== 'prep' || !this.active() || n > 200) return;
          if (document.querySelector('.sheet-wrap, .tipbox')) { this._riT = setTimeout(() => tryIt(n + 1), 600); return; }
          if (nr === 'big') this.bigInfo(fight, true, false, np ? () => this.planInfo(np, true) : null);
          else if (nr.startsWith('plan:')) this.planInfo(nr.slice(5), true); else this.roleIntro(nr);
        };
        this._riT = setTimeout(() => tryIt(0), quiet ? 700 : 1700);
      }
      if (!quiet && tut && tut.done && !(tut.seen || {}).pos) setTimeout(() => {
        if (this.phase !== 'prep' || !this.active() || document.querySelector('.sheet-wrap, .tipbox')) return;
        AG.UI.tip(this.q('go'), '<b>Starke Plätze</b><br>Ein goldener Ring zeigt: Der Held steht auf seinem starken Platz. Beim Ziehen leuchten die passenden Felder, Antippen erklärt den Platz.');
        (tut.seen = tut.seen || {}).pos = 1; AG.Save.write();
      }, 2300);
    },

    /* Kampfplan erklären: beim ersten Mal als Einführung (zählt auch seine Rollen als gesehen), sonst per Antippen */
    planInfo(id, intro, stack) {
      if (!stack && document.querySelector('.sheet-wrap')) return;
      if (intro && (this.phase !== 'prep' || !this.active())) return;
      const P = AG.PLANS[id], tut = AG.Save.state.tut, roles = [...new Set(P.roles)];
      if (intro) { tut.seen = tut.seen || {}; tut.seen['plan_' + id] = 1; roles.forEach(r => { tut.seen['role_' + r] = 1; }); AG.Save.write(); }
      const sh = AG.UI.sheet(`
        <div class="fi ri pl">
          <div class="fi-top"><span class="pl-ics n${roles.length}">${roles.map(r => AG.roleIcon(r)).join('')}</span><span class="fi-tx"><small>${intro ? 'Neuer Kampfplan' : 'Kampfplan'}</small><b>${P.name}</b></span></div>
          <p class="ri-tx">${P.text}</p>
          <div class="pl-roles">${roles.map(r => { const R = AG.FOE_ROLES[r]; return `
            <div class="pl-role">${AG.roleIcon(r)}<div><b style="color:${R.color}">${R.name}${P.roles.filter(x => x === r).length > 1 ? ' ×' + P.roles.filter(x => x === r).length : ''}</b><p>${R.short}</p></div></div>`; }).join('')}</div>
          <p class="ri-tip"><b>Tipp:</b> ${P.tip}</p>
          <p class="ri-note">Im Kampfplan sind die Rollenträger zäher und schlagen härter zu\u00a0– die übrigen Gegner sind dafür schwächer.</p>
        </div>
        <div class="hc-btns"><button class="btn primary" data-a="ok">Verstanden</button></div>`, { center: true, cls: 'narrow' });
      sh.el.querySelector('[data-a=ok]').onclick = sh.close;
    },
    /* Wann kommt er? Der Kristallsturm hängt an seinem Panzer: Erst mit dem nächsten Panzer läuft die Uhr wieder */
    bigWhen(B, first) {
      const K = AG.BIG_K;
      return `Zuerst nach ${first}\u00a0s, ${B.arm ? `dann wächst ein neuer Panzer und die Uhr startet neu` : `danach alle ${K.every}\u00a0s`}. Fähigkeiten und Betäubungen werfen die Uhr um ${K.back}\u00a0s zurück.`;
    },
    /* Großangriffe erklären: beim ersten Mal als Einführung (mit der Uhr-Regel), sonst per Antippen. then: läuft nach dem Schließen (z. B. die Einführung eines neuen Kampfplans) */
    bigInfo(fight, intro, stack, then) {
      if (!stack && document.querySelector('.sheet-wrap')) return;
      if (intro && (this.phase !== 'prep' || !this.active())) return;
      const K = AG.BIG_K, tut = AG.Save.state.tut, seen = (tut && tut.seen) || {};
      const list = fight.foes.filter(f => f[7] && AG.BIG[f[7]]).map((f, i) => ({ id: f[7], B: AG.BIG[f[7]], first: K.first + i * K.gap }));
      if (!list.length) return;
      const first = intro && !seen.big, one = list.length === 1 ? list[0] : null, col = x => AG.BIG_KIND[x.B.kind].color;
      if (intro && tut) { tut.seen = tut.seen || {}; tut.seen.big = 1; list.forEach(x => { tut.seen['big_' + x.id] = 1; }); AG.Save.write(); }
      const sh = AG.UI.sheet(`
        <div class="fi ri pl bgi">
          <div class="fi-top"><span class="pl-ics n${list.length}">${list.map(x => AG.bigIcon(x.id)).join('')}</span><span class="fi-tx"><small>${intro ? 'Neu: ' : ''}${one ? 'Großangriff' : 'Großangriffe'}</small><b>${one ? one.B.name : 'Zwei auf einmal'}</b></span></div>
          ${first ? '<p class="ri-tx">Manche Gegner sammeln Kraft für einen Großangriff. Der Ring über ihrem Lebensbalken zählt herunter: Bei 0 schlagen sie zu, danach lädt die Uhr neu.</p>' : ''}
          ${one ? `<p class="ri-tx">${one.B.text}</p>${one.B.tip ? `<p class="ri-tip"><b>Tipp:</b> ${one.B.tip}</p>` : ''}`
            : `<div class="pl-roles">${list.map(x => `
            <div class="pl-role">${AG.bigIcon(x.id)}<div><span class="bgi-h"><b style="color:${col(x)}">${x.B.name}</b><small>zuerst nach ${x.first}\u00a0s</small></span><p>${x.B.text}</p></div></div>`).join('')}</div>`}
          <p class="ri-note">${one ? this.bigWhen(one.B, one.first) : `Danach alle ${K.every}\u00a0s. Fähigkeiten und Betäubungen werfen die Uhr um ${K.back}\u00a0s zurück.`}${one && one.B.arm ? '' : ' Fällt der Gegner, bleibt der Angriff aus.'}</p>
        </div>
        <div class="hc-btns"><button class="btn primary" data-a="ok">Verstanden</button></div>`, { center: true, cls: 'narrow', onClose: then ? () => setTimeout(then, 380) : null });
      sh.el.querySelector('[data-a=ok]').onclick = sh.close;
    },
    roleIntro(id) {
      if (this.phase !== 'prep' || !this.active() || document.querySelector('.sheet-wrap')) return;
      const R = AG.FOE_ROLES[id], tut = AG.Save.state.tut;
      (tut.seen = tut.seen || {})['role_' + id] = 1; AG.Save.write();
      const sh = AG.UI.sheet(`
        <div class="fi ri">
          <div class="fi-top"><span class="ri-ic">${AG.roleIcon(id)}</span><span class="fi-tx"><small>Neue Gegnerrolle</small><b style="color:${R.color}">${R.name}</b></span></div>
          <p class="ri-tx">${R.text}</p>
          <p class="ri-tip"><b>Tipp:</b> ${R.tip}</p>
          <p class="ri-note">${['meuchler', 'rammbock', 'belagerer', 'spiegler', 'sturmrufer', 'sturzflieger', 'strudel', 'seelenbinder'].includes(id) ? 'Was er vorhat, siehst du schon jetzt auf dem Brett – und es ändert sich, während du deine Helden ziehst.' : 'Was er vorhat, siehst du schon jetzt auf dem Brett.'}</p>
        </div>
        <div class="hc-btns"><button class="btn primary" data-a="ok">Verstanden</button></div>`, { center: true, cls: 'narrow' });
      sh.el.querySelector('[data-a=ok]').onclick = sh.close;
    },
    boardHeroes() { return this.heroes.filter(h => !h.bench); },
    /* Positions-Stärke eines Helden (optional auf einem anderen Feld) */
    posOf(u, r = u.r, c = u.c) {
      if (u.bench && r === u.r && c === u.c) return Object.assign(AG.Sim.posInfo(u.kind, -1, -1, []) || {}, { on: false });
      return AG.Sim.posInfo(u.kind, r, c, this.boardHeroes().filter(h => h !== u));
    },

    saveFormation() {
      const army = AG.Expedition.run().army;
      this.heroes.forEach(h => { const a = army.find(x => x.u === h.au); if (a) a.at = h.bench ? null : [h.r, h.c]; });
      AG.Save.write();
    },

    /* Synergien unten links: passt alles in eine Reihe, bleibt es dabei. Sonst zwei Reihen, so aufgeteilt, dass beide möglichst
       gleich lang sind (der Rest wird gestreckt) – nie mehr, denn darüber liegen die Medaillons des Rucksacks. */
    layTraits() {
      const el = this.q('bottom'), box = el.firstElementChild, one = box.firstElementChild, B = [...one.children], G = 4;
      el.classList.remove('eng');
      if (B.length < 2) return;
      const best = () => {
        const w = B.map(b => b.getBoundingClientRect().width), max = el.getBoundingClientRect().width + .5;
        if (w.reduce((a, x) => a + x + G, -G) <= max) return { m: 0, ok: true };
        // Das erste (stärkste) Schild steht immer oben. Nur erfüllte Synergien lassen sich strecken: Die kürzere Reihe soll eine haben.
        const on = B.map(b => b.classList.contains('on'));
        let m = 0, len = 0, cost = 1e9;
        for (let i = 2; i < 1 << w.length; i += 2) {
          let a = -G, b = -G, oa = false, ob = false;
          w.forEach((x, k) => { if (i >> k & 1) { b += x + G; ob = ob || on[k]; } else { a += x + G; oa = oa || on[k]; } });
          const L = Math.max(a, b), c = L + (L > max ? 1000 : 0) + (Math.abs(a - b) > .6 && !(a < b ? oa : ob) ? 200 : 0);
          if (c < cost - .5) { cost = c; len = L; m = i; }
        }
        return { m, ok: len <= max };
      };
      let p = best();
      if (!p.ok) { el.classList.add('eng'); p = best(); }
      if (!p.m) return;
      const two = document.createElement('div');
      B.forEach((b, k) => { if (p.m >> k & 1) two.appendChild(b); });
      box.appendChild(two);
    },

    renderPrep() {
      const n = this.boardHeroes().length, max = this.teamSize(), prep = this.phase === 'prep';
      this.el.classList.toggle('is-prep', prep);
      const traits = AG.Sim.traitCounts(this.boardHeroes().map(h => h.kind));
      this.q('bottom').innerHTML = `<div class="bx-tbox"><div>${traits.map(t => {
        const T = AG.TRAITS[t.id];
        return `<button class="bx-trait ${t.on ? 'on' : ''} ${t.tier > 1 ? 'tier2' : ''}" style="--c:${T.color}" data-t="${t.id}" data-n="${t.n}">
          <i>${t.next ? t.n + '/' + t.next : t.n}</i><span>${T.name}</span></button>`; }).join('')}</div></div>`;
      this.layTraits();
      this.q('bottom').querySelectorAll('.bx-trait').forEach(b => b.onclick = () => {
        const T = AG.TRAITS[b.dataset.t];
        AG.UI.toast(AG.Sim.traitInfo(b.dataset.t, +b.dataset.n || 0));
      });
      this.q('count').textContent = `Feld ${n}/${max}`;
      // Hinweis, wenn noch Plätze frei sind und Helden auf der Bank warten
      this.q('go').classList.toggle('room', prep && n < max && this.benchList().length > 0);
      this.q('coins').textContent = AG.Expedition.run().coins;
      this.renderPack();
      this.fit();
    },

    start() {
      if (!this.boardHeroes().length) return AG.UI.toast('Stelle mindestens einen Helden auf.');
      this.phase = 'fight';
      this.sim = new AG.Sim.Sim([...this.boardHeroes(), ...this.foes]);
      this.trackPack();
      this.run.phase = 'fight'; this.run.intBase = this.run.coins; this.persist(); this.saveT = 0;
      this.renderPrep();
      this.banner('Kampf!', '', true);
    },

    banner(big, small, quick) {
      const b = this.q('banner');
      const fast = quick && !small && this.speed === 2;   // „Kampf!“ bei 2×: schneller weg, sonst läge es über dem halben Kampf
      this._banT = performance.now() + (fast ? 750 : quick ? 1100 : 2000);
      b.innerHTML = `<div class="bt-banner-in"><b>${big}</b>${small ? `<span>${small}</span>` : ''}</div>`;
      b.classList.remove('show', 'quick', 'fast'); void b.offsetWidth;
      b.classList.add('show'); if (quick) b.classList.add(fast ? 'fast' : 'quick');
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
        if (!hit) {
          // Gegner antippen: Karte mit Werten und Eigenschaften
          const f = this.foes.slice().reverse().find(h => { const b = h._box; return h.alive && b && p.x >= b.x0 && p.x <= b.x1 && p.y >= b.y0 && p.y <= b.y1; });
          if (f) this.foeTap = { u: f, x: p.x, y: p.y };
          return;
        }
        cv.setPointerCapture(e.pointerId);
        this.drag = { u: hit, x: p.x, y: p.y, dx: hit._foot.x - p.x, dy: hit._foot.y - p.y, moved: false, sx: p.x, sy: p.y };
        const a = this.armyOf(hit);
        this.q('sellv').innerHTML = a ? `+${AG.Expedition.sellValue(a)} ${AG.icon('i-star')}` : '';
      });
      cv.addEventListener('pointermove', e => {
        if (!this.drag) return;
        const p = pos(e);
        this.drag.x = p.x; this.drag.y = p.y;
        if (!this.drag.moved && Math.hypot(p.x - this.drag.sx, p.y - this.drag.sy) > 6) {
          this.drag.moved = true; this.el.classList.add('dragging');
        }
        const sz = this.q('sell').getBoundingClientRect();
        this.drag.sell = e.clientY >= sz.top && e.clientY <= sz.bottom && e.clientX >= sz.left && e.clientX <= sz.right;
        this.q('sell').classList.toggle('hot', this.drag.sell);
        this.drag.drop = this.drag.sell ? null : this.dropAt(p.x + this.drag.dx, p.y + this.drag.dy);
      });
      const end = e => {
        const ft = this.foeTap; this.foeTap = null;
        if (ft) { const p = pos(e); if (Math.hypot(p.x - ft.x, p.y - ft.y) < 10) this.foeInfo(ft.u); return; }
        const d = this.drag; this.drag = null;
        this.el.classList.remove('dragging'); this.q('sell').classList.remove('hot');
        if (!d) return;
        if (!d.moved) return this.info(d.u);
        if (d.sell) return this.sell(d.u);
        if (d.drop) this.place(d.u, d.drop);
      };
      cv.addEventListener('pointerup', end);
      cv.addEventListener('pointercancel', () => { this.drag = null; this.el.classList.remove('dragging'); });
    },

    dropAt(x, y) {
      let best = null, bd = 1e9;
      for (let r = HERO_ROW; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const t = this.tile(r, c), d = Math.hypot(t.x - x, (t.y - y) * 1.3);
        if (d < bd && d < t.tw * 0.85) { bd = d; best = { r, c }; }
      }
      for (let i = 0; i < BENCH_N; i++) {
        const s = this.benchSlot(i), d = Math.hypot(s.x - x, s.y - y);
        if (d < bd && d < s.tw * 0.9) { bd = d; best = { bench: true, i }; }
      }
      return best;
    },

    benchList() { return this.heroes.filter(h => h.bench); },
    /* Ein Held vom Feld (u) über einer besetzten Mulde: Mit wem tauscht er den Platz? */
    benchSwap(u, drop) { return drop && drop.bench && !u.bench ? this.benchList()[drop.i] || null : null; },

    place(u, drop) {
      if (drop.bench) {
        if (u.bench) return;
        const other = this.benchSwap(u, drop);
        if (other) {
          other.bench = false; other.r = u.r; other.c = u.c; other.px = u.c; other.py = u.r;
          this.fx.push({ name: 'impact', r: u.r, c: u.c, h: 0.05, s: 0.5, dur: 0.28, t: 0 });
        } else if (this.boardHeroes().length <= 1) return AG.UI.toast('Mindestens ein Held muss kämpfen.');
        else if (this.benchList().length >= BENCH_N) return AG.UI.toast('Die Bank ist voll.');
        u.bench = true;
      } else {
        const other = this.heroes.find(h => !h.bench && h !== u && h.r === drop.r && h.c === drop.c);
        if (other) {
          if (u.bench) { other.bench = true; }
          else { other.r = u.r; other.c = u.c; other.px = other.c; other.py = other.r; }
        } else if (u.bench && this.boardHeroes().length >= this.teamSize()) {
          return AG.UI.toast(this.run.daily ? `Höchstens ${this.teamSize()} Helden aufs Feld.` : `Höchstens ${this.teamSize()} Helden – baue die Gildenhalle aus für mehr.`);
        }
        u.bench = false; u.r = drop.r; u.c = drop.c; u.px = u.c; u.py = u.r;
        this.fx.push({ name: 'impact', r: u.r, c: u.c, h: 0.05, s: 0.5, dur: 0.28, t: 0 });
      }
      this.saveFormation();
      this.regear(this.heroes);
      this.renderPrep();
    },

    armyOf(u) { return u && AG.Expedition.run().army.find(x => x.u === u.au); },

    sell(u) {
      const E = AG.Expedition;
      if (E.run().daily === 'n') return AG.UI.toast('In dieser Prüfung bleibt die Truppe zusammen.');
      if (E.run().army.length <= 1) return AG.UI.toast('Mindestens ein Held muss bleiben.');
      const v = E.sell(u.au);
      if (!v) return;
      AG.UI.toast(`<b>${AG.HEROES[u.kind].name}</b> verkauft · +${v} Sternfunken`);
      this.setupFight(true);
    },

    /* Was der Held aus dem Rucksack bekommt (oder warum gerade nichts): Bilder seiner gepackten Stücke und der Fundstücke, die für ihn
       wirken, darunter in einer Zahl, was das zusammen bringt. Die Werte jedes Stücks zeigt ein Tipp auf sein Bild. */
    packLine(u) {
      const E = AG.Expedition, r = E.run(), a = this.armyOf(u);
      if (!a || !E.packOpen(r)) return '';
      const mine = E.packOf(a.id, r), H = AG.HEROES[a.id];
      if (!mine.length) return `<div class="hc-pack"><b>Rucksack</b><span>Für ${H.name} ist noch nichts gepackt.</span></div>`;
      const field = this.heroes.filter(h => !h.bench).map(h => this.armyOf(h)).filter(Boolean), on = E.wearer(a.id, field) === a;
      // dazu die Fundstücke, die in seinen Stücken stecken oder eins davon berühren (nur solange er selbst der Träger ist)
      const finds = E.packBoosts(a, field, r), n = mine.length + finds.length;
      const gain = Math.round((AG.heroPower(a.id, null, E.packItems(a, field, r), a.st) / AG.heroPower(a.id, null, [], a.st) - 1) * 100);
      const st = `<span class="${gain < 0 ? 'neg' : 'up'}">${gain < 0 ? '−' : '+'}${Math.abs(gain)}\u00a0% Kampfkraft</span> · Bild antippen zeigt die Werte`;
      // Stücke mit Sternfeld tragen ihre Sternmarke: golden = erfüllt, blass = wartet
      const lv = E.starLevels(r), mark = g => g.h && E.starsOn() && AG.STAR.count(g.id) ? `<i class="hc-sm${lv.get(g.k) ? ' on' : ''}"><svg viewBox="0 0 24 24"><path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.8 5.9 21.1l1.2-6.9-5-4.8 6.9-.9z"/></svg></i>` : '';
      const pics = [...mine, ...finds].map(g => `<button data-g="${g.k}" ${g.h ? '' : `data-f="${g.id}" `}class="${g.h ? '' : (AG.FINDS[g.id].glanz ? 'find glanz' : AG.FINDS[g.id].kri ? 'find kri' : 'find') + (AG.famsOf(g.id).length ? ' fam' : '')}" style="--r:${AG.pcolor(g.id)};${AG.famVars(g.id)}" aria-label="${AG.pdef(g.id).name.replace(/\u00ad/g, '')}">${AG.icon(AG.pdef(g.id).icon)}${mark(g)}</button>`).join('');
      return `<div class="hc-pack ${on ? 'on' : 'rest'}"><b>Rucksack <em>· ${on ? 'wirkt' : 'ruht'}</em></b><span class="pics${n > 8 ? ' many' : ''}" style="--n:${n}">${pics}</span>
        <span>${on ? st : u.bench ? 'Die Ausrüstung wirkt nur auf dem Feld.' : 'Bei zwei gleichen Helden wirkt sie nur für den stärkeren.'}</span></div>`;
    },

    /* Antippen: Heldenkarte mit Werten, Fähigkeit und Verkaufen */
    info(u) {
      if (u.side !== 'hero') return;
      const H = AG.HEROES[u.kind], a = this.armyOf(u), E = AG.Expedition;
      const st = u.stats || AG.Expedition.unitStats({ id: u.kind, st: u.stars }), pos = this.posOf(u);
      // die Fundstücke, die für ihn wirken (mit ihrem Stand, für den Tipp)
      const finds = a && E.packOpen(E.run()) ? E.packBoosts(a, this.heroes.filter(h => !h.bench).map(h => this.armyOf(h)).filter(Boolean), E.run()) : [];
      const fixed = this.run.daily === 'n';
      const sh = AG.UI.heroSheet(`
        ${AG.UI.heroCard(u.kind, u.stars, st, this.boardHeroes().map(h => h.kind), `${this.answerLine(H)}
            ${this.packLine(u)}
            ${pos ? `<div class="hc-pos${pos.on ? ' on' : ''}"><b>${pos.name} <em>· ${pos.on ? 'aktiv' : 'nicht aktiv'}</em></b><span>${pos.adj ? 'Steht ' : 'In der '}${pos.where}: ${pos.text}</span></div>` : ''}`)}
        ${this.phase === 'prep' && a && !fixed ? `<div class="hc-btns"><button class="btn ghost" data-a="sell">Verkaufen <small>+${E.sellValue(a)} ${AG.icon('i-star')}</small></button>
          <button class="btn primary" data-a="ok">Schließen</button></div>` : `<div class="hc-btns"><button class="btn primary" data-a="ok">Schließen</button></div>`}`);
      sh.el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => AG.UI.toast(AG.Sim.traitInfo(b.dataset.t, +b.dataset.n || 0)));
      // ein gepacktes Stück antippen: Name, Werte und Kniff
      sh.el.querySelectorAll('.hc-pack [data-g]').forEach(b => b.onclick = () => {
        const k = +b.dataset.g, id = b.dataset.f, g = E.piece(k), on = b.closest('.hc-pack').classList.contains('on');
        // ein Fundstück: liegt es im Rucksack, oder steckt es seit dem Vereinen in einem Stück?
        if (id) return AG.Info.open(b, this.findHtml(this.findList(true).find(m => m.k === k && m.id === id) || { k, id, us: [u], st: finds.find(x => x.k === k && x.id === id) || { id, s: 1 } }, true));
        if (g && AG.ITEMS[g.id]) AG.Info.open(b, this.gearHtml(g, on));
      });
      sh.el.querySelector('[data-a=ok]').onclick = sh.close;
      const sb = sh.el.querySelector('[data-a=sell]');
      if (sb) sb.onclick = () => { sh.close(); this.sell(u); };
    },

    /* Antwort der Heldenklasse auf Gegnerrollen (nur, wenn eine passende Rolle im Kampf steht) */
    answerLine(H) {
      const on = this.foes.filter(f => f.alive);
      return AG.UI.heroAnswer(H, on.map(f => f.role), on.filter(f => !f.boss).map(f => f.big));
    },

    /* Antippen eines Gegners: Werte und Eigenschaften */
    foeInfo(u, fight = this.fight) {
      const C = AG.COMBAT[u.kind], name = u.leader ? fight.name : AG.ENEMIES[u.kind].name;
      const tag = u.boss ? (u.leader ? 'Anführer' : 'Boss') : u.elite ? 'Elite' : u.summoned ? 'Scherge' : 'Gegner';
      // Zeilen: Spiegelbild/Echo, angeborene Fähigkeit, Fähigkeit mit Mana (Bosse, Spiegelbilder), Eigenschaften
      const V = AG.VARIANT[u.kind], ab = u.ab || C.ab, Sk = u.skill && AG.SKILLS[u.skill];
      const row = (icon, col, name, text, tip) => `<div class="fi-a">${icon}<span><b style="color:${col}">${name}</b>${text}${tip ? `<em>${tip}</em>` : ''}</span></div>`;
      const fa = id => row(AG.abilIcon(id), AG.FOE_ABIL[id].color, AG.FOE_ABIL[id].name, AG.FOE_ABIL[id].text, AG.FOE_ABIL[id].tip);
      const RL = u.role && AG.FOE_ROLES[u.role], BG = u.big && AG.BIG[u.big], BK = AG.BIG_K;
      const rows = [
        ...(BG ? [row(AG.bigIcon(u.big), AG.BIG_KIND[BG.kind].color, BG.name, BG.text, this.bigWhen(BG, u.bigFirst || BK.first))] : []),
        ...(RL ? [row(AG.roleIcon(u.role), RL.color, RL.name, RL.text, RL.tip)] : []),
        ...(V ? [fa(V.type)] : []),
        ...(ab && AG.FOE_ABIL[ab] ? [fa(ab)] : []),
        ...(Sk ? [row(`<span class="afx" style="--a:#d99a2b"><svg viewBox="0 0 24 24"><path d="M12 1.5 14.6 9H22l-6 4.6 2.3 7.4L12 16.5 5.7 21 8 13.6 2 9h7.4z"/></svg></span>`, '#d99a2b', Sk.name, Sk.desc)] : []),
        ...(u.aff || []).map(a => row(AG.affixIcon(a), AG.AFFIX[a].color, AG.AFFIX[a].name, AG.AFFIX[a].text, AG.AFFIX[a].tip))
      ];
      const sh = AG.UI.sheet(`
        <div class="fi">
          <div class="fi-top"><span class="fi-pic${u.boss || u.elite ? ' el' : ''}"><img class="${AG.unitCls(u.kind).trim()}" src="assets/units/${skinOf(u)}_idle.webp" alt=""></span>
            <span class="fi-tx"><small>${tag}</small><b>${name}</b></span></div>
          <div class="hc-stats"><span><b>${Math.round(u.maxHp)}</b>Leben</span><span><b>${Math.round(u.atk)}</b>Angriff</span><span><b>${Math.round(u.def)}</b>Rüstung</span><span><b>${C.range > 1 ? C.range : 'Nah'}</b>Reichweite</span></div>
          ${rows.length ? `<div class="fi-aff">${rows.join('')}</div>` : `<p class="fi-none">Keine besonderen Eigenschaften.</p>`}
        </div>
        <div class="hc-btns"><button class="btn primary" data-a="ok">Schließen</button></div>`, { center: true, cls: 'narrow' });
      sh.el.querySelector('[data-a=ok]').onclick = sh.close;
    },

    /* ---------- Ablauf ---------- */
    /* real: echte Sekunden seit dem letzten Bild · dt: Kampfsekunden · rdt: für alles, was man lesen oder erkennen soll */
    update(real) {
      const pace = this.phase === 'fight' ? PACE * this.speed : 1, dt = real * pace, rdt = real * Math.min(pace, READ);
      this.clock += rdt;
      this.shake = Math.max(0, this.shake - rdt * 14);
      if (this.sim) {
        let rem = dt;
        while (rem > 1e-6) { const s = Math.min(rem, DT * 2); this.sim.step(s); rem -= s; }
        for (const e of this.sim.events) this.onEvent(e);
        this.sim.events.length = 0;
        if (this.sim.over && this.phase === 'fight') { this.phase = 'end'; this.endT = 0; }
        if (this.phase === 'fight' && (this.saveT = (this.saveT || 0) + real) > 1) { this.saveT = 0; this.persist(); }
      } else {
        // Vorbereitung: nur Atmen
        [...this.heroes, ...this.foes].forEach(u => { if (u.anim) { u.anim.t += dt; if (u.anim.t > u.anim.dur) u.anim = null; } });
      }
      if (this.phase === 'end') {
        this.endT += dt;
        if (this.endT > 1.4 && !this.resultShown) { this.resultShown = true; this.finish(this.sim.over); }
      }
      this.fx = this.fx.filter(f => (f.t += rdt) < f.dur);
      this.bigFlash = this.bigFlash.filter(f => (f.t += rdt) < f.dur);
      if (this.shatter.length) this.shatter = this.shatter.filter(f => (f.t += rdt) < f.dur);
      if (this.flies.length) this.flies = this.flies.filter(f => (f.t += rdt) < f.dur);
      // Großangriff: die angezeigte Uhr gleitet der echten nach (beim Stören dreht der Ring sichtbar zurück)
      for (const u of this.foes) if (u.bigT != null) {
        u._bigShow = u._bigShow == null || u.bigT < u._bigShow ? u.bigT : u._bigShow + (u.bigT - u._bigShow) * Math.min(1, dt * 9);
        if (u._bigFx && (u._bigFx.t += rdt) > 0.9) u._bigFx = null;
      }
      this.stepZones(dt);
      this.nums = this.nums.filter(n => (n.t += rdt) < (n.life || 1));
      if (this.starQ.length && performance.now() >= this._banT) this.starQ.splice(0).forEach(e => e.t === 'find' ? this.onFind(e, true) : this.onStar(e, true));
      this.shouts = this.shouts.filter(n => (n.t += rdt) < 1.3);
      this.layNums(rdt);
      if (this.bossU) {
        const b = this.bossU;
        // nur bei Änderung anfassen – sonst rechnet der Browser jedes Bild das Layout neu
        const hp = Math.round(b.hp / b.maxHp * 400) / 4, shd = Math.round(Math.min(100, b.shield / b.maxHp * 100) * 4) / 4;
        if (hp !== this._bossHp) { this._bossHp = hp; this.q('bosshp').style.transform = `scaleX(${hp / 100})`; }
        // Gift am Boss: der violette Teil am Ende seines Lebens (siehe poiPart)
        const po = Math.round(this.poiPart(b) * 400) / 4, pk = po ? hp + '/' + po : 0;
        if (pk !== this._bossPo) { this._bossPo = pk; this.q('bosspo').style.transform = `translateX(${Math.max(0, hp - po)}%) scaleX(${Math.min(hp, po) / 100})`; }
        if (shd !== this._bossSh) { this._bossSh = shd; this.q('bosssh').style.transform = `scaleX(${shd / 100})`; this.q('bosssh').classList.toggle('kr', b.bigArm > 0); }
      }
    },

    onEvent(e) {
      if (e.t === 'fx') this.fx.push(Object.assign({ t: 0 }, e));
      else if (e.t === 'dmg') {
        const u = e.u;
        this.addNum(u, e.v, u.side === 'hero' ? 'hurt' : 'dmg', e.crit, e.star != null ? this.starPic(e.src, e.star) || this.starPic(u, e.star) : null);
        if (e.src && e.src.boss) this.shake = Math.max(this.shake, 3);
      } else if (e.t === 'star') this.onStar(e);
      else if (e.t === 'find') this.onFind(e);
      else if (e.t === 'link') this.onLink(e);
      else if (e.t === 'fly') this.flies.push({ t: 0, dur: FLY[e.kind].dur, kind: e.kind, u: e.u, to: e.to, r: e.u.py, c: e.u.px, tr: e.to.py, tc: e.to.px, k: Math.random() * 2 - 1 });
      else if (e.t === 'heal') this.addNum(e.u, e.v, 'heal', false);
      else if (e.t === 'shake') this.shake = Math.max(this.shake, Math.min(4, e.v * 0.6));
      else if (e.t === 'shout') { this.shouts = this.shouts.filter(s => s.u !== e.u); this.shouts.push({ u: e.u, text: e.text, t: 0, col: e.col, big: e.big }); }
      else if (e.t === 'disturb') e.u._bigFx = { t: 0, v: e.v };
      else if (e.t === 'bighit') this.onBigHit(e);
      else if (e.t === 'armor') {
        // Kristallpanzer: wächst neu, zerbricht oder entlädt sich
        const u = e.u;
        if (e.broke || e.storm) this.shatter.push({ t: 0, dur: e.storm ? 0.95 : 0.75, storm: e.storm, r: u.py, c: u.px, H: this.unitH(u, this.tile(u.py, u.px)) }); else u._armT = this.clock;
      }
      else if (e.t === 'steal') {
        // Dieb entkommen: Sternfunken sind weg (auch die Zinsen rechnen ab dem neuen Stand)
        const run = AG.Expedition.run();
        if (run) { run.coins = Math.max(0, run.coins - e.n); run.intBase = Math.min(run.intBase != null ? run.intBase : run.coins, run.coins); this.q('coins').textContent = run.coins; this.persist(); }
      }
      else if (e.t === 'rage') this.banner('Raserei', 'Alle schlagen härter zu', true);
      else if (e.t === 'spawn') { this.foes.push(e.u); preload([e.u.kind]); }
      else if (e.t === 'transform') { preload([e.u.kind]); this.banner(AG.ENEMIES[e.u.kind].name, 'Die zweite Gestalt erwacht', true); }
      else if (e.t === 'ko') this.fx.push({ name: 'impact', r: e.u.py, c: e.u.px, h: 0.1, s: 0.8, dur: 0.4, t: 0 });
    },

    /* Zahlen ruhig halten: kurz aufeinanderfolgende normale Treffer (oder Heilungen) am selben Ziel
       werden zu einer Zahl zusammengezählt; Krits stehen immer für sich und leben etwas länger */
    addNum(u, v, kind, crit, pic) {
      if (!v) return;
      // Winzige Heilungen sammeln, bis sie der Rede wert sind (sonst flackern +2, +3 …)
      if (kind === 'heal' && !pic) { u._healPend = (u._healPend || 0) + v; if (u._healPend < Math.max(6, u.maxHp * 0.03)) return; v = Math.round(u._healPend); u._healPend = 0; }
      if (!crit) {
        const n = this.nums.find(x => x.u === u && x.kind === kind && !x.crit && x.t < 0.3 && (x.pic || null) === (pic || null));
        if (n) { if (kind !== 'word') n.v += v; return; }
      }
      const word = kind === 'word';
      this.nums.push({ u, r: u.py, c: u.px, v, crit, t: pic ? -Math.max(this.starWait(u), this.flyWait(u, kind)) : 0, life: crit || pic ? 1.05 : 0.85, kind, pic,
        jx: word || pic && kind !== 'dmg' && kind !== 'hurt' ? 0 : kind === 'heal' ? 0.25 : (Math.random() - 0.5) * 0.3 });
    },

    /* ---------- Rucksack-Leiste: je Fundstück, das im Kampf auslöst, und je erfülltem Sternfeld ein Medaillon ---------- */
    /* Reihenfolge der Helden in Leiste und Bilanz: nach ihrem Platz in der Aufstellung (vordere Reihe zuerst, von links) */
    heroPos(u) { const a = this.armyOf(u); return a && a.at ? a.at[0] * 10 + a.at[1] : 99; },
    /* Die Fundstücke, die für Helden auf dem Feld wirken – je Fundstück ein Eintrag, auch wenn es mehrere Helden stärkt.
       Ohne all nur die mit Medaillon (AG.FINDS[..].med: Sie lösen im Kampf aus), mit all jedes, auch die eingefassten (Bilanz).
       Reihenfolge wie im Rucksack (zeilenweise von oben links), die Helden je Fundstück wie in der Aufstellung.
       → [{ find: 1, k, id, st: Stand { id, k, s, n, gr, set }, us: [Helden] }] */
    findList(all) {
      const E = AG.Expedition, r = this.run, by = new Map();
      if (!E.packOn(r)) return [];
      const hs = this.heroes.filter(u => !u.bench && this.armyOf(u)).sort((a, b) => this.heroPos(a) - this.heroPos(b) || a.uid - b.uid), field = hs.map(u => this.armyOf(u));
      hs.forEach(u => E.packBoosts(this.armyOf(u), field, r).forEach(f => {
        if (!all && !AG.FINDS[f.id].med) return;
        const key = (f.set ? 's' : 'f') + f.k;
        if (!by.has(key)) by.set(key, { find: 1, k: f.k, id: f.id, st: f, us: [] });
        by.get(key).us.push(u);
      }));
      const at = k => { const p = r.pack.it.find(x => x.k === k); return p ? p.y * 10 + p.x : 999; };
      return [...by.values()].sort((a, b) => at(a.k) - at(b.k) || a.k - b.k);
    },
    /* Die wachen Sternfelder der Helden auf dem Feld in der Reihenfolge der Leiste: Träger nach ihrem Platz in der Aufstellung
       (vordere Reihe zuerst, von links), je Träger seine Stücke in der Reihenfolge der Ausrüstungsplätze → [{ u, k, s, id }] */
    starList() {
      const slot = id => AG.GEAR_SLOTS.indexOf(AG.ITEMS[id].type), out = [];
      this.heroes.filter(u => !u.bench && u.sf).sort((a, b) => this.heroPos(a) - this.heroPos(b) || a.uid - b.uid).forEach(u =>
        Object.keys(u.sf).map(k => ({ u, k: +k, s: u.sf[k], id: u.sf[k].id })).sort((a, b) => slot(a.id) - slot(b.id) || a.k - b.k).forEach(m => out.push(m)));
      return out;
    },
    /* Leiste und Bilanz: links die Fundstücke (sie gehören der Gruppe), dann die Sternfelder Held für Held */
    medList(all) { return [...this.findList(all), ...this.starList()]; },
    /* Bis acht Medaillons 40 px, bis zehn 32 px in einer Reihe. Mehr liegen in zwei gleich langen Reihen (bis zwanzig 32 px, bis
       vierundzwanzig 28 px, sonst 24 px) – immer mittig und auf ganzen Pixeln. */
    renderPack() {
      const el = this.q('pack'), L = this.phase === 'done' ? [] : this.medList(), n = L.length;
      const [D, gap] = n <= 8 ? [40, 7] : n <= 20 ? [32, 5] : n <= 24 ? [28, 4] : [24, 3], rows = n <= 10 ? 1 : 2, per = Math.ceil(n / rows), H = rows * D + (rows - 1) * (gap + 1);
      this.medOff();
      el.className = 'rk' + (D < 40 ? ' s' + D : ''); el.style.gap = `${gap + 1}px ${gap}px`; el.style.height = H + 'px';
      this.packW = per * D + (per - 1) * gap; this.packH = H; el.style.width = this.packW + 'px';
      el.innerHTML = L.map(m => { if (m.find) return AG.medal({ id: m.id, hs: m.us.map(u => u.kind), D, k: m.k });
        const f = AG.STAR.fx(m.id, m.s.lv); return AG.medal({ id: m.id, h: m.u.kind, D, k: m.k, n: AG.STAR.ring(f) === 'seg' ? f.n : 0 }); }).join('');
      this.meds = L.map((m, i) => { if (m.find) return Object.assign(m, { el: el.children[i], fire: 0 });
        const f = AG.STAR.fx(m.id, m.s.lv); return Object.assign(m, { el: el.children[i], f, ring: AG.STAR.ring(f), fire: 0 }); });
      this.meds.forEach((m, i) => {
        const row = Math.floor(i / per), inRow = row < rows - 1 ? per : n - per * (rows - 1);   // Mitte des Medaillons in der Leiste (für die Funken der Ketten)
        m.at = [(per - inRow) * (D + gap) / 2 + (i % per) * (D + gap) + D / 2, row * (D + gap + 1) + D / 2];
        img(AG.iconSrc(AG.pdef(m.id).icon));   // für die Zahl mit Bild
        m.el.addEventListener('pointerdown', () => { m.was = this.medSel === m; });
        m.el.onclick = () => { if (!m.was) this.medTip(m); };
      });
      this.layPack(); this.syncPack(); this.packHint();
    },
    /* Das erste Medaillon eines Fundstücks und das erste eines Sternfelds: je einmal kurz sagen, was es zeigt (wartet, bis Schriftzug,
       Einführungen und Laden weg sind). Liegen beide zum ersten Mal da, kommt das Fundstück zuerst, das Sternfeld im nächsten Kampf. */
    PACK_HINT: {
      rkF: '<b>Der Rucksack kämpft mit</b><br>Fundstücke, die im Kampf auslösen, liegen hier.<br>Die Ringfarben zeigen, für wen. Antippen erklärt es.',
      wald: '<b>Der Rucksack kämpft mit</b><br>Fundstücke, die im Kampf auslösen, liegen hier.<br>Ist der Ring voll, sind sie bereit. Antippen erklärt es.',
      rk: '<b>Der Rucksack kämpft mit</b><br>Jedes erfüllte Sternfeld liegt hier als Medaillon.<br>Der Ring zeigt, wann es auslöst. Antippen erklärt es.'
    },
    packHint() {
      const tut = AG.Save.state.tut, key = m => m.find ? 'rkF' : 'rk', next = () => (this.meds || []).find(m => !(tut.seen || {})[key(m)]);
      if (this._rkT || this.phase !== 'prep' || !tut || !tut.done || !next()) return;
      const tryIt = n => {
        this._rkT = 0;
        const m = next();
        if (this.phase !== 'prep' || !this.active() || n > 200 || !m) return;
        if (document.querySelector('.sheet-wrap, .tipbox') || performance.now() < (this._banT || 0) + 300) { this._rkT = setTimeout(() => tryIt(n + 1), 600); return; }
        AG.UI.tip(m.el, this.PACK_HINT[m.find && AG.Expedition.waldOn(this.run) ? 'wald' : key(m)], 'rk-tip');
        (tut.seen = tut.seen || {})[key(m)] = 1; AG.Save.write();
      };
      this._rkT = setTimeout(() => tryIt(0), 900);
    },
    layPack() {
      const el = this.el && this.q('pack');
      if (!el) return;
      el.style.left = Math.round((this.W - (this.packW || 0)) / 2) + 'px';
      el.style.top = Math.round(this.oy + 1643 * this.k + 20 - (this.packH || 40) / 2 - ((this.packH || 40) > 40 ? 3 : 0)) + 'px';   // immer auf derselben Mittellinie
    },
    /* Stand jedes Medaillons nachführen: Zählwerk, Uhr oder Mana als Ring; bereit · verbraucht · löst gerade aus */
    syncPack() {
      const M = this.meds;
      if (!M || !M.length) return;
      const sim = this.sim, T = sim ? sim.time : 0;
      for (const m of M) {
        if (m.find) { this.syncFind(m, sim, T); continue; }
        const u = m.u, s = m.s, f = m.f;
        let p = 1, st = 'ready';
        if (m.ring === 'seg') { p = Math.min(f.n, s.n); st = p >= f.n ? 'ready' : ''; }
        else if (m.ring === 'time') {
          // Schildwall: Solange er steht, läuft der Ring golden ab; danach lädt er neu
          const wall = f.t === 'block' && u.sfWK === m.k ? u.sfWT - T : 0;
          if (wall > 0) { p = wall / f.dur; st = 'ready'; }
          else { p = sim ? 1 - Math.max(0, s.cd) / (f.t === 'block' ? f.every - f.dur : f.every) : 0; st = sim && s.cd <= 0 ? 'ready' : ''; }
        }
        else if (m.ring === 'mana') { p = u.maxMana ? u.mana / u.maxMana : 0; st = p >= 1 ? 'ready' : ''; }
        else if (m.ring === 'once') { if (s.used) { p = 0; st = 'spent'; } }
        else if (m.ring === 'start' && s.used) { const left = u.sfHK === m.k ? u.sfHT - T : 0; p = left > 0 ? left / f.dur : 0; st = left > 0 ? 'ready' : 'spent'; }
        if (sim && !u.alive) st = 'spent';
        if (m.fire > this.clock) st = st && st !== 'spent' ? st + ' fire' : 'fire';
        AG.medalSet(m.el, p, st, s.c - (m.lag || 0));
      }
      // angetipptes Medaillon: Ertrag und Markierung des Trägers laufen mit, bis der Tipp zugeht
      const S = this.medSel;
      if (!S) return;
      if (AG.UI._tip !== S.tip) return this.medOff();
      const v = this.medGain(S);
      if (v !== S.gain) { S.gain = v; const e = S.tip.t.querySelector('.if-g'); if (e) e.innerHTML = v; }
      // In der Pause ist die Kampffläche abgedunkelt: Dann liegt der Ring auf einer eigenen kleinen Fläche darüber (sonst zeichnet ihn
      // drawShadow) – bei einem Fundstück unter jedem Helden, für den es wirkt
      const us = this.userPaused ? this.medHeroes(S).filter(u => !sim || u.alive) : [];
      us.forEach((u, i) => { const cv = this.hlAt(i); this.drawHl(cv, u); if (cv.hidden) cv.hidden = false; });
      this.hlAll().forEach((cv, i) => { if (i >= us.length && !cv.hidden) cv.hidden = true; });
    },
    /* Die Helden hinter einem Medaillon: der Träger des Sternfelds bzw. alle, für die das Fundstück wirkt */
    medHeroes(m) { return m.find ? m.us : [m.u]; },
    /* Die i-te kleine Fläche für den goldenen Ring in der Pause (die erste steht im Kampfbild, weitere kommen bei Bedarf dazu) */
    hlAll() { const first = this.q('packhl'); if (!this.hls || this.hls[0] !== first) this.hls = [first]; return this.hls; },
    hlAt(i) {
      const L = this.hlAll();
      while (L.length <= i) { const cv = L[0].cloneNode(false); cv.removeAttribute('data-b'); cv.hidden = true; L[L.length - 1].after(cv); L.push(cv); }
      return L[i];
    },
    /* Fundstück-Medaillon: je Held ein Ringstück. Es leuchtet, solange die Wirkung für ihn bereit ist oder läuft:
       Moosherz und Bernsteintropfen bis sie verbraucht sind, das Wächterauge nach seinen übrigen Ladungen, das Jagdhorn läuft ab.
       Beim Kristall ist der ganze Ring eine Uhr (krParts). */
    findPart(m, u, sim, T) {
      const s = u.fd && u.fd[m.k];
      if (!s || (sim && !u.alive)) return 0;
      if (s.ward) return Math.max(0, s.ward - s.used) / s.ward;
      return s.used ? 0 : 1;
    },
    /* Kristall: Der Ring füllt sich im Uhrzeigersinn, bis er sich entlädt – durch die Ringstücke der Helden, die noch stehen */
    krParts(m, sim) {
      const c = sim && sim.kr && sim.kr[m.k], up = m.us.filter(u => u.alive).length;
      let p = c ? c.t / c.every * up : 0;
      return m.us.map(u => { if (!c || !u.alive) return 0; const v = Math.max(0, Math.min(1, p)); p--; return v; });
    },
    /* Wie oft hat das Fundstück ausgelöst? Jagdhorn und Kristalle wirken für alle zugleich (einmal zählen), die anderen je Held. */
    findCount(m, lag) {
      const ch = this.sim && this.sim.ch && this.sim.ch.c[m.k]; if (ch) return ch.n;   // Waldstück: einmal je Auslösen, egal für wie viele Helden
      const cs = m.us.map(u => { const s = u.fd && u.fd[m.k]; return s ? Math.max(0, s.c - ((lag && lag[u.uid]) || 0)) : 0; });
      return AG.FINDS[m.id].count === 'max' ? Math.max(0, ...cs) : cs.reduce((a, b) => a + b, 0);
    },
    syncFind(m, sim, T) {
      const F = AG.FINDS[m.id];
      const ch = sim && sim.ch && sim.ch.c[m.k], up = m.us.some(u => u.alive);
      if (ch) {   // Waldstück: Der Ring füllt sich, während es ruht. Voll heißt: Es wartet auf sein Wann.
        const rest = Math.min(...AG.waldDef(ch).w.map(w => Math.max(0, (ch.nx[w] || 0) - T))), q = ch.p ? 1 - rest / ch.p : 1;
        return AG.medalSet(m.el, m.us.map(u => u.alive ? q : 0), !up ? 'spent' : m.fire > this.clock ? 'fire' : q >= 1 ? 'ready' : '', this.findCount(m, m.lag));
      }
      if (F.kri) return AG.medalSet(m.el, this.krParts(m, sim), !sim || m.us.some(u => u.alive) ? (m.fire > this.clock ? 'fire' : '') : 'spent', this.findCount(m, m.lag));
      const p = m.us.map(u => this.findPart(m, u, sim, T)), lit = p.some(v => v > 0);
      // dunkel und blass: für alle verbraucht (oder keiner steht mehr); das Jagdhorn wartet dunkel auf den nächsten besiegten Gegner
      let st = lit ? 'ready' : F.fx.horn && m.us.some(u => u.alive) ? '' : 'spent';
      if (m.fire > this.clock) st = st && st !== 'spent' ? st + ' fire' : 'fire';
      AG.medalSet(m.el, p, st, this.findCount(m, m.lag));
    },
    /* Goldener Ring zu Füßen eines Helden: a = Deckkraft, kr = blauviolett statt golden */
    goldRing(c, x, y, tw, a, kr) {
      const [A, B] = kr ? ['216,206,255', '150,130,255'] : ['255,226,140', '255,200,80'];   // blauviolett: ein Kristall hat sich entladen
      c.beginPath(); c.ellipse(x, y + tw * 0.02, tw * 0.4 + 1.5, tw * 0.16 + 1.5, 0, 0, 6.283);
      c.fillStyle = `rgba(${A},${0.2 * a})`; c.fill();
      c.lineWidth = 8; c.strokeStyle = `rgba(${B},${0.3 * a})`; c.stroke();
      c.lineWidth = 3; c.strokeStyle = `rgba(${A},${a})`; c.stroke();
    },
    /* Derselbe Ring über der abgedunkelten Kampffläche. Damit er weiter unter den Figuren liegt, wird alles ausgestanzt, was auf der
       Kampffläche über ihm steht: Figuren, ihre Sterne und Lebensbalken. */
    drawHl(cv, u) {
      const p = this.unitPos(u), M = 8, w = Math.ceil(p.tw * 0.8 + 3) + 2 * M, h = Math.ceil(p.tw * 0.32 + 3) + 2 * M;
      const x0 = Math.round(p.x - w / 2), y0 = Math.round(p.y + p.tw * 0.02 - h / 2), d = this.dpr;
      if (cv.width !== w * d || cv.height !== h * d) { cv.width = w * d; cv.height = h * d; cv.style.width = w + 'px'; cv.style.height = h + 'px'; }
      const key = x0 + ',' + y0;
      if (cv._at !== key) { cv._at = key; cv.style.transform = `translate(${x0}px,${y0}px)`; }
      const c = cv.getContext('2d');
      c.setTransform(d, 0, 0, d, -x0 * d, -y0 * d); c.clearRect(x0, y0, w, h);
      c.globalCompositeOperation = 'source-over'; this.goldRing(c, p.x, p.y, p.tw, 1);
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.strokeStyle = '#000';
      for (const o of [...this.foes, ...this.heroes]) {
        if (o.hidden || o.bench) continue;
        const sp = o._spr, b = o._bar;
        if (sp && sp[10] > 0) { c.save(); c.globalAlpha = Math.min(1, sp[10]); c.translate(sp[1], sp[2]); c.rotate(sp[3]); c.scale(sp[4], sp[5]); c.drawImage(sp[0], -sp[6], -sp[7], sp[8], sp[9]); c.restore(); }
        if (o.side === 'hero' && o.stars > 1 && o.alive) { const q = this.unitPos(o); c.font = '700 13px Cinzel, serif'; c.textAlign = 'center'; c.lineWidth = 3; c.lineJoin = 'round';
          const st = '★'.repeat(o.stars); c.strokeText(st, q.x, q.y + q.tw * 0.17); c.fillText(st, q.x, q.y + q.tw * 0.17); }
        if (b && o.alive && o !== this.bossU) { roundRect(c, b[0], b[1], b[2], b[3], 4); c.fill(); }
      }
      c.globalCompositeOperation = 'source-over';
    },
    medOff() {
      const S = this.medSel;
      this.medSel = null; this.hlAll().forEach(cv => { cv.hidden = true; });
      if (S) { S.el.classList.remove('sel'); if (AG.UI._tip === S.tip) AG.UI.untip(); }
    },
    /* Ertrag in einer Zeile: „Bisher 3×: +429 Schaden“ (vor dem Kampf gibt es die Zeile nicht) */
    medGain(m) {
      if (!this.sim) return '';
      if (m.find) return this.findGain(m);
      return this.gainLine(m.s.c, AG.STAR.gain(m.s));
    },
    /* Ertrag eines Fundstücks über alle seine Helden: „+537 Schild“ (leer ohne Ertrag) */
    findYield(m) {
      const sum = {}; m.us.forEach(u => { const s = u.fd && u.fd[m.k]; if (s) ['gd', 'gh', 'gs', 'gb', 'gm', 'gt'].forEach(k => { sum[k] = (sum[k] || 0) + (s[k] || 0) + (k === 'gh' ? s.gq || 0 : 0); }); });
      const t = AG.STAR.gain(sum), ch = this.sim && this.sim.ch;
      if (!t && ch && ch.c[m.k] && AG.waldDef(ch.c[m.k]).z) { const n = Object.values(ch.c).reduce((a, c) => a + (c.by[m.k] || 0), 0); return n ? `${n}× andere ausgelöst` : ''; }
      return AG.FINDS[m.id].fx.kice ? t.replace('betäubt', 'eingefroren') : t;
    },
    /* dasselbe als Zeile im Tipp. Dornenranke und Honigwabe (und was aus ihnen wird) wirken ständig: Bei ihnen zählt nur der Ertrag. Reine Werte haben keine Zeile. */
    findGain(m) {
      const F = AG.FINDS[m.id], g = this.findYield(m);
      if (F.med) return this.gainLine(this.findCount(m, m.lag), g);
      if (!F.fx.thorns && !F.fx.healUp && !F.fx.hold) return '';
      return g ? `Bisher <b>${g}</b>` : `Noch ${F.fx.thorns ? 'nichts zurückgeworfen' : F.fx.hold ? 'kein Schild getroffen' : 'keine Heilung verstärkt'}`;
    },
    gainLine(c, g) { return c ? `Bisher ${c}×${g ? `: <b>${g}</b>` : ' ausgelöst'}` : 'Noch nicht ausgelöst'; },
    /* Antippen erklärt ein Medaillon: Name und Träger, die Wirkung, die Ursache im Rucksack und der Ertrag bisher. Nur Auskunft. */
    medTip(m) {
      this.medOff();
      m.tip = AG.Info.open(m.el, this.medHtml(m)); m.gain = this.medGain(m); m.el.classList.add('sel'); this.medSel = m;
      this.syncPack();
    },
    medHtml(m) {
      if (m.find) return this.findHtml(m);
      const IF = AG.Info, g = AG.Expedition.piece(m.k), a = IF.star(m.id, m.s.lv), n = AG.STAR.count(m.id);
      return IF.head({ id: m.id, p: g && g.p, who: [m.u.kind], line: n < 2 ? 'Sternfeld aktiv' : m.s.lv > 1 ? 'Beide Sternfelder aktiv' : 'Eins von zwei Sternfeldern aktiv' })
        + IF.body(IF.say(a[0], a[1]) + this.gainHtml(m), 'on');
    },
    gainHtml(m) { const g = this.medGain(m); return g ? `<div class="if-g">${g}</div>` : ''; },
    /* Tipp zu einem Fundstück: für wen es wirkt, die Wirkung groß, im Kampf der Ertrag bisher (nicht im Heldenblatt: card) */
    findHtml(m, card) {
      const IF = AG.Info, E = AG.Expedition, st = m.st || E.findState(m.k), how = IF.how(st), g = E.piece(m.k);
      return IF.head({ id: m.id, s: AG.findStars(st), who: m.us.map(u => u.kind), line: st.set && g ? `Steckt in ${IF.name(g.id)}` : how ? how[0].toUpperCase() + how.slice(1) : AG.famText(m.id) })
        + IF.body((AG.FINDS[m.id].wald ? IF.chain(st, 'on') : IF.effect(st)) + (card ? '' : this.gainHtml(m)), AG.FINDS[m.id].wald ? 'wd' : 'on');
    },
    /* Tipp zu einem Stück im Heldenblatt: Werte und Sternfeld wie im Laden (on: sein Held steht auf dem Feld und trägt es) */
    gearHtml(g, on) {
      const IF = AG.Info, E = AG.Expedition, n = E.starsOn() ? AG.STAR.count(g.id) : 0;
      return IF.head({ id: g.id, p: g.p, who: [g.h], line: IF.perk(g.id) || IF.kind(g.id) }) + IF.body(IF.stats(g.id, g.p) + (n ? IF.stars(g.id, IF.spots(g.k), on ? '' : 'off') : ''), 'val');
    },
    /* Ein Fundstück löst aus: Sein Medaillon blitzt, unter dem Helden leuchtet der goldene Ring, und über ihm steht das Wort mit dem
       Bild des Fundstücks (quiet: ohne Wort – das Jagdhorn, wenn sein Tempo noch läuft). */
    onFind(e, late) {
      const m = (this.meds || []).find(x => x.find && x.k === e.k), s = e.u.fd && e.u.fd[e.k];
      if (!s) return;
      if (!late && performance.now() < (this._banT || 0)) { if (m) (m.lag = m.lag || {})[e.u.uid] = (m.lag[e.u.uid] || 0) + 1; return this.starQ.push(e); }
      if (m) { m.fire = this.clock + 0.55; if (late && m.lag) m.lag[e.u.uid] = Math.max(0, (m.lag[e.u.uid] || 0) - 1); }
      e.u._sfR = this.clock;
      e.u._sfK = AG.FINDS[s.id].kri ? 1 : 0;
      // Kristalle: die Zahl (Schild, Heilung, Mana) am Helden, das Wort „Eingefroren“ am Ziel
      if (e.v > 0) this.addNum(e.u, e.v, e.kind, false, AG.FINDS[s.id].icon);
      else if (e.text && !e.quiet) this.addNum(e.at || e.u, e.text, 'word', false, AG.FINDS[s.id].icon);
    },
    /* Ein Waldstück wirkt: Sein Medaillon blitzt auf. Hat ein anderes es ausgelöst, springt ein Funke von dort herüber – so sieht man die Kette laufen. */
    onLink(e) {
      const M = this.meds || [], m = M.find(x => x.find && x.k === e.k); if (!m) return;
      m.fire = this.clock + 0.4;
      const o = e.from && M.find(x => x.find && x.k === e.from), el = this.q('pack'); if (!o || !m.at || !el || !el.animate) return;
      const P = this.sparks && this.sparks[0] && this.sparks[0].parentNode === el ? this.sparks : (this.sparks = Array.from({ length: 10 }, () => { const i = document.createElement('i'); i.className = 'rk-sp'; el.append(i); return i; }));
      const s = P.shift(), [x0, y0] = o.at, [x1, y1] = m.at, up = Math.min(18, 8 + Math.abs(x1 - x0) * 0.08), at = (x, y, z) => `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${z})`; P.push(s);
      s.animate([{ transform: at(x0, y0, 0.6), opacity: 0 }, { transform: at(x0 + (x1 - x0) * 0.2, y0 + (y1 - y0) * 0.2 - up * 0.7, 1.1), opacity: 1, offset: 0.2 }, { transform: at((x0 + x1) / 2, (y0 + y1) / 2 - up, 1.2), opacity: 1, offset: 0.5 }, { transform: at(x1, y1, 0.7), opacity: 0.9 }], { duration: Math.max(140, 300 / this.speed), easing: 'linear' });
    },
    /* Bild des Stücks hinter einem Sternfeld- oder Kristall-Ereignis (für die Zahl am Ziel) */
    starPic(u, k) { const s = u && u.sf && u.sf[k], f = !s && u && u.fd && u.fd[k]; return s ? AG.ITEMS[s.id].icon : f ? AG.FINDS[f.id].icon : null; },
    /* Bienen, Schlehen und Irrlichter sind noch unterwegs: Die Zahl am Ziel erscheint, wenn sie ankommen */
    flyWait(u, kind) { if (kind !== 'dmg') return 0; let w = 0; for (const f of this.flies) if (f.to === u && f.kind !== 'spore') w = Math.max(w, f.dur * 0.85 - f.t); return w; },
    /* Je Figur höchstens ein Zeichen aus dem Rucksack zur selben Zeit: Das nächste wartet kurz, auch auf einen Ruf über ihrem Kopf */
    starWait(u) {
      let w = 0;
      for (const n of this.nums) if (n.u === u && n.pic) w = Math.max(w, 0.45 - n.t);
      for (const s of this.shouts) if (s.u === u) w = Math.max(w, 0.9 - s.t);
      return Math.max(0, w);
    },
    /* Ein Sternfeld löst aus: Das Medaillon blitzt golden, unter dem Träger leuchtet ein goldener Ring, und am Ziel (oder am Helden
       selbst) steht ein Wort oder eine Zahl mit dem Bild des Stücks. */
    onStar(e, late) {
      const m = (this.meds || []).find(x => x.k === e.k && x.u === e.u), pic = this.starPic(e.u, e.k);
      // solange das Banner „Kampf!“ über dem Brett liegt, wartet das Zeichen (sonst ginge es dahinter unter)
      if (!late && performance.now() < (this._banT || 0)) { if (m) m.lag = (m.lag || 0) + 1; return this.starQ.push(e); }
      if (m) { m.fire = this.clock + 0.55; if (late) m.lag = Math.max(0, (m.lag || 0) - 1); }
      e.u._sfR = this.clock; e.u._sfK = 0;
      if (!pic) return;
      if (e.text) this.addNum(e.at || e.u, e.text, 'word', false, pic);
      else if (e.v) this.addNum(e.at || e.u, e.v, e.kind, false, pic);
    },

    finish(res) {
      const E = AG.Expedition, run = this.run, f = this.fight;
      this.resultShown = true;
      const coins0 = run.coins;
      if (run.daily) {
        if (res === 'win') {
          run.rw = { coins: run.daily === 'h' ? f.reward.coins : 0 };
          run.coins += run.rw.coins;   // Sternfunken für den Sieg wirklich gutschreiben
          E.complete(this.node.id);
          if (this.node.f === E.lastFloor()) AG.Challenge.finish();
          this.fx.push({ name: 'levelup', r: 4, c: 1.5, h: 0.4, s: 3.2, dur: 1.4, t: 0 });
        } else {
          AG.Challenge.lost(run.daily);
          if (run.daily === 'h') { E.loseHeart(); run.rw = { coins: E.consolation() }; } else run.rw = {};
        }
      } else if (res === 'win') {
        if (AG.Tut) AG.Tut.done();
        AG.UI.held = { gold: AG.Save.state.gold, amber: AG.Save.state.amber };
        run.rw = E.reward(f);
        run.rw.grew = E.packWin(run, Object.fromEntries(Object.entries((this.sim && this.sim.ch || {}).c || {}).map(([k, c]) => [k, c.gr || 0])));   // Keimlinge wachsen mit jedem Sieg (die Bilanz zeigt, um wie viel)
        AG.Daily.track('win'); if (f.elite) AG.Daily.track('elite');
        E.complete(this.node.id);
        if (this.node.f === E.FLOORS - 1) E.finishStage();
        this.fx.push({ name: 'levelup', r: 4, c: 1.5, h: 0.4, s: 3.2, dur: 1.4, t: 0 });
      } else {
        E.loseHeart(); this.setHeader();
        // Der Kampf bleibt stehen: mit Herzen übrig nochmal versuchen oder einen anderen Weg nehmen
        run.rw = { coins: E.consolation() };
      }
      E.afterFight();
      this.setHeader();
      run.phase = 'result'; run.res = res;
      this.persist();
      AG.UI.refreshTop();
      this.showResult(res);
      this.flyStars(coins0);
    },

    showResult(res) {
      const run = this.run, f = this.fight, rw = run.rw || {};
      const box = this.q('result');
      this.resultShown = true;
      this.q('bottom').innerHTML = '';
      this.medOff(); this.q('pack').hidden = true; this._bz = 0;
      const hearts = Array.from({ length: run.maxHearts }, (_, i) => AG.icon('i-heart', i < run.hearts ? 'on' : 'off')).join('');
      if (res === 'win') {
        const I = rw.item && AG.ITEMS[rw.item];
        const many = [rw.gold, rw.coins, run.lastInt, rw.amber].filter(Boolean).length > 3;   // vier Belohnungen: etwas kleiner, damit sie in eine Zeile passen
        box.innerHTML = `
          <div class="bt-res panel win">
            <div class="kicker">${run.daily ? (run.over ? 'Prüfung bestanden' : f.name) : f.boss && !f.guard ? 'Gebiet befreit' : f.name}</div>
            <h2 class="bt-res-title">Sieg!</h2>
            <div class="bt-loot${many ? ' four' : ''}">
              ${rw.gold ? `<span>${AG.icon('i-coin')}<b data-n="${rw.gold}">+${rw.gold}</b></span>` : ''}${rw.coins ? `<span data-fly>${AG.icon('i-star')}<b data-n="${rw.coins}">+${rw.coins}</b></span>` : ''}${run.lastInt ? `<span class="bt-int">${AG.icon('i-star')}<b>+${run.lastInt}</b><small>Zinsen</small></span>` : ''}${rw.amber ? `<span>${AG.icon('i-amber')}<b data-n="${rw.amber}">+${rw.amber}</b></span>` : ''}
            </div>
            ${I ? `<div class="bt-item rar-${I.rarity}" style="--r:${AG.RARITY[I.rarity].color}"><span class="slot mini r-${I.rarity}">${AG.icon(I.icon, 'item')}</span><span><small>${AG.RARITY[I.rarity].name}</small><b>${I.name}</b></span></div>` : ''}
            ${this.statsBox()}
            <button class="btn primary big" data-r="next">Weiter</button>
          </div>`;
      } else {
        box.innerHTML = `
          <div class="bt-res panel lose">
            <div class="kicker">${f.name}</div>
            <h2 class="bt-res-title">Niederlage</h2>
            <div class="bt-res-hearts">${hearts}</div>
            ${rw.coins || run.lastInt ? `<div class="bt-loot">${rw.coins ? `<span data-fly>${AG.icon('i-star')}<b data-n="${rw.coins}">+${rw.coins}</b></span>` : ''}${run.lastInt ? `<span class="bt-int">${AG.icon('i-star')}<b>+${run.lastInt}</b><small>Zinsen</small></span>` : ''}</div>` : ''}
            ${run.daily ? `<p class="muted center">${run.daily === 'n' ? 'Stell anders auf oder nimm andere Helden mit – und versuch es gleich noch einmal.'
              : run.hearts ? `Du verlierst ein Herz – noch ${run.hearts} übrig.<br>Rüste im Laden nach und versuch es erneut.` : 'Keine Herzen mehr – die Prüfung ist vorbei.<br>Du kannst sie sofort neu beginnen.'}</p>
              ${AG.Challenge.hint(run.daily, this.node.f) ? `<p class="bt-hint">${AG.Challenge.hint(run.daily, this.node.f)}</p>` : ''}`
            : `<p class="muted center">${run.hearts ? `Du verlierst ein Herz – noch ${run.hearts} übrig.<br>${f.boss ? 'Rüste nach und fordere den Boss erneut heraus.' : AG.Expedition.reachable().length > 1 ? 'Rüste nach und versuch es erneut – oder nimm einen anderen Weg.' : 'Rüste nach und versuch es erneut.'}` : 'Keine Herzen mehr – deine Gruppe kehrt heim.<br>Die Beute behältst du.'}</p>`}
            ${this.statsBox()}
            ${run.hearts && !run.daily ? '<div class="bt-two"><button class="btn ghost big" data-r="next">Karte</button><button class="btn primary big" data-r="again">Nochmal</button></div>'
              : `<button class="btn primary big" data-r="next">${run.hearts || run.daily === 'n' ? 'Nochmal' : 'Zur Auswertung'}</button>`}
          </div>`;
      }
      box.hidden = false;
      // mittig, aber auf ganzen Pixeln: bei ungerader Höhe einen halben Pixel tiefer (sonst stehen Ringe und Schrift unscharf)
      const pan = box.querySelector('.bt-res');
      // langes Ergebnis auf kleinem Bildschirm: den Rucksack kleiner zeichnen, bis alles ins Bild passt
      const bs = getComputedStyle(box), room = box.clientHeight - parseFloat(bs.paddingTop) - parseFloat(bs.paddingBottom);
      while (pan && this._pl && this._pl.length && pan.offsetHeight > room && this._bz < 3) { this._bz++; pan.querySelector('.bs').outerHTML = this.statsBox(); }
      if (pan && (box.clientHeight - pan.offsetHeight) % 2) pan.style.marginTop = '1px';
      requestAnimationFrame(() => box.classList.add('show'));
      // Belohnungen zählen kurz hoch (Breite bleibt fest, damit nichts springt)
      box.querySelectorAll('[data-n]').forEach(b => {
        const n = +b.dataset.n, t0 = performance.now() + 250, dur = 550;
        b.style.minWidth = `${Math.ceil(b.getBoundingClientRect().width) + 1}px`; b.textContent = "+0";
        const step = now => { const k = Math.max(0, Math.min(1, (now - t0) / dur)); b.textContent = '+' + Math.round(n * (1 - (1 - k) ** 3)); if (k < 1 && b.isConnected) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      });
      box.querySelector('[data-r=next]').onclick = () => this.run.daily ? this.dailyNext(res) : this.back();
      const ag = box.querySelector('[data-r=again]'); if (ag) ag.onclick = () => this.again();
      this.bindStats(box);
    },

    /* Kampfstatistik wie im Auto-Battler: wer hat was geleistet (umschaltbar) */
    STATS: [['sDmg', 'Schaden'], ['sTaken', 'Eingesteckt'], ['sHeal', 'Heilung & Schild']],
    statsBox() {
      const hs = this.heroes.filter(h => !h.bench);
      if (!hs.length) return '';
      const mvp = hs.reduce((a, b) => ((b.sDmg || 0) > (a.sDmg || 0) ? b : a));
      this._mvp = (mvp.sDmg || 0) > 0 ? mvp : null;
      // Ab Stufe 2 zeigt ein vierter Reiter, was jedes Stück im Rucksack gebracht hat (nicht in der Tagesprüfung)
      const L = this._pl = this.packTab() ? this.packList() : [], pack = this.packTab() && (L.length > 0 || !this.run.pack.it.length), tabs = pack ? [...this.STATS.slice(0, 2), ['sHeal', 'Heilung'], ['pack', 'Rucksack']] : this.STATS;
      // Alle Reiter sind so hoch wie der Rucksack, damit beim Umschalten nichts springt; die Heldenzeilen wachsen in den Platz hinein
      const n = hs.length, H = Math.max(n * 30 + (n - 1) * 4, L.length ? this.bzSize().H : 0), rh = Math.max(30, Math.min(44, Math.floor((H - (n - 1) * 10) / n))), sp = n > 1 ? Math.min(30, Math.floor((H - n * rh) / (n - 1))) : 4;
      return `<div class="bs"><div class="bs-tabs${pack ? ' four' : ''}">${tabs.map(([k, l], i) => `<button class="${i ? '' : 'on'}" data-st="${k}">${l}</button>`).join('')}</div>
        <div class="bs-list" data-b="stats" style="min-height:${H}px;--sp:${sp}px;--rh:${rh}px">${this.statsRows('sDmg')}</div></div>`;
    },
    packTab() { return AG.Expedition.packOn(this.run) && AG.Save.state.path.reached >= 2; },
    /* Maße des gezeichneten Rucksacks: W × H Felder zu c Punkten, Fuge g, Lederrand p; B = drei Karten darunter, H = alles zusammen.
       _bz: um so viel Stufen kleiner gezeichnet, wenn der Bildschirm sonst nicht reicht (showResult) */
    bzSize() {
      const [W, H] = AG.Expedition.packSize(), g = 4, p = 10, m = Math.max(W, H), c = Math.min(61, Math.floor(([282, 250, 220, 190][this._bz || 0] - 2 * p - (m - 1) * g) / m));
      const len = n => n * c + (n - 1) * g, B = 48;
      return { W, H: 2 * p + len(H) + 15 + B, rows: H, c, g, p, len, w: 2 * p + len(W), h: 2 * p + len(H), B };
    },
    /* Beim Kampfbeginn: Was trägt jeder Held aus dem Rucksack? Ab hier schreibt der Kampf mit, was die Stücke bringen. */
    trackPack() {
      const E = AG.Expedition, hs = this.boardHeroes().filter(u => this.armyOf(u)), field = hs.map(u => this.armyOf(u));
      if (E.packOn(this.run)) AG.Sim.trackGear(this.sim, new Map(hs.map(u => [u, E.packItems(this.armyOf(u), field, this.run)])));
    },
    /* Jedes gepackte Stück mit seinem Ertrag, geordnet: Schaden, abgefangen, Heilung, Mana und Betäubung, zuletzt, was nichts gebracht hat.
       Der Ertrag ist, was ohne das Stück gefehlt hätte (AG.Sim.gearYield), dazu, was Sternfeld oder Fundstück selbst ausgelöst haben.
       → [{ find, k, id, u | us, st, s, y: { d, b, h }, g: Gruppe, v: Wert, t: Text, why }] */
    packList() {
      const E = AG.Expedition, r = this.run, hs = this.heroes.filter(u => !u.bench && u.gl && u.q && this.armyOf(u)), out = [], seen = new Set(), order = (a, b) => a.g - b.g || b.v - a.v || a.k - b.k;
      // ein Kampf, der noch ohne Mitschrift begonnen hat: nur, was selbst ausgelöst hat
      if (!hs.length) return this.medList(true).map(m => this.bzValue(Object.assign(m, { y: this.liveYield(m.find ? m.us.map(u => u.fd && u.fd[m.k]) : [m.s]), old: 1 }))).sort(order);
      const stats = (u, list) => { const a = this.armyOf(u); return E.applyStats(AG.heroStats(a.id, a.st, null, list)); };
      // Welcher Teil aller Schilde hat etwas aufgehalten?
      const sg = hs.reduce((n, u) => n + u.q.sg, 0), use = sg > 0 ? Math.min(1, hs.reduce((n, u) => n + u.q.ab, 0) / sg) : 0, live = list => this.liveYield(list, use);
      const all = new Map(hs.map(u => [u, stats(u, u.gl)])), sum = (a, b) => { for (const k in a) a[k] += b[k] || 0; return a; };
      // Was fehlt Held u, wenn seine Liste so aussieht? own = sein Zählwerk dieses Stücks (Schaden daraus steckt schon in der Summe: nur der Rest kommt dazu)
      const lose = (u, list, own) => { const y = AG.Sim.gearYield(u, all.get(u), stats(u, list), use), dmg = u.sDmg || 0;
        const l = live([own]); if (own && own.gp) l.h -= own.gp;   // Honigpilz: steckt schon in seiner Regeneration
        l.d *= dmg > 0 ? 1 - Math.max(0, Math.min(1, y.d / dmg)) : 1; return sum(y, l); };
      hs.forEach(u => u.gl.filter(g => !AG.FINDS[g.id]).forEach(g => { seen.add(g.k); const s = u.sf && u.sf[g.k];
        out.push({ k: g.k, id: g.id, p: g.plus, u, s, y: lose(u, u.gl.filter(x => x !== g), s) }); }));
      const finds = this.findList(true).map(m => { if (!m.st.set) seen.add(m.k); const is = x => x.k === m.k && x.id === m.id;
        return Object.assign(m, { y: m.us.reduce((y, u) => u.gl ? sum(y, lose(u, u.gl.filter(x => !is(x)), u.fd && u.fd[m.k])) : y, live([])) }); });
      out.push(...finds);
      r.pack.it.forEach(it => { if (seen.has(it.k)) return; const g = E.piece(it.k, r), m = { k: it.k, id: g.id, p: g.p, idle: 1, y: live([]) };
        if (g.h) { m.h = g.h; m.why = `${AG.HEROES[g.h].name} nicht dabei`; }
        else {
          m.find = 1; m.us = []; m.st = E.findState(it.k, r); m.why = 'ohne Wirkung';
          if (AG.FINDS[g.id].wald && !AG.FINDS[g.id].fx.lift) { this.waldGain(m, it.k, finds); return out.push(m); }
          // Stimmgabel: die Entladungen, die es ohne sie nicht gegeben hätte · Prisma: jede zweite Entladung
          const cr = finds.filter(f => !f.st.set && E.tuneFor(it.k, r).includes(f.k));
          if (E.tunes(it.k, r)) this.krGain(m, cr, live, (c, f) => 1 - c.every / Math.min(AG.krSec(f.id, (E.piece(f.k, r) || {}).sl, AG.findStars(f.st)), c.every + AG.findStars(m.st)));
          if (E.gives('prism', it.k, r)) this.krGain(m, cr, live, c => (c.nx || 0) / c.n);
          if (E.gives('wish', it.k, r)) this.wishGain(m, hs, finds, live);
          // Feenstaub: der letzte Stern der Fundstücke, die er hebt
          const up = E.lifts(it.k, r) ? E.liftFor(it.k, r) : [];
          finds.filter(f => !f.st.set && up.includes(f.k)).forEach(f => f.us.forEach(u => { if (!m.us.includes(u)) m.us.push(u); }));
          if (m.us.length) { m.idle = 0; m.why = ''; m.us.forEach(u => sum(m.y, lose(u, u.gl.map(x => up.includes(x.k) && AG.FINDS[x.id] ? Object.assign({}, x, { s: x.s - 1 }) : x), null)));
            finds.filter(f => up.includes(f.k)).forEach(f => { const l = live(f.us.map(u => u.fd && u.fd[f.k])); for (const k in l) m.y[k] += l[k] / Math.max(1, f.st.s || 1); }); }
        }
        out.push(m); });
      // Kristallkugel: der Anteil der Entladungen, den ihre Sekunden geladen haben
      const K = (this.sim && this.sim.kr) || {};
      finds.filter(m => AG.FINDS[m.id].fx.orb).forEach(m => { m.more = 0; finds.forEach(f => { const c = K[f.k], o = c && c.orb && c.orb[m.k]; if (!o || !c.n) return;
        m.more += o / c.every; const l = live(f.us.map(u => u.fd && u.fd[f.k])); for (const k in l) m.y[k] += l[k] * Math.min(1, o / (c.n * c.every + c.t)); }); });
      // Kristallharfe: der Anteil der Entladungen, die sie ausgelöst hat (neben dem Prisma zählt auch deren zweite)
      finds.filter(m => AG.FINDS[m.id].fx.harp).forEach(m => { m.more = 0; this.krGain(m, finds.filter(f => K[f.k]), live, c => Math.min(1, ((c.nh && c.nh[m.k]) || 0) * (c.x2 ? 2 : 1) / c.n), true); });
      // Auslöser im Wald haben keine eigene Wirkung: Ihnen zählt der Teil, den sie bei den anderen ausgelöst haben
      const C = ((this.sim && this.sim.ch) || {}).c || {}, Y = finds.map(f => Object.assign({}, f.y));
      finds.filter(m => C[m.k] && AG.waldDef(C[m.k]).z).forEach(m => { m.by = 0;
        finds.forEach((f, i) => { const c = C[f.k], n = c && c.by[m.k]; if (!n) return; m.by += n; for (const k in m.y) m.y[k] += Y[i][k] * n / c.n; }); });
      out.forEach(m => this.bzValue(m));
      return out.sort(order);
    },
    /* Waldstück, das andere stärkt (js/forest.js: nb, alle, je.st, eq): Ihm zählt der Teil ihres Ertrags, den es ohne es nicht gegeben hätte.
       (Aufgerufen, bevor die Auslöser ihren Teil bekommen: f.y ist noch der eigene Ertrag.) */
    waldGain(m, k, finds) {
      const E = AG.Expedition, r = this.run, W = E.wald(r), w = W.get(k), D = AG.waldDef(m.st), C = ((this.sim && this.sim.ch) || {}).c || {};
      if (!w || !w.hf) return;
      const d = D.nb ? (D.nb.st || D.nb.fl) * w.s : D.alle ? D.alle.st * (D.alle.t === 'farben' ? w.jn : 1) : D.je ? D.je.st * w.s * w.jn : 0;
      finds.filter(f => w.hf.includes(f.k)).forEach(f => { const o = W.get(f.k), c = C[f.k];
        f.us.forEach(u => { if (!m.us.includes(u)) m.us.push(u); });
        const q = D.eq ? c && c.n ? (c.ne || 0) / c.n : 0 : d / (D.nb && D.nb.fl ? o.fl : o.st); m.idle = 0; m.why = '';
        for (const y in m.y) m.y[y] += f.y[y] * Math.min(1, q); });
    },
    /* Was die Entladungen der Kristalle crs gebracht haben, soweit es Stück m zu verdanken ist: share(Uhr, Kristall) = sein Anteil.
       more = so viele Entladungen kamen durch m dazu. own: m gehört selbst zu Helden (die Kristallharfe) */
    krGain(m, crs, live, share, own) {
      const K = (this.sim && this.sim.kr) || {};
      if (!crs.length) return;
      if (!own) { m.idle = 0; m.why = ''; }
      m.more = m.more || 0;
      crs.forEach(f => { const c = K[f.k]; if (!own) f.us.forEach(u => { if (!m.us.includes(u)) m.us.push(u); }); if (!c || !c.n) return;
        const q = share(c, f); if (!(q > 0)) return; m.more += c.n * q;
        const l = live(f.us.map(u => u.fd && u.fd[f.k])); for (const k in l) m.y[k] += l[k] * q; });
    },
    /* Wunschstern: was die Sternfelder gebracht haben, die nur durch ihn golden sind, und die Entladungen, die ihre Sterne eingespart haben */
    wishGain(m, hs, finds, live) {
      const E = AG.Expedition, r = this.run, rest = r.pack.it.filter(it => it.k !== m.k), G = E.packGrid(r, [], rest), mine = E.wishFor(m.k, r, hs.map(u => this.armyOf(u)));
      if (!mine.length) return;
      m.idle = 0; m.why = '';
      mine.forEach(k => { const it = E.packHas(k, r), id = E.piece(k, r).id, u = hs.find(x => x.sf && x.sf[k]), n = AG.STAR.count(id), own = E.starSpots(id, it.x, it.y, it.r).filter(sp => E.starOk(id, sp, G, r)).length;
        if (!u) return; if (!m.us.includes(u)) m.us.push(u); if (own >= n) return;
        m.lit = (m.lit || 0) + u.sf[k].c; const l = live([u.sf[k]]); for (const q in l) m.y[q] += l[q] * (1 - own / n); });
      const was = E.krSecs(r, hs.map(u => this.armyOf(u)), rest); let more = 0;
      this.krGain(Object.assign(m, { more: 0 }), finds.filter(f => !f.st.set && was.has(f.k)), live, (c, f) => 1 - c.every / was.get(f.k).e, true);
      more = m.more; delete m.more; if (more >= 0.5 || !m.lit) m.more = more;
    },
    /* Zählwerke von Sternfeldern und Fundstücken als Ertrag; Schilde zählen, soweit sie etwas aufgehalten haben (use) */
    liveYield(list, use = 1) { const y = { d: 0, b: 0, h: 0 }; list.forEach(s => { if (s) { y.d += s.gd || 0; y.b += (s.gb || 0) + (s.gs || 0) * use; y.h += s.gh || 0; } }); return y; },
    BZ: { d: [0, 'Schaden'], b: [1, 'Schutz'], h: [2, 'Heilung'] },
    /* Der größte Posten entscheidet über Gruppe, Farbe und Text */
    bzValue(m) {
      const [k, v] = Object.keys(this.BZ).map(k => [k, Math.round(m.y[k])]).sort((a, b) => b[1] - a[1])[0];
      if (v > 0) return Object.assign(m, { g: this.BZ[k][0], v, t: `<b>+${AG.fmt(v)}</b> ${this.BZ[k][1]}` });
      const x = m.s ? AG.STAR.gain({ gm: m.s.gm, gt: m.s.gt }) : m.find && m.us.length ? this.findYield(m) : '', c = m.find ? (m.idle ? 0 : this.findCount(m)) : m.s ? m.s.c : 0;
      if (m.by === 0 && !Object.keys(AG.waldDef(m.st).a).length) return Object.assign(m, { g: 4, v: 0, t: 'nichts ausgelöst' });
      if (m.more != null) { const n = Math.round(m.more); return Object.assign(m, n ? { g: 3, v: n, t: `<b>+${n}</b> Entladung${n > 1 ? 'en' : ''}` } : { g: 4, v: 0, t: 'nichts gebracht' }); }
      if (x || c) return Object.assign(m, { g: 3, v: c, t: x ? `<b>${x}</b>` : `${c}× ausgelöst` });
      if (m.old && m.find && !AG.FINDS[m.id].med) return Object.assign(m, { g: 3, v: 0, t: AG.findText(m.st).split('|')[0] });
      return Object.assign(m, { g: 4 + (m.idle ? 1 : 0), v: 0, t: m.why || (m.s || (m.find && AG.FINDS[m.id].med) ? 'nicht ausgelöst' : 'nichts gebracht') });
    },
    /* Jedes Stück im Rucksack mit allem, was es gebracht hat; steckt ein Fundstück darin, zählt es mit.
       → [{ it, ms: seine Einträge aus packList, y: { d, b, h }, g: 0–2 größter Posten, 3 nur ausgelöst, 4 nichts, v }] */
    packCells() {
      const K = Object.keys(this.BZ);
      return this.run.pack.it.map(it => {
        const ms = this._pl.filter(m => m.k === it.k).sort((a, b) => (a.find ? 1 : 0) - (b.find ? 1 : 0)), y = {};
        K.forEach(k => { y[k] = Math.round(ms.reduce((n, m) => n + m.y[k], 0)); });
        const k = K.slice().sort((a, b) => y[b] - y[a])[0], v = Math.max(0, y[k]);
        return { it, ms, y, k, v, g: v ? this.BZ[k][0] : ms.some(m => m.g === 3) ? 3 : 4 };
      });
    },
    /* Der Reiter „Rucksack“: der gepackte Rucksack, wie er im Kampf dabei war. Der Balken eines Stücks zeigt seinen größten Posten im Vergleich
       zum Besten dieser Art; das Beste jeder Art hat einen farbigen Ring und steht unten mit seiner Zahl. Ein goldener Punkt: hat ausgelöst, ohne
       eine Zahl zu hinterlassen. Grau: hat nichts gebracht. Alles Weitere steht im Tipp. */
    packView() {
      const E = AG.Expedition;
      if (!this._pl.length) return '<p class="bz-none">Der Rucksack war leer.<span>Nur was darin liegt, stärkt deine Helden.</span></p>';
      const ends = AG.packEnds, { W, rows, c, g, p, len, w, h } = this.bzSize(), T = this._pc = this.packCells(), at = n => p + n * (c + g), low = c < 52;
      const best = Object.keys(this.BZ).map(k => T.reduce((b, t) => t.y[k] > (b ? b.y[k] : 0) ? t : b, null));
      let out = '';
      for (let y = 0; y < rows; y++) for (let x = 0; x < W; x++) out += `<i class="sp-cell" style="left:${at(x)}px;top:${at(y)}px"></i>`;
      T.forEach((t, i) => {
        const P = E.piece(t.it.k), [sw, sh] = AG.shapeOf(P.id, t.it.r), top = best[t.g] === t ? t.g : best.indexOf(t);
        out += `<button class="bz-it g${t.g}${AG.isPoly(P.id) ? ' poly' : ''}${top >= 0 ? ' top r' + top : ''}" data-bz="${i}" style="${AG.isPoly(P.id) ? `--sl:${ends(P.id, t.it.r).bl * (c + g)}px;--sr:${ends(P.id, t.it.r).br * (c + g)}px;` : ''}left:${at(t.it.x)}px;top:${at(t.it.y)}px;width:${len(sw)}px;height:${len(sh)}px" aria-label="${AG.pdef(P.id).name.replace(/\u00ad/g, '')}">${AG.packPic(P.id, t.it.r, len(sw), len(sh), false, low ? 'low' : 'bar')}`
          + (t.g < 3 ? `<span class="bz-b"><i style="width:${Math.max(8, t.v / best[t.g].y[t.k] * 100)}%"></i></span>` : t.g === 3 ? '<span class="bz-p"></span>' : '') + '</button>'; });
      return `<div class="sp-bag bz-bag${low ? ' low' : ''}" style="--sc:${c}px;width:${w}px;height:${h}px">${out}</div><div class="bz-top">`
        + best.map((t, i) => { const n = Object.values(this.BZ)[i][1], k = Object.keys(this.BZ)[i];
          return t ? `<button class="g${i}" data-bz="${T.indexOf(t)}">${AG.icon(AG.pdef(E.piece(t.it.k).id).icon, 'item')}<b>${AG.fmt(t.y[k])}</b><small>${n}</small></button>` : `<span class="g${i} none"><b>–</b><small>${n}</small></span>`; }).join('') + '</div>';
    },
    /* Antippen: groß, was das Stück gebracht hat (dieselbe Zahl wie sein Balken), klein darunter, was es sonst gebracht oder gekostet hat;
       unten seine Wirkung und wie oft sie ausgelöst hat. t = Eintrag aus packCells */
    bzHtml(t) {
      const IF = AG.Info, E = AG.Expedition, P = E.piece(t.it.k), I = AG.ITEMS[P.id], ms = t.ms, m = ms[0], K = Object.keys(this.BZ), NB = '\u00a0', L = AG.Screens.loot;
      const parts = K.map((k, i) => [t.y[k], this.BZ[k][1], i]).filter(x => x[0]).sort((a, b) => b[0] - a[0]), top = parts.length && parts[0][0] > 0 ? parts.shift() : null;
      const rest = parts.map(([v, w], i) => v > 0 ? `${i ? '' : 'dazu '}${AG.fmt(v)}${NB}${w}` : `−${AG.fmt(-v)}${NB}${w}`).join(', ');
      // „3× ausgelöst, davon 429 Schaden“ – was die Wirkung selbst gebracht hat, soweit es nicht schon oben steht
      const times = x => { const F = x.find && AG.FINDS[x.id], c = x.find ? (x.idle ? 0 : this.findCount(x)) : x.s ? x.s.c : 0;
        if (F && (!F.med || F.fx.tone)) return '';
        if (!c) return F && F.kri ? 'nicht entladen' : 'nicht ausgelöst';
        if (F && F.wald && (x.by != null || !t.y.d && !t.y.b && !t.y.h)) return `${c}× ausgelöst${x.by ? `, dadurch andere ${x.by}×` : ''}`;
        let g = (x.find ? this.findYield(x) : AG.STAR.gain(x.s)).replace('+', ''); if (/Schild$/.test(g) && t.y.b > 0) g = '';   // steht schon als Schutz da: Es zählt, was der Schild aufgehalten hat
        const in0 = g && top && g.endsWith(top[1]);
        return `${c}× ${F && F.kri ? 'entladen' : 'ausgelöst'}${!g || in0 && g === `${AG.fmt(top[0])}${NB}${top[1]}` ? '' : in0 ? `, davon ${g}` : `, +${g}`}`; };
      const grew = !I && ((this.run.rw || {}).grew || []).find(x => x.k === t.it.k), S = I && AG.itemStats({ id: P.id, plus: P.p });
      const lack = m && m.find && AG.FINDS[m.id].wald && t.g > 2 && E.waldMiss(t.it.k);
      const why = lack ? `Es fehlte ${lack}` : m && m.why ? m.h ? `${AG.HEROES[m.h].name} stand nicht auf dem Feld` : (F => F.fx.lift ? 'Berührt kein Fundstück, das gewirkt hat' : F.fx.wish ? 'Berührt kein Stück mit Sternmarke' : F.fx.fork || F.fx.prism ? 'Berührt keinen Kristall, der gewirkt hat' : 'Berührt kein Stück eines Helden auf dem Feld')(AG.FINDS[m.id]) : '';
      // groß: die Zahl · Entladungen, Mana, Betäubung · sonst nichts
      const other = !top && !why && ms.find(x => x.g === 3), more = other && other.more != null && Math.round(other.more);
      const big = top ? [`+${AG.fmt(top[0])} ${top[1]}`, 'k' + top[2]] : more ? [`+${more} Entladung${more > 1 ? 'en' : ''}`, 'k3'] : other ? [(g => g || `${other.v}× ausgelöst`)(other.find && other.us.length ? this.findYield(other) : other.s ? AG.STAR.gain(other.s) : ''), 'k3'] : ['Nichts gebracht', 'k4'];
      const foot = ms.map(x => x.find && AG.FINDS[x.id].wald ? IF.chain(x.st, x.idle || lack ? 'aus' : 'on') + (times(x) || I ? `<p>${I ? IF.mini(x.id) : ''}<small>${times(x)}</small></p>` : '') : x.find ? IF.findFoot(x.st, times(x), I ? IF.mini(x.id) : '') : x.s ? IF.starFoot(x.id, x.s.lv, times(x)) : '').join('');
      const head = I ? IF.head({ id: P.id, p: P.p, who: [P.h], line: L.stats(I).map(k => `${L.fmt(k, S[k])}${NB}${AG.STATS[k].name}`).join(', ') })
        : IF.head({ id: P.id, s: m && m.st ? AG.findStars(m.st) : P.s || 1, who: m ? m.us.map(u => u.kind) : [], line: AG.famText(P.id) });
      return head + IF.body(IF.say(big[0], why || rest, big[1]) + (grew ? `<div class="if-g">Durch den Sieg gewachsen auf <b>+${String(Math.round(grew.gr * 10) / 10).replace('.', ',')}${NB}%</b></div>` : ''), 'sum')
        + (foot || (I && IF.perk(P.id)) ? `<div class="if-f">${I && IF.perk(P.id) ? `<p>${IF.perk(P.id)}</p>` : ''}${foot}</div>` : '');
    },
    statsRows(k) {
      const hs = this.heroes.filter(h => !h.bench).slice().sort((a, b) => (b[k] || 0) - (a[k] || 0));
      const max = Math.max(1, ...hs.map(h => h[k] || 0));
      const col = { sDmg: '#d5553f', sTaken: '#5b86c9', sHeal: '#4f9e45' }[k];
      return hs.map(h => { const H = AG.HEROES[h.kind], v = Math.round(h[k] || 0);
        return `<div class="bs-row ${h.alive ? '' : 'down'}" style="--c:${H.color}">
          <span class="bs-face">${AG.face(h.kind)}</span>
          <span class="bs-name">${H.name}${h.stars > 1 ? ` <i>${'★'.repeat(h.stars)}</i>` : ''}${h === this._mvp ? ' <em>MVP</em>' : ''}</span>
          <span class="bs-bar"><i style="width:${v / max * 100}%;background:${col}"></i></span><b>${AG.fmt(v)}</b></div>`; }).join('');
    },
    bindStats(box) {
      const list = box.querySelector('[data-b=stats]');
      box.querySelectorAll('[data-st]').forEach(b => b.onclick = () => {
        const pack = b.dataset.st === 'pack';
        box.querySelectorAll('[data-st]').forEach(x => x.classList.toggle('on', x === b));
        list.classList.toggle('bz', pack);
        list.innerHTML = pack ? this.packView() : this.statsRows(b.dataset.st);
        // ein Stück erklärt sich beim Antippen wie das Medaillon in der Pause; steckt ein Fundstück darin, steht es darunter
        list.querySelectorAll('[data-bz]').forEach(e => e.onclick = () => AG.Info.open(e, this.bzHtml(this._pc[+e.dataset.bz])));
      });
    },

    /* Sternfunken aus dem Ergebnis in den Zähler oben fliegen lassen */
    flyStars(from) {
      const el = this.q('coins'), to = AG.Expedition.run().coins;
      if (!el || to <= from) return;
      el.textContent = from;
      setTimeout(() => {
        const src = [...this.q('result').querySelectorAll('.bt-loot [data-fly], .bt-loot .bt-int')];
        const r = (src[0] || this.q('result')).getBoundingClientRect(), n = Math.min(8, to - from);
        let got = 0;
        AG.FX.fly({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, el.parentNode, 'i-star', n, () => {
          got++; el.textContent = Math.round(from + (to - from) * got / n);
          el.parentNode.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260 });
        }, () => { el.textContent = to; });
      }, 650);
    },

    /* Tagesprüfung: gleich weiter zum nächsten Kampf bzw. derselbe Kampf noch einmal */
    dailyNext(res) {
      const run = this.run;
      if (run.over) return this.back();
      delete run.snap; delete run.res; delete run.rw;
      if (res === 'win') {
        const n = AG.Expedition.node(this.node.next[0]);
        this.destroy(); run.node = n.id; run.phase = 'prep'; AG.Save.write();
        return this.openNode(n);
      }
      this.again();
    },
    /* Nach einer Niederlage: derselbe Kampf noch einmal, erst der frische Laden, dann aufstellen */
    again() {
      const run = this.run;
      if (this.phase === 'prep') return;
      delete run.snap; delete run.res; delete run.rw;
      this.q('result').classList.remove('show');
      this.setupFight(true); this.maybeShop();
    },

    /* Zurück zur Pfadkarte */
    back() {
      const run = this.run, item = run.rw && run.rw.item;
      delete run.node; delete run.snap; delete run.res; delete run.rw;
      run.phase = 'map'; AG.Save.write();
      this.destroy();
      AG.UI.refreshTop();
      AG.UI.view('expedition');
      setTimeout(() => AG.UI.payout(item), 320);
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
      const RP = this.rolePlans(), BP = this.bigPlans();
      if (RP.length) this.drawRoleGround(c, t, RP);
      const bigOn = BP.length || this.bigFlash.length || this.embers.length || this.shatter.length || this.foes.some(f => f._bz && f._bz.some(z => z.a > 0.02)) || (this.sim && (this.sim.howlT > this.sim.time || this.heroes.some(h => h.alive && h.markT > this.sim.time)));
      if (bigOn) this.drawBigGround(c, t, BP);

      const units = [...this.foes, ...this.heroes].filter(u => !u.hidden);
      const list = units.map(u => ({ u, ...this.unitPos(u) }));
      list.sort((a, b) => a.y - b.y);
      if (this.sim && this.sim.darkT > this.sim.time - 0.5) this.drawDark(c, t);
      if (this.sim && this.sim.hazards && this.sim.hazards.length) this.drawHazards(c, t);
      for (const it of list) this.drawShadow(c, it);
      if (this.sim) this.drawLinks(c, t, list);
      this.drawFx(c, true);
      for (const it of list) this.drawUnit(c, it, t);
      if (RP.length && this.phase === 'prep') this.drawRoleArrows(c, t, RP);
      if (RP.length) this.drawRoleTop(c, t, RP);
      this.drawProj(c, t);
      this.drawPoison(c, t, list);
      if (this.flies.length) this.drawFlies(c);
      this.drawFx(c, false);
      for (const it of list) this.drawBars(c, it);
      if (bigOn) this.drawBigTop(c, t, BP, list);
      this.drawNums(c);
      if (this.drag) this.drawDrag(c, t);
    },

    /* ---------- Gegnerrollen auf dem Brett ---------- */
    /* Helden so, wie sie gleich stehen werden – beim Ziehen mit dem gedachten Platz (inkl. Tausch) */
    planHeroes() {
      const hs = this.boardHeroes().map(h => ({ kind: h.kind, r: h.r, c: h.c, u: h })), d = this.drag;
      if (!d || !d.moved) return hs;
      const me = hs.find(h => h.u === d.u);
      const swap = this.benchSwap(d.u, d.drop);
      if (swap) return hs.map(h => h === me ? { kind: swap.kind, r: me.r, c: me.c, u: swap } : h);
      if (!d.drop || d.drop.bench) return hs.filter(h => h !== me);
      if (!me && hs.length >= this.teamSize() && !hs.some(h => h.r === d.drop.r && h.c === d.drop.c)) return hs;
      const other = hs.find(h => h !== me && h.r === d.drop.r && h.c === d.drop.c);
      if (other) { if (me) { other.r = me.r; other.c = me.c; } else hs.splice(hs.indexOf(other), 1); }
      if (me) { me.r = d.drop.r; me.c = d.drop.c; } else hs.push({ kind: d.u.kind, r: d.drop.r, c: d.drop.c, u: d.u });
      return hs;
    },
    /* Was jede Rolle vorhat: vor dem Kampf der Plan, im Kampf nur noch die Ansage des Belagerers */
    rolePlans() {
      const fs = this.foes.filter(f => f.role && f.alive);
      if (!fs.length) return fs;
      if (this.phase === 'prep') { const hs = this.planHeroes(), all = this.foes.filter(f => f.alive); return fs.map(u => ({ u, p: AG.Sim.rolePlan(u, hs, all) })); }
      const S = this.sim, live = S.units.filter(x => x.alive && !x.bench), hs = live.filter(x => x.side === 'hero' && !(x.riseT > S.time));
      const plan = u => {
        switch (u.role) {
          case 'belagerer': return u.siegeRow != null && !(u.stun > 0) ? { row: u.siegeRow, at: u.siegeAt } : null;
          case 'brandstifter': return u.fireCells ? { cells: u.fireCells, lit: !(u.fireT > 0) } : null;
          case 'priester': return { r: Math.round(u.py), c: Math.round(u.px), at: u.healT };
          case 'frostweber': return { cells: [3, 4, 5, 6].map(r => [r, u.c]) };
          case 'fallensteller': return { cells: (u.traps || []).filter(q => q[2]).map(q => [q[0], q[1]]) };
          case 'dieb': return { left: u.stealT != null ? u.stealT : AG.Sim.STEAL_T };
          case 'zwilling': return { mate: this.foes.find(x => x !== u && x.alive && x.role === 'zwilling') || null };
          case 'sturmrufer': if (u.gustRow == null) return null;
            { const p = AG.Sim.gustPlan(u, hs.filter(h => h.r === u.gustRow), live); return p ? { ...p, at: u.gustAt } : null; }
          case 'strudel': return { r: u.r, c: u.c, at: u.pullT, ...(u.pullT != null && u.pullT < 1.3 ? AG.Sim.pullPlan(u, hs, live) : {}) };
          case 'tintenwerfer': case 'totenrufer': return { r: u.r, c: u.c };
          case 'seelenbinder': { const ps = hs.filter(h => h.soulSrc === u && h.soul && h.soul.alive); return ps.length ? { a: ps[0], b: ps[0].soul } : null; }
        }
        return null;
      };
      return fs.map(u => ({ u, p: plan(u) }));
    },
    roleBadge(c, id, x, y, sz, col) {
      const R = AG.FOE_ROLES[id];
      this._rp = this._rp || {};
      const path = this._rp[id] || (this._rp[id] = new Path2D(R.d));
      c.save();
      c.beginPath(); c.arc(x, y, sz / 2, 0, 6.283);
      c.fillStyle = col || R.color; c.fill();
      c.lineWidth = 1.6; c.strokeStyle = 'rgba(20,12,8,.85)'; c.stroke();
      c.translate(x - sz * 0.31, y - sz * 0.31); c.scale(sz * 0.62 / 24, sz * 0.62 / 24);
      c.fillStyle = '#fff'; c.fill(path, R.fill || 'nonzero');
      c.restore();
    },
    footRing(c, r, col, rgb, a, w = 2.5) {
      const p = this.tile(r[0], r[1]);
      c.beginPath(); c.ellipse(p.x, p.y + p.tw * 0.02, p.tw * 0.4, p.tw * 0.16, 0, 0, 6.283);
      c.fillStyle = `rgba(${rgb},${a * 0.22})`; c.fill();
      c.lineWidth = w; c.strokeStyle = `rgba(${rgb},${a})`; c.stroke();
    },
    drawRoleGround(c, t, RP) {
      const prep = this.phase === 'prep', pulse = 0.75 + 0.25 * Math.sin(t * 4);
      c.save();
      const rows = new Set();
      RP.forEach(({ u, p }) => {
        if (u.role === 'belagerer' && p && !rows.has(p.row)) {
          rows.add(p.row);
          // im Kampf: je näher der Einschlag, desto kräftiger
          const k = prep ? 0.8 * pulse : clamp(1 - (p.at - this.sim.time) / 1.3, 0.25, 1) * (0.7 + 0.3 * Math.sin(t * 14));
          for (let col = 0; col < COLS; col++) {
            this.tileQuad(c, p.row, col);
            c.fillStyle = `rgba(225,70,40,${0.3 * k})`; c.fill();
            c.save(); c.clip();
            const a = this.tile(p.row, col); c.strokeStyle = `rgba(255,120,70,${0.5 * k})`; c.lineWidth = 2;
            for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(a.x + i * a.tw * 0.2 - a.tw * 0.4, a.y + a.tw * 0.4); c.lineTo(a.x + i * a.tw * 0.2 + a.tw * 0.4, a.y - a.tw * 0.4); c.stroke(); }
            c.restore();
            this.tileQuad(c, p.row, col); c.lineWidth = 2; c.strokeStyle = `rgba(200,50,30,${0.85 * k})`; c.stroke();
          }
          const L = this.tile(p.row, -0.62), z = L.tw * 0.36; this.roleBadge(c, 'belagerer', Math.max(z / 2 + 5, L.x), L.y, z);   // ganz vorn reicht das Brett fast bis zum Rand
        }
        if (u.role === 'priester') this.drawPrayer(c, t, u, prep, p);
        if (u.role === 'frostweber' && p) p.cells.forEach(([r, col]) => this.drawIceTile(c, t, r, col, prep ? 0.85 : 1));
        if (u.role === 'fallensteller' && p) p.cells.forEach(([r, col]) => this.drawTrap(c, t, r, col));
        if (u.role === 'tintenwerfer') this.drawInk(c, t, u);
        if (u.role === 'strudel') this.drawVortex(c, t, u, p);
        if (u.role === 'totenrufer' && u.raise !== 0) this.footRing(c, [u.py, u.px], 0, '150,190,70', 0.7 + 0.3 * Math.sin(t * 4), 3);
        if (u.role === 'spiegler') this.footRing(c, [u.py, u.px], 0, '53,181,207', 0.7 + 0.3 * Math.sin(t * 6), 2.5);
        if (u.role === 'brandstifter' && p && p.cells) p.cells.forEach(([r, col]) => this.drawFireTile(c, t, r, col, prep ? 0.55 : p.lit ? 1 : 0.7, p.lit));
        if (u.role === 'banner') this.foes.filter(x => x.alive && x !== u && AG.Sim.cheb(x, u) === 1).forEach(x => this.footRing(c, [x.py, x.px], 0, '235,185,50', 0.9 * pulse));
        if (u.role === 'schild') this.foes.filter(x => x.alive && x !== u && x.c === u.c && x.r < u.r).forEach(x => this.footRing(c, [x.py, x.px], 0, '90,150,240', 0.9 * pulse));
        if (prep && u.role === 'rammbock' && p && p.t && !p.block) [p.t, ...p.also].forEach(h => this.footRing(c, [h.r, h.c], 0, '216,100,42', pulse, 3));
        if (prep && u.role === 'meuchler' && p && p.t) this.footRing(c, [p.t.r, p.t.c], 0, p.block ? '90,150,240' : '230,60,80', pulse, 3);
      });
      c.restore();
    },
    /* Priesterkreis: das Feld um ihn herum, sanft violett; kurz vor dem Gebet leuchtet er auf */
    drawPrayer(c, t, u, prep, p) {
      const r = u.py, col = u.px, a0 = this.tile(r - 1.5, col), a1 = this.tile(r + 1.5, col), m = this.tile(r, col);
      const rx = m.tw * 1.5, ry = (a1.y - a0.y) / 2, cy = (a0.y + a1.y) / 2;
      const soon = !prep && p && p.at != null ? clamp(1 - p.at / 0.8, 0, 1) : 0, k = (prep ? 0.75 : 0.6) + 0.15 * Math.sin(t * 3) + soon * 0.5;
      c.save();
      c.beginPath(); c.ellipse(m.x, cy, rx, ry, 0, 0, 6.283);
      const g = c.createRadialGradient(m.x, cy, 0, m.x, cy, rx);
      g.addColorStop(0, `rgba(170,120,250,${0.16 * k})`); g.addColorStop(0.7, `rgba(150,95,235,${0.28 * k})`); g.addColorStop(1, `rgba(125,70,220,${0.45 * k})`);
      c.fillStyle = g; c.fill();
      c.lineWidth = 6 + soon * 3; c.strokeStyle = `rgba(60,20,110,${0.35 * k})`; c.stroke();
      c.lineWidth = 3 + soon * 2; c.strokeStyle = `rgba(185,140,255,${Math.min(1, 1.1 * k)})`;
      if (prep) { c.setLineDash([9, 6]); c.lineDashOffset = -t * 14; }
      c.stroke(); c.setLineDash([]);
      // Lichtpunkte, die langsam um den Kreis wandern
      for (let i = 0; i < 6; i++) {
        const q = t * 0.5 + i * 1.047;
        c.fillStyle = `rgba(235,220,255,${0.8 * k})`; c.beginPath(); c.arc(m.x + Math.cos(q) * rx, cy + Math.sin(q) * ry, 2.2, 0, 6.283); c.fill();
      }
      c.restore();
    },
    /* Über den Figuren: Zwillingsband, Seelenkette, Diebes-Uhr, Böen- und Sogpfeile */
    drawRoleTop(c, t, RP) {
      const prep = this.phase === 'prep';
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      const arrow = (x0, y0, x1, y1, col, w = 4) => {
        const ang = Math.atan2(y1 - y0, x1 - x0), hs = w * 2.6;
        [[w + 3, 'rgba(20,10,10,.5)'], [w, col]].forEach(([lw, st]) => {
          c.lineWidth = lw; c.strokeStyle = st; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 - Math.cos(ang) * hs * 0.6, y1 - Math.sin(ang) * hs * 0.6); c.stroke();
        });
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 - Math.cos(ang - 0.5) * hs, y1 - Math.sin(ang - 0.5) * hs); c.lineTo(x1 - Math.cos(ang + 0.5) * hs, y1 - Math.sin(ang + 0.5) * hs); c.closePath();
        c.fillStyle = col; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(20,10,10,.6)'; c.stroke();
      };
      const cross = (x, y, s) => { [[7, 'rgba(20,10,10,.55)'], [3.5, '#ff5a4a']].forEach(([w, st]) => { c.lineWidth = w; c.strokeStyle = st; c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); }); };
      RP.forEach(({ u, p }) => {
        if (!p) return;
        if (u.role === 'zwilling' && p.mate && this.foes.indexOf(u) < this.foes.indexOf(p.mate)) {
          const a = this.tile(u.py, u.px), b = this.tile(p.mate.py, p.mate.px), ya = a.y - a.tw * 0.35, yb = b.y - b.tw * 0.35;
          [[6, 'rgba(20,10,10,.4)'], [3, AG.FOE_ROLES.zwilling.color]].forEach(([w, st]) => { c.setLineDash([3, 7]); c.lineDashOffset = -t * 20; c.lineWidth = w; c.strokeStyle = st; c.beginPath(); c.moveTo(a.x, ya); c.lineTo(b.x, yb); c.stroke(); });
          c.setLineDash([]);
          this.roleBadge(c, 'zwilling', (a.x + b.x) / 2, (ya + yb) / 2, a.tw * 0.3);
        }
        if (u.role === 'seelenbinder' && p.a && p.b) {
          const pa = prep ? this.tile(p.a.r, p.a.c) : this.tile(p.a.py, p.a.px), pb = prep ? this.tile(p.b.r, p.b.c) : this.tile(p.b.py, p.b.px);
          const ya = pa.y - pa.tw * 0.3, yb = pb.y - pb.tw * 0.3, n = 7, col = AG.FOE_ROLES.seelenbinder.color, sway = Math.sin(t * 3) * 3;
          for (let i = 0; i <= n; i++) {
            const k = i / n, x = pa.x + (pb.x - pa.x) * k, y = ya + (yb - ya) * k + Math.sin(k * Math.PI) * (8 + sway), ang = Math.atan2(yb - ya, pb.x - pa.x);
            c.save(); c.translate(x, y); c.rotate(ang + (i % 2 ? Math.PI / 2 : 0));
            c.beginPath(); c.ellipse(0, 0, 6, 3.6, 0, 0, 6.283);
            c.lineWidth = 4.5; c.strokeStyle = 'rgba(20,10,10,.5)'; c.stroke();
            c.lineWidth = 2.4; c.strokeStyle = col; c.stroke(); c.restore();
          }
          this.roleBadge(c, 'seelenbinder', (pa.x + pb.x) / 2, (ya + yb) / 2 + 9, pa.tw * 0.28);
        }
        if (u.role === 'dieb' && p.left != null) {
          const a = this.tile(u.py, u.px), w = a.tw * 0.62, x = a.x - w / 2, y = a.y + a.tw * 0.2, k = clamp(p.left / AG.Sim.STEAL_T, 0, 1);
          c.fillStyle = 'rgba(20,12,8,.75)'; c.beginPath(); c.roundRect(x - 2, y - 2, w + 4, 9, 4); c.fill();
          c.fillStyle = k < 0.3 ? '#ff6a4a' : '#ffd36a'; c.beginPath(); c.roundRect(x, y, w * k, 5, 2.5); c.fill();
          this.roleBadge(c, 'dieb', x - 7, y + 2.5, 15);
        }
        if (u.role === 'sturmrufer' && p.moves) {
          const col = AG.FOE_ROLES.sturmrufer.color, k = prep ? 1 : clamp(1 - (p.at - this.sim.time) / 1.3, 0.35, 1);
          c.globalAlpha = k;
          p.moves.forEach(m => {
            const a = this.tile(m.h.r, m.h.c), y = a.y + a.tw * 0.05, dx = a.tw * 0.5 * p.dir;
            if (m.crash) { arrow(a.x - dx * 0.4, y, a.x + dx * 0.55, y, col, 4); cross(a.x + dx * 0.78, y - a.tw * 0.05, a.tw * 0.09); }
            else arrow(a.x - dx * 0.2, y, a.x + dx * 1.45, y, col, 4.5);
          });
          const L = this.tile(p.row, p.dir > 0 ? -0.62 : COLS - 0.38); this.roleBadge(c, 'sturmrufer', L.x, L.y, L.tw * 0.36);
          c.globalAlpha = 1;
        }
        if (u.role === 'strudel' && p.pulls) {
          const col = AG.FOE_ROLES.strudel.color;
          p.pulls.forEach(m => {
            const a = this.tile(m.h.r, m.h.c), y0 = a.y - a.tw * 0.05;
            if (m.hold) { this.roleBadge(c, 'schild', a.x + a.tw * 0.28, y0 - a.tw * 0.5, a.tw * 0.26, '#3f9a5a'); return; }
            if (m.stuck) return;
            const b = this.tile(m.r, m.c); arrow(a.x, y0, b.x, b.y - b.tw * 0.05, col, 4);
          });
        }
      });
      c.restore();
    },
    /* ---------- Großangriffe auf dem Brett ---------- */
    /* Was jeder Träger vorhat und wie viel Zeit bleibt – beim Aufstellen mit den gedachten Plätzen der Helden */
    bigPlans() {
      const fs = this.foes.filter(f => f.big && f.alive && !f.hidden && AG.BIG[f.big]);
      if (!fs.length) return fs;
      const K = AG.BIG_K, mk = (u, hs, prep) => { const B = AG.BIG[u.big], max = prep ? (u.bigFirst || K.first) : u.bigMax;
        return { u, B, K: AG.BIG_KIND[B.kind], rgb: B.rgb || AG.BIG_KIND[B.kind].rgb, p: AG.Sim.bigPlan(u, hs), prep, max, left: prep ? max : (u._bigShow != null ? u._bigShow : u.bigT), due: !prep && u.bigDue != null }; };
      if (this.phase === 'prep') { const hs = this.planHeroes(); return fs.map(u => mk(u, hs, true)); }
      const S = this.sim, hs = S.units.filter(x => x.alive && !x.bench && x.side === 'hero' && x.r0 != null && !(x.riseT > S.time));
      return fs.filter(u => u.bigT != null).map(u => mk(u, hs, false));
    },
    bigGlyph(c, kind, x, y, sz, col = '#fff') {
      const K = AG.BIG_KIND[kind];
      this._bp = this._bp || {};
      const path = this._bp[kind] || (this._bp[kind] = new Path2D(K.d));
      c.save(); c.translate(x - sz / 2, y - sz / 2); c.scale(sz / 24, sz / 24);
      c.fillStyle = col; c.fill(path, K.fill || 'nonzero'); c.restore();
    },
    /* Markiertes Feld: flaches Bodenmuster mit gestrichelter Kante und Schraffur.
       k: 0 (Uhr voll) bis 1 (Einschlag) – so weit ist das Feld von außen nach innen gefüllt; hot: letzte Sekunden */
    drawBigTile(c, t, r, col, rgb, k, hot) {
      const p = this.tile(r, col), tw = p.tw, a = hot ? 0.78 + 0.22 * Math.sin(t * 14) : 1;
      c.save();
      this.tileQuad(c, r, col);
      c.fillStyle = `rgba(${rgb},${0.16 * a})`; c.fill();
      c.save(); c.clip();
      c.strokeStyle = `rgba(${rgb},${0.4 * a})`; c.lineWidth = 2.2;
      for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(p.x + i * tw * 0.17 - tw * 0.45, p.y + tw * 0.45); c.lineTo(p.x + i * tw * 0.17 + tw * 0.45, p.y - tw * 0.45); c.stroke(); }
      c.restore();
      if (k > 0.01) {
        this.tileQuad(c, r, col); this.tileQuad(c, r, col, 0.1 + 0.9 * Math.min(1, k), true);
        c.fillStyle = `rgba(${rgb},${(0.42 + 0.3 * k) * a})`; c.fill('evenodd');
      }
      this.tileQuad(c, r, col);
      c.lineWidth = 4.5; c.strokeStyle = `rgba(40,16,8,${0.28 * a})`; c.stroke();
      c.lineWidth = 2.5; c.strokeStyle = `rgba(${rgb},${0.98 * a})`;
      c.setLineDash([7, 5]); c.lineDashOffset = hot ? -t * 30 : 0;
      c.stroke(); c.setLineDash([]);
      c.restore();
    },
    /* Sekunden bis zum Einschlag (Uhr plus die kurze Ausholzeit) */
    bigLead(u) { return u.bigDue != null ? u.bigDue : u.bigT + AG.BIG_K.cast; },
    /* Die Felder eines Feld-Angriffs im Kampf: Sie bleiben als blasse Spur liegen, glühen vor dem Einschlag auf und schlagen dann sichtbar ein.
       Je Kreuz bzw. Reihe eine Zone: a = Sichtbarkeit, g = Glut. Beide gleiten, damit nichts springt – auch wenn der Gegner fällt oder gestört wird.
       Wandert die Reihe der Bernsteinflut weiter, blendet die alte Zone aus und die neue ein. */
    stepZones(dt) {
      const K = AG.BIG_K;
      for (const u of this.foes) if (u.bigCells || u.bigRows) {
        if (!this.sim) { u._bz = null; continue; }
        const row = u.bigRows ? u.bigRows[(u.bigI || 0) % u.bigRows.length] : null, Z = u._bz || (u._bz = []);
        const live = this.phase === 'fight' && u.alive && !u.hidden && u.bigT != null, lead = live ? this.bigLead(u) : 99;
        if (live && !Z.some(z => z.row === row)) Z.push({ row, a: Z.length ? 0 : 1, g: 0, cells: row == null ? u.bigCells : Array.from({ length: COLS }, (_, x) => [row, x]) });
        for (const z of Z) {
          const on = live && z.row === row, g = on ? clamp(1 - lead / (K.pulse + K.cast), 0, 1) : 0;
          z.g = g > z.g ? g : Math.max(g, z.g - dt * 3);
          z.a += ((on ? K.trace : 0) - z.a) * Math.min(1, dt * 3.5);
          // Funkenregen: Die ersten Funken fallen schon beim Ausholen, damit sie genau zum Einschlag aufkommen
          if (AG.BIG[u.big].rain && live && u.bigDue != null && !z.rain) { z.rain = 1; this.emberRain(z.cells, 2, K.cast - EMBER_FALL - 0.06, 0.1); }
          // Eiszapfen: Sie lösen sich beim Ausholen von der Decke und stecken genau zum Einschlag im Boden
          if (AG.BIG[u.big].ice && live && u.bigDue != null && !z.rain) { z.rain = 1; this.iceFall(z.cells, Math.max(0, u.bigDue - EMBER_FALL)); }
          if (u.bigDue == null) z.rain = 0;
        }
        if (Z.length > 1) u._bz = Z.filter(z => z.row === row || z.a > 0.01 || z.g > 0.01);
      }
      if (this.embers.length) this.embers = this.embers.filter(e => (e.t += dt) < EMBER_FALL + (e.ice ? 0.95 : 0.3));
    },
    /* n Funken je Feld, verteilt über span Sekunden ab delay */
    emberRain(cells, n, delay, span) {
      const rnd = i => { const v = Math.sin(i * 127.1 + this.embers.length * 3.7 + this.clock * 11.3) * 43758.5; return v - Math.floor(v); };
      cells.forEach(([r, x], j) => { for (let i = 0; i < n; i++) { const q = j * 17 + i * 5;
        this.embers.push({ r: r + (rnd(q) - 0.5) * 0.56, c: x + ((i + rnd(q + 1)) / n - 0.5) * 0.72, s: 0.8 + rnd(q + 2) * 0.5, t: -(delay + span * ((i + rnd(q + 3)) / n)) }); } });
    },
    /* Je Feld zwei große Eiszapfen, links und rechts der Figur, dazu ein kleiner davor */
    iceFall(cells, delay) {
      cells.forEach(([r, x], j) => { const m = j % 2 ? -1 : 1;
        [[-0.3 * m, -0.1, 1], [0.3 * m, 0.02, 0.86], [0.06 * m, 0.22, 0.6]].forEach(([dx, dy, s], i) => this.embers.push({ ice: 1, r: r + dy, c: x + dx, s, lean: (dx < 0 ? 1 : -1) * (i === 2 ? 0.05 : 0.12), t: -delay })); });
    },
    /* Einschlag: Die Felder blitzen auf und jeder, der dort steht */
    onBigHit(e) {
      const u = e.u, B = AG.BIG[u.big], rgb = B.rgb || AG.BIG_KIND[B.kind].rgb;
      const cells = e.row != null ? Array.from({ length: COLS }, (_, x) => [e.row, x]) : u.bigCells;
      (e.hit || []).forEach(h => this.bigFlash.push({ t: 0, dur: 0.6, h, rgb }));
      if (!cells) return;
      cells.forEach(([r, x]) => this.bigFlash.push({ t: 0, dur: B.rows ? 1.05 : 0.7, cell: [r, x], rgb: B.ice ? ICE : rgb, amber: B.rows, ice: B.ice }));
      if (B.rain) this.emberRain(cells, 5, 0, 0.45);
    },
    /* Blasse Spur einer Zone: einmal gemalt, danach nur noch als Bild aufgesetzt */
    zoneSprite(z, rgb) {
      const key = [this.W, this.H, this.dpr].join();
      if (z.cv && z.key === key) return z;
      const P = z.cells.flatMap(([r, x]) => [[-0.5, -0.5], [-0.5, 0.5], [0.5, -0.5], [0.5, 0.5]].map(([a, b]) => this.tile(r + a, x + b)));
      const xs = P.map(p => p.x), ys = P.map(p => p.y), x0 = Math.floor(Math.min(...xs)) - 4, y0 = Math.floor(Math.min(...ys)) - 4, w = Math.ceil(Math.max(...xs)) + 4 - x0, h = Math.ceil(Math.max(...ys)) + 4 - y0;
      const cv = document.createElement('canvas'); cv.width = Math.ceil(w * this.dpr); cv.height = Math.ceil(h * this.dpr);
      const g = cv.getContext('2d'); g.setTransform(this.dpr, 0, 0, this.dpr, -x0 * this.dpr, -y0 * this.dpr);
      z.cells.forEach(([r, x]) => this.drawBigTile(g, 0, r, x, rgb, 0));
      return Object.assign(z, { cv, key, x0, y0, w: cv.width / this.dpr, h: cv.height / this.dpr });
    },
    /* Bernsteinflut: Kristalle schießen aus dem Feld und zerfallen wieder */
    drawAmber(c, r, col, q) {
      const p = this.tile(r, col), up = ease(Math.min(1, q / 0.18)), a = q < 0.55 ? 1 : 1 - (q - 0.55) / 0.45, m = (r + col) % 2 ? -1 : 1;
      c.save(); c.globalAlpha *= clamp(a, 0, 1); c.lineJoin = 'round';
      c.beginPath(); c.ellipse(p.x, p.y + p.tw * 0.07, p.tw * 0.3, p.tw * 0.1, 0, 0, 6.283); c.fillStyle = 'rgba(60,24,4,.35)'; c.fill();
      // Gruppe aus fünf Kristallen, die vom Fuß aus auseinanderstreben (je Feld gespiegelt): x, y, Höhe, Breite, Neigung
      [[-0.09, 0, 0.44, 0.075, -0.3], [0.11, 0.01, 0.5, 0.08, 0.24], [0.01, 0.03, 0.62, 0.095, -0.04], [-0.17, 0.06, 0.27, 0.07, -0.62], [0.18, 0.07, 0.3, 0.07, 0.6]].forEach(([dx, dy, h0, w0, lean]) => {
        const h = h0 * p.tw * up, w = w0 * p.tw, l = Math.atan(lean * m), L = (X, Y) => [p.x + dx * m * p.tw + X * Math.cos(l) - Y * Math.sin(l), p.y + (dy + 0.03) * p.tw + X * Math.sin(l) + Y * Math.cos(l)];
        const poly = q => { c.beginPath(); q.forEach(([X, Y], i) => { const [x, y] = L(X, Y); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); };
        const [bx, by] = L(0, 0), [tx, ty] = L(0, -h);
        poly([[-w * 0.62, 0], [-w, -h * 0.62], [w * 0.1, -h], [w * 0.95, -h * 0.72], [w * 0.62, 0]]);
        const g = c.createLinearGradient(tx, ty, bx, by); g.addColorStop(0, '#fff0b8'); g.addColorStop(0.4, '#f9b445'); g.addColorStop(1, '#a9560f');
        c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(84,38,6,.92)'; c.stroke();
        poly([[-w * 0.62, 0], [-w, -h * 0.62], [w * 0.1, -h], [-w * 0.15, -h * 0.56], [-w * 0.08, 0]]); c.fillStyle = 'rgba(255,250,215,.5)'; c.fill();
      });
      c.restore();
    },
    /* Ein Eiszapfen: fällt mit der Spitze voran, steckt dann im Boden, Splitter springen weg, und er zerfällt.
       q: 0–1 Fall, danach Sekunden seit dem Einschlag */
    drawIcicle(c, p, e, q) {
      const h = p.tw * 0.62 * e.s, w = h * 0.2, k = q < 1 ? 0 : (e.t - EMBER_FALL), y0 = q < 1 ? p.y - p.tw * 2.6 * (1 - q * q) : p.y + h * 0.1, a = q < 1 ? Math.min(1, q * 4) : 1 - clamp((k - 0.55) / 0.4, 0, 1);
      if (a <= 0) return;
      c.save(); c.globalAlpha *= a; c.lineJoin = 'round';
      if (q >= 1) {
        // Fuß und wegspringende Splitter
        c.beginPath(); c.ellipse(p.x, p.y, w * 1.9, w * 0.75, 0, 0, 6.283); c.fillStyle = 'rgba(12,32,60,.32)'; c.fill();
        if (k < 0.4) for (let i = 0; i < 5; i++) { const v = (i - 2) / 2, u = k / 0.4, sx = p.x + v * p.tw * 0.32 * ease(u), sy = p.y - Math.sin(Math.min(1, u * 1.05) * Math.PI) * p.tw * (0.26 - Math.abs(v) * 0.1), z = p.tw * 0.045 * e.s * (1 - u * 0.4);
          c.beginPath(); c.moveTo(sx, sy - z * 1.5); c.lineTo(sx + z, sy); c.lineTo(sx, sy + z * 1.2); c.lineTo(sx - z, sy); c.closePath(); c.fillStyle = '#e8f9ff'; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(30,84,140,.9)'; c.stroke(); }
      }
      c.translate(p.x, y0); c.rotate(e.lean || 0);
      const out = [[0, 0], [-w * 0.55, -h * 0.42], [-w, -h * 0.9], [-w * 0.35, -h], [w * 0.45, -h * 0.97], [w, -h * 0.86], [w * 0.5, -h * 0.38]];
      const poly = a2 => { c.beginPath(); a2.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };
      if (q >= 1) { c.beginPath(); c.rect(-p.tw, -p.tw * 2, p.tw * 2, p.tw * 2 - h * 0.08); c.clip(); }   // die Spitze steckt im Boden
      poly(out); const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#5fb4ec'); g.addColorStop(0.55, '#a9e0fb'); g.addColorStop(1, '#f2fcff');
      c.fillStyle = g; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(22,70,124,.92)'; c.stroke();
      poly([[0, 0], [-w * 0.55, -h * 0.42], [-w, -h * 0.9], [-w * 0.35, -h], [-w * 0.05, -h * 0.5]]); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill();
      c.restore();
    },
    /* Eis an den Füßen eines Eingefrorenen (vor der Figur) */
    drawFrozen(c, it, left) {
      const w = it.tw, a = clamp(left / 0.25, 0, 1);
      c.save(); c.globalAlpha *= a; c.lineJoin = 'round';
      [[-0.27, 0.02, 0.3, -0.28], [0.27, 0.02, 0.27, 0.3], [-0.12, 0.07, 0.36, -0.1], [0.13, 0.08, 0.31, 0.14], [0.01, 0.1, 0.2, 0]].forEach(([dx, dy, h0, l]) => {
        const h = h0 * w, b = h * 0.27; c.save(); c.translate(it.x + dx * w, it.y + dy * w); c.rotate(l);
        c.beginPath(); c.moveTo(-b, 0); c.lineTo(-b * 0.9, -h * 0.62); c.lineTo(0, -h); c.lineTo(b, -h * 0.68); c.lineTo(b * 0.9, 0); c.closePath();
        const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, '#f4fdff'); g.addColorStop(0.5, '#a4defa'); g.addColorStop(1, '#4fa3df');
        c.fillStyle = g; c.fill(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(22,70,124,.9)'; c.stroke();
        c.beginPath(); c.moveTo(-b, 0); c.lineTo(-b * 0.9, -h * 0.62); c.lineTo(0, -h); c.lineTo(-b * 0.15, -h * 0.55); c.lineTo(-b * 0.1, 0); c.closePath(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill(); c.restore();
      });
      c.restore();
    },
    /* Fangnetz über einem Helden: einmal gemalt (Speichen und durchhängende Fäden), dann nur noch als Bild aufgesetzt */
    netSprite() {
      const key = this.dpr; if (this._net && this._net.key === key) return this._net;
      const S = 120, cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(S * key); const g = cv.getContext('2d'); g.scale(key, key); g.translate(S / 2, S / 2); g.lineCap = g.lineJoin = 'round';
      const N = 10, R = i => S * (0.445 + 0.035 * Math.sin(i * 2.4)), A = i => i / N * Math.PI * 2 + 0.16 + 0.07 * Math.sin(i * 1.7), P = (i, k) => [Math.cos(A(i)) * R(i % N) * k * 0.84, Math.sin(A(i)) * R(i % N) * k];
      const web = () => { g.beginPath();
        for (let i = 0; i < N; i++) { g.moveTo(0, 0); g.lineTo(...P(i, 1.04)); }
        [0.26, 0.5, 0.74, 0.96].forEach(k => { for (let i = 0; i < N; i++) { const a = P(i, k), b = P(i + 1, k), m = [(a[0] + b[0]) / 2 * 0.82, (a[1] + b[1]) / 2 * 0.82]; g.moveTo(...a); g.quadraticCurveTo(m[0], m[1], ...b); } });
        g.stroke(); };
      g.strokeStyle = 'rgba(52,26,92,.85)'; g.lineWidth = 3.6; web(); g.strokeStyle = '#f6f0ff'; g.lineWidth = 1.7; web();
      return (this._net = { key, cv, S });
    },
    drawNet(c, it, H, left, all) {
      const s = this.netSprite(), on = ease(clamp((all - left) / 0.16, 0, 1)), a = clamp(left / 0.3, 0, 1), h = H * 1.12 * (0.45 + 0.55 * on) * (2 - a), t = this.clock;
      c.save(); c.globalAlpha *= a * Math.min(1, 0.3 + on); c.translate(it.x, it.y - H * 0.46); c.rotate(0.035 * Math.sin(t * 7)); c.scale(1 + 0.02 * Math.sin(t * 9), 1);
      c.drawImage(s.cv, -h / 2, -h / 2, h, h); c.restore();
    },
    /* Kristallpanzer des Kolosses: geschliffene Hülle, bekommt mit jedem Viertel mehr Risse. x/y sind die Füße, H die Höhe der Figur */
    shellSprite(H, st) {
      const key = [Math.round(H), this.dpr, st].join(), C = this._shell = this._shell || new Map(); if (C.has(key)) return C.get(key);
      if (C.size > 12) C.clear();
      const k = H * 1.24 / 122, w = 124 * k, h = 130 * k, cv = document.createElement('canvas'); cv.width = Math.ceil(w * this.dpr); cv.height = Math.ceil(h * this.dpr);
      const g = cv.getContext('2d'); g.scale(this.dpr * k, this.dpr * k); g.translate(4, 4); g.lineJoin = g.lineCap = 'round';
      const path = q => { g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
      // Leuchten um die Hülle, dann jede Facette mit eigenem Verlauf (Licht von links oben)
      path(SHELL.O); g.closePath(); g.save(); g.shadowColor = 'rgba(110,205,255,.95)'; g.shadowBlur = 9 * k * this.dpr; g.lineWidth = 3; g.strokeStyle = '#9fe0ff'; g.stroke(); g.restore();
      SHELL.F.forEach(([q, o]) => { const X = q.map(z => z[0]), Y = q.map(z => z[1]), gr = g.createLinearGradient(Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)), v = Math.min(0.72, o * 1.25 + 0.08);
        gr.addColorStop(0, `rgba(236,251,255,${v})`); gr.addColorStop(0.55, `rgba(140,212,252,${v * 0.8})`); gr.addColorStop(1, `rgba(70,150,226,${v * 0.75})`);
        path(q); g.closePath(); g.fillStyle = gr; g.fill(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(240,252,255,.75)'; g.stroke(); });
      SHELL.R.slice(0, st).forEach(r => r.forEach(q => { path(q); g.lineWidth = 3.4; g.strokeStyle = 'rgba(24,74,134,.6)'; g.stroke(); g.lineWidth = 1.5; g.strokeStyle = '#ffffff'; g.stroke(); }));
      path(SHELL.O); g.closePath(); g.lineWidth = 4.6; g.strokeStyle = 'rgba(16,58,112,.75)'; g.stroke(); g.lineWidth = 2.4; g.strokeStyle = '#9fe0ff'; g.stroke();
      const o = { cv, w: cv.width / this.dpr, h: cv.height / this.dpr, k }; C.set(key, o); return o;
    },
    drawShell(c, u, x, y, H, t) {
      const prep = !this.sim, f = prep ? 1 : u.bigArm / (u.bigArm0 || 1), s = this.shellSprite(H, f > 0.75 ? 0 : f > 0.5 ? 1 : f > 0.25 ? 2 : 3);
      const grow = u._armT == null ? 1 : ease(clamp((t - u._armT) / 0.4, 0, 1)), hot = !prep && (u.bigDue != null || u.bigT <= AG.BIG_K.pulse), z = (0.6 + 0.4 * grow) * (hot ? 1 + 0.018 * Math.sin(t * 16) : 1);
      c.save(); c.translate(x, y + H * 0.12); c.scale(z, z); c.globalAlpha *= grow * (0.93 + 0.07 * Math.sin(t * 2.2));
      c.drawImage(s.cv, -s.w / 2, -s.h + 4 * s.k, s.w, s.h);
      // ein Glanz wandert über die Facetten; vor dem Sturm und bei Treffern leuchtet die ganze Hülle
      const O = q => { c.beginPath(); q.forEach(([X, Y], i) => { const a = (X - 58) * s.k, b = (Y - 122) * s.k; i ? c.lineTo(a, b) : c.moveTo(a, b); }); c.closePath(); };
      const g = t * 0.7 % 2.6; if (g < SHELL.F.length * 0.09) { const i = Math.floor(g / 0.09); O(SHELL.F[i][0]); c.fillStyle = `rgba(255,255,255,${0.4 * Math.sin((g / 0.09 - i) * Math.PI)})`; c.fill(); }
      const gl = (hot ? 0.2 + 0.16 * Math.sin(t * 16) : 0) + (u.flash > 0 ? 0.3 * u.flash / 0.16 : 0);
      if (gl > 0.01) { O(SHELL.O); c.fillStyle = `rgba(214,244,255,${Math.min(0.55, gl)})`; c.fill(); }
      c.restore();
    },
    /* Der Panzer zerspringt: seine Facetten fliegen auseinander – beim Kristallsturm bis über das ganze Brett */
    drawShatter(c) {
      for (const f of this.shatter) {
        const m = this.tile(f.r, f.c), k = f.H * 1.24 / 122, q = f.t / f.dur, e = ease(q), a = 1 - Math.pow(q, 2.2), cx = m.x, cy = m.y + f.H * 0.12 - 61 * k;
        c.save(); c.lineJoin = 'round';
        if (f.storm) {   // Druckwelle über das Brett
          const rx = m.tw * (0.6 + 4.2 * e); c.globalAlpha = 1 - q;
          [[9, 'rgba(18,64,120,.4)'], [5, 'rgba(120,205,255,.95)'], [2, '#f2fcff']].forEach(([lw, st]) => { c.beginPath(); c.ellipse(m.x, m.y, rx, rx * 0.72, 0, 0, 6.283); c.lineWidth = lw; c.strokeStyle = st; c.stroke(); });
        }
        c.globalAlpha = a;
        const L = f.storm ? 3 : 1;
        for (let n = 0; n < L; n++) SHELL.F.forEach(([pt, o], i) => {
          const mx = pt.reduce((s, z) => s + z[0], 0) / pt.length, my = pt.reduce((s, z) => s + z[1], 0) / pt.length, an = Math.atan2(my - 61, mx - 58) + n * 0.42 + 0.2 * Math.sin(i * 3.1), d = f.H * (f.storm ? 0.9 + 0.75 * n + 0.35 * Math.sin(i * 1.9 + n) : 0.42 + 0.16 * Math.sin(i * 2.3)) * e;
          const x = cx + (mx - 58) * k + Math.cos(an) * d * (f.storm ? 1.15 : 1), y = cy + (my - 61) * k + Math.sin(an) * d + (f.storm ? 0 : f.H * 0.5 * q * q), z = (f.storm ? 0.5 : 0.62) * (1 - 0.45 * q);
          c.save(); c.translate(x, y); c.rotate((i % 2 ? 1 : -1) * q * (2.2 + i * 0.25)); c.beginPath();
          pt.forEach(([X, Y], j) => { const u2 = (X - mx) * k * z, v = (Y - my) * k * z; j ? c.lineTo(u2, v) : c.moveTo(u2, v); }); c.closePath();
          c.fillStyle = i % 2 ? '#c9efff' : '#8fd2f6'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(20,66,122,.9)'; c.stroke(); c.restore();
        });
        c.restore();
      }
    },
    /* Fallende Funken (über den Figuren) und ihr Aufkommen am Boden (darunter) */
    drawEmbers(c, ground) {
      const rgb = AG.BIG_KIND.feld.rgb;
      c.save(); c.lineCap = 'round';
      for (const e of this.embers) {
        if (e.t < 0) continue;
        const p = this.tile(e.r, e.c), q = e.t / EMBER_FALL;
        if (e.ice) { if ((q >= 1) === !!ground) this.drawIcicle(c, p, e, q); continue; }
        if (q < 1 && !ground) {
          const H = p.tw * 1.7, y = p.y - H * (1 - q * q), x = p.x + p.tw * 0.24 * (1 - q), L = p.tw * 0.34 * e.s;
          c.globalAlpha = Math.min(1, q * 5);
          c.beginPath(); c.moveTo(x + L * 0.16, y - L); c.lineTo(x, y); c.lineWidth = 5.5 * e.s; c.strokeStyle = `rgba(${rgb},.55)`; c.stroke();
          c.beginPath(); c.moveTo(x + L * 0.1, y - L * 0.6); c.lineTo(x, y); c.lineWidth = 2.6 * e.s; c.strokeStyle = '#ffe9a8'; c.stroke();
        } else if (q >= 1 && ground) {
          const k = (e.t - EMBER_FALL) / 0.3, a = 1 - k, w = p.tw * (0.07 + 0.17 * ease(k)) * e.s;
          c.globalAlpha = a;
          c.beginPath(); c.ellipse(p.x, p.y, w, w * 0.42, 0, 0, 6.283); c.fillStyle = `rgba(255,236,170,${0.75 * a})`; c.fill(); c.lineWidth = 2; c.strokeStyle = `rgba(${rgb},.95)`; c.stroke();
          for (let i = -1; i <= 1; i++) { const sx = p.x + i * w * 1.1, sy = p.y - Math.sin(Math.min(1, k * 1.2) * 2.6) * p.tw * (0.16 - Math.abs(i) * 0.05); c.beginPath(); c.arc(sx, sy, 1.7 * e.s, 0, 6.283); c.fillStyle = '#ffd36a'; c.fill(); }
        }
      }
      c.restore();
    },
    drawBigGround(c, t, BP) {
      const K = AG.BIG_K, S = this.sim;
      c.save();
      // Die markierten Felder: Es trifft, wer beim Einschlag dort steht. Im Kampf bleiben sie blass liegen und glühen vor dem Einschlag auf (stepZones).
      this.foes.forEach(u => (u._bz || []).forEach(z => {
        if (z.a < 0.02 && z.g < 0.02) return;
        const B = AG.BIG[u.big], rgb = B.rgb || AG.BIG_KIND[B.kind].rgb;
        c.globalAlpha = Math.max(z.a, z.g);
        if (z.g > 0.02) z.cells.forEach(([r, col]) => this.drawBigTile(c, t, r, col, rgb, z.g, true));
        else { const s = this.zoneSprite(z, rgb); c.drawImage(s.cv, s.x0, s.y0, s.w, s.h); }
        c.globalAlpha = 1;
      }));
      BP.forEach(P => {
        const { u, p } = P, k = P.prep ? 0 : P.due ? 1 : clamp(1 - P.left / P.max, 0, 1), hot = !P.prep && (P.due || P.left <= K.pulse);
        if (P.prep && p && p.row != null) for (let col = 0; col < COLS; col++) this.drawBigTile(c, t, p.row, col, P.rgb, 0);
        else if (P.prep && p && p.cells) p.cells.forEach(([r, col]) => this.drawBigTile(c, t, r, col, P.rgb, 0));
        if (P.B.kind === 'ruf') {
          // Kreis um den Rufer: Wellen laufen von ihm nach außen, kurz vor dem Ruf schneller
          const m = this.tile(u.py, u.px), sp = hot ? 2.2 : 0.8;
          for (let i = 0; i < 3; i++) {
            const q = (t * sp * 0.4 + i / 3) % 1, rx = m.tw * (0.36 + q * 0.6), al = Math.sin(q * Math.PI) * (P.prep ? 0.95 : 0.65 + 0.35 * k);
            c.beginPath(); c.ellipse(m.x, m.y + m.tw * 0.02, rx, rx * 0.4, 0, 0, 6.283);
            c.lineWidth = 5; c.strokeStyle = `rgba(60,30,5,${al * 0.3})`; c.stroke();
            c.lineWidth = 2.6; c.strokeStyle = `rgba(${P.rgb},${al})`; c.stroke();
          }
        }
      });
      // Aschenmal: Der Gezeichnete steht in einem pulsierenden Ring, solange ihn alle Gegner angreifen
      if (S) this.heroes.forEach(h => {
        if (!h.alive || !(h.markT > S.time)) return;
        const m = this.tile(h.py, h.px), rgb = AG.BIG_KIND.ziel.rgb, pu = 0.5 + 0.5 * Math.sin(t * 10), end = clamp((h.markT - S.time) / 0.4, 0, 1);
        c.beginPath(); c.ellipse(m.x, m.y + m.tw * 0.02, m.tw * (0.44 + 0.03 * pu), m.tw * (0.18 + 0.012 * pu), 0, 0, 6.283);
        c.fillStyle = `rgba(${rgb},${0.26 * end})`; c.fill();
        c.lineWidth = 5; c.strokeStyle = `rgba(24,12,40,${0.4 * end})`; c.stroke();
        c.lineWidth = 2.8; c.strokeStyle = `rgba(${rgb},${(0.75 + 0.25 * pu) * end})`; c.stroke();
      });
      // Einschlag: Die Felder blitzen auf, und unter jedem Getroffenen springt ein heller Ring auf
      this.bigFlash.forEach(f => { if (!f.cell) return;
        const q = f.t / f.dur, a = Math.max(0, 1 - q * (f.amber ? 1.6 : 1.15));
        if (a > 0) { this.tileQuad(c, ...f.cell); c.fillStyle = `rgba(${f.ice ? '215,242,255' : '255,238,190'},${0.8 * a * a})`; c.fill(); c.lineWidth = 3; c.strokeStyle = `rgba(${f.rgb},${a})`; c.stroke(); }
        if (f.amber) this.drawAmber(c, f.cell[0], f.cell[1], q);
      });
      if (this.embers.length) this.drawEmbers(c, true);
      this.bigFlash.forEach(f => {
        if (f.cell) return;
        const h = f.h, m = this.tile(h.py, h.px), q = f.t / f.dur, a = 1 - q;
        c.beginPath(); c.ellipse(m.x, m.y + m.tw * 0.02, m.tw * (0.3 + 0.35 * ease(q)), m.tw * (0.12 + 0.14 * ease(q)), 0, 0, 6.283);
        c.fillStyle = `rgba(255,240,200,${0.45 * a * a})`; c.fill();
        c.lineWidth = 3; c.strokeStyle = `rgba(${f.rgb},${a})`; c.stroke();
      });
      c.restore();
    },
    /* Uhr als Ring: dunkle Scheibe, farbiger Bogen, in der Mitte die Sekunden (beim Aufstellen das Zeichen der Art) */
    drawBigRing(c, t, P, x, y, R) {
      const K = AG.BIG_K, u = P.u, hot = !P.prep && (P.due || P.left <= K.pulse), fx = u._bigFx;
      const s = hot ? 1 + 0.09 * Math.sin(t * 14) : fx ? 1 + 0.25 * Math.max(0, 1 - fx.t / 0.25) : 1, r = R * s;
      const frac = P.prep ? 1 : P.due ? 1 : clamp(1 - P.left / P.max, 0, 1);
      c.save(); c.lineCap = 'butt';
      c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fillStyle = '#211729'; c.fill();
      c.lineWidth = 1.6; c.strokeStyle = 'rgba(14,8,6,.9)'; c.stroke();
      const rr = r - 2.6;
      c.beginPath(); c.arc(x, y, rr, 0, 6.283); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.17)'; c.stroke();
      if (frac > 0.004) { c.beginPath(); c.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + 6.2832 * frac); c.strokeStyle = P.K.color; c.stroke(); }
      if (P.prep) this.bigGlyph(c, P.B.kind, x, y, r * 1.02);
      else {
        const n = P.due ? 0 : Math.max(1, Math.ceil(P.left - 0.02));
        c.font = `700 ${Math.round(r * 1.06)}px Cinzel, serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillStyle = hot ? '#ffe9c0' : '#fff'; c.fillText(n, x, y + r * 0.06);
      }
      // gestört: der Ring blitzt hell auf, daneben steigt „+2 s“ auf
      if (fx) {
        const a = Math.max(0, 1 - fx.t / 0.45);
        if (a > 0) { c.beginPath(); c.arc(x, y, r + 1.5, 0, 6.283); c.lineWidth = 3; c.strokeStyle = `rgba(255,255,255,${a})`; c.stroke();
          c.beginPath(); c.arc(x, y, r + 3 + (1 - a) * 9, 0, 6.283); c.lineWidth = 2; c.strokeStyle = `rgba(190,235,255,${a * 0.8})`; c.stroke(); }
        const pr = fx.t / 0.9, ty = y - r - 5 - ease(Math.min(1, pr * 1.4)) * 14;
        c.globalAlpha = pr > 0.65 ? 1 - (pr - 0.65) / 0.35 : 1;
        c.font = '700 12px Cinzel, serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
        const txt = '+' + Math.round(fx.v) + ' s';
        c.lineWidth = 3.5; c.strokeStyle = 'rgba(16,10,20,.92)'; c.strokeText(txt, x, ty); c.fillStyle = '#bfeaff'; c.fillText(txt, x, ty);
      }
      c.restore();
    },
    /* Marke über einem Helden: farbige Scheibe mit dem Zeichen der Art und einem Zeiger nach unten (für alle Arten gleich groß) */
    bigMark(c, t, x, y, sz, kind, color, hot) {
      const s = sz * (hot ? 1 + 0.12 * Math.sin(t * 14) : 1), edge = 'rgba(20,12,8,.85)';
      c.save();
      c.beginPath(); c.moveTo(x - s * 0.26, y + s * 0.38); c.lineTo(x, y + s * 0.78); c.lineTo(x + s * 0.26, y + s * 0.38); c.closePath();
      c.fillStyle = color; c.fill(); c.lineWidth = 1.6; c.strokeStyle = edge; c.stroke();
      c.beginPath(); c.arc(x, y, s / 2, 0, 6.283); c.fillStyle = color; c.fill(); c.lineWidth = 1.6; c.strokeStyle = edge; c.stroke();
      this.bigGlyph(c, kind, x, y, s * 0.68);
      c.restore();
    },
    /* Über den Figuren: die Uhr am Lebensbalken und beim Ziel-Angriff die Marke über dem Helden, den er meint – schon beim Aufstellen und
       im Kampf, wohin er auch läuft. Feld-Angriffe brauchen keine Marken: Da sprechen die Felder. */
    drawBigTop(c, t, BP, list) {
      const K = AG.BIG_K, S = this.sim, prep = this.phase === 'prep';
      if (this.embers.length) this.drawEmbers(c, false);
      if (this.shatter.length) this.drawShatter(c);
      c.save();
      // Marken je Held sammeln (ein Held kann mehrere tragen: sie stehen dann nebeneinander)
      const marks = new Map(), add = (h, m) => { const hu = h.u || h; if (!marks.has(hu)) marks.set(hu, { h, list: [] }); marks.get(hu).list.push(m); };
      const active = h => !prep && S && (h.u || h).markT > S.time;
      BP.forEach(P => {
        const p = P.p, hot = !P.prep && (P.due || P.left <= K.pulse);
        if (!p) return;
        if (P.B.kind === 'ziel' && p.t && !active(p.t)) add(p.t, { kind: 'ziel', col: P.K.color, hot, from: P.prep ? P.u : null });
      });
      // das Mal selbst: solange es wirkt, pulsiert die Marke
      if (!prep && S) this.heroes.forEach(h => { if (h.alive && h.markT > S.time) add(h, { kind: 'ziel', col: AG.BIG_KIND.ziel.color, hot: true }); });
      marks.forEach(({ h, list: ms }, hu) => {
        const hp = prep ? this.tile(h.r, h.c) : this.tile(hu.py, hu.px), sz = hp.tw * 0.31;
        const my = hp.y - this.unitH(hu, hp) * 0.98 - 22 + Math.sin(t * 3) * 1.5;
        ms.forEach((m, i) => {
          const mx = hp.x + (i - (ms.length - 1) / 2) * (sz + 3);
          // Zielmarke: dünne Linie zum Gegner (nur beim Aufstellen)
          if (m.from) {
            const a = this.tile(m.from.py, m.from.px), ay = a.y - this.unitH(m.from, a) * 0.5;
            [[4.5, 'rgba(20,10,30,.35)'], [2, 'rgba(' + AG.BIG_KIND.ziel.rgb + ',.9)']].forEach(([w, st]) => { c.setLineDash([2, 7]); c.lineDashOffset = -t * 16; c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = st; c.beginPath(); c.moveTo(a.x, ay); c.lineTo(mx, my); c.stroke(); });
            c.setLineDash([]);
          }
          this.bigMark(c, t, mx, my, sz, m.kind, m.col, m.hot);
        });
      });
      // die Uhr: mittig über dem Lebensbalken (dort ist immer Platz, auch wenn Gegner nebeneinander stehen); beim Boss über dem Kopf
      BP.forEach(P => {
        const u = P.u, it = list.find(x => x.u === u);
        if (!it) return;
        if (u === this.bossU || it.barX == null) this.drawBigRing(c, t, P, it.x, (it.top || it.y - 60) - (P.B.arm ? 20 + this.unitH(u, it) * 0.12 : 18), 13);
        else this.drawBigRing(c, t, P, it.x, it.barY - (u.elite ? 20.5 : 18.5), 11);
      });
      c.restore();
    },
    /* Frostfeld: blasses Eis mit Kristallen */
    drawIceTile(c, t, r, col, a) {
      const p = this.tile(r, col), tw = p.tw, seed = r * 3.7 + col * 1.3;
      c.save();
      this.tileQuad(c, r, col);
      const g = c.createRadialGradient(p.x, p.y, tw * 0.05, p.x, p.y, tw * 0.55);
      g.addColorStop(0, `rgba(190,232,255,${0.6 * a})`); g.addColorStop(1, `rgba(60,140,225,${0.62 * a})`);
      c.fillStyle = g; c.fill();
      c.lineWidth = 5; c.strokeStyle = `rgba(20,60,120,${0.35 * a})`; c.stroke();
      c.lineWidth = 2.5; c.strokeStyle = `rgba(110,195,255,${a})`; c.stroke();
      c.clip();
      c.strokeStyle = `rgba(255,255,255,${0.75 * a})`; c.lineWidth = 1.4;
      for (let i = 0; i < 3; i++) {
        const x = p.x + Math.sin(seed + i * 2.1) * tw * 0.25, y = p.y + Math.cos(seed * 1.3 + i) * tw * 0.12, s = tw * (0.07 + 0.02 * i);
        for (let k = 0; k < 3; k++) { const q = k * 1.047 + 0.3; c.beginPath(); c.moveTo(x - Math.cos(q) * s, y - Math.sin(q) * s * 0.5); c.lineTo(x + Math.cos(q) * s, y + Math.sin(q) * s * 0.5); c.stroke(); }
      }
      const sh = (t * 0.4 + seed * 0.1) % 1.6 - 0.3;
      c.fillStyle = `rgba(255,255,255,${0.25 * a})`; c.beginPath(); c.ellipse(p.x + (sh - 0.5) * tw, p.y, tw * 0.08, tw * 0.4, 0.5, 0, 6.283); c.fill();
      c.restore();
    },
    /* Falle: eiserner Ring mit Zähnen */
    drawTrap(c, t, r, col) {
      const p = this.tile(r, col), tw = p.tw, rx = tw * 0.3, ry = tw * 0.12, y = p.y + tw * 0.04;
      c.save();
      c.beginPath(); c.ellipse(p.x, y, rx * 1.25, ry * 1.4, 0, 0, 6.283); c.fillStyle = 'rgba(60,35,15,.35)'; c.fill();
      c.lineWidth = 4; c.strokeStyle = '#5a4630'; c.beginPath(); c.ellipse(p.x, y, rx, ry, 0, 0, 6.283); c.stroke();
      c.lineWidth = 2; c.strokeStyle = '#b8a07a'; c.beginPath(); c.ellipse(p.x, y - 1, rx, ry, 0, 0, 6.283); c.stroke();
      c.fillStyle = '#d9cbb0'; c.strokeStyle = '#4a3a28'; c.lineWidth = 1;
      for (let i = 0; i < 10; i++) {
        const q = i / 10 * 6.283, x = p.x + Math.cos(q) * rx, yy = y + Math.sin(q) * ry, h = tw * 0.07 * (Math.sin(q) < 0 ? 0.8 : 1.1);
        c.beginPath(); c.moveTo(x - 3, yy); c.lineTo(x, yy - h); c.lineTo(x + 3, yy); c.closePath(); c.fill(); c.stroke();
      }
      const pulse = 0.5 + 0.5 * Math.sin(t * 4);
      c.lineWidth = 2; c.strokeStyle = `rgba(255,120,80,${0.35 + 0.35 * pulse})`; c.beginPath(); c.ellipse(p.x, y, rx * 1.35, ry * 1.55, 0, 0, 6.283); c.stroke();
      c.restore();
    },
    /* Tintenwolke: dunkle, wabernde Flecken über dem Feld um ihn herum */
    drawInk(c, t, u) {
      const r0 = u.py, c0 = u.px;
      c.save();
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const r = r0 + dr, col = c0 + dc;
        if (r < -0.5 || r > ROWS - 0.5 || col < -0.5 || col > COLS - 0.5) continue;
        const p = this.tile(r, col);
        for (let i = 0; i < 3; i++) {
          const q = t * 0.6 + i * 2.1 + dr * 1.3 + dc * 0.7, x = p.x + Math.cos(q) * p.tw * 0.14, y = p.y + Math.sin(q * 1.3) * p.tw * 0.06, rr = p.tw * (0.3 - i * 0.05);
          const g = c.createRadialGradient(x, y, 0, x, y, rr);
          g.addColorStop(0, 'rgba(35,20,65,.6)'); g.addColorStop(0.6, 'rgba(45,28,80,.35)'); g.addColorStop(1, 'rgba(40,25,70,0)');
          c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rr, rr * 0.5, 0, 0, 6.283); c.fill();
        }
      }
      c.restore();
    },
    /* Strudelkreis: zwei Felder um ihn, kreisende Bögen; kurz vor dem Sog kräftiger */
    drawVortex(c, t, u, p) {
      const m = this.tile(u.py, u.px), a0 = this.tile(u.py - 2.5, u.px), a1 = this.tile(u.py + 2.5, u.px);
      const rx = m.tw * 2.5, ry = (a1.y - a0.y) / 2, cy = (a0.y + a1.y) / 2;
      const soon = this.phase !== 'prep' && p && p.at != null ? clamp(1 - p.at / 1.3, 0, 1) : 0, k = 0.55 + soon * 0.45;
      c.save();
      c.beginPath(); c.ellipse(m.x, cy, rx, ry, 0, 0, 6.283);
      c.fillStyle = `rgba(30,140,180,${0.12 * k})`; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = `rgba(60,180,220,${0.8 * k})`; c.setLineDash([8, 6]); c.lineDashOffset = t * 20; c.stroke(); c.setLineDash([]);
      const sp = t * (1.2 + soon * 3);
      for (let i = 0; i < 3; i++) {
        const f = 0.35 + i * 0.22;
        c.lineWidth = 3; c.strokeStyle = `rgba(90,200,235,${0.55 * k})`;
        c.beginPath(); c.ellipse(m.x, cy, rx * f, ry * f, 0, sp + i * 2, sp + i * 2 + 2.2); c.stroke();
      }
      c.restore();
    },
    /* Brandfeld: Glut im Feld, darüber züngelnde Flammen (vor dem Kampf ruhiger, mit gestricheltem Rand) */
    drawFireTile(c, t, r, col, a, lit) {
      const p = this.tile(r, col), tw = p.tw, seed = r * 7.3 + col * 3.1;
      c.save();
      this.tileQuad(c, r, col);
      const g = c.createRadialGradient(p.x, p.y + tw * 0.05, tw * 0.05, p.x, p.y, tw * 0.55);
      const fl = 0.85 + 0.15 * Math.sin(t * 9 + seed) * Math.sin(t * 5.3 + seed * 2);
      g.addColorStop(0, `rgba(255,200,80,${0.55 * a * fl})`); g.addColorStop(0.5, `rgba(235,90,30,${0.42 * a * fl})`); g.addColorStop(1, `rgba(140,30,10,${0.38 * a})`);
      c.fillStyle = g; c.fill();
      c.lineWidth = 2.5; c.strokeStyle = `rgba(255,120,40,${0.95 * a})`;
      if (!lit) { c.setLineDash([7, 5]); c.lineDashOffset = -t * 18; }
      c.stroke(); c.setLineDash([]);
      // Flammenzungen: außen glutrot, innen ein heller Kern; unten kräftig, nach oben durchscheinend
      const n = lit ? 5 : 4, flame = (x, y, h, w, sw, c0, c1) => {
        const fg = c.createLinearGradient(x, y, x, y - h);
        fg.addColorStop(0, c0); fg.addColorStop(0.5, c1); fg.addColorStop(1, 'rgba(255,230,150,0)');
        c.fillStyle = fg; c.beginPath(); c.moveTo(x - w, y);
        c.bezierCurveTo(x - w * 1.3, y - h * 0.45, x + sw - w * 0.5, y - h * 0.7, x + sw, y - h);
        c.bezierCurveTo(x + sw + w * 0.3, y - h * 0.6, x + w * 1.3, y - h * 0.4, x + w, y);
        c.closePath(); c.fill();
      };
      for (let i = 0; i < n; i++) {
        const q = i / (n - 1) - 0.5, ph = t * (lit ? 2.4 : 1.3) + i * 1.9 + seed;
        const x = p.x + q * tw * 0.52, y = p.y + tw * 0.16 - (i % 2) * tw * 0.05;
        const h = tw * (lit ? 0.42 : 0.24) * (0.7 + 0.3 * Math.sin(ph) * Math.sin(ph * 1.7 + 1)) * (1 - Math.abs(q) * 0.7), w = tw * 0.075;
        const sw = Math.sin(ph * 1.3) * w;
        flame(x, y, h, w, sw, `rgba(215,55,15,${0.9 * a})`, `rgba(250,130,35,${0.75 * a})`);
        flame(x + sw * 0.15, y, h * 0.55, w * 0.5, sw * 0.5, `rgba(255,200,80,${0.95 * a})`, `rgba(255,235,150,${0.6 * a})`);
      }
      // aufsteigende Funken
      if (lit) for (let i = 0; i < 3; i++) {
        const k = (t * 0.7 + i / 3 + seed * 0.07) % 1, x = p.x + Math.sin(i * 2.3 + seed + k * 4) * tw * 0.22, y = p.y + tw * 0.1 - k * tw * 0.55;
        c.fillStyle = `rgba(255,210,120,${0.85 * a * (1 - k)})`; c.beginPath(); c.arc(x, y, 1.4 + (1 - k) * 1.2, 0, 6.283); c.fill();
      }
      c.restore();
    },
    drawRoleArrows(c, t, RP) {
      c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      const head = (x, y, ang, sz, col) => {
        c.beginPath(); c.moveTo(x + Math.cos(ang) * sz, y + Math.sin(ang) * sz);
        c.lineTo(x + Math.cos(ang + 2.5) * sz, y + Math.sin(ang + 2.5) * sz); c.lineTo(x + Math.cos(ang - 2.5) * sz, y + Math.sin(ang - 2.5) * sz);
        c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(20,10,10,.6)'; c.stroke();
      };
      const dash = -t * 30;
      RP.forEach(({ u, p }) => {
        if (!p) return;
        const a = this.tile(u.r, u.c);
        if ((u.role === 'meuchler' || u.role === 'sturzflieger') && p.t) {
          // Sprungbogen zum Ziel
          const b = this.tile(p.t.r, p.t.c), col = p.block ? '#6aa8ff' : AG.FOE_ROLES[u.role].color;
          const y0 = a.y - a.tw * 0.25, y1 = b.y - b.tw * 0.15, mx = (a.x + b.x) / 2, my = Math.min(y0, y1) - a.tw * 0.9;
          [[7, 'rgba(20,10,10,.45)'], [3.5, col]].forEach(([w, s]) => {
            c.setLineDash([10, 7]); c.lineDashOffset = dash; c.lineWidth = w; c.strokeStyle = s;
            c.beginPath(); c.moveTo(a.x, y0); c.quadraticCurveTo(mx, my, b.x, y1); c.stroke();
          });
          c.setLineDash([]);
          head(b.x, y1, Math.atan2(y1 - my, b.x - mx), a.tw * 0.16, col);
          if (p.block) this.roleBadge(c, 'schild', b.x, y1 - b.tw * 0.45, b.tw * 0.3, '#3f78c8');
        }
        if (u.role === 'rammbock') {
          // Sturmbahn die Spalte hinunter
          const y0 = a.y + a.tw * 0.15, e = this.tile(p.end + 0.35, u.c), col = p.block ? '#6aa8ff' : AG.FOE_ROLES.rammbock.color;
          [[12, 'rgba(20,10,10,.4)'], [6, col]].forEach(([w, s]) => {
            c.setLineDash([14, 8]); c.lineDashOffset = dash; c.lineWidth = w; c.strokeStyle = s;
            c.beginPath(); c.moveTo(a.x, y0); c.lineTo(e.x, e.y); c.stroke();
          });
          c.setLineDash([]);
          head(e.x, e.y + e.tw * 0.05, Math.atan2(e.y - y0, e.x - a.x), e.tw * 0.2, col);
          if (p.block) this.roleBadge(c, 'schild', e.x, e.y + e.tw * 0.32, e.tw * 0.3, '#3f78c8');
          else if (!p.t) { // gegen die Wand
            c.lineWidth = 4; c.strokeStyle = 'rgba(255,240,220,.9)';
            const s = e.tw * 0.1, X = e.x, Y = e.y + e.tw * 0.34;
            c.beginPath(); c.moveTo(X - s, Y - s); c.lineTo(X + s, Y + s); c.moveTo(X + s, Y - s); c.lineTo(X - s, Y + s); c.stroke();
          }
        }
      });
      // Spiegler: Magier, die ihn zuerst angreifen würden – der Zauber prallt zurück
      RP.forEach(({ u, p }) => {
        if (u.role !== 'spiegler' || !p || !p.mages) return;
        const s = this.tile(u.r, u.c), sy = s.y - s.tw * 0.35, col = AG.FOE_ROLES.spiegler.color;
        p.mages.forEach(h => {
          const m = this.tile(h.r, h.c), my = m.y - m.tw * 0.4, ang = Math.atan2(my - sy, m.x - s.x);
          const ex = m.x - Math.cos(ang) * m.tw * 0.3, ey = my - Math.sin(ang) * m.tw * 0.3;
          [[6, 'rgba(20,10,10,.45)'], [3, col]].forEach(([w, st]) => {
            c.setLineDash([10, 6]); c.lineDashOffset = -dash; c.lineWidth = w; c.strokeStyle = st;
            c.beginPath(); c.moveTo(s.x, sy); c.lineTo(ex, ey); c.stroke();
          });
          c.setLineDash([]);
          head(ex, ey, ang, m.tw * 0.15, col);
          this.roleBadge(c, 'spiegler', (s.x + ex) / 2, (sy + ey) / 2, m.tw * 0.32);
          this.footRing(c, [h.r, h.c], 0, '53,181,207', 0.75 + 0.25 * Math.sin(t * 6), 3);
        });
      });
      // Antworten der Helden: Jagdpfeile in Heldenfarbe, grüne Ringe unter geschützten Zielen
      const hs = this.planHeroes(), fs = this.foes.filter(f => f.alive);
      hs.forEach(h => {
        const f = AG.Sim.huntTarget(h, fs);
        if (!f) return;
        const a = this.tile(h.r, h.c), b = this.tile(f.r, f.c), col = AG.HEROES[h.kind].color;
        // gepunktete Linie vom Helden zum Fadenkreuz auf dem Gejagten
        const y0 = a.y - a.tw * 0.55, cy = b.y - b.tw * 0.3, R = b.tw * 0.2, ang = Math.atan2(cy - y0, b.x - a.x);
        const x1 = b.x - Math.cos(ang) * R, y1 = cy - Math.sin(ang) * R;
        if (Math.hypot(x1 - a.x, y1 - y0) > R) [[5.5, 'rgba(20,10,10,.45)'], [2.5, col]].forEach(([w, st]) => {
          c.setLineDash([2, 6]); c.lineDashOffset = dash * 0.6; c.lineWidth = w; c.strokeStyle = st;
          c.beginPath(); c.moveTo(a.x, y0); c.lineTo(x1, y1); c.stroke();
        });
        c.setLineDash([]);
        const spin = t * 1.2, pr = R * (1 + 0.06 * Math.sin(t * 5));
        [[5, 'rgba(20,10,10,.5)'], [2.5, col]].forEach(([w, st]) => {
          c.lineWidth = w; c.strokeStyle = st; c.beginPath(); c.arc(b.x, cy, pr, 0, 6.283); c.stroke();
          c.beginPath();
          for (let i = 0; i < 4; i++) { const q = spin + i * 1.5708; c.moveTo(b.x + Math.cos(q) * pr * 0.55, cy + Math.sin(q) * pr * 0.55); c.lineTo(b.x + Math.cos(q) * pr * 1.3, cy + Math.sin(q) * pr * 1.3); }
          c.stroke();
        });
      });
      const hit = [];
      RP.forEach(({ u, p }) => {
        if (!p) return;
        if ((u.role === 'meuchler' || u.role === 'rammbock' || u.role === 'sturzflieger') && p.t && !p.block) hit.push(p.t);
        if (u.role === 'fallensteller' && p.cells) hs.filter(h => p.cells.some(([r, c0]) => h.r === r && h.c === c0)).forEach(h => hit.push(h));
        if (u.role === 'sturmrufer' && p.moves) p.moves.filter(m => m.crash).forEach(m => hit.push(m.h));
        if (u.role === 'seelenbinder' && p.a) { hit.push(p.a); hit.push(p.b); }
        if (u.role === 'belagerer') hs.filter(h => h.r === p.row).forEach(h => hit.push(h));
        if (u.role === 'brandstifter' && p.cells) hs.filter(h => p.cells.some(([r, c0]) => h.r === r && h.c === c0)).forEach(h => hit.push(h));
      });
      new Set(hit).forEach(h => { if (AG.Sim.sheltered(h, hs)) this.footRing(c, [h.r, h.c], 0, '95,207,122', 0.95, 3); });
      c.restore();
    },

    /* Ewige Dämmerung: das Brett wird dunkel (die Figuren bleiben hell) */
    drawDark(c, t) {
      const S = this.sim, a = clamp((S.darkT - S.time) / 0.5, 0, 1) * clamp((S.time - (S.darkT - 4)) / 0.4, 0, 1);
      if (a <= 0) return;
      c.save();
      const g = c.createRadialGradient(this.W / 2, this.H * 0.5, this.W * 0.2, this.W / 2, this.H * 0.5, this.H * 0.7);
      g.addColorStop(0, `rgba(30,12,60,${0.5 * a})`); g.addColorStop(1, `rgba(10,4,24,${0.78 * a})`);
      c.fillStyle = g; c.fillRect(-20, -20, this.W + 40, this.H + 40);
      c.restore();
    },
    /* Schattenfaden: schimmernde Linie zwischen zwei verbundenen Gegnern */
    drawLinks(c, t, list) {
      const S = this.sim;
      for (const it of list) {
        const u = it.u, v = u.link;
        if (!u.alive || !(u.linkT > S.time) || !v || !v.alive || u.uid > v.uid) continue;
        const b = list.find(x => x.u === v); if (!b) continue;
        const y0 = it.y - it.tw * 0.35, y1 = b.y - b.tw * 0.35, a = clamp((u.linkT - S.time) / 0.4, 0, 1);
        c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        const mx = (it.x + b.x) / 2, my = (y0 + y1) / 2 - it.tw * (0.25 + 0.05 * Math.sin(t * 4));
        [[7, 0.18], [2.5, 0.75]].forEach(([w, o]) => {
          c.strokeStyle = `rgba(190,120,255,${o * a})`; c.lineWidth = w;
          c.beginPath(); c.moveTo(it.x, y0); c.quadraticCurveTo(mx, my, b.x, y1); c.stroke();
        });
        c.restore();
      }
    },
    unitPos(u) {
      if (this.drag && this.drag.u === u) {
        return { x: this.drag.x + this.drag.dx, y: this.drag.y + this.drag.dy, tw: this.tile(ROWS - 2, 1).tw, s: 1.04, lift: 1 };
      }
      if (u.bench) {
        return this.benchSlot(Math.max(0, this.benchList().indexOf(u)));
      }
      return this.tile(u.py, u.px);
    },

    bakeBg() {
      const cv = document.createElement('canvas'); cv.width = this.cv.width; cv.height = this.cv.height;
      const g = cv.getContext('2d'); g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      g.drawImage(this.bg, this.ox, this.oy, IMG_W * this.k, IMG_H * this.k);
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
      const L = [[0.142, 0.124, 70, '255,190,90'], [0.868, 0.125, 70, '255,190,90'], [0.615, 0.1, 40, '255,190,90'],
        [0.15, 0.215, 30, '190,150,255'], [0.88, 0.205, 30, '190,150,255'], [0.79, 0.93, 26, '190,150,255']];
      c.save(); c.globalCompositeOperation = 'lighter';
      L.forEach(([x, y, r, col], i) => {
        const [X, Y] = P(x, y), R = r * k * 2.2 * (1 + 0.05 * Math.sin(t * 2.2 + i * 1.7) + 0.03 * Math.sin(t * 3.7 + i));
        c.drawImage(this.glowSprite(col), X - R, Y - R, R * 2, R * 2);
      });
      c.restore();
    },

    tileQuad(c, r, c0, ins = 0.1, add) {
      const a = this.tile(r - 0.5, c0 - 0.5), b = this.tile(r - 0.5, c0 + 0.5), d = this.tile(r + 0.5, c0 - 0.5), e = this.tile(r + 0.5, c0 + 0.5);
      const mx = (a.x + b.x + d.x + e.x) / 4, my = (a.y + b.y + d.y + e.y) / 4;
      const p = q => [q.x + (mx - q.x) * ins, q.y + (my - q.y) * ins];
      const pts = [p(a), p(b), p(e), p(d)];
      if (!add) c.beginPath();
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
      // Ohne Ziehen sehen die Felder immer gleich aus: einmal malen, dann nur noch als Bild aufsetzen
      if (fade > 0 && !this.drag) {
        if (!this.tilesC) {
          const cv = document.createElement('canvas'); cv.width = this.cv.width; cv.height = this.cv.height;
          const g = cv.getContext('2d'); g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
          const d = this.drag; this.drag = null; this.paintTiles(g, prep, 1); this.drag = d;
          this.tilesC = cv;
        }
        c.save(); c.globalAlpha = fade;
        c.drawImage(this.tilesC, 0, 0, this.W, this.H);
        c.restore();
      } else if (fade > 0) this.paintTiles(c, prep, fade);
      // Bank-Mulden leuchten beim Ziehen auf
      if (prep && this.drag) {
        const over = this.drag.drop && this.drag.drop.bench, swap = this.benchSwap(this.drag.u, this.drag.drop);
        c.save();
        for (let i = 0; i < BENCH_N; i++) {
          const s = this.benchSlot(i), hot = over && (!swap || i === this.drag.drop.i);   // über einem Helden leuchtet nur seine Mulde: Die beiden tauschen
          c.beginPath(); c.ellipse(s.x, s.y - s.tw * 0.08, s.tw * 0.5, s.tw * 0.42, 0, 0, 6.283);
          c.fillStyle = hot ? 'rgba(255,214,120,.28)' : 'rgba(255,236,190,.12)'; c.fill();
          c.lineWidth = 2; c.strokeStyle = hot ? 'rgba(190,130,30,.95)' : 'rgba(190,140,50,.6)'; c.stroke();
        }
        c.restore();
      }
    },

    paintTiles(c, prep, fade) {
      c.save();
      for (let r = 0; r < ROWS; r++) for (let col = 0; col < COLS; col++) {
          if (r >= HERO_ROW - 1 && r < HERO_ROW) continue;   // Niemandsland bleibt frei
          const mine = r >= HERO_ROW;
          this.tileQuad(c, r, col);
          const dropHere = this.drag && this.drag.drop && !this.drag.drop.bench && this.drag.drop.r === r && this.drag.drop.c === col;
          if (mine) {
            const good = prep && this.drag && this.drag.moved && (this.posOf(this.drag.u, r, col) || {}).on;
            c.fillStyle = dropHere ? 'rgba(255,214,120,.45)' : good ? 'rgba(255,200,80,.34)' : `rgba(255,236,190,${(this.drag ? 0.22 : 0.1) * fade})`;
            c.fill();
            c.lineWidth = dropHere || good ? 2.5 : 1.5;
            c.strokeStyle = dropHere ? 'rgba(190,130,30,1)' : good ? 'rgba(214,150,30,.95)' : `rgba(190,140,50,${(this.drag ? 0.75 : 0.45) * fade})`;
            c.stroke();
          } else {
            c.fillStyle = `rgba(160,40,40,${0.07 * fade})`; c.fill();
            c.lineWidth = 1.2; c.strokeStyle = `rgba(170,60,50,${0.35 * fade})`; c.stroke();
          }
        }
      c.restore();
    },

    unitH(u, p) { return p.tw * 1.04 * u.size * (AG.SPRITES.units[skinOf(u)].grow || 1); },

    /* Giftpfützen: grün schimmernde Lachen auf dem Feld, blenden zum Ende hin aus */
    drawHazards(c, t) {
      c.save();
      for (const z of this.sim.hazards) {
        const p = this.tile(z.r, z.c), a = Math.min(1, z.t / 0.6, (z.dur - z.t) / 0.25 + 0.2), rw = p.tw * 0.44;
        const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, rw);
        g.addColorStop(0, `rgba(150,230,60,${0.55 * a})`); g.addColorStop(0.7, `rgba(90,170,30,${0.45 * a})`); g.addColorStop(1, 'rgba(60,120,20,0)');
        c.fillStyle = g; c.beginPath(); c.ellipse(p.x, p.y, rw, rw * 0.36, 0, 0, 6.283); c.fill();
        c.lineWidth = 1.5; c.strokeStyle = `rgba(190,255,110,${0.5 * a})`;
        c.beginPath(); c.ellipse(p.x, p.y, rw * 0.8, rw * 0.28, 0, 0, 6.283); c.stroke();
        // kleine Blasen
        for (let i = 0; i < 3; i++) {
          const k = (t * 0.9 + i / 3 + z.r * 0.13 + z.c * 0.29) % 1, bx = p.x + Math.sin(i * 2.4 + z.c) * rw * 0.45, by = p.y - k * p.tw * 0.08;
          c.fillStyle = `rgba(210,255,140,${0.6 * a * (1 - k)})`; c.beginPath(); c.arc(bx, by, 1.6 + i * 0.5, 0, 6.283); c.fill();
        }
      }
      c.restore();
    },

    drawShadow(c, it) {
      const { u } = it, w = it.tw * 0.36 * u.size;
      const a = u.alive === false ? Math.max(0, 0.35 - u.koT * 0.2) : 0.38;
      c.beginPath(); c.ellipse(it.x, it.y, w, w * 0.32, 0, 0, 6.283);
      c.fillStyle = `rgba(6,4,12,${a})`; c.fill();
      if (u.alive === false || u.bench || this.drag && this.drag.u === u) return;
      const hero = u.side === 'hero', rw = it.tw * 0.34 * Math.max(1, u.size * 0.85);
      // Gold: der Held steht auf seinem starken Platz (nur beim Aufstellen)
      const gold = hero && this.phase === 'prep' && (this.posOf(u) || {}).on;
      c.save();
      c.beginPath(); c.ellipse(it.x, it.y, rw, rw * 0.34, 0, 0, 6.283);
      c.fillStyle = gold ? 'rgba(255,200,80,.22)' : hero ? 'rgba(120,230,210,.14)' : u.elite ? 'rgba(255,170,60,.2)' : 'rgba(240,90,80,.14)'; c.fill();
      c.lineWidth = u.elite || gold ? 3 : 2; c.strokeStyle = gold ? 'rgba(255,206,92,.98)' : hero ? 'rgba(130,235,215,.85)' : u.elite ? 'rgba(255,196,90,.95)' : 'rgba(240,100,85,.85)'; c.stroke();
      if (u.elite) { c.beginPath(); c.ellipse(it.x, it.y, rw * 1.18, rw * 0.4, 0, 0, 6.283); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,150,60,.6)'; c.stroke(); }
      // Rucksack: ein Sternfeld dieses Helden hat gerade ausgelöst
      if (u._sfR != null) {
        const q = (this.clock - u._sfR) / 0.7;
        if (q >= 1 || q < 0) u._sfR = null;
        else this.goldRing(c, it.x, it.y, it.tw, q < 0.35 ? 1 : 1 - (q - 0.35) / 0.65, u._sfK);
      }
      // … oder sein Medaillon ist angetippt (in der Pause übernimmt das drawHl)
      if (this.medSel && !this.userPaused && this.medHeroes(this.medSel).includes(u)) this.goldRing(c, it.x, it.y, it.tw, 1);
      c.restore();
    },

    /* Kleine Marke mit dem Bild eines Stücks für die Zahl am Ziel: dieselbe helle Scheibe wie im Medaillon der Leiste, damit man das
       Stück auf jedem Grund erkennt (einmal vorbereitet, dann nur noch kopiert) */
    numPic(icon) {
      const C = this._numPic || (this._numPic = {});
      if (C[icon]) return C[icon];
      const im = img(AG.iconSrc(icon));
      if (!im.complete || !im.naturalWidth) return null;
      const N = 72, R = 31, cv = document.createElement('canvas'); cv.width = cv.height = N;
      const x = cv.getContext('2d'), m = N / 2;
      x.beginPath(); x.arc(m, m + 1.5, R + 2.5, 0, 6.283); x.fillStyle = 'rgba(16,9,15,.55)'; x.fill();            // Schatten nach unten
      x.beginPath(); x.arc(m, m, R + 1.5, 0, 6.283); x.fillStyle = '#20140c'; x.fill();
      const g = x.createRadialGradient(m, m - R * 0.36, 0, m, m, R); g.addColorStop(0, '#fff8e6'); g.addColorStop(0.62, '#efdfbb'); g.addColorStop(1, '#cfb98b');
      x.beginPath(); x.arc(m, m, R - 2, 0, 6.283); x.fillStyle = g; x.fill(); x.lineWidth = 4; x.strokeStyle = '#5e3a18'; x.stroke();
      // das Motiv mit seinem kleinsten Umkreis mittig in die Scheibe
      const F = (AG.FITC && AG.FITC[icon]) || [0, 0, 0.5], S = (R - 8) / F[2], k = Math.min(S / im.naturalWidth, S / im.naturalHeight), w = im.naturalWidth * k, h = im.naturalHeight * k;
      x.drawImage(im, m - F[0] * S - w / 2, m - F[1] * S - h / 2, w, h);
      return (C[icon] = cv);
    },

    drawUnit(c, it, t) {
      const u = it.u;
      let pose = u.anim ? u.anim.pose : (u.moving || (this.sim && this.sim.time - (u.movedAt || -9) < 0.18) ? 'run' : 'idle');
      if (!u.alive) pose = 'ko';
      if (this.drag && this.drag.u === u) pose = 'run';
      const P = poseOf(skinOf(u), pose);
      if (!P.im.complete || !P.im.naturalWidth) return;
      const m = AG.SPRITES.units[skinOf(u)];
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
      if (u.shield - (u.bigArm || 0) > 1 && u.alive) {
        c.save(); c.globalCompositeOperation = 'lighter';
        const R = H * 0.62, cy = y - H * 0.45, gr = c.createRadialGradient(x, cy, R * 0.55, x, cy, R);
        gr.addColorStop(0, 'rgba(255,226,160,0)'); gr.addColorStop(0.8, `rgba(255,214,140,${0.16 + 0.05 * Math.sin(t * 4)})`);
        gr.addColorStop(1, 'rgba(255,214,140,0)');
        c.fillStyle = gr; c.beginPath(); c.ellipse(x, cy, R * 0.8, R, 0, 0, 6.283); c.fill(); c.restore();
      }
      // Blickrichtung des Bildes: Helden-Bilder schauen nach rechts, Gegner-Bilder nach links
      const V = AG.VARIANT[u.kind], native = AG.HEROES[u.kind] || (V && AG.HEROES[V.base]) ? 1 : -1, flip = u.face !== native ? -1 : 1;
      if (V && V.type === 'echo') alpha *= 0.82 + 0.06 * Math.sin(t * 3 + ph);
      const w = P.meta.w * sc, h = P.meta.h * sc, ax = P.meta.ax * sc, ay = P.meta.ay * sc;
      if (u.alive && this.sim && u.phaseT > this.sim.time && !(u.stoneT > this.sim.time) && !u.ascended) alpha *= 0.45 + 0.1 * Math.sin(t * 8);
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
      // Zwielicht-Varianten: violetter Schimmer um die Figur
      if (V && u.alive) {
        const au = tint(P.im, V.type === 'echo' ? '#b98cff' : '#8a5cff');
        if (au) {
          const kk = 1.08; c.globalCompositeOperation = 'lighter';
          c.globalAlpha = alpha * (0.45 + 0.15 * Math.sin(t * 2.4 + ph));
          c.drawImage(au, -ax * kk, -ay * kk, w * kk, h * kk);
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = alpha;
        }
      }
      c.drawImage(P.im, -ax, -ay, w, h);
      if (V) {
        const ti = tint(P.im, V.type === 'echo' ? '#7d55e0' : '#4a2fa0');
        if (ti) { c.globalAlpha = alpha * (V.type === 'echo' ? 0.4 : 0.3); c.drawImage(ti, -ax, -ay, w, h); c.globalAlpha = alpha; }
      } else if (sk(u.kind) !== u.kind) {
        const ti = tint(P.im, AG.HEROES[u.kind].color);
        if (ti) { c.globalAlpha = alpha * 0.5; c.drawImage(ti, -ax, -ay, w, h); c.globalAlpha = alpha; }
      }
      // Brand: glimmt orange
      if (u.alive && this.sim && u.burnT > this.sim.time) {
        const bu = tint(P.im, '#ff7a2a');
        if (bu) { c.globalAlpha = alpha * (0.3 + 0.12 * Math.sin(t * 9)); c.drawImage(bu, -ax, -ay, w, h); c.globalAlpha = alpha; }
      }
      // Steinhaut: grau erstarrt
      if (u.alive && this.sim && u.stoneT > this.sim.time) {
        const st = tint(P.im, '#8d8a9c');
        if (st) { c.globalAlpha = alpha * 0.7; c.drawImage(st, -ax, -ay, w, h); c.globalAlpha = alpha; }
      }
      // Sumpffluch: violetter Schimmer
      if (u.alive && this.sim && u.curseT > this.sim.time) {
        const cu = tint(P.im, '#a04ae0');
        if (cu) { c.globalAlpha = alpha * (0.32 + 0.1 * Math.sin(t * 5)); c.drawImage(cu, -ax, -ay, w, h); c.globalAlpha = alpha; }
      }
      // Frost: verlangsamte Einheiten schimmern eisblau, eingefrorene deutlich stärker
      const ice = u.alive && this.sim && u.iceT > this.sim.time;
      if (ice || u.alive && this.sim && u.slowT > this.sim.time) {
        const fr = tint(P.im, ice ? '#3f9be4' : '#7fd4ff');
        if (fr) { c.globalAlpha = alpha * (ice ? 0.5 : 0.45); c.drawImage(fr, -ax, -ay, w, h); c.globalAlpha = alpha; }
      }
      if (u.flash > 0) {
        const wh = white(P.im);
        if (wh) { c.globalAlpha = alpha * (u.flash / 0.16) * 0.4; c.drawImage(wh, -ax, -ay, w, h); }
      }
      c.restore();
      if (ice) this.drawFrozen(c, it, u.iceT - this.sim.time);
      if (u.alive && this.sim && u.netT > this.sim.time) this.drawNet(c, it, H, u.netT - this.sim.time, AG.BIG.fangnetz.net);
      if (u.alive && u.big && AG.BIG[u.big].arm && (!this.sim || u.bigArm > 0)) this.drawShell(c, u, it.x, it.y, H, t);
      u._spr = [P.im, x, y, rot, sx * flip, sy, ax, ay, w, h, alpha];   // für drawHl
      // Treffbox für Ziehen
      u._box = { x0: x - w * 0.4, x1: x + w * 0.4, y0: y - h, y1: y + it.tw * 0.2 };
      u._foot = { x: it.x, y: it.y };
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
      if (u.side === 'hero' && u.bench) return;
      if (u === this.bossU) return; // Boss-Leben steht oben in der Kopfzeile
      const w = clamp(it.tw * 0.62 * Math.max(1, u.size * 0.75), 38, 84), h = 6;
      const x = it.x - w / 2, y = (it.top || it.y - 60) - 6;
      c.save();
      c.fillStyle = u.elite ? '#e9b04e' : 'rgba(10,8,16,.85)';
      if (u.elite) { roundRect(c, x - 3, y - 3, w + 6, h + 6, 4); c.fill(); c.fillStyle = 'rgba(10,8,16,.9)'; }
      roundRect(c, x - 1.5, y - 1.5, w + 3, h + (u.maxMana ? 6 : 3), 3); c.fill();
      u._bar = u.elite ? [x - 3, y - 3, w + 6, h + 6] : [x - 1.5, y - 1.5, w + 3, h + (u.maxMana ? 6 : 3)];   // für drawHl
      const f = clamp(u.hp / u.maxHp, 0, 1);
      c.fillStyle = u.side === 'hero' ? '#8fd16a' : '#e2675a';
      if (u.side === 'hero' && f < 0.35) c.fillStyle = '#f0c040';
      roundRect(c, x, y, w * f, h, 2); c.fill();
      // Gift: der violette Teil am Ende des Lebens – so viel nimmt es in den nächsten Sekunden
      const po = Math.min(f, this.poiPart(u));
      if (po * w >= 1) { c.fillStyle = '#b05fe0'; roundRect(c, x + w * (f - po), y, w * po, h, 2); c.fill(); }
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
      if (u.role) this.roleBadge(c, u.role, x - (u.elite ? 31 : 11), y + 3, 19);
      it.barX = x; it.barY = y + 3;
      // Eigenschaften: Runen rechts neben dem Balken
      if (u.aff) u.aff.forEach((a, i) => { const ri = rune(a); if (ri.complete) c.drawImage(ri, x + w + 1 + i * 19, y - 7, 20, 20); });
      // Kriegsgeheul wirkt: Doppelpfeil nach oben, rechts am Balken
      if (u.side === 'foe' && this.sim && this.sim.howlT > this.sim.time) {
        const hx = x + w + 9 + (u.aff ? u.aff.length * 19 : 0), hy = y + 3, a = Math.min(1, (this.sim.howlT - this.sim.time) / 0.4), up = Math.sin(this.clock * 9) * 1.2;
        c.globalAlpha = a; c.lineCap = 'round'; c.lineJoin = 'round';
        [[5, 'rgba(30,14,4,.9)'], [2.6, AG.BIG_KIND.ruf.color]].forEach(([lw, st]) => { c.lineWidth = lw; c.strokeStyle = st;
          [-4.5, 1.5].forEach(o => { c.beginPath(); c.moveTo(hx - 5, hy + o + 3 - up); c.lineTo(hx, hy + o - 2 - up); c.lineTo(hx + 5, hy + o + 3 - up); c.stroke(); }); });
        c.globalAlpha = 1;
      }
      c.restore();
    },

    /* So viel vom ganzen Leben nimmt das Gift dieser Figur in den nächsten drei Sekunden (0…1) */
    poiPart(u) { if (!u.po || !u.alive) return 0; let v = 0; for (const e of u.po) v += e[3]; return Math.min(1, v * 3 / u.maxHp); },
    /* Vergiftete: ein paar violette Blasen steigen um die Figur auf (je stärker das Gift, desto mehr, höchstens fünf) */
    drawPoison(c, t, list) {
      for (const it of list) {
        const u = it.u, k = this.poiPart(u);
        if (!(k > 0.002) || u.bench) continue;
        const H = this.unitH(u, it), n = Math.min(5, 2 + Math.floor(k * 20)), im = spriteOf('bubble');
        for (let i = 0; i < n; i++) {
          const p = (t * 0.55 + i * 0.618 + u.uid * 0.37) % 1, x = it.x + Math.sin(i * 2.4 + u.uid) * it.tw * 0.27 + Math.sin(t * 2 + i * 1.7) * 1.5, s = it.tw * (0.15 + (i % 3) * 0.04) * (0.7 + p * 0.4);
          c.globalAlpha = Math.min(1, p * 6, (1 - p) * 3.5) * 0.9;
          c.drawImage(im, x - s / 2, it.y - H * (0.05 + p * 0.62) - s / 2, s, s);
        }
        c.globalAlpha = 1;
      }
    },
    /* Was aus dem Rucksack zum Gegner fliegt: Bienen, Schlehendornen, Irrlichter, Sporen */
    drawFlies(c) {
      for (const f of this.flies) {
        const F = FLY[f.kind], a = this.tile(f.r, f.c), b = this.tile(f.to.alive ? f.to.py : f.tr, f.to.alive ? f.to.px : f.tc), h0 = a.tw * 1.22 * a.s * 0.5, h1 = b.tw * 1.22 * b.s * 0.42;
        const x0 = a.x, y0 = a.y - h0, x1 = b.x, y1 = b.y - h1, dx = x1 - x0, dy = y1 - y0, im = spriteOf(f.kind);
        for (let i = 0; i < F.n; i++) {
          const p = clamp((f.t / f.dur - i * F.lag) / (1 - (F.n - 1) * F.lag), 0, 1);
          if (p <= 0 || p >= 1) continue;
          const side = (i - (F.n - 1) / 2) * 0.16 + f.k * F.bow, w = Math.sin(p * Math.PI) * side, s = a.tw * F.size;
          const x = x0 + dx * p - dy * w + (f.kind === 'bee' ? Math.sin(f.t * 34 + i * 2) * 2 : 0), y = y0 + dy * p + dx * w - Math.sin(p * Math.PI) * a.tw * F.arc;
          c.save(); c.globalAlpha = Math.min(1, p * 8, (1 - p) * 8); c.translate(x, y);
          if (F.turn) c.rotate(Math.atan2(dy, dx)); else if (dx < 0) c.scale(-1, 1);
          c.drawImage(im, -s / 2, -s / 2, s, s); c.restore();
        }
      }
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

    /* Schriftgröße einer Zahl ohne ihr Aufploppen: Krits groß, Schaden an Gegnern normal, eigener erlittener Schaden und Heilung
       etwas kleiner; was aus dem Rucksack kommt, etwas größer */
    numSize(n) { return n.crit ? 17 : n.kind === 'word' ? 13 : n.pic ? 14.5 : n.kind === 'dmg' ? 13 : 11.5; },
    /* Zahlen über einer Figur liegen nie aufeinander: Die jüngste steht unten, die älteren weichen weich nach oben aus (n.off = Höhe über
       dem Startpunkt). Mehr als vier übereinander gibt es nicht, dann verblasst die älteste. Der Name einer Fähigkeit steht darüber (s.off). */
    layNums(dt) {
      const by = new Map(), k = Math.min(1, dt * 16);
      for (const n of this.nums) if (n.t >= 0) by.has(n.u) ? by.get(n.u).push(n) : by.set(n.u, [n]);
      for (const [u, l] of by) {
        l.sort((a, b) => a.t - b.t);
        let top = 0;
        l.forEach((n, i) => {
          const z = this.numSize(n), up = n.pic ? z * 0.36 + 10 : z * 0.76, down = n.pic ? 10 - z * 0.36 : 1;
          const want = Math.max(ease(Math.min(1, n.t / (n.life || 1) * 1.3)) * 22, i ? top + down + 2 : 0);
          n.off = n.off == null ? want : Math.max(n.off, n.off + (want - n.off) * k);
          n.dim = i > 3 ? Math.max(0, (n.dim == null ? 1 : n.dim) - dt * 8) : n.dim == null ? 1 : n.dim;
          if (n.dim > 0) top = Math.max(top, n.off + up);
        });
        by.set(u, top);
      }
      for (const s of this.shouts) { const t = by.get(s.u), want = t ? Math.min(74, t + 6) : 0; s.off = s.off == null ? want : s.off + (Math.max(s.off, want) - s.off) * k; }
    },
    drawNums(c) {
      c.save(); c.textAlign = 'center';
      for (const n of this.nums) {
        if (n.t < 0) continue;   // wartet noch (ein Zeichen aus dem Rucksack nach dem anderen)
        const u = n.u, p = this.tile(n.r, n.c + n.jx), pr = n.t / (n.life || 1);
        const H = this.unitH(u, p);
        const y = p.y - H * 0.78 - (n.off || 0);
        const pop = n.crit ? (pr < 0.12 ? 0.7 + pr / 0.12 * 0.55 : 1.25 - Math.min(0.15, (pr - 0.12) * 0.6))
          : (pr < 0.1 ? 0.8 + pr / 0.1 * 0.3 : 1.1 - Math.min(0.1, (pr - 0.1) * 0.8));
        const size = this.numSize(n) * pop;
        c.globalAlpha = (pr > 0.65 ? 1 - (pr - 0.65) / 0.35 : 1) * (n.dim == null ? 1 : n.dim);
        c.font = `700 ${size}px Cinzel, serif`;
        c.lineWidth = 3.5; c.strokeStyle = 'rgba(16,10,20,.92)'; c.lineJoin = 'round';
        const plus = n.kind === 'heal' || n.kind === 'shield' || n.kind === 'mana';
        const txt = n.kind === 'word' ? n.v : (plus ? '+' : '') + n.v + (n.crit ? '!' : '');
        c.fillStyle = n.kind === 'heal' ? '#9cf07a' : n.kind === 'shield' ? '#f0ecdc' : n.kind === 'mana' ? '#8fd0ff' : n.kind === 'word' ? '#ffe28c'
          : n.crit ? '#ffb347' : n.kind === 'hurt' ? '#ff9a8c' : '#fff4dc';
        const pc = n.pic && this.numPic(n.pic);
        if (pc) {
          // Zahl mit dem kleinen Bild des Stücks davor: zusammen mittig über der Figur
          // … und am Brettrand ganz im Bild (lange Worte wie „Steht wieder auf“)
          const ps = (n.crit ? 22 : 20) * pop, tw = c.measureText(txt).width, x0 = Math.max(6, Math.min(this.W - 6 - (ps + 3 + tw), p.x - (ps + 3 + tw) / 2));
          c.drawImage(pc, x0, y - size * 0.36 - ps / 2, ps, ps);
          c.textAlign = 'left'; c.strokeText(txt, x0 + ps + 3, y); c.fillText(txt, x0 + ps + 3, y); c.textAlign = 'center';
        } else { c.strokeText(txt, p.x, y); c.fillText(txt, p.x, y); }
      }
      // Fähigkeitsnamen
      for (const s of this.shouts) {
        const u = s.u, p = this.tile(u.py, u.px), pr = s.t / 1.3;
        const H = this.unitH(u, p);
        // über der Uhr des Großangriffs und über den Zahlen
        const y = Math.min(p.y - H * 1.12 - pr * 14 - (u.big && u.alive ? 26 : 0), p.y - H * 0.78 - (s.off || 0));
        c.globalAlpha = pr < 0.1 ? pr / 0.1 : pr > 0.7 ? 1 - (pr - 0.7) / 0.3 : 1;
        c.font = s.big ? '700 17px Cinzel, serif' : 'italic 700 12px Cinzel, serif';
        c.lineWidth = s.big ? 4 : 3; c.strokeStyle = 'rgba(16,10,20,.9)';
        c.fillStyle = s.col || (u.side === 'hero' ? '#ffe2a0' : '#ffb39a');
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
