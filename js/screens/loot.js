/* Beute: ein Regal mit Böden und Seiten, Details als Popup – nichts scrollt */
AG.Screens.loot = {
  filter: 'all', page: 0,
  /* Die Sortierung bleibt im Spielstand gemerkt */
  get sort() { const k = AG.Save.state.settings.sort; return this.SORTS[k] ? k : 'rar'; },
  set sort(k) { AG.Save.state.settings.sort = k; AG.Save.write(); },
  SORTS: { rar: 'Seltenheit', gain: 'Nutzen', new: 'Neueste', type: 'Art' },
  RK: { legendary: 0, epic: 1, rare: 2, common: 3 },
  TK: { weapon: 0, offhand: 1, helm: 2, armor: 3, boots: 4, trinket: 5, material: 6 },
  PRICE: { common: 12, rare: 35, epic: 90, legendary: 220 },
  price(b) { const I = AG.ITEMS[b.id]; return I.type === 'material' ? 5 : Math.round(this.PRICE[I.rarity] * (1 + (b.plus || 0) * 0.5)); },
  FILTERS: [
    { id: 'all', label: 'Alle', icon: 'i-bag' },
    { id: 'weapon', label: 'Waffen', icon: 'it-sword' },
    { id: 'armor', label: 'Rüstung', icon: 'it-shield' },
    { id: 'trinket', label: 'Talism.', icon: 'it-ring' },
    { id: 'material', label: 'Material', icon: 'it-herb' }
  ],

  /* Filter „Waffen“ umfasst die Nebenhand, „Rüstung“ Helm, Rüstung und Schuhe */
  group(t) { return t === 'helm' || t === 'boots' ? 'armor' : t === 'offhand' ? 'weapon' : t; },

  /* Gesehenes verliert beim Verlassen der Beute sein „Neu“ */
  seen: new Set(),
  leave() {
    this.sel = null;
    if (!this.seen.size) return;
    AG.Save.state.bag.forEach(b => { if (this.seen.has(b.uid)) delete b.isNew; });
    this.seen.clear(); AG.Save.write();
  },

  render(root) {
    const S = AG.Save.state;
    // Material-Reiter nur, wenn man auch Material besitzt (gibt es bisher nur in alten Spielständen)
    const hasMat = S.bag.some(b => AG.ITEMS[b.id] && AG.ITEMS[b.id].type === 'material');
    const filters = this.FILTERS.filter(f => f.id !== 'material' || hasMat);
    if (!filters.some(f => f.id === this.filter)) { this.filter = 'all'; this.page = 0; }
    this.sel = null;
    root.innerHTML = `
      <section class="page mx-page lr">
        <div class="lr-raum"><img src="assets/backgrounds/int_gildenhalle.webp" alt=""></div>
        <div class="mx-loot">
          <div class="mx-head"><button class="mx-sort" data-a="sort">⇅ <span>${this.SORTS[this.sort]}</span></button><h1>Beute</h1><button class="mx-sort r" data-a="many"></button></div>
          <div class="mx-filt">${filters.map(f => `
            <button class="mx-f ${f.id === this.filter ? 'on' : ''}" data-f="${f.id}">${AG.icon(f.icon, 'item')}<span>${f.label}</span></button>`).join('')}</div>
          <div class="lr-regal"><div class="mx-grid"></div></div>
          <div class="lr-fuss"><p class="mx-hint"></p><button class="mx-nav" data-p="-1" aria-label="Zurückblättern">‹</button>
            <div class="lr-info"></div><div class="lr-kn"><button class="mx-btn wood" data-a="stop">Abbrechen</button><button class="mx-btn gold mx-sell" data-a="sellall"></button></div>
            <button class="mx-nav" data-p="1" aria-label="Weiterblättern">›</button></div>
        </div>
      </section>`;
    this.root = root;
    root.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
      if (this.filter === b.dataset.f) return;
      this.filter = b.dataset.f; this.page = 0; this.armed = false;
      root.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b));
      this.fill();
    });
    root.querySelector('[data-a=sort]').onclick = e => {
      const k = Object.keys(this.SORTS); this.sort = k[(k.indexOf(this.sort) + 1) % k.length]; this.page = 0;
      e.currentTarget.querySelector('span').textContent = this.SORTS[this.sort]; this.fill();
    };
    root.querySelector('[data-a=many]').onclick = () => {
      if (!this.sel) return this.many(true);
      // im Verkaufsmodus: alles abwählen – oder wieder das markieren, was keinem Helden nützt
      const v = this.view(), any = v.some(b => this.sel.has(b.uid));
      v.forEach(b => { if (any) this.sel.delete(b.uid); else if (this.junk.has(b.uid)) this.sel.add(b.uid); });
      this.armed = false; this.marks();
    };
    root.querySelectorAll('[data-p]').forEach(b => b.onclick = () => this.blatt(+b.dataset.p));
    // Ändert sich die Höhe des Bildschirms, bekommt das Regal so viele Böden, wie jetzt passen
    if (this._ro) this._ro.disconnect();
    const G = root.querySelector('.mx-grid'); let h0 = 0;
    this._ro = new ResizeObserver(() => { const h = G.clientHeight; if (h0 && h && h !== h0 && !this.busy) this.fill(); h0 = h || h0; }); this._ro.observe(G);
    // Wischen blättert ebenfalls
    const rg = root.querySelector('.lr-regal'); let x0 = null, y0 = 0;
    rg.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    rg.addEventListener('touchend', e => { if (x0 == null) return; const q = e.changedTouches[0], dx = q.clientX - x0; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > 1.6 * Math.abs(q.clientY - y0)) this.blatt(dx < 0 ? 1 : -1); }, { passive: true });
    root.querySelector('[data-a=stop]').onclick = () => this.many(false);
    root.querySelector('[data-a=sellall]').onclick = () => this.sellAll();
    this.marks();
    requestAnimationFrame(() => this.fill());
  },

  /* ---------- Mehrere verkaufen: Antippen wählt aus, Halten zeigt die Karte ---------- */
  sel: null,           // gewählte Stücke (uid); null = Verkaufsmodus ist aus
  junk: new Set(),     // was beim Öffnen schon markiert ist: nützt keinem Helden
  armed: false,
  /* Was keinem Helden etwas bringt – auch keinem, der erst noch dazukommt: Er kommt ohne Ausrüstung und nimmt je Platz das beste
     freie Stück. Episches und Legendäres wird nie von selbst markiert. */
  useless() {
    const free = this.free().filter(b => AG.ITEMS[b.id].type !== 'material'), H = AG.Save.state.heroes, keep = new Set();
    Object.keys(AG.HEROES).filter(h => !(H[h] && H[h].unlocked)).forEach(h => AG.GEAR_SLOTS.forEach(sl => {
      let top = null, td = 0;
      free.forEach(b => { if (!AG.slotsFor(h, b.id).includes(sl)) return; const d = this.gain(h, b.uid, sl); if (d > td) { td = d; top = b.uid; } });
      if (top != null) keep.add(top);
    }));
    return new Set(free.filter(b => ['common', 'rare'].includes(AG.ITEMS[b.id].rarity) && !keep.has(b.uid) && this.best(b) <= 0).map(b => b.uid));
  },
  many(on) {
    this.junk = on ? this.useless() : new Set(); this.sel = on ? new Set(this.junk) : null;
    this.page = 0; this.armed = false; this.fill(); this.marks();
  },
  /* Verkauft wird nur, was zum gewählten Reiter gehört – also was man auch sieht */
  view() { return this.free().filter(b => this.filter === 'all' || this.group(AG.ITEMS[b.id].type) === this.filter); },
  picked() { return this.sel ? this.view().filter(b => this.sel.has(b.uid)) : []; },
  /* Kopf, Fußzeile und Haken an die Auswahl anpassen – die Kacheln bleiben stehen */
  marks() {
    const R = this.root, q = s => R.querySelector(s), on = !!this.sel, P = this.picked(), n = P.length;
    q('.mx-loot').classList.toggle('selling', on);
    R.querySelectorAll('.mx-grid [data-u]').forEach(el => el.classList.toggle('sel', on && this.sel.has(+el.dataset.u)));
    const m = q('[data-a=many]'), jk = this.view().some(b => this.junk.has(b.uid));
    m.textContent = !on ? 'Verkaufen' : n || !jk ? 'Abwählen' : 'Unnützes'; AG.UI.lock(m, (on ? !n && !jk : !this.free().length) ? (on ? 'Tippe zuerst an, was weg kann.' : 'Im Regal liegt nichts, was du verkaufen kannst.') : '');
    q('.mx-hint').innerHTML = !on ? '' : this.armed ? '<b class="lt-warn">Es ist etwas Wertvolles dabei!</b>' : `${jk ? 'Markiert ist, was keinem Helden nützt' : 'Tippe an, was weg kann'} · Halten zeigt die Karte`;
    const v = P.reduce((a, b) => a + this.price(b) * (b.qty || 1), 0), b = q('[data-a=sellall]');
    b.classList.toggle('armed', this.armed); AG.UI.lock(b, n ? '' : 'Tippe zuerst an, was du verkaufen willst.');
    b.innerHTML = `<span class="sl-t">${this.armed ? 'Sicher?' : n ? `${n} verkaufen` : 'Verkaufen'}</span>${AG.UI.cost({ gold: v })}`;
  },
  sellAll() {
    const S = AG.Save.state, P = this.picked(), n = P.length; if (!n) return;
    // Wertvolles erst nach einer Rückfrage
    if (!this.armed && P.some(b => ['epic', 'legendary'].includes(AG.ITEMS[b.id].rarity))) { this.armed = true; return this.marks(); }
    const v = P.reduce((a, b) => a + this.price(b) * (b.qty || 1), 0), cnt = P.reduce((a, b) => a + (b.qty || 1), 0);
    S.bag = S.bag.filter(b => !P.includes(b)); S.gold += v; AG.Daily.track('sell', cnt); AG.Save.write();
    AG.UI.refreshTop(); AG.UI.bump('gold');
    AG.UI.toast(`${cnt === 1 ? AG.itemName(P[0]) : `${cnt} Gegenstände`} verkauft: +${v} Gold`, 'good', 'i-coin');
    P.forEach(b => { this.seen.delete(b.uid); const t = this.root.querySelector(`.mx-grid [data-u="${b.uid}"]`); if (t) t.classList.add('vanish'); });
    this.sel = null; this.junk = new Set(); this.armed = false; this.page = 0; this.marks(); AG.UI.badges();
    this.busy = setTimeout(() => { this.busy = 0; if (this.root.isConnected) this.fill(); }, 260);
  },
  tap(el) {
    if (this.busy) return;
    const u = +el.dataset.u;
    if (!this.sel) return this.pop(u);
    if (this.sel.has(u)) this.sel.delete(u); else this.sel.add(u);
    this.armed = false; this.marks();
  },
  items() {
    const R = this.RK, T = this.TK, it = b => AG.ITEMS[b.id];
    const cmp = { rar: (a, b) => R[it(a).rarity] - R[it(b).rarity] || T[it(a).type] - T[it(b).type] || b.uid - a.uid,
      new: (a, b) => b.uid - a.uid,
      type: (a, b) => T[it(a).type] - T[it(b).type] || R[it(a).rarity] - R[it(b).rarity] || b.uid - a.uid,
      gain: (a, b) => this._best[b.uid] - this._best[a.uid] || R[it(a).rarity] - R[it(b).rarity] || b.uid - a.uid }[this.sort];
    const list = this.view();
    this._best = {}; list.forEach(b => { this._best[b.uid] = this.best(b); });
    // Gesicht am Stück: Für diesen Helden ist es die beste freie Wahl auf seinem Platz (bei mehreren Helden: wem es am meisten bringt)
    this._top = new Map(); const mehr = {};
    const pool = this.free().filter(b => AG.ITEMS[b.id].type !== 'material');
    this.heroes().forEach(h => AG.GEAR_SLOTS.forEach(sl => {
      let top = null, td = 0;
      pool.forEach(b => { if (!AG.slotsFor(h, b.id).includes(sl)) return; const d = this.gain(h, b.uid, sl); if (d > td) { td = d; top = b.uid; } });
      if (top != null && td > (mehr[top] || 0)) { mehr[top] = td; this._top.set(top, h); }
    }));
    // im Verkaufsmodus liegt vorn, was keinem Helden nützt
    const J = this.junk;
    return list.sort((a, b) => (this.sel ? J.has(b.uid) - J.has(a.uid) : 0) || cmp(a, b));
  },

  /* Nur was niemand trägt – Angelegtes sieht man beim Helden */
  free() { return AG.Save.state.bag.filter(b => !this.owner(b.uid)); },

  /* Requisiten für leere Böden, von unten nach oben: [Bild, Seite, Abstand in px, gespiegelt]. Beute leuchtet, Requisiten stehen im Halbdunkel */
  DEKO: [
    [['buecher', 'l', -4], ['truhe', 'm'], ['kerze', 'r', 16]],
    [['globus', 'l', 20], ['rolle', 'r', 24]],
    [['kerze', 'l', 26], ['tinte', 'r', 28]],
    [['laterne', 'l', 24], ['buecher', 'r', -4, 1]],
    [['rolle', 'l', 22, 1], ['globus', 'r', 24, 1]],
    [['tinte', 'l', 30], ['kerze', 'r', 26]]
  ],
  deko(L) {
    return L.map(([n, s, d, m]) => `<i class="lr-d ${n} ${s}${m ? ' sp' : ''}"${d == null ? '' : ` style="${s === 'l' ? 'left' : 'right'}:${d}px"`}><img src="assets/ui/${n === 'truhe' ? 'truhe_offen' : 'deko_' + n}.webp" alt=""></i>`).join('');
  },

  /* So viele Böden, wie auf den Bildschirm passen, je fünf Stücke */
  COLS: 5,
  fill() {
    const grid = this.root.querySelector('.mx-grid'); if (!grid) return;
    const H = grid.clientHeight, C = this.COLS, rows = Math.max(2, Math.floor(H / 74)), rh = Math.floor(H / rows);
    const items = this.items(), per = rows * C, pages = Math.max(1, Math.ceil(items.length / per));
    this.page = Math.min(this.page, pages - 1); this.pages = pages;
    const here = items.slice(this.page * per, (this.page + 1) * per), used = Math.ceil(here.length / C);
    grid.style.setProperty('--rh', rh + 'px'); grid.style.setProperty('--st', Math.min(62, rh - 21) + 'px');
    grid.innerHTML = Array.from({ length: rows }, (_, r) => {
      const L = here.slice(r * C, r * C + C), D = this.DEKO, k = rows - 1 - r, licht = k && D[(k - 1) % D.length].some(d => d[0] === 'kerze') ? 'laterne' : 'kerze';
      return `<div class="lr-boden">${!L.length ? this.deko(D[k % D.length]) : L.length <= C - 2 ? this.deko([[licht, 'r', 20]]) : ''}${L.map(b => this.stueck(b)).join('')}</div>`;
    }).join('');
    // Halten zeigt immer die Karte, auch im Verkaufsmodus (dort wählt Antippen aus)
    grid.querySelectorAll('[data-u]').forEach(el => { el.onclick = () => this.tap(el); AG.UI.hold(el, () => { if (!this.busy) this.pop(+el.dataset.u); }); });
    grid.querySelectorAll('.truhe').forEach(el => el.onclick = () => AG.UI.tip(el, '<p>Was du auf Expeditionen findest,<br>landet hier im Regal.</p>', 'why-t'));
    this.marks();
    // Filter mit neuen Stücken bekommen einen Punkt
    this.root.querySelectorAll('[data-f]').forEach(f => f.classList.toggle('has-new',
      this.free().some(b => b.isNew && (f.dataset.f === 'all' || this.group(AG.ITEMS[b.id].type) === f.dataset.f))));
    this.leiste(items);
  },
  stueck(b) {
    const I = AG.ITEMS[b.id], wer = this._top.get(b.uid);
    if (b.isNew) this.seen.add(b.uid);
    return `<button class="lr-st" data-u="${b.uid}" style="--r:${AG.RARITY[I.rarity].color}" aria-label="${AG.itemName(b).replace(/"/g, '')}"><i class="lr-ring"></i>${AG.icon(I.icon, 'item')}${AG.plusTag(b)}${b.qty > 1 ? `<span class="mx-q">${b.qty}</span>` : ''}${
      b.isNew ? '<span class="lr-neu">Neu</span>' : ''}${wer ? `<span class="lr-wer">${AG.face(wer)}</span>` : ''}</button>`;
  },
  /* Leiste unter dem Regal: wie viel da liegt, was das Gesicht bedeutet, Blättern */
  leiste(L) {
    const q = s => this.root.querySelector(s), P = this.pages, all = this.free().length, n = L.length, b = L.find(x => this._top.has(x.uid)), wer = b && this._top.get(b.uid);
    q('.lr-fuss').classList.toggle('blatt', P > 1);
    q('[data-p="-1"]').disabled = !this.page; q('[data-p="1"]').disabled = this.page >= P - 1;
    q('.lr-info').innerHTML = `<div>${!all ? 'Noch leer – Beute bringst du von Expeditionen mit.' : !n ? 'Davon liegt gerade nichts im Regal.'
      : `<b>${n} ${n === 1 ? 'Gegenstand' : 'Gegenstände'}</b>${wer ? `<span><i class="lr-wer">${AG.face(wer)}</i>${P > 1 ? 'Beste Wahl' : 'Beste Wahl für diesen Helden'}</span>` : ''}`}</div>${
      P > 1 ? `<span class="pdots">${Array.from({ length: P }, (_, i) => `<i class="${i === this.page ? 'on' : ''}"></i>`).join('')}</span>` : ''}`;
  },
  blatt(d) {
    const z = Math.max(0, Math.min((this.pages || 1) - 1, this.page + d)); if (z === this.page || this.busy) return;
    this.page = z; this.fill();
  },

  /* ---------- Werte anzeigen ---------- */
  ORDER: ['hp', 'atk', 'def', 'spd', 'crit', 'ls', 'mana', 'regen'],
  fmt(k, v, sign = true) {
    const S = AG.STATS[k], n = S.pct ? Math.round(v * 100 * (S.dec ? 10 : 1)) / (S.dec ? 10 : 1) : Math.round(v);
    const t = `${String(Math.abs(n)).replace('.', ',')}${S.pct ? ' %' : ''}`;
    return sign ? `${n < 0 ? '−' : '+'}${t}` : (n < 0 ? '−' : '') + t;
  },
  perkText(I) { return Object.keys(I.perk || {}).map(k => AG.PERKS[k](I.perk[k])).join(' · '); },
  stats(I) { return this.ORDER.filter(k => I && I.stats[k]); },

  /* Kampfkraft-Gewinn, wenn Held h das Stück uid auf slot anlegt (ohne slot: der beste erlaubte Platz) */
  gain(h, uid, slot) {
    if (!slot) return this.bestSlot(h, uid).d;
    return Math.round(AG.heroPower(h, AG.gearWith(h, uid, slot))) - Math.round(AG.heroPower(h));
  },
  bestSlot(h, uid) {
    const b = AG.Save.state.bag.find(x => x.uid === uid);
    return AG.slotsFor(h, b.id).map(slot => ({ slot, d: this.gain(h, uid, slot) })).sort((x, y) => y.d - x.d)[0] || { slot: null, d: -Infinity };
  },
  heroes() { const H = AG.Save.state.heroes; return Object.keys(AG.HEROES).filter(k => H[k] && H[k].unlocked); },
  /* Nur Helden, deren Klasse das Stück tragen kann */
  ranking(uid) {
    const b = AG.Save.state.bag.find(x => x.uid === uid);
    return this.heroes().filter(h => AG.canWear(h, b.id)).map(h => Object.assign({ h }, this.bestSlot(h, uid))).sort((a, b) => b.d - a.d);
  },
  best(b) { return AG.ITEMS[b.id].type === 'material' ? -1 : Math.max(-1, ...this.ranking(b.uid).map(x => x.d)); },

  /* Sternfeld eines Stücks auf der Karte (sobald Sternfelder offen sind, AG.UNLOCKS): ein Stern je Sternfeld und die Wirkung, die im Rucksack erwacht.
     Antippen sagt, welchen Nachbarn es dort sucht. */
  starLine(id) {
    const n = AG.Expedition.starsOn() ? AG.STAR.count(id) : 0;
    return n ? `<button class="mx-star" data-star="${id}"><i>${'★'.repeat(n)}</i>${AG.STAR.text(id, 1)}</button>` : '';
  },
  starTip(el) {
    const id = el.dataset.star, n = AG.STAR.count(id), k = AG.pieceKind(id);
    AG.UI.tip(el, `<b>${n > 1 ? 'Zwei Sternfelder' : 'Sternfeld'}</b><br>Braucht im Rucksack: ${k === 'helm' && n > 1 ? 'Rüstung darunter und daneben' : AG.STAR.WHERE[k]}${n > 1 ? `<br>Mit beiden: ${AG.STAR.text(id, 2)}` : ''}`, 'mx-star-tip');
  },
  /* Gegenstand als Karte mit fester Höhe */
  card(b) {
    const I = AG.ITEMS[b.id], R = AG.RARITY[I.rarity], perk = this.perkText(I), IS = AG.itemStats(b);
    const lines = this.stats(I).map(k => `<div class="mx-ln ${IS[k] < 0 ? 'neg' : ''}">${AG.icon(AG.STATS[k].icon)}<span class="g">${this.fmt(k, IS[k])}</span> ${AG.STATS[k].name}</div>`).join('');
    return `<div class="mx-icard" style="--r:${R.color}">
      <div class="mx-ic-top"><div class="mx-slot" style="--r:${R.color}">${AG.icon(I.icon, 'item')}${AG.plusTag(b)}</div>
        <div><h4>${AG.itemName(b)}${b.qty > 1 ? ` <small>×${b.qty}</small>` : ''}</h4><div class="mx-k">${R.name} · ${AG.kindLine(I)}</div>
        <div class="mx-vs">${I.boss ? `Beute vom ${AG.ENEMIES[I.boss].name}` : I.base ? `Gehört fest zu ${AG.HEROES[I.base].name}` : ''}</div></div></div>
      <div class="mx-lines">${lines || '<div class="mx-ln mat">Zum Handwerken im Dorf</div>'}</div>
      <div class="mx-perk">${perk ? `<span>✦ ${perk}</span>` : ''}${this.starLine(b.id)}</div>
      <div class="mx-flav">„${I.desc}“</div>
    </div>`;
  },

  val(k, v) { return k === 'spd' ? Math.round(v * 100) : v; },

  /* Was passiert, wenn Held h das Stück uid auf slot anlegt? gear = seine neue Belegung. Trägt es gerade ein anderer (from), bekommt
     der dafür das bisherige Stück von h (back) auf denselben Platz – sofern er es tragen kann und es ihm mehr bringt als ein leerer
     Platz und nichts anderes dafür weichen muss. fgear = Belegung des anderen danach. */
  plan(h, uid, slot) {
    const S = AG.Save.state, from = this.owner(uid), gear = AG.gearWith(h, uid, slot), out = { gear, from: from && from !== h ? from : null, back: null, fgear: null };
    if (!out.from) return out;
    const G = S.heroes[from].gear, sl = Object.keys(G).find(k => G[k] === uid), bare = Object.assign({}, G), old = S.heroes[h].gear[slot];
    delete bare[sl]; out.fgear = bare;
    const b = old != null && S.bag.find(x => x.uid === old);
    if (b && AG.slotsFor(from, b.id).includes(sl)) {
      const sw = Object.assign({}, bare, { [sl]: old }), w = AG.gearWith(from, old, sl);
      if (Object.keys(bare).every(k => w[k] === bare[k]) && AG.heroPower(from, sw) > AG.heroPower(from, bare)) { out.back = b; out.fgear = sw; }
    }
    return out;
  },

  /* ---------- Vergleich: links das Angelegte, rechts das neue Stück ---------- */
  compare(box, o) {
    const S = AG.Save.state, H = AG.HEROES[o.hero], hs = S.heroes[o.hero];
    // was dabei abgelegt wird: der Platz selbst, bei Zweihändern auch die andere Hand
    const pl = this.plan(o.hero, o.uid, o.slot), ng = pl.gear, keep = Object.values(ng), F = pl.from && AG.HEROES[pl.from];
    const gone = Object.keys(hs.gear).filter(k => !keep.includes(hs.gear[k])).sort((a, b) => (b === o.slot) - (a === o.slot))
      .map(k => S.bag.find(x => x.uid === hs.gear[k])).filter(Boolean);
    // Grundstück: Es tritt zurück, wenn sein Platz belegt wird – und kommt wieder, wenn er frei wird (z. B. Zweihänder gegen Einhandwaffe)
    const bp = { id: AG.BASE_GEAR[o.hero], plus: 0 }, b0 = AG.baseActive(o.hero, hs.gear), b1 = AG.baseActive(o.hero, ng);
    if (b0 && !b1) { if (AG.baseSlot(o.hero) === o.slot) gone.unshift(bp); else gone.push(bp); }
    const back = !b0 && b1 ? bp : null;
    const oldB = gone[0], extra = gone[1], newB = S.bag.find(x => x.uid === o.uid);
    const A = oldB && AG.ITEMS[oldB.id], B = AG.ITEMS[newB.id], AS = {}, BS = AG.itemStats(newB);
    gone.forEach(g => { const t = AG.itemStats(g); for (const k in t) AS[k] = (AS[k] || 0) + t[k]; });
    if (back) { const t = AG.itemStats(back); for (const k in t) BS[k] = (BS[k] || 0) + t[k]; }
    const keys = this.ORDER.filter(k => AS[k] || BS[k]);
    const p0 = Math.round(AG.heroPower(o.hero)), p1 = Math.round(AG.heroPower(o.hero, ng)), dp = p1 - p0;
    const side = (I, b, lab) => {
      if (!I) return `<div class="cv-item none"><small>${lab}</small><div class="mx-slot empty"></div><b>Nichts</b><em>Platz ist frei</em><p></p></div>`;
      const also = b === oldB ? extra : b === newB ? back : null, pk = also ? `+ ${AG.itemName(also)}` : this.perkText(I);
      return `<div class="cv-item" style="--r:${AG.RARITY[I.rarity].color}"><small>${lab}</small>
        <div class="mx-slot">${AG.icon(I.icon, 'item')}${AG.plusTag(b)}</div><b>${AG.itemName(b)}</b><em>${AG.RARITY[I.rarity].name}</em><p>${pk ? (also ? pk : `✦ ${pk}`) : ''}</p></div>`;
    };
    // Kampfkraft: allein über die ganze Breite; wechselt ein Stück den Träger, stehen beide Helden nebeneinander
    const delta = d => d > 0 ? `▲ ${d}` : d < 0 ? `▼ ${-d}` : 'gleich';
    const pw = (h, a, c) => `<div class="cv-power ${c > a ? 'up' : c < a ? 'dn' : ''}"><span class="cv-pf" style="--c:${AG.HEROES[h].color}">${AG.face(h)}</span>
      <span class="cv-pn"><span><b>${a}</b><i>→</i><b>${c}</b></span><em>${delta(c - a)}</em></span></div>`;
    const row = k => {
      const a = AS[k] || 0, c = BS[k] || 0, d = c - a;
      const cell = v => `<span class="${v === 0 ? 'nil' : ''}">${v ? this.fmt(k, v) : '–'}</span>`;
      return `<div class="cv-row">${cell(a)}<i>${AG.icon(AG.STATS[k].icon)}${AG.STATS[k].name}</i>${cell(c)}
        ${d ? `<b class="mx-d ${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${this.fmt(k, d, false).replace('−', '')}</b>` : '<b class="mx-d eq">=</b>'}</div>`;
    };
    box.innerHTML = `
      <div class="cv-head">
        <button class="mx-nav" data-nav="-1" ${o.nav ? '' : 'disabled'} aria-label="Vorheriger">‹</button>
        <div class="cv-who" style="--c:${H.color}"><span class="cv-face">${AG.face(o.hero)}</span><div><b>${H.name}</b><small>${o.navLabel || AG.Screens.hero.SLOTS[o.slot]}</small></div></div>
        <button class="mx-nav" data-nav="1" ${o.nav ? '' : 'disabled'} aria-label="Nächster">›</button>
      </div>
      <div class="cv-items ${(A && (extra || this.perkText(A))) || back || this.perkText(B) ? '' : 'noperk'}">${side(A, oldB, pl.back ? `Geht an ${F.name}` : 'Trägt jetzt')}<span class="cv-vs">vs</span>${side(B, newB, F ? `Von ${F.name}` : 'Neu')}</div>
      <div class="cv-table">${keys.map(row).join('')}</div>
      ${F ? `<div class="cv-two">${pw(o.hero, p0, p1)}${pw(pl.from, Math.round(AG.heroPower(pl.from)), Math.round(AG.heroPower(pl.from, pl.fgear)))}</div>`
        : `<div class="cv-power ${dp > 0 ? 'up' : dp < 0 ? 'dn' : ''}">${AG.icon('i-power')}<span>Kampfkraft</span><b>${p0}</b><i>→</i><b>${p1}</b>
        <em>${delta(dp)}</em></div>`}
      <div class="mx-row"><button class="mx-btn wood" data-a="keep">${F ? 'Zurück' : A ? 'Behalten' : 'Zurück'}</button><button class="mx-btn gold" data-a="swap">${pl.back || (A && !F) ? 'Tauschen' : F ? 'Übernehmen' : 'Anlegen'}</button></div>`;
    box.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => o.nav(+b.dataset.nav));
    box.querySelector('[data-a=keep]').onclick = o.onBack;
    box.querySelector('[data-a=swap]').onclick = () => {
      this.equip(o.hero, o.uid, o.slot); AG.Save.write(); AG.UI.refreshTop(); o.onSwap();
      AG.UI.toast(F ? `${H.name} trägt jetzt ${AG.itemName(newB)}${pl.back ? `, ${F.name} bekommt ${AG.itemName(pl.back)}` : ''}`
        : `${H.name} trägt jetzt ${AG.itemName(newB)}, Kampfkraft ${dp >= 0 ? '+' : '−'}${Math.abs(dp)}`, 'good', AG.ITEMS[newB.id].icon);
    };
  },

  /* ---------- Popup aus der Beute: Karte + „Wem bringt es am meisten?“ ---------- */
  pop(uid) {
    const S = AG.Save.state, b = S.bag.find(x => x.uid === uid); if (!b) return;
    const I = AG.ITEMS[b.id], gear = I.type !== 'material';
    if (b.isNew) { delete b.isNew; this.seen.delete(uid); AG.Save.write(); }
    const s = AG.UI.sheet('<div class="mx-pop-in fixed"></div>', { center: true, cls: 'mx-pop', onClose: () => { if (!this.still && this.root && this.root.isConnected) this.fill(); AG.UI.badges(); } });
    const box = s.el.querySelector('.mx-pop-in');
    let armed = false;
    const rank = gear ? this.ranking(uid) : [];
    const cmp = i => this.compare(box, { hero: rank[i].h, slot: rank[i].slot, uid,
      nav: rank.length > 1 ? dir => cmp((i + dir + rank.length) % rank.length) : null, navLabel: `${i + 1}. Wahl · ${AG.Screens.hero.SLOTS[rank[i].slot]}`,
      onBack: draw, onSwap: () => this.vanish(uid, s.close) });
    const chip = (x, i) => {
      const H = AG.HEROES[x.h], cur = S.heroes[x.h].gear[x.slot], cb = cur && S.bag.find(y => y.uid === cur);
      return `<button class="lp-hero ${i === 0 && x.d > 0 ? 'best' : ''}" data-i="${i}" style="--c:${H.color}" aria-label="${H.name}">
        ${i === 0 && x.d > 0 ? '<span class="lp-best">Beste Wahl</span>' : ''}
        <span class="lp-face">${AG.face(x.h)}${cb ? `<span class="lp-cur" style="--r:${AG.RARITY[AG.ITEMS[cb.id].rarity].color}">${AG.icon(AG.ITEMS[cb.id].icon, 'item')}</span>` : '<span class="lp-free">frei</span>'}</span>
        <b class="${x.d > 0 ? 'up' : x.d < 0 ? 'dn' : ''}">${x.d > 0 ? '+' : x.d < 0 ? '−' : '±'}${Math.abs(x.d)}</b></button>`;
    };
    const draw = () => {
      box.innerHTML = `${this.card(b)}
        ${gear ? `<div class="mx-alts-h">Wem bringt es am meisten? <span>Kampfkraft</span></div>
          ${rank.length ? `<div class="lp-heroes">${rank.map(chip).join('')}</div>` : '<div class="lp-mat">Keiner deiner Helden kann das tragen. Verkaufen lohnt sich.</div>'}` : '<div class="lp-mat">Material wird im Dorf verarbeitet – oder du verkaufst es.</div>'}
        <div class="mx-row"><button class="mx-btn wood mx-sell ${armed ? 'armed' : ''}" data-a="sell"><span class="sl-t">${armed ? 'Sicher?' : b.qty > 1 ? '1 verkaufen' : 'Verkaufen'}</span>${AG.UI.cost({ gold: this.price(b) })}</button><button class="mx-btn gold" data-a="x">Schließen</button></div>`;
      box.querySelector('[data-a=x]').onclick = s.close;
      box.querySelector('[data-a=sell]').onclick = () => {
        // Wertvolles erst nach einer Rückfrage
        if (!armed && (I.rarity === 'epic' || I.rarity === 'legendary')) { armed = true; return draw(); }
        const v = this.price(b);
        if (b.qty > 1) b.qty--; else S.bag.splice(S.bag.indexOf(b), 1);
        S.gold += v; AG.Daily.track('sell'); AG.Save.write(); AG.UI.refreshTop(); AG.UI.bump('gold');
        armed = false;
        if (S.bag.includes(b)) draw(); else this.vanish(uid, s.close);
        AG.UI.toast(`${AG.itemName(b)} verkauft: +${v} Gold`, 'good', 'i-coin');   // erst jetzt: Die Meldung sucht ihren Platz ohne das Fenster
      };
      box.querySelectorAll('[data-i]').forEach(el => el.onclick = () => {
        const i = +el.dataset.i, x = rank[i];
        // belegter Platz (oder Zweihänder, der die andere Hand räumt): erst vergleichen
        const ng = AG.gearWith(x.h, uid, x.slot), g = S.heroes[x.h].gear;
        if (Object.keys(g).some(k => g[k] !== uid && !Object.values(ng).includes(g[k]))) return cmp(i);
        // freier Platz: gleich anlegen
        this.equip(x.h, uid, x.slot); AG.Save.write(); AG.UI.refreshTop();
        this.vanish(uid, s.close);
        AG.UI.toast(`${AG.HEROES[x.h].name} trägt jetzt ${AG.itemName(b)}, Kampfkraft +${x.d}`, 'good', AG.ITEMS[b.id].icon);
      });
    };
    draw();
  },

  /* Popup schließen, dann verschwindet die Kachel sanft, bevor das Raster nachrückt */
  vanish(uid, close) {
    this.still = true; close(); this.still = false;
    if (this.sel) this.sel.delete(uid);
    const t = this.root && this.root.querySelector(`.mx-grid [data-u="${uid}"]`);
    if (!t) return this.root && this.root.isConnected && this.fill();
    t.classList.add('vanish');
    setTimeout(() => { if (this.root.isConnected) this.fill(); }, 260);
  },

  owner(uid) {
    const H = AG.Save.state.heroes;
    return Object.keys(H).find(k => Object.values(H[k].gear).includes(uid));
  },

  equip(heroId, uid, slot) {
    const S = AG.Save.state, b = S.bag.find(x => x.uid === uid);
    slot = slot || this.bestSlot(heroId, uid).slot; if (!slot) return;
    const pl = this.plan(heroId, uid, slot);
    S.heroes[heroId].gear = pl.gear; if (pl.from) S.heroes[pl.from].gear = pl.fgear;
    delete b.isNew;
  }
};
// Sternfeld auf einer Itemkarte antippen (die Karte steckt in mehreren Popups, deshalb einmal für alle)
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.mx-star[data-star]'); if (t) AG.Screens.loot.starTip(t); });
