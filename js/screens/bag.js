AG.Screens.bag = {
  filter: 'all',
  render(root) {
    const S = AG.Save.state;
    const filters = { all: 'Alle', weapon: 'Waffen', armor: 'Rüstung', trinket: 'Talismane', material: 'Material' };
    const items = S.bag.filter(b => this.filter === 'all' || AG.ITEMS[b.id].type === this.filter);
    const slots = Math.max(20, Math.ceil(items.length / 5) * 5);
    root.innerHTML = `
      <section class="pad top">
        <div class="page-head"><h2 class="page-title">Tasche</h2><span class="muted">${S.bag.length} / 40 Plätze</span></div>
        <div class="filter-row">${Object.keys(filters).map(f => `<button class="fchip ${f === this.filter ? 'on' : ''}" data-f="${f}">${filters[f]}</button>`).join('')}</div>
        <div class="bag-grid">
          ${Array.from({ length: slots }, (_, i) => {
            const b = items[i]; if (!b) return '<div class="slot empty"></div>';
            const I = AG.ITEMS[b.id], owner = this.owner(b.uid);
            return `<button class="slot r-${I.rarity}" data-u="${b.uid}" style="--r:${AG.RARITY[I.rarity].color}">
              ${AG.icon(I.icon, 'item')}${b.qty > 1 ? `<span class="qty">${b.qty}</span>` : ''}
              ${owner ? `<span class="worn" style="--c:${AG.HEROES[owner].color}">${AG.HEROES[owner].rune}</span>` : ''}</button>`;
          }).join('')}
        </div>
      </section>`;
    root.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { this.filter = b.dataset.f; AG.UI.rerender(); });
    root.querySelectorAll('[data-u]').forEach(b => b.onclick = () => this.open(+b.dataset.u));
  },

  owner(uid) {
    const H = AG.Save.state.heroes;
    return Object.keys(H).find(k => Object.values(H[k].gear).includes(uid));
  },

  statLine(st) {
    const n = { atk: 'Angriff', def: 'Rüstung', hp: 'Leben', spd: 'Tempo' };
    return Object.keys(st).map(k => `<div class="cmp-row"><span class="muted">${n[k]}</span><b class="plus">+${k === 'spd' ? Math.round(st[k] * 100) + '%' : st[k]}</b></div>`).join('');
  },

  open(uid) {
    const S = AG.Save.state, b = S.bag.find(x => x.uid === uid), I = AG.ITEMS[b.id], R = AG.RARITY[I.rarity];
    const owner = this.owner(uid);
    const s = AG.UI.sheet(`
      <div class="item-head" style="--r:${R.color}">
        <div class="item-big">${AG.icon(I.icon, 'item')}</div>
        <div><div class="kicker" style="color:${R.color}">${R.name} · ${AG.ITEM_TYPES[I.type]}</div>
          <h2 class="sheet-title left">${I.name}</h2>
          ${owner ? `<div class="muted">Getragen von ${AG.HEROES[owner].name}</div>` : ''}</div>
      </div>
      <p class="flavor">${I.desc}</p>
      ${Object.keys(I.stats).length ? `<div class="compare">${this.statLine(I.stats)}</div>` : ''}
      ${I.type === 'material' ? '' : owner
        ? `<button class="btn ghost big" data-a="off">Ablegen</button>`
        : `<div class="section-title small"><span>Anlegen bei</span></div>
           <div class="team-row pick">${Object.keys(S.heroes).filter(k => S.heroes[k].unlocked).map(k => `
             <button class="medal-sm" data-h="${k}" style="--c:${AG.HEROES[k].color}"><span class="rune">${AG.HEROES[k].rune}</span><i>${AG.HEROES[k].name}</i></button>`).join('')}</div>`}`);
    const off = s.el.querySelector('[data-a=off]');
    if (off) off.onclick = () => { const g = S.heroes[owner].gear; for (const k in g) if (g[k] === uid) delete g[k]; this.done(s, `${I.name} abgelegt`); };
    s.el.querySelectorAll('[data-h]').forEach(h => h.onclick = () => {
      S.heroes[h.dataset.h].gear[I.type] = uid;
      this.done(s, `${AG.HEROES[h.dataset.h].name} trägt jetzt ${I.name}`);
    });
  },

  done(s, msg) { AG.Save.write(); AG.UI.refreshTop(); s.close(); AG.UI.rerender(); AG.UI.toast(msg, 'good'); },

  pickFor(heroId, slot) {
    const S = AG.Save.state;
    const items = S.bag.filter(b => AG.ITEMS[b.id].type === slot);
    const cur = S.heroes[heroId].gear[slot];
    const s = AG.UI.sheet(`
      <h2 class="sheet-title">${AG.ITEM_TYPES[slot]} für ${AG.HEROES[heroId].name}</h2>
      ${items.length ? `<div class="pick-list">${items.map(b => {
        const I = AG.ITEMS[b.id], o = this.owner(b.uid);
        return `<button class="pick-item ${b.uid === cur ? 'cur' : ''}" data-u="${b.uid}" style="--r:${AG.RARITY[I.rarity].color}">
          <span class="slot mini">${AG.icon(I.icon, 'item')}</span>
          <span class="pi-body"><b>${I.name}</b><span class="muted">${Object.keys(I.stats).map(k => `+${k === 'spd' ? Math.round(I.stats[k] * 100) + '%' : I.stats[k]} ${({ atk: 'Angriff', def: 'Rüstung', hp: 'Leben', spd: 'Tempo' })[k]}`).join(' · ')}</span></span>
          ${o ? `<span class="worn" style="--c:${AG.HEROES[o].color}">${AG.HEROES[o].rune}</span>` : ''}</button>`;
      }).join('')}</div>` : '<p class="muted center">Noch nichts Passendes in der Tasche.</p>'}
      ${cur ? '<button class="btn ghost" data-a="off">Ablegen</button>' : ''}`);
    s.el.querySelectorAll('[data-u]').forEach(el => el.onclick = () => {
      const uid = +el.dataset.u, o = this.owner(uid);
      if (o) for (const k in S.heroes[o].gear) if (S.heroes[o].gear[k] === uid) delete S.heroes[o].gear[k];
      S.heroes[heroId].gear[slot] = uid;
      AG.Save.write(); AG.UI.refreshTop(); s.close(); AG.UI.rerender(); AG.Screens.heroes.open(heroId);
    });
    const off = s.el.querySelector('[data-a=off]');
    if (off) off.onclick = () => { delete S.heroes[heroId].gear[slot]; AG.Save.write(); AG.UI.refreshTop(); s.close(); AG.UI.rerender(); AG.Screens.heroes.open(heroId); };
  }
};
