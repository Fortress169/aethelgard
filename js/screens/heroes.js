/* Helden: 2×2 Karten + Synergien, alles auf einer Seite */
AG.Screens.heroes = {
  render(root) {
    const S = AG.Save.state;
    const ids = Object.keys(AG.HEROES);
    root.innerHTML = `
      <section class="page mx-page">
        <div class="mx-sheet mx-heroes-ov">
          <div class="mx-head"><h1>Helden</h1><span class="mx-cnt">${ids.filter(i => S.heroes[i] && S.heroes[i].unlocked).length} / ${ids.length}</span></div>
          <div class="hx-grid">${ids.map(id => this.card(id)).join('')}</div>
        </div>
      </section>`;
    root.querySelectorAll('[data-h]').forEach(el => el.onclick = () => AG.UI.view('hero', el.dataset.h));
  },

  card(id) {
    const h = AG.HEROES[id], st = AG.Save.state.heroes[id], hint = AG.hints.hero(id);
    return `
      <button class="hx ${st.unlocked ? '' : 'locked'}" data-h="${id}" style="--c:${h.color}">
        <span class="hx-pic">${AG.portrait(id, 'hx-img')}</span>
        <span class="hx-tx">
          <b>${h.name}</b><small>${h.title}</small>
          ${st.unlocked ? `<span class="hx-row"><em class="hx-lv ${AG.UI.canPay(AG.trainCost(id)) ? 'up' : ''}">Stufe ${st.level}${AG.UI.canPay(AG.trainCost(id)) ? '<i>▲</i>' : ''}</em><em class="hx-pw">${AG.icon('i-power')}${Math.round(AG.heroPower(id))}</em></span>` : `<em class="hx-lock">${AG.icon('i-lock')}${AG.icon('i-amber')}${h.unlock || 5}</em>`}
        </span>
        ${hint ? '<span class="hx-hint">!</span>' : ''}
      </button>`;
  }
};

/* Einzelner Held: Figur auf dem Sockel, Ausrüstung drumherum – alles auf einem Pergamentblatt */
AG.Screens.hero = {
  SLOTS: { weapon: 'Waffe', helm: 'Helm', armor: 'Rüstung', boots: 'Schuhe', trinket: 'Talisman' },

  /* Was die Ausrüstung insgesamt dazugibt */
  gearBonus(id) {
    const S = AG.Save.state, g = S.heroes[id].gear, out = { hp: 0, atk: 0, def: 0, spd: 0 };
    for (const sl in g) { const b = S.bag.find(x => x.uid === g[sl]); if (b) for (const k in AG.ITEMS[b.id].stats) out[k] += AG.ITEMS[b.id].stats[k]; }
    return out;
  },

  figure(id, extra = '') {
    const h = AG.HEROES[id];
    // Figur und Sockel als Einheit, mittig auf der Bühne (auf Höhe der mittleren Fächer)
    const m = AG.SPRITES.units[id], ip = m && m.poses.idle;
    return `<div class="mx-figbox"><div class="mx-fgrp">${m ? `<img class="mx-fig" src="assets/units/${id}_idle.webp" alt="" style="--ar:${(ip.w / ip.h).toFixed(3)}">`
      : `<span class="mx-rune" style="--c:${h.color}">${AG.portrait(id)}</span>`}<div class="mx-ped"></div>${extra}</div></div>`;
  },

  render(root, id) {
    const S = AG.Save.state, h = AG.HEROES[id], st = S.heroes[id], s0 = AG.heroStats(id), bon = this.gearBonus(id);
    const sk = AG.SKILLS[AG.COMBAT[id].skill];
    const lvCost = AG.trainCost(id), unCost = { amber: h.unlock || 5 };
    const ids = Object.keys(AG.HEROES), i = ids.indexOf(id), L = AG.Screens.loot;
    const slot = sl => {
      const b = S.bag.find(x => x.uid === st.gear[sl]), I = b && AG.ITEMS[b.id];
      const hint = !I && st.unlocked && S.bag.some(x => AG.ITEMS[x.id].type === sl && !L.owner(x.uid));
      return I ? `<button class="mx-slot" data-slot="${sl}" style="--r:${AG.RARITY[I.rarity].color}">${AG.icon(I.icon, 'item')}<small>${this.SLOTS[sl]}</small></button>`
        : `<button class="mx-slot empty" data-slot="${sl}"><b>+</b><small>${this.SLOTS[sl]}</small>${hint ? '<span class="mx-new">!</span>' : ''}</button>`;
    };
    // Vorschau: was die nächste Trainingsstufe bringt (nur wenn man sie sich leisten kann)
    let s1 = null;
    if (st.unlocked && AG.UI.canPay(lvCost)) { st.level++; s1 = AG.heroStats(id); st.level--; }
    const stat = (k, lab) => {
      const m = k === 'spd' ? 100 : 1, v = Math.round(s0[k] * m), b = Math.round(bon[k] * m);
      const up = s1 ? Math.round(s1[k] * m) - v : 0;
      return `<button class="mx-st" data-st="${k}">${AG.icon(AG.STATS[k].icon)}<b><i class="mx-v">${v}</i>${b ? `<em class="${b < 0 ? 'dn' : ''}"> ${b < 0 ? '−' + -b : '+' + b}</em>` : ''}</b><span data-lab="${lab}">${lab}${up > 0 ? ` <i class="mx-next">▲ ${up}</i>` : ''}</span></button>`;
    };
    root.innerHTML = `
      <section class="page mx-page">
        <div class="mx-sheet mx-hero ${st.unlocked ? '' : 'locked'}" style="--c:${h.color}">
          <div class="mx-head">
            <button class="mx-nav mx-back" data-a="back" aria-label="Zurück zur Übersicht">${AG.icon('i-back')}</button>
            <span class="mx-navs"><button class="mx-nav" data-go="${ids[(i + ids.length - 1) % ids.length]}" aria-label="Vorheriger Held">‹</button><button class="mx-nav" data-go="${ids[(i + 1) % ids.length]}" aria-label="Nächster Held">›</button></span>
            <h1>${h.name}</h1>
            <div class="mx-sub">${h.title}${AG.ROLES[h.role] !== h.title ? ` · ${AG.ROLES[h.role]}` : ""} · <b>${st.unlocked ? `Stufe ${st.level}` : 'nicht in der Sammlung'}</b></div>
          </div>
          <div class="mx-stage">
            ${this.figure(id, st.unlocked ? '' : `<span class="mx-lock">${AG.icon('i-lock')}</span>`)}
            <div class="mx-top"><button class="mx-power" data-st="power">${AG.icon('i-power')}<b>${Math.round(AG.heroPower(id))}</b><small>Kampfkraft</small></button>
              ${['crit', 'ls', 'mana', 'regen'].filter(k => s0[k] > 0).map(k => `<button class="mx-x" data-st="${k}">${AG.STATS[k].short} ${L.fmt(k, s0[k])}</button>`).join('')}
              ${Object.keys(s0.perks).length ? `<button class="mx-x perk" data-a="perks">✦ ${Object.keys(s0.perks).length} ${Object.keys(s0.perks).length === 1 ? 'Kniff' : 'Kniffe'}</button>` : ''}</div>
            <div class="mx-col l">${slot('helm')}${slot('armor')}${slot('boots')}</div>
            <div class="mx-col r">${slot('weapon')}${slot('trinket')}
              <div class="mx-seals">${h.traits.map(t => `<button class="mx-seal" data-t="${t}" style="--t:${AG.TRAITS[t].color}">${AG.TRAITS[t].name}</button>`).join('')}</div>
            </div>
          </div>
          <div class="mx-stats">${stat('hp', 'Leben')}${stat('atk', 'Angriff')}${stat('def', 'Rüstung')}${stat('spd', 'Tempo')}</div>
          <div class="mx-skill"><span class="mx-orb">✦</span><div><b>${sk.name}</b><p>${sk.desc}</p></div></div>
          ${st.unlocked
            ? `<button class="mx-btn gold" data-a="lvl" ${AG.UI.canPay(lvCost) ? '' : 'disabled'}>Training → Stufe ${st.level + 1}<span class="sep"></span>${AG.UI.cost(lvCost)}</button>`
            : `<button class="mx-btn gold" data-a="unlock" ${AG.UI.canPay(unCost) ? '' : 'disabled'}>Anwerben<span class="sep"></span>${AG.UI.cost(unCost)}</button>
               <p class="mx-note">Oder: Jeder erste Sieg über einen Boss bringt einen neuen Helden.</p>`}
        </div>
      </section>`;
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => AG.UI.view('hero', b.dataset.go));
    root.querySelector('[data-a=back]').onclick = () => AG.UI.go('heroes', true);
    // Werte antippen → kurze Erklärung mit den echten Zahlen
    root.querySelectorAll('[data-st]').forEach(el => el.onclick = () => AG.UI.tip(el, AG.statTip(el.dataset.st, s0, id)));
    root.querySelectorAll('[data-t]').forEach(el => el.onclick = () => {
      AG.UI.tip(el, AG.Sim.traitInfo(el.dataset.t, +el.dataset.n || 0));
    });
    const un = root.querySelector('[data-a=unlock]');
    if (un) un.onclick = () => {
      if (!AG.UI.canPay(unCost)) return;
      AG.UI.pay(unCost); st.unlocked = true; AG.Expedition.addToTrupp(id); AG.Save.write(); AG.UI.refreshTop(); AG.UI.rerender();
      AG.UI.toast(`${h.name} gehört jetzt zu deiner Sammlung!`, 'good');
    };
    const lv = root.querySelector('[data-a=lvl]');
    if (lv) lv.onclick = () => {
      if (!AG.UI.canPay(lvCost)) return;
      const before = { hp: s0.hp, atk: s0.atk, def: s0.def, power: AG.heroPower(id) };
      AG.UI.pay(lvCost); st.level++; AG.Daily.track('train'); AG.Save.write(); AG.UI.refreshTop(); AG.UI.rerender();
      const gain = Math.round(AG.heroPower(id)) - Math.round(before.power);
      AG.UI.toast(`<b>${h.name}</b> ist jetzt Stufe ${st.level} · Kampfkraft +${gain}`, 'good');
      this.levelFx(root, id, before);
    };
    const pk = root.querySelector('[data-a=perks]');
    if (pk) pk.onclick = () => AG.UI.toast(AG.GEAR_SLOTS.map(sl => { const b = S.bag.find(x => x.uid === st.gear[sl]), I = b && AG.ITEMS[b.id];
      return I && I.perk ? `<b>${I.name}:</b> ${L.perkText(I)}` : ''; }).filter(Boolean).join('<br>'));
    root.querySelectorAll('[data-slot]').forEach(b => b.onclick = () =>
      st.unlocked ? this.gearPop(id, b.dataset.slot) : AG.UI.toast('Wirb den Helden zuerst an.'));
  },

  /* Rückmeldung nach dem Training: Werte zählen hoch, Zuwachs steht kurz in der Beschriftung, Held schimmert golden */
  levelFx(root, id, before) {
    const now = AG.heroStats(id), dur = 700, t0 = performance.now();
    const items = ['hp', 'atk', 'def'].map(k => {
      const el = root.querySelector(`.mx-st[data-st=${k}]`), from = Math.round(before[k]), to = Math.round(now[k]);
      if (!el || to <= from) return null;
      const lab = el.querySelector('span'), keep = lab.innerHTML;
      lab.innerHTML = `<i class="mx-gain">+${to - from}</i>`;
      el.classList.add('lvup');
      setTimeout(() => { if (el.isConnected) { lab.innerHTML = keep; el.classList.remove('lvup'); } }, 1500);
      return { v: el.querySelector('.mx-v'), from, to };
    }).filter(Boolean);
    const pw = root.querySelector('.mx-power b'), p0 = Math.round(before.power), p1 = Math.round(AG.heroPower(id));
    items.push({ v: pw, from: p0, to: p1 });
    ['.mx-fgrp', '.mx-power', '.mx-sub b'].forEach(sel => { const e = root.querySelector(sel); if (e) { e.classList.remove('lvup'); void e.offsetWidth; e.classList.add('lvup'); } });
    const tick = now2 => {
      const f = Math.min(1, (now2 - t0) / dur), e = 1 - (1 - f) ** 3;
      items.forEach(x => { if (x.v && x.v.isConnected) x.v.textContent = Math.round(x.from + (x.to - x.from) * e); });
      if (f < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  },

  /* Popup am Helden: oben das Angelegte, darunter Passendes aus der Tasche nach Nutzen sortiert.
     Antippen öffnet denselben Links-Rechts-Vergleich wie in der Beute. Feste Größe – nichts springt. */
  gearPop(id, slot) {
    const S = AG.Save.state, L = AG.Screens.loot, H = AG.HEROES[id];
    let page = 0;
    // was hier gezeigt wurde, ist gesehen
    const seen = () => { let ch = 0; S.bag.forEach(b => { if (b.isNew && AG.ITEMS[b.id].type === slot) { delete b.isNew; ch = 1; } }); if (ch) { AG.Save.write(); AG.UI.badges(); } };
    const s = AG.UI.sheet('<div class="mx-pop-in fixed"></div>', { center: true, cls: 'mx-pop', onClose: seen });
    const box = s.el.querySelector('.mx-pop-in');
    const done = () => { s.close(); AG.UI.rerender(); };
    const list = () => S.bag.filter(b => AG.ITEMS[b.id].type === slot && !L.owner(b.uid))
      .map(b => ({ b, d: L.gain(id, b.uid) })).sort((x, y) => y.d - x.d || x.b.uid - y.b.uid);
    const cmp = (items, i) => L.compare(box, { hero: id, slot, uid: items[i].b.uid,
      nav: items.length > 1 ? dir => cmp(items, (i + dir + items.length) % items.length) : null,
      navLabel: `${this.SLOTS[slot]} · ${i + 1} von ${items.length}`, onBack: draw, onSwap: done });
    const draw = () => {
      const cur = S.heroes[id].gear[slot], curB = S.bag.find(x => x.uid === cur), items = list();
      const per = 8, pages = Math.max(1, Math.ceil(items.length / per)); page = Math.min(page, pages - 1);
      const shown = items.slice(page * per, page * per + per).map((x, j) => {
        const I = AG.ITEMS[x.b.id];
        return `<button class="mx-slot" data-i="${page * per + j}" style="--r:${AG.RARITY[I.rarity].color}">${AG.icon(I.icon, 'item')}
          ${x.b.isNew ? '<span class="mx-newtag">Neu</span>' : ''}
          <span class="mx-delta ${x.d > 0 ? 'up' : x.d < 0 ? 'dn' : 'eq'}">${x.d > 0 ? '▲ ' + x.d : x.d < 0 ? '▼ ' + -x.d : 'gleich'}</span></button>`;
      });
      while (shown.length < per) shown.push('<div class="mx-slot empty"></div>');
      box.innerHTML = `
        <h3>${this.SLOTS[slot]} · ${H.name}</h3>
        ${curB ? L.card(curB) : `<div class="mx-icard none"><p>Noch nichts angelegt.<br>${items.length ? 'Tippe unten etwas aus der Tasche an.' : 'Passende Beute findest du auf Expeditionen.'}</p></div>`}
        <div class="mx-alts-h">Aus der Tasche ${pages > 1
          ? `<span class="mx-pg"><button class="mx-nav" data-p="-1" ${page ? '' : 'disabled'} aria-label="Zurückblättern">‹</button>${page + 1} / ${pages}<button class="mx-nav" data-p="1" ${page < pages - 1 ? '' : 'disabled'} aria-label="Weiterblättern">›</button></span>`
          : `<span>${items.length ? 'Kampfkraft · Tippen zum Vergleichen' : 'nichts Passendes'}</span>`}</div>
        <div class="mx-alts">${shown.join('')}</div>
        <div class="mx-row"><button class="mx-btn wood" data-a="x">Schließen</button>${cur ? '<button class="mx-btn gold" data-a="off">Ablegen</button>' : '<button class="mx-btn gold" disabled>Ablegen</button>'}</div>`;
      box.querySelectorAll('[data-i]').forEach(el => el.onclick = () => cmp(items, +el.dataset.i));
      box.querySelectorAll('[data-p]').forEach(el => el.onclick = () => { page += +el.dataset.p; draw(); });
      box.querySelector('[data-a=x]').onclick = s.close;
      const off = box.querySelector('[data-a=off]');
      if (off) off.onclick = () => { delete S.heroes[id].gear[slot]; AG.Save.write(); AG.UI.refreshTop(); done(); };
    };
    draw();
  }
};
