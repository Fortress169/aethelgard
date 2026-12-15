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
      created: Date.now(),
      gold: 450,
      amber: 3,
      heroes: heroesFresh(),
      buildings: { gildenhalle: 1, schmiede: 1, alchemie: 1 },
      bag: [
        { uid: 1, id: 'eichenklinge' }, { uid: 2, id: 'rindenschild' },
        { uid: 4, id: 'runenring' },
        { uid: 6, id: 'sporentrank', qty: 3 }, { uid: 7, id: 'mondkraut', qty: 5 }
      ],
      nextUid: 8,
      regions: { fluesterwald: { unlocked: true, cleared: false } },
      settings: { music: true, sfx: true, speed: 1 },
      tut: { seen: {} }
    };
  }

  function migrate(s) {
    // spätere Versionen: hier Felder ergänzen
    // Wer schon gespielt hat, braucht keine Einführung mehr
    if (!s.tut) s.tut = { done: 1, seen: { heroes: 1, loot: 1 } };
    const base = fresh();
    for (const k in base) if (!(k in s)) s[k] = base[k];
    // v2: Sammlung mit allen Helden, Sterne gibt es nur noch in der Expedition
    Object.keys(AG.HEROES).forEach(id => { if (!s.heroes[id]) s.heroes[id] = { unlocked: START.includes(id), level: 1, gear: {} }; });
    Object.values(s.heroes).forEach(h => { delete h.stars; });
    // v3: fünf Ausrüstungsplätze – Helme und Stiefel lagen früher im Rüstungsplatz
    Object.values(s.heroes).forEach(h => {
      const g = h.gear || (h.gear = {}), b = g.armor != null && (s.bag || []).find(x => x.uid === g.armor), I = b && AG.ITEMS[b.id];
      if (I && I.type !== 'armor') { delete g.armor; if (!g[I.type]) g[I.type] = b.uid; }
    });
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
