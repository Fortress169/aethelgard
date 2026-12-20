/* Expedition: gemalte Pfadkarte von unten (Waldrand) nach oben (Boss) */
AG.Screens.expedition = {
  GAP: 92,
  BG: Object.fromEntries(AG.pathRegions().map(r => [r.id, `assets/backgrounds/expedition_${r.id}.webp`])),   // gemalte Expeditionskarten je Gebiet
  DIM: { mondruinen: 0.3, frostpass: 0.5, bernsteinfeste: 0.42, wolkengipfel: 0.42, tiefe: 0.4, nebelmoor: 0.15, zwielichtburg: 0.25 },   // helle Karten stärker abdunkeln, damit Wege und Punkte lesbar bleiben

  render(root) {
    AG.Expedition.adaptSoon();
    const E = AG.Expedition, r = E.run();
    if (!r) { setTimeout(() => AG.UI.go('map', true)); return; }
    const reg = AG.REGIONS.find(x => x.id === r.region);
    const reach = E.reachable(), cur = r.at === null ? null : E.node(r.at);
    const sec = cur ? Math.min(E.SECTIONS, cur.sec + (cur.step === E.PER - 1 ? 2 : 1)) : 1;
    const hearts = Array.from({ length: r.maxHearts }, (_, i) => AG.icon('i-heart', i < r.hearts ? 'on' : 'off')).join('');
    if (r.daily) return this.renderDaily(root, r, reach, hearts);
    root.innerHTML = `
      <section class="full-scene exp-scene">
        <div class="exp-bg">${this.BG[r.region] ? `<img src="${this.BG[r.region]}" alt="">` : '<img class="fallback" src="assets/backgrounds/arena_fluesterwald.webp" alt="">'}</div>
        <header class="view-head exp-head">
          <button class="back-btn" data-a="back" aria-label="Zurück">${AG.icon('i-map')}<span>Karte</span></button>
          <div class="vh-title"><span class="kicker">Stufe ${r.stage} · Abschnitt ${sec} von ${E.SECTIONS}</span><h2>${AG.stage(r.stage).name}</h2></div>
        </header>
        <div class="exp-status">
          <span class="exp-hearts">${hearts}</span>
          <span class="exp-coins">${AG.icon('i-star')}<b>${r.coins}</b><small>Sternfunken</small></span>
          <button class="exp-army-btn" data-a="army">${AG.icon('i-heroes')}<b>${r.army.length}</b></button>
          <button class="exp-bless-btn" data-a="bless" ${r.blessings.length + (r.pots || []).length ? '' : 'hidden'}>${AG.icon('i-event')}<b>${r.blessings.length + (r.pots || []).length}</b></button>
        </div>
        <div class="exp-scroll"><div class="exp-track"></div></div>
      </section>`;
    this.root = root;
    root.querySelector('[data-a=back]').onclick = () => AG.UI.go('map', true);
    root.querySelector('[data-a=bless]').onclick = () => this.showBlessings();
    root.querySelector('[data-a=army]').onclick = () => this.recruit();
    this.drawTrack(reach);
    if (r.over) setTimeout(() => this.summary(), 350);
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

  drawTrack(reach) {
    const E = AG.Expedition, r = E.run(), track = this.root.querySelector('.exp-track'), sc = this.root.querySelector('.exp-scroll');
    const floors = r.floors, G = this.GAP, padB = 70, padT = 110;
    const H = padT + padB + (floors.length - 1) * G;
    track.style.height = H + 'px';
    const bg = this.BG[r.region];
    if (bg) {
      track.style.backgroundImage = `url(${bg})`; track.style.backgroundSize = `auto ${H + 140}px`; track.classList.add('painted');
      track.style.setProperty('--dim', this.DIM[r.region] || 0.12);
    }
    const W = sc.clientWidth || 360;
    const pos = n => ({ x: n.x * W, y: H - padB - n.f * G });
    const done = new Set(r.done), lost = new Set(r.lost);
    // gegangener Weg: Kette der erledigten Stationen
    const walked = new Set();
    r.done.forEach((id, i) => { if (i) walked.add(r.done[i - 1] + '-' + id); });
    let paths = '';
    floors.forEach(fl => fl.forEach(n => n.next.forEach(m => {
      const a = pos(n), b = pos(E.node(m)), my = (a.y + b.y) / 2;
      const cls = walked.has(n.id + '-' + m) ? 'walked' : (n.id === r.at && reach.includes(m)) ? 'open' : '';
      paths += `<path class="${cls}" d="M${a.x},${a.y} C${a.x},${my} ${b.x},${my} ${b.x},${b.y}"/>`;
    })));
    if (r.at === null) reach.forEach(m => { const b = pos(E.node(m)); paths += `<path class="open" d="M${W / 2},${H - 8} C${W / 2},${H - 30} ${b.x},${b.y + 30} ${b.x},${b.y}"/>`; });
    const nodes = floors.flat().map(n => {
      const p = pos(n), K = E.KINDS[n.t];
      const st = lost.has(n.id) ? 'lost' : done.has(n.id) ? 'done' : reach.includes(n.id) ? 'open' : '';
      return `<button class="exp-node t-${n.t} ${st} ${n.id === r.at ? 'here' : ''}" data-n="${n.id}" style="left:${p.x}px;top:${p.y}px"
                aria-label="${K.name}">${AG.icon(K.icon)}${st === 'done' ? '<i class="ok"></i>' : ''}${st === 'open' ? this.roleChips(n) : ''}</button>`;
    }).join('');
    // Abschnitts-Marken
    const marks = r.daily ? '' : Array.from({ length: E.SECTIONS }, (_, s) => {
      const y = H - padB - (s * E.PER - 0.5) * G;
      return s ? `<div class="exp-sec" style="top:${y}px"><span>Abschnitt ${s + 1}</span></div>` : '';
    }).join('');
    track.innerHTML = `<svg class="exp-paths" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${paths}</svg>${marks}${nodes}`;
    track.querySelectorAll('[data-n]').forEach(b => b.onclick = () => {
      const id = +b.dataset.n, n = E.node(id);
      if (done.has(id)) return AG.UI.toast(`${E.KINDS[n.t].name} – erledigt`);
      this.preview(n, reach.includes(id));
    });
    // zur aktuellen Höhe scrollen
    const focus = reach.length ? E.node(reach[0]) : (r.at !== null ? E.node(r.at) : floors[0][0]);
    requestAnimationFrame(() => { sc.scrollTop = Math.max(0, pos(focus).y - sc.clientHeight * 0.62); });
  },

  refresh() { if (AG.UI.viewName === 'expedition') AG.UI.rerender(); },

  /* ---------- Stationen ---------- */
  /* Vorschau einer Station: wer wartet, wie gefährlich, was es gibt – erst „Los“ betritt sie */
  INFO: {
    rest: 'Ruht euch aus (+1 Herz) oder trainiert (+8 % Angriff für den Rest der Expedition).',
    event: 'Eine unbekannte Begegnung. Oft winkt ein Fund, manchmal ein Handel – du entscheidest vor Ort.',
    shop: 'Ein wandernder Händler: Heiltee, Fundstücke und Segenstränke gegen Sternfunken.'
  },
  DANGER: [['Leicht', '#4f9e45'], ['Machbar', '#c8902a'], ['Gefährlich', '#d0702c'], ['Sehr gefährlich', '#c0392b']],
  /* Rollen der offenen Kämpfe als kleine Plaketten unter dem Knoten */
  roleChips(n) {
    const ro = n.fight ? [...new Set(n.fight.foes.map(f => f[5]).filter(Boolean))] : [];
    const bg = n.fight ? (n.fight.big || []).filter(id => AG.BIG[id]) : [];
    return ro.length || bg.length ? `<span class="exp-roles">${ro.map(r => AG.roleIcon(r)).join('')}${bg.map(id => AG.bigIcon(id)).join('')}</span>` : '';
  },

  preview(n, open) {
    if (open) AG.Expedition.adapt(n);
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
      const d = none ? null : AG.Battle.predict(f), D = d && this.DANGER[d.level];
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
        <p class="np-note">${none ? 'Vor dem Kampf heuerst du deine ersten Helden an.' : !open ? 'Mit deinem jetzigen Trupp – bis dahin wirst du stärker.' : d.level >= 2 ? 'Stell dich gut auf oder verstärke deinen Trupp vorher.' : 'Eingeschätzt mit deinem jetzigen Trupp.'}</p>
        ${dr ? `<div class="np-line"><span class="np-lab">Belohnung</span><span class="np-loot"><span><b>${n.f === E.run().floors.length - 1 ? 'Am Ziel' : dr === 'h' ? `${AG.icon('i-star')} ${w.coins}` : 'Am Ziel'}</b></span></span></div>` : `<div class="np-line"><span class="np-lab">Beute</span><span class="np-loot">
          ${w.gold ? `<span>${AG.icon('i-coin')}<b>${w.gold}</b></span>` : ''}
          ${w.coins ? `<span>${AG.icon('i-star')}<b>${w.coins + (E.has('gluecksfund') ? 2 : 0)}</b></span>` : ''}
          ${w.amber ? `<span>${AG.icon('i-amber')}<b>${w.amber}</b></span>` : ''}
          ${w.item ? `<span>${AG.icon('i-bag')}<b>${f.boss ? 'Episch+' : 'Selten+'}</b></span>` : w.chance ? `<span class="maybe">${AG.icon('i-bag')}<b>Chance</b></span>` : ''}</span></div>`}`;
    } else {
      body = `<div class="np-station">${AG.icon(K.icon)}</div><p class="np-text">${this.INFO[n.t]}</p>`;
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
    s.el.querySelectorAll('[data-fi]').forEach(b => b.onclick = () => AG.Battle.foeInfo(AG.Battle.foeUnit(f, f.foes[+b.dataset.fi]), f));
    const pb = s.el.querySelector('[data-a=plan]'); if (pb) pb.onclick = () => AG.Battle.planInfo(f.plan, false, true);
    const bb = s.el.querySelector('[data-a=big]'); if (bb) bb.onclick = () => AG.Battle.bigInfo(f, false, true);
    const go = s.el.querySelector('[data-a=go]');
    if (go) go.onclick = () => { s.close(); E.enter(n.id); };
  },

  station(n) {
    if (n.t === 'rest') return this.rest(n);
    if (n.t === 'event') return this.event(n);
    if (n.t === 'shop') return this.shop(n);
  },

  rest(n) {
    const E = AG.Expedition, r = E.run(), full = r.hearts >= r.maxHearts;
    const s = AG.UI.sheet(`
      <div class="st-icon">${AG.icon('i-rest')}</div>
      <h2 class="sheet-title">Lagerfeuer</h2>
      <p class="muted center">Das Feuer knistert. Deine Gruppe kann sich ausruhen oder trainieren.</p>
      <div class="st-choices">
        <button class="btn primary" data-c="heal" ${full ? 'disabled' : ''}>${AG.icon('i-heart')} Ausruhen <small>+1 Herz</small></button>
        <button class="btn ghost" data-c="train">${AG.icon('i-swords')} Trainieren <small>+8 % Angriff</small></button>
      </div>`, { center: true, cls: 'narrow station' });
    s.el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      if (b.dataset.c === 'heal') { r.hearts++; AG.UI.toast('+1 Herz', 'good'); }
      else { r.training = (r.training || 0) + 1; AG.UI.toast('Deine Helden fühlen sich stärker: +8 % Angriff', 'good'); }
      E.complete(n.id); s.close(); this.refresh();
    });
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
        <button class="btn ${i ? 'ghost' : 'primary'} ${c.risk ? 'risky' : ''}" data-c="${i}" ${c.need && r.coins < c.need ? 'disabled' : ''}>${c.label}${c.risk ? '<small class="st-risk">⚠ riskant</small>' : ''}</button>`).join('')}</div>`,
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
        return `<button class="st-offer ${sold ? 'sold' : ''}" data-o="${o.id}" ${can ? '' : 'disabled'}>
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

  /* ---------- Anheuern: Laden mit 3 Helden aus dem Trupp ---------- */
  /* Würde dieser Kauf eine Synergie einschalten oder eine Stufe höher bringen? */
  activates(id, t) {
    const r = AG.Expedition.run(), have = [...new Set(r.army.map(a => a.id))];
    if (have.includes(id)) return false;
    const n = have.filter(k => AG.HEROES[k].traits.includes(t)).length + 1;
    return AG.Sim.TRAIT_TIERS[t].includes(n);
  },

  recruit(onClose) {
    const E = AG.Expedition, r = E.run();
    if (!r || document.querySelector('.sheet.recruit')) return;
    let sel = null;
    const ORDER = Object.keys(AG.HEROES);
    const stars = n => `<span class="rc-stars">${'★'.repeat(n)}</span>`;
    // Rollen der kommenden Kämpfe (aktueller Kampf und erreichbare Stationen)
    const next = [...E.reachable(), ...(r.at !== null && !r.done.includes(r.at) ? [r.at] : [])].map(id => E.node(id));
    const soon = new Set(next.flatMap(n => n && n.fight ? n.fight.foes.map(f => f[5]).filter(Boolean) : []));
    const soonB = new Set(next.flatMap(n => n && n.fight ? (n.fight.big || []).filter(id => AG.BIG[id] && !AG.BIG[id].boss) : []));
    const answers = id => { const A = AG.HERO_ANSWER[AG.HEROES[id].role];
      return A ? [...A.roles.filter(x => soon.has(x)).map(x => AG.roleIcon(x)), ...(A.bigs || []).filter(x => soonB.has(x)).map(x => AG.bigIcon(x))] : []; };
    const card = (id, i) => {
      if (!id) return `<div class="rc-card empty"><span>Gekauft</span></div>`;
      const H = AG.HEROES[id], p = E.price(id), n = E.copies(id, 1), can = E.canBuy(i), up = n >= 2;
      return `<button class="rc-card c${H.cost} ${can ? '' : 'off'} ${up ? 'up' : ''}" data-i="${i}" style="--c:${H.color}">
        <span class="rc-art">${AG.portrait(id, 'rc-pic')}
          ${n ? `<span class="rc-pips">${[0, 1].map(k => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span>` : ''}
          ${up ? '<span class="rc-up">★★ Aufstieg</span>' : ''}
          ${answers(id).length ? `<span class="rc-ans">${answers(id).slice(0, 2).join('')}</span>` : ''}</span>
        <b>${H.name}</b>
        <span class="rc-traits">${H.traits.map(t => `<i class="${this.activates(id, t) ? 'go' : ''}" style="--t:${AG.TRAITS[t].color}">${this.activates(id, t) ? '▲ ' : ''}${AG.TRAITS[t].name}</i>`).join('')}</span>
        <em>${p ? `${AG.icon('i-star')}${p}` : 'Gratis'}</em></button>`;
    };
    const draw = () => {
      const max = E.armyMax(), team = E.teamSize();
      const a = r.army.find(x => x.u === sel);
      return `
      <div class="rc-head1"><h2 class="sheet-title">Anheuern</h2><span class="rc-coins">${AG.icon('i-star')}<b>${r.coins}</b></span></div>
      <p class="rc-hint">${r.frozen ? '<span class="rc-ice">Eingefroren – diese Helden bleiben, freie Plätze füllen sich neu.</span>' : r.free ? 'Wähle einen Helden <b>gratis</b>.' : '3 gleiche → <b>★★</b> · <b class="rc-go">▲</b> schaltet eine Synergie ein'}${!r.frozen && !r.free && r.shop.some(id => id && answers(id).length) ? '<br><span class="rc-ah">Rollen-Symbol: kontert Gegner der nächsten Kämpfe</span>' : ''}</p>
      <div class="rc-shop ${r.frozen ? 'frozen' : ''}">${r.shop.map(card).join('')}</div>
      <div class="rc-int">${AG.icon('i-star')}<span>Zinsen nach dem Kampf: <b>+${E.interest(r.coins)}</b></span><small>je ${E.INT_STEP} gespart, max. +${E.INT_MAX}</small></div>
      <div class="rc-head"><b>Deine Gruppe</b><span>${r.army.length}/${max} · ${team} aufs Feld</span></div>
      <div class="rc-army">${r.army.slice().sort((x, y) => ORDER.indexOf(x.id) - ORDER.indexOf(y.id) || y.st - x.st).map(x => `
        <button class="rc-unit ${x.u === sel ? 'sel' : ''}" data-u="${x.u}" style="--c:${AG.HEROES[x.id].color}">
          <span class="rc-face">${AG.face(x.id)}</span>${x.st > 1 ? stars(x.st) : ''}</button>`).join('')}
        ${Array.from({ length: Math.max(0, max - r.army.length) }, () => '<span class="rc-unit free"></span>').join('')}</div>
      <div class="rc-sell">${a ? `<span><b>${AG.HEROES[a.id].name}</b> ${a.st > 1 ? stars(a.st) : ''}</span>
        <button class="btn ghost" data-a="sell" ${r.army.length > 1 ? '' : 'disabled'}>Verkaufen <small>+${E.sellValue(a)} ${AG.icon('i-star')}</small></button>`
        : '<span class="muted">Tippe einen Helden an, um ihn zu verkaufen.</span>'}</div>
      <div class="rc-btns">
        <button class="btn ghost rc-roll" data-a="roll" ${r.coins >= 1 ? '' : 'disabled'}>Neu <small>${AG.icon('i-star')}1</small></button>
        <button class="btn ghost rc-lock ${r.frozen ? 'on' : ''}" data-a="lock" aria-label="${r.frozen ? 'Auftauen' : 'Einfrieren'}" aria-pressed="${!!r.frozen}">${AG.icon('i-lock')}</button>
        <button class="btn primary big" data-a="done" ${r.army.length ? '' : 'aria-disabled="true"'}>Aufstellen ›</button>
      </div>`;
    };
    const s = AG.UI.sheet(draw(), { center: true, cls: 'narrow station recruit' });
    let closed = false;
    const close = () => {
      if (closed) return;
      if (!r.army.length) return AG.UI.toast('Heuere zuerst mindestens einen Helden an.');
      closed = true;
      delete r.recruit; AG.Save.write(); s.close();
      if (onClose) onClose(); else this.refresh();
    };
    const bind = () => {
      s.el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => {
        const i = +b.dataset.i, id = r.shop[i];
        if (!E.canBuy(i)) {
          return AG.UI.toast(r.coins < E.price(id) ? 'Nicht genug Sternfunken.' : 'Deine Gruppe ist voll – entlasse zuerst einen Helden.');
        }
        const up = E.buy(i);
        if (up) AG.UI.toast(`<b>${AG.HEROES[up.id].name} ${'★'.repeat(up.st)}</b> – drei wurden zu einem!`, 'good');
        redraw();
      });
      s.el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { sel = sel === +b.dataset.u ? null : +b.dataset.u; redraw(); });
      s.el.querySelector('[data-a=roll]').onclick = () => { if (E.reroll()) redraw(); };
      s.el.querySelector('[data-a=lock]').onclick = () => { AG.UI.toast(E.toggleFreeze() ? 'Laden eingefroren' : 'Laden aufgetaut'); redraw(); };
      const sl = s.el.querySelector('[data-a=sell]');
      if (sl) sl.onclick = () => { const v = E.sell(sel); if (v) AG.UI.toast(`+${v} Sternfunken`); sel = null; redraw(); };
      s.el.querySelector('[data-a=done]').onclick = close;
    };
    const redraw = () => {
      s.el.innerHTML = draw(); bind();
      // Sternfunken oben im Kampf gleich mitzählen
      const bc = AG.Battle && AG.Battle.active() && AG.Battle.q('coins'); if (bc) bc.textContent = r.coins;
    };
    bind();
    // Schließen über den Hintergrund zählt wie „Weiter“
    const bd = s.el.parentNode && s.el.parentNode.querySelector('.sheet-backdrop');
    if (bd) bd.onclick = close;
  },

  /* ---------- Segen ---------- */
  chooseBlessing() {
    const E = AG.Expedition, r = E.run();
    if (!r || !r.bless) return;
    const s = AG.UI.sheet(`
      <div class="kicker center">Abschnitt geschafft</div>
      <h2 class="sheet-title">Wähle einen Segen</h2>
      <div class="bless-list">${r.bless.map(b => { const B = E.BLESSINGS[b]; return `
        <button class="bless" data-b="${b}"><span class="bless-ic">${AG.icon(B.icon)}</span>
          <span class="bless-tx"><b>${B.name}</b><small>${B.desc}</small></span></button>`; }).join('')}</div>`,
      { center: true, noClose: true, cls: 'narrow station' });
    s.el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
      E.takeBlessing(b.dataset.b); s.close();
      AG.UI.toast(`Segen: <b>${E.BLESSINGS[b.dataset.b].name}</b>`, 'good');
      this.refresh();
    });
  },

  showBlessings() {
    const E = AG.Expedition, r = E.run();
    AG.UI.sheet(`<h2 class="sheet-title">${r.pots && r.pots.length ? 'Segen und Tränke' : 'Deine Segen'}</h2>
      <div class="bless-list">${(r.pots || []).map(id => { const P = AG.POTIONS[id]; return `
        <div class="bless"><span class="bless-ic pot-ic">${AG.potionIcon(id)}</span><span class="bless-tx"><b>${P.name}</b><small>${P.text}</small></span></div>`; }).join('')}${r.blessings.map(b => { const B = E.BLESSINGS[b]; return `
        <div class="bless"><span class="bless-ic">${AG.icon(B.icon)}</span><span class="bless-tx"><b>${B.name}</b><small>${B.desc}</small></span></div>`; }).join('')}
      ${r.training ? `<div class="bless"><span class="bless-ic">${AG.icon('i-swords')}</span><span class="bless-tx"><b>Training ×${r.training}</b><small>+${r.training * 8} % Angriff</small></span></div>` : ''}</div>`,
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
