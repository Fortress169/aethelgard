/* Gebäude von innen: Innenbild + feste Tafel unten, kein Scrollen.
   Gebäude mit Werkstatt haben zwei Reiter: Werkstatt (die eigentliche Aufgabe) und Ausbau. */
AG.Screens.building = {
  tab: {}, page: 0,
  /* Werkstätten öffnen sich nacheinander, damit Einsteiger nicht alles auf einmal lernen müssen */
  WS: {
    schmiede: { name: 'Werkstatt', open: () => AG.Screens.building.cleared('fluesterwald'), lock: 'Die Werkstatt öffnet, sobald der Bernsteinwächter im Flüsterwald besiegt ist.' }
  },
  cleared(id) { const r = AG.Save.state.regions[id]; return !!(r && r.cleared); },

  render(root, id) {
    const S = AG.Save.state, b = AG.BUILDINGS[id], lv = S.buildings[id], ws = this.WS[id];
    if (!this.tab[id]) this.tab[id] = ws && ws.open() ? 'ws' : 'up';
    const tab = ws ? this.tab[id] : 'up';
    this.root = root; this.id = id;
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
        <div class="int-panel panel ${ws ? 'tabbed' : ''}">
          ${ws ? `<div class="int-tabs">
            <button class="mx-f ${tab === 'ws' ? 'on' : ''}" data-tab="ws">${ws.open() ? '' : AG.icon('i-lock')}${ws.name}</button>
            <button class="mx-f ${tab === 'up' ? 'on' : ''}" data-tab="up">Ausbau${AG.hints.building(id) ? '<em class="int-dot"></em>' : ''}</button></div>` : ''}
          <div class="int-body">${tab === 'ws' ? this.workshop(id) : this.upgrade(id)}</div>
        </div>
      </section>`;
    AG.FX.motes(root.querySelector('.interior'), { count: 14, colors: ['255,206,120', '255,236,170'], rise: 0.015 });
    root.querySelector('[data-a=back]').onclick = () => AG.UI.go('village', true);
    root.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => { if (this.tab[id] !== t.dataset.tab) { this.tab[id] = t.dataset.tab; this.page = 0; AG.UI.rerender(); } });
    root.querySelectorAll('[data-h]').forEach(el => el.onclick = () => AG.UI.view('hero', el.dataset.h));
    if (tab === 'up') this.bindUpgrade(id); else this.bindWorkshop(id);
  },

  /* ---------- Ausbau ---------- */
  upgrade(id) {
    const S = AG.Save.state, b = AG.BUILDINGS[id], lv = S.buildings[id], max = lv >= b.maxLevel, c = max ? null : b.cost(lv);
    return `<p class="flavor">${b.desc}</p>
      ${this.extra(id)}
      <div class="lvl-track" style="--n:${b.maxLevel}">${Array.from({ length: b.maxLevel }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div>
      <div class="bonus-line">
        <div><span class="muted">Jetzt</span><b>${b.bonus(lv)}</b></div>
        ${max ? '' : `<div class="next"><span class="muted">Stufe ${lv + 1}</span><b>${b.bonus(lv + 1)}</b></div>`}
      </div>
      ${max ? `<div class="maxed">Höchste Stufe erreicht</div>` : `
        <button class="btn primary big" data-a="upg" ${AG.UI.canPay(c) ? '' : 'disabled'}>
          Ausbauen <span class="cost-row">${AG.UI.cost(c)}</span></button>`}`;
  },
  bindUpgrade(id) {
    const S = AG.Save.state, b = AG.BUILDINGS[id], lv = S.buildings[id], c = lv >= b.maxLevel ? null : b.cost(lv);
    const up = this.root.querySelector('[data-a=upg]');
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
  },

  /* ---------- Werkstatt ---------- */
  workshop(id) {
    const ws = this.WS[id];
    if (!ws.open()) return `<div class="ws-lock">${AG.icon('i-lock')}<p>${ws.lock}</p></div>`;
    if (id === 'schmiede') return this.forge();
    return '';
  },
  bindWorkshop(id) { if (id === 'schmiede' && this.WS.schmiede.open()) this.bindForge(); },

  /* Schmiede: alle Ausrüstung, Getragenes zuerst */
  PER: 20,
  forgeList() {
    const S = AG.Save.state, L = AG.Screens.loot, ids = Object.keys(AG.HEROES);
    const wear = uid => { const o = L.owner(uid); return o ? ids.indexOf(o) : 99; };
    return S.bag.filter(b => AG.ITEMS[b.id].type !== 'material')
      .sort((a, b) => wear(a.uid) - wear(b.uid) || L.TK[AG.ITEMS[a.id].type] - L.TK[AG.ITEMS[b.id].type] || L.RK[AG.ITEMS[a.id].rarity] - L.RK[AG.ITEMS[b.id].rarity] || (b.plus || 0) - (a.plus || 0) || a.uid - b.uid);
  },
  forge() {
    const S = AG.Save.state, cap = AG.SMITH.cap(S.buildings.schmiede), list = this.forgeList(), L = AG.Screens.loot;
    const pages = Math.max(1, Math.ceil(list.length / this.PER)); this.page = Math.min(this.page, pages - 1);
    const cells = list.slice(this.page * this.PER, (this.page + 1) * this.PER).map(b => {
      const I = AG.ITEMS[b.id], o = L.owner(b.uid), top = (b.plus || 0) >= cap;
      const can = o && !top && AG.UI.canPay(AG.SMITH.cost(b));   // ▲ nur an Getragenem, sonst leuchtet alles
      return `<button class="mx-slot ws-it ${top ? 'top' : ''}" data-u="${b.uid}" style="--r:${AG.RARITY[I.rarity].color}">${AG.icon(I.icon, 'item')}${AG.plusTag(b)}
        ${o ? `<span class="ws-who" style="--c:${AG.HEROES[o].color}">${AG.face(o)}</span>` : ''}${can ? '<span class="ws-can">▲</span>' : ''}</button>`;
    });
    while (cells.length < this.PER) cells.push('<div class="mx-slot empty"></div>');
    return `<div class="ws-head"><b>Ausrüstung schmieden</b><span>Bis +${cap} · jede Stufe +${Math.round(AG.SMITH.K * 100)} % Werte</span></div>
      ${list.length ? `<div class="ws-grid">${cells.join('')}</div>` : `<div class="ws-lock"><p>Noch keine Ausrüstung.<br>Beute findest du auf Expeditionen.</p></div>`}
      <div class="ws-pager">${pages > 1 ? `<button class="mx-nav" data-p="-1" ${this.page ? '' : 'disabled'} aria-label="Zurückblättern">‹</button>
        <span class="pdots">${Array.from({ length: pages }, (_, i) => `<i class="${i === this.page ? 'on' : ''}"></i>`).join('')}</span>
        <button class="mx-nav" data-p="1" ${this.page < pages - 1 ? '' : 'disabled'} aria-label="Weiterblättern">›</button>` : ''}</div>`;
  },
  bindForge() {
    const R = this.root;
    R.querySelectorAll('.ws-grid [data-u]').forEach(el => el.onclick = () => this.forgePop(+el.dataset.u));
    R.querySelectorAll('.ws-pager [data-p]').forEach(el => el.onclick = () => { this.page += +el.dataset.p; this.redrawBody(); });
  },
  redrawBody() {
    const body = this.root && this.root.querySelector('.int-body'); if (!body || !body.isConnected) return;
    body.innerHTML = this.tab[this.id] === 'ws' ? this.workshop(this.id) : this.upgrade(this.id);
    if (this.tab[this.id] === 'ws') this.bindWorkshop(this.id); else this.bindUpgrade(this.id);
  },

  /* Schmiede-Popup: links jetzt, rechts nach dem Schmieden – wie der Vergleich in der Beute */
  forgePop(uid) {
    const S = AG.Save.state, L = AG.Screens.loot;
    const s = AG.UI.sheet('<div class="mx-pop-in fixed"></div>', { center: true, cls: 'mx-pop', onClose: () => this.redrawBody() });
    const box = s.el.querySelector('.mx-pop-in');
    const draw = fx => {
      const b = S.bag.find(x => x.uid === uid), I = AG.ITEMS[b.id], R = AG.RARITY[I.rarity], p = b.plus || 0;
      const cap = AG.SMITH.cap(S.buildings.schmiede), max = p >= AG.SMITH.MAX, top = p >= cap, c = AG.SMITH.cost(b);
      const nb = Object.assign({}, b, { plus: Math.min(AG.SMITH.MAX, p + 1) }), A = AG.itemStats(b), B = AG.itemStats(nb);
      const o = L.owner(uid), pk = L.perkText(I);
      const side = (x, lab) => `<div class="cv-item" style="--r:${R.color}"><small>${lab}</small>
        <div class="mx-slot">${AG.icon(I.icon, 'item')}${AG.plusTag(x)}</div><b>${AG.itemName(x)}</b><em>${R.name}</em><p>${pk ? `✦ ${pk}` : ''}</p></div>`;
      const row = k => {
        // hier mit einer Nachkommastelle: kleine Werte wachsen sonst unsichtbar
        const a = A[k] || 0, n = max ? a : B[k] || 0, pc = AG.STATS[k].pct, f = pc ? 1000 : 10;
        const r = v => Math.round(v * f) / f, d = r(n) - r(a);
        const t = (v, sg) => { const x = Math.round(Math.abs(v) * (pc ? 100 : 1) * 10) / 10;
          return (sg ? (v < 0 ? '−' : '+') : '') + String(x).replace('.', ',') + (pc ? ' %' : ''); };
        return `<div class="cv-row"><span>${t(a, 1)}</span><i>${AG.icon(AG.STATS[k].icon)}${AG.STATS[k].name}</i><span>${t(n, 1)}</span>
          ${d > 0 ? `<b class="mx-d up">▲ ${t(d)}</b>` : '<b class="mx-d eq">=</b>'}</div>`;
      };
      let pw = '';
      if (o) {
        const p0 = Math.round(AG.heroPower(o)); b.plus = nb.plus; const p1 = Math.round(AG.heroPower(o)); b.plus = p;
        pw = `<div class="cv-power ${p1 > p0 ? 'up' : ''}"><span class="cv-pf" style="--c:${AG.HEROES[o].color}">${AG.face(o)}</span><span>Kampfkraft</span><b>${p0}</b><i>→</i><b>${max ? p0 : p1}</b><em>${max || p1 === p0 ? 'gleich' : `▲ ${p1 - p0}`}</em></div>`;
      } else pw = `<div class="cv-power none"><span>Wird gerade von niemandem getragen</span></div>`;
      const btn = max ? '<button class="mx-btn gold" disabled>Höchste Stufe</button>'
        : top ? '<button class="mx-btn gold" disabled>Gesperrt</button>'
        : `<button class="mx-btn gold" data-a="forge" ${AG.UI.canPay(c) ? '' : 'disabled'}>Schmieden</button>`;
      box.innerHTML = `
        <h3>Schmieden</h3>
        <div class="cv-items ${pk ? '' : 'noperk'} ${fx ? 'forged' : ''}">${side(b, 'Jetzt')}<span class="cv-vs">→</span>${max ? side(b, 'Höchste Stufe') : side(nb, 'Danach')}</div>
        <div class="cv-table">${L.stats(I).map(row).join('')}</div>
        ${pw}
        <p class="sm-note">${max ? 'Mehr geht nicht – ein Meisterstück.' : top ? `Für +${p + 1} muss die Schmiede auf Stufe ${2 * p + 1} ausgebaut werden.` : 'Schmieden gelingt immer. Kniffe bleiben gleich.'}</p>
        <div class="sm-cost">${max || top ? '' : `<span>Kosten</span>${AG.UI.cost(c)}`}</div>
        <div class="mx-row"><button class="mx-btn wood" data-a="x">Zurück</button>${btn}</div>`;
      box.querySelector('[data-a=x]').onclick = s.close;
      const f = box.querySelector('[data-a=forge]');
      if (f) f.onclick = () => {
        if (!AG.UI.canPay(c)) return;
        AG.UI.pay(c); b.plus = p + 1; AG.Save.write(); AG.UI.refreshTop();
        AG.UI.toast(`${AG.itemName(b)} geschmiedet!`, 'good');
        draw(true);
      };
    };
    draw();
  }
};
