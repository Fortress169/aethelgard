/* Gebäude von innen: Innenbild + feste Tafel unten, kein Scrollen.
   Gebäude mit Werkstatt haben zwei Reiter: Werkstatt (die eigentliche Aufgabe) und Ausbau. */
AG.Screens.building = {
  tab: {}, page: 0,
  /* Werkstätten öffnen sich nacheinander, damit Einsteiger nicht alles auf einmal lernen müssen */
  WS: {
    /* unl = Freischaltung; solange sie fehlt, zeigt ein Bild, worauf man sich freuen kann:
       teil = [Bild, Unterschrift, Rahmenfarbe oder nichts, kleine Marke], hg = Ausschnitt des Innenbilds */
    schmiede: { name: 'Werkstatt', unl: 'werkstatt', open: () => AG.unl('werkstatt'), titel: 'Hier wird Ausrüstung stärker', wo: 'in der Kristallgrotte', hg: '-268px -548px',
      teil: [['items/hornhelm', 'Dein Stück', '#6ba6dd'], ['items/g_schmiedehammer', 'Schmieden'], ['items/hornhelm', () => `${Math.round(AG.SMITH.K * 100)} % stärker`, '#6ba6dd', '+1']],
      text: 'Mit Gold wird jedes Stück Schritt für Schritt dauerhaft stärker.' },
    alchemie: { name: 'Braukessel', unl: 'brauen', open: () => AG.ALCH.open(), titel: 'Hier braust du Tränke', wo: 'nach der Kristallgrotte', hg: '-84px -392px',
      teil: [['items/g_rezeptheft', 'Dein Rezept', '#b98a4a'], ['items/f_hexenkessel', 'Brauen'], ['items/tr_lebenstrank', 'Ein Herz mehr', '#d9695c', '+1']],
      text: 'Beim Aufbruch nimmst du einen Trank mit. Er wirkt die ganze Expedition.' },
    gildenhalle: { name: 'Aufträge', unl: 'auftraege', open: () => AG.GUILD.open(), titel: 'Hier vergibst du Aufträge', wo: 'nach der Aschewacht', hg: '-70px -300px',
      teil: [['held', 'Dein Held', '#b98a4a'], ['ui/ic_event', 'Auftrag'], ['ui/ic_loot', 'Belohnung', '#d9a441']],
      text: 'Schick Helden los. Sie bringen Gold, Bernstein oder Ausrüstung mit.' }
  },
  cleared(id) { const r = AG.Save.state.regions[id]; return !!(r && r.cleared); },

  render(root, id) {
    const S = AG.Save.state, b = AG.BUILDINGS[id], lv = S.buildings[id], ws = this.WS[id];
    if (!AG.unl(id)) return AG.UI.go('village', true);   // noch verschlossen (z. B. alter Ansichtsstand)
    if (!this.tab[id]) this.tab[id] = ws && ws.open() ? 'ws' : 'up';
    const tab = ws ? this.tab[id] : 'up';
    this.root = root; this.id = id;
    root.innerHTML = `
      <section class="full-scene interior">
        <div class="cover-art int-art" style="--fy:${({ schmiede: .45, alchemie: .37, gildenhalle: .3, sattlerei: .3 })[id] || .35}">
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
            <button class="mx-f ${tab === 'ws' ? 'on' : ''}" data-tab="ws">${ws.open() ? '' : AG.icon('i-lock')}${ws.name}${tab !== 'ws' && id === 'gildenhalle' && AG.GUILD.ready() ? '<em class="int-dot"></em>' : ''}</button>
            <button class="mx-f ${tab === 'up' ? 'on' : ''}" data-tab="up">Ausbau${AG.hints.building(id) ? '<em class="int-dot"></em>' : ''}</button></div>` : ''}
          <div class="int-body">${tab === 'ws' ? this.workshop(id) : this.upgrade(id)}</div>
        </div>
      </section>`;
    AG.FX.motes(root.querySelector('.interior'), { count: 14, colors: ['255,206,120', '255,236,170'], rise: 0.015 });
    root.querySelector('[data-a=back]').onclick = () => AG.UI.go('village', true);
    root.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => { if (this.tab[id] !== t.dataset.tab) { this.tab[id] = t.dataset.tab; this.page = 0; AG.UI.rerender(); } });
    if (tab === 'up') this.bindUpgrade(id); else this.bindWorkshop(id);
  },

  /* ---------- Ausbau: der Weg der Stufen, groß was als Nächstes kommt, darunter was danach kommt ---------- */
  bild: n => `<img src="assets/${n}.webp" alt="">`,
  /* Rucksack als kleines Bild; Felder, die mit Stufe l neu sind, leuchten grün */
  mini(l) {
    const [w, h] = AG.PACK.size(l), [a, b] = AG.PACK.size(l - 1);
    return `<span class="sat-mini" style="--w:${w}">${Array.from({ length: w * h }, (_, i) => `<i class="${i % w >= a || Math.floor(i / w) >= b ? 'new' : ''}"></i>`).join('')}</span>`;
  },
  /* Was erst später nützt (Werkstatt noch zu), sagt das gleich dazu */
  spaeter: g => g.w && !AG.unl(g.w) ? `<em class="ab-lk">${AG.icon('i-lock')}ab Stufe ${AG.unlockDef(g.w).at}</em>` : '',
  upgrade(id) {
    const b = AG.BUILDINGS[id], lv = AG.Save.state.buildings[id], n = b.maxLevel, max = lv >= n, B = this.bild;
    const bahn = `<div class="ab-w" style="--f:${max ? 1 : Math.max(0, lv - .5) / (n - 1)};--n:${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < lv ? 'on' : i === lv ? 'nx' : ''}">${i + 1}</i>`).join('')}</div>`;
    if (max) {
      const A = b.all(lv), h = A[0];
      return `<div class="ab">${bahn}
        <div class="ab-n"><div class="ab-p">${B(id === 'schmiede' ? A[1].ic : h.ic)}<img class="k" src="assets/ui/ic_star.webp" alt=""></div>
          <div class="ab-t"><small>Fertig ausgebaut</small><b>Höchste Stufe</b><span>${b.desc}</span></div></div>
        <div class="ab-h">Das bringt sie dir</div>
        ${A.map(g => `<div class="ab-r voll">${B(g.ic)}<b>${g.r}</b></div>`).join('')}</div>`;
    }
    const c = b.cost(lv), [g, ...mehr] = b.gain(lv + 1), zu = !AG.buildOpen(id);
    const rows = [lv + 2, lv + 3].filter(l => l <= n).map(l => { const G = b.gain(l), Z = G.filter(x => x.ic !== 'ui/ic_loot' || G.length === 1), ab = b.minStage && AG.Save.state.path.reached < b.minStage(l - 1);
      return `<div class="ab-r"><i>${l}</i>${G[0].pack ? this.mini(l) : B(G[0].ri || G[0].ic)}<b>${Z.map(x => Z.length > 1 && x.m || x.r).join(' · ')}</b>${ab ? `<em class="ab-lk">${AG.icon('i-lock')}ab Stufe ${b.minStage(l - 1)}</em>` : ''}</div>`; });
    return `<div class="ab">
        <p class="ab-j">${lv ? `Jetzt: ${b.now(lv).map(x => `<b>${x}</b>`).join(' · ')}` : `<b>Noch nicht gebaut</b>`}</p>
        ${bahn}
        <div class="ab-n${mehr.length && this.spaeter(g) ? ' viel' : ''}"><div class="ab-p">${g.pack ? this.mini(g.pack) : B(g.ic) + (g.k ? `<img class="k" src="assets/${g.k}.webp" alt="">` : '')}</div>
          <div class="ab-t"><small>Stufe ${lv + 1} bringt</small><b>${g.t}</b><span>${g.s}</span>
            ${mehr.length ? `<div class="ab-mm">${mehr.map(x => `<span class="ab-m">${B(x.ri || x.ic)}${mehr.length > 1 && x.m || x.r}</span>`).join('')}</div>` : ''}${this.spaeter(g)}</div></div>
        ${rows.length ? `<div class="ab-h">Danach</div>${rows.join('')}` : ''}
        ${rows.length < 2 ? `<p class="ab-z">${b.desc}</p>` : ''}</div>
      ${zu ? `<div class="ab-zu">${AG.icon('i-lock')}<div>Ausbau ab Stufe ${b.minStage(lv)}<small>auf der Karte</small></div></div>` : `
        <button class="btn primary big" data-a="upg" ${AG.UI.no(AG.UI.lack(c))}>
          Ausbauen <span class="cost-row">${AG.UI.cost(c, 1)}</span></button>`}`;
  },
  /* Reicht der Platz nicht (Tafel mit fester Höhe), fallen Zeilen von unten weg – nie wird etwas abgeschnitten */
  passt() {
    const A = this.root.querySelector('.ab'); if (!A) return;
    const eng = () => A.scrollHeight > A.clientHeight + 1;
    let z = A.querySelector('.ab-z'); if (z && eng()) z.remove();
    while (eng() && (z = [...A.querySelectorAll('.ab-r')].pop())) z.remove();
    z = A.querySelector('.ab-h'); if (z && !A.querySelector('.ab-r')) z.remove();
  },
  bindUpgrade(id) {
    const S = AG.Save.state, b = AG.BUILDINGS[id], lv = S.buildings[id], c = lv >= b.maxLevel ? null : b.cost(lv);
    this.passt();
    const up = this.root.querySelector('[data-a=upg]');
    if (up) up.onclick = () => {
      if (!AG.UI.canPay(c) || !AG.buildOpen(id)) return;
      AG.UI.pay(c); S.buildings[id]++; AG.Daily.track('upgrade'); AG.Save.write(); AG.UI.refreshTop();
      AG.UI.rerender();
      const A = document.querySelector('#content .ab');   // die neue Stufe springt auf, die Tafel leuchtet einmal
      if (A) { A.classList.add('neu'); A.querySelectorAll('.ab-w i')[lv].classList.add('da'); }
      AG.UI.toast(`${b.name} auf Stufe ${S.buildings[id]} ausgebaut!`, 'good', ({ schmiede: 'itm-g_schmiedehammer', alchemie: 'itm-f_hexenkessel', gildenhalle: 'i-heroes' })[id] || 'i-pack');
    };
  },

  /* ---------- Werkstatt ---------- */
  workshop(id) {
    const ws = this.WS[id];
    if (!ws.open()) return this.vorschau(id, ws);
    if (id === 'schmiede') return this.forge();
    if (id === 'alchemie') return this.brewery();
    if (id === 'gildenhalle') return this.guild();
    return '';
  },
  /* Werkstatt noch verschlossen: ein Bild zeigt, was hier einmal geschieht */
  vorschau(id, ws) {
    const pf = '<svg viewBox="0 0 22 22"><path d="M3 7.5h8V3l9 8-9 8v-4.5H3z"/></svg>', held = AG.Expedition.trupp()[0] || AG.Expedition.collection()[0];
    return `<div class="wl"><h3>${ws.titel}</h3>
      <div class="wl-b"><div class="wl-bg" style="background-image:url(assets/backgrounds/int_${id}.webp);background-position:${ws.hg}"></div>
        <div class="wl-s">${ws.teil.map(([n, u, c, m]) => `<div><div class="wl-q ${c ? '' : 'frei'} ${m || n === 'ui/ic_loot' ? 'ziel' : ''}" style="--c:${c || 'none'}">${n === 'held' ? AG.face(held) : this.bild(n)}${m ? `<em>${m}</em>` : ''}</div><span>${typeof u === 'function' ? u() : u}</span></div>`).join(pf)}</div></div>
      <p>${ws.text}</p>
      <div class="ab-zu">${AG.icon('i-lock')}<div>Öffnet ab Stufe ${AG.unlockDef(ws.unl).at}<small>${ws.wo}</small></div></div></div>`;
  },
  bindWorkshop(id) {
    if (!this.WS[id].open()) return;
    if (id === 'schmiede') this.bindForge();
    if (id === 'alchemie') this.bindBrewery();
    if (id === 'gildenhalle') this.bindGuild();
  },

  /* ---------- Gildenhalle: Aufträge ---------- */
  rwHtml(w) {
    const R = { common: 'Gewöhnlicher', rare: 'Seltener', epic: 'Epischer' };
    return [w.gold ? `<span class="gd-rw">${AG.icon('i-coin')}${w.gold}</span>` : '', w.item ? `<span class="gd-rw">${AG.icon('i-chest')}${R[w.item]} Gegenstand</span>` : '',
      w.amber ? `<span class="gd-rw">${AG.icon('i-amber')}${w.amber}</span>` : ''].filter(Boolean).join('');
  },
  guild() {
    const G = AG.GUILD, st = G.st(), l = AG.Save.state.buildings.gildenhalle;
    const rows = st.list.map((m, i) => {
      const T = G.T[m.t], run = m.heroes.length && !m.got, done = run && G.done(m), w = G.reward(m, run ? m.bonus : false);
      const ic = m.rw === 'gold' ? 'i-coin' : m.rw === 'amber' ? 'i-amber' : 'i-chest';
      const right = m.got ? '<span class="gd-st ok">✓ Erledigt</span>'
        : done ? '<button class="mx-btn gold gd-btn" data-c="' + i + '">Abholen</button>'
        : run ? `<span class="gd-st"><em class="gd-time" data-e="${m.end}">${AG.fmtTime(m.end - Date.now())}</em></span>`
        : '<button class="mx-btn wood gd-btn" data-i="' + i + '">Senden</button>';
      const sub = run || m.got
        ? `<span class="gd-faces">${m.heroes.map(k => `<span class="gd-f" style="--c:${AG.HEROES[k].color}">${AG.face(k)}</span>`).join('')}</span>${m.bonus ? '<i class="gd-wish ok">Wunsch ✓</i>' : ''}`
        : `<span>${m.n} ${m.n > 1 ? 'Helden' : 'Held'} · ${m.h} h</span><i class="gd-wish">${G.wishName(m)}</i>`;
      return `<div class="gd-row ${m.got ? 'got' : done ? 'done' : run ? 'run' : ''}" data-row="${i}">
        <span class="gd-ic">${AG.icon(ic)}</span>
        <span class="gd-tx"><b>${T[0]}</b><small>${sub}</small></span>
        <span class="gd-r">${right}</span></div>`;
    }).join('');
    return `<div class="ws-head"><b>Aufträge der Gilde</b><span>Neue Aufträge jeden Tag</span></div>
      <div class="gd-list">${rows}</div>
      <p class="gd-foot">Helden auf Auftrag fehlen so lange im Trupp. Passt ein Held zum Wunsch, gibt es mehr.</p>`;
  },
  bindGuild() {
    const R = this.root, G = AG.GUILD;
    R.querySelectorAll('.gd-row').forEach(el => el.onclick = e => {
      const i = +el.dataset.row, m = G.st().list[i];
      if (e.target.closest('[data-c]')) {
        const out = G.claim(i); if (!out) return;
        AG.UI.refreshTop(); AG.UI.bump && (out.gold && AG.UI.bump('gold'), out.amber && AG.UI.bump('amber'));
        AG.UI.toast('Auftrag erledigt: ' + [out.gold ? `${AG.icon('i-coin')}${out.gold}` : '', out.amber ? `${AG.icon('i-amber')}${out.amber}` : '', out.item ? AG.ITEMS[out.item].name : ''].filter(Boolean).join(' · '), 'good', out.item ? AG.ITEMS[out.item].icon : 'i-bag');
        AG.UI.badges && AG.UI.badges(); this.redrawBody(); return;
      }
      if (!m.heroes.length) this.guildPop(i);
      else if (!m.got) AG.UI.toast(G.done(m) ? 'Die Helden sind zurück – hol die Belohnung ab.' : `Unterwegs: ${m.heroes.map(k => AG.HEROES[k].name).join(', ')}.`, '', AG.face(m.heroes[0]));
    });
    const tick = () => {
      if (!R.isConnected || !R.querySelector('.gd-list')) return clearInterval(this.guildT);
      let back = false;
      R.querySelectorAll('.gd-time').forEach(t => { const left = +t.dataset.e - Date.now(); if (left <= 0) back = true; else t.textContent = AG.fmtTime(left); });
      if (back) { this.redrawBody(); AG.UI.toast('Deine Helden sind von einem Auftrag zurück!', 'good', 'i-event'); }
    };
    clearInterval(this.guildT); this.guildT = setInterval(tick, 1000);
  },
  guildPop(i) {
    const G = AG.GUILD, m = G.st().list[i], T = G.T[m.t], E = AG.Expedition;
    const s = AG.UI.sheet('<div class="mx-pop-in gd-pop"></div>', { center: true, cls: 'mx-pop', onClose: () => this.redrawBody() });
    const box = s.el.querySelector('.gd-pop');
    const free = G.free().sort((a, b) => G.match(m, b) - G.match(m, a));
    let sel = [];
    const draw = () => {
      const bonus = sel.some(k => G.match(m, k)), left = E.home().filter(k => !sel.includes(k)).length;
      const ok = sel.length === m.n && left >= 3;
      const trupp = E.trupp();
      box.innerHTML = `<h3>${T[0]}</h3>
        <p class="sm-note">${T[1]}</p>
        <div class="gd-facts">
          <span><small>Dauer</small><b>${m.h} ${m.h > 1 ? 'Stunden' : 'Stunde'}</b></span>
          <span><small>Wunsch</small><b class="gd-wv">${G.wishName(m)}</b></span>
        </div>
        <div class="gd-slots">${Array.from({ length: m.n }, (_, k) => sel[k]
          ? `<button class="gd-slot on" data-k="${sel[k]}" style="--c:${AG.HEROES[sel[k]].color}">${AG.face(sel[k])}</button>`
          : '<span class="gd-slot"></span>').join('')}</div>
        <div class="gd-pick">${free.map(k => { const on = sel.includes(k), w = G.match(m, k);
          return `<button class="tp-h ${on ? 'on' : ''}" data-k="${k}" style="--c:${AG.HEROES[k].color}">${w ? '<i class="gd-star">★</i>' : ''}${trupp.includes(k) ? '<i class="gd-tr">Trupp</i>' : ''}
            <span class="tp-face">${AG.face(k)}</span><b>${AG.HEROES[k].name}</b></button>`; }).join('')}</div>
        <div class="gd-prev ${bonus ? 'bonus' : ''}"><small>${bonus ? 'Belohnung · Wunsch erfüllt' : 'Belohnung'}</small><span>${this.rwHtml(G.reward(m, bonus))}</span></div>
        <p class="gd-why">${left < 3 && sel.length ? 'Mindestens 3 Helden müssen im Dorf bleiben.' : sel.length < m.n ? `Wähle ${sel.length ? 'noch ' : ''}${m.n - sel.length > 1 ? `${m.n - sel.length} Helden` : 'einen Helden'}. ★ passt zum Wunsch.` : 'Bereit zum Aufbruch!'}</p>
        <div class="mx-row"><button class="mx-btn wood" data-a="x">Zurück</button><button class="mx-btn gold" data-a="go" ${ok ? '' : 'disabled'}>Losschicken</button></div>`;
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        const k = b.dataset.k;
        if (sel.includes(k)) sel = sel.filter(x => x !== k);
        else if (sel.length < m.n) sel.push(k);
        else { sel.shift(); sel.push(k); }
        draw();
      });
      box.querySelector('[data-a=x]').onclick = s.close;
      box.querySelector('[data-a=go]').onclick = () => { if (G.send(i, sel)) { s.close(); AG.UI.toast(`${sel.map(k => AG.HEROES[k].name).join(', ')} ${sel.length > 1 ? 'brechen' : 'bricht'} auf.`, 'good', AG.face(sel[0])); } };
    };
    draw();
  },

  /* ---------- Alchemie: Rezepte · Kessel · Regal ---------- */
  brewery() {
    const S = AG.Save.state, l = S.buildings.alchemie, A = AG.ALCH.st(), cap = AG.ALCH.shelf(l);
    A.seen = 1;
    const rec = Object.keys(AG.POTIONS).map(id => { const P = AG.POTIONS[id], lock = l < P.lv;
      return `<button class="al-rec ${lock ? 'lock' : ''}" data-p="${id}" style="--pc:${P.color}">
        <span class="mx-slot">${AG.potionIcon(id)}${lock ? `<i class="al-lk">${AG.icon('i-lock')}</i><small>Stufe ${P.lv}</small>` : ''}</span>
        <b>${P.name.replace(/(Lebens|Kraft|Rinden|Funken|Glücks)/, '$1&shy;')}</b></button>`; }).join('');
    const shelf = Array.from({ length: 5 }, (_, i) => i >= cap && !A.shelf[i] ? `<div class="mx-slot al-sh off">${AG.icon('i-lock')}<small>Stufe 6</small></div>`
      : A.shelf[i] ? `<button class="mx-slot al-sh" data-s="${i}" style="--r:${AG.POTIONS[A.shelf[i]].color}">${AG.potionIcon(A.shelf[i])}</button>`
      : `<div class="mx-slot al-sh empty"></div>`).join('');
    const B = A.brew && AG.POTIONS[A.brew.id];
    return `<div class="ws-head"><b>Tränke brauen</b><span>${AG.ALCH.take(l)} ${AG.ALCH.take(l) > 1 ? 'Tränke' : 'Trank'} pro Expedition</span></div>
      <div class="al-recs">${rec}</div>
      <div class="al-kettle ${B ? 'on' : ''}">
        ${B ? `<span class="mx-slot">${AG.potionIcon(A.brew.id)}</span>
          <div class="al-k-tx"><b>${B.name} braut …</b><div class="al-bar"><i style="--c:${B.color}"></i></div></div><em class="al-time"></em>`
        : `<span class="mx-slot empty">${AG.icon('i-rest')}</span><div class="al-k-tx"><b>Der Kessel ist frei</b><small>Tippe ein Rezept an, um zu brauen.</small></div>`}
      </div>
      <div class="al-shelf-h"><b>Regal</b><span>${A.shelf.length} von ${cap}</span></div>
      <div class="al-shelf">${shelf}</div>`;
  },
  bindBrewery() {
    const R = this.root;
    R.querySelectorAll('.al-rec').forEach(el => el.onclick = () => this.brewPop(el.dataset.p));
    R.querySelectorAll('.al-sh[data-s]').forEach(el => el.onclick = () => {
      const P = AG.POTIONS[AG.ALCH.st().shelf[+el.dataset.s]];
      AG.UI.toast(`<b>${P.name}</b>: ${P.text}. Du nimmst ihn beim Aufbruch mit.`, '', 'itm-tr_' + AG.ALCH.st().shelf[+el.dataset.s]);
    });
    const tick = () => {
      if (!R.isConnected || !R.querySelector('.al-kettle')) return clearInterval(this.brewT);
      const A = AG.Save.state.alch;
      if (!A.brew) return;
      const tot = AG.ALCH.ms(A.brew.id, AG.Save.state.buildings.alchemie), left = AG.ALCH.left();   // left() räumt Fertiges ins Regal
      if (!left) { clearInterval(this.brewT); AG.ALCH.st(); this.redrawBody();
        AG.UI.toast(`${AG.POTIONS[AG.Save.state.alch.shelf.slice(-1)[0]].name} ist fertig und steht im Regal!`, 'good', 'itm-tr_' + AG.Save.state.alch.shelf.slice(-1)[0]); return; }
      const t = R.querySelector('.al-time'), bar = R.querySelector('.al-bar i');
      if (t) t.textContent = AG.fmtTime(left);
      if (bar) bar.style.width = (100 * (1 - left / tot)).toFixed(1) + '%';
    };
    clearInterval(this.brewT); tick(); this.brewT = setInterval(tick, 1000);
  },
  brewPop(id) {
    const S = AG.Save.state, P = AG.POTIONS[id], l = S.buildings.alchemie, why = AG.ALCH.why(id);
    const s = AG.UI.sheet(`<div class="mx-pop-in al-pop">
      <h3>${P.name}</h3>
      <div class="al-big" style="--pc:${P.color}">${AG.potionIcon(id)}</div>
      <p class="al-eff">${P.text}</p>
      <p class="sm-note">Wirkt eine ganze Expedition lang. Du wählst ihn beim Aufbruch aus dem Regal.</p>
      <div class="al-facts"><span><small>Brauzeit</small><b>${AG.fmtTime(AG.ALCH.ms(id, l))}</b></span><span><small>Kosten</small>${AG.UI.cost({ gold: P.gold }, 1)}</span></div>
      <div class="mx-row"><button class="mx-btn wood" data-a="x">Zurück</button>
        <button class="mx-btn gold" data-a="brew" ${AG.UI.no(why && AG.ALCH.whyLong(id))}>${why || 'Brauen'}</button></div></div>`,
      { center: true, cls: 'mx-pop', onClose: () => this.redrawBody() });
    s.el.querySelector('[data-a=x]').onclick = s.close;
    const b = s.el.querySelector('[data-a=brew]');
    if (b) b.onclick = () => { if (AG.ALCH.brew(id)) { s.close(); AG.UI.toast(`${P.name} braut im Kessel.`, 'good', 'itm-tr_' + id); } };
  },

  /* Schmiede: alle Ausrüstung nach Seltenheit, darin das Stärkste zuerst */
  PER: 20,
  /* Stärke eines Stücks: so viel Kampfkraft bringt es dem Helden, dem es am meisten nützt (auf leerem Platz) */
  itemPower(b, base) {
    const ids = Object.keys(AG.HEROES).filter(h => AG.canWear(h, b.id));
    return Math.max(0, ...ids.map(h => {
      const sl = AG.slotsFor(h, b.id)[0];
      if (base[h] == null) base[h] = AG.heroPower(h, {});
      return AG.heroPower(h, { [sl]: b.uid }) - base[h];
    }));
  },
  forgeList() {
    const S = AG.Save.state, L = AG.Screens.loot, base = {}, pw = {};
    const list = S.bag.filter(b => AG.ITEMS[b.id].type !== 'material');
    list.forEach(b => { pw[b.uid] = this.itemPower(b, base); });
    return list.sort((a, b) => L.RK[AG.ITEMS[a.id].rarity] - L.RK[AG.ITEMS[b.id].rarity] || pw[b.uid] - pw[a.uid] || a.uid - b.uid);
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
    return `<div class="ws-head"><b>Ausrüstung schmieden</b><span>Bis +${cap} · jede Stufe +${Math.round(AG.SMITH.K * 100)} % Werte</span></div>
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
      const btn = max ? `<button class="mx-btn gold" ${AG.UI.no('Besser wird dieses Stück nicht mehr.')}>Höchste Stufe</button>`
        : top ? `<button class="mx-btn gold" ${AG.UI.no(`Für +${p + 1} muss die Schmiede auf <b>Stufe ${2 * p + 1}</b> ausgebaut werden.`)}>Gesperrt</button>`
        : `<button class="mx-btn gold" data-a="forge" ${AG.UI.no(AG.UI.lack(c))}>Schmieden</button>`;
      box.innerHTML = `
        <h3>Schmieden</h3>
        <div class="cv-items ${pk ? '' : 'noperk'} ${fx ? 'forged' : ''}">${side(b, 'Jetzt')}<span class="cv-vs">→</span>${max ? side(b, 'Höchste Stufe') : side(nb, 'Danach')}</div>
        <div class="cv-table">${L.stats(I).map(row).join('')}</div>
        ${pw}
        <p class="sm-note">${max ? 'Mehr geht nicht – ein Meisterstück.' : top ? `Für +${p + 1} muss die Schmiede auf Stufe ${2 * p + 1} ausgebaut werden.` : 'Schmieden gelingt immer. Kniffe bleiben gleich.'}</p>
        <div class="sm-cost">${max || top ? '' : `<span>Kosten</span>${AG.UI.cost(c, 1)}${AG.SMITH.off(S.buildings.schmiede) ? `<em class="sm-off">−${AG.SMITH.off(S.buildings.schmiede)} % Gold</em>` : ''}`}</div>
        <div class="mx-row"><button class="mx-btn wood" data-a="x">Zurück</button>${btn}</div>`;
      box.querySelector('[data-a=x]').onclick = s.close;
      const f = box.querySelector('[data-a=forge]');
      if (f) f.onclick = () => {
        if (!AG.UI.canPay(c)) return;
        AG.UI.pay(c); b.plus = p + 1; AG.Save.write(); AG.UI.refreshTop();
        AG.UI.toast(`${AG.itemName(b)} geschmiedet!`, 'good', I.icon);
        draw(true);
      };
    };
    draw();
  }
};
