AG.Screens.heroes = {
  render(root) {
    const S = AG.Save.state;
    const ids = Object.keys(AG.HEROES);
    root.innerHTML = `
      <section class="pad top">
        <div class="page-head"><h2 class="page-title">Helden</h2><span class="muted">${ids.filter(i => S.heroes[i] && S.heroes[i].unlocked).length} / ${ids.length} im Bund</span></div>
        <div class="hero-grid">${ids.map(id => this.card(id)).join('')}</div>
        <div class="section-title"><span>Synergien</span></div>
        <div class="trait-list">${this.traits()}</div>
      </section>`;
    AG.FX.motes(root, { count: 12, rise: 0.01 });
    root.querySelectorAll('[data-h]').forEach(el => el.onclick = () => this.open(el.dataset.h));
  },

  portrait(id, big) {
    const h = AG.HEROES[id];
    return big
      ? `<div class="portrait big" style="--c:${h.color}">${AG.face(id)}</div>`
      : `<div class="portrait-art" style="--c:${h.color}"><img src="assets/heroes/${id}_portrait.webp" alt="" loading="lazy"></div>`;
  },

  card(id) {
    const h = AG.HEROES[id], st = AG.Save.state.heroes[id];
    return `
      <button class="hcard" data-h="${id}" style="--c:${h.color}">
        <span class="hcard-frame">
          ${this.portrait(id)}
          <span class="hcard-lv">${st.level}</span>
        </span>
        <span class="hcard-name">${h.name}</span>
        <span class="hcard-title">${h.title}</span>
        ${AG.UI.stars(st.stars)}
        <span class="chips">${h.traits.map(t => `<i style="--t:${AG.TRAITS[t].color}">${AG.TRAITS[t].name}</i>`).join('')}</span>
      </button>`;
  },

  traits() {
    const S = AG.Save.state, cnt = {};
    Object.keys(S.heroes).filter(k => S.heroes[k].unlocked).forEach(k => AG.HEROES[k].traits.forEach(t => cnt[t] = (cnt[t] || 0) + 1));
    return Object.keys(AG.TRAITS).map(t => {
      const n = cnt[t] || 0, T = AG.TRAITS[t];
      return `<div class="trait ${n >= 2 ? 'active' : ''}" style="--t:${T.color}">
        <span class="trait-hex">${n}</span>
        <span class="trait-body"><b>${T.name}</b><span class="muted">${T.desc}</span></span>
        <span class="trait-need">${n}/2</span></div>`;
    }).join('');
  },

  open(id) {
    const S = AG.Save.state, h = AG.HEROES[id], st = S.heroes[id];
    const s0 = AG.heroStats(id);
    const bar = (label, v, max, cls) => `<div class="stat"><span>${label}</span><div class="bar ${cls}"><i style="width:${Math.min(100, v / max * 100)}%"></i></div><b>${Math.round(v)}</b></div>`;
    const slots = { weapon: 'Waffe', armor: 'Rüstung', trinket: 'Talisman' };
    const lvCost = { gold: 60 * st.level * st.level };
    const s = AG.UI.sheet(`
      <div class="hero-sheet-top" style="--c:${h.color}">
        ${this.portrait(id, true)}
        <div>
          <div class="kicker">${AG.ROLES[h.role]}</div>
          <h2 class="sheet-title left">${h.name}</h2>
          <div class="muted">${h.title}</div>
          ${AG.UI.stars(st.stars)}
        </div>
      </div>
      <p class="flavor">${h.desc}</p>
      <div class="stats">
        ${bar('Leben', s0.hp, 1600, 'hp')}${bar('Angriff', s0.atk, 140, 'atk')}
        ${bar('Rüstung', s0.def, 70, 'def')}${bar('Tempo', s0.spd * 100, 160, 'spd')}
      </div>
      <div class="section-title small"><span>Ausrüstung</span></div>
      <div class="gear-row">
        ${Object.keys(slots).map(sl => {
          const it = S.bag.find(b => b.uid === st.gear[sl]);
          const I = it && AG.ITEMS[it.id];
          return `<button class="gear-slot ${I ? 'filled' : ''}" data-slot="${sl}" style="--r:${I ? AG.RARITY[I.rarity].color : 'transparent'}">
            ${I ? AG.icon(I.icon, 'item') : '<span class="plus">+</span>'}<span class="gs-lb">${I ? I.name : slots[sl]}</span></button>`;
        }).join('')}
      </div>
      <button class="btn primary big" data-a="lvl" ${AG.UI.canPay(lvCost) ? '' : 'disabled'}>
        Stufe ${st.level + 1} trainieren <span class="cost-row">${AG.UI.cost(lvCost)}</span></button>`, { cls: 'hero-sheet' });
    s.el.querySelector('[data-a=lvl]').onclick = () => {
      AG.UI.pay(lvCost); st.level++; AG.Save.write(); AG.UI.refreshTop();
      s.close(); AG.UI.rerender(); this.open(id);
      AG.UI.toast(`${h.name} ist jetzt Stufe ${st.level}!`, 'good');
    };
    s.el.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => { s.close(); AG.Screens.bag.pickFor(id, b.dataset.slot); });
  }
};
