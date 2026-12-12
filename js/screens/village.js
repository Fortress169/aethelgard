AG.Screens.village = {
  render(root) {
    const S = AG.Save.state;
    const ids = Object.keys(AG.BUILDINGS);
    root.innerHTML = `
      <section class="scene village-scene">
        <div class="scene-img village-img"><img src="assets/backgrounds/worldmap.webp" alt="">
          ${ids.map(id => { const b = AG.BUILDINGS[id]; return `
            <button class="hotspot ${b.spot.x < 30 ? 'al-l' : b.spot.x > 70 ? 'al-r' : ''}" data-b="${id}" style="left:${b.spot.x}%;top:${b.spot.y}%">
              <span class="hs-glow"></span><span class="hs-tag">${b.name}<i>Stufe ${S.buildings[id]}</i></span>
            </button>`; }).join('')}
        </div>
        <div class="grade grade-dusk soft"></div>
        <div class="scene-fade"></div>
        <div class="scene-head">
          <h2 class="place">Mooswinkel</h2>
          <p class="place-sub">Die Laternen sind entzündet. Der Wald wartet.</p>
        </div>
      </section>
      <section class="pad">
        <div class="section-title"><span>Gebäude</span></div>
        <div class="building-list">
          ${ids.map(id => this.card(id)).join('')}
        </div>
      </section>`;
    AG.FX.motes(root.querySelector('.village-scene'), { count: 18, colors: ['255,206,120', '255,236,170'], rise: 0.02 });
    root.querySelectorAll('[data-b]').forEach(el => el.onclick = () => this.open(el.dataset.b));
  },

  card(id) {
    const b = AG.BUILDINGS[id], lv = AG.Save.state.buildings[id];
    return `
      <button class="bcard panel" data-b="${id}">
        <span class="bcard-ic">${AG.icon(b.icon)}</span>
        <span class="bcard-body">
          <span class="bcard-name">${b.name}</span>
          <span class="bcard-bonus">${b.bonus(lv)}</span>
          <span class="pips">${Array.from({ length: b.maxLevel }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span>
        </span>
        <span class="bcard-go">›</span>
      </button>`;
  },

  open(id) {
    const S = AG.Save.state, b = AG.BUILDINGS[id], lv = S.buildings[id];
    const max = lv >= b.maxLevel, c = max ? null : b.cost(lv);
    const s = AG.UI.sheet(`
      <div class="sheet-hero">
        <div class="emblem big">${AG.icon(b.icon)}</div>
        <div><h2 class="sheet-title left">${b.name}</h2><div class="muted">Stufe ${lv} / ${b.maxLevel}</div></div>
      </div>
      <p class="flavor">${b.desc}</p>
      <div class="compare">
        <div class="cmp-row"><span class="muted">Aktuell</span><b>${b.bonus(lv)}</b></div>
        ${max ? '' : `<div class="cmp-row next"><span class="muted">Stufe ${lv + 1}</span><b>${b.bonus(lv + 1)}</b></div>`}
      </div>
      ${max ? `<div class="maxed">Höchste Stufe erreicht</div>` : `
        <button class="btn primary big upg" ${AG.UI.canPay(c) ? '' : 'disabled'}>
          Ausbauen <span class="cost-row">${AG.UI.cost(c)}</span></button>
        ${AG.UI.canPay(c) ? '' : '<p class="tiny muted center">Nicht genug Ressourcen – Expeditionen bringen Gold und Bernstein.</p>'}`}`);
    const btn = s.el.querySelector('.upg');
    if (btn) btn.onclick = () => {
      AG.UI.pay(c); S.buildings[id]++; AG.Save.write();
      s.close(); AG.UI.refreshTop(); AG.UI.rerender();
      AG.UI.toast(`${b.name} auf Stufe ${S.buildings[id]} ausgebaut!`, 'good');
    };
  }
};
