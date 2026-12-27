/* Der Igel: Der müde Wanderer führt durch den Flüsterwald. Er sitzt immer am selben Platz (im Kampf über „Kampf!“, im Laden im Infofeld), sagt einen
   kurzen Satz, das Ziel leuchtet, und der Spieler macht es selbst. Nichts blockiert: Man kann jederzeit etwas anderes tun.
   Er erklärt, was da ist und wie man etwas bedient – nie, wie man einen Kampf gewinnt. Nach dem Boss der Stufe 10 verabschiedet er sich.
     Gemerkt wird im Spielstand: S.tut.ig = { Lektion: 1, '~Lektion': so oft gezeigt und nicht gemacht, ende: 1 = verabschiedet }
     Kampf:        kampf(), los(B), tat(was), male(B, c, t), zeig()     (js/battle.js, js/tutorial.js)
     Laden:        laden(X) → { schau, feld, nach, zeig, weiter, tat }  (js/screens/shop.js)
     Wahl-Fenster: wahl(w, big), gewaehlt()                            (js/screens/expedition.js)
     Auswertung:   bilanz(B, res)                                      (js/battle.js, showResult) */
(function () {
  const $ = (x, el = document) => el.querySelector(x), plain = s => String(s).replace(/\u00ad/g, '');
  const SIE = new Set(['pippa', 'lyra', 'elowen', 'tilda', 'lumi', 'selene']), nm = h => AG.HEROES[h].name, er = h => SIE.has(h) ? 'sie' : 'er', ihn = h => SIE.has(h) ? 'sie' : 'ihn', Er = h => SIE.has(h) ? 'Sie' : 'Er';
  const von = n => n + (/[sxzß]$/.test(n) ? '’' : 's'), und = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} und ${a[a.length - 1]}`;
  const den = n => /e$/.test(n) ? n + 'n' : n;   // „den Pilzschamanen“
  const ruht = () => document.querySelector('.sheet-wrap, .tipbox');

  /* ---------- Lektionen ---------- */
  /* Was eine Lektion außerdem als gesehen abhakt: die alte Karte dazu (S.unl) oder Einführung im Kampf (S.tut.seen) */
  const KARTE = { packen: 'rucksack', fund: 'fundstuecke', familien: 'familien', ausloeser: 'ausloeser', verschmelzen: 'verschmelzen', tasche: 'seitentasche', leitstueck: 'glanzwahl', rezept: 'rezepte', sternfeld: 'sternfelder', vereinen: 'vereinen', leit2: 'leit2' };
  const MAL = 2;   // so oft bietet er einen Handgriff an, den man liegen lässt

  /* Wohin gehört wer? Je Klasse ein Satz; warum, steht in AG.Sim.posInfo */
  const PLATZ = {
    tank: h => [`${nm(h)} gehört nach vorn`, `Die meisten Gegner greifen den Nächsten an. ${nm(h)} hält viel aus.`],
    ranger: h => [`${nm(h)} gehört nach hinten`, `${Er(h)} trifft auch von weit weg, und ganz hinten noch härter.`],
    mage: h => [`${nm(h)} gehört nach hinten`, `${Er(h)} trifft auch von weit weg, und ganz hinten noch härter.`],
    assassin: h => [`${nm(h)} gehört an den Rand`, `Ganz außen trifft ${er(h)} öfter kritisch.`],
    support: h => [`${nm(h)} gehört neben andere`, `Wer direkt neben ${SIE.has(h) ? 'ihr' : 'ihm'} steht, bekommt mehr Heilung und Schutz.`]
  };
  const FOLGE = ['tank', 'ranger', 'mage', 'assassin', 'support'], ART = { ranger: 'fern', mage: 'fern' };   // Schützen und Magier lernen denselben Platz
  const lektion = h => 'platz_' + (ART[AG.HEROES[h].role] || AG.HEROES[h].role);
  /* Gegnerrollen und Kampfpläne: nur, was sie tun */
  const ROLLE = {
    rammbock: ['Neu: der Rammbock', 'Der Pfeil zeigt seinen Weg. Er trifft alle in dieser Spalte.'],
    fallensteller: ['Neu: der Fallensteller', 'Wer in eine Falle tritt, sitzt fest, und alle stürzen sich auf ihn.'],
    meuchler: ['Neu: der Meuchler', 'Er springt gleich zu Beginn auf den Hintersten in seiner Spalte.'],
    banner: ['Neu: der Bannerträger', 'Gegner direkt neben ihm schlagen 50\u00a0% härter zu.']
  };
  const PLAN = {
    doppelsturm: ['Zwei Rammböcke', 'Beide stürmen gleichzeitig los, jeder in seiner Spalte.'],
    treibjagd: ['Treibjagd', 'Rammbock und Fallen kommen zusammen. Beides siehst du schon auf dem Brett.'],
    zange: ['Zwei Meuchler', 'Sie springen von beiden Seiten in deine hintere Reihe.'],
    kriegsbanner: ['Kriegsbanner', 'Der Bannerträger feuert seine Nachbarn an, dazu stürmt ein Rammbock.'],
    hinterhalt: ['Hinterhalt', 'Meuchler, Rammbock und Fallen auf einmal. Alles siehst du schon auf dem Brett.']
  };
  const GROSS = {
    funkenregen: ['Neu: der Funkenregen', 'Er regnet auf die markierten Felder. Wer dort steht, verliert 35\u00a0% Leben.'],
    aschenmal: ['Neu: das Aschenmal', 'Es trifft den Hintersten seiner Spalte. 4\u00a0Sekunden greifen alle nur ihn an.'],
    kriegsgeheul: ['Neu: das Kriegsgeheul', '5\u00a0Sekunden lang schlagen alle Gegner 40\u00a0% härter zu.'],
    bernsteinflut: ['Der Bernsteinwächter', 'Wer in der markierten Reihe steht, ist 2,5\u00a0Sekunden betäubt.']
  };

  const LEIT2 = { f_mondwolf: 'Mit dem Mondwolf legen bei kritischen Treffern auch Stücke los, die auf Fähigkeiten warten.', f_igelkoenig: 'Mit dem Igelkönig legen auch Stücke für kritische Treffer los, wenn der Held getroffen wird.', f_bienenkoenigin: 'Mit der Bienenkönigin legen bei jeder Heilung auch Stücke los, die auf Gift warten.' };

  const G = AG.Igel = {
    st() { const S = AG.Save.state, T = S.tut || (S.tut = { done: 1, seen: { heroes: 1, loot: 1 } }); return T.ig || (T.ig = {}); },
    hat(id) { return !!this.st()[id]; },
    merk(...ids) {
      const S = AG.Save.state, I = this.st(), seen = S.tut.seen = S.tut.seen || {}; let neu = 0;
      ids.forEach(id => { if (I[id]) return; I[id] = 1; delete I['~' + id]; neu = 1;
        if (KARTE[id]) (S.unl = S.unl || {})[KARTE[id]] = 1;
        if (/^(plan|role|big)_/.test(id)) seen[id] = 1; if (id === 'uhr') seen.big = 1; if (id === 'ring') seen.pos = 1; });
      if (neu) AG.Save.write();
    },
    /* gezeigt, aber nicht gemacht: Beim zweiten Mal gilt es als bekannt */
    liegen(id) { const I = this.st(); if (I[id]) return; I['~' + id] = (I['~' + id] || 0) + 1; if (I['~' + id] >= MAL) this.merk(id); else AG.Save.write(); },
    /* Begleitet er diese Expedition? */
    an(r = AG.Save.state.run) { return !!(r && r.region === 'fluesterwald' && !r.daily && r.pack && !this.st().ende); },
    /* Ist man noch im Flüsterwald unterwegs? Dann bringt er alles Neue selbst bei, und die Karten zeigen nur, was es zu finden gibt */
    wald() { const S = AG.Save.state; return !!(S && S.path && S.path.reached <= AG.PATH_PER && !this.st().ende); },

    /* ---------- Sein Feld ---------- */
    /* pk: Schritt („2/3“ oder „✓“), knopf: Schild zum Weitertippen */
    innen({ h, p, pk, knopf }) {
      return `<i class="hi"></i><i class="ra"></i><div class="kopf">${pk ? `<b class="pk${pk === '✓' ? ' ok' : ''}">${pk}</b>` : ''}</div><div class="wo"><h4>${h}</h4><p>${p}</p></div>${knopf ? `<b class="wt">${knopf}</b>` : ''}`;
    },
    /* Schrift so weit verkleinern, bis alles hineinpasst */
    passt(n, luft = 19) {
      const h = $('h4', n), p = $('p', n), wo = $('.wo', n); if (!h || !n.clientHeight) return;
      h.style.fontSize = p.style.cssText = '';
      for (let f = 17; h.scrollWidth > h.clientWidth && f > 13.4;) h.style.fontSize = `${f -= 0.3}px`;
      for (let f = 14.5; wo.offsetHeight > n.clientHeight - luft && f > 12;) { f -= 0.3; p.style.cssText = `font-size:${f}px;line-height:${(f * 1.24).toFixed(1)}px`; }
    },

    /* ================= Im Kampf, beim Aufstellen ================= */
    /* K = { f: Kampf, L: Schritte, i: beim wievielten er ist, tat: { was der Spieler getan hat }, ok: bis wann der Haken steht } */
    K: null,
    B() { const B = AG.Battle; return B && B.active() && B.phase === 'prep' && B.heroes && this.an(B.run) ? B : null; },
    /* Alles, was er in diesem Kampf sagen will. Neues über die Gegner kommt immer, sonst höchstens eine Lektion je Kampf. */
    plan(B) {
      const f = B.fight, r = B.run, T = AG.Save.state.tut, L = [], hat = id => this.hat(id), neu = !T.done, foe = fn => c => { const u = c.B.foes.find(fn); return u && c.fig(u); };
      if (!hat('gruss')) L.push({ id: 'gruss', h: 'Ich komme mit!', p: 'Durch den Flüsterwald helfe ich dir. Danach bist du allein unterwegs.' });
      const boss = f.boss && !f.guard && r.stage === AG.PATH_PER;
      (f.big || []).filter((id, i, a) => AG.BIG[id] && a.indexOf(id) === i && !hat('big_' + id)).forEach(id => { const t = GROSS[id] || [`Neu: ${AG.BIG[id].name}`, AG.BIG[id].short], wer = foe(u => u.big === id);
        L.push({ id: 'big_' + id, h: t[0], p: t[1], ring: boss ? null : wer });
        if (!hat('uhr') && !AG.BIG[id].arm && !L.some(s => s.id === 'uhr')) L.push({ id: 'uhr', h: 'Der Ring ist seine Uhr', p: `Bei 0 schlägt er zu. Jede Fähigkeit wirft sie um ${AG.BIG_K.back}\u00a0Sekunden zurück.`, ring: wer }); });
      if (boss) { if (!hat('boss')) L.push({ id: 'boss', h: 'Jetzt bist du dran', p: 'Alles, was ich weiß, hast du gelernt. Hier verrate ich nichts mehr.' }); return L; }
      const roles = [...new Set(B.foes.map(u => u.role).filter(Boolean))], fremd = roles.filter(x => !hat('role_' + x));
      fremd.forEach(x => { const t = ROLLE[x] || [`Neu: ${AG.FOE_ROLES[x].name}`, AG.FOE_ROLES[x].short];
        L.push({ id: 'role_' + x, h: t[0], p: t[1], ring: foe(u => u.role === x) });
        if (x === 'rammbock' && !hat('zieh')) { const leer = !B.boardHeroes().length; L.push({ id: 'zieh', h: leer ? 'Stell jemanden auf' : 'Stell jemanden um', p: `Zieh einen Helden ${leer ? 'aufs Brett' : 'woandershin'}. Du siehst sofort, wen es dann trifft.`, fertig: c => c.tat.zog }); } });
      if (f.plan && !hat('plan_' + f.plan)) { if (!fremd.length && PLAN[f.plan]) L.push({ id: 'plan_' + f.plan, h: PLAN[f.plan][0], p: PLAN[f.plan][1] }); else L.push({ id: 'plan_' + f.plan, still: 1 }); }
      // Alte Spielstände lernen hier manchmal alles auf einmal kennen: höchstens drei Sätze, der Rest kommt im nächsten Kampf
      if (f.plan || (f.big || []).length) return L.filter(s => !s.still).length > 3 ? L.slice(0, 3) : L;
      // Kein besonderer Gegner: Wo steht wer am besten? Im allerersten Kampf stellt er alle mit auf, danach nur, wessen Platz man noch nicht kennt.
      const frei = B.teamSize() - B.boardHeroes().length, wer = [...B.benchList().slice().sort((a, b) => FOLGE.indexOf(AG.HEROES[a.kind].role) - FOLGE.indexOf(AG.HEROES[b.kind].role)).slice(0, Math.max(0, frei)),
        ...B.boardHeroes().filter(u => !(B.posOf(u) || {}).on)].filter(u => PLATZ[AG.HEROES[u.kind].role]);
      const schon = new Set(), art = new Set();
      wer.forEach(u => { const id = lektion(u.kind), kennt = hat(id) || schon.has(id); if (neu ? kennt && !u.bench : kennt || schon.size) return;
        const t = PLATZ[AG.HEROES[u.kind].role](u.kind); schon.add(id);
        L.push({ id: kennt ? 'x' : id, h: kennt ? art.has(u.kind) ? `Noch ${SIE.has(u.kind) ? 'eine' : 'ein'} ${nm(u.kind)}` : `Und jetzt ${nm(u.kind)}` : t[0], p: kennt ? `Den Platz kennst du schon. Zieh ${ihn(u.kind)} auf ein leuchtendes Feld.` : t[1], au: u.au,
          fertig: c => { const h = c.B.heroes.find(x => x.au === u.au); return !h || (h.bench ? c.B.boardHeroes().length >= c.B.teamSize() : (c.B.posOf(h) || {}).on); } }); art.add(u.kind); });
      if (neu && wer.some(u => u.bench)) { if (!hat('los')) L.push({ id: 'los', h: 'Dann los!', p: 'Deine Helden kämpfen von allein. Tipp auf „Kampf!“.', ring: c => c.B.q('go'), knopf: 0 }); return L; }
      if (L.some(s => s.fertig)) return L;
      const eins = [
        ['ring', () => { const u = B.boardHeroes().find(h => (B.posOf(h) || {}).on); return u && { h: 'Der goldene Ring', p: `${nm(u.kind)} steht auf ${SIE.has(u.kind) ? 'ihrem' : 'seinem'} besten Platz. Tipp ${ihn(u.kind)} an.`, ring: c => { const h = c.B.heroes.find(x => x.au === u.au); return h && !h.bench && c.fig(h); }, fertig: c => c.tat.held }; }],
        ['gegner', () => r.stage > 1 && { h: 'Schau dir die Gegner an', p: 'Tipp einen an. Dann siehst du, was er kann.', ring: c => { const u = c.B.foes.find(u => u.role || u.big || u.leader || (u.aff || []).length) || c.B.foes[0]; return u && c.fig(u); }, fertig: c => c.tat.gegner }],
        ['blau', () => r.stage > 1 && { h: 'Der blaue Balken', p: 'Er füllt sich im Kampf. Ist er voll, nutzt der Held seine Fähigkeit.', ring: c => { const u = c.B.boardHeroes().find(h => h.maxMana); return u && c.fig(u); } }]
      ];
      if (!L.length) for (const [id, fn] of eins) { const s = !hat(id) && fn(); if (s) { L.push(Object.assign({ id }, s)); break; } }
      return L;
    },
    /* Was die Schritte über den Kampf wissen dürfen */
    c() { const B = AG.Battle, cv = B.cv.getBoundingClientRect();
      return { B, tat: this.K.tat, fig: u => { const b = u._box; return b && { left: cv.left + b.x0, top: cv.top + b.y0, width: b.x1 - b.x0, height: b.y1 - b.y0 }; } }; },
    schritt() { const K = this.K; return (K && K.L && K.L[K.i]) || null; },
    tick() {
      const B = this.B(); if (!B) { this.K = AG.Battle && AG.Battle.active() ? this.K : null; return this.weg(); }
      if (document.hidden) return;
      if (!this.K || this.K.f !== B.fight) { if (this.box) this.weg(); this.K = { f: B.fight, L: null, i: 0, tat: {} }; }
      const K = this.K; if (ruht() || (!this.box && performance.now() < (B._banT || 0) + 150)) return;
      if (!K.L) { K.L = this.plan(B); K.n = K.L.filter(s => !s.still).length; }
      if (K.ok) { if (performance.now() < K.ok) return; K.ok = 0; K.i++; K.neu = 1; }
      let s; while ((s = K.L[K.i])) {
        if (s.still) { this.merk(s.id); K.i++; continue; }
        if (!s.fertig || !s.fertig(this.c())) break;
        if (s.id !== 'x') this.merk(s.id);
        if (K.da === K.i) { K.ok = performance.now() + 650; this.zeichne(B, s, 1); return; }   // eben selbst gemacht: kurz ein grüner Haken
        K.i++; }
      if (!s) return this.weg();
      if (K.da !== K.i || K.neu || !this.box) { K.da = K.i; K.neu = 0; K.seit = performance.now(); this.zeichne(B, s); }
      this.lege(B);
    },
    zeichne(B, s, ok) {
      const K = this.K, n = K.L.slice(0, K.i + 1).filter(x => !x.still).length, letzter = !K.L.slice(K.i + 1).some(x => !x.still);
      if (!this.box || !this.box.isConnected) { this.box = document.createElement('div'); this.box.className = 'ig-weg'; this.box.setAttribute('role', 'button'); this.box.onclick = () => this.weiter(); B.el.appendChild(this.box); B.el.classList.add('ig-an'); }
      const lies = !s.fertig && s.knopf !== 0;
      this.box.classList.toggle('lies', lies); this.box.innerHTML = this.innen({ h: s.h, p: s.p, pk: ok ? '✓' : K.n > 1 ? `${n}/${K.n}` : '', knopf: lies ? letzter ? 'Alles klar' : 'Weiter ›' : '' });
      if (!ok) { this.box.classList.remove('neu'); void this.box.offsetWidth; this.box.classList.add('neu'); }
      this.lege(B, 1);
    },
    /* Er sitzt über „Kampf!“, wo sonst die Leiste mit den Fundstücken liegt */
    lege(B, neu) {
      const R = B.el.getBoundingClientRect(), go = B.q('go').getBoundingClientRect(), fuss = B.cv.getBoundingClientRect().top + B.benchSlot(0).y, u = go.top - 8, H = Math.round(Math.max(58, Math.min(80, u - fuss - 16))), o = Math.round(u - H - R.top);
      if (!neu && this._o === o && this._H === H) return;
      this._o = o; this._H = H; this.box.style.top = o + 'px'; this.box.style.height = H + 'px'; this.box.classList.toggle('klein', H < 72); this.passt(this.box, H < 72 ? 11 : 19);
    },
    weg() { if (!this.box) return; const B = this.box.parentNode; this.box.remove(); this.box = null; if (B) B.classList.remove('ig-an'); },
    /* Sein Feld angetippt: Ein Satz zum Lesen ist damit gelesen */
    weiter() { const K = this.K, s = this.schritt(); if (!s || K.ok || s.fertig || s.knopf === 0 || performance.now() - K.seit < 250) return; this.merk(s.id); K.i++; K.neu = 1; this.tick(); },
    /* Der Spieler hat etwas getan: 'zog' (Held umgestellt), 'held' / 'gegner' (angetippt) */
    tat(was) { if (this.K) this.K.tat[was] = 1; if (this.L) this.L.tat(was); },
    /* „Kampf!“: Was er gerade sagte, gilt als gelesen. Ein Handgriff, den man ausließ, kommt noch einmal */
    los() {
      const K = this.K, s = this.box && this.schritt();
      if (s && !K.ok) { if (s.id === 'x') { /* nichts zu merken */ } else if (s.fertig) this.liegen(s.id); else this.merk(s.id); }
      if (K && K.L) K.i = K.L.length;
      this.weg();
    },
    /* Spricht er gerade (oder gleich)? Dann warten die Blasen am Brett */
    redet() { const B = this.B(); return !!B && (!this.K || this.K.f !== B.fight || !this.K.L || this.K.i < this.K.L.length); },
    /* Felder, die leuchten sollen: die starken Plätze des Helden, um den es geht */
    felder(B) {
      const s = this.box && !this.K.ok && this.schritt(), u = s && s.au != null && B.heroes.find(h => h.au === s.au); if (!u) return [];
      const L = [], besetzt = B.boardHeroes(); for (let r = 4; r < 7; r++) for (let c = 0; c < 5; c++) if (!besetzt.some(h => h !== u && h.r === r && h.c === c) && (B.posOf(u, r, c) || {}).on) L.push([r, c]);
      return L;
    },
    male(B, c, t) {
      if (!this.box || B.drag) return;
      const L = this.felder(B); if (!L.length) return; const a = 0.72 + 0.28 * Math.sin(t * 4.2);
      c.save(); c.lineJoin = 'round';
      L.forEach(([r, col]) => { B.tileQuad(c, r, col); c.strokeStyle = `rgba(255,190,60,${0.32 * a})`; c.lineWidth = 11; c.stroke(); c.strokeStyle = `rgba(255,196,70,${0.55 * a})`; c.lineWidth = 6; c.stroke();
        c.fillStyle = `rgba(255,214,102,${0.4 * a})`; c.fill(); c.strokeStyle = '#fff0b8'; c.lineWidth = 2.2; c.stroke(); });
      c.restore();
    },
    /* Rahmen und wandernder Punkt (gezeichnet von AG.Tut): → { el | rect, drag, wo } · {} = nichts zeigen, auch nicht den alten Hinweis · null = nicht zuständig */
    zeig() {
      if (this.L && !$('.sheet.recruit')) this.L = null;
      if (this.L) return this.L.zeig();
      const B = this.B();
      if (B) {
        if (!this.redet()) return null;
        const s = this.box && !this.K.ok && !B.drag && this.schritt(); if (!s) return {};
        if (s.au != null) {
          const u = B.heroes.find(h => h.au === s.au), L = this.felder(B); if (!u || !L.length) return {};
          const cv = B.cv.getBoundingClientRect(), a = u.bench ? B.benchSlot(Math.max(0, B.benchList().indexOf(u))) : B.tile(u.r, u.c), gut = L.slice().sort((x, y) => Math.abs(x[1] - 2) - Math.abs(y[1] - 2) || y[0] - x[0])[0], z = B.tile(...gut);
          return { drag: [cv.left + a.x, cv.top + a.y - 14, cv.left + z.x, cv.top + z.y - 10], wo: B.el };
        }
        const q = s.ring && s.ring(this.c()); return !q ? {} : q.getBoundingClientRect ? { el: q } : { rect: q, wo: B.el, pad: 2, rund: 18 };
      }
      return null;
    },

    /* ================= Im Laden ================= */
    /* X = Werkzeug des Ladens: { E, r, ui, q, own, pack, learning, firstBuy, coach, rectOf, rotOf, name, redraw }. Höchstens eine Lektion je Besuch.
       Eine Lektion: tab · geht() → alles, was sie braucht, oder null · text(d) → [Überschrift, Satz] · zellen(d) → Felder, die leuchten ·
         ring(d), zug(d) → Rahmen und Punkt · fertig(d) · lob(d) → Satz nach dem Handgriff · lies = nur zum Lesen */
    laden(X) {
      const { E, r, ui, q, own } = X, I = this, hat = id => I.hat(id), F = AG.FINDS, P = k => E.piece(k, r), name = k => plain(X.name(k)), feld = () => E.fieldArmy(r, true);
      if (!this.an(r)) { this.L = null; return null; }
      const T = AG.Save.state.tut, tat = {}, kaufbar = () => r.gshop.map((k, i) => ({ k, i })).filter(z => z.k > 0 && !E.packBlock(z.i, r)).map(z => z.k), alle = () => [...E.packOwn(r), ...kaufbar()];
      const karte = k => own(k) ? q(`.sp-it[data-k="${k}"]`) : q(`.sp-card[data-o="${r.gshop.indexOf(k)}"]`), mitte = n => { const b = X.rectOf(n); return [b.left + b.width / 2, b.top + b.height / 2]; };
      /* Plätze für Stück k (so gedreht, wie es liegt), an denen pred(Lage danach) gilt */
      const plaetze = (k, pred) => { const [W, H] = E.packSize(r), rot = X.rotOf(k), rest = r.pack.it.filter(o => o.k !== k), out = [];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (E.packFits(k, x, y, rot, [k], r)) { const list = [...rest, { k, x, y, r: rot }]; if (pred(list, E.packTouch(k, r, list))) out.push({ x, y, cells: E.cellsAt(k, x, y, rot, r) }); }
        return out; };
      const wach = k => list => !E.waldNeed(k, r, feld(), list);
      /* Kleines Stück: alle passenden Felder leuchten. Großes: der beste Platz, sonst leuchtete fast alles */
      const leucht = z => { const L = z.orte, eins = L[0].cells.length === 1; return new Set((eins ? L : [L[0]]).flatMap(o => o.cells.map(c => c.join()))); };
      const zugZu = (k, orte) => { const n = karte(k), b = q('.sp-bag'); if (!n || !b) return null; const A = mitte(n.querySelector('.art') || n), Z = orte[0].cells.map(c => q(`.sp-cell[data-c="${c.join()}"]`)).filter(Boolean).map(mitte); if (!Z.length) return null;
        return [...A, Z.reduce((a, z) => a + z[0], 0) / Z.length, Z.reduce((a, z) => a + z[1], 0) / Z.length]; };
      const helden = k => { const h = [...new Set(E.findFor(k, r, feld()).map(a => a.id))].map(nm); return h.length > 2 ? `${h.length} Helden` : und(h); };
      /* Ein Stück an einen leuchtenden Platz legen */
      const legen = o => Object.assign({ tab: 'p', zellen: leucht, ring: d => karte(d.k), zug: d => zugZu(d.k, d.orte) }, o);
      /* Eins auf das andere ziehen */
      const drauf = (art, o) => Object.assign({ tab: 'p', geht: () => { for (const k of alle()) { if (!E.isFind(k, r)) continue; const z = E.packGoals(k, 1, r).find(z => z.kind === art && !z.eng); if (z) return { k, o: z.o, z }; } return null; },
        ring: d => karte(d.k), zug: d => { const a = karte(d.k), b = karte(d.o); return a && b ? [...mitte(a.querySelector('.art') || a), ...mitte(b)] : null; }, fertig: () => tat[art] }, o);
      const L = {
        // allererster Laden: Helden holen
        gruss: { tab: 'h', geht: () => !T.done && {}, text: () => !r.army.length ? ['Willkommen im Wald!', 'Ich begleite dich. Hol dir einen Helden, der erste ist gratis.']
          : r.army.length < E.teamSize() && r.shop.some((id, i) => id && E.canBuy(i)) ? ['Noch jemand?', 'Mehr Helden, mehr Chancen. Deine Sternfunken reichen noch.'] : ['Auf zum Kampf!', 'Tipp auf „Aufstellen“. Dort zeige ich dir, wer wohin gehört.'],
          fertig: () => 0, halb: 1 },
        // alter Spielstand: Er stellt sich erst vor, dann geht es weiter
        hallo: { tab: '', lies: 1, geht: () => T.done && !hat('gruss') && {}, text: () => ['Ich komme mit!', 'Durch den Flüsterwald helfe ich dir. Danach bist du allein unterwegs.'], ring: () => null },
        packen: { tab: '', geht: () => X.pack() && X.learning() && (ui.tab === 'p' ? X.firstBuy() >= 0 : E.packNews(r)) && { i: X.firstBuy() },
          text: d => ui.tab === 'h' ? (schon = 1) && ['Dein Rucksack ist da', 'Nur was darin liegt, wirkt im Kampf. Tipp oben auf „Rucksack“.'] : ['Pack etwas ein', `Zieh ${stueck(r.gshop[d.i])} in den Rucksack. ${schon ? 'Umräumen kostet nichts.' : 'Nur was darin liegt, wirkt im Kampf.'}`],
          zeig: X.coach, fertig: () => !X.learning(), lob: () => { const it = r.pack.it[r.pack.it.length - 1], g = it && P(it.k); return g && g.h ? `Genau! Das macht ${nm(g.h)} stärker.` : 'Genau! So wirkt es im Kampf.'; } },
        fund: legen({ geht: () => { if (!E.findsOn() || X.learning()) return null; let best = null;
            if (r.pack.it.some(it => E.isFind(it.k, r) && !E.need(it.k, r))) return { da: 1 };
            for (const k of alle()) { const D = !P(k).h && F[P(k).id]; if (!D || !D.wald || D.glanz || !(D.w || []).length) continue; const o = plaetze(k, wach(k)); if (o.length && (!best || o[0].cells.length < best.orte[0].cells.length)) best = { k, orte: o }; }
            return best; },
          text: d => { const list = [...r.pack.it.filter(o => o.k !== d.k), { k: d.k, x: d.orte[0].x, y: d.orte[0].y, r: X.rotOf(d.k) }], o = E.packTouch(d.k, r, list).find(o => P(o).h); return ['Dein erstes Fundstück', `Es wirkt nur, wenn es Ausrüstung berührt. Zieh es neben ${stueck(o)}.`]; },
          fertig: d => d.da || r.pack.it.some(it => E.isFind(it.k, r) && !E.need(it.k, r)), lob: () => { const it = r.pack.it.slice().reverse().find(it => E.isFind(it.k, r) && !E.need(it.k, r)), h = it && helden(it.k); return h ? `Genau! Jetzt wirkt es für ${h}.` : 'Genau! Jetzt wirkt es.'; } }),
        verschmelzen: drauf('join', { text: d => ['Zwei gleiche', `Zieh eins auf das andere. Daraus wird eins mit ${['', '', 'zwei', 'drei'][d.z.to.s]} Sternen.`], lob: () => 'Genau! Mehr Sterne, mehr Wirkung.' }),
        familien: legen({ geht: () => { if (!hat('fund') || !AG.unl('familien')) return null; if (E.kinPairs(r).length) return { lies: 1 };
            for (const k of alle()) { const D = !P(k).h && F[P(k).id]; if (!D || !D.fam || D.glanz) continue; const kin = r.pack.it.filter(o => o.k !== k && F[P(o.k).id] && !F[P(o.k).id].glanz && (F[P(o.k).id].fam || []).some(f => D.fam.includes(f))).map(o => o.k); if (!kin.length) continue;
              const nah = plaetze(k, (list, t) => t.some(o => kin.includes(o))), gut = nah.length && D.w && D.w.length ? plaetze(k, (list, t) => t.some(o => kin.includes(o)) && wach(k)(list)) : []; if (gut.length || nah.length) return { k, orte: gut.length ? gut : nah }; }
            return null; },
          text: d => ['Gleiches Zeichen', d.lies ? 'Zwei deiner Fundstücke sind verwandt. Weil sie sich berühren, wirkt jedes 15\u00a0% stärker.' : 'Diese Fundstücke sind verwandt. Berühren sie sich, wirkt jedes 15\u00a0% stärker.'], fertig: () => E.kinPairs(r).length > 0, lob: () => 'Genau! Beide wirken jetzt 15\u00a0% stärker.' }),
        ausloeser: legen({ geht: () => { if (!hat('fund') || !AG.unl('ausloeser')) return null; const ist = k => { const D = !P(k).h && F[P(k).id]; return !!(D && D.wald && D.z && !D.glanz && !D.zs); };
            const da = r.pack.it.find(it => ist(it.k) && !E.need(it.k, r)); if (da) return { k: da.k, lies: 1 }; for (const k of alle()) { if (!ist(k)) continue; const o = plaetze(k, wach(k)); if (o.length) return { k, orte: o }; } return null; },
          text: d => ['Ein Auslöser', d.lies ? 'Einer liegt schon in deinem Rucksack. Er löst alle Fundstücke mit aus, die er berührt.' : 'Berührt er andere Fundstücke, löst er sie mit aus. Zieh ihn auf ein leuchtendes Feld.'], fertig: () => r.pack.it.some(it => { const D = F[P(it.k).id]; return D && D.z && !D.glanz && !E.need(it.k, r); }), lob: () => 'Genau! Jetzt löst eins das andere aus.' }),
        rezept: drauf('mix', { text: () => ['Das passt zusammen', 'Zieh eins auf das andere, daraus wird etwas Neues. Mehr solche Paare findest du selbst.'], lob: () => '' }),
        vereinen: drauf('fuse', { text: d => ['Vereinen', `Zieh das Fundstück auf ${stueck(d.o)}. Es steckt dann darin und wirkt weiter.`], lob: () => 'Genau! Beides steckt jetzt in einem.' }),
        sternfeld: { tab: 'p', geht: () => { if (!E.starsOn()) return null; const it = r.pack.it.find(it => { const g = P(it.k); return g.h && AG.STAR.count(g.id) > 0 && !E.packRests(it.k, r, feld()); }); return it ? { k: it.k } : null; },
          text: d => ['Ein Sternfeld', `Tipp ${stueck(d.k)} an. Der Stern zeigt, was daneben gehört.`], ring: d => karte(d.k), fertig: d => !!ui.sel && ui.sel.p === d.k, lob: () => '' },
        tafel: { tab: 'p', geht: () => hat('fund') && !X.learning() && {}, text: () => ['Welches Stück wozu?', 'Tipp oben darauf. Die Tafel zeigt, wann ein Stück loslegt und was dann passiert.'], ring: () => q('.tf-link'), fertig: () => tat.tafel, lob: () => '' },
        tasche: { tab: 'p', lies: 1, geht: () => E.sideOn() && hat('fund') && {}, text: () => ['Die Seitentasche', 'Hier hebst du zwei Stücke auf. Im Kampf wirken sie dort nicht.'], ring: () => q('.sp-side') },
        drei: { tab: 'h', lies: 1, geht: () => { if (!T.done) return null; const i = r.shop.findIndex(id => id && E.copies(id, 1) >= 1); return i >= 0 ? { i } : null; }, text: d => ['Drei gleiche Helden', `Hast du ${nm(r.shop[d.i])} dreimal, ${SIE.has(r.shop[d.i]) ? 'wird daraus eine' : 'wird daraus einer'} mit zwei Sternen.`], ring: d => q(`.rc-card[data-i="${d.i}"]`) },
        zinsen: { tab: 'h', lies: 1, geht: () => T.done && hat('drei') && r.coins >= E.INT_STEP && {}, text: () => ['Sparen lohnt sich', `Je ${E.INT_STEP} Sternfunken, die du übrig lässt, bringen nach dem Kampf einen dazu, höchstens ${['', 'einen', 'zwei', 'drei'][E.INT_MAX] || E.INT_MAX}.`], ring: () => q('.sp-coins') }
      };
      const REIHE = ['gruss', 'hallo', 'packen', 'fund', 'verschmelzen', 'familien', 'ausloeser', 'vereinen', 'rezept', 'sternfeld', 'tafel', 'tasche', 'drei', 'zinsen'];
      /* Ausrüstung mit ihrem Träger: „Brams Holzschild“, Fundstücke beim Namen */
      const stueck = k => { const g = P(k); return g.h ? `${von(nm(g.h))} ${name(k)}` : name(k); };
      let id = null, d = null, aus = 0, lob = null, bis = 0, schon = 0;
      const lies = () => !!(L[id].lies || (d && d.lies));
      const M = this.L = {
        /* vor jedem Zeichnen: Was ist dran? */
        schau() {
          if (ui.drag) return;
          if (id) { const Z = L[id]; let n = null; if (Z.fertig && !Z.halb && !lies() && Z.fertig(d || {})) { fertig(); } else { n = Z.geht(); if (n && n.da) fertig(); else if (n) d = n; else { id = d = null; } } }
          if (!id && !aus) for (const x of REIHE) { if (hat(x) || (x === 'hallo' && hat('gruss')) || (L[x].tab && L[x].tab !== ui.tab)) continue; const n = L[x].geht(); if (!n) continue; if (n.da) { I.merk(x); continue; } id = x; d = n; break; }
        },
        /* Sein Platz im Infofeld, solange nichts gewählt ist */
        feld() { if (!id || (L[id].tab && L[id].tab !== ui.tab)) return ''; const [h, p] = L[id].text(d);
          return `<div class="sp-info if nacht ruhe ig-f${lies() ? ' lies' : ''}"${lies() ? ' data-a="igel" role="button"' : ''}>${I.innen({ h, p, knopf: lies() ? 'Alles klar' : '' })}</div>`; },
        zellen() { return id && !lies() && L[id].zellen && ui.tab === 'p' ? L[id].zellen(d) : new Set(); },
        zeig() {
          if (!id || ui.drag || (L[id].tab && L[id].tab !== ui.tab)) return id || aus ? {} : null;
          const Z = L[id]; if (id === 'gruss') return null;
          if (Z.zeig) return Z.zeig() || {}; if (d && d.lies) return { el: d.k && karte(d.k) }; const el = Z.ring && Z.ring(d), z = Z.zug && Z.zug(d); return { el, drag: z, wo: q('.sp-page') };
        },
        weiter() { if (!id || !lies()) return; aus = id === 'hallo' ? 0 : 1; I.merk(id === 'hallo' ? 'gruss' : id); id = d = null; X.redraw(); },
        tat(was) { tat[was] = 1; },
        /* nach dem Zeichnen: das Lob über dem Infofeld */
        nach() { const alt = q('.ig-lob'), ich = q('.ig-f'); if (ich) I.passt(ich, 26); const n = q('.sp-info'), t = q('.sp-table'); if (alt) alt.remove(); if (!lob || performance.now() > bis || ui.tab !== 'p' || !n || !t) return;
          const o = document.createElement('div'); o.className = 'ig-lob' + (lob.alt ? ' da' : ''); o.innerHTML = `<i></i>${lob.t}`; lob.alt = 1; n.parentNode.appendChild(o);
          const P = o.offsetParent, H = P.getBoundingClientRect(), b = n.getBoundingClientRect(), g = q('.sp-bag').getBoundingClientRect(), f = P.offsetWidth / H.width;   // mittig zwischen Rucksack und Infofeld
          o.style.left = `${Math.round((P.clientWidth - o.offsetWidth) / 2)}px`; o.style.top = `${Math.round(((g.bottom + b.top) / 2 - H.top) * f - P.clientTop - 19)}px`; setTimeout(() => { if (o.isConnected) o.classList.add('fort'); }, Math.max(0, bis - performance.now() - 300)); setTimeout(() => o.remove(), Math.max(0, bis - performance.now())); },
        /* Laden zu: Ein Handgriff, den man ausließ, kommt noch einmal */
        zu() { if (id === 'gruss') { if (r.army.length) I.merk('gruss'); } else if (id && id !== 'packen') { if (lies()) I.merk(id === 'hallo' ? 'gruss' : id); else I.liegen(id); } I.L = null; },
        get id() { return id; }
      };
      const fertig = () => { const t = L[id].lob ? L[id].lob(d || {}) : ''; I.merk(id); if (t) { lob = { t }; bis = performance.now() + 2600; } id = d = null; aus = 1; };
      return M;
    },

    /* ================= Wahl nach dem Sieg und vor der Expedition ================= */
    wahl(w, big) {
      const r = AG.Save.state.run; if (!big || !this.an(r)) return null;
      // alter Spielstand: Er stellt sich gleich hier vor
      if (!this.hat('leitstueck')) { this._w = ['gruss', 'leitstueck']; return !this.hat('gruss') ? { h: 'Ich komme mit!', p: 'Durch den Flüsterwald helfe ich dir. Such dir zuerst ein Leitstück aus. Es bleibt die ganze Expedition bei dir.' } : { h: 'Dein Leitstück', p: 'Es bleibt die ganze Expedition bei dir. Tipp auf eine Karte, dann siehst du mehr.' }; }
      const eq = !this.hat('leit2') && w.opt.find(id => LEIT2[id]);
      if (eq) { this._w = ['leit2']; return { h: 'Zwei Anlässe auf einmal', p: LEIT2[eq] }; }
      return null;
    },
    gewaehlt() { if (this._w) this.merk(...this._w); this._w = null; },

    /* ================= Nach dem Kampf ================= */
    /* Ein Satz zur Auswertung: → { h, p, k: Stück, um das es geht } oder null. Nur Tatsachen. */
    bilanz(B, res) {
      const r = B.run; if (!this.an(r)) return null;
      if (res === 'win') {
        if (B.fight.boss && !B.fight.guard && r.stage === AG.PATH_PER) { this.merk('ende'); return { h: 'Mach’s gut!', p: 'Ab jetzt gehst du allein. Ich bleibe hier in meinem Wald.' }; }
        return this.still(B);
      }
      if (!r.hearts) { if (!this.hat('herz0')) { this.merk('herz0', 'herz'); return { h: 'Keine Herzen mehr', p: 'Deine Gruppe kehrt heim. Was du erbeutet hast, behältst du.' }; } }
      else if (!this.hat('herz')) { this.merk('herz'); return { h: 'Das kostet ein Herz', p: `Du hast noch ${r.hearts}. Ist keins mehr da, endet die Expedition.` }; }
      return this.fiel(B);
    },
    /* Warum blieb ein Stück still? Jedes Stück einmal je Expedition */
    still(B) {
      const E = AG.Expedition, r = B.run, F = AG.FINDS, da = r.igs = r.igs || {}, C = ((B.sim && B.sim.ch) || {}).c || {}, L = B._pl || [];
      for (const it of r.pack.it) {
        const g = E.piece(it.k, r); if (da[it.k] || g.h) continue;
        const D = F[g.id], m = L.find(m => m.k === it.k), w = D.wald && E.wald(r).get(it.k); if (!m || !D.wald) continue;
        const merk = p => { da[it.k] = 1; AG.Save.write(); return { h: plain(D.name), p: `Blieb still: ${p}`, k: it.k }; };
        if (m.idle) { const n = E.need(it.k, r); if (!n) continue;
          return merk(n.art === 'erst' ? `${plain(AG.Info.name(E.piece(n.ks[0], r).id))} daneben schlief selbst.` : n.art === 'held' ? n.h ? `${nm(n.h)} war nicht auf dem Feld.` : 'Kein Held war auf dem Feld.' : n.t.startsWith('direkt daneben Ausrüstung') ? 'Es lag keine Ausrüstung daneben.' : `Es fehlte ${n.t}.`); }
        const c = C[it.k], id = (w && w.as) || g.id, W = F[id].w || []; if (!c || c.n > 0 || !W.length || W.some(e => ['uhr', 'start'].includes(e)) || !w || !w.hs.length) continue;
        const hs = [...new Set(w.hs.map(a => a.id))], viele = hs.length > 1, wer = hs.length > 2 ? 'Deine Helden' : und(hs.map(nm)), v = (a, b) => `${wer} ${viele ? b : a}`;
        const S = { krit: `${v('traf', 'trafen')} nie kritisch.`, getroffen: `${v('wurde', 'wurden')} nie getroffen.`, treffer: `${v('traf', 'trafen')} niemanden.`, faehig: `${v('nutzte', 'nutzten')} keine Fähigkeit.`,
          heil: `${v('wurde', 'wurden')} nie geheilt.`, schild: `${v('bekam', 'bekamen')} keinen Schild.`, gift: `${v('hat', 'haben')} niemanden vergiftet.`, nachbar: 'Kein Nachbar hat ausgelöst.' }[W[0]];
        if (S) return merk(S);
      }
      return null;
    },
    /* Wer fiel zuerst, wann und wodurch? */
    fiel(B) {
      const L = B.heroes.filter(h => !h.bench && !h.alive && h.tK != null).sort((a, b) => a.tK - b.tK), u = L[0]; if (!u || !u.buch) return null;
      const id = u.kind, t = Math.round(u.tK), q = {}; let alles = 0;
      Object.entries(u.buch.t).forEach(([k, e]) => { const w = /^[#!]/.test(k) ? k : k.split('|')[0].replace('*', ''); q[w] = (q[w] || 0) + e[0]; alles += e[0]; });
      const top = Object.keys(q).filter(k => q[k] >= alles * 0.25 && /^[#!]/.test(k)).sort((a, b) => q[b] - q[a])[0], kind = Object.keys(q).filter(k => AG.ENEMIES[k]).sort((a, b) => q[b] - q[a])[0];
      const wann = t < 2 ? 'Gleich zu Beginn' : `Nach ${t}\u00a0Sekunden`, gr = top && top[0] === '!' && AG.BIG[top.slice(1)];
      const wie = top === '#meuchler' ? 'Ein Meuchler sprang' : top === '#rammbock' ? 'Der Rammbock traf' : top === '#fallensteller' ? 'falle' : gr ? `${/^Bernsteinflut/.test(gr.name) ? 'Die' : /mal$|geheul$/.test(gr.name) ? 'Das' : 'Der'} ${gr.name} traf` : '';
      const p = wie === 'falle' ? `${wann}. ${Er(id)} trat vorher in eine Falle.` : wie ? `${wann}. ${wie} ${ihn(id)}${wie.endsWith('sprang') ? ' an' : ''}.` : kind ? `${wann}, vor allem durch ${AG.ENEMIES[kind].boss ? 'den Boss' : `den ${den(plain(AG.ENEMIES[kind].name))}`}.` : `${wann} war ${er(id)} besiegt.`;
      return { h: `${nm(id)} fiel als ${SIE.has(id) ? 'Erste' : 'Erster'}`, p };
    }
  };
  setInterval(() => { try { if (AG.UI && AG.UI.inGame && AG.Save.state) G.tick(); } catch (e) { G.weg(); if (window.console) console.warn('Igel', e); } }, 120);
})();
