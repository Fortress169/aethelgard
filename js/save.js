/* Spielstand: localStorage + Export/Import */
(function () {
  const KEY = 'aethelgard.save';
  const OWN = 'aethelgard.save.own';   // der eigene Spielstand, solange ein Probe-Spielstand geladen ist
  const SAVE_VERSION = 2;
  const START = ['bram', 'pippa', 'lyra', 'kael'];

  function heroesFresh() {
    const h = {};
    Object.keys(AG.HEROES).forEach(id => { h[id] = { unlocked: START.includes(id), level: 1, gear: {} }; });
    return h;
  }

  function fresh() {
    return {
      v: SAVE_VERSION,
      gold: 450,
      amber: 3,
      heroes: heroesFresh(),
      buildings: { gildenhalle: 1, schmiede: 1, alchemie: 1, sattlerei: 0 },
      bag: [
        { uid: 1, id: 'eichenklinge' }, { uid: 2, id: 'rindenschild' },
        { uid: 4, id: 'runenring' }
      ],
      nextUid: 8,
      regions: { fluesterwald: { unlocked: true, cleared: false } },
      path: { reached: 1, stars: {}, chests: {} },
      settings: { speed: 1 },
      tut: { seen: {} },
      alch: { brew: null, shelf: [] },
      chal: { day: '', won: {}, loss: {} },
      shards: 0, shardBack: 1,
      unl: {},
      pk: { b1: 1 }
    };
  }

  /* Probe-Spielstand: so, wie man beim ersten Durchspielen vor einer Stufe des Flüsterwalds steht (AG.MUSTER) – dieselben Helden,
     Heldenstufen und Gebäude, alles davor geschafft und schon einmal gesehen. Zum Ausprobieren, ohne den eigenen Spielstand
     anzutasten (der liegt so lange unter OWN). Bis Stufe 14: Hinter dem Flüsterwald (ab 11) sind die fünf Helden auf Heldenstufe 6 und
     tragen, was bis dahin üblicherweise an Beute zusammenkommt; auf 14 sind die Rezepte noch alle zu entdecken. */
  const PROBE = { MAX: 14, LV: 6, GEAR: { bram: ['eichenklinge', 'rindenschild'], kael: ['mondsichel', 'gluecksmuenze'], lyra: ['gluehstab', 'mondtropfen'], pippa: ['kraeuterfibel'], elowen: ['weidenbogen', 'wolfszahn'] } };
  function probeState(stage) {
    const N = Math.max(3, Math.min(PROBE.MAX, Math.round(stage) || 10)), s = fresh(), M = AG.MUSTER, late = N > 10, [lv0, schm, alch, sat0] = M.at(N);
    const lv = late ? lv0.map(() => PROBE.LV) : lv0, sat = late ? AG.PACK.MIN_STAGE.reduce((a, min, i) => N >= min ? i : a, 0) : sat0;
    M.ids.slice(0, lv.length).forEach((id, j) => { s.heroes[id].unlocked = true; s.heroes[id].level = lv[j]; });
    s.buildings = { gildenhalle: M.gilde(N), schmiede: schm, alchemie: alch, sattlerei: sat };
    s.gold = 300; s.bag = []; s.probe = N;
    if (late) Object.keys(PROBE.GEAR).forEach(h => PROBE.GEAR[h].forEach(id => { const uid = s.nextUid++, sl = AG.slotsFor(h, id).find(x => s.heroes[h].gear[x] == null); s.bag.push({ uid, id }); s.heroes[h].gear[sl] = uid; }));
    s.path.reached = N; for (let k = 1; k < N; k++) s.path.stars[k] = 2;
    AG.UNLOCKS.forEach(u => { if (u.at < N) s.unl[u.id] = 1; });
    // Einführungen: alles, was vor dieser Stufe schon vorkam
    const seen = s.tut.seen; s.tut.done = 1;
    ['heroes', 'loot', 'map', 'hero', 'pos', 'forge', 'village', 'prep', 'shop', 'rk'].forEach(k => { seen[k] = 1; });
    AG.pathRegions().forEach((R, i) => { const at = i * AG.PATH_PER;
      if (N > at) s.regions[R.id] = { unlocked: true, cleared: N > at + AG.PATH_PER };
      [R.plans, R.elitePlans].forEach(m => Object.keys(m || {}).forEach(k => { if (at + +k < N) seen['plan_' + m[k]] = 1; }));
      Object.keys(R.bigs || {}).forEach(k => { if (at + +k < N) { seen.big = 1; seen['big_' + R.bigs[k]] = 1; } }); });
    Object.keys(AG.FOE_ROLES).forEach(k => { if (AG.roleFirst(k) < N) seen['role_' + k] = 1; });
    // Rucksack: bekannt, Fundstücke früherer Stufen entdeckt
    s.pk = { b1: 1, open: 1, seen: 2, fs: {} }; if (N > AG.PACK.FIND_AT) seen.rkF = 1;
    Object.keys(AG.FINDS).forEach(id => { if (AG.FINDS[id].at < N && !AG.FINDS[id].mix) s.pk.fs[id] = 1; });
    return s;
  }

  function migrate(s) {
    const shardBack = !('shardBack' in s);   // alter Spielstand vor dem Aufstieg
    // spätere Versionen: hier Felder ergänzen
    // Wer schon gespielt hat, braucht keine Einführung mehr
    if (!s.tut) s.tut = { done: 1, seen: { heroes: 1, loot: 1 } };
    // v4: Pfad-Karte – befreite Gebiete zählen als geschafft (je 1 Stern), weiter geht es im ersten offenen Gebiet
    if (!s.path) {
      const P = s.path = { reached: 1, stars: {}, chests: {} };
      AG.pathRegions().forEach((r, i) => {
        if (!(s.regions && s.regions[r.id] && s.regions[r.id].cleared) || P.reached !== i * AG.PATH_PER + 1) return;
        for (let k = 1; k <= AG.PATH_PER; k++) P.stars[i * AG.PATH_PER + k] = 1;
        P.reached = Math.min(AG.stageCount() + 1, (i + 1) * AG.PATH_PER + 1);
      });
      // laufende Expedition von früher: endet wie damals mit dem Boss des Gebiets
      if (s.run && !s.run.stage) s.run.stage = (AG.pathRegions().findIndex(r => r.id === s.run.region) + 1) * AG.PATH_PER;
    }
    // v0.9.63: schrittweise Freischaltung – was nach dem Fortschritt schon offen ist, gilt als gesehen (keine Karten nachträglich)
    if (!s.unl) { s.unl = {}; const at = (s.path && s.path.reached) || 1; AG.UNLOCKS.forEach(u => { if (at >= u.at) s.unl[u.id] = 1; }); }
    // Altlasten: Ton-Schalter gibt es nicht mehr, Anlegedatum wurde nie gelesen
    if (s.settings) { delete s.settings.music; delete s.settings.sfx; }
    delete s.created;
    // v0.9.99 (Paket B): der Waldschatz. Wer die Stufe 5 hinter sich hat, kennt die sieben alten Fundstücke schon (Sammelalbum, keine
    // Marke „Neu“). Wer schon über Stufe 9 hinaus ist, bekommt die Karte „Verschmelzen“ nicht nachträglich auf der Karte, sondern im
    // Laden, sobald dort zum ersten Mal zwei gleiche Fundstücke nebeneinander liegen.
    if (!(s.pk && s.pk.b1)) {
      const at = (s.path && s.path.reached) || 1, K = s.pk = s.pk || {};
      if (at > AG.PACK.FIND_AT) { K.fs = K.fs || {}; Object.keys(AG.FINDS).forEach(id => { if (AG.FINDS[id].at <= AG.PACK.FIND_AT) K.fs[id] = 1; }); }
      if (at > AG.PACK.MERGE_AT) K.mwait = 1;
      K.b1 = 1;
    }
    const base = fresh();
    // v0.9.93: Rucksack – bestehende Spielstände bekommen die Sattlerei so weit ausgebaut, wie es zu ihrer erreichten Stufe passt
    if (s.buildings && s.buildings.sattlerei == null) {
      const at = (s.path && s.path.reached) || 1;
      s.buildings.sattlerei = AG.PACK.MIN_STAGE.reduce((lv, min, i) => at >= min ? i : lv, 0);
    }
    for (const k in base) if (!(k in s)) s[k] = base[k];
    // v2: Sammlung mit allen Helden, Sterne gibt es nur noch in der Expedition
    Object.keys(AG.HEROES).forEach(id => { if (!s.heroes[id]) s.heroes[id] = { unlocked: START.includes(id), level: 1, gear: {} }; });
    Object.values(s.heroes).forEach(h => { delete h.stars; });
    // v3: fünf Ausrüstungsplätze – Helme und Stiefel lagen früher im Rüstungsplatz
    Object.values(s.heroes).forEach(h => {
      const g = h.gear || (h.gear = {}), b = g.armor != null && (s.bag || []).find(x => x.uid === g.armor), I = b && AG.ITEMS[b.id];
      if (I && I.type !== 'armor') { delete g.armor; if (!g[I.type]) g[I.type] = b.uid; }
    });
    // v4: Klassen und zwei Hände – Schild und Foliant wandern in die Nebenhand, Unpassendes kommt zurück in die Tasche
    Object.keys(s.heroes).forEach(id => {
      const g = s.heroes[id].gear || (s.heroes[id].gear = {}), it = u => u != null && (s.bag || []).find(x => x.uid === u);
      if (!AG.HEROES[id]) return;
      for (const sl of Object.keys(g)) {
        const b = it(g[sl]); if (!b || !AG.ITEMS[b.id]) { delete g[sl]; continue; }
        const ok = AG.slotsFor(id, b.id);
        if (ok.includes(sl)) continue;
        delete g[sl];
        if (sl !== 'weapon' && ok.includes('offhand') && g.offhand == null) g.offhand = b.uid;
      }
      const w = it(g.weapon);
      if (w && AG.twoHand(w.id) && g.offhand != null) delete g.offhand;
    });
    // v5: Aufstieg – Sternsplitter für schon befreite Gebiete und geöffnete Sternentruhen nachreichen (einmal)
    if (shardBack) {
      let n = 0;
      AG.pathRegions().forEach(r => {
        if (s.regions && s.regions[r.id] && s.regions[r.id].cleared) n += 3;
        ((s.path && s.path.chests[r.id]) || []).forEach((o, k) => { if (o) n += [2, 3, 5][k]; });
      });
      s.shards = (s.shards || 0) + n; s.shardBack = 1;
    }
    s.v = SAVE_VERSION;
    return s;
  }

  AG.Save = {
    state: null,
    exists() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } },
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        this.state = raw ? migrate(JSON.parse(raw)) : null;
      } catch (e) { this.state = null; }
      return this.state;
    },
    newGame() { this.state = fresh(); this.write(); return this.state; },
    write() {
      if (!this.state) return;
      this.state.saved = Date.now();
      try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (e) { console.warn('Speichern fehlgeschlagen', e); }
    },
    exportCode() { return btoa(unescape(encodeURIComponent(JSON.stringify(this.state)))); },
    importCode(code) {
      let txt = code.trim();
      if (!txt.startsWith('{')) txt = decodeURIComponent(escape(atob(txt)));
      const s = JSON.parse(txt);
      if (!s || typeof s !== 'object' || !s.heroes) throw new Error('Kein gültiger Spielstand');
      this.state = migrate(s); this.write();
    },
    reset() { try { localStorage.removeItem(KEY); } catch (e) {} this.state = null; },
    /* Probe-Spielstand laden; der eigene Spielstand wird beim ersten Mal beiseitegelegt und bleibt unberührt */
    hasOwn() { try { return localStorage.getItem(OWN) != null; } catch (e) { return false; } },
    probe(stage) {
      try {
        if (!this.hasOwn()) { if (this.state && !this.state.probe) this.write(); localStorage.setItem(OWN, localStorage.getItem(KEY) || ''); }
        if (!this.hasOwn()) return false;   // ohne gesicherten eigenen Spielstand wird nichts überschrieben
      } catch (e) { return false; }
      this.state = probeState(stage); this.write(); return true;
    },
    /* zurück zum eigenen Spielstand (gab es keinen, ist danach wieder alles leer) */
    unprobe() {
      if (!this.hasOwn()) return false;
      try { const raw = localStorage.getItem(OWN); if (raw) localStorage.setItem(KEY, raw); else localStorage.removeItem(KEY); localStorage.removeItem(OWN); } catch (e) { return false; }
      this.load(); return true;
    }
  };
})();
