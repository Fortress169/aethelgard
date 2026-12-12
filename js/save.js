/* Spielstand: localStorage + Export/Import */
(function () {
  const KEY = 'aethelgard.save';
  const SAVE_VERSION = 1;

  function fresh() {
    return {
      v: SAVE_VERSION,
      created: Date.now(),
      gold: 450,
      amber: 3,
      heroes: {
        bram:  { unlocked: true, level: 1, stars: 1, gear: {} },
        lyra:  { unlocked: true, level: 1, stars: 1, gear: {} },
        pippa: { unlocked: true, level: 1, stars: 1, gear: {} },
        kael:  { unlocked: true, level: 1, stars: 1, gear: {} }
      },
      buildings: { gildenhalle: 1, schmiede: 1, alchemie: 1 },
      bag: [
        { uid: 1, id: 'eichenklinge' }, { uid: 2, id: 'rindenschild' }, { uid: 3, id: 'sternenstab' },
        { uid: 4, id: 'runenring' }, { uid: 5, id: 'bernsteinamulett' },
        { uid: 6, id: 'sporentrank', qty: 3 }, { uid: 7, id: 'mondkraut', qty: 5 }
      ],
      nextUid: 8,
      regions: { fluesterwald: { unlocked: true, cleared: false } },
      settings: { music: true, sfx: true, speed: 1 }
    };
  }

  function migrate(s) {
    // spätere Versionen: hier Felder ergänzen
    const base = fresh();
    for (const k in base) if (!(k in s)) s[k] = base[k];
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
