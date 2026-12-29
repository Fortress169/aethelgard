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
      settings: { tempo: 1 },
      tut: { seen: {}, kasse: 1 },   // kasse: Der Hinweis auf die Dorfkasse steht noch aus (js/tutorial.js)
      alch: { brew: null, shelf: [] },
      chal: { day: '', won: {}, loss: {} },
      shards: 0, shardBack: 1,
      unl: { kasse: 1 }, till: Date.now() - 2 * 3600000,   // die Dorfkasse ist von Anfang an offen, zwei Stunden Gold liegen schon bereit
      ex: 0, gx: 0,
      pk: { b1: 1, gr: 1 }
    };
  }

  /* Probe-Spielstand: so, wie ein typischer Spieler beim ersten Durchspielen vor einer Stufe steht (AG.MUSTER) – Helden, Heldenstufen,
     Gebäude, Ausrüstung am Leib und im Beutel, alles davor geschafft und schon einmal gesehen. Zum Ausprobieren, ohne den eigenen
     Spielstand anzutasten (der liegt so lange unter OWN). Bis Stufe 20. Die Rezepte sind dort noch alle zu entdecken. */
  const PROBE_MAX = 20;
  function probeState(stage) {
    const N = Math.max(3, Math.min(PROBE_MAX, Math.round(stage) || 10)), s = fresh(), M = AG.MUSTER, [lv, gilde, schm, alch, sat, rk] = M.at(N);
    M.ids.slice(0, lv.length).forEach((id, j) => { s.heroes[id].unlocked = true; s.heroes[id].level = lv[j]; if (rk) s.heroes[id].rank = rk[j]; });
    s.buildings = { gildenhalle: gilde, schmiede: schm, alchemie: alch, sattlerei: sat };
    s.gold = 300; s.probe = N; s.bag = [];
    const own = (id, plus) => { const b = { uid: s.nextUid++, id }; if (plus) b.plus = plus; s.bag.push(b); return b.uid; };
    M.gear(N).filter(g => !AG.ITEMS[g.id].base).forEach(({ h, id, plus }) => { const g = s.heroes[h].gear; g[AG.slotsFor(h, id).find(sl => g[sl] == null)] = own(id, plus); });
    (M.FREE[N] || '').split(' ').filter(Boolean).forEach(id => own(id));
    s.path.reached = N; for (let k = 1; k < N; k++) s.path.stars[k] = 2;
    // gewertete Expeditionen: so viele hat man bis dahin üblicherweise hinter sich (AG.MUSTER.EX); was die letzte davon brachte, ist noch neu
    s.ex = M.ex(N); s.gx = Math.max(0, N - AG.PATH_PER - 1);
    AG.UNLOCKS.forEach(u => { if (u.gx ? u.gx < s.gx : u.ex ? u.ex < s.ex : u.at < N) s.unl[u.id] = 1; });
    // Einführungen: alles, was vor dieser Stufe schon vorkam
    const seen = s.tut.seen; s.tut.done = 1; delete s.tut.kasse;
    ['heroes', 'loot', 'map', 'hero', 'pos', 'forge', 'village', 'prep', 'shop', 'rk'].forEach(k => { seen[k] = 1; });
    AG.pathRegions().forEach((R, i) => { const at = i * AG.PATH_PER;
      if (N > at) s.regions[R.id] = { unlocked: true, cleared: N > at + AG.PATH_PER };
      [R.plans, R.elitePlans].forEach(m => Object.keys(m || {}).forEach(k => { if (at + +k < N) seen['plan_' + m[k]] = 1; }));
      if (R.bossPlan && N > at + AG.PATH_PER) seen['plan_' + R.bossPlan] = 1;
      if (R.bossBig && N > at + AG.PATH_PER) seen['big_' + R.bossBig] = 1;
      Object.keys(R.bigs || {}).forEach(k => { if (at + +k < N) { seen.big = 1; seen['big_' + R.bigs[k]] = 1; } }); });
    Object.keys(AG.FOE_ROLES).forEach(k => { if (AG.roleFirst(k) < N) seen['role_' + k] = 1; });
    // Rucksack: bekannt, Fundstücke früherer Stufen entdeckt
    s.pk = { b1: 1, open: 1, seen: 2, fs: {} }; if (s.unl.fundstuecke) seen.rkF = 1;
    Object.keys(AG.FINDS).forEach(id => { const F = AG.FINDS[id]; if (!F.mix && (F.gx != null ? N > AG.PATH_PER + 1 && F.gx < Math.max(1, s.gx) : F.ex < s.ex) && (!F.pick || s.unl.glanzwahl)) s.pk.fs[id] = 1; });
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
    if (!s.unl) { s.unl = {}; const at = (s.path && s.path.reached) || 1; AG.UNLOCKS.forEach(u => { if (u.gx) return; if (u.at ? at >= u.at : at > 1 && !u.shop) s.unl[u.id] = 1; }); }
    // Altlasten: Ton-Schalter gibt es nicht mehr, Anlegedatum wurde nie gelesen
    if (s.settings) { delete s.settings.music; delete s.settings.sfx; delete s.settings.speed; }   // speed: Kampftempo bis 0.9.107, jetzt tempo
    delete s.created;
    // v0.9.99 (Paket B): der Waldschatz. Wer die Stufe 5 hinter sich hat, kennt die sieben alten Fundstücke schon (Sammelalbum, keine
    // Marke „Neu“).
    if (!(s.pk && s.pk.b1)) {
      const at = (s.path && s.path.reached) || 1, K = s.pk = s.pk || {};
      if (at > 5) { K.fs = K.fs || {}; ['wetzstein', 'eschenzweig', 'gluehglas', 'runenstein', 'rindenstueck', 'mondsplitter', 'leuchtpilz'].forEach(id => { K.fs['f_' + id] = 1; }); }
      K.b1 = 1;
    }
    // v0.9.119 (Paket V1): Die Rucksack-Regeln und Waldfunde hängen an den gewerteten Expeditionen (s.ex), nicht mehr an der Stufe. Wer die Stufe 5
    // erreicht hat, bekommt im Wald alles sofort: Die drei neuen Familien erklären sich dann im Laden (Karte „Familien“), eigene Karten dafür
    // gibt es nicht mehr. Was sonst noch neu ist, kommt wie bei allen mit einer Karte je Expedition.
    if (!('ex' in s)) {
      const at = (s.path && s.path.reached) || 1;
      s.ex = at >= 5 ? Math.max(AG.EX_ALL, at) : Math.min(2, at - 1);
      if (at >= 5) ['rucksack', 'bluete', 'mond', 'pilz'].forEach(id => { s.unl[id] = 1; });
    }
    // v0.9.122 (Paket G): der große Rucksack im Flüsterwald. Wer schon Fundstücke kennt, sieht einmal die Karte dazu (vet). Wann und Was sowie
    // die Auslöser erklärt ihm danach der Laden, die Leitstücke erklären sich in ihrem Wahl-Fenster.
    if (!s.pk.gr) {
      s.pk.gr = 1;
      if (s.ex >= 2) { s.pk.vet = 1; delete s.unl.fundstuecke; delete s.unl.ausloeser; ['glanzwahl', 'leit2'].forEach(id => { if (s.ex >= AG.unlockDef(id).ex) s.unl[id] = 1; }); }
    }
    // v0.9.122: Synergien gibt es nicht mehr. Gildenaufträge, die eine wünschten, wünschen jetzt die Rolle, die ihr am nächsten kommt.
    ((s.guild && s.guild.list) || []).forEach(m => { if (m.wish && m.wish.k === 'trait') m.wish = { k: 'role', v: { eisenklan: 'tank', waechter: 'tank', lunari: 'mage', arkan: 'mage', sylvaner: 'support', alchemie: 'support', klinge: 'assassin', grenzlaeufer: 'assassin' }[m.wish.v] || 'ranger' }; });
    // v0.9.154 (Paket H): der große Schatz der Kristallgrotte. Was dort zu finden ist, hängt an den gewerteten Expeditionen in der Grotte (gx). Wer die
    // Stufe 15 erreicht hat, findet gleich alles. Die alten Kristalle gibt es nicht mehr; die Kristallkugel ist jetzt ein anderes Stück.
    if (!('gx' in s)) {
      const at = (s.path && s.path.reached) || 1, K = s.pk;
      s.gx = at >= AG.PATH_PER + 5 ? AG.GX_ALL : Math.max(0, Math.min(AG.GX_ALL, at - AG.PATH_PER - 1));
      AG.UNLOCKS.forEach(u => { if (u.gx && u.gx <= s.gx) s.unl[u.id] = 1; });
      delete s.unl.aufladen; delete s.unl.grotte;
      [K.fs, K.fuse].forEach(L => Object.keys(L || {}).forEach(id => { if (!AG.FINDS[id] || id === 'f_kristallkugel') delete L[id]; }));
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
