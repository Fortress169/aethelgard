/* Gebäude von innen: Innenbild + feste Tafel unten, kein Scrollen */
AG.Screens.building = {
  render(root, id) {
    const S = AG.Save.state, b = AG.BUILDINGS[id], lv = S.buildings[id];
    const max = lv >= b.maxLevel, c = max ? null : b.cost(lv);
    root.innerHTML = `
      <section class="full-scene interior">
        <div class="cover-art int-art">
          <img src="assets/backgrounds/int_${id}.webp" alt=""
            onerror="this.onerror=null;this.src='assets/backgrounds/village.webp';this.parentNode.classList.add('fallback');this.parentNode.style.transformOrigin='${b.spot.x}% ${b.spot.y}%'">
        </div>
        <div class="int-shade"></div>
        <header class="view-head">
          <button class="back-btn" data-a="back" aria-label="Zurück">${AG.icon('i-village')}<span>Dorf</span></button>
          <div class="vh-title"><div class="kicker">Stufe ${lv} von ${b.maxLevel}</div><h2>${b.name}</h2></div>
        </header>
        <div class="int-panel panel">
          <p class="flavor">${b.desc}</p>
          ${this.extra(id)}
          <div class="lvl-track">${Array.from({ length: b.maxLevel }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div>
          <div class="bonus-line">
            <div><span class="muted">Jetzt</span><b>${b.bonus(lv)}</b></div>
            ${max ? '' : `<div class="next"><span class="muted">Stufe ${lv + 1}</span><b>${b.bonus(lv + 1)}</b></div>`}
          </div>
          ${max ? `<div class="maxed">Höchste Stufe erreicht</div>` : `
            <button class="btn primary big" data-a="upg" ${AG.UI.canPay(c) ? '' : 'disabled'}>
              Ausbauen <span class="cost-row">${AG.UI.cost(c)}</span></button>`}
        </div>
      </section>`;
    AG.FX.motes(root.querySelector('.interior'), { count: 14, colors: ['255,206,120', '255,236,170'], rise: 0.015 });
    root.querySelector('[data-a=back]').onclick = () => AG.UI.go('village', true);
    root.querySelectorAll('[data-h]').forEach(el => el.onclick = () => AG.UI.view('hero', el.dataset.h));
    const up = root.querySelector('[data-a=upg]');
    if (up) up.onclick = () => {
      if (!AG.UI.canPay(c)) return;
      AG.UI.pay(c); S.buildings[id]++; AG.Daily.track('upgrade'); AG.Save.write(); AG.UI.refreshTop();
      AG.UI.rerender();
      AG.UI.toast(`${b.name} auf Stufe ${S.buildings[id]} ausgebaut!`, 'good');
    };
  },

  /* Was es im jeweiligen Gebäude zusätzlich zu sehen gibt */
  extra(id) {
    const S = AG.Save.state;
    if (id === 'gildenhalle') {
      const ids = Object.keys(AG.HEROES);
      return `<div class="guild-row">${ids.map(h => {
        const H = AG.HEROES[h], own = S.heroes[h] && S.heroes[h].unlocked;
        return `<button class="medal-sm ${own ? '' : 'down'}" data-h="${h}" style="--c:${H.color}"><span class="rune">${AG.face(h)}</span><i>${H.name}</i></button>`;
      }).join('')}</div>`;
    }
    return '';
  }
};
