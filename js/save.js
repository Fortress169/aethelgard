/* Spielstand: localStorage + Export/Import */
(function () {
  const KEY = 'aethelgard.save';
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
    reset() { try { localStorage.removeItem(KEY); } catch (e) {} this.state = null; }
  };
})();
