/* Begegnungen auf der Expedition (ab Stufe 3; davor gelten die sechs einfachen Ereignisse E.EVENTS).
   Jede Karte hat zwei Ebenen, auf denen nur Begegnungen liegen: eine im ersten, eine im zweiten Abschnitt, je zwei Figuren nebeneinander.
   Der Weg entscheidet, zu wem man kommt. Jede Figur macht zwei gute Angebote, eins davon bekommt man. Niemand kommt zweimal vor.
   Zustand im Lauf:
     run.enc  = 1   Karte mit Figuren (auch: die neuen Werte der Segen und des Trainings, E.blessVal)
     node.who = Figur (AG.ENCOUNTERS) · node.roll = was sie auf der Hand hat, einmal gewürfelt: { a: [Sorten], b: [Sorten] } je Angebot
     run.glas = so viele Siege bringen noch K.glas Sternfunken mehr · run.dop = so viele zahlen noch doppelt
     run.rab  = um so viel billiger sind Fundstücke · run.leben = Zuwachs an Leben für alle (Pilzkreis)
     run.bf   = von wem der offene Segen kommt (Überschrift der Wahl)
     Stück im Rucksack: fr = geschenkt, liegt kostenlos im Angebot, bis man es packt · sl = Sekunden, die ein geschliffener Kristall spart */
(function () {
  const E = AG.Expedition, P = AG.PACK;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const K = AG.ENC = {
    at: 3,                                       // ab dieser erreichten Stufe
    schuhe: 6, wachs: 5, moos: 5, erz: 4,        // Sternfunken
    glas: 3, glasN: 3, dopN: 2,                  // Funkenglas: so viel mehr, so viele Siege · Echo: so viele doppelte Siege
    stern: 3,                                    // Sternfunken, die es zu einem Stern dazugibt (Honigbaum, Steinschleifer)
    tausch: 5, rab: 1, spiegel: 3,               // Tauschhändlerin: Zugabe · Nachlass · Spiegelsee: Zugabe
    schliff: 3,                                  // Steinschleifer: Sekunden
    pilz: 0.75, pilzS: 2, leben: 0.3,            // Pilzkreis: Glück, Sterne, Leben
    falle: 0.25                                  // Truhe: so oft kostet es ein Herz
  };
  const plain = id => AG.FINDS[id].name.replace(/\u00ad/g, ''), s1 = g => g.s || 1;
  const zahl = n => ['null', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs'][n] || String(n);

  Object.assign(E, {
    /* Karten mit Figuren gibt es ab der erreichten Stufe K.at, sobald es Fundstücke gibt */
    encOn() { return AG.Save.state.path.reached >= K.at && this.findsOn(); },
    /* Wer könnte in dieser Expedition stehen? Die Figuren des Gebiets, deren Stufe erreicht ist (un: und deren Freischaltung da ist); sind es weniger als vier, hilft der Wanderer aus. */
    encWho(stage) {
      const at = AG.Save.state.path.reached, gb = AG.treasureAt(stage), all = Object.keys(AG.ENCOUNTERS);
      const ids = all.filter(k => { const W = AG.ENCOUNTERS[k]; return W.gb === gb && W.at <= at && (!W.un || AG.unl(W.un)); });
      if (ids.length < 4 && !ids.includes('wanderer')) ids.push('wanderer');
      return ids;
    },
    /* Vier verschiedene für eine Karte: [[a, b], [c, d]]. Wer nur mit Fundstücken etwas anfangen kann (late), steht erst im zweiten Abschnitt –
       im ersten hätte man oft noch keins. */
    encPick(stage) { const w = shuffle(this.encWho(stage)).slice(0, 4).sort((a, b) => (AG.ENCOUNTERS[a].late || 0) - (AG.ENCOUNTERS[b].late || 0)), late = shuffle(w.slice(2)); return [w.slice(0, 2), late]; },

    /* Eigene Fundstücke, die man verändern kann (im Rucksack zuerst, dann Seitentasche), stärkste vorn. Leitstücke haben keine Sterne. */
    encOwn(r, ok = () => true) {
      const all = Object.keys(AG.FINDS);
      return this.packOn(r) ? this.packOwn(r).map(k => this.piece(k, r)).filter(g => g && AG.FINDS[g.id] && !AG.FINDS[g.id].glanz && ok(g)).sort((a, b) => s1(b) - s1(a) || all.indexOf(a.id) - all.indexOf(b.id)) : [];
    },
    /* Je Held mit einem Stern einer: lieber der auf dem Feld */
    encHeroes(r) {
      const out = new Map(), order = Object.keys(AG.HEROES);
      r.army.filter(a => a.st === 1).forEach(a => { const o = out.get(a.id); if (!o || (!o.at && a.at)) out.set(a.id, a); });
      return [...out.values()].sort((a, b) => (b.at ? 1 : 0) - (a.at ? 1 : 0) || order.indexOf(a.id) - order.indexOf(b.id));
    },
    /* Fundstücke, die man bekommen kann: der Schatz des Gebiets, soweit offen, ohne Leitstücke */
    encFinds(r) { return this.findIds(r).filter(id => !AG.FINDS[id].glanz); },
    /* Einmal gewürfelt, bleibt es dabei – auch wer das Fenster schließt und wieder öffnet, sieht dieselben */
    /* Der Wunschbrunnen: zwölf Fundstücke, die Hälfte davon verwandt mit denen, die man schon hat */
    encWish(r) {
      const own = new Set(this.encOwn(r).flatMap(g => AG.famsOf(g.id))), all = this.encFinds(r), kin = shuffle(all.filter(id => AG.famsOf(id).some(f => own.has(f)))).slice(0, 6);
      const got = new Set([...kin, ...shuffle(all.filter(id => !kin.includes(id)))].slice(0, 12)); return all.filter(id => got.has(id));
    },
    encRoll(n, key, make) { n.roll = n.roll || {}; if (!n.roll[key]) { n.roll[key] = make(); AG.Save.write(); } return n.roll[key]; },

    /* Ein Fundstück geschenkt bekommen: Es liegt kostenlos im Angebot und bleibt dort, bis es gepackt ist. → { i } oder { side } */
    giveFind(r, id, o = {}) {
      const g = { k: this.nextK(r), h: null, id, p: 0, fr: 1 };
      if (o.s > 1) g.s = o.s; if (o.gr) g.gr = o.gr; if (o.sl) g.sl = o.sl;
      return this.giftPut(g, r);
    },
    /* Fundstück k um n Sterne heben (höchstens drei) → neue Sterne */
    findUp(r, k, n = 1) { const g = this.piece(k, r); return g.s = Math.min(AG.FIND.MAX, s1(g) + n); },
    /* Ein Held steigt von einem auf zwei Sterne; stehen damit drei gleiche da, werden sie gleich zu einem mit drei → der Held */
    heroUp(r, u) { const a = r.army.find(x => x.u === u); a.st = 2; const up = this.merge(); this.packFill(r); return up || a; },
    /* Ein Herz geben – nie das letzte */
    heartPay(r) { if (r.hearts < 2) return false; r.hearts--; r.lostHearts = (r.lostHearts || 0) + 1; return true; },

    /* So viele Sternfunken bringt ein Sieg in diesem Kampf. next: der nächste Sieg (dann zählen Funkenglas und Echo mit) */
    winCoins(fight, next = true, r = this.run()) {
      if (!fight.reward.coins) return 0;   // Schlusskampf eines Bosses: Danach ist die Expedition vorbei
      const W = P.WALD.COINS, x = this.purse(r), base = (this.waldOn(r) ? fight.elite || fight.guard ? W.elite : W.fight : fight.reward.coins) + (this.has('gluecksfund') ? 2 * x : 0);
      return base * (next && r.dop ? 2 : 1) + (next && r.glas ? K.glas * x : 0);
    },
    /* Nach dem Sieg: einer weniger */
    winUsed(r) { ['glas', 'dop'].forEach(k => { if (r[k] && !--r[k]) delete r[k]; }); },
    /* Was gerade wirkt (für „Segen und Gaben“): [{ who, name, desc }] */
    encGifts(r) {
      const out = [], add = (who, name, desc) => out.push({ who, name, desc }), sg = n => n > 1 ? `Nächste ${zahl(n)} Siege: je` : 'Nächster Sieg:';
      if (r.glas) add('reigen', 'Funkenglas', `${sg(r.glas)} +${K.glas * this.purse(r)} Sternfunken.`);
      if (r.dop) add('echo', 'Ruf des Sieges', r.dop > 1 ? `Nächste ${zahl(r.dop)} Siege: doppelte Sternfunken.` : 'Nächster Sieg: doppelte Sternfunken.');
      if (r.rab) add('tausch', 'Handschlag', `Fundstücke kosten ${r.rab} Sternfunken weniger.`);
      if (r.leben) add('pilzkreis', 'Kraft der Pilze', `+${Math.round(r.leben * 100)}\u00a0% Leben für alle Helden.`);
      return out;
    }
  });

  /* ---------- Bausteine der Angebote ----------
     t = Titel · d = Text (oder Funktion des Laufs) · ic = Bild auf der Karte, tone = Farbe seiner Kachel ('' gold, 'find' grün, 'kri' blauviolett)
     risk = der Ausgang ist ungewiss · no(r) = warum es gerade nicht geht ('' = geht)
     ask(r, n) = was man dazu auswählt: [{ q: Frage, list: [Kachel], }] (Kachel: { f: Sorte, s, k, gr, e } oder { h: Held, u, st }),
       ok = Beschriftung des Knopfs, say(r, wahl) = [Zeilen] unter den Kacheln
     run(r, wahl, n) = nehmen → { toast } oder { res: { pic, t, x, bad } } (eigene Seite, wenn der Ausgang ungewiss war) */
  const X = r => E.purse(r);   // im Flüsterwald gibt es überall doppelt so viele Sternfunken
  const coins = (t, n, d) => ({ t, d: r => (d || (v => `Bringt ${v} Sternfunken.`))(n * X(r)), ic: 'i-star', run(r) { r.coins += n * X(r); return { toast: `+${n * X(r)} Sternfunken` }; } });
  const tile = g => Object.assign({ f: g.id, s: s1(g), k: g.k }, AG.FINDS[g.id].fx.grow ? { gr: g.gr || 0 } : null, AG.FINDS[g.id].kri ? { e: E.findState(g.k).e } : null);
  const where = to => to.side != null ? 'in deiner Seitentasche' : 'kostenlos in deinem Angebot';
  /* Zeile „★★ Wirkung“ */
  const eff = (id, s, gr) => ({ s: AG.FINDS[id].glanz ? 0 : s, x: AG.findText({ id, s, gr }, 'kurz'), f: { id, s, gr } });   // f: Waldfunde zeigen stattdessen ihr Wann und Was
  const more = s => E.mergeOn() ? Math.min(AG.FIND.MAX, (s || 1) + 1) : s || 1;   // ein Stern mehr, sobald es Sterne gibt
  const needFind = r => E.encOwn(r).length ? '' : 'Dafür brauchst du ein Fundstück.';
  const needLow = r => E.encOwn(r, g => s1(g) < AG.FIND.MAX).length ? '' : needFind(r) || 'Deine Fundstücke haben schon alle Sterne.';
  const needHeart = r => r.hearts > 1 ? '' : 'Dein letztes Herz gibst du nicht her.';

  const segen = (t, name) => ({ t, d: 'Einen von drei Segen wählen.', ic: 'i-event', run(r) { r.bless = E.rollBlessings(); r.bf = name; return {}; } });
  const stern = (t, ok) => ({ t, d: r => `Ein Fundstück steigt um einen Stern, dazu ${K.stern * X(r)} Sternfunken.`, ic: 'i-star', tone: 'find', no: needLow, ok,
    ask: r => [{ q: 'Welches Fundstück?', list: E.encOwn(r, g => s1(g) < AG.FIND.MAX).map(tile) }],
    say: (r, [a]) => ({ n: plain(a.f), l: [eff(a.f, a.s, a.gr), Object.assign(eff(a.f, a.s + 1, a.gr), { up: 1 })] }),
    run(r, [a]) { const s = E.findUp(r, a.k); r.coins += K.stern * X(r); return { toast: `<b>${plain(a.f)}</b> hat jetzt ${zahl(s)} Sterne, dazu +${K.stern * X(r)} Sternfunken` }; } });
  const held = (t, d, ok) => ({ t, d, ic: 'i-heroes', ok, no: r => E.encHeroes(r).length ? '' : 'Dafür brauchst du einen Helden mit einem Stern.',
    ask: r => [{ q: 'Welcher Held?', list: E.encHeroes(r).map(a => ({ h: a.id, u: a.u, st: 1 })) }],
    say: (r, [a]) => { const u = r.army.find(x => x.u === a.u), f = E.fieldArmy(r, true), v = st => { const m = Object.assign({}, u, { st }), s = E.unitStats(m, f.map(x => x === u ? m : x)); return `${Math.round(s.hp)} Leben, ${Math.round(s.atk)} Angriff`; };
      return { n: AG.HEROES[a.h].name, l: [{ s: 1, x: v(1) }, { s: 2, x: v(2), up: 1 }] }; },
    run(r, [a]) { const up = E.heroUp(r, a.u); return { toast: `<b>${AG.HEROES[a.h].name}</b> hat jetzt ${zahl(up.st)} Sterne` }; } });

  /* gb = Gebietsschatz (AG.TREASURES), at = ab dieser erreichten Stufe. Das Bild liegt unter assets/encounters/<id>.webp */
  AG.ENCOUNTERS = {
    wanderer: { gb: 0, at: 3, name: 'Der müde Wanderer', say: '„Meine armen Füße! Der Korb ist auch viel zu schwer.“', a: [
      { t: 'In den Korb greifen', d: () => E.mergeOn() ? 'Eins von drei Fundstücken, schon mit zwei Sternen.' : 'Eins von drei Fundstücken nehmen.', ic: 'itm-f_gluehglas', tone: 'find', ok: 'Nehmen',
        ask(r, n) { const s = E.mergeOn() ? 2 : 1; return [{ q: 'Was nimmst du?', list: E.encRoll(n, 'a', () => E.kinPick(E.encFinds(r), 3, r)).map(f => ({ f, s })) }]; },
        say: (r, [a]) => ({ n: plain(a.f), l: [eff(a.f, a.s)] }),
        run(r, [a]) { const to = E.giveFind(r, a.f, { s: a.s }); return { toast: `<b>${plain(a.f)}</b> liegt ${where(to)}` }; } },
      coins('Seine Schuhe flicken', K.schuhe, v => `Zum Dank bekommst du ${v} Sternfunken.`)] },
    honigbaum: { gb: 0, at: 3, name: 'Der Honigbaum', say: 'Goldener Honig tropft aus dem Stamm. Die Bienen teilen gern.', a: [
      { t: 'Honig naschen', d: '+1 Herz, auch über das Maximum hinaus.', ic: 'i-heart', run(r) { r.hearts++; r.maxHearts = Math.max(r.maxHearts, r.hearts); return { toast: '+1 Herz' }; } },
      { t: 'Wachs mitnehmen', two: () => E.mergeOn() ? WACHS : FUNKEN }] },
    brunnen: { gb: 0, at: 3, name: 'Der Wunschbrunnen', say: 'Tief unten leuchtet es. Einen Wunsch hast du frei.', a: [
      { t: 'Fundstück wünschen', d: () => E.mergeOn() ? 'Eins von zwölf Fundstücken, schon mit zwei Sternen und kostenlos.' : 'Eins von zwölf Fundstücken liegt kostenlos in deinem Angebot.', ic: 'itm-f_mondsplitter', tone: 'find', ok: 'Wünschen',
        ask: (r, n) => [{ q: 'Was wünschst du dir?', list: E.encRoll(n, 'a', () => E.encWish(r)).map(f => ({ f, s: E.mergeOn() ? 2 : 1 })) }],
        say: (r, [a]) => ({ n: plain(a.f), l: [eff(a.f, a.s)] }),
        run(r, [a]) { const to = E.giveFind(r, a.f, { s: a.s }); return { toast: `<b>${plain(a.f)}</b> liegt ${where(to)}` }; } },
      segen('Um Segen bitten', 'Der Wunschbrunnen')] },
    reigen: { gb: 0, at: 3, name: 'Der Lichterreigen', say: 'Hunderte Lichter tanzen im Kreis und winken dich näher.', a: [
      held('Ihnen folgen', 'Ein Held mit einem Stern steigt auf zwei Sterne.', 'Folgen'),
      { t: 'Ein Glas füllen', d: r => `Die nächsten ${zahl(K.glasN)} Siege bringen je ${K.glas * X(r)} Sternfunken mehr.`, ic: 'i-star', run(r) { r.glas = (r.glas || 0) + K.glasN; return { toast: `Die nächsten ${zahl(K.glasN)} Siege: je +${K.glas * X(r)} Sternfunken` }; } }] },
    truhe: { gb: 0, at: 3, name: 'Die moosige Truhe', say: 'Das Schloss ist alt. Und es sieht hungrig aus.', a: [
      { t: 'Aufbrechen', d: 'Seltene oder epische Beute. In einem von vier Fällen kostet es ein Herz.', ic: 'i-chest', risk: 1, no: needHeart,
        run(r) { const id = E.giveItem(['rare', 'rare', 'rare', 'epic']), bad = Math.random() < K.falle && E.heartPay(r);
          return { res: { item: id, t: AG.ITEMS[id].name, x: bad ? 'Die Beute gehört dir. Doch das Schloss schnappt zu: −1 Herz.' : 'Das Schloss gibt nach. Die Beute gehört dir.', bad } }; } },
      coins('Das Moos durchsuchen', K.moos)] },
    pilzkreis: { gb: 0, at: 3, un: 'verschmelzen', late: 1, name: 'Der Pilzkreis', say: 'Die Pilze summen. Was hineinfällt, kommt anders heraus.', a: [
      { t: 'Fundstück hineinlegen', d: 'In drei von vier Fällen steigt es um zwei Sterne, sonst ist es fort.', ic: 'i-star', tone: 'find', risk: 1, no: needLow, ok: 'Hineinlegen',
        ask: r => [{ q: 'Was legst du hinein?', list: E.encOwn(r, g => s1(g) < AG.FIND.MAX).map(tile) }],
        say: (r, [a]) => { const s = Math.min(AG.FIND.MAX, a.s + K.pilzS); return { n: plain(a.f), l: [eff(a.f, a.s, a.gr), Object.assign(eff(a.f, s, a.gr), { up: 1 })] }; },
        run(r, [a]) {
          if (Math.random() < K.pilz) { const s = E.findUp(r, a.k, K.pilzS); return { res: { f: a.f, s, t: plain(a.f), x: `Der Kreis leuchtet auf. Das Fundstück hat jetzt ${zahl(s)} Sterne.` } }; }
          E.packTake(a.k, r); r.gear = r.gear.filter(x => x.k !== a.k); E.packFill(r);
          return { res: { f: a.f, s: a.s, gone: 1, bad: 1, t: plain(a.f), x: 'Der Kreis schließt sich. Das Fundstück ist fort.' } }; } },
      { t: 'Selbst hineintreten', d: `Kostet ein Herz. Dafür bekommen alle Helden +${K.leben * 100}\u00a0% Leben.`, ic: 'i-heart', no: needHeart,
        run(r) { E.heartPay(r); r.leben = (r.leben || 0) + K.leben; return { toast: `−1 Herz, alle Helden: +${K.leben * 100}\u00a0% Leben` }; } }] },

    spiegelsee: { gb: 1, at: 11, name: 'Der Spiegelsee', say: 'Was sich hier spiegelt, gibt es auf einmal zweimal.', a: [
      { t: 'Fundstück spiegeln', d: `Du bekommst es ein zweites Mal, mit einem Stern mehr. Dazu ${K.spiegel} Sternfunken.`, ic: 'itm-f_geode', tone: 'find', no: needFind, ok: 'Spiegeln',
        ask: r => [{ q: 'Welches Fundstück?', list: E.encOwn(r).map(tile) }],
        say: (r, [a]) => ({ n: `Ein zweites Mal: ${plain(a.f)}`, l: [eff(a.f, a.s, a.gr), more(a.s) > a.s && Object.assign(eff(a.f, more(a.s), a.gr), { up: 1 })].filter(Boolean) }),
        run(r, [a]) { const g = E.piece(a.k, r), to = E.giveFind(r, g.id, { s: more(s1(g)), gr: g.gr, sl: g.sl }); r.coins += K.spiegel; return { toast: `<b>${plain(a.f)}</b> liegt ${where(to)}, dazu +${K.spiegel} Sternfunken` }; } },
      held('Held spiegeln', 'Ein Held mit einem Stern steigt auf zwei Sterne.', 'Spiegeln')] },
    tausch: { gb: 1, at: 11, name: 'Die Tauschhändlerin', say: '„Kopfüber sieht man erst, was etwas wert ist, Liebes.“', a: [
      { t: 'Tauschen', d: `Ein Fundstück gegen ein anderes mit einem Stern mehr, dazu ${K.tausch} Sternfunken.`, ic: 'i-shop', tone: 'find', no: needFind, ok: 'Tauschen',
        ask(r, n) { return [{ q: 'Was gibst du her?', list: E.encOwn(r).map(tile) }, { q: 'Was nimmst du dafür?', list: E.encRoll(n, 'a', () => E.kinPick(E.encFinds(r), 3, r)).map(f => ({ f })) }]; },
        say: (r, [a, b]) => ({ n: b ? (a ? `${plain(a.f)} › ${plain(b.f)}` : plain(b.f)) : plain(a.f), l: [a && eff(a.f, a.s, a.gr), b && Object.assign(eff(b.f, a ? more(a.s) : 1), a && { up: 1 })].filter(Boolean) }),
        run(r, [a, b]) { const g = E.piece(a.k, r); g.s = more(s1(g)); g.id = b.f; ['gr', 'sl', 'nw', 'b'].forEach(x => delete g[x]); r.coins += K.tausch; E.findSeen(g.k, r); delete g.nw; return { toast: `<b>${plain(b.f)}</b> liegt jetzt an derselben Stelle, dazu +${K.tausch} Sternfunken` }; } },
      { t: 'Handeln', d: 'Fundstücke kosten bis zum Ende der Expedition nur noch 1 Sternfunken.', ic: 'i-star', run(r) { r.rab = K.rab; return { toast: 'Fundstücke kosten jetzt weniger' }; } }] },
    echo: { gb: 1, at: 11, name: 'Das Echo', say: 'Du rufst in den Stollen. Er antwortet, bevor du fertig bist.', a: [
      segen('Einen Segen rufen', 'Das Echo'),
      { t: 'Den Sieg rufen', d: `Die nächsten ${zahl(K.dopN)} Siege bringen doppelt so viele Sternfunken.`, ic: 'i-star', run(r) { r.dop = (r.dop || 0) + K.dopN; return { toast: `Die nächsten ${zahl(K.dopN)} Siege bringen doppelt so viele Sternfunken` }; } }] },
    schleifer: { gb: 1, at: 14, late: 1, name: 'Der Steinschleifer', say: '„Zeig her. Da steckt noch mehr drin, das höre ich.“', a: [
      { t: 'Kristall schleifen', d: `Ein Kristall deiner Wahl lädt ${K.schliff}\u00a0Sekunden schneller.`, ic: 'itm-f_blitzkristall', tone: 'kri', ok: 'Schleifen',
        no: r => E.encOwn(r, g => AG.FINDS[g.id].kri && !g.sl).length ? '' : 'Dafür brauchst du einen Kristall.',
        ask: r => [{ q: 'Welcher Kristall?', list: E.encOwn(r, g => AG.FINDS[g.id].kri && !g.sl).map(tile) }],
        say: (r, [a]) => { const g = E.piece(a.k, r), f = E.fieldArmy(r, true), now = E.findState(a.k, r, f).e; g.sl = K.schliff; const then = E.findState(a.k, r, f).e; delete g.sl;
          return { n: plain(a.f), l: [{ x: `lädt sich in ${now}\u00a0Sekunden auf` }, { x: `lädt sich in ${then}\u00a0Sekunden auf`, up: 1 }] }; },
        run(r, [a]) { E.piece(a.k, r).sl = K.schliff; return { toast: `<b>${plain(a.f)}</b> lädt jetzt ${K.schliff}\u00a0Sekunden schneller` }; } },
      stern('Fundstück polieren', 'Polieren')] },
    schacht: { gb: 1, at: 18, name: 'Der alte Schacht', say: 'Eine morsche Leiter führt hinab. Unten glitzert etwas Großes.', a: [
      { t: 'Hinabsteigen', d: 'Du findest zwei Leitstücke und nimmst eins davon mit.', ic: 'itm-f_diamantherz', no: r => E.giftIds(r).length ? '' : 'Hier liegt kein Leitstück mehr.', ok: 'Nehmen',
        ask: (r, n) => [{ q: 'Welches Leitstück?', list: E.encRoll(n, 'a', () => shuffle(E.giftIds(r)).slice(0, 2)).filter(id => !E.giftOwn(id, r)).map(f => ({ f, s: 1 })) }],
        say: (r, [a]) => ({ n: plain(a.f), l: [{ s: 0, x: AG.FINDS[a.f].wahl }] }),
        run(r, [a]) { const to = E.giveFind(r, a.f), K0 = AG.Save.state.pk = AG.Save.state.pk || {}; (K0.fs = K0.fs || {})[a.f] = 1; return { toast: `<b>${plain(a.f)}</b> liegt ${where(to)}` }; } },
      coins('Erz sammeln', K.erz)] }
  };
  /* Der Honigbaum: Wachs hebt ein Fundstück, sobald es Sterne gibt (mit dem Verschmelzen), vorher bringt es Sternfunken */
  const WACHS = stern('Wachs mitnehmen', 'Einreiben'), FUNKEN = coins('Wachs mitnehmen', K.wachs);
  for (const k in AG.ENCOUNTERS) { const F = AG.ENCOUNTERS[k]; F.id = k; F.img = `assets/encounters/${k}.webp`; }
  /* Die zwei Angebote einer Figur, so wie sie gerade gelten */
  E.encOffers = who => AG.ENCOUNTERS[who].a.map(o => o.two ? o.two() : o);
})();
