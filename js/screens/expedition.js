/* Expedition: Schatzkarte auf Pergament, von unten (Waldrand) nach oben (Boss). Alles ist gezeichnet, und wo du warst, wird sie farbig. */
AG.Screens.expedition = {
  BG: Object.fromEntries(AG.pathRegions().map(r => [r.id, `assets/backgrounds/expedition_${r.id}.webp`])),   // gemalte Expeditionskarten je Gebiet; dieselben als Tuschezeichnung: karte_<Gebiet>.webp

  /* Steht die Karte dieser Expedition schon da? Dann bleibt sie stehen (Bild, Platz beim Blättern), und nur Wege, Stationen und Zahlen
     werden erneuert – sonst sähe man nach jedem Kampf und jeder Station die Karte kurz oben und dann unten. */
  stays(root) { const s = root.querySelector('.exp-scene'), r = AG.Expedition.run(); return !!(s && r && !r.daily && s._run === r); },

  /* Lange Namen etwas kleiner setzen, damit der Titel rechts denselben Rand hält wie die Leiste darunter */
  fitTitle(h) { let f = 24; h.style.fontSize = ''; while (h.scrollWidth > h.clientWidth && f > 15) h.style.fontSize = (f -= 0.5) + 'px'; },

  render(root) {
    AG.Expedition.calSoon();
    const E = AG.Expedition, r = E.run();
    if (!r) { setTimeout(() => AG.UI.go('map', true)); return; }
    const reach = E.reachable(), cur = r.at === null ? null : E.node(r.at);
    const sec = cur ? Math.min(E.SECTIONS, cur.sec + (cur.step === E.PER - 1 ? 2 : 1)) : 1;
    const hearts = Array.from({ length: r.maxHearts }, (_, i) => AG.icon('i-heart', i < r.hearts ? 'on' : 'off')).join('');
    if (r.daily) return this.renderDaily(root, r, reach, hearts);
    const bless = r.blessings.length + (r.pots || []).length + E.encGifts(r).length + (r.training ? 1 : 0);
    const stay = this.stays(root), pic = this.BG[r.region];
    if (!stay) {
      root.innerHTML = `
      <section class="full-scene exp-scene karte">
        <i class="kt-kopf" style="background-image:url(${pic})"></i>
        <header class="kt-head">
          <button class="kt-knopf" data-a="back" aria-label="Zurück zur Stufenkarte">${AG.icon('i-map')}</button>
          <div class="vh-title kt-titel"><span></span><h2>${AG.stage(r.stage).name}</h2></div>
          <button class="kt-knopf" data-a="gear" aria-label="Einstellungen">${AG.icon('i-gear')}</button>
        </header>
        <div class="kt-bar">
          <span class="kt-herzen"></span>
          <span class="kt-funken" aria-label="Sternfunken">${AG.icon('i-star')}<b></b></span>
          <span class="kt-rechts"><button data-a="army" aria-label="Trupp">${AG.icon('i-heroes')}<b></b></button><button data-a="bless" aria-label="Segen und Tränke">${AG.icon('i-event')}<b></b></button></span>
        </div>
        <div class="exp-scroll"><div class="exp-track"><div class="kt-bild"><img src="assets/backgrounds/karte_${r.region}.webp" alt="" decoding="sync"><div class="fa"><img src="${pic}" alt="" decoding="sync"></div></div><div class="exp-way"></div></div></div>
        <i class="kt-rand"></i>
      </section>`;
      const s = root.querySelector('.exp-scene'), on = (a, fn) => { s.querySelector(`[data-a=${a}]`).onclick = fn; };
      s._run = r;
      on('back', () => AG.UI.go('map', true)); on('gear', () => AG.UI.settings()); on('bless', () => this.showBlessings()); on('army', () => this.recruit());
      const h2 = s.querySelector('h2'), fit = () => h2.isConnected && this.fitTitle(h2);
      fit(); if (document.fonts) document.fonts.ready.then(fit);
      // Die Karte blendet erst ein, wenn beide Bilder geladen sind (sonst sofort da)
      const box = s.querySelector('.kt-bild'), ims = [...box.querySelectorAll('img')], da = () => ims.every(i => i.complete);
      if (da()) box.classList.add('now', 'on'); else ims.forEach(i => { i.onload = i.onerror = () => { if (da()) box.classList.add('on'); }; });
    }
    this.root = root;
    const put = (sel, v) => { const el = root.querySelector(sel); if (el.innerHTML !== v) el.innerHTML = v; };
    put('.kt-titel span', `Abschnitt ${sec} von ${E.SECTIONS}`); put('.kt-herzen', hearts); put('.kt-funken b', '' + r.coins); put('[data-a=army] b', '' + r.army.length); put('[data-a=bless] b', '' + bless);
    root.querySelector('[data-a=bless]').hidden = !bless; root.querySelector('.kt-herzen').classList.toggle('viele', r.maxHearts > 4);
    // Wartet noch eine Wahl (Fundstück, Segen), zieht die Gruppe erst danach weiter – sonst liefe sie hinter dem Fenster
    if (!(stay && !r.over && (E.giftWaits(r) || r.bless))) this.drawTrack(reach, stay);
    if (r.over) setTimeout(() => this.summary(), 60);
    else if (E.giftWaits(r)) setTimeout(() => this.chooseGift(), 350);
    else if (r.bless) setTimeout(() => this.chooseBlessing(), 350);
  },

  /* Tagesprüfung: eigene Ansicht – die Kämpfe als Leiter von oben nach unten, alles auf einen Blick */
  renderDaily(root, r, reach, hearts) {
    const E = AG.Expedition, C = AG.Challenge, M = C.MODES[r.daily], n = r.floors.length;
    const done = new Set(r.done), cur = reach[0];
    const rows = r.floors.map(([nd], i) => {
      const f = nd.fight, st = done.has(nd.id) ? 'done' : nd.id === cur ? 'cur' : 'wait';
      const grp = [];
      f.foes.forEach(([k, , , el]) => { const g = grp.find(x => x.k === k); g ? g.n++ : grp.push({ k, n: 1 }); });
      grp.sort((a, b) => (AG.COMBAT[b.k].boss ? 1 : 0) - (AG.COMBAT[a.k].boss ? 1 : 0) || b.n - a.n);
      const champ = f.foes.some(x => x[3]);
      return `<button class="dl-row ${st}${f.boss ? ' boss' : ''}" data-n="${nd.id}">
        <span class="dl-num">${st === 'done' ? '<i class="dl-ok"></i>' : f.boss ? AG.icon('i-boss') : i + 1}</span>
        <span class="dl-txt"><b>${f.name}</b><small>${st === 'cur' ? '<em>Jetzt dran</em> · ' : ''}${f.foes.length} Gegner${champ ? ' · Champion' : ''}</small></span>
        <span class="dl-foes">${grp.slice(0, 3).map(g => `<span class="dl-foe"><img class="${AG.unitCls(g.k).trim()}" src="${AG.unitSrc(g.k, 'big')}" alt="">${g.n > 1 ? `<em>×${g.n}</em>` : ''}</span>`).join('')}</span>
      </button>`;
    }).join('');
    root.innerHTML = `
      <section class="full-scene exp-scene daily d-${r.daily}">
        <div class="exp-bg"><img src="assets/backgrounds/${C.BG}" alt=""></div>
        <header class="view-head exp-head">
          <button class="back-btn" data-a="back" aria-label="Prüfung verlassen">${AG.icon('i-map')}<span>Karte</span></button>
          <div class="vh-title"><span class="kicker">Tagesprüfung · ${M.name}</span><h2>Kampf ${Math.min(n, r.done.length + 1)} von ${n}</h2></div>
        </header>
        <div class="exp-status">
          ${r.daily === 'h' ? `<span class="exp-hearts">${hearts}</span>
          <span class="exp-coins">${AG.icon('i-star')}<b>${r.coins}</b><small>Sternfunken</small></span>
          <button class="exp-army-btn" data-a="army">${AG.icon('i-heroes')}<b>${r.army.length}</b></button>`
          : `<span class="exp-fixed">${r.army.map(a => `<span class="pp-face" style="--c:${AG.HEROES[a.id].color}">${AG.face(a.id)}</span>`).join('')}</span><small class="exp-fixed-lab">${r.team} aufs Feld</small>`}
        </div>
        <div class="dl-list">${rows}</div>
      </section>`;
    this.root = root;
    root.querySelector('[data-a=back]').onclick = () => {
      if (r.over) return E.end();
      const s = AG.UI.sheet(`<div class="mx-pop-in np"><h3>Prüfung verlassen?</h3>
        <p class="np-text">Dieser Versuch endet. Du kannst die Prüfung jederzeit neu beginnen – so oft du willst.</p>
        <div class="mx-row"><button class="mx-btn wood" data-a="x">Bleiben</button><button class="mx-btn gold" data-a="go">Verlassen</button></div></div>`, { center: true, cls: 'mx-pop np-pop' });
      s.el.querySelector('[data-a=x]').onclick = s.close;
      s.el.querySelector('[data-a=go]').onclick = () => { s.close(); E.end(); };
    };
    const ab = root.querySelector('[data-a=army]'); if (ab) ab.onclick = () => this.recruit();
    root.querySelectorAll('.dl-row').forEach(b => b.onclick = () => {
      const id = +b.dataset.n, nd = E.node(id);
      if (done.has(id)) return AG.UI.toast(`${nd.fight.name} – geschafft`, '', 'i-swords');
      this.preview(nd, id === cur);
    });
    if (r.over) setTimeout(() => this.summary(), 60);
  },

  /* Punkte auf einer weichen Kurve von a nach b (a, b: { x, y, r } mit r = Abstand, den die Linie zur Mitte hält) */
  kurve(a, b) {
    const my = (a.y + b.y) / 2, P = [];
    for (let i = 0; i <= 90; i++) { const t = i / 90, u = 1 - t, x = u * u * (u + 3 * t) * a.x + t * t * (t + 3 * u) * b.x, y = u * u * u * a.y + 3 * u * t * my + t * t * t * b.y;
      if (Math.hypot(x - a.x, y - a.y) >= a.r && Math.hypot(x - b.x, y - b.y) >= b.r) P.push([x, y]); }
    return P;
  },
  /* Wer auf der Karte läuft: der erste Held auf dem Feld, sonst der erste der Gruppe, sonst der stärkste der Sammlung */
  walker(r) {
    const S = AG.Save.state.heroes, a = r.army.find(x => x.at) || r.army[0], id = a ? a.id : AG.Expedition.collection().sort((x, y) => S[y].level - S[x].level)[0], sid = AG.skin(id);
    return `assets/units/${AG.SPRITES.units[sid] ? sid : id}_idle.webp`;
  },

  /* Wer steht an dieser Station? Die Gegnerarten des Kampfs, die wichtigste zuerst */
  lead(n) { const boss = k => AG.COMBAT[k].boss ? 1 : 0; return [...new Set([...n.fight.foes].sort((a, b) => boss(b[0]) - boss(a[0]) || (b[3] ? 1 : 0) - (a[3] ? 1 : 0)).map(x => x[0]))]; },

  /* Maße der Karte: Abstand der Ebenen, Platz für das Schild zwischen zwei Abschnitten, Start über dem unteren Rand, Luft unten und oben */
  MASS: { G: 112, LUFT: 64, START: 60, UNTEN: 196, OBEN: 170 },
  /* Stationen einer Ebene stehen immer spiegelgleich */
  XS: { 1: [.5], 2: [.27, .73], 3: [.16, .5, .84], 4: [.13, .38, .62, .87] },

  drawTrack(reach, stay) {
    const E = AG.Expedition, r = E.run(), { G, LUFT, START, UNTEN, OBEN } = this.MASS, track = this.root.querySelector('.exp-track'), sc = this.root.querySelector('.exp-scroll'), way = track.querySelector('.exp-way');
    const floors = r.floors, sek = n => n.sec || 0, H = OBEN + UNTEN + (floors.length - 1) * G + Math.max(...floors.map(f => sek(f[0]))) * LUFT, W = sc.clientWidth || 360;
    track.style.height = H + 'px';
    const xs = new Map(floors.flatMap(f => [...f].sort((a, b) => a.x - b.x).map((n, i) => [n.id, (this.XS[f.length] || [])[i] || n.x])));
    const pos = n => ({ x: xs.get(n.id) * W, y: H - UNTEN - n.f * G - sek(n) * LUFT }), start = { x: W / 2, y: H - START };
    const done = new Set(r.done), lost = new Set(r.lost), open = new Set(reach), here = r.at === null ? null : E.node(r.at), ziel = here ? pos(here) : start, FUSS = 20;
    // Wohin geht es als Nächstes (rot), was ist danach noch erreichbar (Tusche), was nicht mehr (blass)?
    const next = here ? here.next : floors[0].map(n => n.id), can = new Set(next);
    for (const z = [...next]; z.length;) E.node(z.pop()).next.forEach(m => { if (!can.has(m)) { can.add(m); z.push(m); } });

    /* Wege: Sie halten Abstand zu den Stationen und zum Schild */
    const signs = floors.flatMap((fl, i) => i && sek(fl[0]) !== sek(floors[i - 1][0]) ? [{ s: sek(fl[0]) + 1, y: pos(fl[0]).y + 64 }] : []).filter(z => z.y < ziel.y);
    const R = n => open.has(n.id) ? 48 : done.has(n.id) ? 23 : n.t === 'boss' ? 48 : n.t === 'elite' ? 38 : n.who ? 35 : 32;
    const von = n => n === here ? { ...pos(n), r: 34 } : { ...pos(n), r: R(n) }, nach = n => { const p = pos(n); return open.has(n.id) ? { x: p.x, y: p.y + 20, r: 26 } : { ...p, r: R(n) }; };
    const S = { blass: '', tinte: '', rot: '', gold: '' };
    const weg = (k, a, b) => { let l = null; this.kurve(a, b).forEach(([x, y]) => { if (signs.some(z => Math.abs(x - W / 2) < 76 && Math.abs(y - z.y) < 20)) return; S[k] += (l && Math.hypot(x - l[0], y - l[1]) < 9 ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); l = [x, y]; }); };
    const walked = new Set(r.done.slice(1).map((id, i) => r.done[i] + '-' + id));
    (here ? [E.node(r.done[0])].filter(Boolean) : floors[0]).forEach(n => weg(here ? 'gold' : 'rot', { ...start, r: here ? 20 : 30 }, nach(n)));
    floors.flat().forEach(n => n.next.forEach(m => { const w = walked.has(n.id + '-' + m); if (w || n === here || !here || n.f > here.f) weg(w ? 'gold' : n === here && can.has(m) ? 'rot' : can.has(n.id) ? 'tinte' : 'blass', von(n), nach(E.node(m))); }));

    /* Stationen. Jeder offene Kampf zeigt möglichst einen anderen seiner Gegner */
    const lead = new Map(), da = new Set(); reach.map(id => E.node(id)).filter(n => n.fight).forEach(n => { const L = this.lead(n), k = L.find(x => !da.has(x)) || L[0]; da.add(k); lead.set(n.id, k); });
    const nodes = floors.flat().map(n => {
      const p = pos(n), K = E.KINDS[n.t], who = n.who && AG.ENCOUNTERS[n.who], st = lost.has(n.id) ? 'lost' : done.has(n.id) ? 'done' : open.has(n.id) ? 'open' : can.has(n.id) ? 'fern' : 'weg', k = lead.get(n.id);
      if (here && n.f <= here.f && !done.has(n.id) && !lost.has(n.id)) return '';   // woran man vorbei ist, verschwindet
      const h = st === 'done' || st === 'lost' ? '<i class="kt-ok"></i>'
        : st !== 'open' ? `<i class="kt-tin${who ? ' wer' : ''}">${who ? `<img src="${who.img.replace('encounters/', 'encounters/t_')}" alt="" draggable="false">` : AG.icon(K.icon)}</i>`
        : `<i class="kt-ring"></i>${k ? `<i class="kt-foe"><img class="${AG.unitCls(k).trim()}" src="${AG.unitSrc(k, 'big')}" alt="" draggable="false"></i>` : `<i class="kt-med">${who ? `<img src="${who.img}" alt="" draggable="false">` : AG.icon(K.icon)}</i>`}`;
      return `<button class="exp-node t-${n.t} ${st}${n === here ? ' here' : ''}" data-n="${n.id}" style="left:${p.x}px;top:${p.y}px" aria-label="${who ? who.name : K.name}">${h}</button>`;
    }).join('');

    // Weitergezogen? Dann läuft die Figur los, die Karte malt sich aus, und erst dann treten die nächsten Gegner auf
    const last = this._last, zug = stay && last && last.r === r && last.at !== r.at && here; this._last = { r, at: r.at };
    const alt = zug ? [...way.querySelectorAll('.exp-node.open')] : [];
    way.innerHTML = `<svg class="exp-paths" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${Object.keys(S).map(k => S[k] ? `<path class="${k} u" d="${S[k]}"/><path class="${k}" d="${S[k]}"/>` : '').join('')}</svg>${signs.map(z => `<div class="exp-sec" style="top:${z.y}px"><span>Abschnitt ${z.s}</span></div>`).join('')}${nodes}
      <div class="exp-fig" style="left:${ziel.x}px;top:${ziel.y + FUSS}px"><i></i><img src="${this.walker(r)}" alt=""></div>`;
    way.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      const id = +b.dataset.n, n = E.node(id);
      if (done.has(id)) return AG.UI.toast(`${n.who ? AG.ENCOUNTERS[n.who].name : E.KINDS[n.t].name} – erledigt`, '', 'i-event');
      this.preview(n, reach.includes(id));
    });
    const dauer = zug ? this.lauf(way, last.at === null ? start : pos(E.node(last.at)), ziel, alt) : 0;
    this.malen(track, H, W, Math.round(ziel.y - 150), dauer);

    // So weit blättern, dass die Figur unten steht und die nächste Wahl darüber
    const goal = () => Math.max(0, Math.min(H - sc.clientHeight, ziel.y + 74 - sc.clientHeight));
    if (stay) { const zieh = () => { if (sc.isConnected && Math.abs(sc.scrollTop - goal()) > 2) sc.scrollTo({ top: goal(), behavior: 'smooth' }); }; return dauer ? void setTimeout(zieh, dauer * 0.35) : zieh(); }   // sanft weiterziehen, sobald die Figur unterwegs ist
    const place = () => { if (sc.isConnected) sc.scrollTop = goal(); };
    place(); requestAnimationFrame(place);   // sofort an die richtige Stelle, nicht erst ein Bild später
  },

  /* Die Figur läuft von a nach z. Was nicht gewählt wurde, verblasst; die nächsten Stationen treten der Reihe nach auf. Gibt die Dauer zurück. */
  lauf(way, a, z, alt) {
    const fig = way.querySelector('.exp-fig'), P = this.kurve({ ...a, r: 0 }, { ...z, r: 0 }), n = Math.max(2, Math.round(Math.hypot(a.x - z.x, a.y - z.y) / 15)), T = 110 * n;
    if (!fig.animate) return 0;
    fig.animate(Array.from({ length: n + 1 }, (_, i) => { const [x, y] = P[Math.round((P.length - 1) * i / n)]; return { transform: `translate(${(x - z.x).toFixed(1)}px,${(y - z.y - (i % 2 && i < n ? 7 : 0)).toFixed(1)}px)` }; }), { duration: T, easing: 'linear' });
    way.querySelectorAll('.rot').forEach(b => b.animate([{ opacity: 0 }, {}], { duration: 300, delay: T * 0.6, fill: 'backwards' }));
    alt.forEach(b => { b.classList.add('geht'); way.insertBefore(b, fig); b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' }); setTimeout(() => b.remove(), 460); });
    [...way.querySelectorAll('.exp-node.open:not(.geht)')].sort((p, q) => p.offsetLeft - q.offsetLeft).forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: T * 0.7 + i * 130, easing: 'cubic-bezier(.2,.8,.3,1.1)', fill: 'backwards' }));
    return T;
  },

  /* Die farbige Karte reicht vom unteren Rand bis kurz über den Kopf der Figur (bis = Oberkante). Geht es weiter, wächst sie in drei Pinselstrichen. */
  malen(track, H, W, bis, dauer) {
    const box = track.querySelector('.kt-bild'), fa = box.querySelector('.fa'), h = H + 60, w = Math.max(W, Math.round(h * 0.5625)), war = track._bis;
    box.querySelectorAll('.strich').forEach(e => e.remove());
    const setz = (el, y, hoch) => { el.style.top = y + 'px'; el.style.height = hoch + 'px'; el.firstChild.style.cssText = `width:${w}px;height:${h}px;margin-left:${-w / 2}px;bottom:${y + hoch - H}px`; };
    box.firstChild.style.cssText = `width:${w}px;height:${h}px;margin-left:${-w / 2}px`;
    track._bis = bis;
    if (!dauer || war == null || war <= bis) return setz(fa, bis, H - bis);
    setz(fa, war, H - war);
    const L = [2, 1, 0].map((k, i) => { const e = fa.cloneNode(true), y = Math.round(bis + (war - bis) * k / 3); e.classList.add('strich'); setz(e, y, war - y + 152); box.appendChild(e);
      return e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 620, delay: dauer * 0.3 + i * 260, easing: 'ease-out', fill: 'both' }); });
    L[2].onfinish = () => { if (track._bis !== bis) return; setz(fa, bis, H - bis); requestAnimationFrame(() => box.querySelectorAll('.strich').forEach(e => e.remove())); };
  },

  /* Gold und Bernstein aus dem letzten Kampf: Die Leiste oben fehlt auf der Karte, deshalb zeigt sich der Beutel kurz anstelle des Titels (AG.UI.payout) */
  kasse(keys) {
    const s = document.querySelector('.exp-scene.karte'); if (!s || !keys.length) return null;
    s.querySelectorAll('.kt-kasse').forEach(e => e.remove());
    const k = document.createElement('div'); k.className = 'kt-kasse'; k.innerHTML = keys.map(x => `<span data-res="${x}">${AG.icon(x === 'gold' ? 'i-coin' : 'i-amber')}<b data-val="${x}"></b></span>`).join('');
    s.appendChild(k); setTimeout(() => k.classList.add('weg'), 2700); setTimeout(() => k.remove(), 3100);
    return k;
  },

  refresh() { if (AG.UI.viewName === 'expedition') AG.UI.rerender(); },

  /* ---------- Stationen ---------- */
  /* Vorschau einer Station: wer wartet, wie gefährlich, was es gibt – erst „Los“ betritt sie */
  INFO: {
    rest: () => `Ruht euch aus (+1 Herz) oder trainiert (${AG.Expedition.trainText()} für den Rest der Expedition).`,
    event: () => 'Eine unbekannte Begegnung. Oft winkt ein Fund, manchmal ein Handel – du entscheidest vor Ort.',
    shop: () => 'Ein wandernder Händler: Heiltee, Beutestücke und Segenstränke gegen Sternfunken.'
  },
  DANGER: [['Leicht', '#4f9e45', 'Dein Trupp ist diesem Kampf klar überlegen.'], ['Machbar', '#c8902a', 'Stark genug – jetzt kommt es auf die Aufstellung an.'],
    ['Gefährlich', '#d0702c', 'Stell dich gut auf oder verstärke deinen Trupp vorher.'], ['Sehr gefährlich', '#c0392b', 'Dein Trupp ist dafür zu schwach – verstärke ihn vorher.']],
  preview(n, open) {
    if (n.who) return this.encounter(n, open);
    AG.Expedition.calibrate(n);   // auch spätere Kämpfe erst eichen, dann zeigen – sonst stünden hier Gegner und Gefahr von vor der Eichung
    const E = AG.Expedition, K = E.KINDS[n.t], f = n.fight, dr = E.run().daily;
    const kicker = dr ? `Tagesprüfung · Kampf ${n.f + 1} von ${E.run().floors.length}` : `Abschnitt ${n.sec + 1} · ${K.name}`;
    let body;
    if (f) {
      // gleiche Gegner zusammenfassen, Champions extra
      const grp = [];
      f.foes.forEach(([k, , , el, , ro, , bg], i) => { const g = grp.find(x => x.k === k && x.el === !!el && x.ro === (ro || 0) && x.bg === (bg || 0)); g ? g.n++ : grp.push({ k, el: !!el, ro: ro || 0, bg: bg || 0, n: 1, i }); });
      const bigs = (f.big || []).filter(id => AG.BIG[id]);
      grp.sort((a, b) => (AG.COMBAT[b.k].boss ? 1 : 0) - (AG.COMBAT[a.k].boss ? 1 : 0) || b.el - a.el);
      const none = !E.run().army.length, w = f.reward;
      const d = none ? null : AG.Battle.danger(n), D = d && this.DANGER[d.level];
      const ec = k => AG.VARIANT[k] && AG.VARIANT[k].type === 'echo';
      body = `
        <div class="np-foes">${grp.map(g => `
          <button class="np-foe ${g.el ? 'elite' : ''} ${AG.COMBAT[g.k].boss ? 'boss' : ''}" data-fi="${g.i}" aria-label="Gegner ansehen">
            <span class="np-pic"><img class="${AG.unitCls(g.k).trim()}" src="${AG.unitSrc(g.k, 'big')}" alt="">${g.n > 1 ? `<em>×${g.n}</em>` : ''}${g.el ? '<i>Champion</i>' : ''}${ec(g.k) ? '<i class="np-echo">Echo</i>' : ''}${g.ro ? AG.roleIcon(g.ro, 'np-role') : g.bg && AG.BIG[g.bg] ? AG.bigIcon(g.bg, 'np-role') : ''}</span>
            <small>${ec(g.k) ? AG.ENEMIES[AG.VARIANT[g.k].base].name : AG.ENEMIES[g.k].name}</small></button>`).join('')}</div>
        ${f.plan ? `<button class="np-line np-pl" data-a="plan"><span class="np-lab">Plan</span><span class="np-plan">${[...new Set(AG.PLANS[f.plan].roles)].map(r => AG.roleIcon(r)).join('')}<b>${AG.PLANS[f.plan].name}</b><i class="np-more">›</i></span></button>` : ''}
        ${bigs.length ? `<button class="np-line np-pl" data-a="big"><span class="np-lab">${bigs.length > 1 ? 'Großangriffe' : 'Großangriff'}</span><span class="np-plan np-big">${bigs.map(id => AG.bigIcon(id)).join('')}<b>${bigs.length > 1 ? '×' + bigs.length : AG.BIG[bigs[0]].name}</b><i class="np-more">›</i></span></button>` : ''}
        <div class="np-line"><span class="np-lab">Gefahr</span>
          ${none ? '<span class="np-danger none"><b>–</b></span>' : `<span class="np-danger" style="--d:${D[1]}">${[0, 1, 2, 3].map(i => `<i class="${i <= d.level ? 'on' : ''}"></i>`).join('')}<b>${D[0]}</b></span>`}</div>
        <p class="np-note">${none ? 'Vor dem Kampf heuerst du deine ersten Helden an.' : dr === 'n' && (!open || d.level >= 2) ? 'Die Truppe steht fest – hier entscheidet die Aufstellung.' : !open ? 'Mit deinem jetzigen Trupp – bis dahin wirst du stärker.' : this.DANGER[d.level][2]}</p>
        ${dr ? `<div class="np-line"><span class="np-lab">Belohnung</span><span class="np-loot"><span><b>${n.f === E.run().floors.length - 1 ? 'Am Ziel' : dr === 'h' ? `${AG.icon('i-star')} ${w.coins}` : 'Am Ziel'}</b></span></span></div>` : `<div class="np-line"><span class="np-lab">Beute</span><span class="np-loot">
          ${w.gold ? `<span>${AG.icon('i-coin')}<b>${w.gold}</b></span>` : ''}
          ${E.winCoins(f, open) ? `<span>${AG.icon('i-star')}<b>${E.winCoins(f, open)}</b></span>` : ''}
          ${w.amber ? `<span>${AG.icon('i-amber')}<b>${w.amber}</b></span>` : ''}
          ${w.item ? `<span>${AG.icon('i-bag')}<b>${f.boss ? 'Episch+' : 'Selten+'}</b></span>` : w.chance ? `<span class="maybe">${AG.icon('i-bag')}<b>Chance</b></span>` : ''}</span></div>`}`;
    } else {
      body = `<div class="np-station">${AG.icon(K.icon)}</div><p class="np-text">${this.INFO[n.t]()}</p>`;
    }
    const s = AG.UI.sheet(`<div class="mx-pop-in np">
        <div class="np-kicker">${kicker}</div>
        <h3>${f ? f.name : K.name}</h3>
        ${body}
        ${open ? '' : '<p class="np-closed">Noch nicht erreichbar – folge dem Pfad.</p>'}
        <div class="mx-row ${open ? '' : 'one'}">
          <button class="mx-btn wood" data-a="x">Schließen</button>
          ${open ? `<button class="mx-btn gold" data-a="go">${f ? 'Los!' : 'Betreten'}</button>` : ''}
        </div></div>`, { center: true, cls: 'mx-pop np-pop' });
    s.el.querySelector('[data-a=x]').onclick = s.close;
    // Antippen erklärt: Gegner (Rolle, Fähigkeit, Werte) und Kampfplan
    s.el.querySelectorAll('[data-fi]').forEach(b => b.onclick = () => { const all = f.foes.map(x => AG.Battle.foeUnit(f, x)); AG.Battle.foeInfo(all[+b.dataset.fi], f, all); });
    const pb = s.el.querySelector('[data-a=plan]'); if (pb) pb.onclick = () => AG.Battle.planInfo(f.plan, false, true);
    const bb = s.el.querySelector('[data-a=big]'); if (bb) bb.onclick = () => AG.Battle.bigInfo(f, false, true);
    const go = s.el.querySelector('[data-a=go]');
    if (go) go.onclick = () => { s.close(); E.enter(n.id); };
  },

  station(n) {
    if (n.t === 'rest') return this.rest(n);
    if (n.t === 'event') return n.who ? this.encounter(n, true) : this.event(n);
    if (n.t === 'shop') return this.shop(n);
  },

  rest(n) {
    const E = AG.Expedition, r = E.run(), full = r.hearts >= r.maxHearts;
    const s = AG.UI.sheet(`
      <div class="st-icon">${AG.icon('i-rest')}</div>
      <h2 class="sheet-title">Lagerfeuer</h2>
      <p class="muted center">Das Feuer knistert. Deine Gruppe kann sich ausruhen oder trainieren.</p>
      <div class="st-choices">
        <button class="btn primary" data-c="heal" ${AG.UI.no(full ? 'Du hast schon alle Herzen.' : '')}>${AG.icon('i-heart')} Ausruhen <small>+1 Herz</small></button>
        <button class="btn ghost" data-c="train">${AG.icon('i-swords')} Trainieren <small>${E.trainText()}</small></button>
      </div>`, { center: true, cls: 'narrow station' });
    s.el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      if (b.dataset.c === 'heal') { r.hearts++; AG.UI.toast('+1 Herz', 'good', 'i-heart'); }
      else { r.training = (r.training || 0) + 1; AG.UI.toast(`Deine Helden fühlen sich stärker: ${E.trainText()}`, 'good', 'i-swords'); }
      E.complete(n.id); s.close(); this.refresh();
    });
  },

  /* ---------- Begegnung mit einer Figur (js/encounters.js) ----------
     Ein Fenster für alles: Auf der Karte angetippt zeigt es beide Angebote. Antippen wählt aus, erst der goldene Knopf nimmt. Braucht das Angebot
     noch ein Stück oder einen Helden, folgt eine zweite Seite. Alle Seiten liegen übereinander im selben Raster, das Fenster springt deshalb nie. */
  encounter(n, open) {
    const E = AG.Expedition, r = E.run(), F = AG.ENCOUNTERS[n.who], O = E.encOffers(n.who), src = i => (AG.icon(i).match(/src="([^"]+)"/) || [])[1];
    if (document.querySelector('.sheet.en')) return;
    const why = O.map(o => open && o.no ? o.no(r) : ''), text = o => typeof o.d === 'function' ? o.d(r) : o.d, stars = s => s ? `<span class="en-st">${`<img src="${src('i-star')}" alt="">`.repeat(s)}</span>` : '';
    const card = (o, i) => { const tag = open ? 'button' : 'div';
      return `<${tag} class="gf en-o ${why[i] ? 'off' : ''} ${open ? '' : 'still'}" data-o="${i}" ${open ? 'aria-pressed="false"' : ''}><span class="en-ic ${o.tone || ''}"><img src="${src(o.ic)}" alt="" draggable="false"></span>
        <span class="gf-tx"><b>${o.t}</b><small>${why[i] || text(o)}</small></span>${o.risk ? '<i class="en-risk">riskant</i>' : ''}</${tag}>`; };
    /* Kachel eines Fundstücks oder Helden */
    const tile = (t, l, j) => t.h
      ? `<button class="en-t hero" data-l="${l}" data-j="${j}" style="--c:${AG.HEROES[t.h].color}" aria-label="${AG.HEROES[t.h].name}">${AG.face(t.h)}<i class="pill stars"><img src="${src('i-star')}" alt=""></i></button>`
      : `<button class="en-t ${AG.findCls(t.f)}${AG.famsOf(t.f).length ? ' fam' : ''}" style="${AG.famVars(t.f)}" data-l="${l}" data-j="${j}" aria-label="${AG.FINDS[t.f].name.replace(/\u00ad/g, '')}"><img class="en-im" src="${src(AG.FINDS[t.f].icon)}" alt="" draggable="false">${t.gr != null ? `<i class="pill num"><u>+${t.gr}\u00a0%</u></i>` : ''}${t.s > 1 ? `<i class="pill stars">${`<img src="${src('i-star')}" alt="">`.repeat(t.s)}</i>` : ''}</button>`;
    const asks = O.map((o, i) => open && o.ask && !why[i] ? o.ask(r, n) : null);
    const size = k => k <= 8 ? 'a' : k <= 18 ? 'b' : 'c';
    const page = (A, i) => A ? `<div class="en-p en-ask" data-p="${i}">${A.map((q, l) => `<p class="en-q">${q.q}</p><div class="en-ts ${size(A.length > 1 ? Math.max(q.list.length, 9) : q.list.length)}">${q.list.map((t, j) => tile(t, l, j)).join('')}</div>`).join('')}<div class="en-say"></div></div>` : '';
    const s = AG.UI.sheet(`
      <div class="kicker center">Abschnitt ${n.sec + 1} · Begegnung</div>
      <h2 class="sheet-title">${F.name}</h2>
      <span class="en-pic"><img src="${F.img}" alt="" draggable="false"></span>
      <div class="en-ps">
        <div class="en-p on" data-p="m">
          <p class="en-flv">${F.say}</p>
          <div class="gf-list">${O.map(card).join('')}</div>
          <p class="gf-note">${!open ? '<span class="far">Noch nicht erreichbar – folge dem Pfad.</span>' : why.every(Boolean) ? 'Gerade passt keins der Angebote. Du kannst weiterziehen.' : 'Eins von beiden kannst du haben.'}</p>
        </div>${asks.map(page).join('')}
      </div>
      <div class="mx-row ${open ? '' : 'one'}"><button class="mx-btn wood" data-a="x">Schließen</button>${open ? `<button class="mx-btn gold" data-a="go">${why.every(Boolean) ? 'Weiterziehen' : 'Nehmen'}</button>` : ''}</div>`,
      { center: true, noClose: true, cls: 'narrow station en' });
    const q = x => s.el.querySelector(x), x = q('[data-a=x]'), go = q('[data-a=go]'), back = s.el.parentNode.querySelector('.sheet-backdrop');
    const L = { cur: null, on: 'm', pick: [], busy: 0 };
    back.onclick = x.onclick = () => s.close();
    if (!open) return;
    const none = why.every(Boolean), done = () => { s.close(); this.refresh(); };
    const show = p => { L.on = p; s.el.querySelectorAll('.en-p').forEach(e => { const on = e.dataset.p === String(p); e.classList.toggle('on', on); e.toggleAttribute('inert', !on); }); };
    const face = () => {   // Beschriftung der Knöpfe
      const o = O[L.cur], A = asks[L.cur];
      x.textContent = L.on === 'm' ? 'Schließen' : 'Zurück';
      go.textContent = none ? 'Weiterziehen' : L.on !== 'm' ? o.ok || 'Nehmen' : A ? 'Weiter' : 'Nehmen';
      AG.UI.lock(go, !none && (L.on === 'm' ? L.cur == null : A.some((_, l) => !L.pick[l])) ? (L.on === 'm' ? 'Tippe zuerst eines der Angebote an.' : 'Tippe zuerst an, was du auswählen willst.') : '');
    };
    const say = () => { const o = O[L.cur], box = q(`.en-p[data-p="${L.cur}"] .en-say`), any = L.pick.some(Boolean), t = any && o.say(r, L.pick);
      const w = t && t.l[t.l.length - 1].f, f0 = asks[L.cur][0].list[0].f, wd = !!f0, hier = w && L.pick.find(a => a && a.k != null && a.f === w.id && AG.Expedition.packHas(a.k, r)); box.classList.toggle('wd', wd);
      box.innerHTML = wd && w ? `<span class="en-n"><b>${t.n}</b>${t.l.map(l => stars(l.s)).join('<i>→</i>')}</span>${AG.Info.regel(AG.Regel.fund(hier ? Object.assign(AG.Expedition.findNach(hier.k, w.s, r), { gr: w.gr || 0 }) : Object.assign({}, w, { von: t.l.length > 1 && t.l[0].f.id === w.id ? t.l[0].s : 0 }), hier && { hs: AG.Expedition.findFor(hier.k, r) }))}` : t ? `<b>${t.n}</b>${t.l.map(l => `<span class="${l.up ? 'up' : ''}">${stars(l.s)}<em>${l.x}</em></span>`).join('')}` : '<small>Tippe an, was du auswählen willst.</small>'; AG.Info.passt(box, 14.5, 12); };
    // Das Feld unter der Auswahl ist so hoch, wie es der längste der Texte braucht. So bleibt es beim Antippen gleich groß
    asks.forEach((A, i) => { if (!A || !O[i].say(r, A.map(a => a.list[0])).l.some(l => l.f)) return; const box = q(`.en-p[data-p="${i}"] .en-say`); let h = 117; box.classList.add('wd'); box.style.height = 'auto';
      A.forEach(a => a.list.forEach(t => { box.innerHTML = `<span class="en-n"><b>${t.f}</b></span>${AG.Info.regel(AG.Regel.fund({ id: t.f, s: Math.min(AG.FIND.MAX, (t.s || 1) + 1), von: t.s || 1 }))}`; box.querySelector('.rt').style.setProperty('--t', '13px'); h = Math.max(h, box.offsetHeight); }));
      box.innerHTML = ''; box.style.height = `${Math.min(172, h)}px`; });
    show('m'); face();
    s.el.querySelectorAll('.en-o').forEach(b => b.onclick = () => {
      const i = +b.dataset.o;
      if (L.on !== 'm') return;
      if (why[i]) return AG.UI.toast(why[i], '', 'i-lock');
      if (L.cur !== i) L.pick = [];
      L.cur = i; s.el.querySelectorAll('.en-o').forEach(c => { c.classList.toggle('on', c === b); c.setAttribute('aria-pressed', c === b); }); face();
    });
    s.el.querySelectorAll('.en-t').forEach(b => b.onclick = () => {
      const l = +b.dataset.l, A = asks[L.cur], p = b.closest('.en-p'), t = A[l].list[+b.dataset.j];
      if (b.classList.contains('same')) return AG.UI.toast('Das gibst du gerade her', '', 'i-lock');
      L.pick[l] = t;
      // Tauschen: dasselbe Fundstück noch einmal zu nehmen, bringt nichts
      if (A.length > 1) { const same = L.pick[0] && L.pick[0].f; if (L.pick[1] && L.pick[1].f === same) L.pick[1] = null; p.querySelectorAll('[data-l="1"]').forEach(e => e.classList.toggle('same', A[1].list[+e.dataset.j].f === same)); }
      p.querySelectorAll('.en-t').forEach(e => { const on = L.pick[+e.dataset.l] === A[+e.dataset.l].list[+e.dataset.j]; e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); });
      say(); face();
    });
    x.onclick = () => { if (L.on === 'm') return s.close(); show('m'); face(); };
    go.onclick = () => {
      if (L.busy) return;
      if (none) { L.busy = 1; E.complete(n.id); return done(); }
      const A = asks[L.cur];
      if (L.on === 'm' && A) { L.pick = A.map((a, l) => a.list.length === 1 ? a.list[0] : L.pick[l]); show(L.cur); s.el.querySelectorAll(`.en-p[data-p="${L.cur}"] .en-t`).forEach(e => e.classList.toggle('on', L.pick[+e.dataset.l] === A[+e.dataset.l].list[+e.dataset.j])); say(); return face(); }
      L.busy = 1;
      const out = O[L.cur].run(r, L.pick, n);
      E.complete(n.id);
      if (!out.res) { if (out.toast) AG.UI.toast(out.toast, 'good', O[L.cur].ic); return done(); }
      // Der Ausgang war ungewiss: eine eigene Seite zeigt, wie es ausging
      const R = out.res, I = R.item && AG.ITEMS[R.item];
      q('.en-ps').insertAdjacentHTML('beforeend', `<div class="en-p en-res ${R.bad ? 'bad' : ''}" data-p="res">${I ? `<span class="slot en-big r-${I.rarity}">${AG.icon(I.icon, 'item')}</span>` : `<span class="en-t en-big ${AG.findCls(R.f)}${AG.famsOf(R.f).length ? ' fam' : ''} ${R.gone ? 'gone' : ''}" style="${AG.famVars(R.f)}"><img class="en-im" src="${src(AG.FINDS[R.f].icon)}" alt="">${R.gone ? '' : `<i class="pill stars">${`<img src="${src('i-star')}" alt="">`.repeat(R.s)}</i>`}</span>`}
        <b>${R.t}</b>${I ? `<small>${AG.RARITY[I.rarity].name} · liegt in deinem Beutel</small>` : ''}<p>${R.x}</p></div>`);
      show('res'); const row = q('.mx-row'); row.className = 'mx-row one'; row.innerHTML = '<button class="mx-btn gold">Weiter</button>'; row.firstChild.onclick = back.onclick = done;
    };
  },

  event(n) {
    const E = AG.Expedition, r = E.run();
    if (n.ev === undefined) { n.ev = Math.floor(Math.random() * E.EVENTS.length); AG.Save.write(); }
    const ev = E.EVENTS[n.ev];
    const s = AG.UI.sheet(`
      <div class="st-icon">${AG.icon('i-event')}</div>
      <h2 class="sheet-title">${ev.title}</h2>
      <p class="flavor center">${ev.text}</p>
      <div class="st-choices">${ev.a.map((c, i) => `
        <button class="btn ${i ? 'ghost' : 'primary'} ${c.risk ? 'risky' : ''}" data-c="${i}" ${AG.UI.no(c.need && r.coins < c.need ? `Dir fehlen noch <b>${c.need - r.coins}\u00a0Sternfunken</b>.` : '')}>${c.label}${c.risk ? '<small class="st-risk">⚠ riskant</small>' : ''}</button>`).join('')}</div>`,
      { center: true, cls: 'narrow station' });
    s.el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      const res = ev.a[+b.dataset.c].run(r), bad = Array.isArray(res), msg = bad ? res[0] : res;
      E.complete(n.id);
      s.el.querySelector('.st-choices').innerHTML = `<p class="st-result ${bad ? 'bad' : ''}">${msg}</p><button class="btn primary" data-a="ok">Weiter</button>`;
      s.el.querySelector('[data-a=ok]').onclick = () => { s.close(); this.refresh(); };
    });
  },

  shop(n) {
    const E = AG.Expedition, r = E.run();
    n.sold = n.sold || [];
    const draw = () => `
      <div class="st-icon">${AG.icon('i-shop')}</div>
      <h2 class="sheet-title">Wandernder Händler</h2>
      <p class="muted center">„Alles für ein paar Sternfunken, Freund!“</p>
      <div class="st-coins">${AG.icon('i-star')}<b>${r.coins}</b> Sternfunken</div>
      <div class="st-shop">${E.SHOP.map(o => {
        const sold = n.sold.includes(o.id), can = !sold && r.coins >= o.cost && (!o.ok || o.ok(r));
        return `<button class="st-offer ${sold ? 'sold' : ''}" data-o="${o.id}" ${can ? '' : sold ? 'disabled' : AG.UI.no(r.coins < o.cost ? `Dir fehlen noch <b>${o.cost - r.coins}\u00a0Sternfunken</b>.` : 'Das brauchst du gerade nicht.')}>
          <b>${o.label}</b><span>${o.desc}</span><em>${sold ? 'Verkauft' : `${AG.icon('i-star')}${o.cost}`}</em></button>`; }).join('')}</div>
      <button class="btn primary" data-a="go">Weiterziehen</button>`;
    const s = AG.UI.sheet(draw(), { center: true, cls: 'narrow station' });
    const bind = () => {
      s.el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
        const o = E.SHOP.find(x => x.id === b.dataset.o);
        r.coins -= o.cost; o.run(r); n.sold.push(o.id); AG.Save.write();
        AG.UI.toast(`${o.label} gekauft`, 'good', 'i-shop');
        if (o.id === 'bless') { E.complete(n.id); s.close(); this.refresh(); return; }
        s.el.innerHTML = draw(); bind();
      });
      s.el.querySelector('[data-a=go]').onclick = () => { E.complete(n.id); s.close(); this.refresh(); };
    };
    bind();
  },

  /* ---------- Anheuern: Der Laden selbst steht in js/screens/shop.js ---------- */
  /* ---------- Wahl nach dem Sieg ---------- */
  /* Eins von drei Fundstücken (nach jedem Sieg) oder eins von drei Glanzstücken (nach dem ersten gewonnenen Elitekampf).
     Antippen wählt aus, noch einmal Antippen wählt ab, „Nehmen“ entscheidet. Vorher darf man in den Rucksack schauen.
     Auf ein Fundstück kann man verzichten, dafür gibt es Sternfunken. */
  chooseGift() {
    const E = AG.Expedition, r = E.run(), w = E.choice(r);
    if (!w || document.querySelector('.sheet.gift, .sheet.recruit')) return;
    const big = w === r.gl, wald = E.waldOn(r), nm = id => AG.FINDS[id].name.replace(/\u00ad/g, ''), where = t => t.side != null ? 'in deiner Seitentasche' : 'in deinem Angebot';
    const to = E.giftSpot(r), old = to.sell && E.piece(to.sell, r), star = AG.icon('i-star');
    const s = AG.UI.sheet(`
      <div class="fw-t"><small>${big ? wald ? r.at == null ? 'Vor dem ersten Kampf' : 'Neu in deiner Expedition' : 'Elite besiegt' : 'Kampf gewonnen'}</small><b>Wähle ${big ? wald ? 'dein Leitstück' : 'ein Glanzstück' : 'ein Fundstück'}</b></div>
      <div class="fw-c">${w.opt.map(id => this.findCard(id)).join('')}</div>
      <div class="fw-d"></div>
      ${old ? `<p class="fw-n">Dafür geht ${nm(old.id)} aus dem Angebot: +${E.skipCoins(r)}${star}</p>` : ''}
      <div class="fw-b"><button class="mx-btn wood" data-a="bag">Rucksack</button><button class="mx-btn gold" data-a="take">Nehmen</button></div>
      ${big ? '' : `<button class="fw-q" data-a="skip">Keins nehmen: +${E.skipCoins(r)}${star}</button>`}`,
      { center: true, noClose: true, bare: true, wrap: 'fw-wrap', cls: 'gift fw' });
    const q = x => s.el.querySelector(x), take = q('[data-a=take]'), skip = q('[data-a=skip]'), box = q('.fw-d'), cards = [...s.el.querySelectorAll('[data-g]')];
    // ein sehr langer Name wird etwas kleiner geschrieben, damit er in der Karte bleibt
    cards.forEach(c => { const b = c.querySelector('b'), g = document.createRange(); g.selectNodeContents(b); for (let f = parseFloat(getComputedStyle(b).fontSize); f > 11.5 && g.getBoundingClientRect().width > b.clientWidth + 3;) b.style.fontSize = `${f -= 0.5}px`; });
    let sel = null; const sagt = AG.Igel && AG.Igel.wahl(w, big && wald);   // im Flüsterwald erklärt der Igel, was ein Leitstück ist
    const mark = id => {
      sel = id;
      cards.forEach(c => { const on = c.dataset.g === id; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
      s.el.classList.toggle('w', !!sel); AG.UI.lock(take, sel ? '' : 'Tippe zuerst auf eine der drei Karten.'); box.classList.toggle('leer', !sel); box.classList.toggle('sagt', !sel && !!sagt);
      box.innerHTML = sel ? this.findText(sel, w.opt.indexOf(sel)) : sagt ? AG.Igel.innen(sagt) : `<i></i><b>${big ? 'Es prägt die ganze Expedition' : 'Was nimmst du mit?'}</b><span>Tippe auf eine Karte</span><i></i>`;
      AG.Info.passt(box, 17, 13);
    };
    // Das Pergament ist bei allen drei Karten gleich hoch: so hoch, wie der längste Text es braucht. Dann springt beim Antippen nichts, und es bleibt kein halbes Blatt leer
    let hoch = 150;
    w.opt.forEach((id, i) => { box.innerHTML = this.findText(id, i); const t = box.querySelector('.fw-r'); t.style.bottom = 'auto'; t.querySelector('.rt').style.setProperty('--t', '17px'); hoch = Math.max(hoch, t.offsetHeight + 30); });
    box.style.setProperty('--fh', `${Math.min(212, hoch)}px`);
    mark(w.opt.includes(this._pick) ? this._pick : null); this._pick = null;
    cards.forEach(b => b.onclick = () => mark(sel === b.dataset.g ? null : b.dataset.g));
    take.onclick = () => {
      const at = sel && E.giftTake(sel);
      if (!at) return;
      if (sagt) AG.Igel.gewaehlt();
      s.close(); AG.UI.toast(`<b>${nm(sel)}</b> liegt ${where(at)}`, 'good', AG.pdef(sel).icon); this.refresh();
    };
    if (skip) skip.onclick = () => { const n = E.choiceSkip(); if (n) { s.close(); AG.UI.toast(`+${n} Sternfunke${n > 1 ? 'n' : ''}`, 'good', 'i-star'); this.refresh(); } };
    // Rucksack ansehen: Nach dem Schließen steht die Wahl wieder da (refresh), auch was schon angetippt war
    q('[data-a=bag]').onclick = () => { this._pick = sel; s.close(); setTimeout(() => this.recruit(null, 'p'), 60); };
  },
  /* Karte im Wahl-Fenster: Bild vor den Strahlen seiner Familie, Name, ein knapper Satz, unten die Form im Rucksack.
     Ein Stück aus zwei Familien trägt links die eine und rechts die andere Farbe.
     Liegt das gleiche schon im Rucksack, zeigt ein goldenes Schild, wie viele Sterne die beiden zusammen ergeben. */
  findCard(id) {
    const D = AG.FINDS[id], up = AG.Expedition.twinStars(id), f = AG.famsOf(id), art = 'silber', fr = (x, c) => `<i class="r${c}" style="background-image:url(assets/ui/fund_${x}.webp)"></i>`, mix = x => `color-mix(in srgb,${AG.FAMS[x].col} 48%,${AG.FAMS[x].bg})`, a = f[0], z = f[f.length - 1];
    return `<button class="fw-k${a ? '' : ' ' + art}${f.length > 1 ? ' zwei' : ''}" data-g="${id}" aria-pressed="false"${a ? ` style="--c1:${mix(a)};--c2:${mix(z)}"` : ''}>
      <span class="in"><span class="a"><img src="${AG.iconSrc(D.icon)}" alt="" draggable="false"></span></span><b>${AG.kartenName(id)}</b><p>${AG.kurzText(id)}</p>${fr(a || art, '')}${f.length > 1 ? fr(z, ' r2') : ''}${up ? `<span class="up2">${AG.icon('i-star').repeat(up)}</span>` : ''}
      ${a ? `<span class="f">${f.map(x => `<i style="background:${AG.FAMS[x].col}">${AG.famSvg(x)}</i>`).join('')}</span>` : ''}<span class="s">${AG.shapeGlyph(id, 0, 8)}</span></button>`;
  },
  /* Das Pergament unter den Karten: Name, Familie und was es macht, mit denselben Sätzen wie im Rucksack (js/regel.js). n = Karte, auf die der Zeiger deutet.
     Liegt das gleiche schon im Rucksack, stehen die Zahlen vorher und nachher da und wie man die beiden zusammenbringt. */
  findText(id, n) {
    const up = AG.Expedition.twinStars(id), R = AG.Regel.fund(up ? { id, s: up, von: 1 } : { id, s: 1 });
    return `<span class="bg"></span><svg class="zg p${n}" viewBox="0 0 22 12"><path d="M1 12L11 1.500 21 12" fill="#ecd9ae" stroke="#7a4d22" stroke-width="1.600" stroke-linejoin="round"/></svg>`
      + `<div class="fw-r"><div class="rg-k"><b>${AG.Info.name(id, 99)}</b>${AG.Info.sterne(up || 0)}<span>${R.art}</span></div>${AG.Info.regel(R)}${up ? '<p class="zw">Dafür ziehst du es im Rucksack auf das gleiche.</p>' : ''}</div>`;
  },

  /* ---------- Segen ---------- */
  chooseBlessing() {
    const E = AG.Expedition, r = E.run();
    if (!r || !r.bless) return;
    const s = AG.UI.sheet(`
      <div class="kicker center">${r.bf || 'Abschnitt geschafft'}</div>
      <h2 class="sheet-title">Wähle einen Segen</h2>
      <div class="bless-list">${r.bless.map(b => { const B = E.BLESSINGS[b]; return `
        <button class="bless" data-b="${b}"><span class="bless-ic">${AG.icon(B.icon)}</span>
          <span class="bless-tx"><b>${B.name}</b><small>${E.blessText(b)}</small></span></button>`; }).join('')}</div>`,
      { center: true, noClose: true, cls: 'narrow station' });
    s.el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
      E.takeBlessing(b.dataset.b); s.close();
      AG.UI.toast(`Segen: <b>${E.BLESSINGS[b.dataset.b].name}</b>`, 'good', 'i-star');
      this.refresh();
    });
  },

  showBlessings() {
    const E = AG.Expedition, r = E.run(), G = E.encGifts(r);
    AG.UI.sheet(`<h2 class="sheet-title">${G.length ? 'Segen und Gaben' : r.pots && r.pots.length ? 'Segen und Tränke' : 'Deine Segen'}</h2>
      <div class="bless-list">${(r.pots || []).map(id => { const P = AG.POTIONS[id]; return `
        <div class="bless"><span class="bless-ic pot-ic">${AG.potionIcon(id)}</span><span class="bless-tx"><b>${P.name}</b><small>${P.text}</small></span></div>`; }).join('')}${r.blessings.map(b => { const B = E.BLESSINGS[b]; return `
        <div class="bless"><span class="bless-ic">${AG.icon(B.icon)}</span><span class="bless-tx"><b>${B.name}</b><small>${E.blessText(b)}</small></span></div>`; }).join('')}${G.map(g => `
        <div class="bless"><span class="bless-ic en-g"><img src="${AG.ENCOUNTERS[g.who].img}" alt=""></span><span class="bless-tx"><b>${g.name}</b><small>${g.desc}</small></span></div>`).join('')}
      ${r.training ? `<div class="bless"><span class="bless-ic">${AG.icon('i-swords')}</span><span class="bless-tx"><b>Training${r.training > 1 ? ` ×${r.training}` : ''}</b><small>${E.trainText(r.training)}</small></span></div>` : ''}</div>`,
      { center: true, cls: 'narrow station' });
  },

  /* ---------- Ende ---------- */
  bgOf(r) { return r.daily ? `assets/backgrounds/${AG.Challenge.BG}` : this.BG[r.region] || 'assets/backgrounds/expedition_fluesterwald.webp'; },
  /* Die Gruppe dieses Laufs als Bilder, die Stärksten zuerst */
  figsOf(r) {
    const seen = new Set(), weit = id => (AG.COMBAT[id] || {}).range || 1, L = (r.army || []).slice().sort((a, b) => (b.st || 1) - (a.st || 1)).map(a => a.id).filter(id => !seen.has(id) && seen.add(id)).slice(0, r.daily ? r.team || 5 : 5);
    return [L[0], ...L.slice(1).sort((a, b) => weit(a) - weit(b))].filter(Boolean).map(id => r.daily ? id : AG.skin(id));
  },
  /* Expedition vorbei: Die Schatztruhe springt auf (js/jubel.js), danach stellt sich ein neuer Held vor */
  summary() {
    const E = AG.Expedition, r = E.run();
    if (!r || !r.over || AG.Jubel.da()) return;
    if (r.daily) return this.dailySummary(r);
    const win = r.over === 'win', st = AG.stage(r.stage), freed = win && st.kind === 'boss', bg = this.bgOf(r), beute = r.gold || r.amber || r.shards || r.items.length;
    const text = !win ? `Deine Gruppe ist erschöpft und kehrt heim.${beute ? ' Die Beute behältst du.' : ''}`
      : freed ? `Der Boss ist besiegt – ${st.region.name} ist befreit!`
      : r.opened ? `Stufe ${r.stage + 1} ist jetzt offen.` : r.best ? 'Neues Bestergebnis für diese Stufe!' : 'Gut gemacht!';
    const heim = () => this.heim(), schluss = () => r.finale ? this.finale(r, heim) : heim(), knopf = r.finale ? 'Weiter' : 'Heimkehren';
    AG.Jubel.truhe({ bg, ruhig: !win, kicker: `${st.region.name} · Stufe ${r.stage}`, titel: freed ? 'Gebiet befreit!' : win ? 'Stufe geschafft!' : 'Expedition beendet',
      sterne: win ? r.stars : 0, text, items: r.items, keys: beute ? null : this.figsOf(r), werte: [['ic_gold', r.gold], ['ic_amber', r.amber], ['ic_shard', r.shards]],
      knoepfe: [[r.newHero ? 'Weiter' : knopf, () => r.newHero ? AG.Jubel.held(r.newHero, bg, knopf, schluss) : schluss()]] });
  },
  /* Zurück zur Stufenkarte; der Lohn des letzten Kampfes fliegt in die Zähler */
  heim() { const item = AG.UI._lohn; delete AG.UI._lohn; AG.Expedition.end(); setTimeout(() => AG.UI.payout(item), 320); },

  /* ---------- Abspann: der Dämmerfürst ist besiegt ---------- */
  finale(r, done) {
    const S = AG.Save.state, seen = new Set();
    // die Helden dieses Laufs (die besten zuerst), sonst der Trupp
    let ids = (r.army || []).slice().sort((a, b) => (b.st || 1) - (a.st || 1)).map(a => a.id).filter(id => !seen.has(id) && seen.add(id));
    if (!ids.length) ids = AG.Expedition.trupp();
    ids = ids.slice(0, 6);
    // bis 4 in einer Reihe; bei 5–6 stehen zwei erhöht hinten in den Lücken
    const n = ids.length, back = n > 4 ? 2 : 0, front = n - back;
    const figs = ids.map((id, i) => {
      const aw = S.heroes[id] && S.heroes[id].rank >= 5 && AG.SPRITES.units[id + '5'], k = aw ? id + '5' : id;
      const row = i < back ? 0 : 1, j = row ? i - back : i;
      const x = row ? 50 + (j - (front - 1) / 2) * (front > 3 ? 19 : 21) : 50 + (j - 0.5) * (front > 3 ? 38 : 21);
      // wer rechts steht, schaut zur Mitte
      return `<span class="fin-hero r${row}${x > 50.5 ? ' flip' : ''}" style="--x:${x}%;--d:${(0.9 + i * 0.18).toFixed(2)}s;--h:${aw ? 1.12 : 1}">`
        + `<img src="assets/units/${k}_idle.webp" alt=""></span>`;
    }).join('');
    const el = document.createElement('div');
    el.className = 'finale';
    el.innerHTML = `<div class="fin-bg"></div><div class="fin-glow"></div>
      <div class="fin-text">
        <div class="fin-kicker">Stufe 100 · Zwielichtburg</div>
        <h2>Das Zwielicht weicht</h2>
        <p>Der Dämmerfürst ist besiegt. Zum ersten Mal seit langer Zeit geht über Aethelgard die Sonne auf – und deine Helden sehen sie gemeinsam.</p>
      </div>
      <div class="fin-heroes">${figs}</div>
      <div class="fin-foot"><small>Danke fürs Spielen!</small><button class="btn primary big" data-a="home">Heimkehren</button></div>`;
    document.querySelector('#app').appendChild(el);
    requestAnimationFrame(() => el.classList.add('open'));
    el.querySelector('[data-a=home]').onclick = () => { el.classList.remove('open'); setTimeout(() => el.remove(), 900); done && done(); };
  },

  /* Ende einer Tagesprüfung: bestanden (mit Belohnung beim ersten Mal) oder gescheitert */
  dailySummary(r) {
    const E = AG.Expedition, C = AG.Challenge, win = r.over === 'win', p = win && r.paid, mode = r.daily, heim = () => { delete AG.UI._lohn; E.end(); };
    AG.Jubel.truhe({ bg: this.bgOf(r), ruhig: !win, kicker: `Tagesprüfung · ${C.MODES[mode].name}`, titel: win ? 'Prüfung bestanden!' : 'Prüfung gescheitert',
      text: !win ? 'Keine Herzen mehr. Versuch es gleich noch einmal – die Aufgabe bleibt bis Mitternacht dieselbe.' : p ? 'Die Belohnung des Tages gehört dir.' : 'Gut gemacht! Die Belohnung hattest du heute schon.',
      items: p && p.item ? [p.item] : [], keys: p ? null : this.figsOf(r), werte: p ? [['ic_gold', p.gold], ['ic_amber', p.amber], ['ic_shard', p.shards]] : [],
      knoepfe: win ? [['Zur Karte', heim]] : [['Zur Karte', heim, 1], ['Nochmal', () => { C.leave(); C.start(mode); }]] });
  }
};
