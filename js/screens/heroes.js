/* Helden: alle zehn als Karten, auf einer Seite */
AG.Screens.heroes = {
  render(root) {
    const S = AG.Save.state, ids = Object.keys(AG.HEROES), n = ids.filter(i => S.heroes[i] && S.heroes[i].unlocked).length;
    root.innerHTML = `
      <section class="page mx-page">
        <div class="mx-sheet mx-heroes-ov">
          <div class="mx-head"><h1>Helden</h1><span class="mx-cnt">${n} / ${ids.length}</span></div>
          <div class="hx-grid">${ids.map(id => this.card(id)).join('')}</div>
        </div>
      </section>`;
    root.querySelectorAll('[data-h]').forEach(el => { el.onclick = () => AG.UI.view('hero', el.dataset.h); AG.UI.hold(el, b => AG.UI.heroTip(b, b.dataset.h)); });
  },

  card(id) {
    const h = AG.HEROES[id], st = AG.Save.state.heroes[id], hint = AG.hints.hero(id);
    return `
      <button class="hx ${st.unlocked ? '' : 'locked'}" data-h="${id}" style="--c:${h.color}">
        <span class="hx-pic">${AG.portrait(id, 'hx-img')}</span>
        <span class="hx-tx">
          <b>${h.name}</b><small>${AG.titleOf(id)}</small>
          ${st.unlocked ? `<span class="hx-row"><em class="hx-lv ${(st.level < AG.levelCap(id) && AG.UI.canPay(AG.trainCost(id))) ? 'up' : ''}">Stufe ${st.level}${(st.level < AG.levelCap(id) && AG.UI.canPay(AG.trainCost(id))) ? '<i>▲</i>' : ''}</em><em class="hx-pw">${AG.icon('i-power')}${Math.round(AG.heroPower(id))}</em></span>` : `<em class="hx-lock">${AG.icon('i-lock')}${AG.icon('i-amber')}${h.unlock || 5}</em>`}
        </span>
        ${hint ? '<span class="hx-hint">!</span>' : ''}
      </button>`;
  }
};

/* Einzelner Held: Figur auf dem Sockel, Ausrüstung drumherum – alles auf einem Pergamentblatt */
AG.Screens.hero = {
  SLOTS: { weapon: 'Waffe', offhand: 'Nebenhand', helm: 'Helm', armor: 'Rüstung', boots: 'Schuhe', trinket: 'Talisman' },

  /* Was die Ausrüstung insgesamt dazugibt */
  gearBonus(id) {
    const out = { hp: 0, atk: 0, def: 0, spd: 0 };
    AG.wornBy(id).forEach(w => { const IS = AG.itemStats(w); for (const k in IS) out[k] = (out[k] || 0) + IS[k]; });   // samt Grundstück
    return out;
  },

  figure(id, extra = '') {
    const h = AG.HEROES[id];
    // Figur und Sockel als Einheit, mittig auf der Bühne (auf Höhe der mittleren Fächer)
    const sid = AG.skin(id), m = AG.SPRITES.units[sid] || AG.SPRITES.units[id], ip = m && m.poses.idle;
    return `<div class="mx-figbox${sid !== id ? ' awake' : ''}"><div class="mx-fgrp">${m ? `<img class="mx-fig" src="assets/units/${AG.SPRITES.units[sid] ? sid : id}_idle.webp" alt="" style="--ar:${(ip.w / ip.h).toFixed(3)}">`
      : `<span class="mx-rune" style="--c:${h.color}">${AG.portrait(id)}</span>`}<div class="mx-ped"></div>${extra}</div></div>`;
  },

  render(root, id) {
    const S = AG.Save.state, h = AG.HEROES[id], st = S.heroes[id], s0 = AG.heroStats(id), bon = this.gearBonus(id);
    const sk = AG.SKILLS[AG.COMBAT[id].skill];
    const lvCost = AG.trainCost(id), unCost = { amber: h.unlock || 5 };
    const rank = AG.rankOf(id), cap = AG.levelCap(id), atCap = st.level >= cap, canLv = !atCap && AG.UI.canPay(lvCost);
    const nextR = AG.RANKS[rank], canRk = st.unlocked && nextR && (S.shards || 0) >= nextR.cost, T = AG.TALENTS[id];
    const ids = Object.keys(AG.HEROES), i = ids.indexOf(id), L = AG.Screens.loot;
    const wB = S.bag.find(x => x.uid === st.gear.weapon), two = wB && AG.twoHand(wB.id);
    const slot = sl => {
      const b = S.bag.find(x => x.uid === st.gear[sl]), I = b && AG.ITEMS[b.id];
      // Zweihänder: die Nebenhand zeigt blass dieselbe Waffe
      if (sl === 'offhand' && !I && two) { const W = AG.ITEMS[wB.id];
        return `<button class="mx-slot both" data-slot="${sl}" style="--r:${AG.RARITY[W.rarity].color}">${AG.icon(W.icon, 'item')}<small>${this.SLOTS[sl]}</small></button>`; }
      const hint = !I && st.unlocked && S.bag.some(x => AG.slotsFor(id, x.id).includes(sl) && !L.owner(x.uid));
      // leerer Platz mit Grundstück: Es gehört fest zum Helden und tritt zurück, sobald hier etwas liegt
      if (!I && AG.baseSlot(id) === sl && AG.baseActive(id)) { const B = AG.ITEMS[AG.BASE_GEAR[id]];
        return `<button class="mx-slot base" data-slot="${sl}" style="--r:${AG.RARITY.base.color}">${AG.icon(B.icon, 'item')}<small>${this.SLOTS[sl]}</small>${hint ? '<span class="mx-new">!</span>' : ''}</button>`; }
      return I ? `<button class="mx-slot" data-slot="${sl}" style="--r:${AG.RARITY[I.rarity].color}">${AG.icon(I.icon, 'item')}${AG.plusTag(b)}<small>${this.SLOTS[sl]}</small></button>`
        : `<button class="mx-slot empty" data-slot="${sl}"><b>+</b><small>${this.SLOTS[sl]}</small>${hint ? '<span class="mx-new">!</span>' : ''}</button>`;
    };
    // Vorschau: was die nächste Trainingsstufe bringt (nur wenn man sie sich leisten kann)
    let s1 = null;
    if (st.unlocked && canLv) { st.level++; s1 = AG.heroStats(id); st.level--; }
    const stat = (k, lab) => {
      const m = k === 'spd' ? 100 : 1, v = Math.round(s0[k] * m), b = Math.round(bon[k] * m);
      const up = s1 ? Math.round(s1[k] * m) - v : 0;
      return `<button class="mx-st" data-st="${k}">${AG.icon(AG.STATS[k].icon)}<b><i class="mx-v">${v}</i>${b ? `<em class="${b < 0 ? 'dn' : ''}"> ${b < 0 ? '−' + -b : '+' + b}</em>` : ''}</b><span data-lab="${lab}">${lab}${up > 0 ? ` <i class="mx-next">▲ ${up}</i>` : ''}</span></button>`;
    };
    const long = t => t.length > 13 ? ' class="lg"' : '';   // lange Namen etwas kleiner, damit nie einer abgeschnitten ist
    root.innerHTML = `
      <section class="page mx-page">
        <div class="mx-sheet mx-hero ${st.unlocked ? '' : 'locked'}" style="--c:${h.color}">
          <div class="mx-head">
            <button class="mx-nav mx-back" data-a="back" aria-label="Zurück zur Übersicht">${AG.icon('i-back')}</button>
            <span class="mx-navs"><button class="mx-nav" data-go="${ids[(i + ids.length - 1) % ids.length]}" aria-label="Vorheriger Held">‹</button><button class="mx-nav" data-go="${ids[(i + 1) % ids.length]}" aria-label="Nächster Held">›</button></span>
            <h1>${h.name}</h1>
            <div class="mx-sub">${AG.titleOf(id)}${AG.ROLES[h.role] !== h.title ? ` · ${AG.ROLES[h.role]}` : ""} · <b>${st.unlocked ? `Stufe ${st.level}` : 'fehlt noch'}</b>${st.unlocked ? ` · <button class="mx-rk" data-a="rank">${AG.Screens.sternwarte.pips(rank)}</button>` : ''}</div>
          </div>
          <div class="mx-stage">
            <div class="mx-rkwrap rk-${st.unlocked ? rank : 1}">${this.figure(id, st.unlocked ? '' : `<span class="mx-lock">${AG.icon('i-lock')}</span>`)}</div>
            <div class="mx-top"><button class="mx-power" data-st="power">${AG.icon('i-power')}<b>${Math.round(AG.heroPower(id))}</b><small>Kampfkraft</small></button>
              ${['crit', 'ls', 'mana', 'regen'].filter(k => s0[k] > 0).map(k => `<button class="mx-x" data-st="${k}">${AG.STATS[k].short} ${L.fmt(k, s0[k])}</button>`).join('')}
              ${Object.keys(s0.perks).length ? `<button class="mx-x perk" data-a="perks">✦ ${Object.keys(s0.perks).length} ${Object.keys(s0.perks).length === 1 ? 'Kniff' : 'Kniffe'}</button>` : ''}</div>
            <div class="mx-col l">${slot('helm')}${slot('armor')}${slot('boots')}</div>
            <div class="mx-col r">${slot('weapon')}${slot('offhand')}${slot('trinket')}</div>
          </div>
          <div class="mx-stats">${stat('hp', 'Leben')}${stat('atk', 'Angriff')}${stat('def', 'Rüstung')}${stat('spd', 'Tempo')}</div>
          <div class="mx-skills">
            <button class="mx-skill" data-a="skill"><span class="mx-orb">✦</span><span><b${long(sk.name)}>${sk.name}</b><small>${rank >= 5 ? 'Meisterstück · +40 %' : 'Fähigkeit'}</small></span></button>
            <button class="mx-skill tal ${rank >= 3 && st.unlocked ? '' : 'off'}" data-a="talent"><span class="mx-orb">${AG.icon(T.icon)}${rank >= 3 && st.unlocked ? '' : `<i class="mx-orb-lock">${AG.icon('i-lock')}</i>`}</span><span><b${long(T.name)}>${T.name}</b><small>${rank >= 3 && st.unlocked ? 'Talent' : 'Talent ab Rang III'}</small></span></button>
          </div>
          ${st.unlocked
            ? `<div class="mx-row mx-acts">${atCap ? `<button class="mx-btn gold" data-a="cap">Stufengrenze ${cap}</button>`
                : `<button class="mx-btn gold" data-a="lvl" ${AG.UI.no(AG.UI.lack(lvCost))}>Stufe ${st.level + 1}<span class="sep"></span>${AG.UI.cost(lvCost, 1)}</button>`}
               <button class="mx-btn sky ${canRk ? 'ready' : ''}" data-a="ascend">Aufstieg${nextR ? `<span class="sep"></span><span class="cost-row">${AG.Screens.sternwarte.shard()}${nextR.cost}</span>` : ''}</button></div>`
            : `<button class="mx-btn gold" data-a="unlock" ${AG.UI.no(AG.UI.lack(unCost))}>Anwerben<span class="sep"></span>${AG.UI.cost(unCost, 1)}</button>
               <p class="mx-note">Oder: Jeder erste Sieg über einen Boss bringt einen neuen Helden.</p>`}
        </div>
      </section>`;
    // Die Figur beginnt unter den Werteschildern: je mehr Zeilen dort stehen, desto tiefer rückt sie
    const fb = root.querySelector('.mx-stage .mx-figbox'), tp = root.querySelector('.mx-top');
    if (fb && tp) {
      const base = parseFloat(getComputedStyle(fb).top) || 50, fo = Math.max(base, tp.offsetTop + tp.offsetHeight + 3);
      if (fo > base) { fb.style.top = fo + 'px'; fb.style.bottom = Math.max(24, 2 * base - fo) + 'px'; }
    }
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => AG.UI.view('hero', b.dataset.go));
    root.querySelector('[data-a=back]').onclick = () => AG.UI.go('heroes', true);
    // Werte antippen → kurze Erklärung mit den echten Zahlen
    root.querySelectorAll('[data-st]').forEach(el => el.onclick = () => AG.UI.tip(el, AG.statTip(el.dataset.st, s0, id)));
    const un = root.querySelector('[data-a=unlock]');
    if (un) un.onclick = () => {
      if (!AG.UI.canPay(unCost)) return;
      AG.UI.pay(unCost); st.unlocked = true; AG.Expedition.addToTrupp(id); AG.Save.write(); AG.UI.refreshTop(); AG.UI.rerender();
      AG.UI.toast(`${h.name} gehört jetzt zu deiner Sammlung!`, 'good', AG.face(id));
    };
    const goSw = () => { if (!AG.unl('sternwarte')) return AG.UI.toast('Die Sternwarte öffnet ab Stufe 11 – dort steigen Helden mit Sternsplittern im Rang auf.', '', 'i-shard'); AG.Screens.sternwarte.from = 'heroes'; AG.Screens.sternwarte.id = id; AG.UI.view('sternwarte', id); };
    const asc = root.querySelector('[data-a=ascend]'); if (asc) asc.onclick = goSw;
    const rkb = root.querySelector('[data-a=rank]'); if (rkb) rkb.onclick = goSw;
    const capb = root.querySelector('[data-a=cap]');
    if (capb) capb.onclick = () => AG.UI.toast(AG.RANKS[rank] ? `Stufe ${cap} ist die Grenze für Rang ${AG.RANK_NAMES[rank - 1]}. Mit dem Aufstieg in der Sternwarte geht es bis Stufe ${AG.RANKS[rank].cap}.` : `Stufe ${cap} ist das Höchste.`, '', 'i-rank');
    root.querySelector('[data-a=skill]').onclick = e => AG.UI.tip(e.currentTarget, `<b>${sk.name}</b><br>${sk.desc}${rank >= 5 ? `<br><em>${AG.MASTER.name}: ${AG.MASTER.desc}</em>` : ''}`);
    root.querySelector('[data-a=talent]').onclick = e => AG.UI.tip(e.currentTarget, `<b>Talent: ${T.name}</b><br>${T.desc}${rank >= 3 && st.unlocked ? '' : '<br><em>Wird mit Rang III in der Sternwarte freigeschaltet.</em>'}`);
    const lv = root.querySelector('[data-a=lvl]');
    if (lv) lv.onclick = () => {
      if (!canLv) return;
      const before = { hp: s0.hp, atk: s0.atk, def: s0.def, power: AG.heroPower(id) };
      AG.UI.pay(lvCost); st.level++; AG.Daily.track('train'); AG.Save.write(); AG.UI.refreshTop(); AG.UI.rerender();
      const gain = Math.round(AG.heroPower(id)) - Math.round(before.power);
      AG.UI.toast(`<b>${h.name}</b> ist jetzt Stufe ${st.level} · Kampfkraft +${gain}`, 'good', AG.face(id));
      this.levelFx(root, id, before);
    };
    const pk = root.querySelector('[data-a=perks]');
    if (pk) pk.onclick = () => AG.UI.toast(AG.GEAR_SLOTS.map(sl => { const b = S.bag.find(x => x.uid === st.gear[sl]), I = b && AG.ITEMS[b.id];
      return I && I.perk ? `<b>${AG.itemName(b)}:</b> ${L.perkText(I)}` : ''; }).filter(Boolean).join('<br>'), '', AG.face(id));
    root.querySelectorAll('[data-slot]').forEach(b => {
      b.onclick = () => st.unlocked ? this.gearPop(id, b.dataset.slot) : AG.UI.toast('Wirb den Helden zuerst an.', '', 'i-lock');
      const it = S.bag.find(x => x.uid === st.gear[b.dataset.slot]); if (it) AG.UI.hold(b, e => AG.UI.itemTip(e, it, id));
    });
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

  /* Popup am Helden: oben das Angelegte, darunter alles Passende – aus der Tasche und (mit Gesicht) von anderen Helden. Was mehr
     Kampfkraft bringt, steht vorn, Freies jeweils vor Getragenem.
     Antippen öffnet denselben Links-Rechts-Vergleich wie in der Beute. Feste Größe – nichts springt. */
  gearPop(id, slot) {
    const S = AG.Save.state, L = AG.Screens.loot, H = AG.HEROES[id];
    let page = 0;
    // was hier gezeigt wurde, ist gesehen
    const fits = b => AG.slotsFor(id, b.id).includes(slot);
    const seen = () => { let ch = 0; S.bag.forEach(b => { if (b.isNew && fits(b)) { delete b.isNew; ch = 1; } }); if (ch) { AG.Save.write(); AG.UI.badges(); } };
    const s = AG.UI.sheet('<div class="mx-pop-in fixed"></div>', { center: true, cls: 'mx-pop', onClose: seen });
    const box = s.el.querySelector('.mx-pop-in');
    const done = () => { s.close(); AG.UI.rerender(); };
    // von anderen nur, was man nicht genauso schon trägt oder frei in der Tasche hat
    const same = b => S.bag.some(c => c.id === b.id && (c.plus || 0) === (b.plus || 0) && (c.uid === S.heroes[id].gear[slot] || !L.owner(c.uid)));
    const list = () => S.bag.filter(b => fits(b)).map(b => ({ b, o: L.owner(b.uid) })).filter(x => x.o !== id && !(x.o && same(x.b)))
      .map(x => Object.assign(x, { d: L.gain(id, x.b.uid, slot) }))
      .sort((x, y) => (y.d > 0) - (x.d > 0) || !!x.o - !!y.o || y.d - x.d || x.b.uid - y.b.uid);
    const cmp = (items, i) => L.compare(box, { hero: id, slot, uid: items[i].b.uid,
      nav: items.length > 1 ? dir => cmp(items, (i + dir + items.length) % items.length) : null,
      navLabel: `${this.SLOTS[slot]} · ${i + 1} von ${items.length}`, onBack: draw, onSwap: done });
    const draw = () => {
      const cur = S.heroes[id].gear[slot], curB = S.bag.find(x => x.uid === cur), items = list();
      const wB = S.bag.find(x => x.uid === S.heroes[id].gear.weapon), two = slot === 'offhand' && !curB && wB && AG.twoHand(wB.id);
      const noOff = slot === 'offhand' && !AG.CLASS[H.role].off.length;
      const base = !curB && AG.baseSlot(id) === slot && AG.baseActive(id) ? { id: AG.BASE_GEAR[id], plus: 0 } : null;
      const per = 8, pages = Math.max(1, Math.ceil(items.length / per)); page = Math.min(page, pages - 1);
      const shown = items.slice(page * per, page * per + per).map((x, j) => {
        const I = AG.ITEMS[x.b.id];
        return `<button class="mx-slot" data-i="${page * per + j}" style="--r:${AG.RARITY[I.rarity].color}">${AG.icon(I.icon, 'item')}${AG.plusTag(x.b)}
          ${x.o ? `<span class="mx-by" style="--c:${AG.HEROES[x.o].color}">${AG.face(x.o)}</span>` : ''}
          ${x.b.isNew ? '<span class="mx-newtag">Neu</span>' : ''}
          <span class="mx-delta ${x.d > 0 ? 'up' : x.d < 0 ? 'dn' : 'eq'}">${x.d > 0 ? '▲ ' + x.d : x.d < 0 ? '▼ ' + -x.d : 'gleich'}</span></button>`;
      });
      while (shown.length < per) shown.push('<div class="mx-slot empty"></div>');
      box.innerHTML = `
        <h3>${this.SLOTS[slot]} · ${H.name}</h3>
        ${curB || base ? L.card(curB || base) : `<div class="mx-icard none"><p>${noOff ? `${AG.ROLES[H.role]} kämpfen mit beiden Händen.<br>Bögen und Schleudern sind Zweihandwaffen.`
          : two ? `Beide Hände führen ${AG.itemName(wB)}.<br>${items.length ? 'Etwas für die Nebenhand legt die Zweihandwaffe ab.' : 'Passende Beute findest du auf Expeditionen.'}`
          : `Noch nichts angelegt.<br>${items.length ? 'Tippe unten etwas an.' : 'Passende Beute findest du auf Expeditionen.'}`}</p></div>`}
        <div class="mx-alts-h">Zur Auswahl ${pages > 1
          ? `<span class="mx-pg"><button class="mx-nav" data-p="-1" ${page ? '' : 'disabled'} aria-label="Zurückblättern">‹</button>${page + 1} / ${pages}<button class="mx-nav" data-p="1" ${page < pages - 1 ? '' : 'disabled'} aria-label="Weiterblättern">›</button></span>`
          : `<span>${items.length ? 'Kampfkraft · Tippen zum Vergleichen' : 'nichts Passendes'}</span>`}</div>
        <div class="mx-alts">${shown.join('')}</div>
        <div class="mx-row"><button class="mx-btn wood" data-a="x">Schließen</button>${cur ? '<button class="mx-btn gold" data-a="off">Ablegen</button>' : `<button class="mx-btn gold" ${AG.UI.no('Hier ist noch nichts angelegt.')}>Ablegen</button>`}</div>`;
      box.querySelectorAll('[data-i]').forEach(el => { el.onclick = () => cmp(items, +el.dataset.i); AG.UI.hold(el, b => AG.UI.itemTip(b, items[+b.dataset.i].b, id)); });
      box.querySelectorAll('[data-p]').forEach(el => el.onclick = () => { page += +el.dataset.p; draw(); });
      box.querySelector('[data-a=x]').onclick = s.close;
      const off = box.querySelector('[data-a=off]');
      if (off) off.onclick = () => { delete S.heroes[id].gear[slot]; AG.Save.write(); AG.UI.refreshTop(); done(); };
    };
    draw();
  }
};
