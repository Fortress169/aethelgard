/* Dorf: ein Bild über den ganzen Bildschirm, Gebäude zum Betreten */
AG.Screens.village = {
  render(root) {
    const S = AG.Save.state;
    const ids = Object.keys(AG.BUILDINGS), swOpen = AG.unl('sternwarte');
    // Verschlossene Gebäude: Lichter aus, Schild mit Schloss und ab welcher Stufe
    const shut = [...ids.filter(id => !AG.unl(id)).map(id => AG.BUILDINGS[id].area), ...(swOpen ? [] : [this.SW.area])];
    const dark = (x, y) => shut.some(a => x >= a[0] && x <= a[2] && y >= a[1] && y <= a[3]);
    const lock = id => `<i class="hs-sub lk">${AG.icon('i-lock')}ab Stufe ${AG.unlockDef(id).at}</i>`;
    root.innerHTML = `
      <section class="full-scene village-scene">
        <div class="cover-art">
          <img src="assets/backgrounds/village.webp" alt="">
          ${[
            [16, 52.5, 'torch'], [41, 53.2, 'lamp'], [51.5, 38.6, 'lamp'], [84, 55, 'lamp'], [40.5, 74.6, 'lamp'],
            [60.5, 76.3, 'lamp'], [88, 43, 'window'], [80, 43, 'window'], [87, 33.5, 'window'],
            [80.5, 80.5, 'green'], [56, 65, 'green small'], [74.5, 7.8, 'moon'],
            [33.8, 32, 'window'], [40.4, 32, 'window'], [40.6, 38.4, 'window'], [41, 27, 'skyglow']
          ].map(([x, y, c], i) => dark(x, y) ? '' : `<i class="glow ${c}" style="left:${x}%;top:${y}%;animation-delay:${-i * 0.41}s"></i>`).join('')}
          ${ids.map(id => { const a = AG.BUILDINGS[id].area; return a ? `<button class="b-area${AG.unl(id) ? '' : ' locked'}" data-b="${id}" aria-label="${AG.BUILDINGS[id].name}" style="left:${a[0]}%;top:${a[1]}%;width:${a[2] - a[0]}%;height:${a[3] - a[1]}%"></button>` : ''; }).join('')}
          ${ids.map(id => { const b = AG.BUILDINGS[id]; return `
            <button class="hotspot ${b.spot.x < 30 ? 'al-l' : b.spot.x > 70 ? 'al-r' : ''}${AG.unl(id) ? '' : ' locked'}" data-b="${id}" style="left:${b.spot.x}%;top:${b.spot.y}%">
              <span class="hs-glow"></span><span class="hs-tag">${b.name}${!AG.unl(id) ? lock(id) + '</span>' : `<i>${this.pips(id)}</i>${(id === 'alchemie' && AG.ALCH.ready()) || (id === 'gildenhalle' && AG.GUILD.ready()) ? '<em class="hs-up ready">✓</em>' : AG.hints.building(id) ? '<em class="hs-up">▲</em>' : ''}</span>`}
            </button>`; }).join('')}
          <button class="b-area${swOpen ? '' : ' locked'}" data-b="sternwarte" aria-label="Sternwarte" style="left:${this.SW.area[0]}%;top:${this.SW.area[1]}%;width:${this.SW.area[2] - this.SW.area[0]}%;height:${this.SW.area[3] - this.SW.area[1]}%"></button>
          <button class="hotspot${swOpen ? '' : ' locked'}" data-b="sternwarte" style="left:${this.SW.spot.x}%;top:${this.SW.spot.y}%">
            <span class="hs-glow sky"></span><span class="hs-tag">Sternwarte${swOpen ? `<i class="hs-sub">${AG.icon('i-shard')}${AG.Save.state.shards || 0}</i>${AG.hints.ascend() ? '<em class="hs-up">▲</em>' : ''}` : lock('sternwarte')}</span>
          </button>
        </div>
        <div class="scene-top">
          <h2 class="place">Mooswinkel</h2>
          <p class="place-sub">Tippe auf ein Gebäude, um es zu betreten.</p>
        </div>
        <div class="vl-bar" ${AG.unl('kasse') ? '' : 'hidden'}>
          <button class="vl-pill vl-kasse" data-a="kasse"></button>
          <button class="vl-pill vl-quests" data-a="quests"></button>
        </div>
      </section>`;
    AG.FX.motes(root.querySelector('.village-scene'), { count: 18, colors: ['255,206,120', '255,236,170'], rise: 0.02 });
    root.querySelectorAll('[data-b]').forEach(el => {
      const id = el.dataset.b; el.onclick = () => this.enter(id, el);
      if (AG.BUILDINGS[id] && AG.unl(id)) AG.UI.hold(el, () => AG.UI.hausTip(root.querySelector(`.hotspot[data-b=${id}] .hs-tag`), id));
    });
    this.root = root;
    if (AG.unl('kasse')) this.drawBar();
    // Kasse füllt sich sichtbar weiter
    clearInterval(this.tick); this.tick = setInterval(() => { if (root.isConnected && AG.unl('kasse')) this.drawBar(); else clearInterval(this.tick); }, 5000);
    root.querySelector('[data-a=kasse]').onclick = () => this.collect();
    root.querySelector('[data-a=quests]').onclick = () => this.questPop();
  },
  destroy() { clearInterval(this.tick); },

  drawBar() {
    const D = AG.Daily, v = D.stash(), cap = D.cap(), Q = D.quests();
    const k = this.root.querySelector('[data-a=kasse]'), q = this.root.querySelector('[data-a=quests]');
    k.classList.toggle('full', v >= cap); k.classList.toggle('ready', v >= 1);
    k.innerHTML = `${AG.icon('i-coin')}<span class="vl-txt"><b>${AG.fmt(v)}</b><small>${v >= cap ? 'Kasse voll' : `Dorfkasse · ${D.rate()}/Std.`}</small></span>
      <i class="vl-fill"><i style="width:${Math.round(v / cap * 100)}%"></i></i>`;
    const done = Q.list.filter(x => x.done).length;
    q.classList.toggle('ready', D.claimable());
    q.innerHTML = `<span class="vl-scroll">${AG.icon('i-event')}</span><span class="vl-txt"><b>${done}/3</b><small>Tagesaufgaben</small></span>${D.claimable() ? '<em class="vl-dot"></em>' : ''}`;
  },

  collect() {
    const D = AG.Daily, before = AG.Save.state.gold;
    if (D.stash() < 1) return AG.UI.toast(`Die Dorfkasse füllt sich mit ${D.rate()} Gold pro Stunde (höchstens ${D.CAP_H} Stunden).`);
    const el = this.root.querySelector('[data-a=kasse]'), r = el.getBoundingClientRect();
    const v = D.collect();
    AG.UI.held = { gold: before }; AG.UI.refreshTop();
    this.drawBar();
    const num = document.querySelector('[data-val=gold]'), box = document.querySelector('[data-res=gold]'), n = Math.min(8, Math.max(3, Math.ceil(v / 40)));
    let got = 0;
    AG.FX.fly({ x: r.left + 24, y: r.top + r.height / 2 }, box, 'i-coin', n, () => {
      got++; AG.UI.bump('gold'); num.textContent = AG.fmt(Math.round(before + v * got / n));
    }, () => { AG.UI.held = null; AG.UI.refreshTop(); });
  },

  questPop() {
    const D = AG.Daily;
    const s = AG.UI.sheet('<div class="mx-pop-in qp"></div>', { center: true, cls: 'mx-pop', onClose: () => { if (this.root.isConnected) this.drawBar(); AG.UI.badges(); } });
    const box = s.el.querySelector('.qp');
    const rwTxt = rw => rw.gold ? `${AG.icon('i-coin')}<b>${rw.gold}</b>` : `${AG.icon('i-amber')}<b>${rw.amber}</b>`;
    const draw = () => {
      const Q = D.quests(), h = Math.floor(D.msToReset() / 3600000), m = Math.floor(D.msToReset() / 60000) % 60;
      box.innerHTML = `
        <div class="np-kicker">Anschlagbrett von Mooswinkel</div>
        <h3>Tagesaufgaben</h3>
        <div class="qp-list">${Q.list.map((q, i) => { const d = D.def(q.k), ok = D.ready(q);
          return `<div class="qp-row ${q.done ? 'done' : ''} ${ok ? 'ok' : ''}">
            <div class="qp-main"><span class="qp-t">${d.text}</span>
              <span class="qp-bar"><i style="width:${q.p / d.n * 100}%"></i></span><small>${q.p}/${d.n}</small></div>
            ${q.done ? '<span class="qp-claimed">✓</span>' : `<button class="qp-btn" data-i="${i}" ${AG.UI.no(ok ? '' : `Noch nicht geschafft: <b>${q.p} von ${d.n}</b>.`)}>${rwTxt(d.rw)}</button>`}
          </div>`; }).join('')}</div>
        <div class="qp-bonus ${D.bonusReady() ? 'ok' : ''} ${Q.bonus ? 'done' : ''}">
          <span class="qp-chest">${AG.icon('i-bag')}</span>
          <span class="qp-main"><span class="qp-t">Alle drei geschafft</span><small>Truhe: seltener oder epischer Gegenstand + 1 Bernstein</small></span>
          ${Q.bonus ? '<span class="qp-claimed">✓</span>' : `<button class="qp-btn" data-a="bonus" ${AG.UI.no(D.bonusReady() ? '' : 'Die Truhe öffnet sich, wenn du alle drei Belohnungen abgeholt hast.')}>Öffnen</button>`}
        </div>
        <p class="np-note">Neue Aufgaben in ${h} Std. ${m} Min.</p>
        <div class="mx-row one"><button class="mx-btn gold" data-a="x">Schließen</button></div>`;
      box.querySelector('[data-a=x]').onclick = s.close;
      box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
        const rw = D.claim(+b.dataset.i); if (!rw) return;
        AG.UI.refreshTop(); AG.UI.bump(rw.gold ? 'gold' : 'amber');
        AG.UI.toast(rw.gold ? `+${rw.gold} Gold` : `+${rw.amber} Bernstein`, 'good'); draw();
      });
      const bb = box.querySelector('[data-a=bonus]');
      if (bb) bb.onclick = () => {
        const before = AG.Save.state.amber, r = D.claimBonus(); if (!r) return;
        AG.UI.held = { amber: before }; AG.UI.refreshTop();
        this.chest(box, r, s, draw);
      };
    };
    draw();
  },

  /* Truhe öffnen: wackeln, aufspringen, Gegenstand steigt heraus – ein Tipp überspringt */
  /* o: kicker, title, extra (Zeile unter dem Fund), ohne Gegenstand: icon und name für das, was herauskommt */
  chest(box, r, s, back, o = {}) {
    const L = AG.Screens.loot, I = r.item && AG.ITEMS[r.item], R = I ? AG.RARITY[I.rarity] : { color: '#f2a93b', name: '' }, perk = I ? L.perkText(I) : '';
    const lines = I ? L.stats(I).map(k => `<span>${AG.icon(AG.STATS[k].icon)}<b>${L.fmt(k, I.stats[k])}</b> ${AG.STATS[k].name}</span>`).join('') : '';
    const h0 = box.offsetHeight;
    box.classList.add('ch');
    box.innerHTML = `
      <div class="np-kicker">${o.kicker || 'Alle drei Aufgaben geschafft'}</div>
      <h3>${o.title || 'Deine Belohnung'}</h3>
      <div class="ch-stage" style="--r:${R.color}">
        <i class="ch-rays"></i><i class="ch-glow"></i><i class="ch-flash"></i>
        <img class="ch-box" src="assets/ui/ic_chest_closed.webp" alt="" draggable="false">
        <div class="ch-item"><div class="mx-slot" style="--r:${R.color}">${I ? AG.icon(I.icon, 'item') : o.icon}</div></div>
      </div>
      <div class="ch-info" style="--r:${R.color}">
        <b>${I ? I.name : o.name}</b><em>${I ? `${R.name} · ${AG.kindLine(I)}` : ''}</em>
        <div class="ch-lines">${lines}</div>
        <p>${perk ? `✦ ${perk}` : ''}</p>
        ${o.extra != null ? o.extra : `<div class="ch-amber">+1 ${AG.icon('i-amber')} Bernstein</div>`}
      </div>
      <div class="mx-row one"><button class="mx-btn gold" data-a="go">Öffnen</button></div>`;
    this.grow(box, h0);
    const stage = box.querySelector('.ch-stage'), img = stage.querySelector('.ch-box');
    // Öffnen tut der Spieler selbst (Knopf oder Truhe antippen), danach geht es mit „Weiter“ zurück
    let done = false;
    const btn = box.querySelector('[data-a=go]');
    const open = () => {
      if (done || !box.isConnected) return; done = true;
      img.src = 'assets/ui/ic_loot.webp'; box.classList.add('open');
      btn.textContent = 'Weiter';
      setTimeout(() => { if (box.isConnected) AG.UI.payout(); }, 450);
    };
    box.classList.add('shake');
    stage.onclick = open;
    btn.onclick = () => { if (!done) return open(); const h1 = box.offsetHeight; box.classList.remove('ch', 'shake', 'open'); back(); this.grow(box, h1); };
  },

  /* Fensterhöhe weich vom alten auf den neuen Inhalt ziehen */
  grow(box, from) {
    box.style.transition = 'none'; box.style.height = ''; const to = box.offsetHeight;
    if (Math.abs(to - from) < 2) return;
    box.style.height = from + 'px'; box.style.overflow = 'hidden'; void box.offsetHeight;
    box.style.transition = 'height .3s ease'; box.style.height = to + 'px';
    setTimeout(() => { box.style.transition = box.style.height = box.style.overflow = ''; }, 320);
  },

  pips(id) {
    const b = AG.BUILDINGS[id], lv = AG.Save.state.buildings[id];
    return `<span class="mini-pips">${Array.from({ length: b.maxLevel }, (_, i) => `<b class="${i < lv ? 'on' : ''}"></b>`).join('')}</span>`;
  },

  /* Hineinzoomen und Innenansicht öffnen */
  /* Sternwarte: kein Ausbau, führt direkt zum Heldenaufstieg */
  SW: { spot: { x: 37.6, y: 31 }, area: [31, 24, 44.5, 39.5] },
  enter(id, el) {
    if (!AG.unl(id)) { const u = AG.unlockDef(id); return AG.UI.tip(document.querySelector(`.hotspot[data-b=${id}] .hs-tag`), `<b>${u.name} · ab Stufe ${u.at}</b><br>${u.text}`); }
    const art = document.querySelector('.village-scene .cover-art'), b = AG.BUILDINGS[id] || this.SW;
    if (id === 'sternwarte') {
      const S = AG.Save.state, up = Object.keys(AG.HEROES).find(k => AG.hints.ascendHero(k));
      AG.Screens.sternwarte.from = 'village';
      const go = () => AG.UI.view('sternwarte', up);
      if (!art || this.entering) return go();
      this.entering = true;
      art.querySelector('.b-area[data-b=sternwarte]').classList.add('lit');
      art.style.transformOrigin = `${b.spot.x}% ${b.spot.y}%`;
      art.classList.add('zoom-in');
      return setTimeout(() => { this.entering = false; go(); }, 420);
    }
    if (!art || this.entering) return AG.UI.view('building', id);
    this.entering = true;
    const ar = art.querySelector(`.b-area[data-b=${id}]`); if (ar) ar.classList.add('lit');
    art.style.transformOrigin = `${b.spot.x}% ${b.spot.y}%`;
    art.classList.add('zoom-in');
    setTimeout(() => { this.entering = false; AG.UI.view('building', id); }, 420);
  }
};
