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
    // Karte füllt immer die ganze Höhe: ist sie zu kurz, wird sie leicht vergrößert und mittig beschnitten
    const cv = sc.querySelector('.map-canvas');
    const fit = () => {
      if (!img.naturalWidth || !sc.isConnected) return;
      const k = Math.max(1, sc.clientHeight / (sc.clientWidth * img.naturalHeight / img.naturalWidth));
      cv.style.width = `${k * 100}%`; cv.style.marginLeft = `${-(k - 1) * 50}%`;
      sc.scrollTop = sc.scrollHeight;
    };
    img.complete ? fit() : img.addEventListener('load', fit);
    window.addEventListener('resize', fit);
    sc.querySelectorAll('[data-r]').forEach(p => p.onclick = () => this.open(p.dataset.r));
  },

  open(id) {
    const r = AG.REGIONS.find(x => x.id === id);
    if (r.kind === 'home') return AG.UI.go('village');
    if (!(AG.Save.state.regions[id] || {}).unlocked) return AG.UI.toast(`<b>${r.name}</b> – besiege zuerst das vorherige Gebiet.`);
    AG.UI.view('region', id);
  }
};
