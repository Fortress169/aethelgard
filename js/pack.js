/* Expeditionsrucksack: Regeln.
   Im Dorf rüstet man die Helden aus (Vorrat). In der Expedition wirkt davon nur, was im Rucksack liegt.
   Zustand im Lauf:
     run.gear  = [{ k, h, id, p }]   alles, was die Helden des Trupps beim Aufbruch trugen (k = Nummer, h = Held, p = Schmiedestufe)
                                     dazu Fundstücke aus dem Laden (h = null, id aus AG.FINDS) – nur solange sie ausliegen oder gepackt sind
                                     c = was das Stück war, bevor es mit einem Fundstück vereint wurde (nur einmal je Expedition)
                                     f = das Fundstück, das seitdem in ihm steckt und für seinen Träger weiter wirkt (fs = dessen Sterne)
                                     Fundstücke: s = Sterne nach dem Verschmelzen (fehlt = einer), gr = Wachstum des Keimlings in Prozent,
                                     nw = lag als „Neu“ im Angebot (der Spielstand hatte es noch nie gesehen)
                                     b = seit dem letzten Kampf dafür bezahlt (so viel gibt es bis zum nächsten Kampf voll zurück)
                                     fr = geschenkt (Wahl nach dem Sieg, Begegnung): liegt kostenlos im Angebot, bis man es packt
                                     un = das Stück, das dafür im Angebot Platz gemacht hat: Es kommt zurück, sobald das Geschenk gepackt ist · sl = Sekunden, die ein geschliffener Kristall spart
     run.pack  = { it: [{ k, x, y, r }] }   gepackte Stücke (x/y = linkes oberes Feld, r = 1 gedreht)
                 side: [k | 0, k | 0]       Seitentasche (mit dem Verschmelzen): je Platz ein Stück jeder Größe, es wirkt nicht im Kampf
     run.gshop = [k | 0 | -1, …]     Angebot: Stück, 0 = noch nie belegt (füllt sich, sobald es etwas gibt), -1 = gekauft
                                     Sobald es Fundstücke gibt, gehört der letzte Platz einem davon.
     run.gl    = Glanzstück-Wahl nach dem ersten gewonnenen Elitekampf: { opt: [Sorten] } solange sie offen ist
                                     (ice = das Angebot war eingefroren), danach { got: Sorte }. Das gewählte liegt kostenlos im Angebot, bis man es packt.
     run.ch    = eins von drei nach jedem anderen Sieg: { opt: [Sorten], ice } solange die Wahl offen ist
     run.ts    = welchen Gebietsschatz der Laden anbietet (AG.TREASURES; fehlt = Waldschatz, auch in Läufen aus der Zeit davor)
   Läufe ohne run.pack stammen aus der Zeit vor dem Rucksack und laufen nach den alten Regeln zu Ende. */
(function () {
  const E = AG.Expedition, P = AG.PACK;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  Object.assign(E, {
    /* Gilt der Rucksack in diesem Lauf? (nicht in der Tagesprüfung: dort ist die Ausrüstung fest) */
    packOn(r = this.run()) { return !!(r && r.pack && !r.daily); },
    /* Ist die Rucksack-Seite schon offen? In der allerersten Expedition erst nach dem ersten Elitekampf. */
    packOpen(r = this.run()) { return this.packOn(r) && this.packKnown(); },
    /* Kennt dieser Spielstand den Rucksack schon? (Kodex, Erklärungen) */
    packKnown() { const S = AG.Save.state; return !!((S.pk && S.pk.open) || AG.unl('rucksack') || (S.path && S.path.reached >= 2)); },
    packUnlock() { const S = AG.Save.state; if (!(S.pk = S.pk || {}).open) { S.pk.open = 1; return true; } return false; },
    /* Fundstücke, Verschmelzen und Vereinen kommen mit den gewerteten Expeditionen (AG.UNLOCKS) */
    findsOn() { return AG.unl('fundstuecke'); },
    fuseOn() { return AG.unl('vereinen'); },
    mergeOn() { return AG.unl('verschmelzen'); },
    /* Kristalle (Aufladen) offen? */
    kriOn() { return AG.Save.state.path.reached >= P.KRI_AT; },
    /* Rezepte offen? Kennt der Spielstand das Rezept-Fundstück id schon? */
    mixOn() { return AG.unl('rezepte'); },
    mixKnown(id) { const K = AG.Save.state.pk; return !!(K && K.fs && K.fs[id]); },
    isFind(k, r = this.run()) { const g = this.piece(k, r); return !!(g && AG.FINDS[g.id]); },
    isKri(k, r = this.run()) { const g = this.piece(k, r); return !!(g && AG.FINDS[g.id] && AG.FINDS[g.id].kri); },

    /* Beim Aufbruch: festhalten, was die Helden des Trupps tragen. Was später im Dorf geändert wird, gilt ab der nächsten Expedition. */
    initPack(r) {
      let k = 1;
      r.gear = [];
      r.trupp.forEach(h => AG.wornBy(h).forEach(w => r.gear.push({ k: k++, h, id: w.id, p: w.plus })));
      r.pack = { it: [] };
      r.gk = k;
      r.gshop = Array.from({ length: P.OFFER }, () => 0);
      const ts = AG.treasureAt(r.stage); if (ts) r.ts = ts;
    },
    /* Nächste freie Nummer für ein Stück (Fundstücke kommen im Lauf dazu) */
    nextK(r) { r.gk = Math.max(r.gk || 0, ...r.gear.map(g => g.k + 1)); return r.gk++; },

    piece(k, r = this.run()) { return r.gear.find(g => g.k === k) || null; },
    packSize() { return P.size(AG.Save.state.buildings.sattlerei); },
    packCells(r = this.run()) { const [w, h] = this.packSize(); return { all: w * h, used: r.pack.it.reduce((a, x) => a + AG.shapeOf(this.piece(x.k, r).id).reduce((m, n) => m * n), 0) }; },
    packHas(k, r = this.run()) { return r.pack.it.find(x => x.k === k) || null; },

    /* ---------- Seitentasche ---------- */
    /* Zum Sammeln: kommt mit dem Verschmelzen. Alles, was wirkt, liest nur r.pack.it – was hier liegt, zählt nirgends mit. */
    sideOn() { return this.mergeOn(); },
    sideList(r = this.run()) { const s = (r.pack && r.pack.side) || []; return Array.from({ length: P.SIDE }, (_, i) => s[i] || 0); },
    /* Platz, auf dem Stück k in der Seitentasche liegt (-1 = nicht dort) */
    sideAt(k, r = this.run()) { return k ? this.sideList(r).indexOf(k) : -1; },
    setSide(i, k, r = this.run()) { const s = this.sideList(r); s[i] = k || 0; r.pack.side = s; },
    sideFree(r = this.run()) { return this.sideOn() ? this.sideList(r).indexOf(0) : -1; },
    /* Alles, was man dabeihat: im Rucksack und in der Seitentasche */
    packOwn(r = this.run()) { return [...r.pack.it.map(x => x.k), ...this.sideList(r).filter(Boolean)]; },
    /* Stück k aus Rucksack und Seitentasche nehmen */
    packTake(k, r = this.run()) { const i = this.sideAt(k, r); if (i >= 0) this.setSide(i, 0, r); r.pack.it = r.pack.it.filter(x => x.k !== k); },

    /* ---------- Angebot ---------- */
    /* Was an Ausrüstung angeboten werden kann: Stücke von Helden der Gruppe, die weder im Rucksack (oder in der Seitentasche) liegen noch schon ausliegen */
    packPool(r = this.run()) {
      const have = new Set(r.army.map(a => a.id)), used = new Set([...this.packOwn(r), ...r.gshop.filter(k => k > 0)]);
      return r.gear.filter(g => g.h && have.has(g.h) && !used.has(g.k));
    },
    /* Stücke der Gruppe, mit denen sich Fundstück id vereinen ließe (egal ob schon gepackt) */
    fuseFits(id, r = this.run()) {
      const F = AG.FINDS[id], have = new Set(r.army.map(a => a.id));
      return F && F.to ? r.gear.filter(g => g.h && have.has(g.h) && this.fusable(F, g)) : [];
    },
    /* Welche Fundstücke kann man in dieser Expedition finden? Die aus dem Schatz des Gebiets, soweit sie offen sind (AG.findOpen) */
    findIds(r = this.run()) { const ts = (r && r.ts) || 0; return Object.keys(AG.FINDS).filter(id => { const F = AG.FINDS[id]; return (F.gb || 0) === ts && !F.mix && !F.pick && AG.findOpen(id); }); },
    /* Wie oft liegt Sorte id aus (Gewicht)? Keins doppelt in der Auslage. Öfter: was sich mit einem Stück der Gruppe vereinen ließe,
       mit dem Verschmelzen, was man schon hat und was noch verschmelzen kann, und mit den Rezepten das Gegenstück dazu
       und die Teile eines Rezept-Fundstücks, das noch Sterne bekommen kann. */
    findWeight(id, r = this.run()) {
      const own = this.packOwn(r).map(k => this.piece(k, r)).filter(g => g && !g.h), mine = own.filter(g => g.id === id);
      if (r.gshop.some(k => k > 0 && this.piece(k, r).id === id)) return 0;
      const more = g => (g.s || 1) < AG.FIND.MAX, part = this.mixOn() && own.some(g => AG.mixOf(id, g.id) || (AG.FINDS[g.id].mix || []).includes(id) && more(g));
      return Math.max(1, this.fuseOn() && this.fuseFits(id, r).length ? P.FIT_W : 1, part || this.mergeOn() && mine.some(more) ? P.OWN_W : 1);
    },
    /* ---------- Glanzstück-Wahl ---------- */
    /* Welche Glanzstücke stehen in dieser Expedition zur Wahl? (nur Gebiete, deren Schatz welche hat) */
    giftIds(r = this.run()) { const ts = (r && r.ts) || 0; return this.packOn(r) ? Object.keys(AG.FINDS).filter(id => AG.FINDS[id].pick && (AG.FINDS[id].gb || 0) === ts && AG.findOpen(id) && !this.giftOwn(id, r)) : []; },
    /* Hat man das Glanzstück id schon (gepackt oder im Angebot)? Jedes gibt es je Expedition einmal. */
    giftOwn(id, r = this.run()) { return r.gear.some(g => g.id === id); },
    /* Familien der Fundstücke, die man dabeihat (auch was als Geschenk noch im Angebot liegt) */
    ownKin(r = this.run()) {
      return [...new Set([...this.packOwn(r), ...r.gshop.filter(k => this.isGift(k, r))].flatMap(k => { const g = this.piece(k, r); return g && AG.FINDS[g.id] ? AG.kinGroup(g.id) : []; }))];
    },
    /* n verschiedene Sorten aus ids. Eine davon ist immer verwandt mit etwas, das man schon hat; hat man noch nichts, kommen sie
       möglichst aus verschiedenen Familien. In zufälliger Reihenfolge, damit man den Verwandten nicht am Platz erkennt. */
    kinPick(ids, n, r = this.run()) {
      const pool = mix(ids.slice()), kin = this.ownKin(r), out = [], take = id => { out.push(id); pool.splice(pool.indexOf(id), 1); };
      if (kin.length) { const c = pool.find(id => AG.kinGroup(id).some(f => kin.includes(f))); if (c) take(c); }
      while (out.length < n && pool.length) { const fresh = kin.length ? null : pool.find(id => !AG.kinGroup(id).some(f => out.some(o => AG.kinGroup(o).includes(f)))); take(fresh || pool[0]); }
      return mix(out);
    },
    /* Nach einem Sieg (Station n): Glanzstück-Wahl nach dem ersten gewonnenen Elitekampf, sonst eins von drei Fundstücken.
       Die Angebote stehen fest, auch nach dem Neuladen. Nach dem letzten Kampf gibt es keine Wahl mehr. */
    winOpen(n, r = this.run()) {
      if (!n.fight || n.f >= this.FLOORS - 1 || this.choice(r) || !this.packOn(r) || !this.findsOn()) return false;
      if (!r.w3 && !r.ts) return false;
      return (n.t === 'elite' && this.giftOpen(r)) || (!!r.w3 && this.choiceOpen(r));
    },
    /* Glanzstück-Wahl öffnen (je Expedition einmal) */
    giftOpen(r = this.run()) {
      const ids = r.gl ? [] : this.giftIds(r);
      if (!ids.length) return false;
      r.gl = { opt: this.known(this.kinPick(ids, P.CHOICE, r)) };
      return true;
    },
    /* Eins von drei öffnen. Was man schon mit drei Sternen hat, liegt nicht mehr da. */
    choiceOpen(r = this.run()) {
      const full = this.packOwn(r).map(k => this.piece(k, r)).filter(g => (g.s || 1) >= AG.FIND.MAX).map(g => g.id), ids = this.findIds(r).filter(id => !full.includes(id));
      if (!ids.length) return false;
      r.ch = { opt: this.known(this.kinPick(ids, P.CHOICE, r)) };
      return true;
    },
    /* Gesehen: steht ab jetzt im Kodex */
    known(ids) { const K = AG.Save.state.pk = AG.Save.state.pk || {}, seen = K.fs = K.fs || {}; ids.forEach(id => { seen[id] = 1; }); return ids; },
    /* Die offene Wahl: { opt, ice } oder null. Das Glanzstück kommt zuerst. */
    choice(r = this.run()) { return r && r.gl && r.gl.opt ? r.gl : (r && r.ch) || null; },
    giftWaits(r = this.run()) { return !!this.choice(r); },
    /* Wohin kommt das gewählte (oder ein geschenktes) Fundstück? Ins Angebot: auf einen leeren Platz, sonst vorn – nie auf ein anderes
       Geschenk. War das Angebot eingefroren, weicht dort nur ein Stück Ausrüstung (das kommt wieder); liegen lauter Fundstücke aus,
       geht es in die Seitentasche. Liegen dort und im Angebot nur noch ungepackte Geschenke, wird das älteste dafür verkauft.
       → { i } oder { side } oder { i, sell: Stück } */
    giftSpot(r = this.run()) {
      const free = r.gshop.findIndex(k => !(k > 0)), side = this.sideFree(r), ice = r.gfrozen || (this.choice(r) || {}).ice;
      if (free >= 0) return { i: free };
      const gear = r.gshop.findIndex(k => k > 0 && !this.isFind(k, r)), any = r.gshop.findIndex(k => !this.isGift(k, r));
      if (gear < 0 && side >= 0 && (ice || any < 0)) return { side };
      if (any >= 0) return { i: ice && gear >= 0 ? gear : any };
      const old = r.gshop.filter(k => !AG.FINDS[this.piece(k, r).id].pick).sort((a, b) => a - b)[0] || r.gshop[0];
      return { i: r.gshop.indexOf(old), sell: old };
    },
    /* Stück g als Geschenk hinlegen (giftSpot). Was dafür im Angebot Platz macht, merkt es sich (g.un) und kommt danach zurück. → wohin */
    giftPut(g, r = this.run()) {
      const to = this.giftSpot(r);
      r.gear.push(g); r.recruit = true;
      if (to.side != null) { delete g.fr; this.setSide(to.side, g.k, r); }
      else { const o = r.gshop[to.i], p = o > 0 && this.piece(o, r); if (p && p.h) g.un = o; if (to.sell) { r.coins += P.SKIP; if (p.un) g.un = p.un; } r.gshop[to.i] = g.k; }
      const used = new Set([...this.packOwn(r), ...r.gshop.filter(k => k > 0)]);
      r.gear = r.gear.filter(x => x.h || used.has(x.k));
      return to;
    },
    /* Eins nehmen, es kostet nichts. → wohin es kam (giftPut), null wenn es nicht zur Wahl steht */
    giftTake(id) {
      const r = this.run(), w = this.choice(r);
      if (!w || !w.opt.includes(id)) return null;
      const g = { k: this.nextK(r), h: null, id, p: 0 }; if (!AG.FINDS[id].pick) g.fr = 1;
      const to = this.giftPut(g, r);
      if (w === r.gl) r.gl = { got: id }; else delete r.ch;
      AG.Save.write();
      return to;
    },
    /* Keins von den dreien: dafür so viel, wie es beim Zurückgeben brächte (nicht bei der Glanzstück-Wahl) */
    choiceSkip() { const r = this.run(); if (!r.ch || this.choice(r) !== r.ch) return 0; delete r.ch; r.coins += P.SKIP; AG.Save.write(); return P.SKIP; },
    /* Das gewählte Glanzstück und Geschenktes räumt niemand weg: Es bleibt im Angebot, bis es gepackt ist */
    isGift(k, r = this.run()) { const g = this.piece(k, r); return !!(g && AG.FINDS[g.id] && (g.fr || AG.FINDS[g.id].pick)); },

    /* Ein neues Fundstück fürs Angebot */
    newFind(r) {
      const ids = this.findIds(r), w = ids.map(id => this.findWeight(id, r)), sum = w.reduce((a, b) => a + b, 0);
      let x = Math.random() * sum, i = 0;
      while (i < ids.length - 1 && (x -= w[i]) >= 0) i++;
      while (i > 0 && !w[i]) i--;   // Rundung: nie eine Sorte, die gerade nicht ausliegen darf
      const g = { k: this.nextK(r), h: null, id: ids[i], p: 0 };
      r.gear.push(g);
      return g;
    },
    /* Der Laden zeigt ein Fundstück: Hat der Spielstand die Sorte noch nie gesehen, trägt diese Karte die Marke „Neu“,
       solange sie ausliegt. Ab jetzt kennt sie auch das Sammelalbum im Kodex. → true, wenn sich etwas geändert hat */
    findSeen(k, r = this.run()) {
      const g = this.piece(k, r), K = AG.Save.state.pk = AG.Save.state.pk || {}, seen = K.fs = K.fs || {};
      if (!g || !AG.FINDS[g.id] || seen[g.id]) return false;
      seen[g.id] = 1; g.nw = 1;
      return true;
    },
    /* Freie Plätze füllen. all: alles neu auslegen (Neu-Würfeln, frischer Laden); sonst nur Plätze, die noch nie belegt waren.
       Mit Fundstücken: vorn Ausrüstung, der letzte Platz ein Fundstück. Ist bei einem frischen Angebot keine Ausrüstung mehr
       übrig, füllen Fundstücke auch die vorderen Plätze. */
    packFill(r = this.run(), all) {
      if (!r.pack) return;
      const have = new Set(r.army.map(a => a.id)), finds = this.findsOn(), N = r.gshop.length, GEAR = finds ? N - 1 : N;
      // Stücke von Helden, die nicht mehr zur Gruppe gehören, verschwinden aus dem Angebot
      r.gshop = r.gshop.map(k => { const g = k > 0 && this.piece(k, r); return g && this.isGift(k, r) ? k : all || (k > 0 && (!g || (g.h && !have.has(g.h)))) ? 0 : k; });
      for (let i = 0; i < N; i++) {
        if (r.gshop[i] !== 0) continue;
        const pool = i < GEAR ? this.packPool(r) : [];
        if (pool.length) r.gshop[i] = pick(pool).k;
        else if (finds && (i >= GEAR || (all && r.army.length))) r.gshop[i] = this.newFind(r).k;
      }
      // Fundstücke, die weder ausliegen noch dabei sind, gibt es nicht mehr
      const used = new Set([...this.packOwn(r), ...r.gshop.filter(k => k > 0)]);
      r.gear = r.gear.filter(g => g.h || used.has(g.k));
    },
    /* Nach dem Kampf: frisches Angebot; eingefroren bleiben die ausliegenden Stücke, gekaufte Plätze füllen sich neu */
    packAfterFight(r = this.run()) {
      if (!r.pack) return;
      r.gear.forEach(g => { delete g.b; });
      // eingefroren und eine Wahl steht an: Ein gekaufter Platz bleibt für das gewählte Stück frei
      if (r.gfrozen && this.giftWaits(r)) { this.choice(r).ice = 1; const i = r.gshop.findIndex(k => k < 0); r.gfrozen = false; r.gshop = r.gshop.map((k, j) => k < 0 && j !== i ? 0 : k); this.packFill(r); }
      else if (r.gfrozen) { r.gfrozen = false; r.gshop = r.gshop.map(k => k < 0 ? 0 : k); this.packFill(r); }
      else this.packFill(r, true);
    },
    /* Lohnt Neu-Würfeln? Nur wenn es mehr Stücke gibt, als gerade ausliegen (Fundstücke gibt es immer neue) */
    packCanRoll(r = this.run()) { return r.coins >= 1 && (this.packPool(r).length > 0 || (this.findsOn() && r.army.length > 0)); },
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
    /* Belegung: Feld-Nummer → Stück (skip: diese Stücke zählen nicht; list: eine andere Lage, z. B. aus packAfter) */
    packGrid(r = this.run(), skip = [], list = r.pack.it) {
      const W = this.packSize()[0], g = new Map();
      list.forEach(it => { if (!skip.includes(it.k)) this.cellsAt(it.k, it.x, it.y, it.r, r).forEach(([x, y]) => g.set(y * W + x, it.k)); });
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
    /* Was passiert, wenn Stück k an (x, y) abgelegt wird? k liegt im Rucksack, in der Seitentasche oder im Angebot.
       → { ok, cells, shift, cost, join, mix, fuse }
         shift = [{ k, x, y, r } | { k, side }]: Stücke, die dafür Platz machen, und wohin sie rücken (leer = niemand; cost = wie weit)
         join = k: dort liegt das gleiche Fundstück, beide verschmelzen (braucht kein freies Feld); aus dem Angebot auch: das passende eines Rezepts
         mix  = k: dort liegt das passende eines Rezepts (nur aus der Seitentasche – im Rucksack tauschen die beiden)
         fuse = k: dort liegt ein Stück, mit dem es sich vereinen ließe (nur wenn kein glatter Tausch geht; nicht aus dem Angebot) */
    packPlan(k, x, y, rot, r = this.run()) {
      const W = this.packSize()[0], cells = this.cellsAt(k, x, y, rot, r), out = { ok: false, cells, shift: [], cost: 0 };
      if (!this.inPack(cells)) return out;
      const g = this.packGrid(r, [k]), hit = [...new Set(cells.map(([cx, cy]) => g.get(cy * W + cx)).filter(Boolean))];
      if (!hit.length) { out.ok = true; return out; }
      const me = this.packHas(k, r), side = this.sideAt(k, r), one = hit.length === 1 ? hit[0] : 0, to = one ? this.mergeTo(one, k, r) : null;
      if (to && (!to.mix || (!me && side < 0))) { out.ok = true; out.join = one; return out; }
      if (to && !me) { out.mix = one; return out; }
      if (one && me) {   // glatter Tausch: das getroffene Stück kommt genau auf die alte Ecke (wie es liegt, sonst gedreht)
        const o = this.packHas(one, r), mine = new Set(cells.map(([cx, cy]) => cy * W + cx)), g2 = this.packGrid(r, [k, one]);
        for (const orot of this.packRots(one, o.r, r)) {
          const oc = this.cellsAt(one, me.x, me.y, orot, r);
          if (this.inPack(oc) && oc.every(([cx, cy]) => !mine.has(cy * W + cx) && !g2.has(cy * W + cx))) { out.ok = true; out.shift = [{ k: one, x: me.x, y: me.y, r: orot }]; return out; }
        }
      }
      if (one && (me || side >= 0) && this.sideOn() && this.fuseTo(k, one, r)) { out.fuse = one; return out; }
      const s = this.packShove(k, hit, cells, x, y, r);
      if (s) { out.ok = true; out.shift = s.list; out.cost = s.cost; }
      return out;
    },
    /* Lagen eines Stücks: erst wie es liegt, dann gedreht (quadratische haben nur eine) */
    packRots(k, rot, r = this.run()) { const sh = AG.shapeOf(this.piece(k, r).id); return sh[0] === sh[1] ? [rot ? 1 : 0] : rot ? [1, 0] : [0, 1]; },

    /* Platz machen: Stück k liegt künftig auf cells (Ecke x, y). Wohin rücken die Stücke hit, die dort liegen?
       Am liebsten dahin, wo k war (gleich angeordnet), sonst daneben auf freie Felder, und nur wenn es gar nicht anders geht in die
       Seitentasche – dort wirken sie nicht. Kommt k selbst aus der Tasche, ist deren Platz der alte. Stücke, die nicht im Weg liegen,
       bleiben, wo sie sind. → { list: [{ k, x, y, r } | { k, side }], cost } oder null, wenn nicht alle unterkommen */
    packShove(k, hit, cells, x, y, r = this.run()) {
      const [W, H] = this.packSize(), N = c => c[1] * W + c[0], me = this.packHas(k, r), from = this.sideAt(k, r);
      const full = new Set([...this.packGrid(r, [k, ...hit]).keys(), ...cells.map(N)]), old = new Set(me ? this.cellsAt(k, me.x, me.y, me.r, r).map(N) : []);
      const slots = this.sideOn() ? this.sideList(r).map((o, i) => !o || i === from ? i : -1).filter(i => i >= 0) : [];
      const jobs = hit.map(o => {
        const it = this.packHas(o, r), id = this.piece(o, r).id, n = AG.shapeOf(id).reduce((a, b) => a * b), opts = [];
        for (const rot of this.packRots(o, it.r, r)) { const [w, h] = AG.shapeOf(id, rot);
          for (let cy = 0; cy + h <= H; cy++) for (let cx = 0; cx + w <= W; cx++) {
            const cs = this.cellsAt(o, cx, cy, rot, r).map(N);
            if (cs.some(c => full.has(c))) continue;
            const aside = Math.abs(cx - it.x) + Math.abs(cy - it.y) + (me ? 3 : 0);
            const swap = me ? Math.abs(cx - it.x - me.x + x) + Math.abs(cy - it.y - me.y + y) + 3 * cs.filter(c => !old.has(c)).length / n : 99;
            opts.push({ to: { k: o, x: cx, y: cy, r: rot }, cs, cost: Math.min(aside, swap) + (rot === (it.r ? 1 : 0) ? 0 : 0.7) });
          } }
        slots.forEach(i => opts.push({ to: { k: o, side: i }, cs: [-1 - i], cost: i === from ? 0 : 60 + n + i / 10 }));
        return opts.sort((a, b) => a.cost - b.cost);
      }).sort((a, b) => a.length - b.length);
      if (jobs.some(j => !j.length)) return null;
      const least = jobs.map((_, i) => jobs.slice(i).reduce((a, j) => a + j[0].cost, 0)), used = new Set(), cur = [];
      let best = null, steps = 0;
      const place = (i, cost) => {
        if (i === jobs.length) { best = { list: cur.map(o => o.to), cost }; return; }
        for (const o of jobs[i]) {
          if (best && cost + o.cost + (least[i + 1] || 0) >= best.cost) return;   // teurer als die beste Lösung bisher
          if (++steps > 6000) return;
          if (o.cs.some(c => used.has(c))) continue;
          o.cs.forEach(c => used.add(c)); cur.push(o);
          place(i + 1, cost + o.cost);
          o.cs.forEach(c => used.delete(c)); cur.pop();
        }
      };
      place(0, 0);
      return best;
    },
    /* Die Lage im Rucksack, nachdem k an (x, y) abgelegt wurde und die Stücke aus shift gerückt sind: [{ k, x, y, r }] */
    packAfter(k, x, y, rot, shift, r = this.run()) {
      const by = new Map((shift || []).map(s => [s.k, s]));
      return [...r.pack.it.filter(it => it.k !== k).map(it => by.get(it.k) || it).filter(it => it.side == null).map(it => ({ k: it.k, x: it.x, y: it.y, r: it.r ? 1 : 0 })), { k, x, y, r: rot ? 1 : 0 }];
    },
    /* Die Stücke aus shift rücken lassen (k selbst ist schon weg von seinem alten Platz) */
    packShift(shift, r) {
      shift.forEach(s => {
        const i = this.sideAt(s.k, r), it = this.packHas(s.k, r);
        if (i >= 0) this.setSide(i, 0, r);
        if (s.side != null) { r.pack.it = r.pack.it.filter(o => o.k !== s.k); this.setSide(s.side, s.k, r); }
        else if (it) { it.x = s.x; it.y = s.y; it.r = s.r ? 1 : 0; }
        else r.pack.it.push({ k: s.k, x: s.x, y: s.y, r: s.r ? 1 : 0 });
      });
    },

    /* Dasselbe für Platz i der Seitentasche. Liegt dort schon etwas (o), macht es Platz: Es kommt dahin, wo k lag (im Rucksack am liebsten
       auf dieselbe Ecke), sonst auf den anderen Taschenplatz, sonst irgendwo in den Rucksack */
    sidePlan(k, i, r = this.run()) {
      const o = this.sideList(r)[i], out = { ok: false, shift: [] }, me = this.packHas(k, r), from = this.sideAt(k, r);
      if (!this.sideOn() || i < 0 || i >= P.SIDE || o === k) return out;
      if (!o) { out.ok = true; return out; }
      const to = this.mergeTo(o, k, r), done = s => { out.ok = true; out.shift = [Object.assign({ k: o }, s)]; return out; };
      if (to && (!to.mix || (!me && from < 0))) { out.ok = true; out.join = o; return out; }
      if (from >= 0) return done({ side: from });
      if (me) {
        const [mw, mh] = AG.shapeOf(this.piece(k, r).id, me.r);
        let best = null;
        for (const rot of this.packRots(o, 0, r)) { const [w, h] = AG.shapeOf(this.piece(o, r).id, rot);
          for (let y = me.y - h + 1; y < me.y + mh; y++) for (let x = me.x - w + 1; x < me.x + mw; x++) {
            const q = Math.abs(x - me.x) + Math.abs(y - me.y) + rot * 0.5;
            if ((!best || q < best.q) && this.packFits(o, x, y, rot, [k], r)) best = { q, x, y, r: rot };
          } }
        if (best) return done({ x: best.x, y: best.y, r: best.r });
        if (this.fuseTo(k, o, r)) { out.fuse = o; return out; }
      }
      const free = this.sideFree(r);
      if (free >= 0) return done({ side: free });
      const it = r.pack.it; r.pack.it = it.filter(z => z.k !== k);   // k geht ja in die Tasche: Sein alter Platz ist frei
      const at = this.packSpot(o, r); r.pack.it = it;
      return at ? done(at) : out;
    },
    /* Fundstücke, die k gleichen und mit ihm verschmelzen könnten, wo immer sie liegen (im Rucksack zuerst) */
    packTwins(k, r = this.run()) { return this.packOwn(r).filter(o => { const to = o !== k && this.mergeTo(o, k, r); return to && !to.mix; }); },
    /* Fundstücke, mit denen k nach einem schon entdeckten Rezept zusammenpasst (unentdeckte verrät nichts: Die findet, wer sie nebeneinanderlegt) */
    mixMates(k, r = this.run()) { return this.packOwn(r).filter(o => { const to = o !== k && this.mergeTo(o, k, r); return to && to.mix && this.mixKnown(to.id); }); },
    /* Paare mit einem Stück aus der Seitentasche: [{ a, b }] – b liegt dort, a (im Rucksack, sonst auch in der Tasche) bleibt liegen */
    sidePairs(r = this.run()) {
      const out = [], used = new Set();
      if (!r.pack || !this.sideOn()) return out;
      this.sideList(r).forEach(k => { if (!k || used.has(k)) return; const a = [...this.packTwins(k, r), ...this.mixMates(k, r)].find(o => !used.has(o)); if (a) { used.add(a); used.add(k); out.push({ a, b: k }); } });
      return out;
    },
    /* Stücke, mit denen sich Fundstück k vereinen ließe, wo immer sie liegen */
    fuseMates(k, r = this.run()) { return this.packOwn(r).filter(o => o !== k && this.fuseTo(k, o, r)); },

    /* ---------- Kaufen, Umräumen, Drehen, Zurückgeben ---------- */
    packPrice(k, r = this.run()) { const g = this.piece(k, r); return g.fr ? 0 : P.price(g.id, g.s, r.rab); },
    /* Zurückgeben bringt den halben Preis – was seit dem letzten Kampf dafür bezahlt wurde, kommt voll zurück (verkauft, umentschieden).
       Mehr als bezahlt gibt es nie. */
    packRefund(k, r = this.run()) { const g = this.piece(k, r), v = P.price(g.id, g.s, r.rab), b = Math.min(g.b || 0, P.price(g.id, g.s)); return Math.max(P.refund(g.id, g.s, r.rab), b + Math.max(0, Math.floor((v - b) / 2))); },
    /* Seit dem letzten Kampf gekauft? Dann gibt es den ganzen Preis zurück */
    packFresh(k, r = this.run()) { const g = this.piece(k, r); return !!g.b && this.packRefund(k, r) >= P.price(g.id, g.s, r.rab); },
    /* Warum geht der Kauf nicht? 'coins' | 'room' | null */
    packBlock(i, r = this.run()) {
      const k = r.gshop[i];
      if (!(k > 0)) return 'gone';
      if (r.coins < this.packPrice(k, r)) return 'coins';
      return this.packSpot(k, r) || this.sideFree(r) >= 0 || this.packTwins(k, r).length || this.mixMates(k, r).length || this.packSqueeze(k, r) ? null : 'room';
    },
    /* Bekäme Stück k Platz, wenn andere rücken? (nur gefragt, wenn es nirgends frei hineinpasst) */
    packSqueeze(k, r = this.run()) {
      const c = this.packCells(r), [W, H] = this.packSize();
      if (c.all - c.used < AG.shapeOf(this.piece(k, r).id).reduce((a, b) => a * b)) return false;
      return this.packRots(k, 0, r).some(rot => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (this.packPlan(k, x, y, rot, r).ok) return true; return false; });
    },
    /* Bezahlen und aus der Auslage nehmen (wohin das Stück kommt, entscheidet, wer kauft) */
    packPay(i, r = this.run()) {
      const k = r.gshop[i];
      if (!(k > 0) || r.coins < this.packPrice(k, r)) return false;
      const g = this.piece(k, r);
      r.coins -= g.b = this.packPrice(k, r);
      const u = g.un && this.piece(g.un, r), back = u && r.army.some(a => a.id === u.h) && !this.packOwn(r).includes(g.un) && !r.gshop.includes(g.un);   // unter einem Geschenk liegt noch, was ihm Platz gemacht hat
      r.gshop[i] = back ? g.un : -1;
      delete g.nw; delete g.fr; delete g.un;
      return true;
    },
    packBuy(i, x, y, rot) {
      const r = this.run(), k = r.gshop[i], pl = k > 0 && this.packPlan(k, x, y, rot, r);
      if (!pl || !pl.ok || pl.join || !this.packPay(i, r)) return false;
      this.packShift(pl.shift, r);
      r.pack.it.push({ k, x, y, r: rot ? 1 : 0 });
      AG.Save.write();
      return true;
    },
    /* Kaufen und in die Seitentasche legen */
    sideBuy(i, slot) {
      const r = this.run(), k = r.gshop[i], pl = k > 0 && this.sidePlan(k, slot, r);
      if (!pl || !pl.ok || pl.join || !this.packPay(i, r)) return false;
      this.packShift(pl.shift, r);
      this.setSide(slot, k, r);
      AG.Save.write();
      return true;
    },
    /* Verschmelzen durch Ablegen: Fundstück k (aus Rucksack, Seitentasche oder Angebot) auf das gleiche onto – oder auf das passende eines
       Rezepts: Dann wird aus onto das neue Fundstück. onto bleibt, wo es liegt.
       → { id, s, gr, k } oder null, bei einem Rezept dazu mix und from: [die beiden Teile], neu = zum ersten Mal entdeckt */
    packJoin(k, onto) {
      const r = this.run(), i = r.gshop.indexOf(k), to = r.pack && this.packOwn(r).includes(onto) && (i >= 0 || this.packOwn(r).includes(k)) ? this.mergeTo(onto, k, r) : null;
      if (!to || (i >= 0 && !this.packPay(i, r))) return null;
      const g = this.piece(onto, r), K = AG.Save.state.pk = AG.Save.state.pk || {};
      if (to.mix) { to.from = [g.id, this.piece(k, r).id]; const seen = K.fs = K.fs || {}; if (!seen[to.id]) { seen[to.id] = 1; to.neu = 1; } g.id = to.id; }
      else K.merge = 1;
      g.s = to.s; if (to.gr) g.gr = to.gr; delete g.nw;
      const sl = Math.max(g.sl || 0, this.piece(k, r).sl || 0); if (sl && AG.FINDS[g.id].kri) g.sl = sl;   // geschliffen bleibt geschliffen
      const paid = (g.b || 0) + (this.piece(k, r).b || 0); if (paid) g.b = paid;
      this.packTake(k, r);
      r.gear = r.gear.filter(x => x.k !== k);
      AG.Save.write();
      return Object.assign(to, { k: onto });
    },
    /* Umräumen ist frei, auch aus der Seitentasche in den Rucksack: 'move', 'swap' oder false (Verschmelzen macht packJoin) */
    packMove(k, x, y, rot) {
      const r = this.run(), me = this.packHas(k, r), side = this.sideAt(k, r), pl = (me || side >= 0) && this.packPlan(k, x, y, rot, r);
      if (!pl || !pl.ok || pl.join) return false;
      if (side >= 0) this.setSide(side, 0, r);
      this.packShift(pl.shift, r);
      if (me) { me.x = x; me.y = y; me.r = rot ? 1 : 0; }
      else r.pack.it.push({ k, x, y, r: rot ? 1 : 0 });
      AG.Save.write();
      return pl.shift.length ? 'swap' : 'move';
    },
    /* In die Seitentasche legen: 'move', 'swap' oder false */
    sideMove(k, i) {
      const r = this.run(), pl = this.packOwn(r).includes(k) && this.sidePlan(k, i, r);
      if (!pl || !pl.ok || pl.join) return false;
      this.packTake(k, r);
      this.packShift(pl.shift, r);
      this.setSide(i, k, r);
      AG.Save.write();
      return pl.shift.length ? 'swap' : 'move';
    },
    /* Drehen an Ort und Stelle: der nächste Platz, der die alten Felder berührt. Ist keiner frei, rücken die Stücke daneben. */
    packRotate(k) {
      const r = this.run(), me = this.packHas(k, r);
      if (!me) return false;
      const sh = AG.shapeOf(this.piece(k, r).id); if (sh[0] === sh[1]) return false;
      const W = this.packSize()[0], old = new Set(this.cellsAt(k, me.x, me.y, me.r, r).map(([x, y]) => y * W + x)), rot = me.r ? 0 : 1;
      let best = null;
      const [w, h] = AG.shapeOf(this.piece(k, r).id, rot);
      for (let y = me.y - h + 1; y <= me.y + sh[me.r ? 0 : 1] - 1; y++) for (let x = me.x - w + 1; x <= me.x + sh[me.r ? 1 : 0] - 1; x++) {
        if (!this.cellsAt(k, x, y, rot, r).some(([cx, cy]) => old.has(cy * W + cx))) continue;
        const pl = this.packPlan(k, x, y, rot, r); if (!pl.ok || pl.join) continue;
        const d = Math.abs(x - me.x) + Math.abs(y - me.y) + (pl.shift.length ? 10 + 5 * pl.shift.length + pl.cost : 0);
        if (!best || d < best.d) best = { x, y, d };
      }
      return !!best && !!this.packMove(k, best.x, best.y, rot);
    },
    /* Zurückgeben: halber Preis (aufgerundet; bei verschmolzenen Fundstücken die Hälfte dessen, was in ihnen steckt), frisch Gekauftes
       bis zum nächsten Kampf voll (packRefund). Das Stück liegt danach wieder in der Auslage (auf Platz slot, sonst dem ersten leeren),
       solange sein Held zur Gruppe gehört und ein Platz frei ist – sonst kommt es mit einem späteren Angebot wieder.
       Ein Fundstück, für das kein Platz frei ist, ist weg – nur das gewählte Glanzstück nicht: Es nimmt dann den Platz eines anderen Stücks ein. */
    packReturn(k, slot) {
      const r = this.run();
      if (!this.packOwn(r).includes(k)) return -1;
      const g = this.piece(k, r), v = this.packRefund(k, r);
      delete g.b;
      this.packTake(k, r);
      r.coins += v;
      if (!g.h || r.army.some(a => a.id === g.h)) {
        let i = slot != null && !(r.gshop[slot] > 0) ? slot : r.gshop.findIndex(x => !(x > 0));
        if (i < 0 && this.isGift(k, r)) i = Math.max(0, r.gshop.findIndex(x => !this.isFind(x, r)));
        if (i >= 0) r.gshop[i] = k;
      }
      this.packFill(r);
      AG.Save.write();
      return v;
    },

    /* Feld, das beim Antippen von (cx, cy) belegt wird: am liebsten mit dem getippten Feld oben links, sonst so, dass es das Feld überdeckt,
       erst wie das Stück liegt, dann gedreht. Hier rückt niemand: Beim Tippen sieht man vorher nicht, wohin. → { x, y, r } oder null */
    packNear(k, cx, cy, rot, r = this.run()) {
      for (const o of this.packRots(k, rot, r)) {
        const [w, h] = AG.shapeOf(this.piece(k, r).id, o);
        let best = null;
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((!best || i + j < best.d) && this.packFits(k, cx - i, cy - j, o, [k], r)) best = { x: cx - i, y: cy - j, r: o, d: i + j };
        if (best) return best;
      }
      return null;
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
       Fundstücke stehen hier nicht drin: Was sie typischerweise bringen, steckt als Faktor im Kampf (fight.fm, AG.PACK.FIND).
       Sternfelder (AG.UNLOCKS): Erreichbar ist ein Sternfeld, wenn die gesuchte Art mit im Rucksack liegt (Schuhe: wenn ein Feld
       frei bleibt). Davon erfüllt eine ordentliche Gruppe gut zwei Drittel (star) – die der stärksten Stücke zuerst.
       → { held: [{ id, plus, k, star }] } (für die Einschätzung auf der Gebietskarte; star = erfüllte Sternfelder) */
    TYP: { perFight: 3.4, late: [0, 1.5, 5.5, 10.5], luck: 0.9, room: 0.95, star: 0.7 },
    packTypical(ids, i, noStars) {
      const out = {}; ids.forEach(h => { out[h] = []; });
      if (!this.packKnown() && i < 3) return out;
      const T = this.TYP, [W, H] = this.packSize(), cells = g => AG.shapeOf(g.id).reduce((a, b) => a * b);
      let coins = Math.round(Math.max(0, T.perFight * (i + 1) - T.late[Math.max(0, Math.min(3, ids.length - 3))]) * T.luck), room = Math.floor(W * H * T.room);
      const all = ids.flatMap(h => { const bare = AG.heroPower(h, null, []);
        return AG.wornBy(h).map(w => { const g = { h, id: w.id, plus: w.plus || 0 }; g.gain = AG.heroPower(h, null, [g]) / bare; return g; }); });
      const got = [];
      all.sort((a, b) => b.gain - a.gain || cells(a) - cells(b)).forEach(g => {
        const p = P.price(g.id), c = cells(g);
        if (p > coins || c > room) return;
        coins -= p; room -= c; const e = { id: g.id, plus: g.plus, k: out[g.h].length + 1 }; out[g.h].push(e); got.push(e);
      });
      if (noStars || !this.starsOn()) return out;
      // erreichbare Sternfelder je Stück, dann reihum vergeben: erst je eins (stärkste Stücke zuerst), dann die zweiten der legendären
      this.typStars(got, W * H - got.reduce((a, g) => a + cells(g), 0));
      return out;
    },
    /* Trägt in die gepackten Stücke got ein, welche Sternfelder eine ordentliche Gruppe davon erfüllt (free: freie Felder) */
    typStars(got, free) {
      const type = g => AG.ITEMS[g.id].type;
      const can = got.map(g => { const n = AG.STAR.count(g.id); if (!n) return 0; const want = AG.STAR.SEEK[AG.pieceKind(g.id)];
        return Math.min(n, want === 'free' ? free : got.filter(x => x !== g && type(x) === want).length); });
      let left = Math.round(can.reduce((a, b) => a + b, 0) * this.TYP.star);
      for (let lv = 1; lv <= 2 && left > 0; lv++) got.forEach((g, j) => { if (left > 0 && can[j] >= lv) { g.star = lv; left--; } });
    },

    /* Die Ausrüstung der eigenen Gruppe vor dem i-ten Kampf so gepackt wie die der Mustergruppe (was je Feld am meisten bringt zuerst),
       ohne Fundstücke → { Held: [Stücke] }. Für den Vergleich auf der Gebietskarte: Beide müssen gleich gut gepackt sein. */
    packBest(ids, i) {
      const T = this.TYP, out = {}, all = [], cells = id => AG.shapeOf(id).reduce((a, b) => a * b);
      let coins = Math.round(Math.max(0, T.perFight * (i + 1) - T.late[Math.max(0, Math.min(3, ids.length - 3))]) * T.luck), room = this.packSize().reduce((a, b) => a * b);
      ids.forEach(h => { out[h] = []; const bare = AG.heroPower(h, null, []);
        AG.wornBy(h).forEach(w => { const g = { id: w.id, plus: w.plus || 0 }; all.push({ h, g, v: (AG.heroPower(h, null, [g]) - bare) / cells(w.id) }); }); });
      all.sort((a, b) => b.v - a.v).forEach(({ h, g }) => { const p = P.price(g.id), c = cells(g.id); if (p > coins || c > room) return; coins -= p; room -= c; out[h].push(g); });
      return out;
    },

    /* Die Mustergruppe einer Stufe (AG.MUSTER) vor ihrem i-ten Kampf (ab 0) im Abschnitt sec, ordentlich gepackt:
       → [{ id, st: Sterne, stats: Kampfwerte, n: Fundstücke im Rucksack }]. Hängt nicht am Spielstand – für alle gleich.
       Von ihren Stücken kommt hinein, was am meisten bringt, solange Sternfunken und Platz reichen; davor nimmt sie so viele
       Fundstücke, wie die Gruppe am Ende am stärksten macht. bare: ohne Fundstücke und
       Sternfelder (für den Vergleich auf der Gebietskarte). */
    musterTeam(stage, sec, i, bare) {
      const M = AG.MUSTER, [lv, , schm, alch, sat, rk] = M.at(stage), ids = M.ids.slice(0, M.count(stage, i)), T = this.TYP;
      const cells = id => AG.shapeOf(id).reduce((a, b) => a * b), open = (stage || 1) > 1 || i >= 3;   // in der allerersten Expedition ist der Rucksack im ersten Abschnitt noch zu
      const gear = M.gear(stage).filter(g => ids.includes(g.h));
      const team = nf => {
        const items = {}; ids.forEach(h => { items[h] = []; });
        let n = 0, room = open ? P.size(sat).reduce((a, b) => a * b) : 0;
        // was für den Rucksack bleibt, richtet sich nach der ganzen Gruppe – auch der Held, der noch fehlt, will bezahlt sein
        let coins = Math.round(Math.max(0, T.perFight * (i + 1) - T.late[Math.max(0, Math.min(3, lv.length - 3))]) * T.luck);
        const take = (id, c) => { const p = P.price(id); if (p > coins || c > room) return false; coins -= p; room -= c; return true; };
        const finds = M.findsAt(stage).slice(0, nf).filter(([f]) => take(f, 1) && ++n);
        const got = [];
        gear.forEach(g => { if (!take(g.id, cells(g.id))) return; const e = { id: g.id, plus: g.plus, k: got.length + 1 }; got.push(e); items[g.h].push(e); });
        if (stage >= AG.STAR.AT && !bare) this.typStars(got, room);
        finds.forEach(([f, hs], j) => hs.forEach(h => { if (items[h] && items[h].length) items[h].push(Object.assign({ id: f, s: 1, n: hs.length, k: 90 + j }, AG.FINDS[f].kri ? { e: AG.krSec(f, 1), ek: [] } : null)); }));
        return ids.map((id, j) => { const st = j < sec ? 2 : 1; return { id, st, n, stats: AG.villageStats(AG.calcStats(id, lv[j], st, items[id]), schm, alch, rk ? rk[j] : 1) }; });
      };
      let best = null, bp = 0;
      for (let nf = bare || stage < P.FIND_AT ? 0 : M.maxFinds(stage); nf >= 0; nf--) {
        const t = team(nf), p = t.reduce((x, m) => x + AG.statPower(m.id, m.stats), 0);
        if (p > bp) { bp = p; best = t; }
      }
      return best;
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
    /* Was Gruppenmitglied a aus dem Rucksack bekommt: seine Stücke, die Fundstücke, die eins davon berühren,
       und die Fundstücke, die in seinen vereinten Stücken stecken → [{ id, plus }] */
    packItems(a, field, r = this.run()) {
      const f = field || this.fieldArmy(r);
      if (!this.packOn(r) || this.wearer(a.id, f) !== a) return [];
      const lv = this.starLevels(r);
      return [...this.packOf(a.id, r).map(g => ({ id: g.id, plus: g.p, k: g.k, star: lv.get(g.k) || 0 })), ...this.packBoosts(a, f, r)];
    },

    /* ---------- Sternfelder ---------- */
    /* Seltene und bessere Stücke suchen an einer festen Fuge einen bestimmten Nachbarn (AG.STAR). */
    starsOn() { return AG.unl('sternfelder'); },
    /* Die Sternfelder von Stück id, läge es bei (x, y, rot): [{ x, y, dx, dy, nx, ny }] – x/y = sein Feld an der Fuge, nx/ny = das Feld dahinter.
       Gedreht wird im Uhrzeigersinn (wie das Bild): Feld (cx, cy) → (h − 1 − cy, cx), Richtung (dx, dy) → (−dy, dx). */
    starSpots(id, x, y, rot) {
      const n = AG.STAR.count(id);
      if (!n) return [];
      const h = AG.shapeOf(id)[1];
      return AG.STAR.SPOT[AG.pieceKind(id)].slice(0, n).map(([cx, cy, dx, dy]) => {
        const [px, py, ex, ey] = rot ? [h - 1 - cy, cx, -dy, dx] : [cx, cy, dx, dy];
        return { x: x + px, y: y + py, dx: ex, dy: ey, nx: x + px + ex, ny: y + py + ey };
      });
    },
    /* Liegt hinter der Fuge, was das Stück sucht? grid = Belegung (packGrid). Der Rand des Rucksacks zählt nicht als freies Feld;
       ein Fundstück ist weder Ausrüstung noch frei. Ruhende Stücke zählen als Nachbar mit. */
    starOk(id, sp, grid, r = this.run()) {
      const [W, H] = this.packSize();
      if (sp.nx < 0 || sp.ny < 0 || sp.nx >= W || sp.ny >= H) return false;
      const want = AG.STAR.SEEK[AG.pieceKind(id)], o = grid.get(sp.ny * W + sp.nx);
      if (want === 'free') return !o;
      const I = o && AG.ITEMS[this.piece(o, r).id];
      return !!I && I.type === want;
    },
    /* Sternfelder eines gepackten Stücks mit ihrem Stand: [{ …, ok }] (leer, solange es keine Sternfelder gibt, und für Stücke ohne Sternfeld) */
    starsOf(k, r = this.run(), grid) {
      const me = this.packHas(k, r), g = this.piece(k, r);
      if (!me || !g || !g.h || !this.starsOn()) return [];
      const G = grid || this.packGrid(r), w = this.wished(k, r, r.pack.it, G);
      return this.starSpots(g.id, me.x, me.y, me.r).map(sp => Object.assign(sp, w ? { ok: true, wish: w } : { ok: this.starOk(g.id, sp, G, r) }));
    },
    /* Berührt Stück k einen Wunschstern? Dann sind alle seine Sternfelder golden. → der Wunschstern oder 0 (list, grid: eine andere Lage) */
    wished(k, r = this.run(), list = r.pack.it, grid) { return list.some(it => this.gives('wish', it.k, r)) ? this.packTouch(k, r, list, grid).find(o => this.gives('wish', o, r)) || 0 : 0; },
    /* Stufe der Sternfeld-Wirkung je gepacktem Stück: Stück → 1 (oder 2, wenn beide Sternfelder eines legendären Stücks erfüllt sind) */
    starLevels(r = this.run()) {
      const out = new Map();
      if (!r || !r.pack || !this.starsOn()) return out;
      const G = this.packGrid(r);
      r.pack.it.forEach(it => { const n = this.starsOf(it.k, r, G).filter(s => s.ok).length; if (n) out.set(it.k, n); });
      return out;
    },
    /* Ruht das Stück? (Träger nicht in der Gruppe oder sicher nicht auf dem Feld) – ein Fundstück ruht, solange es niemanden stärkt,
       Feenstaub, Stimmgabel, Prisma und Wunschstern, solange sie nichts Passendes berühren */
    packRests(k, r = this.run(), field) {
      const g = this.piece(k, r), f = field || this.fieldArmy(r, true);
      return g.h ? !this.wearer(g.h, f) : this.helps(k, r) ? !this.helpFor(k, r, f).length : !this.findFor(k, r, f).length && !this.tuneFor(k, r).length;
    },

    /* ---------- Fundstücke: Berührung und Vereinen ---------- */
    /* Stücke, die Stück k im Rucksack berührt (Kante an Kante, nicht über Eck); list: eine andere Lage, z. B. aus packAfter, grid: ihre Belegung */
    packTouch(k, r = this.run(), list = r.pack.it, grid) {
      const me = list.find(x => x.k === k);
      if (!me) return [];
      const [W, H] = this.packSize(), g = grid || this.packGrid(r, [], list), out = [];
      this.cellsAt(k, me.x, me.y, me.r, r).forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
        const o = g.get(ny * W + nx);
        if (o && o !== k && !out.includes(o)) out.push(o);
      }));
      return out;
    },
    /* Wen stärkt Fundstück k? Die Träger der Stücke, die es berührt (jeden einmal). Feenstaub, Stimmgabel, Prisma und Wunschstern stärken keinen Helden. */
    findFor(k, r = this.run(), field, id) {
      const f = field || this.fieldArmy(r), out = [];
      if (this.helps(k, r, id)) return out;
      this.packTouch(k, r).forEach(o => { const g = this.piece(o, r), w = g.h && this.wearer(g.h, f); if (w && !out.includes(w)) out.push(w); });
      return out;
    },
    /* Hat Fundstück k die Wirkung key? */
    gives(key, k, r = this.run()) { const g = this.piece(k, r), F = g && AG.FINDS[g.id]; return !!(F && F.fx[key]); },
    /* Ist Stück k der Feenstaub (hebt berührte Fundstücke um einen Stern)? */
    lifts(k, r = this.run()) { return this.gives('lift', k, r); },
    /* Die Fundstücke, die Feenstaub k gerade hebt: berührte Fundstücke mit Sternen, die noch nicht drei haben */
    liftFor(k, r = this.run()) {
      return this.lifts(k, r) ? this.packTouch(k, r).filter(o => { const g = this.piece(o, r), F = AG.FINDS[g.id]; return F && !F.glanz && (g.s || 1) < AG.FIND.MAX; }) : [];
    },
    /* Ist Stück k eine Stimmgabel (zählt für berührte Kristalle wie goldene Sterne)? Und welche Kristalle berührt sie, welche das Prisma? */
    tunes(k, r = this.run()) { return this.gives('fork', k, r); },
    tuneFor(k, r = this.run()) { return this.tunes(k, r) || this.gives('prism', k, r) ? this.packTouch(k, r).filter(o => this.isKri(o, r)) : []; },
    /* Die Stücke mit Sternmarke, die Wunschstern k berührt */
    wishFor(k, r = this.run(), field) { const f = field || this.fieldArmy(r, true);
      return this.starsOn() && this.gives('wish', k, r) ? this.packTouch(k, r).filter(o => { const g = this.piece(o, r); return g.h && AG.STAR.count(g.id) && this.wearer(g.h, f); }) : []; },
    /* Stärkt Stück k nur andere Stücke statt Helden (Feenstaub, Stimmgabel, Prisma, Wunschstern)? Und welche gerade?
       Der Singkristall kann beides: Er wirkt für Helden und beschleunigt Kristalle daneben. id: als wäre es schon dieses Fundstück (Rezept). */
    helps(k, r = this.run(), id) { const g = this.piece(k, r), F = g && AG.FINDS[id || g.id]; return !!F && Object.keys(F.fx).every(x => AG.FIND.HELP.includes(x)); },
    helpFor(k, r = this.run(), field) { return this.lifts(k, r) ? this.liftFor(k, r) : this.gives('wish', k, r) ? this.wishFor(k, r, field) : this.tuneFor(k, r); },
    /* Aufladen: Alle wie viel Sekunden entlädt sich jeder gepackte Kristall? Jeder goldene Stern an einem Stück, das er berührt, spart eine
       Sekunde (ruhende Stücke zählen nicht), eine Stimmgabel daneben so viele, wie sie Sterne hat. list: eine andere Lage (Vorschau beim Ziehen).
       → Map(Kristall → { e: Sekunden, gold: goldene Sterne, ek: [berührte Stücke mit goldenem Stern], x2: berührt ein Prisma }) */
    krSecs(r = this.run(), field, list = r.pack.it) {
      const out = new Map(), kr = list.filter(it => this.isKri(it.k, r));
      if (!kr.length) return out;
      const f = field || this.fieldArmy(r, true), G = this.packGrid(r, [], list), gold = new Map();
      if (this.starsOn()) list.forEach(it => { const g = this.piece(it.k, r); if (!g.h || !this.wearer(g.h, f)) return;
        const sps = this.starSpots(g.id, it.x, it.y, it.r), n = sps.length && (this.wished(it.k, r, list, G) ? sps : sps.filter(sp => this.starOk(g.id, sp, G, r))).length; if (n) gold.set(it.k, n); });
      kr.forEach(it => {
        const ek = [], t = this.packTouch(it.k, r, list, G); let n = 0, x2 = 0;
        t.forEach(o => { if (gold.has(o)) { n += gold.get(o); ek.push(o); } else if (this.tunes(o, r)) n += AG.findStars(this.piece(o, r)); else if (this.gives('prism', o, r)) x2 = 1; });
        out.set(it.k, { e: AG.krSec(this.piece(it.k, r).id, n + (this.piece(it.k, r).sl || 0), AG.findStars(this.piece(it.k, r))), gold: n, ek, x2 });
      });
      return out;
    },
    /* Hebt ein Feenstaub Fundstück k? */
    lifted(k, r = this.run()) { const g = this.piece(k, r), F = g && AG.FINDS[g.id]; return !!(F && !F.glanz && (g.s || 1) < AG.FIND.MAX && this.packHas(k, r) && this.packTouch(k, r).some(o => this.lifts(o, r))); },
    /* Sterne, mit denen Fundstück k zählt: seine eigenen, neben dem Feenstaub einer mehr (höchstens drei) */
    findStars(k, r = this.run()) { const g = this.piece(k, r); return AG.FINDS[g.id].glanz ? 1 : (g.s || 1) + (this.lifted(k, r) ? 1 : 0); },
    /* Verwandte: die Fundstücke derselben Familie, die Fundstück k berührt (Glanzstücke zählen mit). Je Verwandtem wirkt k um AG.REL stärker. */
    kinOf(k, r = this.run(), list = r.pack.it, grid) {
      const g = this.piece(k, r), fam = g && AG.FINDS[g.id] && AG.FINDS[g.id].fam;
      return fam ? this.packTouch(k, r, list, grid).filter(o => { const F = AG.FINDS[this.piece(o, r).id]; return F && F.fam && F.fam.some(f => fam.includes(f)); }) : [];
    },
    /* Alle Paare von Verwandten, die sich berühren: [{ a, b }] (für die goldenen Laschen) */
    kinPairs(r = this.run(), list = r.pack.it) {
      const g = this.packGrid(r, [], list), out = [];
      list.forEach(it => { if (this.isFind(it.k, r)) this.kinOf(it.k, r, list, g).forEach(b => { if (it.k < b) out.push({ a: it.k, b }); }); });
      return out;
    },
    /* Fundstück k mit seinem Stand von jetzt, so wie es für einen Helden zählt: { id, k, s, n, gr, v } (n = wie viele Helden es stärkt, v = Verwandte daneben),
       bei einem Kristall dazu e = Sekunden bis zur Entladung, ek = berührte Stücke mit goldenem Stern und x2 = entlädt sich doppelt */
    findState(k, r = this.run(), field) {
      const g = this.piece(k, r), f = field || this.fieldArmy(r), kr = AG.FINDS[g.id].kri && (this.packHas(k, r) ? this.krSecs(r, f).get(k) : { e: AG.krSec(g.id, g.sl, g.s), ek: [] });
      return Object.assign({ id: g.id, k, s: this.packHas(k, r) ? this.findStars(k, r) : g.s || 1, n: this.findFor(k, r, f).length, gr: g.gr || 0, v: this.packHas(k, r) ? this.kinOf(k, r).length : 0 }, kr ? Object.assign({ e: kr.e, ek: kr.ek }, kr.x2 ? { x2: 1 } : null) : null);
    },
    /* Gepackte Fundstücke, die für Gruppenmitglied a wirken (die liegenden) */
    packFinds(a, field, r = this.run()) {
      if (!r.pack) return [];
      const f = field || this.fieldArmy(r);
      return r.pack.it.filter(it => this.isFind(it.k, r) && this.findFor(it.k, r, f).includes(a)).map(it => this.piece(it.k, r));
    },
    /* Fundstücke, die in den gepackten, vereinten Stücken von Held id stecken: [{ id: Fundstück, k: das Stück }] */
    packSets(id, r = this.run()) { return this.packOf(id, r).filter(g => g.f).map(g => ({ id: g.f, k: g.k, s: g.fs || 1, set: 1 })); },
    /* Alles, was a an Fundstücken stärkt: liegende und eingefasste (nur für den Träger), jede Sorte einmal – die stärkste.
       → [{ id, k, s, n, gr, set }] (k = das Fundstück, bei einer Fassung das Stück, in dem es steckt) */
    packBoosts(a, field, r = this.run()) {
      const f = field || this.fieldArmy(r);
      return this.wearer(a.id, f) === a ? AG.findBest([...this.packSets(a.id, r), ...this.packFinds(a, f, r).map(g => this.findState(g.k, r, f))]) : [];
    },
    /* Lässt sich Stück g mit Fundstück F vereinen? Nur graue und gewöhnliche Stücke der passenden Art, jedes einmal je Expedition. */
    fusable(F, g) { const I = AG.ITEMS[g.id]; return !!(F.to && I && g.h && !g.c && F.fits.includes(I.kind) && (I.rarity === 'base' || I.rarity === 'common')); },
    /* Was entsteht, wenn Fundstück f mit Stück k vereint wird? (null = passt nicht) */
    fuseTo(f, k, r = this.run()) {
      const F = AG.FINDS[(this.piece(f, r) || {}).id], g = this.piece(k, r);
      return this.fuseOn() && F && g && this.fusable(F, g) ? F.to : null;
    },
    /* Alle Paare, die im Rucksack nebeneinander liegen und sich vereinen lassen: [{ f, k, to }] */
    packFuses(r = this.run()) {
      const out = [];
      if (!r.pack || !this.fuseOn()) return out;
      r.pack.it.forEach(it => { if (this.isFind(it.k, r)) this.packTouch(it.k, r).forEach(k => { const to = this.fuseTo(it.k, k, r); if (to) out.push({ f: it.k, k, to }); }); });
      return out;
    },
    /* Vereinen: Das Fundstück verschwindet vom Feld, sein Platz wird frei. Das Stück verwandelt sich an Ort und Stelle (Form und Träger
       bleiben, die Schmiedestufe auch) und behält das Fundstück als Fassung (g.f): Dessen Wirkung gilt weiter für den Träger.
       Nur für diese Expedition. Gemerkt wird, welche Kombination der Spielstand schon kennt (Kodex).
       any: auch wenn sie sich nicht berühren (das Fundstück wurde auf das Stück gezogen, etwa aus der Seitentasche). */
    packFuse(f, k, any) {
      const r = this.run(), own = r && r.pack ? this.packOwn(r) : [], near = own.includes(f) && own.includes(k) && (any ? this.sideOn() : !!this.packHas(f, r) && !!this.packHas(k, r) && this.packTouch(f, r).includes(k)), to = near ? this.fuseTo(f, k, r) : null;
      if (!to) return null;
      const g = this.piece(k, r), fid = this.piece(f, r).id, K = AG.Save.state.pk = AG.Save.state.pk || {};
      g.c = g.id; g.id = to; g.f = fid; g.fs = this.piece(f, r).s || 1;
      this.packTake(f, r);
      r.gear = r.gear.filter(x => x.k !== f);
      (K.fuse = K.fuse || {})[fid] = 1;
      AG.Save.write();
      return to;
    },

    /* ---------- Fundstücke: Verschmelzen ---------- */
    /* Was entsteht, wenn die Fundstücke a und b verschmelzen? Zwei gleiche mit gleich vielen Sternen ergeben eins mit einem Stern mehr
       (höchstens drei). Glanzstücke verschmelzen nicht. Zwei Keimlinge zählen ihr Wachstum zusammen.
       Rezepte: Zwei verschiedene, die zusammenpassen (AG.mixOf), ergeben mit gleich vielen Sternen ein neues mit ebenso vielen (mix: 1).
       → { id, s, gr, mix } oder null */
    mergeTo(a, b, r = this.run()) {
      const ga = this.piece(a, r), gb = this.piece(b, r), F = ga && AG.FINDS[ga.id];
      if (!this.mergeOn() || !F || !gb || a === b || !AG.FINDS[gb.id] || (ga.s || 1) !== (gb.s || 1)) return null;
      if (ga.id !== gb.id) { const id = this.mixOn() && AG.mixOf(ga.id, gb.id); return id ? { id, s: ga.s || 1, gr: 0, mix: 1 } : null; }
      if (F.glanz || (ga.s || 1) >= AG.FIND.MAX) return null;
      return { id: ga.id, s: (ga.s || 1) + 1, gr: (ga.gr || 0) + (gb.gr || 0) };
    },
    /* Alle Paare, die im Rucksack nebeneinander liegen und verschmelzen können: [{ a, b }] – a ist das zuerst gepackte, es bleibt liegen.
       Jedes Fundstück gehört zu höchstens einem gleichen Paar (liegen drei gleiche beisammen, zeigt sich das zweite Paar nach dem ersten).
       Passt es daneben auch in ein Rezept, zeigen sich beide Möglichkeiten: Welche besser ist, entscheidet der Spieler. */
    packMerges(r = this.run()) {
      const out = [], used = new Set();
      if (!r.pack || !this.mergeOn()) return out;
      r.pack.it.forEach((it, i) => { if (!this.isFind(it.k, r)) return;
        this.packTouch(it.k, r).forEach(o => { const to = r.pack.it.findIndex(x => x.k === o) > i && this.mergeTo(it.k, o, r), key = k => (to.mix ? 'm' : '') + k;
          if (!to || used.has(key(it.k)) || used.has(key(o))) return;
          used.add(key(it.k)); used.add(key(o)); out.push({ a: it.k, b: o }); }); });
      return out;
    },
    /* Verschmelzen: Das stärkere Fundstück bleibt auf dem Feld des zuerst gepackten, das andere Feld wird frei. → { id, s, gr, k } oder null */
    packMerge(a, b) {
      const r = this.run();
      if (!r || !r.pack || !this.packHas(a, r) || !this.packHas(b, r) || !this.packTouch(a, r).includes(b)) return null;
      const ia = r.pack.it.findIndex(x => x.k === a), ib = r.pack.it.findIndex(x => x.k === b);
      return ia < ib ? this.packJoin(b, a) : this.packJoin(a, b);
    },
    /* Nach einem Sieg wächst jeder Keimling im Rucksack: je Stern um seinen Wert (neben dem Feenstaub zählt ein Stern mehr).
       → [{ k, by, gr }] (was gewachsen ist, für die Bilanz) */
    packWin(r = this.run()) {
      const out = [];
      if (!r || !r.pack || r.daily) return out;
      r.pack.it.forEach(it => { const g = this.piece(it.k, r), F = g && AG.FINDS[g.id]; if (!F || !F.fx.grow) return;
        const by = F.fx.grow * this.findStars(it.k, r); g.gr = (g.gr || 0) + by; out.push({ k: it.k, by, gr: g.gr }); });
      return out;
    }
  });
})();
