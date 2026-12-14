/* Helden: 2×2 Karten + Synergien, alles auf einer Seite */
AG.Screens.heroes = {
  render(root) {
    const S = AG.Save.state;
    const ids = Object.keys(AG.HEROES);
    root.innerHTML = `
      <section class="page">
        <div class="page-head"><h2 class="page-title">Helden</h2>
          <span class="page-count">${ids.filter(i => S.heroes[i] && S.heroes[i].unlocked).length} / ${ids.length} in der Sammlung</span></div>
        <div class="hero-grid">${ids.map(id => this.card(id)).join('')}</div>
      </section>`;
    AG.FX.motes(root, { count: 12, rise: 0.01 });
    root.querySelectorAll('[data-h]').forEach(el => el.onclick = () => AG.UI.view('hero', el.dataset.h));
    root.querySelectorAll('[data-t]').forEach(el => el.onclick = () => {
      const T = AG.TRAITS[el.dataset.t];
      AG.UI.toast(`<b>${T.name}</b> (ab ${AG.Sim.TRAIT_NEED[el.dataset.t]}): ${AG.Sim.TRAIT_EFFECT[el.dataset.t]}`);
    });
  },

  card(id) {
    const h = AG.HEROES[id], st = AG.Save.state.heroes[id];
    return `
      <button class="hcard ${st.unlocked ? '' : 'locked'}" data-h="${id}" style="--c:${h.color}">
        ${AG.portrait(id, 'hcard-art')}
        ${st.unlocked ? `<span class="hcard-lv">${st.level}</span>` : `<span class="hcard-lock">${AG.icon('i-lock')}</span>`}
        ${{ gear: '<span class="hcard-hint">!</span>', unlock: '<span class="hcard-hint">!</span>', train: '<span class="hcard-hint up">▲</span>' }[AG.hints.hero(id)] || ''}
        <span class="hcard-info">
          <span class="hcard-name">${h.name}</span>
          <span class="hcard-title">${h.title}</span>
        </span>
        <span class="frame"></span>
      </button>`;
  },

  traits() {
    const S = AG.Save.state, cnt = {};
    Object.keys(AG.HEROES).filter(k => S.heroes[k].unlocked).forEach(k => AG.HEROES[k].traits.forEach(t => cnt[t] = (cnt[t] || 0) + 1));
    return Object.keys(AG.TRAITS).map(t => {
      const n = cnt[t] || 0, T = AG.TRAITS[t], need = AG.Sim.TRAIT_NEED[t];
      return `<button class="tchip ${n >= need ? 'on' : ''}" data-t="${t}" style="--c:${T.color}"><b>${n}/${need}</b>${T.name}</button>`;
    }).join('');
  }
};

/* Einzelner Held: Figur auf dem Sockel, Ausrüstung drumherum – alles auf einem Pergamentblatt */
AG.Screens.hero = {
  SLOTS: { weapon: 'Waffe', armor: 'Rüstung', trinket: 'Talisman' },
  STAT_IC: { hp: 'i-heart', atk: 'it-sword', def: 'it-shield', spd: 'it-boots' },

  /* Was die Ausrüstung insgesamt dazugibt */
  gearBonus(id) {
    const S = AG.Save.state, g = S.heroes[id].gear, out = { hp: 0, atk: 0, def: 0, spd: 0 };
    for (const sl in g) { const b = S.bag.find(x => x.uid === g[sl]); if (b) for (const k in AG.ITEMS[b.id].stats) out[k] += AG.ITEMS[b.id].stats[k]; }
    return out;
  },

  figure(id, extra = '') {
    const h = AG.HEROES[id];
    return `<div class="mx-figbox">${AG.SPRITES.units[id] ? `<img class="mx-fig" src="assets/units/${id}_idle.webp" alt="">`
      : `<span class="mx-rune" style="--c:${h.color}">${h.rune}</span>`}${extra}</div>`;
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
    const stat = (k, lab) => {
      const m = k === 'spd' ? 100 : 1, v = Math.round(s0[k] * m), b = Math.round(bon[k] * m);
      return `<div class="mx-st">${AG.icon(this.STAT_IC[k])}<b>${v}${b ? `<em> +${b}</em>` : ''}</b><span>${lab}</span></div>`;
    };
    root.innerHTML = `
      <section class="page mx-page">
        <div class="mx-sheet mx-hero ${st.unlocked ? '' : 'locked'}" style="--c:${h.color}">
          <div class="mx-head">
            <button class="mx-nav l" data-go="${ids[(i + ids.length - 1) % ids.length]}" aria-label="Vorheriger Held">‹</button>
            <button class="mx-nav r" data-go="${ids[(i + 1) % ids.length]}" aria-label="Nächster Held">›</button>
            <h1>${h.name}</h1>
            <div class="mx-sub">${h.title} · ${AG.ROLES[h.role]} · <b>${st.unlocked ? `Stufe ${st.level}` : 'nicht in der Sammlung'}</b></div>
          </div>
          <div class="mx-stage">
            <div class="mx-ped"></div>${this.figure(id, st.unlocked ? '' : `<span class="mx-lock">${AG.icon('i-lock')}</span>`)}
            <div class="mx-col l">${slot('weapon')}${slot('armor')}</div>
            <div class="mx-col r">${slot('trinket')}
              <div class="mx-seals">${h.traits.map(t => `<button class="mx-seal" data-t="${t}" style="--t:${AG.TRAITS[t].color}"><i></i>${AG.TRAITS[t].name}</button>`).join('')}</div>
            </div>
          </div>
          <div class="mx-stats">${stat('hp', 'Leben')}${stat('atk', 'Angriff')}${stat('def', 'Rüstung')}${stat('spd', 'Tempo')}</div>
          <div class="mx-skill"><span class="mx-orb">✦</span><div><b>${sk.name}</b><p>${sk.desc}</p></div></div>
          ${st.unlocked
            ? `<button class="mx-btn gold" data-a="lvl" ${AG.UI.canPay(lvCost) ? '' : 'disabled'}>Training → Stufe ${st.level + 1}<span class="sep"></span>${AG.UI.cost(lvCost)}</button>`
            : `<button class="mx-btn gold" data-a="unlock" ${AG.UI.canPay(unCost) ? '' : 'disabled'}>Anwerben<span class="sep"></span>${AG.UI.cost(unCost)}</button>
               <p class="mx-note">Oder: Besiege einen Boss zum ersten Mal – dann schließt sich ein Held von selbst an.</p>`}
        </div>
      </section>`;
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => AG.UI.view('hero', b.dataset.go));
    root.querySelectorAll('[data-t]').forEach(el => el.onclick = () => {
      const T = AG.TRAITS[el.dataset.t];
      AG.UI.toast(`<b>${T.name}</b> (ab ${AG.Sim.TRAIT_NEED[el.dataset.t]}): ${AG.Sim.TRAIT_EFFECT[el.dataset.t]}`);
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
      AG.UI.pay(lvCost); st.level++; AG.Save.write(); AG.UI.refreshTop(); AG.UI.rerender();
      AG.UI.toast(`${h.name} ist jetzt Stufe ${st.level}!`, 'good');
    };
    root.querySelectorAll('[data-slot]').forEach(b => b.onclick = () =>
      st.unlocked ? this.gearPop(id, b.dataset.slot) : AG.UI.toast('Wirb den Helden zuerst an.'));
  },

  /* Popup: angelegter Gegenstand als Karte, darunter alles Passende aus der Tasche mit Vergleich */
  gearPop(id, slot) {
    const S = AG.Save.state, L = AG.Screens.loot, H = AG.HEROES[id];
    let sel = S.heroes[id].gear[slot] || null, page = 0;
    // was hier gezeigt wurde, ist gesehen
    const seen = () => { let ch = 0; S.bag.forEach(b => { if (b.isNew && AG.ITEMS[b.id].type === slot) { delete b.isNew; ch = 1; } }); if (ch) { AG.Save.write(); AG.UI.badges(); } };
    const s = AG.UI.sheet('<div class="mx-pop-in"></div>', { center: true, cls: 'mx-pop', onClose: seen });
    const box = s.el.querySelector('.mx-pop-in');
    const done = msg => { AG.Save.write(); AG.UI.refreshTop(); s.close(); AG.UI.rerender(); if (msg) AG.UI.toast(msg, 'good'); };
    const draw = () => {
      const cur = S.heroes[id].gear[slot] || null, curB = S.bag.find(x => x.uid === cur);
      // feste Reihenfolge: Angelegtes zuerst, dann nach Seltenheit – beim Antippen springt nichts
      const RK = { legendary: 0, epic: 1, rare: 2, common: 3 };
      // nur Freies und das eigene Stück – was andere Helden tragen, bleibt bei ihnen
      const items = S.bag.filter(b => AG.ITEMS[b.id].type === slot && (!L.owner(b.uid) || b.uid === cur))
        .sort((x, y) => (y.uid === cur) - (x.uid === cur) || RK[AG.ITEMS[x.id].rarity] - RK[AG.ITEMS[y.id].rarity] || x.uid - y.uid);
      const selB = S.bag.find(x => x.uid === sel);
      const tiles = items.map(b => {
        const I = AG.ITEMS[b.id], mine = b.uid === cur;
        const d = mine ? null : L.delta(I, curB && AG.ITEMS[curB.id]);
        return `<button class="mx-slot ${b.uid === sel ? 'sel' : ''}" data-u="${b.uid}" style="--r:${AG.RARITY[I.rarity].color}">${AG.icon(I.icon, 'item')}
          ${mine ? '<span class="mx-tag">Angelegt</span>' : ''}${b.isNew ? '<span class="mx-newtag">Neu</span>' : ''}
          ${d ? `<span class="mx-delta ${d.up ? 'up' : 'dn'}">${d.txt}</span>` : !mine && curB ? '<span class="mx-delta eq">gleich</span>' : ''}</button>`;
      });
      // höchstens zwei Reihen, mehr gibt es seitenweise – nichts scrollt
      const per = 8, pages = Math.max(1, Math.ceil(tiles.length / per)); page = Math.min(page, pages - 1);
      const shown = tiles.slice(page * per, page * per + per), n = shown.length <= 4 ? 4 : 8;
      while (shown.length < n) shown.push('<div class="mx-slot empty"></div>');
      box.innerHTML = `
        <h3>${this.SLOTS[slot]} · ${H.name}</h3>
        ${selB ? L.card(selB, sel === cur ? null : curB) : `<div class="mx-icard none"><p>Noch nichts angelegt.<br>${items.length ? 'Tippe unten etwas aus der Tasche an.' : 'Passende Beute findest du auf Expeditionen.'}</p></div>`}
        <div class="mx-alts-h">Aus der Tasche <span>${items.length ? 'Tippen zum Vergleichen' : 'nichts Passendes'}</span></div>
        <div class="mx-alts">${shown.join('')}</div>
        ${pages > 1 ? `<div class="mx-pager"><button class="mx-nav" data-p="-1" ${page ? '' : 'disabled'}>‹</button><span>${page + 1} / ${pages}</span><button class="mx-nav" data-p="1" ${page < pages - 1 ? '' : 'disabled'}>›</button></div>` : ''}
        <div class="mx-row">
          ${selB && sel !== cur
            ? `<button class="mx-btn wood" data-a="x">Schließen</button><button class="mx-btn gold" data-a="on">Anlegen</button>`
            : `${cur ? '<button class="mx-btn wood" data-a="off">Ablegen</button>' : '<span></span>'}<button class="mx-btn gold" data-a="x">Schließen</button>`}
        </div>`;
      box.querySelectorAll('[data-u]').forEach(el => el.onclick = () => { sel = +el.dataset.u; draw(); });
      box.querySelectorAll('[data-p]').forEach(el => el.onclick = () => { page += +el.dataset.p; draw(); });
      box.querySelector('[data-a=x]').onclick = s.close;
      const on = box.querySelector('[data-a=on]');
      if (on) on.onclick = () => {
        L.equip(id, sel); done(`${H.name} trägt jetzt ${AG.ITEMS[selB.id].name}`);
      };
      const off = box.querySelector('[data-a=off]');
      if (off) off.onclick = () => { delete S.heroes[id].gear[slot]; done(); };
    };
    draw();
  }
};
