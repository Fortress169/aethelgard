/* Beute: Filter, Raster mit Seiten, Details als Popup – nichts scrollt */
AG.Screens.loot = {
  filter: 'all', page: 0, sort: 'rar',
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
    root.innerHTML = `
      <section class="page mx-page">
        <div class="mx-sheet mx-loot">
          <div class="mx-head"><button class="mx-sort" data-a="sort">⇅ <span>${this.SORTS[this.sort]}</span></button><h1>Beute</h1><span class="mx-cnt">${this.cnt()}</span></div>
          <div class="mx-filt">${filters.map(f => `
            <button class="mx-f ${f.id === this.filter ? 'on' : ''}" data-f="${f.id}">${AG.icon(f.icon, 'item')}<span>${f.label}</span></button>`).join('')}</div>
          <div class="loot-grid mx-grid"></div>
          <div class="loot-pager"></div>
          <p class="mx-hint"><i class="mx-up-i">▲</i> Beste Wahl für einen Helden</p>
        </div>
      </section>`;
    this.root = root;
    root.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
      if (this.filter === b.dataset.f) return;
      this.filter = b.dataset.f; this.page = 0;
      root.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b));
      this.fill();
    });
    root.querySelector('[data-a=sort]').onclick = e => {
      const k = Object.keys(this.SORTS); this.sort = k[(k.indexOf(this.sort) + 1) % k.length]; this.page = 0;
      e.currentTarget.querySelector('span').textContent = this.SORTS[this.sort]; this.fill();
    };
    requestAnimationFrame(() => this.fill());
  },

  items() {
    const R = this.RK, T = this.TK, it = b => AG.ITEMS[b.id];
    const cmp = { rar: (a, b) => R[it(a).rarity] - R[it(b).rarity] || T[it(a).type] - T[it(b).type] || b.uid - a.uid,
      new: (a, b) => b.uid - a.uid,
      type: (a, b) => T[it(a).type] - T[it(b).type] || R[it(a).rarity] - R[it(b).rarity] || b.uid - a.uid,
      gain: (a, b) => this._best[b.uid] - this._best[a.uid] || R[it(a).rarity] - R[it(b).rarity] || b.uid - a.uid }[this.sort];
    const list = this.free().filter(b => this.filter === 'all' || this.group(it(b).type) === this.filter);
    this._best = {}; list.forEach(b => { this._best[b.uid] = this.best(b); });
    // ▲ nur für Stücke, die für mindestens einen Helden die beste freie Wahl auf ihrem Platz sind
    this._top = new Set();
    const pool = this.free().filter(b => AG.ITEMS[b.id].type !== 'material');
    this.heroes().forEach(h => AG.GEAR_SLOTS.forEach(sl => {
      let top = null, td = 0;
      pool.forEach(b => { if (!AG.slotsFor(h, b.id).includes(sl)) return; const d = this.gain(h, b.uid, sl); if (d > td) { td = d; top = b.uid; } });
      if (top != null) this._top.add(top);
    }));
    return list.sort(cmp);
  },

  /* Nur was niemand trägt – Angelegtes sieht man beim Helden */
  free() { return AG.Save.state.bag.filter(b => !this.owner(b.uid)); },
  cnt() { const n = this.free().length; return `${n} ${n === 1 ? 'Gegenstand' : 'Gegenstände'}`; },

  /* So viele Reihen wie auf den Bildschirm passen */
  fill() {
    const grid = this.root.querySelector('.loot-grid'); if (!grid) return;
    const cols = 5, gap = 9, w = grid.clientWidth, h = grid.clientHeight;
    const cell = (w - gap * (cols - 1)) / cols;
    const rows = Math.max(1, Math.floor((h + gap) / (cell + gap)));
    const per = rows * cols, items = this.items(), pages = Math.max(1, Math.ceil(items.length / per));
    this.page = Math.min(this.page, pages - 1);
    grid.style.gridTemplateRows = `repeat(${rows}, ${cell}px)`;
    grid.innerHTML = Array.from({ length: per }, (_, i) => {
      const b = items[this.page * per + i]; if (!b) return '<div class="mx-slot empty"></div>';
      const I = AG.ITEMS[b.id];
      if (b.isNew) this.seen.add(b.uid);
      return `<button class="mx-slot" data-u="${b.uid}" style="--r:${AG.RARITY[I.rarity].color}">
        ${AG.icon(I.icon, 'item')}${AG.plusTag(b)}${b.qty > 1 ? `<span class="mx-q">${b.qty}</span>` : ''}
        ${b.isNew ? '<span class="mx-newtag">Neu</span>' : ''}${this._top.has(b.uid) ? '<span class="mx-up" title="Bringt einem Helden mehr Kampfkraft">▲</span>' : ''}</button>`;
    }).join('');
    grid.querySelectorAll('[data-u]').forEach(el => el.onclick = () => this.pop(+el.dataset.u));
    // Filter mit neuen Stücken bekommen einen Punkt
    const S = AG.Save.state;
    this.root.querySelectorAll('[data-f]').forEach(f => f.classList.toggle('has-new',
      this.free().some(b => b.isNew && (f.dataset.f === 'all' || this.group(AG.ITEMS[b.id].type) === f.dataset.f))));
    const pg = this.root.querySelector('.loot-pager');
    pg.innerHTML = pages > 1 ? `
      <button class="mx-nav" data-p="-1" ${this.page ? '' : 'disabled'}>‹</button>
      <span class="pdots">${Array.from({ length: pages }, (_, i) => `<i class="${i === this.page ? 'on' : ''}"></i>`).join('')}</span>
      <button class="mx-nav" data-p="1" ${this.page < pages - 1 ? '' : 'disabled'}>›</button>` : '';
    pg.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { this.page += +b.dataset.p; this.fill(); });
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
    return Math.round(AG.heroPower(h, AG.gearWith(h, uid, slot)) - AG.heroPower(h));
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

  /* Sternfeld eines Stücks auf der Karte (ab Stufe 12): ein Stern je Sternfeld und die Wirkung, die im Rucksack erwacht.
     Antippen sagt, welchen Nachbarn es dort sucht. */
  starLine(id) {
    const n = AG.Expedition.starsOn() ? AG.STAR.count(id) : 0;
    return n ? `<button class="mx-star" data-star="${id}"><i>${'★'.repeat(n)}</i>${AG.STAR.text(id, 1)}</button>` : '';
  },
  starTip(el) {
    const id = el.dataset.star, n = AG.STAR.count(id), k = AG.pieceKind(id);
    AG.UI.tip(el, `<b>${n > 1 ? 'Zwei Sternfelder' : 'Sternfeld'}</b><br>Gesucht im Rucksack: ${k === 'helm' && n > 1 ? 'Rüstung darunter und daneben' : AG.STAR.WHERE[k]}${n > 1 ? `<br>Mit beiden: ${AG.STAR.text(id, 2)}` : ''}`, 'mx-star-tip');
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

  /* ---------- Vergleich: links das Angelegte, rechts das neue Stück ---------- */
  compare(box, o) {
    const S = AG.Save.state, H = AG.HEROES[o.hero], hs = S.heroes[o.hero];
    // was dabei abgelegt wird: der Platz selbst, bei Zweihändern auch die andere Hand
    const ng = AG.gearWith(o.hero, o.uid, o.slot), keep = Object.values(ng);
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
      <div class="cv-items ${(A && (extra || this.perkText(A))) || back || this.perkText(B) ? '' : 'noperk'}">${side(A, oldB, 'Trägt jetzt')}<span class="cv-vs">vs</span>${side(B, newB, 'Neu')}</div>
      <div class="cv-table">${keys.map(row).join('')}</div>
      <div class="cv-power ${dp > 0 ? 'up' : dp < 0 ? 'dn' : ''}">${AG.icon('i-power')}<span>Kampfkraft</span><b>${p0}</b><i>→</i><b>${p1}</b>
        <em>${dp > 0 ? `▲ ${dp}` : dp < 0 ? `▼ ${-dp}` : 'gleich'}</em></div>
      <div class="mx-row"><button class="mx-btn wood" data-a="keep">${A ? 'Behalten' : 'Zurück'}</button><button class="mx-btn gold" data-a="swap">${A ? 'Tauschen' : 'Anlegen'}</button></div>`;
    box.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => o.nav(+b.dataset.nav));
    box.querySelector('[data-a=keep]').onclick = o.onBack;
    box.querySelector('[data-a=swap]').onclick = () => {
      const old = oldB && AG.itemName(oldB);
      this.equip(o.hero, o.uid, o.slot); AG.Save.write(); AG.UI.refreshTop();
      AG.UI.toast(`${H.name} trägt jetzt ${AG.itemName(newB)}${old && old !== AG.itemName(newB) ? ` statt ${old}` : ''} · Kampfkraft ${dp >= 0 ? '+' : '−'}${Math.abs(dp)}`, 'good');
      o.onSwap();
    };
  },

  /* ---------- Popup aus der Beute: Karte + „Wem bringt es am meisten?“ ---------- */
  pop(uid) {
    const S = AG.Save.state, b = S.bag.find(x => x.uid === uid); if (!b) return;
    const I = AG.ITEMS[b.id], gear = I.type !== 'material';
    if (b.isNew) { delete b.isNew; this.seen.delete(uid); AG.Save.write(); }
    const s = AG.UI.sheet('<div class="mx-pop-in fixed"></div>', { center: true, cls: 'mx-pop', onClose: () => { if (!this.hold && this.root && this.root.isConnected) this.fill(); AG.UI.badges(); } });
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
        AG.UI.toast(`${AG.itemName(b)} verkauft: +${v} Gold`, 'good');
        armed = false;
        if (S.bag.includes(b)) draw(); else this.vanish(uid, s.close);
      };
      box.querySelectorAll('[data-i]').forEach(el => el.onclick = () => {
        const i = +el.dataset.i, x = rank[i];
        // belegter Platz (oder Zweihänder, der die andere Hand räumt): erst vergleichen
        const ng = AG.gearWith(x.h, uid, x.slot), g = S.heroes[x.h].gear;
        if (Object.keys(g).some(k => g[k] !== uid && !Object.values(ng).includes(g[k]))) return cmp(i);
        // freier Platz: gleich anlegen
        this.equip(x.h, uid, x.slot); AG.Save.write(); AG.UI.refreshTop();
        AG.UI.toast(`${AG.HEROES[x.h].name} trägt jetzt ${AG.itemName(b)} · Kampfkraft +${x.d}`, 'good');
        this.vanish(uid, s.close);
      });
    };
    draw();
  },

  /* Popup schließen, dann verschwindet die Kachel sanft, bevor das Raster nachrückt */
  vanish(uid, close) {
    this.hold = true; close(); this.hold = false;
    const t = this.root && this.root.querySelector(`.mx-grid [data-u="${uid}"]`);
    if (!t) return this.root && this.root.isConnected && this.fill();
    t.classList.add('vanish');
    setTimeout(() => { if (this.root.isConnected) { this.fill(); this.root.querySelector('.mx-cnt').textContent = this.cnt(); } }, 260);
  },

  owner(uid) {
    const H = AG.Save.state.heroes;
    return Object.keys(H).find(k => Object.values(H[k].gear).includes(uid));
  },

  equip(heroId, uid, slot) {
    const S = AG.Save.state, b = S.bag.find(x => x.uid === uid), o = this.owner(uid);
    slot = slot || this.bestSlot(heroId, uid).slot; if (!slot) return;
    if (o && o !== heroId) for (const k in S.heroes[o].gear) if (S.heroes[o].gear[k] === uid) delete S.heroes[o].gear[k];
    S.heroes[heroId].gear = AG.gearWith(heroId, uid, slot); delete b.isNew;
  }
};
// Sternfeld auf einer Itemkarte antippen (die Karte steckt in mehreren Popups, deshalb einmal für alle)
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.mx-star[data-star]'); if (t) AG.Screens.loot.starTip(t); });
