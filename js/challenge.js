/* Tägliche Herausforderung: feste Truppe, feste Gegner – jeden Tag neu, beliebig oft versuchbar.
   Die Aufgaben liegen fertig in AG.CHALLENGES (vorab erzeugt und vom Löser geprüft: jede ist sicher lösbar).
   Eine laufende Prüfung ist eine kurze Expedition (S.run mit daily = 'n' | 'h'); eine echte Expedition wartet solange in S.runHold. */
(function () {
  const MODES = {
    n: { name: 'Anspruchsvoll', short: 'Anspruchsvoll', icon: 'i-swords' },
    h: { name: 'Schwer', short: 'Schwer', icon: 'i-skull' }
  };
  const ROW = { 4: 'vorne', 5: 'in der Mitte', 6: 'hinten' };
  const HINT_AT = [3, 6];   // nach so vielen Niederlagen: Tipp, dann die ganze Lösung

  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayNo = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);

  AG.Challenge = {
    BG: 'path_mondruinen.webp',
    MODES, OPEN_AT: 11,   // nach dem ersten Gebietsboss (Stufe 10)

    open() { return AG.Save.state.path.reached >= this.OPEN_AT; },
    today() { return dayKey(new Date()); },
    /* Stand des Tages: wer gewonnen hat und wie oft verloren wurde – um Mitternacht frisch */
    st() {
      const S = AG.Save.state, c = S.chal || (S.chal = { day: '', won: {}, loss: {} });
      if (c.day !== this.today()) { c.day = this.today(); c.won = {}; c.loss = {}; AG.Save.write(); }
      return c;
    },
    /* Aufgabe des Tages (der Vorrat läuft reihum) */
    spec(mode, d = new Date()) { const L = AG.CHALLENGES[mode]; return L[((dayNo(d) * 7 + (mode === 'h' ? 3 : 0)) % L.length + L.length) % L.length]; },
    won(mode) { return !!this.st().won[mode]; },
    ready() { return this.open() && !(this.won('n') && this.won('h')); },

    /* Belohnung für den ersten Sieg des Tages */
    reward(mode) {
      const S = AG.Save.state, a = AG.pathRegions().filter(r => (S.regions[r.id] || {}).cleared).length;
      return mode === 'n' ? { gold: 100 + 40 * a, item: 1, shards: 1 } : { amber: 2 + Math.ceil(a / 2), shards: 3 };
    },

    running() { const r = AG.Save.state.run; return r && r.daily ? r : null; },

    start(mode) {
      const S = AG.Save.state, c = this.spec(mode);
      if (S.run && !S.run.daily) S.runHold = S.run;
      const fix = {};
      c.h.forEach(([id, lv, , items]) => { fix[id] = { lv, items: items.map(i => ({ id: i })) }; });
      const n = c.f.length;
      const floors = c.f.map((f, i) => [{ id: i, f: i, sec: 0, step: i, t: i === n - 1 ? 'boss' : 'fight', x: 0.5, next: i < n - 1 ? [i + 1] : [],
        fight: { name: f.n, boss: i === n - 1, elite: false, scale: f.s, mul: 1, foes: f.foes, aff: [], call: f.call || null,
          reward: { gold: 0, coins: mode === 'h' ? 5 : 0, amber: 0 } } }]);
      const r = S.run = { v: 2, daily: mode, day: this.today(), region: 'fluesterwald', stage: 0, floors, at: null, done: [], lost: [], lostHearts: 0,
        hearts: mode === 'h' ? 3 : 0, maxHearts: mode === 'h' ? 3 : 0, coins: mode === 'h' ? c.coins : 0, blessings: [], pots: [], gold: 0, amber: 0, items: [],
        phase: 'map', fix, team: c.team };
      if (mode === 'h') AG.Expedition.initArmy(r, c.h.map(x => x[0]));
      else {
        r.trupp = c.h.map(x => x[0]); r.nextU = 1; r.free = 0; r.recruit = false; r.shop = [];
        r.army = c.h.map(([id, , st]) => ({ u: r.nextU++, id, st, at: null }));
      }
      AG.Save.write();
      AG.UI.view('expedition');
    },

    /* Prüfung verlassen: eine wartende Expedition kommt zurück */
    leave() {
      const S = AG.Save.state;
      if (!S.run || !S.run.daily) return;
      if (S.runHold) { S.run = S.runHold; delete S.runHold; } else delete S.run;
      AG.Save.write();
    },

    /* Werte eines Helden in der Prüfung: feste Stufe und Ausrüstung, keine Dorf-Boni */
    stats(a) { const r = this.running(), F = r.fix[a.id]; return AG.calcStats(a.id, F.lv, a.st, F.items); },

    /* Laden der schweren Prüfung: die Helden der Lösung kommen sicher vor (mindestens zwei Angebote je Wurf) */
    rollShop(r) {
      const c = this.spec('h', this.dayOf(r)), need = c.sol.ids, pick = a => a[Math.floor(Math.random() * a.length)];
      const s = Array.from({ length: 4 }, () => pick(r.trupp));
      const k = s.filter(id => need.includes(id)).length;
      for (let i = 0; i < 2 - k; i++) { const j = s.findIndex(id => !need.includes(id)); if (j >= 0) s[j] = pick(need); }
      return s;
    },
    dayOf(r) { const [y, m, d] = r.day.split('-').map(Number); return new Date(y, m - 1, d); },
    fillShop(r, keep) {
      const fresh = this.rollShop(r);
      r.shop = keep ? r.shop.map((id, i) => id || fresh[i]) : fresh;
    },

    /* Niederlage zählen; liefert den Tipp, sobald es einen gibt */
    lost(mode) { const c = this.st(); c.loss[mode] = (c.loss[mode] || 0) + 1; AG.Save.write(); },
    hint(mode, fightIdx) {
      const n = this.st().loss[mode] || 0;
      if (n < HINT_AT[0]) return '';
      const c = this.spec(mode, this.dayOf(this.running() || { day: this.today() }));
      const name = id => AG.HEROES[id].name, full = n >= HINT_AT[1];
      if (mode === 'n') {
        const sol = c.sol[Math.min(fightIdx, c.sol.length - 1)];
        if (!full) {
          const lead = sol.slice().sort((a, b) => a[1] - b[1])[0];
          return `<b>Tipp:</b> Nimm ${name(sol[0][0])} und ${name(sol[1][0])} mit. ${name(lead[0])} steht ${ROW[lead[1]]}.`;
        }
        const side = c => c === 0 ? ' (ganz links)' : c === 4 ? ' (ganz rechts)' : '';
        const g = [4, 5, 6].map(rw => { const hs = sol.filter(x => x[1] === rw).sort((a, b) => a[2] - b[2]).map(x => name(x[0]) + side(x[2]));
          return hs.length ? `${ROW[rw][0].toUpperCase() + ROW[rw].slice(1)}: ${hs.join(', ')}` : ''; }).filter(Boolean);
        return `<b>Lösungsweg:</b> ${g.join(' · ')}.`;
      }
      const ids = c.sol.ids;
      if (!full) return `<b>Tipp:</b> Setz auf ${name(ids[0])} und ${name(ids[1])} – und verschmelze sie zu ★★.`;
      return `<b>Lösungsweg:</b> Kaufe ${ids.map(name).join(', ')} und bring die ersten zwei auf ★★. Verteidiger nach vorne, Fernkampf nach hinten.`;
    },

    /* Sternsplitter (bis es ein gemaltes Symbol gibt) */
    shardIcon() {
      return '<svg class="ic shard" viewBox="0 0 24 24"><path d="M12 1.5l2.6 6.3 6.9.6-5.2 4.6 1.6 6.8L12 16.2 6.1 19.8l1.6-6.8L2.5 8.4l6.9-.6z" fill="#8fb8ff" stroke="#2f4f9e" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 1.5l-1.2 9.2L12 16.2l5.8-3.6z" fill="#d8e6ff" opacity=".8"/></svg>';
    },
    /* bis Mitternacht */
    left() { const d = new Date(), m = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d, h = Math.floor(m / 3600000);
      return h ? `${h} Std.` : `${Math.max(1, Math.ceil(m / 60000))} Min.`; },

    /* Auswahl auf der Karte: beide Prüfungen des Tages */
    pop() {
      const S = AG.Save.state, c = this.st();
      const s = AG.UI.sheet('<div class="mx-pop-in dc"></div>', { center: true, cls: 'mx-pop' });
      const box = s.el.querySelector('.mx-pop-in');
      const rw = m => { const w = this.reward(m); return [w.gold ? `<span>${AG.icon('i-coin')}<b>${w.gold}</b></span>` : '', w.amber ? `<span>${AG.icon('i-amber')}<b>${w.amber}</b></span>` : '',
        w.item ? `<span>${AG.icon('i-bag')}<b>Gegenstand</b></span>` : '', `<span>${this.shardIcon()}<b>${w.shards}</b></span>`].join(''); };
      const card = m => {
        const sp = this.spec(m), M = MODES[m], done = this.won(m), ids = sp.h.map(x => x[0]);
        return `<div class="dc-card ${m}${done ? ' done' : ''}">
          <div class="dc-top"><b>${M.name}</b><small>${m === 'n' ? `${ids.length} Helden · ${sp.team} aufs Feld · ${sp.f.length} Kämpfe` : `${ids.length} Helden im Laden · ${sp.f.length} Kämpfe · 3 Herzen`}</small></div>
          <p class="dc-tx">${m === 'n' ? 'Wähle die richtigen fünf und stell sie klug auf.' : 'Heuere klug an, verschmelze und schlag den Boss.'}</p>
          <div class="dc-faces">${ids.map(id => `<span class="pp-face" style="--c:${AG.HEROES[id].color}">${AG.face(id)}</span>`).join('')}</div>
          <div class="dc-foot"><span class="dc-rw">${done ? '<em>✓ Heute geschafft</em>' : rw(m)}</span><button class="mx-btn gold" data-m="${m}">${done ? 'Nochmal' : 'Starten'}</button></div>
        </div>`;
      };
      box.innerHTML = `<h3>Tagesprüfung</h3>
        <p class="sy-hint">Feste Helden, feste Gegner – jede Aufgabe ist lösbar. Versuche, so oft du willst. Neue Aufgaben in ${this.left()}</p>
        <div class="dc-cards">${card('n')}${card('h')}</div>
        <div class="dc-shards">${this.shardIcon()}<span>Sternsplitter: <b>${S.shards || 0}</b></span><small>Bald in der Sternwarte einsetzbar</small></div>
        <div class="mx-row one"><button class="mx-btn wood" data-a="x">Schließen</button></div>`;
      box.querySelector('[data-a=x]').onclick = s.close;
      box.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
        const S = AG.Save.state;
        if (S.run && !S.run.daily && S.run.phase !== 'map') return AG.UI.toast('Beende zuerst den laufenden Kampf deiner Expedition.');
        s.close(); this.start(b.dataset.m);
      });
    },

    /* Letzter Kampf gewonnen: Prüfung bestanden, beim ersten Sieg des Tages gibt es die Belohnung */
    finish() {
      const S = AG.Save.state, r = this.running(), c = this.st(), mode = r.daily;
      r.over = 'win';
      if (c.won[mode] || r.day !== this.today()) { r.paid = null; AG.Save.write(); return; }
      const w = this.reward(mode), out = { gold: w.gold || 0, amber: w.amber || 0, shards: w.shards || 0, item: null };
      S.gold += out.gold; S.amber += out.amber; S.shards = (S.shards || 0) + out.shards;
      if (w.item) {
        const ids = AG.lootPool(Math.random() < 0.4 ? 'epic' : 'rare', true);
        out.item = ids[Math.floor(Math.random() * ids.length)]; AG.addItem(out.item);
      }
      c.won[mode] = 1; r.paid = out;
      AG.Save.write();
    }
  };
})();
