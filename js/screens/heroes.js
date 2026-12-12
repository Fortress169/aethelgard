/* Helden: 2×2 Karten + Synergien, alles auf einer Seite */
AG.Screens.heroes = {
  render(root) {
    const S = AG.Save.state;
    const ids = Object.keys(AG.HEROES);
    root.innerHTML = `
      <section class="page">
        <div class="page-head"><h2 class="page-title">Helden</h2>
          <span class="page-count">${ids.filter(i => S.heroes[i] && S.heroes[i].unlocked).length} / ${ids.length} in der Sammlung</span></div>
        <div class="hero-grid">${ids.map(id => this.card(id)).join('')}</div>
        <div class="trait-grid">${this.traits()}</div>
      </section>`;
    AG.FX.motes(root, { count: 12, rise: 0.01 });
    root.querySelectorAll('[data-h]').forEach(el => el.onclick = () => AG.UI.view('hero', el.dataset.h));
    root.querySelectorAll('[data-t]').forEach(el => el.onclick = () => {
      const T = AG.TRAITS[el.dataset.t];
      AG.UI.toast(`<b>${T.name}</b> (ab ${AG.Sim.TRAIT_NEED[el.dataset.t]}): ${AG.Sim.TRAIT_EFFECT[el.dataset.t]}`);
    });
  },

  card(id) {
    const h = AG.HEROES[id], st = AG.Save.state.heroes[id];
    return `
      <button class="hcard ${st.unlocked ? '' : 'locked'}" data-h="${id}" style="--c:${h.color}">
        ${AG.portrait(id, 'hcard-art')}
        ${st.unlocked ? `<span class="hcard-lv">${st.level}</span>` : `<span class="hcard-lock">${AG.icon('i-lock')}</span>`}
        <span class="hcard-info">
          <span class="hcard-name">${h.name}</span>
          <span class="hcard-title">${h.title}</span>
        </span>
        <span class="frame"></span>
      </button>`;
  },

  traits() {
    const S = AG.Save.state, cnt = {};
    Object.keys(AG.HEROES).filter(k => S.heroes[k].unlocked).forEach(k => AG.HEROES[k].traits.forEach(t => cnt[t] = (cnt[t] || 0) + 1));
    return Object.keys(AG.TRAITS).map(t => {
      const n = cnt[t] || 0, T = AG.TRAITS[t], need = AG.Sim.TRAIT_NEED[t];
      return `<button class="tchip ${n >= need ? 'on' : ''}" data-t="${t}" style="--c:${T.color}"><b>${n}/${need}</b>${T.name}</button>`;
    }).join('');
  }
};

/* Einzelner Held als eigene Vollbild-Ansicht */
AG.Screens.hero = {
  SLOTS: { weapon: 'Waffe', armor: 'Rüstung', trinket: 'Talisman' },

  render(root, id) {
    const S = AG.Save.state, h = AG.HEROES[id], st = S.heroes[id], s0 = AG.heroStats(id);
    const cb = AG.COMBAT[id], sk = AG.SKILLS[cb.skill];
    const lvCost = { gold: 60 * st.level * st.level }, unCost = { amber: h.unlock || 5 };
    const ids = Object.keys(AG.HEROES), i = ids.indexOf(id);
    root.innerHTML = `
      <section class="hero-view" style="--c:${h.color}">
        <div class="hv-art">${AG.portrait(id)}</div>
        <header class="view-head">
          <button class="back-btn" data-a="back" aria-label="Zurück">${AG.icon('i-heroes')}<span>Helden</span></button>
          <div class="hv-nav">
            <button class="icon-btn" data-go="${ids[(i + ids.length - 1) % ids.length]}" aria-label="Vorheriger">‹</button>
            <button class="icon-btn" data-go="${ids[(i + 1) % ids.length]}" aria-label="Nächster">›</button>
          </div>
        </header>
        <div class="hv-name">
          <div class="kicker">${AG.ROLES[h.role]} · ${st.unlocked ? `Stufe ${st.level}` : 'Noch nicht in deiner Sammlung'}</div>
          <h2>${h.name}</h2>
          <div class="hv-sub">${h.title}</div>
          <div class="hv-traits">${h.traits.map(t => `<i style="--t:${AG.TRAITS[t].color}">${AG.TRAITS[t].name}</i>`).join('')}</div>
        </div>
        <div class="hv-panel panel">
          <div class="hv-stats">
            ${[['Leben', s0.hp], ['Angriff', s0.atk], ['Rüstung', s0.def], ['Tempo', s0.spd * 100]].map(([l, v]) =>
              `<div><b>${Math.round(v)}</b><span>${l}</span></div>`).join('')}
          </div>
          <div class="hv-skill"><b>${sk.name}</b><span>${sk.desc}</span></div>
          <div class="hv-gear">
            ${Object.keys(this.SLOTS).map(sl => {
              const it = S.bag.find(b => b.uid === st.gear[sl]), I = it && AG.ITEMS[it.id];
              return `<button class="gear-slot ${I ? 'filled' : ''}" data-slot="${sl}" style="--r:${I ? AG.RARITY[I.rarity].color : 'transparent'}">
                ${I ? AG.icon(I.icon, 'item') : '<span class="plus">+</span>'}<span class="gs-lb">${I ? I.name : this.SLOTS[sl]}</span></button>`;
            }).join('')}
          </div>
          ${st.unlocked ? `<button class="btn primary big" data-a="lvl" ${AG.UI.canPay(lvCost) ? '' : 'disabled'}>
            Training → Stufe ${st.level + 1} <span class="cost-row">${AG.UI.cost(lvCost)}</span></button>`
          : `<button class="btn primary big" data-a="unlock" ${AG.UI.canPay(unCost) ? '' : 'disabled'}>
            Anwerben <span class="cost-row">${AG.UI.cost(unCost)}</span></button>
            <p class="tiny muted center hv-note">Oder: Besiege einen Boss zum ersten Mal – dann schließt sich ein Held von selbst an.</p>`}
          <div class="picker" hidden></div>
        </div>
      </section>`;
    AG.FX.motes(root.querySelector('.hero-view'), { count: 10, rise: 0.01 });
    root.querySelector('[data-a=back]').onclick = () => AG.UI.go('heroes', true);
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => AG.UI.view('hero', b.dataset.go));
    const un = root.querySelector('[data-a=unlock]');
    if (un) un.onclick = () => {
      if (!AG.UI.canPay(unCost)) return;
      AG.UI.pay(unCost); st.unlocked = true; AG.Expedition.addToTrupp(id); AG.Save.write(); AG.UI.refreshTop(); AG.UI.rerender();
      AG.UI.toast(`${h.name} gehört jetzt zu deiner Sammlung!`, 'good');
    };
    const lv = root.querySelector('[data-a=lvl]');
    if (lv) lv.onclick = () => {
      if (!AG.UI.canPay(lvCost)) return;
      AG.UI.pay(lvCost); st.level++; AG.Save.write(); AG.UI.refreshTop(); AG.UI.rerender();
      AG.UI.toast(`${h.name} ist jetzt Stufe ${st.level}!`, 'good');
    };
    root.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => st.unlocked ? this.pick(root, id, b.dataset.slot) : AG.UI.toast('Wirb den Helden zuerst an.'));
  },

  /* Auswahl direkt in der Tafel statt eines neuen Fensters */
  pick(root, id, slot) {
    const S = AG.Save.state, cur = S.heroes[id].gear[slot];
    const items = S.bag.filter(b => AG.ITEMS[b.id].type === slot);
    const pk = root.querySelector('.picker');
    pk.innerHTML = `
      <div class="pk-head"><b>${this.SLOTS[slot]} wählen</b><button class="icon-btn" data-a="x">${AG.icon('i-close')}</button></div>
      <div class="pk-list">${items.length ? items.map(b => {
        const I = AG.ITEMS[b.id], o = AG.Screens.loot.owner(b.uid);
        return `<button class="pk-item ${b.uid === cur ? 'cur' : ''}" data-u="${b.uid}" style="--r:${AG.RARITY[I.rarity].color}">
          <span class="slot mini r-${I.rarity}">${AG.icon(I.icon, 'item')}</span>
          <span class="pi-body"><b>${I.name}</b><span class="muted">${AG.Screens.loot.statText(I.stats)}</span></span>
          ${o ? `<span class="worn" style="--c:${AG.HEROES[o].color}">${AG.face(o)}</span>` : ''}</button>`;
      }).join('') : '<p class="muted center">Noch nichts Passendes erbeutet.</p>'}</div>
      ${cur ? '<button class="btn ghost" data-a="off">Ablegen</button>' : ''}`;
    pk.hidden = false;
    const done = () => { AG.Save.write(); AG.UI.refreshTop(); AG.UI.rerender(); };
    pk.querySelector('[data-a=x]').onclick = () => { pk.hidden = true; };
    pk.querySelectorAll('[data-u]').forEach(el => el.onclick = () => { AG.Screens.loot.equip(id, +el.dataset.u); done(); });
    const off = pk.querySelector('[data-a=off]');
    if (off) off.onclick = () => { delete S.heroes[id].gear[slot]; done(); };
  }
};
