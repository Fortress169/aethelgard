AG.Screens.adventure = {
  region: 'fluesterwald',
  render(root) {
    const S = AG.Save.state;
    const r = AG.REGIONS.find(x => x.id === this.region);
    const team = Object.keys(S.heroes).filter(k => S.heroes[k].unlocked);
    const foes = r.enemies.slice(0, 3);
    root.innerHTML = `
      <section class="scene arena-scene">
        <img class="scene-cover" src="assets/backgrounds/arena_forest.webp" alt="">
        <div class="grade grade-dusk soft"></div>
        <div class="arena-foes">
          ${foes.map((e, i) => `<img class="foe-sprite f${i}" src="assets/enemies/${e}_idle.webp" alt="">`).join('')}
        </div>
        <div class="scene-fade"></div>
        <div class="scene-head">
          <div class="kicker">Akt ${r.act} · Expedition</div>
          <h2 class="place">${r.name}</h2>
          <p class="place-sub">${r.desc}</p>
        </div>
      </section>
      <section class="pad">
        <div class="section-title"><span>Deine Gruppe</span></div>
        <div class="team-row">
          ${team.map(id => { const h = AG.HEROES[id]; return `
            <div class="medal-sm" style="--c:${h.color}"><span class="rune">${AG.face(id)}</span><i>${h.name}</i></div>`; }).join('')}
        </div>
        <div class="run-info panel">
          <div><span class="muted">Kampfkraft</span><b>${AG.fmt(AG.teamPower())}</b></div>
          <div><span class="muted">Etappen</span><b>6 + Boss</b></div>
          <div><span class="muted">Dauer</span><b>~12 Min.</b></div>
        </div>
        <button class="btn primary big" data-a="start">Aufbrechen</button>
        <button class="btn ghost" data-a="map">Anderes Gebiet wählen</button>
      </section>`;
    AG.FX.motes(root.querySelector('.arena-scene'), { count: 24, colors: ['200,255,170', '255,220,140'] });
    root.querySelector('[data-a=start]').onclick = () =>
      AG.UI.toast('Der Kampfbildschirm ist der nächste Bauabschnitt ✦');
    root.querySelector('[data-a=map]').onclick = () => AG.UI.go('map');
  }
};
