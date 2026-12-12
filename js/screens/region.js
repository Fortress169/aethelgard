/* Gebiet: Vollbild mit Bewohnern, Gruppe und „Aufbrechen“ */
AG.Screens.region = {
  render(root, id) {
    const S = AG.Save.state, r = AG.REGIONS.find(x => x.id === id), st = S.regions[id] || {};
    const locked = !st.unlocked;
    const team = Object.keys(S.heroes).filter(k => S.heroes[k].unlocked);
    const fights = AG.fightsFor(id);
    const foes = [...new Set(fights.flatMap(f => f.foes.map(x => x[0])))].filter(e => !AG.COMBAT[e].boss).slice(0, 3);
    const boss = fights[fights.length - 1].foes.map(x => x[0]).find(e => AG.COMBAT[e].boss);
    const skulls = Array.from({ length: 5 }, (_, i) => AG.icon('i-skull', i < r.danger ? 'on' : '')).join('');
    root.innerHTML = `
      <section class="full-scene region-scene">
        <div class="cover-art"><img src="assets/backgrounds/arena_fluesterwald.webp" alt=""></div>
        <div class="int-shade"></div>
        <header class="view-head">
          <button class="back-btn" data-a="back" aria-label="Zurück">${AG.icon('i-map')}<span>Karte</span></button>
          <div class="vh-title"><div class="kicker">Akt ${r.act} · ${st.cleared ? 'Befreit' : 'Expedition'}</div><h2>${r.name}</h2>
            <div class="danger"><span class="skulls">${skulls}</span></div></div>
        </header>
        <div class="region-foes">
          ${boss ? `<div class="rf boss"><img src="assets/units/${boss}_idle.webp" alt=""><span>${AG.ENEMIES[boss].name}</span></div>` : ''}
          ${foes.map((e, i) => `<div class="rf f${i}"><img src="assets/units/${e}_idle.webp" alt=""><span>${AG.ENEMIES[e].name}</span></div>`).join('')}
        </div>
        <div class="int-panel panel">
          <p class="flavor">${r.desc}</p>
          <div class="region-info">
            <div><b>${fights.length}</b><span class="muted">Kämpfe</span></div>
            <div><b>${boss ? AG.ENEMIES[boss].name : 'Wächter'}</b><span class="muted">Boss</span></div>
            <div><b>${AG.fmt(AG.teamPower())}</b><span class="muted">Deine Kampfkraft</span></div>
          </div>
          <div class="team-row">${team.map(k => `<div class="medal-sm" style="--c:${AG.HEROES[k].color}"><span class="rune">${AG.face(k)}</span></div>`).join('')}</div>
          ${locked ? `<div class="maxed">Besiege zuerst das vorherige Gebiet</div>`
                   : `<button class="btn primary big" data-a="go">${AG.icon('i-swords')} Aufbrechen</button>`}
        </div>
      </section>`;
    AG.FX.motes(root.querySelector('.region-scene'), { count: 20, colors: ['200,255,170', '255,220,140'] });
    root.querySelector('[data-a=back]').onclick = () => AG.UI.go('map', true);
    const go = root.querySelector('[data-a=go]');
    if (go) go.onclick = () => AG.Battle.open(id);
  }
};
