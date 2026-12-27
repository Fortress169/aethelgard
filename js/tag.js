/* Infofeld eines wachen Stücks im Laden: Was sagt es? (gezeichnet von tagBox in js/screens/shop.js, Aussehen: css/tag.css)
   Oben steht der Anlass („Wenn Pippa kritisch trifft:“), darunter, was dann geschieht, mit der echten Zahl. Wirkt ein Stück auf andere, stehen deren Bilder da:
   Das Bild sagt, wer, die Zahl sagt, was. Alle Zahlen kommen aus AG.szene (js/szene.js) und stimmen damit überall überein.

     AG.Tag.fund(k, o)  k = Nummer eines Fundstücks
        o.live = es liegt im Rucksack und wirkt · o.da = Stücke im Rucksack, die dazu passen (gezeigt, solange es noch nicht dort liegt) · o.von = Sterne, die es hat, wenn der Stand o.st schon einen mehr zeigt
        o.st = dieser Stand statt des eigenen, o.hs = diese Helden (Vorschau, Fassung)
       → { u: Anlass, p: Pause in Sekunden, hs: [Helden], solo: { bild, a: kleine Zeile, n: Zahl, w: Wort, o: Zahl vorher } oder viele: [{ bild, n, w, o, go: Stück }], fuss: letzte Zeile, dick: sie ist wichtig } */
(function () {
  const NB = '\u00a0', T = AG.Tag = {};
  const und = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} und ${L[L.length - 1]}`, oder = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} oder ${L[L.length - 1]}`;
  const gross = s => s.replace(/^((?:<[^>]*>)*)(.)/, (_, a, b) => a + b.toUpperCase());
  const src = id => AG.iconSrc(AG.pdef(id).icon), name = id => AG.HEROES[id].name;
  /* Bild zu einem Wert: das Zeichen des Werts, ein Fundstück – oder „die Felder daneben“ */
  const NAH = T.NAH = '<svg viewBox="0 0 34 34"><g fill="#f0b030" stroke="#7a4a12" stroke-width="1.400"><rect x="12.200" y="1" width="9.600" height="9.600" rx="2"/><rect x="1" y="12.200" width="9.600" height="9.600" rx="2"/><rect x="23.400" y="12.200" width="9.600" height="9.600" rx="2"/><rect x="12.200" y="23.400" width="9.600" height="9.600" rx="2"/></g><rect x="12.200" y="12.200" width="9.600" height="9.600" rx="2" fill="#7a4a2a"/></svg>';
  const bild = T.bild = ic => !ic ? NAH : /^f_/.test(ic) ? src(ic) : AG.szeneBild(ic);

  /* ---------- Der Anlass ---------- */
  /* n = Name des Helden (null: irgendeiner), s = Sekunden */
  const TUT = { getroffen: 'getroffen wird', heil: 'geheilt wird', krit: 'kritisch trifft', treffer: 'trifft', gift: 'vergiftet', schild: 'Schild bekommt' };
  const anlass = T.anlass = (ev, n, s) => {
    const vor = [], w = [], me = Object.keys(TUT).filter(e => ev.includes(e));
    if (ev.includes('uhr')) vor.push(s === '1' ? '<b>jede Sekunde</b>' : `alle <b>${s}${NB}Sekunden</b>`); if (ev.includes('start')) vor.push('zu <b>Kampfbeginn</b>');
    if (me.length) w.push(`<b>${n || 'ein Held'} ${oder(me.map(e => TUT[e])).replace(/ wird oder (\S+ wird)$/, ' oder $1')}</b>`);
    if (ev.includes('faehig')) w.push(n ? `<b>${n}s Fähigkeit</b> wirkt` : '<b>die Fähigkeit eines Helden</b> wirkt'); if (ev.includes('faellt')) w.push('<b>ein Gegner fällt</b>'); if (ev.includes('nachbar')) w.push('<b>ein Stück daneben wirkt</b>');
    return gross(und([...vor, ...(w.length ? [`wenn ${oder(w)}`] : [])])); };

  /* ---------- Was es bringt ---------- */
  /* Wirkung → [kleine Zeile über der Zahl, Wort hinter der Zahl (sonst das aus AG.szene), letzte Zeile] · n = Held, c = Szene */
  const MEHR = 'jedes Mal mehr', ENDE = 'Hält, bis der Kampf endet';
  const SAG = {
    atk: n => [`Für ${n}, ${MEHR}`], krit: n => [`Für ${n}, ${MEHR}`, 'Krit'], def: n => [`Für ${n}, ${MEHR}`], wolf: n => [`Für ${n}`, 0, 'Bleibt die ganze Expedition'],
    tempo: n => [`Für ${n}, ${AG.FIND.HORN_T}${NB}Sek. lang`], amp: n => [`${n}s Fähigkeit wirkt`, 0, 'Jedes Mal mehr, bis der Kampf endet'], mana: (n, c) => [`Für ${n}s Fähigkeit`, 0, c.kl],
    heil: n => [`Für ${n}`], schild: n => [`Für ${n}`], gift: () => ['Ein Gegner ist vergiftet', 0, ENDE], nebel: () => ['Alle Gegner sind vergiftet', 0, ENDE], knall: () => ['Das Gift explodiert', 'Sek. auf einmal', 'Beim Gegner mit dem meisten Gift'],
    stich: () => ['Dornen stechen zu'], stachel: () => ['Dornen stechen zu', 0, 'Mehr mit jeder Rüstung'], biene: () => ['Eine Biene sticht zu'], irr: () => ['Irrlichter treffen drei', 'Schaden', 'Für jeden der drei Gegner'], hieb: n => [`${n} schlägt sofort zu`, 0, 'Zusätzlich zum normalen Schlag']
  };
  const WORT = { 'je Sek.': 'Gift/Sek.' };
  /* Ein Wert neben anderen */
  const klein = v => ({ bild: bild(v.ic), n: v.n, w: WORT[v.u] || v.u, o: v.o });

  T.fund = (k, o = {}) => {
    const E = AG.Expedition, r = E.run(), g = E.piece(k, r), field = E.fieldArmy(r, true), live = !!o.live, wald = live && E.wald(r, field), w = wald ? wald.get(k) : null;
    const st = o.st || (live ? E.findState(k, r, field) : { id: g.id, s: g.s || 1, gr: g.gr || 0 }), a = AG.szene(st, o.hs ? { hs: o.hs } : live ? { k } : null), F = AG.FINDS[st.id], D = F.wald ? AG.waldDef(st) : F, da = o.da || [];
    const alle = F.glanz, hs = o.hs || (live ? F.wald ? w ? w.hs : [] : E.findFor(k, r, field).filter(x => E.packBoosts(x, field, r).some(y => y.k === k)) : []), n = name(a.id);
    const pc = x => E.piece(x, r), icon = x => src(pc(x).id), nm = x => AG.Info.name(pc(x).id, 14), s = AG.findStars(st);
    const aus = { hs: alle ? [] : hs.map(x => x.id).sort((x, y) => (y === a.id) - (x === a.id)), hero: a.id };
    const solo = (b, kl, zahl, wort, vor) => ({ solo: { bild: b, a: kl, n: zahl, w: wort, o: vor } });
    /* Der erste Wert eines anderen Stücks (stärker um add) */
    const wert = (x, add) => { const z = E.findState(x, r, field), v = AG.szene(add ? Object.assign({}, z, { st: (z.st || 1) + add }) : z, { k: x }).v; return v[0].n === '+1' && !v[0].ic ? { n: '', w: AG.Info.silben(pc(x).id, 14) } : { n: v[0].n, w: v.length > 1 ? WORT[v[0].u] || v[0].u : WORT[v[0].u] || v[0].k.replace(' für jeden', '').replace('kritische Treffer', 'Krit').replace('so viel ', '').replace(' auf einmal', '') }; };
    /* Höchstens vier Bilder: sind es mehr, sagt das letzte, wie viele noch kommen */
    const vier = (L, f) => L.length > 4 ? [...L.slice(0, 3).map(f), { mehr: L.length - 3 }] : L.map(f);
    const stueck = (x, v) => Object.assign({ bild: icon(x), go: x }, v || wert(x));
    /* Stücke, die es stärkt oder öfter wirken lässt */
    const staerkt = (L, u1, uN, oft, m, extra) => {
      const zahl = AG.Info.pct(m), wort = oft ? 'öfter' : 'stärker', pause = x => { const z = E.findState(x, r, field), v = z.fl || 1, alt = live ? Math.max(1, v - m) : v, neu = live ? v : v + m, f = q => AG.Info.num(AG.waldP(Object.assign({}, z, { fl: q }))); return [f(alt), f(neu)]; };
      if (L.length === 1) { const p = oft ? pause(L[0]) : 0, v = oft ? 0 : wert(L[0], live ? 0 : m);
        return Object.assign({ u: u1, fuss: extra || (p ? `Alle ${p[1]} statt alle ${p[0]}${NB}Sekunden` : v.n ? `Das sind <b>${v.n}</b> ${v.w}` : '') }, solo(icon(L[0]), `${nm(L[0])} wirkt`, zahl, wort)); }
      return { u: uN(`<b>${zahl} ${wort}</b>`), viele: vier(L, x => stueck(x, oft ? (p => ({ o: p[0], n: p[1], w: 'Sek.' }))(pause(x)) : wert(x, live ? 0 : m))), fuss: extra || '' }; };
    const sag = () => {
      if (!F.wald) return grotte();
      const fam = q => `${AG.FAMS[q].name}-Stück`;
      if (D.kopie) return Object.assign({ u: 'Das Stück <b>links daneben</b>:', fuss: s > 1 ? `Das zweite Mal mit ${s} Sternen` : 'Das zweite Mal mit einem Stern' }, solo(bild(''), 'Es wirkt noch einmal', '2×', 'Wirkung'));
      if (D.w.length) {
        const u = D.w.length > 2 ? a.l.c : anlass(D.w, n, a.p || AG.Info.num(AG.waldP(st))), K = Object.keys(D.a), P = !D.z ? [] : live ? w.nb : da.filter(x => !pc(x).h && AG.FINDS[pc(x).id].w.length), p = a.uhr ? '' : a.p, po = a.uhr ? '' : a.po;
        if (!K.length) {   // löst nur andere aus
          if (!P.length) return Object.assign({ u: `${u}:`, p, po, fuss: D.zs ? 'Egal, wo sie im Rucksack liegen' : '' }, solo(D.zs ? src(st.id) : bild(''), D.zs ? `Alle ${fam(D.zs)}e` : 'Fundstücke daneben', 'Wirken', 'sofort'));
          if (P.length > 1) return { u: `${u}${/wenn|oder/i.test(u) ? ',' : ''} wirken sofort:`, p, po, viele: vier(P, x => stueck(x)) };
          const x = P[0], v = wert(x), f = AG.famsOf(st.id).find(q => AG.famsOf(pc(x).id).includes(q)), H = (E.wald(r, field).get(x) || { hs: [] }).hs, wer = H.length === 1 && FUER.has(Object.keys(AG.waldDef(E.findState(x, r, field)).a)[0]) ? ` für ${name(H[0].id)}` : '';
          return Object.assign({ u: `${u}:`, p, po, fuss: f && !D.zs ? `Beide sind ${AG.FAMS[f].name}: <b>+${AG.Info.pct(AG.REL)}</b> stärker` : '' }, solo(icon(x), `${nm(x)} wirkt sofort`, v.n || 'Wirkt', v.n ? v.w + wer : 'sofort'));
        }
        if (a.v.length === 1 && !D.z) { const [kl, wort, fu] = SAG[K[0]](n, a), v = a.v[0]; return Object.assign({ u: `${u}:`, p, po, fuss: fu }, solo(bild(v.ic), kl, v.n, wort || v.k, v.o)); }
        const V = a.v.map(klein), frei = 4 - V.length;
        if (!D.z) return { u: `${u}:`, p, po, viele: V };
        return { u: `${u}:`, p, po, viele: [...V, ...(!P.length ? [{ bild: bild(''), n: 'Nachbarn', w: V.length > 1 ? '' : 'sofort' }] : P.length > frei ? [...P.slice(0, frei - 1).map(x => stueck(x)), { mehr: P.length - frei + 1 }] : P.map(x => stueck(x)))] };
      }
      const j = D.je, z = st.jn || 0;
      if (j && j.st) { const q = fam(j.f), L = live ? w.hf : da, m = j.st * s * (live ? z : 1);
        return !L.length ? Object.assign({ u: `Für jedes <b>${q}</b> im Rucksack:`, fuss: '' }, solo(src(st.id), `Alle ${q}e wirken`, '+' + AG.Info.pct(m), 'stärker')) : staerkt(L, `<b>${live ? z : ''} ${q}${!live || z > 1 ? 'e' : ''}</b> im Rucksack:`, x => live ? `Alle ${q}e wirken ${x}:` : `Je ${q} wirken alle ${x}:`, 0, m, live && z > 1 ? `${AG.Info.pct(j.st * s)} für jedes ${q}` : ''); }
      if (j) {
        const [ein, mz, wo, jede, davon] = { sack: () => [`Ein <b>${fam(j.f)}</b>`, `${fam(j.f)}e`, 'im Rucksack', `jedes <b>${fam(j.f)}</b>`, 'jedes'], zeug: () => ['Eine <b>Ausrüstung</b>', 'Ausrüstungen', 'daneben', 'jede <b>Ausrüstung</b>', 'jede'], waffe: () => ['Eine <b>Waffe</b>', 'Waffen', 'daneben', 'jede <b>Waffe</b>', 'jede'],
          farben: () => ['Eine <b>Familie</b>', 'Familien', 'daneben', 'jede <b>Familie</b>', 'jede'], leer: () => ['Ein <b>leeres Feld</b>', 'leere Felder', 'daneben', 'jedes <b>leere Feld</b>', 'jedes'], ecke: () => [] }[j.t]();
        const u = j.t === 'ecke' ? live ? 'Es liegt in <b>einer Ecke</b>:' : 'In <b>einer Ecke</b> des Rucksacks:' : live && z ? z > 1 ? `<b>${z} ${mz}</b> ${wo}:` : `${ein} ${wo}:` : `Für ${jede} ${wo}:`;
        const je1 = live && z > 1 && j.t !== 'ecke' ? AG.szene(Object.assign({}, st, { jn: 1 }), { k }).v.map(v => v.n).join(' und ') : '', fuss = je1 ? `${je1} für ${davon} davon` : 'Den ganzen Kampf';
        return a.v.length > 1 ? { u, viele: a.v.map(klein), fuss } : Object.assign({ u, fuss }, solo(bild(a.v[0].ic), `Für ${n}`, a.v[0].n, a.v[0].u, a.v[0].o));
      }
      if (D.nb) { const b = D.nb, m = (b.st || b.fl) * s, L = live ? w.hf : da, was = b.f === '*' ? 'Fundstücke' : b.f === 'uhr' ? 'Stücke mit Uhr' : `${fam(b.f)}e`;
        return L.length ? staerkt(L, `<b>${b.f === '*' ? 'Fundstück' : b.f === 'uhr' ? 'Stück mit Uhr' : fam(b.f)}</b> direkt daneben:`, x => live ? `Diese Stücke wirken ${x}:` : `Direkt daneben wirken ${x}:`, !!b.fl, m) : Object.assign({ u: `<b>${was}</b> direkt daneben:` }, solo(bild(''), 'Jedes davon wirkt', AG.Info.pct(m), b.fl ? 'öfter' : 'stärker')); }
      if (D.eq) { const von = Object.keys(D.eq)[0], zu = D.eq[von], [als, ic] = { faehig: ['Fähigkeit', 'it_book'], krit: ['Krit', 'it_dagger'], gift: ['Vergiftung', 'it_potion'] }[zu], u = anlass([von], null, ''), L = live ? w.hf : da;
        return !L.length ? Object.assign({ u: `${u}:` }, solo(bild(ic), 'Das zählt auch', 'Als', als)) : L.length > 1 ? { u: `${u}, wirken auch:`, viele: vier(L, x => stueck(x)) } : Object.assign({ u: `${u}:`, fuss: `Es zählt auch als ${als}` }, (v => solo(icon(L[0]), `${nm(L[0])} wirkt auch`, v.n || 'Wirkt', v.n ? v.w : 'sofort'))(wert(L[0]))); }
      if (D.alle) { const A = D.alle, L = live ? w.hf : da;
        if (A.t === 'farben') return Object.assign({ u: live && z ? `<b>${z} ${z > 1 ? 'Familien' : 'Familie'}</b> im Rucksack:` : 'Für <b>jede Familie</b> im Rucksack:', fuss: live && z > 1 ? `${AG.Info.pct(A.st)} für jede Familie` : 'Alle Fundstücke, egal wo sie liegen' }, solo(src(st.id), 'Alle Fundstücke wirken', AG.Info.pct(A.st * (live && z || 1)), 'stärker'));
        const u = `Stücke mit <b>${A.t === 'gross' ? 'mehreren Feldern' : 'einem Feld'}</b>:`;
        return L.length ? staerkt(L, u, x => live ? `Diese Stücke wirken ${x}:` : `Im Rucksack wirken ${x}:`, 0, A.st) : Object.assign({ u }, solo(src(st.id), 'Egal, wo sie liegen', AG.Info.pct(A.st), 'stärker')); }
      const x = D.fx, W1 = a.v[0];
      if (x.lift) { const L = live ? w.hf : da, neu = q => AG.starStr(Math.min(AG.FIND.MAX, (pc(q).s || 1) + 1));
        return !L.length ? Object.assign({ u: '<b>Fundstücke</b> direkt daneben:', fuss: 'Höchstens drei Sterne' }, solo(bild('ic_star'), 'Jedes davon hat', '+1', 'Stern')) : L.length > 1 ? { u: live ? 'Diese Stücke haben <b>einen Stern mehr</b>:' : 'Direkt daneben <b>einen Stern mehr</b>:', viele: vier(L, q => stueck(q, { n: neu(q), w: '' })) }
          : Object.assign({ u: '<b>Fundstück</b> direkt daneben:', fuss: '' }, solo(icon(L[0]), `${nm(L[0])} hat`, '+1', 'Stern')); }
      if (x.grow) return { u: 'Nach <b>jedem Sieg</b>:', viele: a.v.map(klein), fuss: st.gr ? `Bisher <b>+${AG.Info.num(st.gr * AG.waldM(st) / s)}${NB}%</b>` : 'Bleibt die ganze Expedition' };
      if (x.ward) return { u: s > 1 ? `Bei den <b>ersten ${s} Großangriffen</b>:` : 'Beim <b>ersten Großangriff</b>:', viele: [{ bild: src(st.id), n: '', w: 'Geht daneben' }, klein(W1)], fuss: 'Der Schild gilt für alle Helden' };
      if (x.rise) return Object.assign({ u: 'Wenn <b>ein Held fällt</b>:', fuss: 'Einmal je Held und Kampf' }, solo(bild('ic_heart'), 'Er steht wieder auf mit', W1.n, 'Leben'));
      if (x.full) return Object.assign({ u: `${anlass(['faehig'], null)}:`, fuss: 'Gilt für alle deine Helden' }, solo(bild('it_book'), 'Sie wirkt sofort', '2×', 'statt einmal'));
      if (x.crown) return Object.assign({ u: `${anlass(['gift'], null)}:`, fuss: 'Gilt für alle deine Helden' }, solo(bild('it_potion'), 'Das Gift macht', W1.n, 'so viel Schaden'));
      if (x.root) return Object.assign({ u: 'Wenn <b>Dornen stechen</b>:', fuss: 'Gilt für alle deine Helden' }, solo(src('f_dornenranke'), 'Auch die Gegner daneben', W1.n, 'Schaden'));
      return a.v.length > 1 ? { u: 'Den <b>ganzen Kampf</b>:', viele: a.v.map(klein) } : Object.assign({ u: 'Den <b>ganzen Kampf</b>:' }, solo(bild(W1.ic), `Für ${n}`, W1.n, W1.k, W1.o));
    };
    /* ---------- Kristallgrotte ---------- */
    const grotte = () => {
      const V = a.v, v = V[0], x = F.fx, KR = 'direkt daneben:', eins = (u, kl, wort, fuss, ic) => Object.assign({ u, fuss }, solo(ic || bild(v.ic), kl, v.n, wort || v.k, v.o));
      const L = live && E.helps(k, r) ? E.helpFor(k, r, field) : [], wer = L.length ? und(L.slice(0, 2).map(nm)) + (L.length > 2 ? ' …' : '') : '', fuss = wer ? `Gilt für <b>${wer}</b>` : '';
      if (F.kri) { const e = String(a.l.c.match(/\d+/) || ''), base = AG.krSec(st.id, 0, s), u = `Alle <b>${e}${NB}Sekunden</b>:`, sp = base - st.e, fu = st.x2 ? 'Durch das Prisma jedes Mal <b>doppelt</b>' : live && sp > 0 ? `<b>${sp} ${sp > 1 ? 'Sekunden' : 'Sekunde'} schneller</b> durch Nachbarn` : '';
        if (V.length > 1) return { u, viele: V.map(klein), fuss: fu };
        const [kl, wort, f2] = x.zap ? ['Blitze treffen zwei', 'Schaden', 'Für jeden der zwei Gegner'] : x.kice ? ['Ein Gegner friert ein', 'Sekunden', 'Er kann so lange nichts tun'] : x.kecho ? ['Goldene Sterne daneben', 'Wirkung'] : x.khaste ? [`Für ${n}, ${AG.FIND.SUN_T}${NB}Sek. lang`] : x.kmana ? [`Für ${n}s Fähigkeit`, 0, a.kl] : [`Für ${n}`];
        return eins(u, kl, wort, fu || f2 || ''); }
      const G = { f_quarzsplitter: () => eins('Den <b>ganzen Kampf</b>:', `${n}s Fähigkeit wirkt`), f_grubenhacke: () => eins(`${anlass(['treffer'], n)}:`, 'Rüstung des Gegners', 'zählt nicht'), f_tropfstein: () => eins('Den <b>ganzen Kampf</b>:', `Für ${n}`), f_geode: () => eins(`${anlass(['start'], n)}:`, `Für ${n}`), f_spinnenseide: () => eins(`${anlass(['treffer'], n)}:`, 'Der Gegner wird', 0, 'Jeder Treffer bremst'),
        f_stimmgabel: () => eins(`<b>Kristalle</b> ${KR}`, 'Sie laden schneller', s > 1 ? 'Sekunden' : 'Sekunde', fuss), f_prisma: () => eins(`<b>Kristalle</b> ${KR}`, 'Jeder wirkt jedes Mal', 'statt einmal', fuss), f_wunschstern: () => eins(`<b>Ausrüstung</b> ${KR}`, 'Ihre Sternfelder sind', 0, fuss), f_klangschale: () => eins('Wenn <b>ein Kristall wirkt</b>:', `Für ${n}, ${MEHR}`),
        f_kristallkugel: () => eins(`${anlass(['faehig'], n)}:`, `${n}s Kristalle laden`, v.n === '−1' ? 'Sekunde' : 'Sekunden'), f_kristallharfe: () => Object.assign(eins(`${anlass(['faehig'], n)}:`, `Alle Kristalle von ${n}`, 'Wirkung'), { p: a.p }), f_diamantherz: () => eins(`${anlass(['schild'], null)}:`, 'Er hält mehr aus:', 'so viel Schaden', 'Gilt für alle deine Helden') }[st.id];
      return G ? G() : V.length > 1 ? { u: 'Den <b>ganzen Kampf</b>:', viele: V.map(klein) } : eins('Den <b>ganzen Kampf</b>:', `Für ${n}`);
    };
    const t = Object.assign(aus, sag()); if (F.wald && D.w.length > 1) t.kurz = `${a.l.k}:`;
    /* Die letzte Zeile: was Nachbarn dazu tun, ist wichtiger als das Kleingedruckte */
    if (live && F.wald && !o.st) {
      const zu = r.pack.it.map(i => i.k).filter(x => x !== k && !pc(x).h && (wald.get(x) || { nb: [] }).nb.includes(k) && AG.waldDef(E.findState(x, r, field)).z), auch = aus.hs.slice(1).map(name), eq = st.eq && r.pack.it.map(i => i.k).find(x => x !== k && !pc(x).h && AG.FINDS[pc(x).id].eq === st.eq);
      const EV = { krit: 'bei Krit', getroffen: 'bei Treffern', heil: 'bei Heilung' }, rel = st.v && !F.glanz && Object.keys(D.a).length + Object.keys((D.je && D.je.fx) || {}).length ? `<b>+${AG.Info.pct(AG.REL * st.v)}</b> durch ${st.v > 1 ? `${st.v} Verwandte` : 'Verwandte'} daneben` : '';
      const f = st.as ? `Macht <b>${AG.Info.name(st.as, 14)}</b> nach` : auch.length && !D.nb && !D.alle ? `Genauso für <b>${auch.length > 2 ? `${auch.length} weitere Helden` : und(auch)}</b>` : eq ? `Durch <b>${nm(eq)}</b> auch ${EV[Object.keys(st.eq)[0]]}` : zu.length ? zu.length > 1 ? `<b>${zu.length} Stücke</b> lösen es zusätzlich aus` : `<b>${nm(zu[0])}</b> löst es zusätzlich aus` : rel;
      if (f) { t.fuss = f; t.dick = 1; }
    }
    if (live && !F.wald && aus.hs.length > 1 && !o.st) { t.fuss = `Genauso für <b>${aus.hs.length > 3 ? `${aus.hs.length - 1} weitere Helden` : und(aus.hs.slice(1).map(name))}</b>`; t.dick = 1; }
    return t;
  };
  /* Wirkungen, die einem Helden gelten */
  const FUER = new Set(['atk', 'wolf', 'krit', 'tempo', 'def', 'heil', 'schild']);
})();
