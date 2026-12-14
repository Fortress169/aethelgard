/* Gebiet: Vollbild mit Boss und Bewohnern, Gruppe und „Aufbrechen“ */
AG.Screens.region = {
  render(root, id) {
    const S = AG.Save.state, r = AG.REGIONS.find(x => x.id === id), st = S.regions[id] || {};
    const locked = !st.unlocked;
    const run = AG.Expedition.run();
    const col = AG.Expedition.collection(), trupp = AG.Expedition.trupp(), tmax = AG.Expedition.truppSize();
    const choose = !locked && !run;
    const fights = AG.fightsFor(id);
    const foes = [...new Set(fights.flatMap(f => f.foes.map(x => x[0])))].filter(e => !AG.COMBAT[e].boss);
    const boss = fights[fights.length - 1].foes.map(x => x[0]).find(e => AG.COMBAT[e].boss);
    const skulls = Array.from({ length: 5 }, (_, i) => AG.icon('i-skull', i < r.danger ? 'on' : '')).join('');
    const img = e => `assets/units/${e}_big.webp`;
    /* Boss in der Mitte, zwei Bewohner links und rechts davon – nichts überlappt */
    const bigH = e => ((AG.SPRITES.units[e] || {}).big || [0, 0])[1];
    const side = [...foes].sort((a, b) => bigH(b) - bigH(a)).slice(0, 2);
    root.innerHTML = `
      <section class="full-scene region-scene">
        <div class="cover-art"><img src="assets/backgrounds/arena_fluesterwald.webp" alt=""></div>
        <div class="region-shade"></div>
        <header class="view-head">
          <button class="back-btn" data-a="back" aria-label="Zurück">${AG.icon('i-map')}<span>Karte</span></button>
          <div class="vh-title"><div class="kicker">Akt ${r.act} · ${st.cleared ? 'Befreit' : 'Expedition'}</div><h2>${r.name}</h2>
            <div class="danger"><span class="skulls">${skulls}</span></div></div>
        </header>
        <div class="region-stage">
          ${side.map((e, i) => `
            <figure class="rs-unit rs-${i ? 'right' : 'left'}">
              <img src="${img(e)}" alt=""><i class="rs-ground"></i>
              <figcaption>${AG.ENEMIES[e].name}</figcaption>
            </figure>`).join('')}
          ${boss ? `
            <figure class="rs-unit rs-boss">
              <img src="${img(boss)}" alt=""><i class="rs-ground"></i>
              <figcaption>${AG.icon('i-boss')}${AG.ENEMIES[boss].name}</figcaption>
            </figure>` : ''}
        </div>
        <div class="region-panel panel">
          <p class="flavor">${r.desc}</p>
          <div class="region-info">
            <div><b>${AG.Expedition.SECTIONS * AG.Expedition.PER}</b><span class="muted">Stationen</span></div>
            <div class="rp-rec"><b data-v="rec">…</b><span class="muted">Schwierigkeit</span></div>
            <div class="rp-own"><b data-v="own">…</b><span class="muted">Dein Trupp</span></div>
          </div>
          ${choose ? `<div class="trupp-head"><b>Dein Trupp <button class="info-i" data-a="tinfo" aria-label="Was ist der Trupp?">i</button></b><span class="muted" data-a="tcount">${trupp.length}/${tmax}</span></div>` : ''}
          <div class="team-row trupp-row">${(choose ? col : run && run.region === id ? run.trupp : trupp).map(k => `
            <button class="medal-sm ${!choose || trupp.includes(k) ? '' : 'down'}" data-k="${k}" style="--c:${AG.HEROES[k].color}" ${choose ? '' : 'disabled'}>
              <span class="rune">${AG.face(k)}</span><i>${AG.HEROES[k].name}</i></button>`).join('')}</div>
          ${locked ? `<div class="maxed">Besiege zuerst das vorherige Gebiet</div>`
            : run && run.region === id ? `<button class="btn primary big" data-a="cont">${AG.icon('i-map')} Expedition fortsetzen</button>`
            : run ? `<div class="maxed">Expedition in ${AG.REGIONS.find(x => x.id === run.region).name} läuft noch</div>`
            : `<button class="btn primary big" data-a="go">${AG.icon('i-swords')} Aufbrechen</button>`}
        </div>
      </section>`;
    AG.FX.motes(root.querySelector('.region-scene'), { count: 20, colors: ['200,255,170', '255,220,140'] });
    root.querySelector('[data-a=back]').onclick = () => AG.UI.go('map', true);
    const ti = root.querySelector('[data-a=tinfo]');
    if (ti) ti.onclick = () => AG.UI.tip(ti, `<b>Dein Trupp</b><br>Nur diese Helden begegnen dir auf der Expedition im Laden. Tippe einen Helden an, um ihn mitzunehmen oder daheim zu lassen. Mehr Plätze bringt die Gildenhalle.`);
    const go = root.querySelector('[data-a=go]');
    if (go) go.onclick = () => AG.Expedition.start(id);
    if (choose) root.querySelectorAll('.trupp-row [data-k]').forEach(b => b.onclick = () => {
      const k = b.dataset.k, t = S.trupp;
      if (t.includes(k)) {
        if (t.length <= 3) return AG.UI.toast('Mindestens 3 Helden müssen mit.');
        t.splice(t.indexOf(k), 1);
      } else {
        if (t.length >= tmax) return AG.UI.toast(`Höchstens ${tmax} Helden – baue die Gildenhalle aus für mehr.`);
        t.push(k);
      }
      AG.Save.write();
      b.classList.toggle('down', !t.includes(k));
      root.querySelector('[data-a=tcount]').textContent = `${t.length}/${tmax}`;
      rec();
    });
    /* Empfehlung erst nach dem Aufbau rechnen, damit der Bildschirm sofort steht */
    const rec = () => {
      clearTimeout(this._recT);
      this._recT = setTimeout(() => {
        if (!root.isConnected) return;
        const t = run && run.region === id ? run.trupp : AG.Expedition.trupp();
        // Einschätzung statt nackter Zahl: Ein typischer Lauf macht den Trupp unterwegs deutlich stärker (★★, Segen, Training)
        const R = AG.Battle.recPower(id, t), q = R.rec ? R.own / R.rec : 1;
        const lv = q >= 0.75 ? ['Gut machbar', 'ok'] : q >= 0.55 ? ['Fordernd', 'mid'] : ['Sehr schwer', 'low'];
        const e = root.querySelector('[data-v=rec]'); e.textContent = lv[0];
        e.parentNode.classList.remove('ok', 'mid', 'low'); e.parentNode.classList.add(lv[1]);
        root.querySelector('[data-v=own]').textContent = AG.fmt(R.own);
      }, 60);
    };
    rec();
    const cont = root.querySelector('[data-a=cont]');
    if (cont) cont.onclick = () => AG.UI.view('expedition');
  }
};
