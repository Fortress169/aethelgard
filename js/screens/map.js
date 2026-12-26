/* Pfad-Karte: von unten (Flüsterwald) nach oben, je Gebiet 10 Stufen. Unten ein fester Kasten mit der gewählten Stufe */
AG.Screens.map = {
  sel: null,
  /* gemalte Gebietsbilder (Seitenverhältnis 1125 × 2000) mit Wegpunkten in % */
  BG: Object.fromEntries(AG.pathRegions().map(r => [r.id, `assets/backgrounds/path_${r.id}.webp`])),
  ROUTE: {
    fluesterwald: [[58, 88.5], [52, 80], [33, 72], [30, 62], [47, 50], [66, 42], [48, 35], [34, 28], [52, 23], [63, 14]],
    kristallgrotte: [[55, 89.5], [66, 81], [47, 73], [30, 64], [50, 53], [66, 44], [47, 38], [32, 33], [45, 25.5], [62, 16]],
    aschewacht: [[62, 89], [56, 80.5], [38, 73], [33, 62], [47, 51], [70, 41], [55, 34], [38, 30], [50, 23.5], [65, 15]],
    mondruinen: [[57, 89], [54, 80.5], [36, 72], [30, 62], [49, 50], [67, 41], [48, 36], [30, 31], [43, 25], [66, 17]],
    frostpass: [[61, 89], [60, 80.5], [42, 72], [28, 62], [52, 50], [70, 40], [52, 34], [38, 29], [53, 24], [64, 15]],
    bernsteinfeste: [[59, 89.5], [45, 83], [28, 74], [40, 63], [51, 52], [66, 43], [52, 38], [30, 33], [43, 26], [58, 17]],
    wolkengipfel: [[48, 90], [27, 79], [67, 68], [40, 60], [28, 53], [66, 46], [56, 38], [38, 32], [55, 24], [55, 15]],
    tiefe: [[52, 91], [28, 79], [58, 71], [76, 63], [40, 58], [27, 49], [62, 41], [78, 35], [40, 27], [68, 15.5]],
    nebelmoor: [[55, 89], [22, 78], [55, 72], [80, 66], [44, 59], [18, 53], [50, 44], [77, 38], [38, 30], [52, 14]],
    zwielichtburg: [[50, 87], [27, 73], [52, 64], [78, 62], [42, 55], [22, 48], [58, 46], [68, 38], [38, 32], [50, 20]]
  },
  /* ohne eigenes Bild: Schlangenlinie und Grundfarbe des Gebiets */
  ROUTE0: [[42, 90], [60, 81.5], [40, 73], [58, 64.5], [46, 55], [62, 46.5], [40, 39], [60, 32.5], [40, 26], [52, 14.5]],
  TINT: { kristallgrotte: '#4f5fc4', aschewacht: '#b0482c', mondruinen: '#5d5fb8', frostpass: '#6fb4dc', bernsteinfeste: '#d0902a', wolkengipfel: '#5aa0e0', tiefe: '#2f8f9a', nebelmoor: '#5f7a3a', zwielichtburg: '#7a4fd0' },

  route(id) { return this.ROUTE[id] || this.ROUTE0; },
  /* Wo die Gruppe gerade steht: laufende Expedition oder die nächste offene Stufe */
  current() { const r = AG.Expedition.run(), P = AG.Save.state.path; return r ? r.stage : Math.min(P.reached, AG.stageCount()); },

  render(root) {
    const S = AG.Save.state, P = S.path, run = AG.Expedition.run();
    // Auswahl bleibt nur beim Neuzeichnen nach den Truhen stehen, sonst steht die aktuelle Stufe im Kasten
    if (run || !this.keep || !this.sel || this.sel > Math.min(P.reached, AG.stageCount())) this.sel = this.current();
    this.keep = false;
    const segs = AG.pathRegions().map((r, i) => this.segment(r, i)).reverse().join('');
    const C = AG.Challenge;
    root.innerHTML = `<div class="pm"><div class="pm-scroll"><div class="pm-world">${segs}<div class="pm-foot"></div></div></div><i class="pm-dusk"></i><div class="pm-panel"></div>
      <button class="pm-heim" data-a="heim" aria-label="Zurück zu meiner Stufe"><span><svg viewBox="0 0 24 24"><path d="M12 4l8 9h-5v7H9v-7H4z"/></svg></span><b></b></button>
      ${C.open() ? `<button class="pm-daily" data-a="daily" aria-label="Tagesprüfung"><span class="pm-dm">${AG.icon('i-swords')}</span><b>Prüfung</b>${C.ready() ? '<i class="pm-dot"></i>' : ''}</button>` : ''}</div>`;
    this.root = root;
    AG.FX.motes(root, { count: 18, colors: ['255,214,120', '180,255,200'], rise: 0.015 });
    root.querySelectorAll('[data-n]').forEach(b => b.onclick = () => this.pick(+b.dataset.n));
    root.querySelectorAll('[data-chest]').forEach(b => b.onclick = () => this.chestPop(b.dataset.chest));
    const db = root.querySelector('[data-a=daily]'); if (db) db.onclick = () => C.pop();
    this.panel();
    // die aktuelle Stufe mittig über dem Kasten zeigen
    const sc = root.querySelector('.pm-scroll'), nd = root.querySelector(`[data-n="${this.sel}"]`), top0 = this.keepTop;
    const place = () => {
      if (!sc.isConnected) return;
      const vis = sc.clientHeight - root.querySelector('.pm-panel').offsetHeight - 10;
      const y = nd.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop;
      sc.scrollTop = top0 != null ? top0 : Math.max(0, y - vis / 2);
    };
    this.keepTop = null;
    // Knopf zurück: nur zu sehen, wenn die eigene Stufe aus dem Bild ist; der Pfeil zeigt, wo sie liegt
    const hb = root.querySelector('.pm-heim'), me = root.querySelector(`[data-n="${this.current()}"]`);
    hb.querySelector('b').textContent = `Stufe ${this.current()}`;
    let my = 0;
    const heim = () => {
      if (!sc.isConnected) return;   // beim Verlassen der Karte kommt noch ein letztes Rollen
      const y = my - sc.scrollTop, H = sc.clientHeight, up = y < 110, dn = y > H - root.querySelector('.pm-panel').offsetHeight - 50;
      hb.classList.toggle('on', up || dn); if (up || dn) hb.classList.toggle('ab', dn);
    };
    const mess = () => { if (sc.isConnected) { my = me.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop + me.offsetHeight / 2; heim(); } };
    hb.onclick = () => {
      if (this.sel !== this.current()) this.pick(this.current());
      const to = Math.max(0, my - (sc.clientHeight - root.querySelector('.pm-panel').offsetHeight - 10) / 2), far = Math.abs(to - sc.scrollTop) > sc.clientHeight * 2.5;
      if (far) sc.scrollTop = to + (sc.scrollTop > to ? 1 : -1) * sc.clientHeight * 1.2;   // weite Wege abkürzen, die letzten Meter gleiten
      sc.scrollTo({ top: to, behavior: 'smooth' });
    };
    sc.addEventListener('scroll', () => { this.lastTop = sc.scrollTop; heim(); }, { passive: true });
    place(); mess(); requestAnimationFrame(() => { place(); mess(); });
  },

  segment(r, i) {
    const S = AG.Save.state, P = S.path, E = AG.Expedition, per = AG.PATH_PER, run = E.run();
    const first = i * per + 1, open = P.reached >= first, pts = this.route(r.id), cur = this.current();
    const done = n => n < P.reached, poly = a => a.map(([x, y]) => `${x},${y}`).join(' ');
    const reachedK = Math.max(0, Math.min(per, P.reached - first + 1));   // bis hierhin leuchtet der Weg
    const leader = (run ? run.trupp : E.trupp())[0];
    const nodes = pts.map(([x, y], j) => {
      const n = first + j, st = AG.stage(n), d = done(n), now = n === cur, sel = n === this.sel;
      const cls = [d ? 'done' : now ? 'now' : 'next', st.kind, sel ? 'sel' : ''].join(' ');
      const pool = E.pool(r.id), boss = st.kind === 'boss' && pool.boss;
      const inner = boss ? `<img src="assets/units/${boss}_idle.webp" alt="">` : st.kind === 'guard' ? AG.icon('i-skull', 'sk') : `<b>${n}</b>`;
      const stars = d ? `<span class="pm-st">${[0, 1, 2].map(k => `<i class="${k < (P.stars[n] || 0) ? 'on' : ''}">★</i>`).join('')}</span>` : '';
      const lab = st.kind === 'boss' ? `<span class="pm-lab top">${st.name}</span>` : st.kind === 'guard' ? '<span class="pm-lab">Harte Stelle</span>' : '';
      return `<button class="pm-n ${cls}" data-n="${n}" style="left:${x}%;top:${y}%" aria-label="Stufe ${n}">
        ${now && leader ? `<span class="pm-party ${(pts[j + 1] || pts[j - 1] || [0])[0] > x ? 'l' : ''}" style="--c:${AG.HEROES[leader].color}">${AG.face(leader)}</span>` : ''}<span class="pm-md">${inner}</span>${stars}${lab}</button>`;
    }).join('');
    const got = E.starsIn(r.id), ch = E.chests(r.id), ready = E.CHEST_AT.some((need, k) => got >= need && !ch[k]);
    const bg = this.BG[r.id] ? `<img class="pm-img" src="${this.BG[r.id]}" alt="">`
      : `<div class="pm-fill" style="--t:${this.TINT[r.id] || '#5a6a4a'};--x:${r.x}%;--y:${r.y}%"></div>`;
    return `<section class="pm-seg ${open ? '' : 'locked'}" data-reg="${r.id}">
      ${bg}
      <svg class="pm-road" viewBox="0 0 100 100" preserveAspectRatio="none">
        <polyline class="bed" points="${poly(pts)}"/>
        ${reachedK > 1 ? `<polyline class="lit" points="${poly(pts.slice(0, reachedK))}"/>` : ''}
        ${reachedK < per ? `<polyline class="dim" points="${poly(pts.slice(Math.max(0, reachedK - 1)))}"/>` : ''}
      </svg>
      ${nodes}
      <div class="pm-banner ${open ? '' : 'locked'}">
        <span class="pm-bside">${open ? `<b>${r.act}</b>` : AG.icon('i-lock')}</span>
        <span class="pm-btx"><small>Akt ${r.act} · Stufe ${first}–${first + per - 1}</small><b>${r.name}</b></span>
        <button class="pm-bside pm-chest ${ready ? 'ready' : ''}" data-chest="${r.id}" aria-label="Sternentruhen">${AG.icon('i-chest')}<small>${got}/30</small></button>
      </div>
    </section>`;
  },

  pick(n) {
    const S = AG.Save.state, run = AG.Expedition.run();
    if (run && n !== run.stage) return AG.UI.toast(`Erst die Expedition auf Stufe ${run.stage} beenden oder abbrechen.`, '', 'i-map');
    if (n > S.path.reached) return AG.UI.toast(`Schaffe zuerst Stufe ${n - 1}.`, '', 'i-lock');
    this.sel = n;
    this.root.querySelectorAll('.pm-n.sel').forEach(b => b.classList.remove('sel'));
    const b = this.root.querySelector(`[data-n="${n}"]`); b.classList.add('sel');
    this.panel();
  },

  /* Gegner der Stufe: beim Boss zuerst der Boss, bei der harten Stelle der Wächter */
  foes(st) {
    const pool = AG.Expedition.pool(st.region.id, st.k), fa = AG.Expedition.finalAffix(st.n);
    // neue Bewohner des Gebiets zuerst, damit man sie in der Vorschau sieht
    let list = [...pool.foes.filter(k => !pool.base.includes(k)), ...pool.base];
    if (st.kind === 'boss' && pool.boss) list.unshift(pool.boss);
    if (st.kind === 'guard' && st.region.echoes) list = [...AG.Expedition.echoesFor(st), ...list];
    else if (st.kind === 'guard') { const lead = [...pool.base].sort((a, b) => AG.COMBAT[b].hp - AG.COMBAT[a].hp)[0]; list = [lead, ...list.filter(k => k !== lead)]; }
    if (fa.champ) list = [fa.champ, ...list.filter(k => k !== fa.champ)];   // der Champion des Schlusskampfs vorn
    return list.slice(0, 3);
  },

  /* Vor dem Aufbruch: Tränke aus dem Regal mitnehmen */
  potPop(n) {
    const A = AG.ALCH.st(), max = AG.ALCH.take(AG.Save.state.buildings.alchemie);
    let sel = A.shelf.map((_, i) => i).slice(0, max);
    const s = AG.UI.sheet('<div class="mx-pop-in al-pick"></div>', { center: true, cls: 'mx-pop' }), box = s.el.querySelector('.al-pick');
    const draw = () => {
      box.innerHTML = `<h3>Tränke mitnehmen</h3>
        <p class="sm-note">${max > 1 ? `Wähle bis zu ${max} Tränke aus dem Regal. Sie wirken` : 'Wähle einen Trank aus dem Regal. Er wirkt'} die ganze Expedition.</p>
        <div class="al-pick-l">${A.shelf.map((id, i) => { const P = AG.POTIONS[id], on = sel.includes(i);
          return `<button class="al-pk ${on ? 'on' : ''}" data-i="${i}" style="--pc:${P.color}"><span class="mx-slot">${AG.potionIcon(id)}</span>
            <span class="al-pk-tx"><b>${P.name}</b><small>${P.text}</small></span><i class="al-ck">${on ? '✓' : ''}</i></button>`; }).join('')}</div>
        <div class="mx-row"><button class="mx-btn wood" data-a="x">Zurück</button>
          <button class="mx-btn gold" data-a="go">${sel.length ? 'Aufbrechen' : 'Ohne Trank'}</button></div>`;
      box.querySelectorAll('[data-i]').forEach(el => el.onclick = () => {
        const i = +el.dataset.i;
        if (sel.includes(i)) sel = sel.filter(x => x !== i);
        else { sel.push(i); if (sel.length > max) sel.shift(); }
        draw();
      });
      box.querySelector('[data-a=x]').onclick = s.close;
      box.querySelector('[data-a=go]').onclick = () => { s.close(); AG.Expedition.start(n, sel); };
    };
    draw();
  },

  panel() {
    const S = AG.Save.state, P = S.path, E = AG.Expedition, run = E.run(), n = this.sel, st = AG.stage(n);
    const box = this.root.querySelector('.pm-panel'), trupp = E.trupp(), stars = P.stars[n] || 0;
    const kind = st.kind === 'boss' ? ' · Boss' : st.kind === 'guard' ? ' · Harte Stelle' : '', aff = E.finalAffix(n).aff;
    box.innerHTML = `
      <div class="pp-top">
        <span class="pp-md ${st.kind}">${n}</span>
        <span class="pp-tx"><b>${st.name}</b><small>${st.region.name}${kind}</small>
          <small class="pp-rec"><span class="pp-stars">${[0, 1, 2].map(k => `<i class="${k < stars ? 'on' : ''}">★</i>`).join('')}</span><em data-v="rec">…</em></small></span>
        <span class="pp-foes">${this.foes(st).map(e => `<span class="${AG.COMBAT[e].boss ? 'boss' : ''}" data-foe="${e}"><img class="${AG.unitCls(e).trim()}" src="${AG.unitSrc(e)}" alt=""></span>`).join('')}${aff.length ? `<i class="pp-aff">${aff.map(a => AG.affixIcon(a)).join('')}</i>` : ''}</span>
      </div>
      <div class="pp-row">${run
        ? `${run.over ? '' : '<button class="mx-btn wood pp-quit" data-a="quit">Abbrechen</button>'}
           <button class="mx-btn gold" data-a="cont">${AG.icon('i-map')} Fortsetzen</button>`
        : `<button class="mx-btn wood pp-trupp" data-a="trupp">${trupp.slice(0, 3).map(k => `<span class="pp-face" style="--c:${AG.HEROES[k].color}">${AG.face(k)}</span>`).join('')}<small>${trupp.length}/${E.truppSize()}</small></button>
           <button class="mx-btn gold" data-a="go">${AG.icon('i-swords')} Aufbrechen</button>`}</div>`;
    const go = box.querySelector('[data-a=go]'), cont = box.querySelector('[data-a=cont]'), tb = box.querySelector('[data-a=trupp]');
    if (go) go.onclick = () => AG.ALCH.open() && AG.ALCH.st().shelf.length ? this.potPop(n) : E.start(n);
    if (cont) cont.onclick = () => AG.UI.view('expedition');
    const qt = box.querySelector('[data-a=quit]'); if (qt) qt.onclick = () => this.quitPop();
    if (tb) tb.onclick = () => this.truppPop();
    // lange Stufennamen passen etwas kleiner ganz in die Zeile (die Zeile bleibt gleich hoch)
    const nm = box.querySelector('.pp-tx b');
    for (let fs = 16.5; fs >= 14 && nm.scrollWidth > nm.clientWidth; fs -= 0.5) nm.style.fontSize = fs + 'px';
    const pf = box.querySelector('.pp-foes');
    pf.querySelectorAll('[data-foe]').forEach(e => e.onclick = v => { v.stopPropagation(); AG.UI.foeTip(e, e.dataset.foe, e.previousElementSibling ? [] : aff); });   // vorn steht der Anführer des Schlusskampfs
    pf.onclick = v => { const L = [...pf.querySelectorAll('[data-foe]')], ab = e => { const r = e.getBoundingClientRect(); return Math.abs(v.clientX - (r.left + r.right) / 2); }; L.sort((a, b) => ab(a) - ab(b))[0].click(); };   // knapp daneben zählt der nächste
    this.rec();
  },

  /* Einschätzung erst nach dem Aufbau rechnen, damit der Bildschirm sofort steht */
  rec() {
    clearTimeout(this._recT);
    const n = this.sel;
    this._recT = setTimeout(() => {
      const e = this.root && this.root.isConnected && this.root.querySelector('[data-v=rec]');
      if (!e || n !== this.sel) return;
      const run = AG.Expedition.run(), t = run ? run.trupp : AG.Expedition.trupp();
      // Einschätzung statt nackter Zahl: Ein typischer Lauf macht den Trupp unterwegs deutlich stärker (★★, Segen, Training)
      const lv = [['Gut machbar', 'ok'], ['Fordernd', 'mid'], ['Schwer', 'hard'], ['Sehr schwer', 'low']][AG.Battle.recPower(n, t).lv];
      e.textContent = lv[0]; e.className = lv[1];
    }, 60);
  },

  /* Expedition abbrechen: einmal fragen (und zeigen, was mit nach Hause kommt), dann gleich zurück auf die Karte */
  quitPop() {
    const E = AG.Expedition, r = E.run(); if (!r) return;
    const got = [r.gold ? `${AG.icon('i-coin')}<b>+${r.gold}</b>` : '', r.amber ? `${AG.icon('i-amber')}<b>+${r.amber}</b>` : '', r.items.length ? `${AG.icon('i-bag')}<b>+${r.items.length}</b>` : ''].filter(Boolean);
    const s = AG.UI.sheet(`<div class="mx-pop-in np"><h3 class="one">Expedition abbrechen?</h3>
      <p class="np-text">${got.length ? 'Deine Gruppe kehrt heim. Was sie gesammelt hat,<br>behältst du. Sterne gibt es dafür nicht.'
        : `Deine Gruppe kehrt heim.${E.untouched(r) && (r.pots || []).length ? `<br>${r.pots.length > 1 ? 'Deine Tränke kommen' : 'Dein Trank kommt'} zurück ins Regal.` : ''}`}</p>
      ${got.length ? `<div class="qt-got">${got.map(x => `<span>${x}</span>`).join('')}</div>` : ''}
      <div class="mx-row"><button class="mx-btn wood" data-a="x">Zurück</button><button class="mx-btn gold" data-a="go">Heimkehren</button></div></div>`, { center: true, cls: 'mx-pop np-pop' });
    s.el.querySelector('[data-a=x]').onclick = s.close;
    s.el.querySelector('[data-a=go]').onclick = () => { s.close(); E.quit(); AG.UI.toast('Deine Gruppe ist heimgekehrt.', 'good', 'i-village'); };
  },

  /* Trupp: wer auf die Expedition mitkommt (begegnet einem im Laden). Ist er voll, tippt man erst den Neuen an und dann den, der dafür bleibt. */
  truppPop() {
    const S = AG.Save.state, E = AG.Expedition, col = E.collection(), max = E.truppSize();
    const s = AG.UI.sheet('<div class="mx-pop-in tp"></div>', { center: true, cls: 'mx-pop', onClose: () => this.panel() });
    const box = s.el.querySelector('.mx-pop-in'), all = Object.keys(AG.HEROES);
    let inn = null;   // voller Trupp: dieser Held soll mit, jetzt fehlt noch, wer dafür bleibt
    const draw = () => {
      const t = E.trupp(), away = AG.GUILD.open() ? AG.GUILD.away() : [];
      if (inn && t.length < max) inn = null;
      const tile = k => {
        if (!k) return '<span class="tp-h none"></span>';
        const aw = away.includes(k), on = t.includes(k);
        return `<button class="tp-h ${on ? 'on' : ''} ${aw ? 'away' : ''} ${k === inn ? 'inn' : ''}" data-k="${k}" style="--c:${AG.HEROES[k].color}">
          <span class="tp-face">${AG.face(k)}</span><b>${AG.HEROES[k].name}</b><small>${aw ? 'Auftrag' : `Stufe ${S.heroes[k].level}`}</small></button>`;
      };
      box.innerHTML = `<h3>Dein Trupp · ${t.length}/${max}</h3>
        <p class="sy-hint tp-hint">${inn ? `<b>${AG.HEROES[inn].name}</b> soll mit – und wer bleibt dafür hier?<br>Tippe den Helden an.` : 'Nur diese Helden begegnen dir auf der Expedition im Laden. Mehr Plätze bringt die Gildenhalle.'}</p>
        <div class="tp-grid n5 ${inn ? 'swap' : ''}">${Array.from({ length: Math.ceil(all.length / 5) * 5 }, (_, i) => tile(col[i])).join('')}</div>
        <div class="mx-row one"><button class="mx-btn gold" data-a="ok">Fertig</button></div>`;
      box.querySelectorAll('[data-k]').forEach(b => AG.UI.hold(b, () => AG.UI.heroTip(b, b.dataset.k)));
      box.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        const k = b.dataset.k, tt = S.trupp;
        if (away.includes(k)) return AG.UI.toast(`${AG.HEROES[k].name} ist auf einem Gildenauftrag.`, '', AG.face(k));
        if (inn && tt.includes(k)) { tt[tt.indexOf(k)] = inn; inn = null; }
        else if (tt.includes(k)) { if (tt.length <= 3) return AG.UI.toast('Mindestens 3 Helden müssen mit.', '', 'i-heroes'); tt.splice(tt.indexOf(k), 1); }
        else if (tt.length >= max) { inn = inn === k ? null : k; return draw(); }
        else tt.push(k);
        AG.Save.write(); draw();
      });
      box.querySelector('[data-a=ok]').onclick = s.close;
    };
    draw();
  },

  /* Sternentruhen eines Gebiets */
  chestPop(id) {
    const E = AG.Expedition, r = AG.REGIONS.find(x => x.id === id);
    const s = AG.UI.sheet('<div class="mx-pop-in cp"></div>', { center: true, cls: 'mx-pop', onClose: () => { this.keep = true; this.keepTop = this.lastTop; AG.UI.rerender(); } });
    const box = s.el.querySelector('.mx-pop-in');
    const desc = w => [w.gold ? `${AG.icon('i-coin')}${w.gold}` : '', w.amber ? `${AG.icon('i-amber')}${w.amber}` : '', w.shards ? `${AG.icon('i-shard')}${w.shards}` : '',
      w.item ? `${w.item === 'epic' ? 'Epischer' : 'Seltener'} Gegenstand` : ''].filter(Boolean).join(' · ') + (w.master ? '<br><em>Titel „Meister“ · +10 % Gold hier</em>' : '');
    const draw = (msg) => {
      const got = E.starsIn(id), ch = E.chests(id);
      box.innerHTML = `<h3>Sternentruhen · ${r.name}</h3>
        <p class="sy-hint">Sterne gibt es für jede geschaffte Stufe: 3 ohne verlorenes Herz, 2 bei einem, sonst 1.</p>
        <div class="cp-bar"><i style="width:${Math.min(100, got / 30 * 100)}%"></i><b>★ ${got} / 30</b></div>
        <div class="cp-list">${E.CHEST_AT.map((need, k) => {
          const w = E.chestReward(id, k), can = got >= need && !ch[k];
          return `<div class="cp-row ${ch[k] ? 'open' : can ? 'ready' : ''}"><span class="cp-ic">${AG.icon('i-chest')}</span>
            <span class="cp-tx"><b>${need} Sterne</b><small>${desc(w)}</small></span>
            <button class="cp-btn" data-k="${k}" ${ch[k] ? 'disabled' : AG.UI.no(can ? '' : `Dir fehlen in diesem Gebiet noch <b>${need - got}\u00a0${need - got === 1 ? 'Stern' : 'Sterne'}</b>.`)}>${ch[k] ? '✓ Offen' : can ? 'Öffnen' : `★ ${got}/${need}`}</button></div>`;
        }).join('')}</div>
        ${msg ? `<p class="cp-msg">${msg}</p>` : '<p class="cp-msg"></p>'}
        <div class="mx-row one"><button class="mx-btn wood" data-a="x">Schließen</button></div>`;
      box.querySelectorAll('.cp-btn:not([disabled]):not([aria-disabled])').forEach(b => b.onclick = () => {
        const S = AG.Save.state, held = { gold: S.gold, amber: S.amber }, k = +b.dataset.k;
        const out = E.openChest(id, k); if (!out) return;
        AG.UI.held = held; AG.UI.refreshTop(); AG.UI.badges && AG.UI.badges();
        const msg = 'Erhalten: ' + [out.gold ? `${AG.icon('i-coin')}${out.gold}` : '', out.amber ? `${AG.icon('i-amber')}${out.amber}` : '', out.shards ? `${AG.icon('i-shard')}${out.shards}` : '', out.item ? AG.ITEMS[out.item].name : ''].filter(Boolean).join(' · ')
          + (out.master ? ` · Titel „Meister von ${r.name}“` : '');
        // Truhe springt auf wie bei den Tagesaufgaben
        const extra = [out.gold && out.item ? `<span>+${out.gold} ${AG.icon('i-coin')} Gold</span>` : '', out.shards ? `<span>+${out.shards} ${AG.icon('i-shard')} Sternsplitter</span>` : '', out.master ? `<span>Titel „Meister von ${r.name}“</span>` : ''].filter(Boolean);
        AG.Screens.village.chest(box, { item: out.item, uid: out.uid }, s, () => draw(msg), {
          kicker: `Sternentruhe · ${E.CHEST_AT[k]} Sterne`, title: r.name,
          icon: AG.icon(out.amber ? 'i-amber' : 'i-coin'), name: out.amber ? `+${out.amber} Bernstein` : `+${out.gold} Gold`,
          extra: extra.length ? `<div class="ch-amber">${extra.join(' · ')}</div>` : '' });
      });
      box.querySelector('[data-a=x]').onclick = s.close;
    };
    draw();
  }
};
