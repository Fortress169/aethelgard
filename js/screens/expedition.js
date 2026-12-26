/* Expedition: gemalte Pfadkarte von unten (Waldrand) nach oben (Boss) */
AG.Screens.expedition = {
  GAP: 100,
  BG: Object.fromEntries(AG.pathRegions().map(r => [r.id, `assets/backgrounds/expedition_${r.id}.webp`])),   // gemalte Expeditionskarten je Gebiet
  DIM: { mondruinen: 0.3, frostpass: 0.5, bernsteinfeste: 0.42, wolkengipfel: 0.42, tiefe: 0.4, nebelmoor: 0.15, zwielichtburg: 0.25 },   // helle Karten stärker abdunkeln, damit Wege und Punkte lesbar bleiben

  /* Steht die Karte dieser Expedition schon da? Dann bleibt sie stehen (Bild, Platz beim Blättern), und nur Wege, Stationen und Zahlen
     werden erneuert – sonst sähe man nach jedem Kampf und jeder Station die Karte kurz oben und dann unten. */
  stays(root) { const s = root.querySelector('.exp-scene'), r = AG.Expedition.run(); return !!(s && r && !r.daily && s._run === r); },

  /* Lange Namen etwas kleiner setzen, damit der Titel rechts denselben Rand hält wie die Leiste darunter */
  fitTitle(h) { let f = 24; h.style.fontSize = ''; while (h.scrollWidth > h.clientWidth && f > 15) h.style.fontSize = (f -= 0.5) + 'px'; },

  render(root) {
    AG.Expedition.calSoon();
    const E = AG.Expedition, r = E.run();
    if (!r) { setTimeout(() => AG.UI.go('map', true)); return; }
    const reg = AG.REGIONS.find(x => x.id === r.region);
    const reach = E.reachable(), cur = r.at === null ? null : E.node(r.at);
    const sec = cur ? Math.min(E.SECTIONS, cur.sec + (cur.step === E.PER - 1 ? 2 : 1)) : 1;
    const hearts = Array.from({ length: r.maxHearts }, (_, i) => AG.icon('i-heart', i < r.hearts ? 'on' : 'off')).join('');
    if (r.daily) return this.renderDaily(root, r, reach, hearts);
    const kicker = `Stufe ${r.stage} · Abschnitt ${sec} von ${E.SECTIONS}`, bless = r.blessings.length + (r.pots || []).length + E.encGifts(r).length + (r.training ? 1 : 0);
    const stay = this.stays(root), pic = this.BG[r.region];
    if (!stay) {
      root.innerHTML = `
      <section class="full-scene exp-scene${pic ? ' pic' : ''}">
        <div class="exp-bg">${pic ? `<img src="${pic}" alt="" decoding="sync">` : '<img class="fallback" src="assets/backgrounds/arena_fluesterwald.webp" alt="">'}</div>
        <header class="view-head exp-head">
          <button class="back-btn" data-a="back" aria-label="Zurück">${AG.icon('i-map')}<span>Karte</span></button>
          <div class="vh-title"><span class="kicker"></span><h2>${AG.stage(r.stage).name}</h2></div>
        </header>
        <div class="exp-status">
          <span class="exp-hearts"></span>
          <span class="exp-coins">${AG.icon('i-star')}<b></b><small>Sternfunken</small></span>
          <button class="exp-army-btn" data-a="army">${AG.icon('i-heroes')}<b></b></button>
          <button class="exp-bless-btn" data-a="bless">${AG.icon('i-event')}<b></b></button>
        </div>
        <div class="exp-scroll"><div class="exp-track">${pic ? `<div class="exp-pic"><img src="${pic}" alt="" decoding="sync"></div>` : ''}<div class="exp-way"></div></div></div>
      </section>`;
      root.querySelector('.exp-scene')._run = r;
      root.querySelector('[data-a=back]').onclick = () => AG.UI.go('map', true);
      root.querySelector('[data-a=bless]').onclick = () => this.showBlessings();
      root.querySelector('[data-a=army]').onclick = () => this.recruit();
      const h2 = root.querySelector('.exp-head h2'), fit = () => h2.isConnected && this.fitTitle(h2);
      fit(); if (document.fonts) document.fonts.ready.then(fit);
      // Das Kartenbild blendet erst ein, wenn es geladen ist (sonst sofort da)
      const box = root.querySelector('.exp-pic'), im = box && box.firstChild;
      if (im) { if (im.complete) box.classList.add('now', 'on'); else im.onload = im.onerror = () => box.classList.add('on'); }
    }
    this.root = root;
    const put = (sel, v) => { const el = root.querySelector(sel); if (el.innerHTML !== v) el.innerHTML = v; };
    put('.exp-head .kicker', kicker); put('.exp-hearts', hearts); put('.exp-coins b', '' + r.coins); put('.exp-army-btn b', '' + r.army.length); put('.exp-bless-btn b', '' + bless);
    root.querySelector('.exp-bless-btn').hidden = !bless;
    const bar = root.querySelector('.exp-status'); bar.classList.remove('eng'); const z = [...bar.children].filter(e => e.offsetWidth).pop(); bar.classList.toggle('eng', z.offsetLeft + z.offsetWidth > bar.offsetWidth - 22);   // viele Herzen und Segen: Das Wort „Sternfunken“ macht Platz
    this.drawTrack(reach, stay);
    if (r.over) setTimeout(() => this.summary(), 350);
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
      if (done.has(id)) return AG.UI.toast(`${nd.fight.name} – geschafft`);
      this.preview(nd, id === cur);
    });
    if (r.over) setTimeout(() => this.summary(), 350);
  },

  /* Trittsteine von a nach b (a, b: { x, y, r } mit r = Abstand, den die Steine zur Mitte halten): Punkte alle etwa 15 px auf einer weichen Kurve.
     frei: Rechtecke [x0, y0, x1, y1], die kein Stein berühren darf (Schild, Marken) */
  stones(a, b, frei = []) {
    const my = (a.y + b.y) / 2, B = t => { const u = 1 - t; return [u * u * u * a.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t * t * t * b.x, u * u * u * a.y + 3 * u * u * t * my + 3 * u * t * t * my + t * t * t * b.y]; };
    const P = []; let l = 0;
    for (let i = 0, v; i <= 120; i++) { const w = B(i / 120); if (v) l += Math.hypot(w[0] - v[0], w[1] - v[1]); v = w;
      if (Math.hypot(w[0] - a.x, w[1] - a.y) >= a.r && Math.hypot(w[0] - b.x, w[1] - b.y) >= b.r) P.push([l, w[0], w[1]]); }
    if (!P.length) return [];
    const s = P[0][0], L = P[P.length - 1][0] - s, k = Math.round(L / 15), out = [];
    for (let i = 0; i <= k; i++) { const z = P.find(q => q[0] >= s + (k ? L * i / k : L / 2) - 1e-6) || P[P.length - 1]; out.push([z[1], z[2]]); }
    return out.filter(([x, y]) => !frei.some(f => x > f[0] - 9 && x < f[2] + 9 && y > f[1] - 9 && y < f[3] + 9));
  },
  /* Wer auf der Karte läuft: der erste Held auf dem Feld, sonst der erste der Gruppe, sonst der stärkste der Sammlung */
  walker(r) {
    const S = AG.Save.state.heroes, a = r.army.find(x => x.at) || r.army[0], id = a ? a.id : AG.Expedition.collection().sort((x, y) => S[y].level - S[x].level)[0], sid = AG.skin(id);
    return `assets/units/${AG.SPRITES.units[sid] ? sid : id}_idle.webp`;
  },

  drawTrack(reach, stay) {
    const E = AG.Expedition, r = E.run(), track = this.root.querySelector('.exp-track'), sc = this.root.querySelector('.exp-scroll');
    // Zwischen zwei Abschnitten ist Platz für das Schild (LUFT). Unten beginnt der Weg am Dorf (START über dem Rand).
    const floors = r.floors, G = this.GAP, LUFT = 54, START = 42, padB = 176, padT = 110, sek = n => n.sec || 0;
    const H = padT + padB + (floors.length - 1) * G + Math.max(...floors.map(f => sek(f[0]))) * LUFT;
    track.style.height = H + 'px';
    const im = track.querySelector('.exp-pic img');
    if (im) {   // Das Bild steht unten bündig, mittig und etwas höher als der Weg (alle Expeditionskarten: 1125 × 2000)
      const h = H + 140, w = Math.round(h * 0.5625);
      im.style.cssText = `width:${w}px;height:${h}px;margin-left:${-w / 2}px`;
      track.style.setProperty('--dim', this.DIM[r.region] || 0.12);
    }
    const W = sc.clientWidth || 360, SIZE = { elite: 39, boss: 44 };
    const pos = n => ({ x: n.x * W, y: H - padB - n.f * G - sek(n) * LUFT }), start = { x: W / 2, y: H - START };
    const done = new Set(r.done), lost = new Set(r.lost), open = new Set(reach), here = r.at === null ? null : E.node(r.at);
    // Wohin geht es als Nächstes (golden), was ist danach noch erreichbar, was nicht mehr?
    const next = here ? here.next : floors[0].map(n => n.id), can = new Set(next);
    for (const z = [...next]; z.length;) E.node(z.pop()).next.forEach(m => { if (!can.has(m)) { can.add(m); z.push(m); } });
    // Schilder zwischen den Abschnitten, Marken über den offenen Kämpfen
    const signs = r.daily ? [] : floors.flatMap((fl, i) => { if (!i || sek(fl[0]) === sek(floors[i - 1][0])) return []; const a = pos(floors[i - 1][0]).y, b = pos(fl[0]).y; return [{ s: sek(fl[0]) + 1, y: (a + b) / 2 - 8 }]; });   // etwas näher am nächsten Abschnitt: darunter stehen die Marken des Elitekampfs
    const R = n => (SIZE[n.t] || 33) * (open.has(n.id) ? 1.13 : 1), at = n => ({ ...pos(n), r: R(n) + (n === here ? 14 : 9) });
    const frei = signs.map(z => [W / 2 - 84, z.y - 18, W / 2 + 84, z.y + 18]), chips = new Map();
    // Marken: am Kartenrand rücken sie nach innen, stehen zwei offene Kämpfe dicht beisammen, rücken sie zusammen
    const mk = reach.map(id => { const n = E.node(id), h = this.roleChips(n); return h && { id, h, p: pos(n), y: pos(n).y - R(n), k: (h.match(/class="afx/g) || []).length }; }).filter(Boolean);
    const lay = z => { z.w = (z.k * (z.eng ? 17 : 24) + (z.eng ? 5 : -2)) * 0.565; z.x = Math.max(z.w + 5, Math.min(W - z.w - 5, z.p.x)); };
    mk.forEach(lay); mk.sort((a, b) => a.p.x - b.p.x).forEach((z, i) => { const v = mk[i - 1]; if (v && z.x - z.w < v.x + v.w + 6) [v, z].forEach(o => { o.eng = 1; lay(o); }); });
    mk.forEach(z => { frei.push([z.x - z.w, z.y - 18, z.x + z.w, z.y + 8]); chips.set(z.id, z.h.replace('class="exp-roles"', `class="exp-roles${z.eng ? ' eng' : ''}"${z.x === z.p.x ? '' : ` style="transform:translateX(${((z.x - z.p.x) / 1.13).toFixed(1)}px)"`}`)); });
    // Trittsteine: golden, wo du gegangen bist und wohin du jetzt kannst · hell, was noch möglich ist · blass, was vorbei ist
    const S = { gold: [], hell: [], blass: [] }, walked = new Set(r.done.slice(1).map((id, i) => r.done[i] + '-' + id));
    const from = { ...start, r: here ? 34 : 50 };
    (here ? [E.node(r.done[0])].filter(Boolean) : floors[0]).forEach(n => S.gold.push(...this.stones(from, at(n), frei)));
    floors.flat().forEach(n => n.next.forEach(m => S[walked.has(n.id + '-' + m) || (n === here && can.has(m)) ? 'gold' : can.has(n.id) || n === here ? 'hell' : 'blass'].push(...this.stones(at(n), at(E.node(m)), frei))));
    // Alle Steine einer Farbe sind ein einziger Strich aus runden Punkten: Grund, Stein, Glanz
    const dots = (L, c) => { const d = (x, y) => L.map(q => `M${(q[0] + x).toFixed(1)} ${(q[1] + y).toFixed(1)}h.01`).join(''); return L.length ? `<g class="st ${c}"><path d="${d(0, 0)}"/><path d="${d(0, 0)}"/><path d="${d(-1.2, -1.5)}"/></g>` : ''; };
    const svg = (cls, h) => `<svg class="exp-paths ${cls}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${h}</svg>`;
    const nodes = floors.flat().map(n => {
      const p = pos(n), K = E.KINDS[n.t], who = n.who && AG.ENCOUNTERS[n.who];
      const st = lost.has(n.id) ? 'lost' : done.has(n.id) ? 'done' : open.has(n.id) ? 'open' : can.has(n.id) ? 'fern' : 'weg';
      return `<button class="exp-node t-${n.t} ${who ? 'who' : ''} ${st} ${n === here ? 'here' : ''}" data-n="${n.id}" style="left:${p.x}px;top:${p.y}px"
                aria-label="${who ? who.name : K.name}"><i class="rg"></i><i class="fl"></i>${who ? `<img class="en-face" src="${who.img}" alt="" draggable="false">` : AG.icon(K.icon)}${n !== here && (st === 'done' || st === 'lost') ? `<i class="ok${st === 'lost' ? ' no' : ''}"></i>` : ''}${chips.get(n.id) || ''}</button>`;
    }).join('');
    const marks = signs.map(z => `<div class="exp-sec" style="top:${z.y}px"><span>Abschnitt ${z.s}</span></div>`).join('');
    const ziel = here ? pos(here) : start, foot = here ? 22 : 12;   // Die Figur steht im Medaillon, nicht auf seiner Mitte
    track.querySelector('.exp-way').innerHTML = `${svg('', dots(S.blass, 'blass') + dots(S.hell, 'hell'))}${marks}
      <i class="exp-start${here ? '' : ' here'}" style="left:${start.x}px;top:${start.y}px">${AG.icon('i-village')}</i>${nodes}${svg('oben', dots(S.gold, 'gold'))}
      <div class="exp-fig" style="left:${ziel.x}px;top:${ziel.y + foot}px"><i></i><img src="${this.walker(r)}" alt=""></div>`;
    track.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      const id = +b.dataset.n, n = E.node(id);
      if (done.has(id)) return AG.UI.toast(`${n.who ? AG.ENCOUNTERS[n.who].name : E.KINDS[n.t].name} – erledigt`);
      this.preview(n, reach.includes(id));
    });
    // Weitergezogen? Dann läuft die Figur den Weg von der letzten Station hierher.
    const last = this._last; this._last = { r, at: r.at };
    if (stay && last && last.r === r && last.at !== r.at && here) {
      const a = last.at === null ? start : pos(E.node(last.at)), L = this.stones({ ...a, r: 0 }, { ...ziel, r: 0 }), fig = track.querySelector('.exp-fig'), f0 = last.at === null ? 12 : 22;
      const K = L.map(([x, y], i) => ({ transform: `translate(${(x - ziel.x).toFixed(1)}px,${(y + (f0 + (foot - f0) * i / (L.length - 1)) - ziel.y - foot - (i % 2 ? 7 : 0)).toFixed(1)}px)` }));
      if (K.length > 1 && fig.animate) fig.animate(K, { duration: 110 * K.length, easing: 'linear' });
    }
    // zur aktuellen Höhe scrollen
    const focus = reach.length ? E.node(reach[0]) : here || floors[0][0];
    const goal = () => { const h = sc.clientHeight, y = pos(focus).y;   // auch auf kleinen Bildschirmen stehen die offenen Stationen samt Marken und die Figur im Bild
      return Math.max(0, Math.min(H - h, y - 80, Math.max(y - h * 0.58, ziel.y + foot + 24 - h))); };
    if (stay) { if (Math.abs(sc.scrollTop - goal()) > 2) sc.scrollTo({ top: goal(), behavior: 'smooth' }); return; }   // sanft weiterziehen
    const place = () => { if (sc.isConnected) sc.scrollTop = goal(); };
    place(); requestAnimationFrame(place);   // sofort an die richtige Stelle, nicht erst ein Bild später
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
  /* Rollen der offenen Kämpfe als kleine Plaketten unter dem Knoten */
  roleChips(n) {
    const ro = n.fight ? [...new Set(n.fight.foes.map(f => f[5]).filter(Boolean))] : [];
    const bg = n.fight ? (n.fight.big || []).filter(id => AG.BIG[id]) : [];
    return ro.length || bg.length ? `<span class="exp-roles">${ro.map(r => AG.roleIcon(r)).join('')}${bg.map(id => AG.bigIcon(id)).join('')}</span>` : '';
  },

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
      if (b.dataset.c === 'heal') { r.hearts++; AG.UI.toast('+1 Herz', 'good'); }
      else { r.training = (r.training || 0) + 1; AG.UI.toast(`Deine Helden fühlen sich stärker: ${E.trainText()}`, 'good'); }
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
      : `<button class="en-t ${AG.findCls(t.f)}${AG.famsOf(t.f).length ? ' fam' : ''}" style="${AG.famVars(t.f)}" data-l="${l}" data-j="${j}" aria-label="${AG.FINDS[t.f].name.replace(/\u00ad/g, '')}"><img class="en-im" src="${src(AG.FINDS[t.f].icon)}" alt="" draggable="false">${t.e ? `<i class="sp-secs"><b>${t.e}</b>s</i>` : ''}${t.gr != null ? `<i class="pill num"><u>+${t.gr}\u00a0%</u></i>` : ''}${t.s > 1 ? `<i class="pill stars">${`<img src="${src('i-star')}" alt="">`.repeat(t.s)}</i>` : ''}</button>`;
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
      const w = t && t.l[t.l.length - 1].f, f0 = asks[L.cur][0].list[0].f, wd = !!f0; box.classList.toggle('wd', wd);
      box.innerHTML = wd && w ? `<span class="en-n"><b>${t.n}</b>${t.l.map(l => stars(l.s)).join('<i>→</i>')}</span>${AG.Info.story(w)}` : t ? `<b>${t.n}</b>${t.l.map(l => `<span class="${l.up ? 'up' : ''}">${stars(l.s)}<em>${l.x}</em></span>`).join('')}` : '<small>Tippe an, was du auswählen willst.</small>'; };
    show('m'); face();
    s.el.querySelectorAll('.en-o').forEach(b => b.onclick = () => {
      const i = +b.dataset.o;
      if (why[i]) return AG.UI.toast(why[i]);
      if (L.cur !== i) L.pick = [];
      L.cur = i; s.el.querySelectorAll('.en-o').forEach(c => { c.classList.toggle('on', c === b); c.setAttribute('aria-pressed', c === b); }); face();
    });
    s.el.querySelectorAll('.en-t').forEach(b => b.onclick = () => {
      const l = +b.dataset.l, A = asks[L.cur], p = b.closest('.en-p'), t = A[l].list[+b.dataset.j];
      if (b.classList.contains('same')) return AG.UI.toast('Das gibst du gerade her');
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
      if (!out.res) { if (out.toast) AG.UI.toast(out.toast, 'good'); return done(); }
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
        AG.UI.toast(`${o.label} gekauft`, 'good');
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
    let sel = null;
    const mark = id => {
      sel = id;
      cards.forEach(c => { const on = c.dataset.g === id; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); });
      s.el.classList.toggle('w', !!sel); AG.UI.lock(take, sel ? '' : 'Tippe zuerst auf eine der drei Karten.'); box.classList.toggle('leer', !sel);
      box.innerHTML = sel ? this.findText(sel, w.opt.indexOf(sel)) : `<i></i><b>${big ? 'Es prägt die ganze Expedition' : 'Was nimmst du mit?'}</b><span>Tippe auf eine Karte</span><i></i>`;
    };
    mark(w.opt.includes(this._pick) ? this._pick : null); this._pick = null;
    cards.forEach(b => b.onclick = () => mark(sel === b.dataset.g ? null : b.dataset.g));
    take.onclick = () => {
      const at = sel && E.giftTake(sel);
      if (!at) return;
      s.close(); AG.UI.toast(`<b>${nm(sel)}</b> liegt ${where(at)}`, 'good'); this.refresh();
    };
    if (skip) skip.onclick = () => { const n = E.choiceSkip(); if (n) { s.close(); AG.UI.toast(`+${n} Sternfunke${n > 1 ? 'n' : ''}`, 'good'); this.refresh(); } };
    // Rucksack ansehen: Nach dem Schließen steht die Wahl wieder da (refresh), auch was schon angetippt war
    q('[data-a=bag]').onclick = () => { this._pick = sel; s.close(); setTimeout(() => this.recruit(null, 'p'), 60); };
  },
  /* Karte im Wahl-Fenster: Bild vor den Strahlen seiner Familie, Name, ein knapper Satz, unten die Form im Rucksack.
     Ein Stück aus zwei Familien trägt links die eine und rechts die andere Farbe.
     Liegt das gleiche schon im Rucksack, zeigt ein goldenes Schild, wie viele Sterne die beiden zusammen ergeben. */
  findCard(id) {
    const D = AG.FINDS[id], up = AG.Expedition.twinStars(id), f = AG.famsOf(id), art = D.wald ? 'silber' : 'kristall', fr = (x, c) => `<i class="r${c}" style="background-image:url(assets/ui/fund_${x}.webp)"></i>`, mix = x => `color-mix(in srgb,${AG.FAMS[x].col} 48%,${AG.FAMS[x].bg})`, a = f[0], z = f[f.length - 1];
    return `<button class="fw-k${a ? '' : ' ' + art}${f.length > 1 ? ' zwei' : ''}" data-g="${id}" aria-pressed="false"${a ? ` style="--c1:${mix(a)};--c2:${mix(z)}"` : ''}>
      <span class="in"><span class="a"><img src="${AG.iconSrc(D.icon)}" alt="" draggable="false"></span></span><b>${AG.kartenName(id)}</b><p>${AG.kurzText(id)}</p>${fr(a || art, '')}${f.length > 1 ? fr(z, ' r2') : ''}${up ? `<span class="up2">${AG.icon('i-star').repeat(up)}</span>` : ''}
      ${a ? `<span class="f">${f.map(x => `<i style="background:${AG.FAMS[x].col}">${AG.famSvg(x)}</i>`).join('')}</span>` : ''}${D.wald ? `<span class="s">${AG.shapeGlyph(id, 0, 8)}</span>` : ''}</button>`;
  },
  /* Das Pergament unter den Karten: seine Bildergeschichte mit dem Helden der Gruppe, dem es am meisten bringt. n = Karte, auf die der Zeiger deutet.
     Liegt das gleiche schon im Rucksack, stehen die Zahlen vorher und nachher da und wie man die beiden zusammenbringt. */
  findText(id, n) {
    const up = AG.Expedition.twinStars(id);
    return `<span class="bg"></span><svg class="zg p${n}" viewBox="0 0 22 12"><path d="M1 12L11 1.500 21 12" fill="#ecd9ae" stroke="#7a4d22" stroke-width="1.600" stroke-linejoin="round"/></svg>`
      + AG.Info.storyBig(up ? { id, s: up, von: 1 } : { id, s: 1 }, null, up ? `<b>${AG.icon('i-star').repeat(up)} Im Rucksack auf das gleiche ziehen</b>` : '');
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
      AG.UI.toast(`Segen: <b>${E.BLESSINGS[b.dataset.b].name}</b>`, 'good');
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
  summary() {
    const E = AG.Expedition, r = E.run();
    if (!r || !r.over) return;
    if (r.daily) return this.dailySummary(r);
    const win = r.over === 'win', st = AG.stage(r.stage), freed = win && st.kind === 'boss';
    const stars = win ? `<div class="sum-stars">${[0, 1, 2].map(k => `<i class="${k < r.stars ? 'on' : ''}">★</i>`).join('')}</div>` : '';
    const line = !win ? 'Deine Gruppe ist erschöpft und kehrt heim. Die Beute behältst du.'
      : freed ? `Der Boss ist besiegt – ${st.region.name} ist befreit!`
      : r.opened ? `Stufe ${r.stage + 1} ist jetzt offen.` : r.best ? 'Neues Bestergebnis für diese Stufe!' : 'Gut gemacht!';
    const s = AG.UI.sheet(`
      <div class="kicker center">${st.region.name} · Stufe ${r.stage}</div>
      <h2 class="sheet-title">${freed ? 'Gebiet befreit!' : win ? 'Stufe geschafft!' : 'Expedition beendet'}</h2>
      ${stars}
      <p class="muted center">${line}</p>
      <div class="bt-loot center-row">
        <span>${AG.icon('i-coin')}<b>+${r.gold}</b></span>${r.amber ? `<span>${AG.icon('i-amber')}<b>+${r.amber}</b></span>` : ''}${r.shards ? `<span>${AG.icon('i-shard')}<b>+${r.shards}</b></span>` : ''}
      </div>
      ${r.newHero ? `<div class="sum-hero" style="--c:${AG.HEROES[r.newHero].color}"><span class="medal-sm"><span class="rune">${AG.face(r.newHero)}</span></span>
        <span><small>Neuer Held in deiner Sammlung</small><b>${AG.HEROES[r.newHero].name}</b></span></div>` : ''}
      ${r.items.length ? `<div class="sum-items">${r.items.map(id => { const I = AG.ITEMS[id]; return `<span class="slot mini r-${I.rarity}">${AG.icon(I.icon, 'item')}</span>`; }).join('')}</div>` : ''}
      <button class="btn primary big" data-a="home">${r.finale ? 'Weiter' : 'Heimkehren'}</button>`, { center: true, noClose: true, cls: 'narrow station' });
    s.el.querySelector('[data-a=home]').onclick = () => { s.close(); r.finale ? this.finale(r, () => E.end()) : E.end(); };
  },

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
    const E = AG.Expedition, C = AG.Challenge, win = r.over === 'win', p = r.paid, mode = r.daily;
    const s = AG.UI.sheet(`
      <div class="kicker center">Tagesprüfung · ${C.MODES[mode].name}</div>
      <h2 class="sheet-title">${win ? 'Prüfung bestanden!' : 'Prüfung gescheitert'}</h2>
      <p class="muted center">${!win ? 'Keine Herzen mehr. Versuch es gleich noch einmal – die Aufgabe bleibt bis Mitternacht dieselbe.'
        : p ? 'Die Belohnung des Tages gehört dir.' : 'Gut gemacht! Die Belohnung hattest du heute schon.'}</p>
      ${win && p ? `<div class="bt-loot center-row">${p.gold ? `<span>${AG.icon('i-coin')}<b>+${p.gold}</b></span>` : ''}${p.amber ? `<span>${AG.icon('i-amber')}<b>+${p.amber}</b></span>` : ''}
        <span class="dc-shard">${C.shardIcon()}<b>+${p.shards}</b></span></div>
        ${p.item ? `<div class="dc-sum-item"><span class="slot mini r-${AG.ITEMS[p.item].rarity}">${AG.icon(AG.ITEMS[p.item].icon, 'item')}</span><span><b>${AG.ITEMS[p.item].name}</b><small><em style="${AG.ITEMS[p.item].rarity === 'common' ? '' : `color:${AG.RARITY[AG.ITEMS[p.item].rarity].color}`}">${AG.RARITY[AG.ITEMS[p.item].rarity].name}</em> · ${AG.kindLine(AG.ITEMS[p.item])}</small></span></div>` : ''}` : ''}
      <div class="st-choices">${win ? '' : `<button class="btn primary" data-a="again">Neu versuchen</button>`}
        <button class="btn ${win ? 'primary big' : 'ghost'}" data-a="home">Zur Karte</button></div>`, { center: true, noClose: true, cls: 'narrow station' });
    s.el.querySelector('[data-a=home]').onclick = () => { s.close(); E.end(); };
    const ag = s.el.querySelector('[data-a=again]');
    if (ag) ag.onclick = () => { s.close(); C.leave(); C.start(mode); };
  }
};
