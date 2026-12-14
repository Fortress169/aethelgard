/* Beute: Filter, Raster mit Seiten, Details als Popup – nichts scrollt */
AG.Screens.loot = {
  filter: 'all', page: 0, sort: 'rar',
  SORTS: { rar: 'Seltenheit', new: 'Neueste', type: 'Art' },
  RK: { legendary: 0, epic: 1, rare: 2, common: 3 },
  TK: { weapon: 0, armor: 1, trinket: 2, material: 3 },
  PRICE: { common: 12, rare: 35, epic: 90, legendary: 220 },
  price(b) { const I = AG.ITEMS[b.id]; return I.type === 'material' ? 5 : this.PRICE[I.rarity]; },
  FILTERS: [
    { id: 'all', label: 'Alle', icon: 'i-bag' },
    { id: 'weapon', label: 'Waffen', icon: 'it-sword' },
    { id: 'armor', label: 'Rüstung', icon: 'it-shield' },
    { id: 'trinket', label: 'Talism.', icon: 'it-ring' },
    { id: 'material', label: 'Material', icon: 'it-herb' }
  ],
  NAMES: { atk: 'Angriff', def: 'Rüstung', hp: 'Leben', spd: 'Tempo' },

  /* Gesehenes verliert beim Verlassen der Beute sein „Neu“ */
  seen: new Set(),
  leave() {
    if (!this.seen.size) return;
    AG.Save.state.bag.forEach(b => { if (this.seen.has(b.uid)) delete b.isNew; });
    this.seen.clear(); AG.Save.write();
  },

  render(root) {
    const S = AG.Save.state;
    root.innerHTML = `
      <section class="page mx-page">
        <div class="mx-sheet mx-loot">
          <div class="mx-head"><button class="mx-sort" data-a="sort">⇅ <span>${this.SORTS[this.sort]}</span></button><h1>Beute</h1><span class="mx-cnt">${this.cnt()}</span></div>
          <div class="mx-filt">${this.FILTERS.map(f => `
            <button class="mx-f ${f.id === this.filter ? 'on' : ''}" data-f="${f.id}">${AG.icon(f.icon, 'item')}<span>${f.label}</span></button>`).join('')}</div>
          <div class="loot-grid mx-grid"></div>
          <div class="loot-pager"></div>
          <p class="mx-hint">Tippen für Details · Angelegtes findest du beim Helden</p>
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
      type: (a, b) => T[it(a).type] - T[it(b).type] || R[it(a).rarity] - R[it(b).rarity] || b.uid - a.uid }[this.sort];
    return this.free().filter(b => this.filter === 'all' || it(b).type === this.filter).sort(cmp);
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
        ${AG.icon(I.icon, 'item')}${b.qty > 1 ? `<span class="mx-q">${b.qty}</span>` : ''}
        ${b.isNew ? '<span class="mx-newtag">Neu</span>' : ''}</button>`;
    }).join('');
    grid.querySelectorAll('[data-u]').forEach(el => el.onclick = () => this.pop(+el.dataset.u));
    // Filter mit neuen Stücken bekommen einen Punkt
    const S = AG.Save.state;
    this.root.querySelectorAll('[data-f]').forEach(f => f.classList.toggle('has-new',
      this.free().some(b => b.isNew && (f.dataset.f === 'all' || AG.ITEMS[b.id].type === f.dataset.f))));
    const pg = this.root.querySelector('.loot-pager');
    pg.innerHTML = pages > 1 ? `
      <button class="mx-nav" data-p="-1" ${this.page ? '' : 'disabled'}>‹</button>
      <span class="pdots">${Array.from({ length: pages }, (_, i) => `<i class="${i === this.page ? 'on' : ''}"></i>`).join('')}</span>
      <button class="mx-nav" data-p="1" ${this.page < pages - 1 ? '' : 'disabled'}>›</button>` : '';
    pg.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { this.page += +b.dataset.p; this.fill(); });
  },

  /* Gegenstand als Karte mit fester Höhe; mit "vs" steht neben jedem Wert der Unterschied zum angelegten Stück */
  card(b, vs) {
    const I = AG.ITEMS[b.id], R = AG.RARITY[I.rarity], J = vs && AG.ITEMS[vs.id];
    const keys = [...new Set([...Object.keys(I.stats), ...Object.keys((J && J.stats) || {})])];
    const lines = keys.map(k => {
      const v = I.stats[k] || 0, d = J ? this.val(k, v - (J.stats[k] || 0)) : 0;
      return `<div class="mx-ln ${v ? '' : 'gone'}">${AG.icon(AG.Screens.hero.STAT_IC[k])}<span class="g">${v ? '+' + this.val(k, v) : '–'}</span> ${this.NAMES[k]}
        ${d ? `<b class="mx-d ${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${Math.abs(d)}</b>` : ''}</div>`;
    }).join('');
    return `<div class="mx-icard" style="--r:${R.color}">
      <div class="mx-ic-top"><div class="mx-slot" style="--r:${R.color}">${AG.icon(I.icon, 'item')}</div>
        <div><h4>${I.name}${b.qty > 1 ? ` <small>×${b.qty}</small>` : ''}</h4><div class="mx-k">${R.name} · ${AG.ITEM_TYPES[I.type]}</div>
        <div class="mx-vs">${J ? `im Vergleich zu ${J.name}` : ''}</div></div></div>
      <div class="mx-lines">${lines || '<div class="mx-ln mat">Zum Handwerken im Dorf</div>'}</div>
      <div class="mx-flav">„${I.desc}“</div>
    </div>`;
  },

  val(k, v) { return k === 'spd' ? Math.round(v * 100) : v; },

  /* Unterschied I gegenüber J (J darf fehlen); kurz für die Kachel oder ausführlich für die Karte */
  delta(I, J, long) {
    const A = I.stats, B = (J && J.stats) || {}, out = [];
    const SH = { atk: 'Angr.', def: 'Rüst.', hp: 'Leben', spd: 'Tempo' };
    for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
      const v = this.val(k, (A[k] || 0) - (B[k] || 0)); if (!v) continue;
      out.push({ k, v, txt: `${v > 0 ? '+' : '−'}${Math.abs(v)} ${long ? this.NAMES[k] : SH[k]}` });
    }
    if (long) return out.map(o => `<b class="${o.v > 0 ? 'up' : 'dn'}">${o.txt}</b>`).join(' ');
    if (!out.length) return null;
    const m = out.sort((a, b) => Math.abs(b.v) - Math.abs(a.v))[0];
    return { up: out.reduce((s, o) => s + Math.sign(o.v), 0) >= 0 && m.v > 0, txt: m.txt + (out.length > 1 ? ' …' : '') };
  },

  /* Popup aus der Beute: Karte + Held zum Ausrüsten wählen. Feste Größe – nichts verschiebt sich. */
  pop(uid) {
    const S = AG.Save.state, b = S.bag.find(x => x.uid === uid); if (!b) return;
    const I = AG.ITEMS[b.id], gear = I.type !== 'material';
    if (b.isNew) { delete b.isNew; this.seen.delete(uid); AG.Save.write(); }
    const heroes = Object.keys(S.heroes).filter(k => S.heroes[k].unlocked);
    const s = AG.UI.sheet('<div class="mx-pop-in"></div>', { center: true, cls: 'mx-pop', onClose: () => { if (!this.hold && this.root && this.root.isConnected) this.fill(); AG.UI.badges(); } });
    const box = s.el.querySelector('.mx-pop-in');
    let armed = false;
    const draw = () => {
      box.innerHTML = `${this.card(b)}
        ${gear ? `<div class="mx-alts-h">Ausrüsten <span>Held antippen</span></div>
          <div class="mx-heroes">${heroes.map(k => `<button class="mx-hface" data-h="${k}" style="--c:${AG.HEROES[k].color}" aria-label="${AG.HEROES[k].name}">${AG.face(k)}</button>`).join('')}</div>` : ''}
        <div class="mx-row"><button class="mx-btn wood mx-sell ${armed ? 'armed' : ''}" data-a="sell">${armed ? 'Sicher?' : b.qty > 1 ? '1 verkaufen' : 'Verkaufen'}<span class="sep"></span>${AG.UI.cost({ gold: this.price(b) })}</button><button class="mx-btn gold" data-a="x">Schließen</button></div>`;
      box.querySelector('[data-a=x]').onclick = s.close;
      box.querySelector('[data-a=sell]').onclick = () => {
        // Wertvolles erst nach einer Rückfrage
        if (!armed && (I.rarity === 'epic' || I.rarity === 'legendary')) { armed = true; return draw(); }
        const v = this.price(b);
        if (b.qty > 1) b.qty--; else S.bag.splice(S.bag.indexOf(b), 1);
        S.gold += v; AG.Daily.track('sell'); AG.Save.write(); AG.UI.refreshTop(); AG.UI.bump('gold');
        AG.UI.toast(`${I.name} verkauft: +${v} Gold`, 'good');
        armed = false;
        if (S.bag.includes(b)) draw(); else this.vanish(uid, s.close);
      };
      box.querySelectorAll('[data-h]').forEach(el => el.onclick = () => {
        const h = el.dataset.h;
        const prev = S.heroes[h].gear[I.type], prevI = prev && AG.ITEMS[(S.bag.find(x => x.uid === prev) || {}).id];
        this.equip(h, uid); AG.Save.write(); AG.UI.refreshTop();
        AG.UI.toast(`${AG.HEROES[h].name} trägt jetzt ${I.name}${prevI && prevI.name !== I.name ? ` statt ${prevI.name}` : ''}`, 'good');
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

  statText(st) {
    return Object.keys(st).map(k => `+${k === 'spd' ? Math.round(st[k] * 100) + '%' : st[k]} ${this.NAMES[k]}`).join(' · ');
  },

  owner(uid) {
    const H = AG.Save.state.heroes;
    return Object.keys(H).find(k => Object.values(H[k].gear).includes(uid));
  },

  equip(heroId, uid) {
    const S = AG.Save.state, b = S.bag.find(x => x.uid === uid), slot = AG.ITEMS[b.id].type, o = this.owner(uid);
    if (o) for (const k in S.heroes[o].gear) if (S.heroes[o].gear[k] === uid) delete S.heroes[o].gear[k];
    S.heroes[heroId].gear[slot] = uid; delete b.isNew;
  }
};
