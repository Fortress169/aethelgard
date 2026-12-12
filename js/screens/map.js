AG.Screens.map = {
  render(root) {
    const S = AG.Save.state;
    root.innerHTML = `
      <div class="map-scroll">
        <div class="map-canvas">
          <img src="assets/backgrounds/worldmap.webp" alt="Weltkarte">
          <div class="grade grade-dusk map-grade"></div>
          ${AG.REGIONS.map(r => {
            const st = S.regions[r.id] || {};
            const home = r.kind === 'home';
            const locked = !home && !st.unlocked;
            return `<button class="pin ${home ? 'home' : ''} ${locked ? 'locked' : ''} ${st.cleared ? 'cleared' : ''}"
                      data-r="${r.id}" style="left:${r.x}%;top:${r.y}%">
                      <span class="pin-medal">${home ? AG.icon('i-village') : locked ? AG.icon('i-lock') : `<b>${r.act}</b>`}</span>
                      <span class="pin-name">${r.name}</span>
                    </button>`;
          }).join('')}
        </div>
      </div>`;
    const sc = root.querySelector('.map-scroll');
    AG.FX.motes(root, { count: 22, colors: ['255,214,120', '180,255,200'], rise: 0.015 });
    const img = sc.querySelector('img');
    const toBottom = () => { sc.scrollTop = sc.scrollHeight; };
    img.complete ? toBottom() : img.addEventListener('load', toBottom);
    sc.querySelectorAll('[data-r]').forEach(p => p.onclick = () => this.open(p.dataset.r));
  },

  open(id) {
    const r = AG.REGIONS.find(x => x.id === id);
    const st = AG.Save.state.regions[id] || {};
    if (r.kind === 'home') { AG.UI.go('village'); return; }
    const locked = !st.unlocked;
    const skulls = Array.from({ length: 5 }, (_, i) => `<i class="${i < r.danger ? 'on' : ''}"></i>`).join('');
    const s = AG.UI.sheet(`
      <div class="region-head">
        <div class="emblem big act">${locked ? AG.icon('i-lock') : `<b>${r.act}</b>`}</div>
        <div><h2 class="sheet-title left">${r.name}</h2>
          <div class="danger"><span class="muted">Gefahr</span><span class="dots">${skulls}</span></div></div>
      </div>
      <p class="flavor">${r.desc}</p>
      <div class="section-title small"><span>Bewohner</span></div>
      <div class="foe-row">
        ${r.enemies.map(e => `<div class="foe"><img src="assets/enemies/${e}_idle.webp" alt="" loading="lazy"><span>${AG.ENEMIES[e].name}</span></div>`).join('')}
        ${r.boss ? `<div class="foe boss"><img src="assets/enemies/${r.boss}_idle.webp" alt="" loading="lazy"><span>${AG.ENEMIES[r.boss].name}</span></div>` : ''}
      </div>
      ${locked
        ? `<div class="maxed">Besiege zuerst das vorherige Gebiet</div>`
        : `<button class="btn primary big" data-a="go">Expedition vorbereiten</button>`}`);
    const go = s.el.querySelector('[data-a=go]');
    if (go) go.onclick = () => { s.close(); AG.Screens.adventure.region = id; AG.UI.go('adventure'); };
  }
};
