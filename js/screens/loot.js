/* Beute: feste Filterleiste, Raster mit Seiten, Detailtafel unten – nichts scrollt */
AG.Screens.loot = {
  filter: 'all', page: 0, sel: null,
  FILTERS: [
    { id: 'all', label: 'Alle', icon: 'i-bag' },
    { id: 'weapon', label: 'Waffen', icon: 'it-sword' },
    { id: 'armor', label: 'Rüstung', icon: 'it-shield' },
    { id: 'trinket', label: 'Talisman', icon: 'it-ring' },
    { id: 'material', label: 'Material', icon: 'it-herb' }
  ],
  NAMES: { atk: 'Angriff', def: 'Rüstung', hp: 'Leben', spd: 'Tempo' },

  render(root) {
    const S = AG.Save.state;
    root.innerHTML = `
      <section class="page loot-page">
        <div class="page-head"><h2 class="page-title">Beute</h2><span class="page-count">${S.bag.length} Gegenstände</span></div>
        <div class="loot-filters">${this.FILTERS.map(f => `
          <button class="lf ${f.id === this.filter ? 'on' : ''}" data-f="${f.id}">${AG.icon(f.icon, 'item')}<span>${f.label}</span></button>`).join('')}</div>
        <div class="loot-grid"></div>
        <div class="loot-pager"></div>
        <div class="loot-detail panel"></div>
      </section>`;
    this.root = root;
    root.querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
      if (this.filter === b.dataset.f) return;
      this.filter = b.dataset.f; this.page = 0; this.sel = null;
      root.querySelectorAll('[data-f]').forEach(x => x.classList.toggle('on', x === b));
      this.fill(); this.detail();
    });
    requestAnimationFrame(() => this.fill());
    this.detail();
  },

  items() {
    return AG.Save.state.bag.filter(b => this.filter === 'all' || AG.ITEMS[b.id].type === this.filter);
  },

  /* So viele Reihen wie auf den Bildschirm passen */
  fill() {
    const grid = this.root.querySelector('.loot-grid'); if (!grid) return;
    const cols = 5, gap = 8, w = grid.clientWidth, h = grid.clientHeight;
    const cell = (w - gap * (cols - 1)) / cols;
    const rows = Math.max(1, Math.floor((h + gap) / (cell + gap)));
    const per = rows * cols, items = this.items(), pages = Math.max(1, Math.ceil(items.length / per));
    this.page = Math.min(this.page, pages - 1);
    grid.style.gridTemplateRows = `repeat(${rows}, ${cell}px)`;
    grid.innerHTML = Array.from({ length: per }, (_, i) => {
      const b = items[this.page * per + i]; if (!b) return '<div class="slot empty"></div>';
      const I = AG.ITEMS[b.id], owner = this.owner(b.uid);
      return `<button class="slot r-${I.rarity} ${b.uid === this.sel ? 'sel' : ''}" data-u="${b.uid}" style="--r:${AG.RARITY[I.rarity].color}">
        ${AG.icon(I.icon, 'item')}${b.qty > 1 ? `<span class="qty">${b.qty}</span>` : ''}
        ${owner ? `<span class="worn" style="--c:${AG.HEROES[owner].color}">${AG.face(owner)}</span>` : ''}</button>`;
    }).join('');
    grid.querySelectorAll('[data-u]').forEach(el => el.onclick = () => {
      this.sel = +el.dataset.u;
      grid.querySelectorAll('.slot.sel').forEach(x => x.classList.remove('sel'));
      el.classList.add('sel'); this.detail();
    });
    const pg = this.root.querySelector('.loot-pager');
    pg.innerHTML = pages > 1 ? `
      <button class="icon-btn" data-p="-1" ${this.page ? '' : 'disabled'}>‹</button>
      <span class="pdots">${Array.from({ length: pages }, (_, i) => `<i class="${i === this.page ? 'on' : ''}"></i>`).join('')}</span>
      <button class="icon-btn" data-p="1" ${this.page < pages - 1 ? '' : 'disabled'}>›</button>` : '';
    pg.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { this.page += +b.dataset.p; this.fill(); });
  },

  detail() {
    const box = this.root.querySelector('.loot-detail'), S = AG.Save.state;
    const b = S.bag.find(x => x.uid === this.sel);
    if (!b) { box.innerHTML = `<p class="muted center ld-empty">Tippe auf einen Gegenstand, um ihn anzusehen.</p>`; return; }
    const I = AG.ITEMS[b.id], R = AG.RARITY[I.rarity], owner = this.owner(b.uid);
    const heroes = Object.keys(S.heroes).filter(k => S.heroes[k].unlocked);
    box.innerHTML = `
      <div class="ld-head" style="--r:${R.color}">
        <div class="item-big slot r-${I.rarity}">${AG.icon(I.icon, 'item')}</div>
        <div class="ld-body">
          <div class="kicker" style="color:${R.color}">${R.name} · ${AG.ITEM_TYPES[I.type]}</div>
          <b class="ld-name">${I.name}${b.qty > 1 ? ` <span class="muted">×${b.qty}</span>` : ''}</b>
          <span class="ld-stats">${this.statText(I.stats) || `<i class="muted">${I.desc}</i>`}</span>
        </div>
      </div>
      ${I.type === 'material' ? `<p class="flavor small">${I.desc}</p>` : `
        <div class="ld-equip">
          <span class="muted">Ausrüsten:</span>
          ${heroes.map(k => `<button class="ld-hero ${k === owner ? 'on' : ''}" data-h="${k}" style="--c:${AG.HEROES[k].color}" aria-label="${AG.HEROES[k].name}">${AG.face(k)}</button>`).join('')}
        </div>`}`;
    box.querySelectorAll('[data-h]').forEach(el => el.onclick = () => {
      const h = el.dataset.h;
      if (h === owner) { const g = S.heroes[h].gear; for (const k in g) if (g[k] === b.uid) delete g[k]; AG.UI.toast(`${I.name} abgelegt`); }
      else { this.equip(h, b.uid); AG.UI.toast(`${AG.HEROES[h].name} trägt jetzt ${I.name}`, 'good'); }
      AG.Save.write(); AG.UI.refreshTop(); this.fill(); this.detail();
    });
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
    S.heroes[heroId].gear[slot] = uid;
  }
};
