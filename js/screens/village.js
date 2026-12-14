/* Dorf: ein Bild über den ganzen Bildschirm, Gebäude zum Betreten */
AG.Screens.village = {
  render(root) {
    const S = AG.Save.state;
    const ids = Object.keys(AG.BUILDINGS);
    root.innerHTML = `
      <section class="full-scene village-scene">
        <div class="cover-art">
          <img src="assets/backgrounds/village.webp" alt="">
          ${[
            [16, 52.5, 'torch'], [41, 53.2, 'lamp'], [51.5, 38.6, 'lamp'], [84, 55, 'lamp'], [34.2, 75, 'lamp'],
            [60.5, 76.3, 'lamp'], [88, 43, 'window'], [80, 43, 'window'], [87, 33.5, 'window'],
            [80.5, 80.5, 'green'], [56, 65, 'green small'], [74.5, 7.8, 'moon']
          ].map(([x, y, c], i) => `<i class="glow ${c}" style="left:${x}%;top:${y}%;animation-delay:${-i * 0.41}s"></i>`).join('')}
          ${ids.map(id => { const b = AG.BUILDINGS[id]; return `
            <button class="hotspot ${b.spot.x < 30 ? 'al-l' : b.spot.x > 70 ? 'al-r' : ''}" data-b="${id}" style="left:${b.spot.x}%;top:${b.spot.y}%">
              <span class="hs-glow"></span><span class="hs-tag">${b.name}<i>${this.pips(id)}</i>${AG.hints.building(id) ? '<em class="hs-up">▲</em>' : ''}</span>
            </button>`; }).join('')}
        </div>
        <div class="scene-top">
          <h2 class="place">Mooswinkel</h2>
          <p class="place-sub">Tippe auf ein Gebäude, um es zu betreten.</p>
        </div>
      </section>`;
    AG.FX.motes(root.querySelector('.village-scene'), { count: 18, colors: ['255,206,120', '255,236,170'], rise: 0.02 });
    root.querySelectorAll('[data-b]').forEach(el => el.onclick = () => this.enter(el.dataset.b, el));
  },

  pips(id) {
    const b = AG.BUILDINGS[id], lv = AG.Save.state.buildings[id];
    return `<span class="mini-pips">${Array.from({ length: b.maxLevel }, (_, i) => `<b class="${i < lv ? 'on' : ''}"></b>`).join('')}</span>`;
  },

  /* Hineinzoomen und Innenansicht öffnen */
  enter(id, el) {
    const art = document.querySelector('.village-scene .cover-art'), b = AG.BUILDINGS[id];
    if (!art || this.entering) return AG.UI.view('building', id);
    this.entering = true;
    art.style.transformOrigin = `${b.spot.x}% ${b.spot.y}%`;
    art.classList.add('zoom-in');
    setTimeout(() => { this.entering = false; AG.UI.view('building', id); }, 420);
  }
};
