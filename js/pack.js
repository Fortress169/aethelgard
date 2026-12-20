/* Expeditionsrucksack: Regeln.
   Im Dorf rüstet man die Helden aus (Vorrat). In der Expedition wirkt davon nur, was im Rucksack liegt.
   Zustand im Lauf:
     run.gear  = [{ k, h, id, p }]   alles, was die Helden des Trupps beim Aufbruch trugen (k = Nummer, h = Held, p = Schmiedestufe)
     run.pack  = { it: [{ k, x, y, r }] }   gepackte Stücke (x/y = linkes oberes Feld, r = 1 gedreht)
     run.gshop = [k | 0 | -1, …]     Angebot: Stück, 0 = noch nie belegt (füllt sich, sobald es etwas gibt), -1 = gekauft
   Läufe ohne run.pack stammen aus der Zeit vor dem Rucksack und laufen nach den alten Regeln zu Ende. */
(function () {
  const E = AG.Expedition, P = AG.PACK;
  const pick = a => a[Math.floor(Math.random() * a.length)];

  Object.assign(E, {
    /* Gilt der Rucksack in diesem Lauf? (nicht in der Tagesprüfung: dort ist die Ausrüstung fest) */
    packOn(r = this.run()) { return !!(r && r.pack && !r.daily); },
    /* Ist die Rucksack-Seite schon offen? In der allerersten Expedition erst nach dem ersten Elitekampf. */
    packOpen(r = this.run()) { return this.packOn(r) && this.packKnown(); },
    /* Kennt dieser Spielstand den Rucksack schon? (Kodex, Erklärungen) */
    packKnown() { const S = AG.Save.state; return !!((S.pk && S.pk.open) || (S.path && S.path.reached >= 2)); },
    packUnlock() { const S = AG.Save.state; if (!(S.pk = S.pk || {}).open) { S.pk.open = 1; return true; } return false; },

    /* Beim Aufbruch: festhalten, was die Helden des Trupps tragen. Was später im Dorf geändert wird, gilt ab der nächsten Expedition. */
    initPack(r) {
      let k = 1;
      r.gear = [];
      r.trupp.forEach(h => AG.wornBy(h).forEach(w => r.gear.push({ k: k++, h, id: w.id, p: w.plus })));
      r.pack = { it: [] };
      r.gshop = Array.from({ length: P.OFFER }, () => 0);
    },

    piece(k, r = this.run()) { return r.gear.find(g => g.k === k) || null; },
    packSize() { return P.size(AG.Save.state.buildings.sattlerei); },
    packCells(r = this.run()) { const [w, h] = this.packSize(); return { all: w * h, used: r.pack.it.reduce((a, x) => a + AG.shapeOf(this.piece(x.k, r).id).reduce((m, n) => m * n), 0) }; },
    packHas(k, r = this.run()) { return r.pack.it.find(x => x.k === k) || null; },

    /* ---------- Angebot ---------- */
    /* Was angeboten werden kann: Stücke von Helden der Gruppe, die weder im Rucksack liegen noch schon ausliegen */
    packPool(r = this.run()) {
      const have = new Set(r.army.map(a => a.id)), used = new Set([...r.pack.it.map(x => x.k), ...r.gshop.filter(k => k > 0)]);
      return r.gear.filter(g => have.has(g.h) && !used.has(g.k));
    },
    /* Freie Plätze füllen. all: alles neu auslegen (Neu-Würfeln, frischer Laden); sonst nur Plätze, die noch nie belegt waren. */
    packFill(r = this.run(), all) {
      if (!r.pack) return;
      const have = new Set(r.army.map(a => a.id));
      // Stücke von Helden, die nicht mehr zur Gruppe gehören, verschwinden aus dem Angebot
      r.gshop = r.gshop.map(k => all || (k > 0 && !have.has(this.piece(k, r).h)) ? 0 : k);
      for (let i = 0; i < r.gshop.length; i++) {
        if (r.gshop[i] !== 0) continue;
        const pool = this.packPool(r);
        if (!pool.length) break;
        r.gshop[i] = pick(pool).k;
      }
    },
    /* Nach dem Kampf: frisches Angebot; eingefroren bleiben die ausliegenden Stücke, gekaufte Plätze füllen sich neu */
    packAfterFight(r = this.run()) {
      if (!r.pack) return;
      if (r.gfrozen) { r.gfrozen = false; r.gshop = r.gshop.map(k => k < 0 ? 0 : k); this.packFill(r); }
      else this.packFill(r, true);
    },
    /* Lohnt Neu-Würfeln? Nur wenn es mehr Stücke gibt, als gerade ausliegen */
    packCanRoll(r = this.run()) { return r.coins >= 1 && this.packPool(r).length > 0; },
    packRoll() {
      const r = this.run();
      if (!this.packCanRoll(r)) return false;
      r.coins -= 1; r.gfrozen = false; this.packFill(r, true); AG.Save.write();
      return true;
    },
    packFreeze() { const r = this.run(); r.gfrozen = !r.gfrozen; AG.Save.write(); return r.gfrozen; },
    /* Liegt im Angebot etwas, das man jetzt kaufen kann? (roter Punkt am Reiter) */
    packNews(r = this.run()) { return this.packOpen(r) && r.gshop.some((k, i) => k > 0 && !this.packBlock(i, r)); },

    /* ---------- Felder ---------- */
    /* Felder, die Stück k an (x, y) belegen würde */
    cellsAt(k, x, y, rot, r = this.run()) {
      const [w, h] = AG.shapeOf(this.piece(k, r).id, rot), out = [];
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) out.push([x + i, y + j]);
      return out;
    },
    /* Belegung: Feld-Nummer → Stück (skip: diese Stücke zählen nicht) */
    packGrid(r = this.run(), skip = []) {
      const W = this.packSize()[0], g = new Map();
      r.pack.it.forEach(it => { if (!skip.includes(it.k)) this.cellsAt(it.k, it.x, it.y, it.r, r).forEach(([x, y]) => g.set(y * W + x, it.k)); });
      return g;
    },
    inPack(cells) { const [W, H] = this.packSize(); return cells.every(([x, y]) => x >= 0 && y >= 0 && x < W && y < H); },
    packFits(k, x, y, rot, skip = [k], r = this.run()) {
      const W = this.packSize()[0], cells = this.cellsAt(k, x, y, rot, r);
      if (!this.inPack(cells)) return false;
      const g = this.packGrid(r, skip);
      return cells.every(([cx, cy]) => !g.has(cy * W + cx));
    },
    /* Erster freie Platz für das Stück (zeilenweise, erst wie es liegt, dann gedreht) – oder null */
    packSpot(k, r = this.run()) {
      const [W, H] = this.packSize(), sh = AG.shapeOf(this.piece(k, r).id);
      for (const rot of sh[0] === sh[1] ? [0] : [0, 1])
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (this.packFits(k, x, y, rot, [k], r)) return { x, y, r: rot };
      return null;
    },
    /* Was passiert, wenn Stück k an (x, y) abgelegt wird?
       → { ok, cells, swap } · swap = { k, x, y, r }: das Stück, das dort liegt, wechselt auf den alten Platz */
    packPlan(k, x, y, rot, r = this.run()) {
      const W = this.packSize()[0], cells = this.cellsAt(k, x, y, rot, r), out = { ok: false, cells, swap: null };
      if (!this.inPack(cells)) return out;
      const g = this.packGrid(r, [k]), hit = [...new Set(cells.map(([cx, cy]) => g.get(cy * W + cx)).filter(Boolean))];
      if (!hit.length) { out.ok = true; return out; }
      const me = this.packHas(k, r);
      if (hit.length > 1 || !me) return out;
      // tauschen: das getroffene Stück kommt auf den alten Platz (wie es liegt, sonst gedreht), ohne das abgelegte zu berühren
      const o = this.packHas(hit[0], r), mine = new Set(cells.map(([cx, cy]) => cy * W + cx)), sq = (s => s[0] === s[1])(AG.shapeOf(this.piece(o.k, r).id));
      for (const orot of sq ? [o.r] : [o.r, o.r ? 0 : 1]) {
        const oc = this.cellsAt(o.k, me.x, me.y, orot, r);
        if (!this.inPack(oc) || oc.some(([cx, cy]) => mine.has(cy * W + cx))) continue;
        const g2 = this.packGrid(r, [k, o.k]);
        if (oc.every(([cx, cy]) => !g2.has(cy * W + cx))) { out.ok = true; out.swap = { k: o.k, x: me.x, y: me.y, r: orot }; return out; }
      }
      return out;
    },

    /* ---------- Kaufen, Umräumen, Drehen, Zurückgeben ---------- */
    packPrice(k, r = this.run()) { return P.price(this.piece(k, r).id); },
    /* Warum geht der Kauf nicht? 'coins' | 'room' | null */
    packBlock(i, r = this.run()) {
      const k = r.gshop[i];
      if (!(k > 0)) return 'gone';
      if (r.coins < this.packPrice(k, r)) return 'coins';
      return this.packSpot(k, r) ? null : 'room';
    },
    packBuy(i, x, y, rot) {
      const r = this.run(), k = r.gshop[i];
      if (!(k > 0) || r.coins < this.packPrice(k, r) || !this.packFits(k, x, y, rot, [k], r)) return false;
      r.coins -= this.packPrice(k, r);
      r.pack.it.push({ k, x, y, r: rot ? 1 : 0 });
      r.gshop[i] = -1;
      AG.Save.write();
      return true;
    },
    /* Umräumen ist frei: 'move', 'swap' oder false */
    packMove(k, x, y, rot) {
      const r = this.run(), me = this.packHas(k, r), pl = me && this.packPlan(k, x, y, rot, r);
      if (!pl || !pl.ok) return false;
      if (pl.swap) { const o = this.packHas(pl.swap.k, r); o.x = pl.swap.x; o.y = pl.swap.y; o.r = pl.swap.r; }
      me.x = x; me.y = y; me.r = rot ? 1 : 0;
      AG.Save.write();
      return pl.swap ? 'swap' : 'move';
    },
    /* Drehen an Ort und Stelle: der nächste Platz, der die alten Felder berührt */
    packRotate(k) {
      const r = this.run(), me = this.packHas(k, r);
      if (!me) return false;
      const sh = AG.shapeOf(this.piece(k, r).id); if (sh[0] === sh[1]) return false;
      const W = this.packSize()[0], old = new Set(this.cellsAt(k, me.x, me.y, me.r, r).map(([x, y]) => y * W + x)), rot = me.r ? 0 : 1;
      let best = null;
      const [w, h] = AG.shapeOf(this.piece(k, r).id, rot);
      for (let y = me.y - h + 1; y <= me.y + sh[me.r ? 0 : 1] - 1; y++) for (let x = me.x - w + 1; x <= me.x + sh[me.r ? 1 : 0] - 1; x++) {
        if (!this.packFits(k, x, y, rot, [k], r)) continue;
        if (!this.cellsAt(k, x, y, rot, r).some(([cx, cy]) => old.has(cy * W + cx))) continue;
        const d = Math.abs(x - me.x) + Math.abs(y - me.y);
        if (!best || d < best.d) best = { x, y, d };
      }
      if (!best) return false;
      me.x = best.x; me.y = best.y; me.r = rot;
      AG.Save.write();
      return true;
    },
    /* Zurückgeben: halber Preis (aufgerundet). Das Stück liegt danach wieder in der Auslage (auf Platz slot, sonst dem ersten leeren),
       solange sein Held zur Gruppe gehört und ein Platz frei ist – sonst kommt es mit einem späteren Angebot wieder. */
    packReturn(k, slot) {
      const r = this.run(), me = this.packHas(k, r);
      if (!me) return -1;
      const g = this.piece(k, r), v = P.refund(g.id);
      r.pack.it = r.pack.it.filter(x => x !== me);
      r.coins += v;
      if (r.army.some(a => a.id === g.h)) {
        const i = slot != null && !(r.gshop[slot] > 0) ? slot : r.gshop.findIndex(x => !(x > 0));
        if (i >= 0) r.gshop[i] = k;
      }
      this.packFill(r);
      AG.Save.write();
      return v;
    },

    /* Feld, das beim Antippen von (cx, cy) belegt wird: am liebsten mit dem getippten Feld oben links, sonst so, dass es das Feld überdeckt */
    packNear(k, cx, cy, rot, r = this.run()) {
      const [w, h] = AG.shapeOf(this.piece(k, r).id, rot), me = this.packHas(k, r);
      let best = null;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const x = cx - i, y = cy - j, pl = me ? this.packPlan(k, x, y, rot, r) : { ok: this.packFits(k, x, y, rot, [k], r) };
        if (pl.ok && !pl.swap && (!best || i + j < best.d)) best = { x, y, d: i + j };
      }
      return best;
    },

    /* ---------- Gruppe im Laden: Feld und Bank ---------- */
    BENCH: 5,
    /* Freier Platz auf dem Brett für einen Helden: Nahkämpfer vorn, alle anderen hinten, von der Mitte aus */
    fieldSpot(a, r = this.run()) {
      const S = AG.Sim, used = new Set(r.army.filter(x => x.at && x !== a).map(x => x.at[0] * S.COLS + x.at[1]));
      const rows = ['tank', 'assassin'].includes(AG.HEROES[a.id].role) ? [S.HERO_ROW, S.HERO_ROW + 1, S.ROWS - 1] : [S.ROWS - 1, S.HERO_ROW + 1, S.HERO_ROW];
      for (const row of rows) for (const c of [2, 1, 3, 0, 4]) if (!used.has(row * S.COLS + c)) return [row, c];
      return null;
    },
    onField(r = this.run()) { return r.army.filter(a => a.at); },
    onBench(r = this.run()) { return r.army.filter(a => !a.at); },
    /* Wer nicht mehr auf die Bank passt, rückt aufs Feld (so macht es auch die Aufstellung) */
    tidyField(r = this.run()) {
      this.onBench(r).slice(this.BENCH).forEach(a => { if (this.onField(r).length < this.teamSize()) a.at = this.fieldSpot(a, r); });
    },
    toField(u) {
      const r = this.run(), a = r.army.find(x => x.u === u);
      if (!a || a.at || this.onField(r).length >= this.teamSize()) return false;
      a.at = this.fieldSpot(a, r); AG.Save.write();
      return !!a.at;
    },
    toBench(u) {
      const r = this.run(), a = r.army.find(x => x.u === u);
      if (!a || !a.at || this.onBench(r).length >= this.BENCH) return false;
      a.at = null; AG.Save.write();
      return true;
    },
    /* Ein Held vom Feld und einer von der Bank tauschen die Plätze */
    swapPlace(u1, u2) {
      const r = this.run(), a = r.army.find(x => x.u === u1), b = r.army.find(x => x.u === u2);
      if (!a || !b || !a.at === !b.at) return false;
      const [f, n] = a.at ? [a, b] : [b, a];
      n.at = f.at; f.at = null; AG.Save.write();
      return true;
    },

    /* ---------- Vermessung ---------- */
    /* Der wievielte Kampf der Expedition ist diese Station ungefähr? (je Abschnitt zwei Kämpfe und der Elitekampf) */
    packIndex(node) { return (node.sec || 0) * 3 + Math.min(node.step || 0, 2); },
    /* Was hat eine ordentliche Gruppe (ids = die Helden auf dem Feld) vor ihrem i-ten Kampf (ab 0) typischerweise gepackt?
       Erst kommen die Helden: Für Ausrüstung bleibt, was übrig ist. Gemessen mit einem Spieler, der das Feld füllt und je Abschnitt
       einen ★★ mehr hat: rund 3,4 Sternfunken je Kampf, bei größeren Gruppen entsprechend später. Gepackt wird, was dem Helden am
       meisten Kampfkraft bringt, solange Geld und Platz reichen – mit einem kleinen Abschlag (luck), weil nicht immer das
       Wunschstück ausliegt. In der allerersten Expedition ist der Rucksack im ersten Abschnitt noch zu.
       → { held: [{ id, plus }] } (für die Empfehlung auf der Karte und das Mitwachsen der Gegner) */
    TYP: { perFight: 3.4, late: [0, 1.5, 5.5, 10.5], luck: 0.9, room: 0.95 },
    packTypical(ids, i) {
      const out = {}; ids.forEach(h => { out[h] = []; });
      if (!this.packKnown() && i < 3) return out;
      const T = this.TYP, [W, H] = this.packSize(), cells = g => AG.shapeOf(g.id).reduce((a, b) => a * b);
      let coins = Math.round(Math.max(0, T.perFight * (i + 1) - T.late[Math.max(0, Math.min(3, ids.length - 3))]) * T.luck), room = Math.floor(W * H * T.room);
      const all = ids.flatMap(h => { const bare = AG.heroPower(h, null, []);
        return AG.wornBy(h).map(w => { const g = { h, id: w.id, plus: w.plus || 0 }; g.gain = AG.heroPower(h, null, [g]) / bare; return g; }); });
      all.sort((a, b) => b.gain - a.gain || cells(a) - cells(b)).forEach(g => {
        const p = P.price(g.id), c = cells(g);
        if (p > coins || c > room) return;
        coins -= p; room -= c; out[g.h].push({ id: g.id, plus: g.plus });
      });
      return out;
    },

    /* ---------- Wirkung ---------- */
    /* Wer steht (voraussichtlich) auf dem Feld? Im Laden sind neue Helden noch nicht aufgestellt:
       solange Plätze frei sind, zählen auch sie – ein Stück „ruht“ nur, wenn sein Träger sicher draußen bleibt. */
    fieldArmy(r = this.run(), guess) {
      const on = r.army.filter(a => a.at);
      if (!guess) return on;
      const free = this.teamSize() - on.length;
      return free > 0 ? [...on, ...r.army.filter(a => !a.at).slice().sort((a, b) => b.st - a.st || a.u - b.u).slice(0, free)] : on;
    },
    /* Wem gehören die Stücke von Held id? Dem stärksten gleichen Helden auf dem Feld (bei Gleichstand dem zuerst angeheuerten). */
    wearer(id, field) { return (field || this.fieldArmy()).filter(a => a.id === id).sort((a, b) => b.st - a.st || a.u - b.u)[0] || null; },
    /* Gepackte Stücke eines Helden (auch ruhende) */
    packOf(id, r = this.run()) { return r.pack ? r.pack.it.map(x => this.piece(x.k, r)).filter(g => g.h === id) : []; },
    /* Was Gruppenmitglied a aus dem Rucksack bekommt: [{ id, plus }] */
    packItems(a, field, r = this.run()) {
      if (!this.packOn(r) || this.wearer(a.id, field || this.fieldArmy(r)) !== a) return [];
      return this.packOf(a.id, r).map(g => ({ id: g.id, plus: g.p }));
    },
    /* Ruht das Stück? (Träger nicht in der Gruppe oder sicher nicht auf dem Feld) */
    packRests(k, r = this.run(), field) { return !this.wearer(this.piece(k, r).h, field || this.fieldArmy(r, true)); }
  });
})();
