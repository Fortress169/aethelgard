/* Sternwarte: Helden mit Sternsplittern aufsteigen lassen (Rang I–V).
   Ein Bildschirm, kein Scrollen: Held auf dem Podest, darunter was der nächste Rang bringt. */
AG.Screens.sternwarte = {
  from: 'heroes',
  pips(rank, big) {
    return `<span class="rk-pips${big ? ' big' : ''}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= rank ? 'on' : ''}"></i>`).join('')}</span>`;
  },
  shard() { return AG.Challenge.shardIcon(); },

  /* Was der nächste Rang bringt – immer drei Zeilen, damit nichts springt */
  gains(id, r) {
    const T = AG.TALENTS[id], R0 = AG.RANKS[r - 1], R1 = AG.RANKS[r];
    const row = (ic, b, s, cls = '') => `<div class="sw-row ${cls}"><span class="sw-ic${ic[0] === '<' && ic.includes('pic') ? ' art' : ''}">${ic}</span><span><b>${b}</b><small>${s}</small></span></div>`;
    const tal = AG.icon(T.icon), mas = '✦', gem = AG.icon('i-rank'), W = AG.AWAKE[id];
    if (!R1) return row(gem, W ? `Erwacht: ${W.name}` : 'Höchster Rang erreicht', `+${Math.round((r - 1) * AG.RANK_K * 100)} % Leben und Angriff · Stufengrenze ${R0.cap}`)
      + row(tal, `Talent: ${T.name}`, T.desc) + row(mas, AG.MASTER.name, AG.MASTER.desc, 'gold');
    return row(gem, `+${Math.round(AG.RANK_K * 100)} % Leben und Angriff`, `insgesamt +${Math.round(r * AG.RANK_K * 100)} %`)
      + row('▲', `Stufengrenze ${R0.cap} → ${R1.cap}`, 'Training geht weiter')
      + (r + 1 === 3 ? row(tal, `Neues Talent: ${T.name}`, T.desc, 'new')
        : r + 1 === 5 ? (W ? row(mas, `Erwachen: ${W.name}`, `Neue Gestalt · ${AG.MASTER.desc}`, 'new gold') : row(mas, `${AG.MASTER.name}`, AG.MASTER.desc, 'new gold'))
        : r < 3 ? row(tal, `Talent ab Rang III: ${T.name}`, T.desc, 'later')
        : row(mas, `Ab Rang V: ${AG.MASTER.name}`, AG.MASTER.desc, 'later'));
  },

  render(root, id) {
    const S = AG.Save.state, ids = Object.keys(AG.HEROES);
    id = id && AG.HEROES[id] ? id : this.id || ids.find(k => S.heroes[k].unlocked);
    this.id = id; this.root = root;
    const h = AG.HEROES[id], st = S.heroes[id], r = AG.rankOf(id), next = AG.RANKS[r], have = S.shards || 0, i = ids.indexOf(id);
    const can = st.unlocked && next && have >= next.cost;
    root.innerHTML = `
      <section class="full-scene sw" style="--c:${h.color}">
        <div class="sw-bg"><img src="assets/backgrounds/${AG.SW_BG}" alt=""></div>
        <header class="view-head">
          <button class="back-btn" data-a="back" aria-label="Zurück">${AG.icon(this.from === 'village' ? 'i-village' : 'i-heroes')}<span>${this.from === 'village' ? 'Dorf' : 'Held'}</span></button>
          <div class="vh-title"><div class="kicker">Aufstieg</div><h2>Sternwarte</h2></div>
          <span class="sw-have">${this.shard()}<b>${have}</b></span>
        </header>
        <div class="sw-stage ${st.unlocked ? '' : 'locked'}">
          <button class="mx-nav sw-prev" data-go="${ids[(i + ids.length - 1) % ids.length]}" aria-label="Vorheriger Held">‹</button>
          <div class="sw-hero rk-${r}">${AG.Screens.hero.figure(id)}<i class="sw-circle"></i></div>
          <button class="mx-nav sw-next" data-go="${ids[(i + 1) % ids.length]}" aria-label="Nächster Held">›</button>
        </div>
        <div class="sw-name"><b>${h.name}</b><span class="sw-rk">Rang ${AG.RANK_NAMES[r - 1]}</span>${this.pips(r, true)}</div>
        <div class="sw-panel panel">
          <div class="sw-step">${next ? `Rang ${AG.RANK_NAMES[r - 1]} <em>→</em> Rang ${AG.RANK_NAMES[r]}` : `Rang ${AG.RANK_NAMES[r - 1]}`}</div>
          <div class="sw-rows">${this.gains(id, r)}</div>
          ${!st.unlocked ? `<button class="mx-btn wood" ${AG.UI.no('Diesen Helden musst du erst anwerben oder durch einen Boss gewinnen.')}>Noch nicht in deiner Sammlung</button>`
            : next ? `<button class="mx-btn sky" data-a="up" ${AG.UI.no(can ? '' : `Dir fehlen noch <b>${next.cost - have}\u00a0Sternsplitter</b>.`)}>Aufsteigen<span class="sep"></span><span class="cost-row"><span class="cost${can ? '' : ' low'}">${this.shard()}${next.cost}</span></span></button>`
            : `<button class="mx-btn wood" ${AG.UI.no('Höher geht es nicht: Das ist der letzte Rang.')}>Vollendet</button>`}
          <p class="sw-note">${!st.unlocked ? 'Helden kommen durch Bosse oder Anwerben in deine Sammlung.' : next && !can ? `Dir fehlen noch ${next.cost - have} Sternsplitter – es gibt sie in der Tagesprüfung, bei Bossen und in Sternentruhen.` : next ? 'Der Rang bleibt für immer – auch im Zwielicht.' : 'Mehr geht nicht. Ein wahrer Held.'}</p>
        </div>
      </section>`;
    AG.FX.motes(root.querySelector('.sw'), { count: 22, colors: ['160,200,255', '220,235,255', '255,230,170'], rise: 0.012 });
    root.querySelector('[data-a=back]').onclick = () => this.from === 'village' ? AG.UI.go('village', true) : AG.UI.view('hero', id);
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => AG.UI.show('sternwarte', b.dataset.go, 'heroes', true));
    const up = root.querySelector('[data-a=up]');
    if (up) up.onclick = () => this.ascend(id, up);
  },

  /* Aufsteigen: Splitter fliegen zum Helden, Lichtblitz, neuer Rang */
  ascend(id, btn) {
    const S = AG.Save.state, st = S.heroes[id], r = AG.rankOf(id), next = AG.RANKS[r];
    if (!next || (S.shards || 0) < next.cost || this.busy) return;
    this.busy = true;
    S.shards -= next.cost; st.rank = r + 1; AG.Save.write();
    const root = this.root, hero = root.querySelector('.sw-hero'), b = btn.getBoundingClientRect();
    btn.disabled = true;
    root.querySelector('.sw-have b').textContent = S.shards;
    AG.FX.fly({ x: b.left + b.width / 2, y: b.top + b.height / 2 }, hero, this.shard(), Math.min(10, next.cost), null, () => {
      if (!root.isConnected) { this.busy = false; return; }
      hero.classList.add('ascend');
      setTimeout(() => {
        this.busy = false;
        if (!root.isConnected) return;
        AG.UI.rerender();
        const nr = st.rank, T = AG.TALENTS[id];
        const extra = nr === 3 ? `<p class="np-text"><b>Neues Talent: ${T.name}</b><br>${T.desc}</p>` : nr === 5 ? `<p class="np-text"><b>${AG.MASTER.name}</b><br>${AG.MASTER.desc}</p>` : '';
        const W = nr === 5 && AG.AWAKE[id];
        if (W) {   // großer Moment: der Held erwacht in seiner neuen Gestalt
          const s = AG.UI.sheet(`<div class="mx-pop-in np sw-done sw-awake" style="--c:${AG.HEROES[id].color}"><div class="np-kicker">Rang V · Erwacht</div>
            <div class="sw-aw-pic">${AG.portrait(id)}</div><h3>${W.name}</h3>${this.pips(5, true)}
            <p class="np-text">${W.desc}</p><p class="np-text"><b>${AG.MASTER.name}:</b> ${AG.MASTER.desc}</p>
            <div class="mx-row one"><button class="mx-btn gold" data-a="x">Prächtig!</button></div></div>`, { center: true, cls: 'mx-pop np-pop' });
          s.el.querySelector('[data-a=x]').onclick = s.close;
          return;
        }
        const s = AG.UI.sheet(`<div class="mx-pop-in np sw-done" style="--c:${AG.HEROES[id].color}"><div class="np-kicker">Aufstieg</div><h3>${AG.HEROES[id].name} · Rang ${AG.RANK_NAMES[nr - 1]}</h3>
          ${this.pips(nr, true)}<p class="np-text">+${Math.round(AG.RANK_K * 100)} % Leben und Angriff · Stufengrenze ${AG.RANKS[nr - 1].cap}</p>${extra}
          <div class="mx-row one"><button class="mx-btn gold" data-a="x">Prächtig!</button></div></div>`, { center: true, cls: 'mx-pop np-pop' });
        s.el.querySelector('[data-a=x]').onclick = s.close;
      }, 900);
    });
  }
};
