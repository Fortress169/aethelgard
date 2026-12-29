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
                                     Sobald es Fundstücke gibt, gehört der letzte Platz einem davon – im Flüsterwald alle bis auf den ersten.
     run.gr    = 1: großer Rucksack (Flüsterwald, seit 0.9.122). Er wächst nach jedem Abschnitt, die Fundstücke haben Formen (js/forest.js)
     run.gl    = Leitstück-Wahl, im Flüsterwald vor dem ersten Kampf, sonst nach dem ersten gewonnenen Elitekampf: { opt: [Sorten] } solange sie offen ist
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
    /* Läuft gerade eine Expedition mit dem großen Rucksack des Flüsterwalds? */
    waldOn(r = this.run()) { return !!(r && r.gr && r.pack); },
    /* So viel mal mehr Sternfunken gibt es dort überall */
    purse(r = this.run()) { return this.waldOn(r) ? P.WALD.PURSE : 1; },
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
      const ts = AG.treasureAt(r.stage); if (ts) r.ts = ts; r.gr = 1;
      r.gshop = Array.from({ length: P.WALD.OFFER }, () => 0);
      this.giftOpen(r);   // Flüsterwald: Das Leitstück wählt man vor dem ersten Kampf
    },
    /* Expedition im Flüsterwald aus einer Version vor 0.9.122: Sie geht mit dem großen Rucksack weiter. Ausrüstung bleibt, wo sie liegt.
       Fundstücke haben jetzt Formen: Was nicht mehr passt, rückt auf den nächsten freien Platz, sonst in die Seitentasche, sonst gibt es
       den vollen Preis zurück. Was noch an Kämpfen kommt, wird neu geeicht. */
    waldFix(r) {
      r.gr = 1; r.w3 = 1;   // eins von drei nach jedem Sieg gehört zum großen Rucksack dazu
      const old = r.pack.it, is = it => AG.FINDS[(this.piece(it.k, r) || {}).id];
      r.pack.it = old.filter(it => !is(it));
      old.filter(is).forEach(it => {
        if (this.packFits(it.k, it.x, it.y, 0, [it.k], r)) { r.pack.it.push({ k: it.k, x: it.x, y: it.y, r: 0 }); return; }
        const at = this.packSpot(it.k, r), side = this.sideFree(r);
        if (at) r.pack.it.push(Object.assign({ k: it.k }, at));
        else if (side >= 0) this.setSide(side, it.k, r);
        else r.coins += this.packPrice(it.k, r);
      });
      r.gshop = Array.from({ length: P.WALD.OFFER }, (_, i) => r.gshop[i] || 0);
      this.packTidy(r);
      if (r.gl && !r.gl.opt && !r.gl.got) delete r.gl;
      if (!r.gear.some(g => AG.FINDS[g.id] && AG.FINDS[g.id].glanz)) { delete r.gl; this.giftOpen(r); }
      const here = r.at == null ? null : r.floors.flat().find(n => n.id === r.at), at = here ? here.f : -1;
      if (here && (here.sec || here.step === 3)) r.tt = 'tune121';   // erster Abschnitt schon vorbei: Die Gegner bleiben so stark wie in der Version, in der er gepackt wurde
      r.floors.flat().forEach(n => { const f = n.fight; if (!f || n.f <= at) return;
        if (f.need != null) f.mul = (f.mul || 1) / (f.cal || 1);
        ['cal', 'need', 'av', 'zh', 'old'].forEach(k => { delete f[k]; }); });
      if (r.snap && !r.res) { delete r.snap; if (r.node != null) r.phase = 'prep'; }   // der laufende Kampf beginnt noch einmal bei der Aufstellung
      if (this.findsOn()) this.packFill(r);
      AG.Save.write();
    },
    /* Nächste freie Nummer für ein Stück (Fundstücke kommen im Lauf dazu) */
    nextK(r) { r.gk = Math.max(r.gk || 0, ...r.gear.map(g => g.k + 1)); return r.gk++; },

    piece(k, r = this.run()) { return r.gear.find(g => g.k === k) || null; },
    /* Wie viele Abschnitte sind geschafft? Um so viel ist der große Rucksack schon gewachsen. */
    packGrown(r = this.run()) {
      if (this.waldOn(r) && r.gear.some(g => AG.FINDS[g.id] && AG.FINDS[g.id].fx.bag)) return 2;
      if (!this.waldOn(r) || r.at == null) return 0;
      const c = this._gw; if (c && c.r === r && c.at === r.at) return c.n;
      const me = this.nodeOf(r, r.at), nx = me && me.next && me.next.length ? this.nodeOf(r, me.next[0]) : me, n = nx ? nx.sec || 0 : 0;
      this._gw = { r, at: r.at, n };
      return n;
    },
    nodeOf(r, id) { for (const fl of r.floors) for (const n of fl) if (n.id === id) return n; return null; },
    packSize(r = this.run()) { return P.size(AG.Save.state.buildings.sattlerei, this.packGrown(r) * P.WALD.GROW); },
    /* Größe im Abschnitt sec der Stufe stage bei Stufe lv der Sattlerei (für die Vermessung) */
    packSizeAt(stage, sec, lv) { return P.size(lv, (sec || 0) * P.WALD.GROW); },
    packCells(r = this.run()) { const [w, h] = this.packSize(r); return { all: w * h, used: r.pack.it.reduce((a, x) => a + AG.sizeOf(this.piece(x.k, r).id), 0) }; },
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
    findIds(r = this.run()) { const ts = (r && r.ts) || 0; return Object.keys(AG.FINDS).filter(id => { const F = AG.FINDS[id]; return AG.inTreasure(id, ts) && !F.mix && !F.pick && !F.ei && AG.findOpen(id); }); },
    /* Wie oft liegt Sorte id aus (Gewicht)? Keins doppelt in der Auslage. Öfter: was sich mit einem Stück der Gruppe vereinen ließe,
       mit dem Verschmelzen, was man schon hat und was noch verschmelzen kann, und mit den Rezepten das Gegenstück dazu
       und die Teile eines Rezept-Fundstücks, das noch Sterne bekommen kann. */
    findWeight(id, r = this.run()) {
      const own = this.packOwn(r).map(k => this.piece(k, r)).filter(g => g && !g.h), mine = own.filter(g => g.id === id);
      if (r.gshop.some(k => k > 0 && this.piece(k, r).id === id)) return 0;
      const more = g => (g.s || 1) < AG.FIND.MAX, part = this.mixOn() && own.some(g => AG.mixOf(id, g.id) || (AG.FINDS[g.id].mix || []).includes(id) && more(g));
      return Math.max(1, this.fuseOn() && this.fuseFits(id, r).length ? P.FIT_W : 1, part || this.mergeOn() && mine.some(more) ? P.OWN_W : 1);
    },
    /* ---------- Leitstück-Wahl ---------- */
    /* Welche Leitstücke stehen in dieser Expedition zur Wahl? (nur Gebiete, deren Schatz welche hat) */
    giftIds(r = this.run()) { const ts = (r && r.ts) || 0; return this.packOn(r) ? Object.keys(AG.FINDS).filter(id => AG.FINDS[id].pick && AG.inTreasure(id, ts) && AG.findOpen(id) && !this.giftOwn(id, r)) : []; },
    /* Hat man das Leitstück id schon (gepackt oder im Angebot)? Jedes gibt es je Expedition einmal. */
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
    /* Nach einem Sieg (Station n): Leitstück-Wahl nach dem ersten gewonnenen Elitekampf (nicht im Flüsterwald: dort vor dem ersten Kampf), sonst eins von drei Fundstücken.
       Die Angebote stehen fest, auch nach dem Neuladen. Nach dem letzten Kampf gibt es keine Wahl mehr. */
    winOpen(n, r = this.run()) {
      if (!n.fight || n.f >= this.FLOORS - 1 || this.choice(r) || !this.packOn(r) || !this.findsOn()) return false;
      if (!r.w3 && !r.ts) return false;
      return (n.t === 'elite' && this.giftOpen(r)) || (!!r.w3 && this.choiceOpen(r));
    },
    /* Leitstück-Wahl öffnen (je Expedition einmal) */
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
    /* Die offene Wahl: { opt, ice } oder null. Das Leitstück kommt zuerst. */
    choice(r = this.run()) { return r && r.gl && r.gl.opt ? r.gl : (r && r.ch) || null; },
    giftWaits(r = this.run()) { return !!this.choice(r); },
    /* Wohin kommt das gewählte (oder ein geschenktes) Fundstück? Ins Angebot: auf einen leeren Platz, sonst auf ein anderes Fundstück –
       nie auf ein anderes Geschenk und möglichst nie auf die letzte Ausrüstung: Ohne Ausrüstung wirkt kein Fundstück. Geht es nur so,
       kommt es in die Seitentasche. War das Angebot eingefroren, weicht dort nur ein Stück Ausrüstung (das kommt wieder); liegen lauter
       Fundstücke aus, geht es in die Seitentasche. Liegen dort und im Angebot nur noch ungepackte Geschenke, wird das älteste dafür verkauft.
       → { i } oder { side } oder { i, sell: Stück } */
    giftSpot(r = this.run()) {
      const S = r.gshop, free = S.findIndex(k => !(k > 0)), side = this.sideFree(r), ice = r.gfrozen || (this.choice(r) || {}).ice;
      if (free >= 0) return { i: free };
      const gear = S.findIndex(k => !this.isFind(k, r)), last = gear >= 0 && S.filter(k => !this.isFind(k, r)).length < 2, find = S.findIndex(k => this.isFind(k, r) && !this.isGift(k, r));
      if (side >= 0 && (ice ? gear < 0 : find < 0 && (gear < 0 || last))) return { side };
      const i = ice && gear >= 0 ? gear : find >= 0 ? find : gear;
      if (i >= 0) return { i };
      const old = S.filter(k => !AG.FINDS[this.piece(k, r).id].pick).sort((a, b) => a - b)[0] || S[0];
      return { i: S.indexOf(old), sell: old };
    },
    /* Stück g als Geschenk hinlegen (giftSpot). Was dafür im Angebot Platz macht, merkt es sich (g.un) und kommt danach zurück. → wohin */
    giftPut(g, r = this.run()) {
      const to = this.giftSpot(r);
      r.gear.push(g); r.recruit = true;
      if (to.side != null) { delete g.fr; this.setSide(to.side, g.k, r); }
      else { const o = r.gshop[to.i], p = o > 0 && this.piece(o, r); if (to.sell) { r.coins += P.SKIP * this.purse(r); if (p.un) g.un = p.un; } else if (p) g.un = o; r.gshop[to.i] = g.k; }
      this.packTidy(r);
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
    /* Keins von den dreien: dafür so viel, wie es beim Zurückgeben brächte (nicht bei der Leitstück-Wahl) */
    choiceSkip() { const r = this.run(); if (!r.ch || this.choice(r) !== r.ch) return 0; delete r.ch; const n = this.skipCoins(r); r.coins += n; AG.Save.write(); return n; },
    skipCoins(r = this.run()) { return P.SKIP * this.purse(r); },
    /* Das gewählte Leitstück und Geschenktes räumt niemand weg: Es bleibt im Angebot, bis es gepackt ist */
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
    /* Fundstücke, die weder ausliegen noch dabei sind noch unter einem Geschenk warten (g.un), gibt es nicht mehr */
    packTidy(r = this.run()) {
      const lie = r.gshop.filter(k => k > 0), used = new Set([...this.packOwn(r), ...lie, ...lie.map(k => (this.piece(k, r) || {}).un)]);
      r.gear = r.gear.filter(g => g.h || used.has(g.k));
    },
    /* Freie Plätze füllen. all: alles neu auslegen (Neu-Würfeln, frischer Laden); sonst nur Plätze, die noch nie belegt waren.
       Mit Fundstücken: vorn Ausrüstung, der letzte Platz ein Fundstück. Im Flüsterwald liegt immer eine Ausrüstung aus (zwei,
       solange noch keine gepackt ist: Ohne sie wirkt kein Fundstück). Gezählt wird, was ausliegt, nicht der Platz: Liegen vorn
       ungepackte Geschenke, rückt die Ausrüstung auf den nächsten freien Platz. Ist bei einem frischen Angebot keine Ausrüstung mehr
       übrig, füllen Fundstücke auch die vorderen Plätze. */
    packFill(r = this.run(), all) {
      if (!r.pack) return;
      const have = new Set(r.army.map(a => a.id)), finds = this.findsOn(), N = r.gshop.length, W = P.WALD, wald = this.waldOn(r),
        GEAR = !finds ? N : !wald ? N - 1 : r.pack.it.some(it => this.piece(it.k, r).h) ? W.GEAR : W.FIRST;
      // Stücke von Helden, die nicht mehr zur Gruppe gehören, verschwinden aus dem Angebot
      r.gshop = r.gshop.map(k => { const g = k > 0 && this.piece(k, r); return g && this.isGift(k, r) ? k : all || (k > 0 && (!g || (g.h && !have.has(g.h)))) ? 0 : k; });
      // Frisches Angebot: Was für Geschenke Platz gemacht hat, gehört noch zum alten
      if (all) r.gshop.forEach(k => { const g = k > 0 && this.piece(k, r); if (g && g.un && this.isFind(g.un, r)) delete g.un; });
      const frei = r.gshop.map((k, i) => k === 0 ? i : -1).filter(i => i >= 0), da = r.gshop.filter(k => k > 0 && this.piece(k, r).h).length;
      let zeug = finds && wald ? GEAR - da : frei.filter(i => i < GEAR).length || (da ? 0 : 1);   // so viele Plätze sind noch für Ausrüstung
      frei.forEach(i => {
        const vorn = zeug-- > 0, pool = vorn ? this.packPool(r) : [];
        if (pool.length) r.gshop[i] = pick(pool).k;
        else if (finds && (!vorn || (all && r.army.length))) r.gshop[i] = this.newFind(r).k;
      });
      this.packTidy(r);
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
      return AG.cellsOf(this.piece(k, r).id, rot).map(([i, j]) => [x + i, y + j]);
    },
    /* Belegung: Feld-Nummer → Stück (skip: diese Stücke zählen nicht; list: eine andere Lage, z. B. aus packAfter) */
    packGrid(r = this.run(), skip = [], list = r.pack.it) {
      const W = this.packSize(r)[0], g = new Map();
      list.forEach(it => { if (!skip.includes(it.k)) this.cellsAt(it.k, it.x, it.y, it.r, r).forEach(([x, y]) => g.set(y * W + x, it.k)); });
      return g;
    },
    inPack(cells, r = this.run()) { const [W, H] = this.packSize(r); return cells.every(([x, y]) => x >= 0 && y >= 0 && x < W && y < H); },
    packFits(k, x, y, rot, skip = [k], r = this.run()) {
      const W = this.packSize(r)[0], cells = this.cellsAt(k, x, y, rot, r);
      if (!this.inPack(cells, r)) return false;
      const g = this.packGrid(r, skip);
      return cells.every(([cx, cy]) => !g.has(cy * W + cx));
    },
    /* Erster freie Platz für das Stück (zeilenweise, erst wie es liegt, dann gedreht) – oder null */
    packSpot(k, r = this.run()) {
      const [W, H] = this.packSize(r);
      for (const rot of this.packRots(k, 0, r))
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (this.packFits(k, x, y, rot, [k], r)) return { x, y, r: rot };
      return null;
    },
    /* Was passiert, wenn Stück k an (x, y) abgelegt wird? k liegt im Rucksack, in der Seitentasche oder im Angebot.
       → { ok, cells, shift, cost }
         shift = [{ k, x, y, r } | { k, side }]: Stücke, die dafür Platz machen, und wohin sie rücken (leer = niemand; cost = wie weit)
       Hier geht es nur um den Platz. Was geschieht, wenn man ein Fundstück auf ein passendes Stück zieht, sagt packGoal. */
    packPlan(k, x, y, rot, r = this.run()) {
      const W = this.packSize(r)[0], cells = this.cellsAt(k, x, y, rot, r), out = { ok: false, cells, shift: [], cost: 0 };
      if (!this.inPack(cells, r)) return out;
      const g = this.packGrid(r, [k]), hit = [...new Set(cells.map(([cx, cy]) => g.get(cy * W + cx)).filter(Boolean))];
      if (!hit.length) { out.ok = true; return out; }
      const me = this.packHas(k, r), one = hit.length === 1 ? hit[0] : 0;
      if (one && me) {   // glatter Tausch: das getroffene Stück kommt genau auf die alte Ecke (wie es liegt, sonst gedreht)
        const o = this.packHas(one, r), mine = new Set(cells.map(([cx, cy]) => cy * W + cx)), g2 = this.packGrid(r, [k, one]);
        for (const orot of this.packRots(one, o.r, r)) {
          const oc = this.cellsAt(one, me.x, me.y, orot, r);
          if (this.inPack(oc, r) && oc.every(([cx, cy]) => !mine.has(cy * W + cx) && !g2.has(cy * W + cx))) { out.ok = true; out.shift = [{ k: one, x: me.x, y: me.y, r: orot }]; return out; }
        }
      }
      const s = this.packShove(k, hit, cells, x, y, r);
      if (s) { out.ok = true; out.shift = s.list; out.cost = s.cost; }
      return out;
    },
    /* Lagen eines Stücks: erst wie es liegt, dann reihum weitergedreht (quadratische und Kreuze haben nur eine) */
    packRots(k, rot, r = this.run()) { const n = AG.turnsOf(this.piece(k, r).id); return Array.from({ length: n }, (_, i) => ((rot || 0) + i) % n); },

    /* Platz machen: Stück k liegt künftig auf cells (Ecke x, y). Wohin rücken die Stücke hit, die dort liegen?
       Am liebsten dahin, wo k war (gleich angeordnet), sonst daneben auf freie Felder, und nur wenn es gar nicht anders geht in die
       Seitentasche – dort wirken sie nicht. Kommt k selbst aus der Tasche, ist deren Platz der alte. Stücke, die nicht im Weg liegen,
       bleiben, wo sie sind. → { list: [{ k, x, y, r } | { k, side }], cost } oder null, wenn nicht alle unterkommen */
    packShove(k, hit, cells, x, y, r = this.run()) {
      const [W, H] = this.packSize(r), N = c => c[1] * W + c[0], me = this.packHas(k, r), from = this.sideAt(k, r);
      const full = new Set([...this.packGrid(r, [k, ...hit]).keys(), ...cells.map(N)]), old = new Set(me ? this.cellsAt(k, me.x, me.y, me.r, r).map(N) : []);
      const slots = this.sideOn() ? this.sideList(r).map((o, i) => !o || i === from ? i : -1).filter(i => i >= 0) : [];
      const jobs = hit.map(o => {
        const it = this.packHas(o, r), id = this.piece(o, r).id, n = AG.sizeOf(id), opts = [];
        for (const rot of this.packRots(o, it.r, r)) { const [w, h] = AG.shapeOf(id, rot);
          for (let cy = 0; cy + h <= H; cy++) for (let cx = 0; cx + w <= W; cx++) {
            const cs = this.cellsAt(o, cx, cy, rot, r).map(N);
            if (cs.some(c => full.has(c))) continue;
            const aside = Math.abs(cx - it.x) + Math.abs(cy - it.y) + (me ? 3 : 0);
            const swap = me ? Math.abs(cx - it.x - me.x + x) + Math.abs(cy - it.y - me.y + y) + 3 * cs.filter(c => !old.has(c)).length / n : 99;
            opts.push({ to: { k: o, x: cx, y: cy, r: rot }, cs, cost: Math.min(aside, swap) + (rot === (it.r || 0) ? 0 : 0.7) });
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
      return [...r.pack.it.filter(it => it.k !== k).map(it => by.get(it.k) || it).filter(it => it.side == null).map(it => ({ k: it.k, x: it.x, y: it.y, r: it.r || 0 })), { k, x, y, r: rot || 0 }];
    },
    /* Die Stücke aus shift rücken lassen (k selbst ist schon weg von seinem alten Platz) */
    packShift(shift, r) {
      shift.forEach(s => {
        const i = this.sideAt(s.k, r), it = this.packHas(s.k, r);
        if (i >= 0) this.setSide(i, 0, r);
        if (s.side != null) { r.pack.it = r.pack.it.filter(o => o.k !== s.k); this.setSide(s.side, s.k, r); }
        else if (it) { it.x = s.x; it.y = s.y; it.r = s.r || 0; }
        else r.pack.it.push({ k: s.k, x: s.x, y: s.y, r: s.r || 0 });
      });
    },

    /* Dasselbe für Platz i der Seitentasche. Liegt dort schon etwas (o), macht es Platz: Es kommt dahin, wo k lag (im Rucksack am liebsten
       auf dieselbe Ecke), sonst auf den anderen Taschenplatz, sonst irgendwo in den Rucksack */
    sidePlan(k, i, r = this.run()) {
      const o = this.sideList(r)[i], out = { ok: false, shift: [] }, me = this.packHas(k, r), from = this.sideAt(k, r);
      if (!this.sideOn() || i < 0 || i >= P.SIDE || o === k) return out;
      if (!o) { out.ok = true; return out; }
      const done = s => { out.ok = true; out.shift = [Object.assign({ k: o }, s)]; return out; };
      if (from >= 0) return done({ side: from });
      if (me) {
        const [mw, mh] = AG.shapeOf(this.piece(k, r).id, me.r);
        let best = null;
        for (const rot of this.packRots(o, 0, r)) { const [w, h] = AG.shapeOf(this.piece(o, r).id, rot);
          for (let y = me.y - h + 1; y < me.y + mh; y++) for (let x = me.x - w + 1; x < me.x + mw; x++) {
            const q = Math.abs(x - me.x) + Math.abs(y - me.y) + (rot ? 0.5 : 0);
            if ((!best || q < best.q) && this.packFits(o, x, y, rot, [k], r)) best = { q, x, y, r: rot };
          } }
        if (best) return done({ x: best.x, y: best.y, r: best.r });
      }
      const free = this.sideFree(r);
      if (free >= 0) return done({ side: free });
      const it = r.pack.it; r.pack.it = it.filter(z => z.k !== k);   // k geht ja in die Tasche: Sein alter Platz ist frei
      const at = this.packSpot(o, r); r.pack.it = it;
      return at ? done(at) : out;
    },
    /* ---------- Draufziehen: Verschmelzen, Rezepte, Vereinen ---------- */
    /* Was geschieht, wenn man Fundstück k auf Stück o zieht? o liegt im Rucksack oder in der Seitentasche, k auch – oder im Angebot (dann wird
       es dabei gekauft). Platz braucht es dafür keinen: Das neue Stück liegt, wo o lag.
       → { o, kind, to } oder null (die beiden haben nichts miteinander zu tun)
         kind 'join': zwei gleiche, sie verschmelzen beim Loslassen · 'mix': Rezept · 'fuse': o ist Ausrüstung und wird mit k vereint
           (bei beiden entsteht etwas anderes: Der Laden zeigt es erst, dann bestätigt man)
         to: was entsteht (mergeTo, bei 'fuse' die Sorte)
         neu: das Rezept kennt der Spielstand noch nicht · eng: das neue Stück ist größer und findet keinen Platz (mixSpot) */
    packGoal(k, o, r = this.run()) {
      if (k === o || !r.pack || !this.packOwn(r).includes(o)) return null;
      const to = this.mergeTo(o, k, r), id = to ? null : this.fuseTo(k, o, r);
      if (!to) return id ? { o, kind: 'fuse', to: id } : null;
      return to.mix ? { o, kind: 'mix', to, neu: !this.mixKnown(to.id), eng: !this.mixSpot(o, k, to.id, r) } : { o, kind: 'join', to };
    },
    /* Alle Stücke, auf die man k ziehen könnte – unbekannte Rezepte nur mit all = 1: Die findet, wer es ausprobiert */
    packGoals(k, all, r = this.run()) { return r.pack && this.isFind(k, r) ? this.packOwn(r).map(o => this.packGoal(k, o, r)).filter(z => z && (all || !z.neu)) : []; },
    /* So viele Sterne bekäme die Sorte id (mit s Sternen), zöge man sie auf ihren Zwilling im Rucksack oder in der Tasche – 0 = es gibt keinen */
    twinStars(id, s = 1, r = this.run()) {
      return this.packOn(r) && this.mergeOn() && !AG.FINDS[id].glanz && s < AG.FIND.MAX && this.packOwn(r).some(k => { const g = this.piece(k, r); return g.id === id && (g.s || 1) === s; }) ? s + 1 : 0; },

    /* ---------- Kaufen, Umräumen, Drehen, Zurückgeben ---------- */
    packPrice(k, r = this.run()) { const g = this.piece(k, r); return g.fr ? 0 : P.price(g.id, g.s, r.rab, this.waldOn(r)); },
    /* Zurückgeben bringt den halben Preis – was seit dem letzten Kampf dafür bezahlt wurde, kommt voll zurück (verkauft, umentschieden).
       Mehr als bezahlt gibt es nie. */
    packRefund(k, r = this.run()) { const g = this.piece(k, r), w = this.waldOn(r), v = P.price(g.id, g.s, r.rab, w), b = Math.min(g.b || 0, P.price(g.id, g.s, 0, w)); return Math.max(P.refund(g.id, g.s, r.rab, w), b + Math.max(0, Math.floor((v - b) / 2))); },
    /* Seit dem letzten Kampf gekauft? Dann gibt es den ganzen Preis zurück */
    packFresh(k, r = this.run()) { const g = this.piece(k, r); return !!g.b && this.packRefund(k, r) >= P.price(g.id, g.s, r.rab, this.waldOn(r)); },
    /* Warum geht der Kauf nicht? 'coins' | 'room' | null */
    packBlock(i, r = this.run()) {
      const k = r.gshop[i];
      if (!(k > 0)) return 'gone';
      if (r.coins < this.packPrice(k, r)) return 'coins';
      return this.packSpot(k, r) || this.sideFree(r) >= 0 || this.packGoals(k, 0, r).some(z => !z.eng) || this.packSqueeze(k, r) ? null : 'room';
    },
    /* Bekäme Stück k Platz, wenn andere rücken? (nur gefragt, wenn es nirgends frei hineinpasst) */
    packSqueeze(k, r = this.run()) {
      const c = this.packCells(r), [W, H] = this.packSize(r);
      if (c.all - c.used < AG.sizeOf(this.piece(k, r).id)) return false;
      return this.packRots(k, 0, r).some(rot => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (this.packPlan(k, x, y, rot, r).ok) return true; return false; });
    },
    /* Bezahlen und aus der Auslage nehmen (wohin das Stück kommt, entscheidet, wer kauft) */
    packPay(i, r = this.run()) {
      const k = r.gshop[i];
      if (!(k > 0) || r.coins < this.packPrice(k, r)) return false;
      const g = this.piece(k, r);
      r.coins -= g.b = this.packPrice(k, r);
      const u = g.un && this.piece(g.un, r), back = u && (!u.h || r.army.some(a => a.id === u.h)) && !this.packOwn(r).includes(g.un) && !r.gshop.includes(g.un);   // unter einem Geschenk liegt noch, was ihm Platz gemacht hat
      r.gshop[i] = back ? g.un : -1;
      delete g.nw; delete g.fr; delete g.un;
      return true;
    },
    packBuy(i, x, y, rot) {
      const r = this.run(), k = r.gshop[i], pl = k > 0 && this.packPlan(k, x, y, rot, r);
      if (!pl || !pl.ok || !this.packPay(i, r)) return false;
      this.packShift(pl.shift, r);
      r.pack.it.push({ k, x, y, r: rot || 0 });
      AG.Save.write();
      return true;
    },
    /* Kaufen und in die Seitentasche legen */
    sideBuy(i, slot) {
      const r = this.run(), k = r.gshop[i], pl = k > 0 && this.sidePlan(k, slot, r);
      if (!pl || !pl.ok || !this.packPay(i, r)) return false;
      this.packShift(pl.shift, r);
      this.setSide(slot, k, r);
      AG.Save.write();
      return true;
    },
    /* Verschmelzen durch Ablegen: Fundstück k (aus Rucksack, Seitentasche oder Angebot) auf das gleiche onto – oder auf das passende eines
       Rezepts: Dann wird aus onto das neue Fundstück. onto bleibt, wo es liegt – nur wenn das neue größer ist, rückt es (mixSpot).
       → { id, s, gr, k } oder null, bei einem Rezept dazu mix und from: [die beiden Teile], neu = zum ersten Mal entdeckt */
    packJoin(k, onto) {
      const r = this.run(), i = r.gshop.indexOf(k), to = r.pack && this.packOwn(r).includes(onto) && (i >= 0 || this.packOwn(r).includes(k)) ? this.mergeTo(onto, k, r) : null;
      const at = to && to.mix ? this.mixSpot(onto, k, to.id, r) : null;
      if (!to || (to.mix && !at) || (i >= 0 && !this.packPay(i, r))) return null;
      const g = this.piece(onto, r), K = AG.Save.state.pk = AG.Save.state.pk || {};
      if (to.mix) { to.from = [g.id, this.piece(k, r).id]; const seen = K.fs = K.fs || {}; if (!seen[to.id]) { seen[to.id] = 1; to.neu = 1; } g.id = to.id; }
      else K.merge = 1;
      g.s = to.s; delete g.gr; if (to.gr) g.gr = to.gr; delete g.nw;
      const sl = Math.max(g.sl || 0, this.piece(k, r).sl || 0); if (sl && AG.FINDS[g.id].kri) g.sl = sl;   // geschliffen bleibt geschliffen
      const paid = (g.b || 0) + (this.piece(k, r).b || 0); if (paid) g.b = paid;
      this.packTake(k, r);
      r.gear = r.gear.filter(x => x.k !== k);
      if (at && !at.stay) { const me = this.packHas(onto, r);
        if (at.side != null) { this.packTake(onto, r); this.setSide(at.side, onto, r); }
        else if (me) { me.x = at.x; me.y = at.y; me.r = at.r; }
        else { this.packTake(onto, r); r.pack.it.push({ k: onto, x: at.x, y: at.y, r: at.r }); } }
      AG.Save.write();
      return Object.assign(to, { k: onto });
    },
    /* Wohin kommt das Rezept-Fundstück id, das aus onto und k entsteht? Hat es die Form von onto, bleibt es dort, hat es die von k, kommt es
       auf dessen Platz. Sonst so auf den frei gewordenen Platz der beiden, dass möglichst wenig danebenliegt, sonst in die Seitentasche.
       → { stay } | { x, y, r } | { side } oder null (kein Platz) */
    mixSpot(onto, k, id, r = this.run()) {
      const A = this.packHas(onto, r), B = this.packHas(k, r), so = x => AG.formKey(this.piece(x, r).id), sideK = this.sideAt(k, r), key = AG.formKey(id);
      if (!A || so(onto) === key) return { stay: 1 };                       // in der Seitentasche hat jede Größe Platz
      if (B && so(k) === key) return { x: B.x, y: B.y, r: B.r || 0 };
      const [W, H] = this.packSize(r), g = this.packGrid(r, [onto, k]), N = c => c[1] * W + c[0]; let best = null;
      const old = new Set([[onto, A], ...(B ? [[k, B]] : [])].flatMap(([o, it]) => this.cellsAt(o, it.x, it.y, it.r, r).map(N)));
      for (let rot = 0; rot < AG.turnsOf(id); rot++) { const [w, h] = AG.shapeOf(id, rot), form = AG.cellsOf(id, rot);
        for (let y = 0; y + h <= H; y++) for (let x = 0; x + w <= W; x++) {
          const cs = form.map(([i, j]) => N([x + i, y + j]));
          if (cs.some(c => g.has(c))) continue;
          const d = 5 * cs.filter(c => !old.has(c)).length + Math.abs(x - A.x) + Math.abs(y - A.y) + (rot ? 0.5 : 0);
          if (!best || d < best.d) best = { d, x, y, r: rot };
        } }
      if (best) return { x: best.x, y: best.y, r: best.r };
      const free = sideK >= 0 ? sideK : this.sideFree(r);
      return free >= 0 ? { side: free } : null;
    },
    /* Umräumen ist frei, auch aus der Seitentasche in den Rucksack: 'move', 'swap' oder false (Verschmelzen macht packJoin) */
    packMove(k, x, y, rot) {
      const r = this.run(), me = this.packHas(k, r), side = this.sideAt(k, r), pl = (me || side >= 0) && this.packPlan(k, x, y, rot, r);
      if (!pl || !pl.ok) return false;
      if (side >= 0) this.setSide(side, 0, r);
      this.packShift(pl.shift, r);
      if (me) { me.x = x; me.y = y; me.r = rot || 0; }
      else r.pack.it.push({ k, x, y, r: rot || 0 });
      AG.Save.write();
      return pl.shift.length ? 'swap' : 'move';
    },
    /* In die Seitentasche legen: 'move', 'swap' oder false */
    sideMove(k, i) {
      const r = this.run(), pl = this.packOwn(r).includes(k) && this.sidePlan(k, i, r);
      if (!pl || !pl.ok) return false;
      this.packTake(k, r);
      this.packShift(pl.shift, r);
      this.setSide(i, k, r);
      AG.Save.write();
      return pl.shift.length ? 'swap' : 'move';
    },
    /* Drehen an Ort und Stelle, immer ein Viertel im Uhrzeigersinn: der nächste Platz, der die alten Felder berührt. Ist keiner frei, rücken die
       Stücke daneben. Geht auch das nicht, kommt die nächste Vierteldrehung dran. */
    packRotate(k) {
      const r = this.run(), me = this.packHas(k, r);
      if (!me) return false;
      const id = this.piece(k, r).id, [mw, mh] = AG.shapeOf(id, me.r), W = this.packSize(r)[0], old = new Set(this.cellsAt(k, me.x, me.y, me.r, r).map(([x, y]) => y * W + x));
      for (const rot of this.packRots(k, me.r, r).slice(1)) {
        const [w, h] = AG.shapeOf(id, rot); let best = null;
        for (let y = me.y - h + 1; y <= me.y + mh - 1; y++) for (let x = me.x - w + 1; x <= me.x + mw - 1; x++) {
          if (!this.cellsAt(k, x, y, rot, r).some(([cx, cy]) => old.has(cy * W + cx))) continue;
          const pl = this.packPlan(k, x, y, rot, r); if (!pl.ok) continue;
          const d = Math.abs(x - me.x) + Math.abs(y - me.y) + (pl.shift.length ? 10 + 5 * pl.shift.length + pl.cost : 0);
          if (!best || d < best.d) best = { x, y, d };
        }
        if (best) return !!this.packMove(k, best.x, best.y, rot);
      }
      return false;
    },
    /* Zurückgeben: halber Preis (aufgerundet; bei verschmolzenen Fundstücken die Hälfte dessen, was in ihnen steckt), frisch Gekauftes
       bis zum nächsten Kampf voll (packRefund). Das Stück liegt danach wieder in der Auslage (auf Platz slot, sonst dem ersten leeren),
       solange sein Held zur Gruppe gehört und ein Platz frei ist – sonst kommt es mit einem späteren Angebot wieder.
       Ein Fundstück, für das kein Platz frei ist, ist weg – nur das gewählte Leitstück nicht: Es nimmt dann den Platz eines anderen Stücks ein. */
    packReturn(k, slot) {
      const r = this.run();
      if (!this.packOwn(r).includes(k)) return -1;
      const g = this.piece(k, r), v = this.packRefund(k, r);
      delete g.b;
      this.packTake(k, r);
      r.coins += v;
      if (!g.h || r.army.some(a => a.id === g.h)) {
        let i = slot != null && !(r.gshop[slot] > 0) ? slot : r.gshop.findIndex(x => !(x > 0));
        if (i < 0 && this.isGift(k, r)) { i = r.gshop.findIndex(x => this.isFind(x, r) && !this.isGift(x, r)); if (i < 0) i = Math.max(0, r.gshop.findIndex(x => !this.isFind(x, r))); }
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
        let best = null;
        for (const [i, j] of AG.cellsOf(this.piece(k, r).id, o)) if ((!best || i + j < best.d) && this.packFits(k, cx - i, cy - j, o, [k], r)) best = { x: cx - i, y: cy - j, r: o, d: i + j };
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
      const T = this.TYP, [W, H] = this.packSize(), cells = g => AG.sizeOf(g.id);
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
      const T = this.TYP, out = {}, all = [], cells = id => AG.sizeOf(id);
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
      const cells = id => AG.sizeOf(id), open = (stage || 1) > 1 || i >= 3;   // in der allerersten Expedition ist der Rucksack im ersten Abschnitt noch zu
      const gear = M.gear(stage).filter(g => ids.includes(g.h));
      const team = nf => {
        const items = {}; ids.forEach(h => { items[h] = []; });
        let n = 0, room = open ? this.packSizeAt(stage, sec, sat).reduce((a, b) => a * b) : 0;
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
      const [W, H] = this.packSize(r);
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
    /* Schläft das Stück? Dann tut es im Kampf nichts – was ihm fehlt, sagt need() */
    packRests(k, r = this.run(), field) { return !!this.need(k, r, field); },

    /* ---------- Fundstücke: Berührung und Vereinen ---------- */
    /* Stücke, die Stück k im Rucksack berührt (Kante an Kante, nicht über Eck); list: eine andere Lage, z. B. aus packAfter, grid: ihre Belegung */
    packTouch(k, r = this.run(), list = r.pack.it, grid) {
      const me = list.find(x => x.k === k);
      if (!me) return [];
      const [W, H] = this.packSize(r), g = grid || this.packGrid(r, [], list), out = [];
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
      if (this.helps(k, r, id) || (!id && this.idles(k, r))) return out;
      if (this.forAll(k, r)) return this.packHas(k, r) ? f.slice() : out;
      this.packTouch(k, r).forEach(o => { const g = this.piece(o, r), w = g.h && this.wearer(g.h, f); if (w && !out.includes(w)) out.push(w); });
      return out;
    },
    /* Leitstücke des Flüsterwalds gelten für alle Helden, egal, was sie berühren */
    forAll(k, r = this.run()) { const g = this.piece(k, r), F = g && AG.FINDS[g.id]; return !!(F && F.wald && F.glanz); },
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
    helps(k, r = this.run(), id) { const g = this.piece(k, r), F = g && AG.FINDS[id || g.id]; if (!F) return false; if (F.wald) return this.waldHelps(id || this.waldAs(k, r)); return Object.keys(F.fx).every(x => AG.FIND.HELP.includes(x)); },
    /* Welche Sorte ist Waldstück k gerade? (Der Doppelgänger ist, was er nachmacht) */
    waldAs(k, r = this.run()) { const g = this.piece(k, r); if (!AG.FINDS[g.id].kopie || !this.packHas(k, r)) return g.id; const w = this.wald(r).get(k); return (w && w.as) || g.id; },
    /* Doppelgänger, der gerade niemanden nachmacht */
    idles(k, r = this.run()) { const F = AG.FINDS[(this.piece(k, r) || {}).id]; return !!(F && F.kopie) && AG.FINDS[this.waldAs(k, r)].kopie === 1; },
    helpFor(k, r = this.run(), field) { const F = AG.FINDS[this.piece(k, r).id]; if (F.wald) { const w = this.packHas(k, r) && this.wald(r, field).get(k); return (w && w.hf) || []; } return this.lifts(k, r) ? this.liftFor(k, r) : this.gives('wish', k, r) ? this.wishFor(k, r, field) : this.tuneFor(k, r); },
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
    /* Verwandte: die Fundstücke derselben Familie, die Fundstück k berührt (Leitstücke zählen mit). Je Verwandtem wirkt k um AG.REL stärker. */
    kinOf(k, r = this.run(), list = r.pack.it, grid) {
      const g = this.piece(k, r), fam = g && AG.FINDS[g.id] && AG.FINDS[g.id].fam;
      return fam ? this.packTouch(k, r, list, grid).filter(o => { const F = AG.FINDS[this.piece(o, r).id]; return F && F.fam && F.fam.some(f => fam.includes(f)); }) : [];
    },
    /* Alle Paare von Verwandten, die sich berühren: [{ a, b }] (für die goldenen Marken) */
    kinPairs(r = this.run(), list = r.pack.it) {
      const g = this.packGrid(r, [], list), out = [];
      list.forEach(it => { if (this.isFind(it.k, r)) this.kinOf(it.k, r, list, g).forEach(b => { if (it.k < b) out.push({ a: it.k, b }); }); });
      return out;
    },
    /* Fundstück k mit seinem Stand von jetzt, so wie es für einen Helden zählt: { id, k, s, n, gr, v } (n = wie viele Helden es stärkt, v = Verwandte daneben),
       bei einem Kristall dazu e = Sekunden bis zur Entladung, ek = berührte Stücke mit goldenem Stern und x2 = entlädt sich doppelt */
    findState(k, r = this.run(), field) {
      const g = this.piece(k, r), f = field || this.fieldArmy(r), kr = AG.FINDS[g.id].kri && (this.packHas(k, r) ? this.krSecs(r, f).get(k) : { e: AG.krSec(g.id, g.sl, g.s), ek: [] });
      const wd = AG.FINDS[g.id].wald && this.packHas(k, r) && this.wald(r, f).get(k);
      return Object.assign({ id: g.id, k, s: this.packHas(k, r) ? this.findStars(k, r) : g.s || 1, n: this.findFor(k, r, f).length, gr: g.gr || 0, v: this.packHas(k, r) ? this.kinOf(k, r).length : 0 }, wd ? this.waldState(wd) : null, kr ? Object.assign({ e: kr.e, ek: kr.ek }, kr.x2 ? { x2: 1 } : null) : null);
    },
    /* Das, was AG.waldFx, AG.satz und der Kampf vom Stand eines Waldstücks brauchen (up: so viele Stücke stärkt es) */
    waldState(w) { return Object.assign({ st: w.st, fl: w.fl, jn: w.jn, nb: w.nb, by: w.by, rt: w.rt }, w.as ? { as: w.as } : null, w.eq ? { eq: w.eq } : null, w.hf ? { up: w.hf.length } : null); },
    /* Gepackte Fundstücke, die für Gruppenmitglied a wirken (die liegenden) */
    packFinds(a, field, r = this.run()) {
      if (!r.pack) return [];
      const f = field || this.fieldArmy(r);
      return r.pack.it.filter(it => this.isFind(it.k, r) && this.findFor(it.k, r, f).includes(a)).map(it => this.piece(it.k, r));
    },
    /* Fundstücke, die in den gepackten, vereinten Stücken von Held id stecken: [{ id: Fundstück, k: das Stück }] */
    packSets(id, r = this.run(), field) { return this.packOf(id, r).filter(g => g.f).map(g => { const w = AG.FINDS[g.f].wald && this.wald(r, field).get(g.k); return Object.assign({ id: g.f, k: g.k, s: g.fs || 1, set: 1 }, w ? this.waldState(w) : null); }); },
    /* Alles, was a an Fundstücken stärkt: liegende und eingefasste (nur für den Träger), jede Sorte einmal – die stärkste.
       → [{ id, k, s, n, gr, set }] (k = das Fundstück, bei einer Fassung das Stück, in dem es steckt) */
    packBoosts(a, field, r = this.run()) {
      const f = field || this.fieldArmy(r);
      return this.wearer(a.id, f) === a ? AG.findBest([...this.packSets(a.id, r, f), ...this.packFinds(a, f, r).map(g => this.findState(g.k, r, f))]) : [];
    },
    /* Lässt sich Stück g mit Fundstück F vereinen? Nur graue und gewöhnliche Stücke der passenden Art, jedes einmal je Expedition. */
    fusable(F, g) { const I = AG.ITEMS[g.id]; return !!(F.to && I && g.h && !g.c && F.fits.includes(I.kind) && (I.rarity === 'base' || I.rarity === 'common')); },
    /* Was entsteht, wenn Fundstück f mit Stück k vereint wird? (null = passt nicht) */
    fuseTo(f, k, r = this.run()) {
      const F = AG.FINDS[(this.piece(f, r) || {}).id], g = this.piece(k, r);
      return this.fuseOn() && F && g && this.fusable(F, g) ? F.to : null;
    },
    /* Vereinen: Das Fundstück verschwindet vom Feld, sein Platz wird frei. Das Stück verwandelt sich an Ort und Stelle (Form und Träger
       bleiben, die Schmiedestufe auch) und behält das Fundstück als Fassung (g.f): Dessen Wirkung gilt weiter für den Träger.
       Nur für diese Expedition. Gemerkt wird, welche Kombination der Spielstand schon kennt (Kodex). Liegt f noch im Angebot, wird es dabei gekauft. */
    packFuse(f, k) {
      const r = this.run(), i = r.gshop.indexOf(f), own = r.pack ? this.packOwn(r) : [], to = own.includes(k) && (i >= 0 || own.includes(f)) ? this.fuseTo(f, k, r) : null;
      if (!to || (i >= 0 && !this.packPay(i, r))) return null;
      const g = this.piece(k, r), fid = this.piece(f, r).id, K = AG.Save.state.pk = AG.Save.state.pk || {};
      g.c = g.id; g.id = to; g.f = fid; g.fs = this.piece(f, r).s || 1;
      this.packTake(f, r);
      r.gear = r.gear.filter(x => x.k !== f);
      (K.fuse = K.fuse || {})[fid] = 1;
      AG.Save.write();
      return to;
    },

    /* ---------- Flüsterwald: Wie Nachbarn ein Stück verändern ---------- */
    /* Stand aller Waldstücke im Rucksack (js/forest.js), auch derer, die in einem vereinten Stück stecken (dessen Nachbarn sind auch ihre).
       list = eine andere Lage (Vorschau beim Ziehen). → Map(Stück → {
         s: Sterne, as: Sorte, die es nachmacht, st/fl: Stärke und Häufigkeit (1 = unverändert), by: [Stücke, die es stärken],
         jn: Stand seines Zählers, hs: [Träger], nb: [Stücke, die es auslöst: ein Auslöser alle, die er berührt, sonst nur „Nachbar löst aus“],
         eq: { Ereignis: zählt für dieses Stück auch als … } (Mondwolf, Igelkönig, Bienenkönigin)
         hf: [Stücke, die es stärkt] (nur wer andere stärkt: nb, alle, je.st, eq, lift), rt: geschätzte Auslösungen je Sekunde }) */
    wald(r = this.run(), field, list = r.pack.it) {
      const F = AG.FINDS, f = field || this.fieldArmy(r, true), size = this.packSize(r).join();
      const sig = size + '|' + f.map(a => a.id + a.st).join() + '|' + list.map(it => { const g = this.piece(it.k, r); return [it.k, it.x, it.y, it.r || 0, g.id, g.s || 1, g.f || '', g.fs || ''].join('.'); }).join();
      const C = this._wc && this._wc.r === r ? this._wc : this._wc = { r, m: new Map() };
      if (C.m.has(sig)) return C.m.get(sig);
      if (C.m.size > 40) C.m.clear();
      const out = new Map(), N = new Map(), [W, H] = this.packSize(r), G = this.packGrid(r, [], list), hat = (d, q) => q === '*' || !!(d.fam && d.fam.includes(q));
      list.forEach(it => { const g = this.piece(it.k, r), id = g.h ? g.f : g.id;
        const n = { k: it.k, it, g, gear: g.h ? AG.ITEMS[g.id] : null, id: F[id] && F[id].wald ? id : null, t: this.packTouch(it.k, r, list, G) };
        n.d = n.id && F[n.id]; n.s = !n.id ? 0 : n.gear ? g.fs || 1 : F[n.id].glanz ? 1 : (g.s || 1) + ((g.s || 1) < AG.FIND.MAX && n.t.some(o => this.lifts(o, r)) ? 1 : 0);
        N.set(it.k, n); });
      const all = [...N.values()], L = all.filter(n => n.id), to = n => n.t.map(k => N.get(k)), felder = n => this.cellsAt(n.k, n.it.x, n.it.y, n.it.r, r);
      // Doppelgänger: macht das Fundstück links daneben nach (kein Leitstück, keinen anderen Doppelgänger)
      L.forEach(n => { if (!F[n.id].kopie) return; const links = new Set(felder(n).filter(([x]) => x > 0).map(([x, y]) => G.get(y * W + x - 1)));
        const o = to(n).find(m => m.id && !m.gear && !F[m.id].kopie && !F[m.id].glanz && links.has(m.k)); if (o) { n.as = o.id; n.d = F[o.id]; } });
      const inPack = q => L.filter(n => hat(n.d, q)).length, farben = new Set(L.flatMap(n => n.d.fam || [])).size;
      L.forEach(n => { n.st = 1; n.fl = 1; n.by = []; n.jn = 0; n.hs = [];
        if (n.d.glanz) n.hs = f.slice();
        else (n.gear ? [n] : to(n)).forEach(m => { const a = m.gear && this.wearer(m.g.h, f); if (a && !n.hs.includes(a)) n.hs.push(a); });
        n.f = to(n).filter(m => m.id);
        if (n.d.alle && n.d.alle.t === 'farben') n.jn = farben;
        const j = n.d.je; if (!j) return;
        n.jn = j.t === 'sack' ? inPack(j.f) : j.t === 'zeug' ? to(n).filter(m => m.gear).length : j.t === 'waffe' ? to(n).filter(m => m.gear && m.gear.type === 'weapon').length : j.t === 'farben' ? new Set(n.f.flatMap(m => m.d.fam || [])).size
          : j.t === 'funde' ? n.f.length : j.t === 'sterne' ? n.f.reduce((a, m) => a + m.s, 0)
          : j.t === 'ecke' ? felder(n).some(([x, y]) => (x === 0 || x === W - 1) && (y === 0 || y === H - 1)) ? 1 : 0
          : new Set(felder(n).flatMap(([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]).filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H && !G.has(y * W + x)).map(c => c.join())).size; });
      // wer stärkt wen?
      const wirkt = m => m.d.w.length || (m.d.je && m.d.je.fx) || Object.keys(m.d.fx).some(k => !['ward', 'lift', 'full'].includes(k)), lauf = m => m.d.w.length > 0;
      L.forEach(n => { const b = n.d.nb, A = n.d.alle, j = n.d.je, hf = [], add = (m, st, fl) => { m.st += st || 0; m.fl += fl || 0; m.by.push(n.k); hf.push(m.k); };
        if (b && b.f === 'reihe') { const Y = new Set(felder(n).map(c => c[1])); L.forEach(m => { if (m !== n && !m.d.glanz && lauf(m) && felder(m).some(c => Y.has(c[1]))) add(m, 0, b.fl * n.s); }); }
        else if (b && b.f === 'einzig') { if (n.f.length === 1 && wirkt(n.f[0])) add(n.f[0], b.st * n.s); }
        else if (b) n.f.forEach(m => { if (b.fl ? (b.f === 'uhr' ? m.d.w.includes('uhr') : hat(m.d, b.f) && lauf(m)) : hat(m.d, b.f) && wirkt(m)) add(m, (b.st || 0) * n.s, (b.fl || 0) * n.s); });
        else if (A) L.forEach(m => { if (m !== n && !m.d.glanz && wirkt(m) && (A.t === 'farben' || (A.t === 'gross') === m.d.n > 1)) add(m, A.t === 'farben' ? A.st * farben : A.st); });
        else if (j && j.st) L.forEach(m => { if (m !== n && hat(m.d, j.f) && wirkt(m)) add(m, j.st * n.s * n.jn); });
        else if (n.d.eq) { const ev = Object.values(n.d.eq)[0]; L.forEach(m => { if (m.d.w.includes(ev)) { m.eq = n.d.eq; hf.push(m.k); } }); }
        else if (n.d.fx.lift) n.f.forEach(m => { if (!m.gear && !F[m.id].glanz && (m.g.s || 1) < AG.FIND.MAX) hf.push(m.k); });
        else return;
        n.hf = hf; });
      // wen löst ein Auslöser aus?
      L.forEach(n => { n.nb = !lauf(n) || !n.hs.length ? [] : L.filter(m => m !== n && lauf(m) && m.hs.length && (n.d.zs && hat(m.d, n.d.zs) || n.f.includes(m) && (n.d.z && !n.d.zs || m.d.w.includes('nachbar')))).map(m => m.k); });
      this.waldRate(L, N);
      L.forEach(n => out.set(n.k, Object.assign({ s: n.s, st: n.st, fl: n.fl, by: n.by, jn: n.jn, hs: n.hs, nb: n.nb, rt: n.rt }, n.as ? { as: n.as } : null, n.eq ? { eq: n.eq } : null, n.hf ? { hf: n.hf } : null)));
      C.m.set(sig, out);
      return out;
    },
    /* Schätzung, wie oft jedes Stück je Sekunde auslöst (n.rt), für die Kampfkraft: So oft passiert ein Ereignis einem Helden von allein (EV,
       gemessen in ganzen Kämpfen), dazu, was andere Stücke auslösen (KETTE: so viel davon kommt an) – ein paar Runden, bis es sich einpendelt */
    waldRate(L, N) {
      const EV = { treffer: 0.2, krit: 0.07, getroffen: 0.2, faehig: 0.14, heil: 0.3, schild: 0.04, gift: 0, faellt: 0.06, start: 0.03, uhr: 0.7, nachbar: 0 }, KETTE = 0.75, act = L.filter(n => n.d.w.length && n.hs.length);
      L.forEach(n => { n.rt = 0; });
      const both = (o, n) => o.hs.filter(h => n.hs.includes(h)).length;
      const from = (n, w) => { let v = EV[w] * (w === 'uhr' || w === 'faellt' ? 1 : n.hs.length); const key = { heil: ['heil'], schild: ['schild'], gift: ['gift', 'nebel'] }[w];
        act.forEach(o => { if (o === n) return; if (w === 'nachbar') { if (o.nb.includes(n.k) && !o.d.z) v += o.rt * KETTE; } else if (key && key.some(x => o.d.a[x])) v += o.rt * both(o, n) * KETTE; });
        return v; };
      for (let t = 0; t < 5; t++) act.forEach(n => { const p = n.d.p / n.fl / (AG.nurZ(n.d) ? n.s : 1), rest = l => l > 0 ? 1 / (p + 1 / l) : 0; let z = 0;
        act.forEach(o => { if (o !== n && o.d.z && o.nb.includes(n.k)) z += o.rt * KETTE; });
        n.rt = n.d.w.reduce((a, w) => a + rest(from(n, w)), 0) + Object.keys(n.eq || {}).filter(e => n.d.w.includes(n.eq[e]) && !n.d.w.includes(e)).reduce((a, e) => a + rest(from(n, e)), 0) + (n.d.z ? rest(z) : z); });
    },
    /* Was fehlt einem gepackten Waldstück, damit es wirkt? → null (es wirkt) oder
         { t: Text für „Es fehlte: …“, art: 'fund' | 'zeug' | 'held' | 'ecke' | 'leer' | 'erst' (ks: Stücke, die richtig liegen, aber selbst schlafen),
           ja: Sorte → taugt sie?, nah: es muss direkt daneben liegen, links: und zwar links, st: mit weniger Sternen als st,
           fuer: [Helden, für die es wirken muss], h: der Held, der fehlt } */
    waldNeed(k, r = this.run(), field, list = r.pack.it) {
      const f = field || this.fieldArmy(r, true), w = this.wald(r, f, list).get(k); if (!w) return null;
      const id = w.as || this.piece(k, r).id, D = AG.FINDS[id], F = AG.FINDS, NAH = 'direkt daneben ', fam = q => `ein ${AG.FAMS[q].name}-Stück`, von = (x, q) => q === '*' || AG.famsOf(x).includes(q);
      const lauf = x => F[x].w.length > 0, wirkt = x => lauf(x) || !!(F[x].je && F[x].je.fx) || Object.keys(F[x].fx).some(q => !['ward', 'lift', 'full'].includes(q));
      const fund = (t, fn, o) => Object.assign({ t, art: 'fund', ja: x => !!F[x] && !!F[x].wald && !F[x].kopie && fn(x) }, o), nah = { nah: 1 };
      const BEI = { krit: 'das bei Krit wirkt', faehig: 'das bei Fähigkeiten wirkt', gift: 'das bei Gift wirkt' };
      if (D.kopie) return fund('links daneben ein Fundstück', x => !F[x].glanz, { nah: 1, links: 1 });
      if (w.hf) { if (w.hf.length) return null;
        if (D.nb) { const q = D.nb.f; return fund(NAH + (q === '*' ? 'ein Stück, das auslöst' : q === 'uhr' ? 'ein Stück mit Uhr' : fam(q)), x => q === 'uhr' ? F[x].w.includes('uhr') : von(x, q) && (D.nb.fl ? lauf(x) : wirkt(x)), nah); }
        if (D.alle) { const q = D.alle.t; return fund(q === 'gross' ? 'ein Stück mit mehreren Feldern' : q === 'klein' ? 'ein Stück mit nur einem Feld' : 'ein anderes Fundstück', x => !F[x].glanz && wirkt(x) && (q === 'farben' || (q === 'gross') === F[x].n > 1)); }
        if (D.je) return fund(fam(D.je.f), x => von(x, D.je.f) && wirkt(x));
        if (D.eq) { const ev = Object.values(D.eq)[0]; return fund(`ein Stück, ${BEI[ev]}`, x => F[x].w.includes(ev)); }
        return fund(NAH + 'ein Fundstück ohne drei Sterne', x => !F[x].glanz, { nah: 1, st: AG.FIND.MAX }); }
      if (!w.hs.length) return this.heroNeed(D.glanz ? [] : this.packTouch(k, r, list), D.glanz, r);
      if (D.je && !w.jn) { const q = D.je.t; return q === 'waffe' ? { t: NAH + 'eine Waffe', art: 'zeug', was: 'eine Waffe', nah: 1, ja: x => !F[x] && AG.ITEMS[x].type === 'weapon' } : q === 'farben' ? fund(NAH + 'ein Stück mit Familie', x => AG.famsOf(x).length > 0, nah)
        : q === 'ecke' ? { t: 'ein Platz in der Ecke', art: 'ecke' } : { t: 'ein leeres Feld daneben', art: 'leer' }; }
      const wer = w.hs.length > 1 ? 'dieselben Helden' : AG.HEROES[w.hs[0].id].name;
      if (D.w.length && !w.rt) return D.w.includes('nachbar') ? fund(NAH + 'ein Stück, das auslöst', x => lauf(x) && !F[x].w.includes('nachbar'), nah) : fund(`ein Stück, das für ${wer} vergiftet`, x => !!(F[x].a.gift || F[x].a.nebel), { fuer: w.hs.map(a => a.id) });
      if (D.z && !Object.keys(D.a).length && !w.nb.length) return D.zs ? fund(`${fam(D.zs)}, das auslöst`, x => von(x, D.zs) && lauf(x)) : fund(NAH + 'ein Stück, das auslöst', lauf, nah);
      return null;
    },
    waldMiss(k, r, field, list) { const n = this.waldNeed(k, r, field, list); return n ? n.t : ''; },
    /* Ein Fundstück hat keinen Träger: Ihm fehlt Ausrüstung daneben – oder der Held, dem sie gehört (touch: was es berührt, alle: jeder Held auf dem Feld genügt) */
    heroNeed(touch, alle, r = this.run()) {
      if (alle) return { t: 'ein Held auf dem Feld', art: 'held', h: null };
      const hs = [...new Set(touch.map(o => this.piece(o, r).h).filter(Boolean))], h = hs.find(x => r.army.some(a => a.id === x)) || hs[0];
      return h ? { t: `${AG.HEROES[h].name} ${r.army.some(a => a.id === h) ? 'auf dem Feld' : 'in der Gruppe'}`, art: 'held', h } : { t: 'direkt daneben Ausrüstung', art: 'zeug', was: 'Ausrüstung', nah: 1, ja: x => !AG.FINDS[x] };
    },
    /* Was fehlt irgendeinem gepackten Stück (Fundstück oder Ausrüstung), damit es im Kampf etwas tut? → null oder wie bei waldNeed */
    need(k, r = this.run(), field, tief) {
      const g = this.piece(k, r), f = field || this.fieldArmy(r, true), F = AG.FINDS[g.id], G = AG.FINDS, NAH = 'direkt daneben ';
      if (g.h) return this.wearer(g.h, f) ? null : { t: `${AG.HEROES[g.h].name} ${r.army.some(a => a.id === g.h) ? 'auf dem Feld' : 'in der Gruppe'}`, art: 'held', h: g.h };
      if (F.wald) { const n = this.waldNeed(k, r, f), erst = ks => ({ t: `${AG.Info.name(this.piece(ks[0], r).id)} schläft selbst`, art: 'erst', ks }); if (tief) return n;
        // Es stärkt nur Stücke, die selbst schlafen: Dann bringt es noch nichts
        if (!n) { const L = this.helpFor(k, r, f); return L.length && L.every(o => this.need(o, r, f, 1)) ? erst(L) : null; }
        if (n.art !== 'fund') return n;
        // liegt schon das Richtige da, schläft aber selbst? Dann muss zuerst das wach werden
        const w = this.wald(r, f), da = (n.nah ? this.packTouch(k, r) : n.fuer ? r.pack.it.map(i => i.k).filter(o => o !== k && (w.get(o) || { hs: [] }).hs.some(a => n.fuer.includes(a.id))) : r.pack.it.map(i => i.k)).filter(o => o !== k && !this.piece(o, r).h && n.ja(this.piece(o, r).id) && this.need(o, r, f, 1));
        return da.length ? erst(da) : n; }
      const touch = this.packTouch(k, r), kri = (t, o) => Object.assign({ t, art: 'fund', ja: x => !!(G[x] && G[x].kri) }, o);
      if (this.helps(k, r)) return this.helpFor(k, r, f).length ? null : F.fx.lift ? { t: NAH + 'ein Fundstück ohne drei Sterne', art: 'fund', nah: 1, st: AG.FIND.MAX, ja: x => !!G[x] && !G[x].glanz }
        : F.fx.wish ? { t: NAH + 'ein Stück mit Sternfeld', art: 'zeug', nah: 1, ja: x => !G[x] && AG.STAR.count(x) > 0 } : kri(NAH + 'ein Kristall', { nah: 1 });
      if (this.tuneFor(k, r).length) return null;
      const alle = this.findFor(k, r, f), who = alle.filter(a => this.packBoosts(a, f, r).some(x => x.k === k));
      if (!alle.length) return this.heroNeed(this.forAll(k, r) ? [] : touch, this.forAll(k, r), r);
      if (!who.length) return { t: NAH + 'Ausrüstung eines anderen Helden', art: 'zeug', nah: 1, nicht: alle.map(a => a.id), ja: x => !G[x] };   // jede Sorte zählt je Held nur einmal
      if ((F.fx.harp || F.fx.orb || F.fx.tone) && !who.some(a => this.packBoosts(a, f, r).some(x => G[x.id].kri))) return kri(`ein Kristall für ${who.length > 1 ? 'dieselben Helden' : AG.HEROES[who[0].id].name}`, { fuer: who.map(a => a.id) });
      if (F.fx.kecho && !F.mix && !this.findState(k, r, f).ek.length) return { t: NAH + 'ein goldener Stern', art: 'zeug', nah: 1, stern: 1, ja: x => !G[x] && AG.STAR.count(x) > 0 };
      return null;
    },
    /* Welche Stücke erfüllen n = need(k)? Erst die eigenen (im Rucksack, in der Tasche), dann die im Angebot, sonst Beispiele, die man in
       dieser Expedition finden kann. → { wo: 'sack' | 'tasche' | 'angebot' | '', ks: ihre Nummern, L: höchstens drei Sorten [{ id, h: Träger, da: schon da }] } */
    needHilft(k, n, r = this.run(), field) {
      if (!n || !n.ja) return { wo: n && n.ks ? 'sack' : '', ks: (n && n.ks) || [], L: [] };
      const f = field || this.fieldArmy(r, true), traegt = h => !!this.wearer(h, f) && !(n.nicht || []).includes(h), S = AG.sizeOf, F = AG.FINDS, kurz = x => AG.Info.name(x).length > 12 ? 1 : 0;
      // Was selbst erst einen Nachbarn oder Gift braucht, schläft oft mit: Es wird erst nach allen anderen vorgeschlagen
      const matt = x => F[x] && F[x].wald && (!F[x].w.length || F[x].w.includes('nachbar') || F[x].w.includes('gift')) ? 1 : 0;
      const ok = o => { if (!(o > 0) || o === k) return false; const g = this.piece(o, r); return n.ja(g.id) && !(n.st && (g.s || 1) >= n.st) && (!g.h || traegt(g.h)) && !(n.stern && !this.starsOf(o, r).some(s => s.ok)); };
      const sorten = L => L.map(o => this.piece(o, r)).filter((g, i, A) => A.findIndex(x => x.id === g.id && x.h === g.h) === i).map(g => ({ id: g.id, h: g.h || null, da: 1 }));
      // Beispiele: Ausrüstung der Helden auf dem Feld, sonst Fundstücke dieser Expedition – die kleinen zuerst
      const mehr = () => n.art === 'zeug' ? r.gear.filter(g => g.h && traegt(g.h) && n.ja(g.id)).map(g => ({ id: g.id, h: g.h })) : (L => (L.length ? L : Object.keys(AG.FINDS).filter(x => (AG.FINDS[x].gb || 0) === (r.ts || 0) && !AG.FINDS[x].mix && !AG.FINDS[x].pick && n.ja(x))).sort((a, b) => matt(a) - matt(b) || S(a) - S(b) || kurz(a) - kurz(b) || a.localeCompare(b)).map(id => ({ id, h: null })))(this.findIds(r).filter(n.ja));
      const out = (wo, ks) => { ks = [...ks].sort((a, b) => matt(this.piece(a, r).id) - matt(this.piece(b, r).id)); const da = sorten(ks); return { wo, ks, L: [...da, ...(wo === 'sack' ? [] : mehr().filter(z => !da.some(x => x.id === z.id && x.h === z.h)))].slice(0, 3) }; };
      const sack = n.nah || n.fuer ? r.pack.it.map(i => i.k).filter(ok) : []; if (sack.length) return out('sack', sack);
      const side = this.sideOn() ? this.sideList(r).filter(ok) : []; if (side.length) return out('tasche', side);
      const shop = r.gshop.filter(ok); return out(shop.length ? 'angebot' : '', shop);
    },
    /* Stärkt Waldstück id andere Stücke statt Helden? */
    waldHelps(id) { const D = AG.FINDS[id]; return !!(D.nb || D.alle || D.eq || D.fx.lift || (D.je && D.je.st)); },

    /* ---------- Fundstücke: Verschmelzen ---------- */
    /* Was entsteht, wenn die Fundstücke a und b verschmelzen? Zwei gleiche mit gleich vielen Sternen ergeben eins mit einem Stern mehr
       (höchstens drei). Leitstücke verschmelzen nicht. Zwei Keimlinge zählen ihr Wachstum zusammen.
       Rezepte: Zwei verschiedene, die zusammenpassen (AG.mixOf), ergeben mit gleich vielen Sternen ein neues mit ebenso vielen (mix: 1).
       → { id, s, gr, mix } oder null */
    mergeTo(a, b, r = this.run()) {
      const ga = this.piece(a, r), gb = this.piece(b, r), F = ga && AG.FINDS[ga.id];
      if (!this.mergeOn() || !F || !gb || a === b || !AG.FINDS[gb.id] || (ga.s || 1) !== (gb.s || 1)) return null;
      if (ga.id !== gb.id) { const id = this.mixOn() && AG.mixOf(ga.id, gb.id); return id ? { id, s: ga.s || 1, gr: (ga.gr || 0) + (gb.gr || 0), mix: 1 } : null; }
      if (F.glanz || (ga.s || 1) >= AG.FIND.MAX) return null;
      return { id: ga.id, s: (ga.s || 1) + 1, gr: (ga.gr || 0) + (gb.gr || 0) };
    },
    /* Nach einem Sieg wächst jeder Keimling im Rucksack: je Stern um seinen Wert (neben dem Feenstaub zählt ein Stern mehr). Was Wolfsfährte
       und Reißzahn in diesem Kampf dazugewonnen haben (wolf: { Stück: Prozent }, js/chain.js), bleibt für die ganze Expedition.
       → [{ k, by, gr }] (was gewachsen ist, für die Bilanz) */
    packWin(r = this.run(), wolf = {}) {
      const out = [];
      if (!r || !r.pack || r.daily) return out;
      r.pack.it.forEach(it => { const g = this.piece(it.k, r), D = g && !g.h && AG.FINDS[g.id]; if (!D) return; if (D.fx.gold) r.coins += D.fx.gold * (g.s || 1); if (D.fx.egg) { g.br = (g.br || 0) + 1; if (g.br >= D.fx.egg) { g.id = D.wird; delete g.br; } } });
      r.pack.it.forEach(it => { const g = this.piece(it.k, r); if (!g || !AG.FINDS[g.id]) return;
        const F = AG.FINDS[g.id].wald ? AG.FINDS[this.waldAs(it.k, r)] : AG.FINDS[g.id], by = F.fx.grow ? F.fx.grow * this.findStars(it.k, r) : Math.round((wolf[it.k] || 0) * 10) / 10; if (!by) return; g.gr = Math.round(((g.gr || 0) + by) * 10) / 10; out.push({ k: it.k, by, gr: g.gr }); });
      return out;
    }
  });
})();
