/* Dorfkasse (Gold über die Zeit) und tägliche Aufgaben */
(function () {
  const HOUR = 3600000;
  const day = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

  /* Aufgaben-Vorrat: Art, Ziel, Text, Belohnung */
  const POOL = [
    { k: 'win',     n: 3, text: 'Gewinne 3 Kämpfe',                 rw: { gold: 60 } },
    { k: 'elite',   n: 1, text: 'Besiege eine Elite',               rw: { amber: 1 } },
    { k: 'merge',   n: 1, text: 'Verschmelze einen Helden zu ★★',   rw: { amber: 1 } },
    { k: 'train',   n: 1, text: 'Trainiere einen Helden',           rw: { gold: 60 } },
    { k: 'sell',    n: 2, text: 'Verkaufe 2 Gegenstände',           rw: { gold: 60 } },
    { k: 'upgrade', n: 1, text: 'Baue ein Gebäude aus',             rw: { amber: 1 } },
    { k: 'collect', n: 1, text: 'Leere die Dorfkasse',              rw: { gold: 60 } },
    { k: 'node',    n: 5, text: 'Schließe 5 Stationen ab', rw: { gold: 60 } }
  ];

  AG.Daily = {
    POOL, RATE: 20, CAP_H: 8,

    /* ---------- Dorfkasse ---------- */
    rate() { const B = AG.Save.state.buildings; return this.RATE * Object.values(B).reduce((a, l) => a + l, 0); },
    cap() { return this.rate() * this.CAP_H; },
    stash() {
      const S = AG.Save.state;
      if (!S.till) { S.till = Date.now(); AG.Save.write(); }
      return Math.min(this.cap(), Math.floor((Date.now() - S.till) / HOUR * this.rate()));
    },
    collect() {
      const S = AG.Save.state, v = this.stash();
      if (v < 1) return 0;
      // angebrochene Stunde bleibt erhalten, außer die Kasse war voll
      S.till = v >= this.cap() ? Date.now() : S.till + v / this.rate() * HOUR;
      if (S.tut) delete S.tut.kasse;   // wer sie von selbst findet, braucht keinen Hinweis mehr
      S.gold += v; this.track('collect');
      AG.Save.write();
      return v;
    },

    /* ---------- Tägliche Aufgaben ---------- */
    quests() {
      const S = AG.Save.state;
      if (!S.quests || S.quests.day !== day()) {
        const pick = POOL.slice().sort(() => Math.random() - 0.5).slice(0, 3);
        S.quests = { day: day(), list: pick.map(q => ({ k: q.k, p: 0, done: false })), bonus: false };
        AG.Save.write();
      }
      return S.quests;
    },
    def(k) { return POOL.find(q => q.k === k); },
    track(k, n = 1) {
      if (!AG.Save.state) return;
      const Q = this.quests();
      let ch = false;
      Q.list.forEach(q => { if (q.k === k && !q.done) { const max = this.def(k).n; const p = Math.min(max, q.p + n); if (p !== q.p) { q.p = p; ch = true; } } });
      if (ch) { AG.Save.write(); AG.UI && AG.UI.badges && AG.UI.badges(); }
    },
    ready(q) { return !q.done && q.p >= this.def(q.k).n; },
    claim(i) {
      const S = AG.Save.state, q = this.quests().list[i];
      if (!q || !this.ready(q)) return null;
      const rw = this.def(q.k).rw;
      S.gold += rw.gold || 0; S.amber += rw.amber || 0; q.done = true;
      AG.Save.write();
      return rw;
    },
    bonusReady() { const Q = this.quests(); return !Q.bonus && Q.list.every(q => q.done); },
    /* Truhe für alle drei: ein seltener oder epischer Gegenstand und 1 Bernstein */
    claimBonus() {
      if (!this.bonusReady()) return null;
      const S = AG.Save.state, Q = this.quests();
      const ids = AG.lootPool(Math.random() < 0.3 ? 'epic' : 'rare');
      const id = ids[Math.floor(Math.random() * ids.length)];
      const b = AG.addItem(id); S.amber += 1; Q.bonus = true;
      AG.Save.write();
      return { item: id, uid: b.uid, amber: 1 };
    },
    /* Gibt es etwas abzuholen? */
    claimable() { const Q = this.quests(); return Q.list.some(q => this.ready(q)) || this.bonusReady(); },
    msToReset() { const d = new Date(); d.setHours(24, 0, 0, 0); return d - Date.now(); }
  };
})();
