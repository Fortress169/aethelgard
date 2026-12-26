/* Genaue Auswertung nach dem Kampf: ein Fenster je Stück im Rucksack und je Held. Es öffnet sich beim Antippen in den Reitern der
   Zusammenfassung (js/battle.js: packView, statsRows) und trägt denselben Rahmen wie der Helden-Bildschirm (js/held.js).

     AG.Bilanz.stueck(k)       Stück Nummer k im Rucksack: wie oft es gewirkt hat, was es brachte, wem, wodurch und was es danach auslöste
     AG.Bilanz.held(u, posten) Held u: womit er Schaden gemacht, geschützt und geheilt hat und wer ihn getroffen hat

   Woher die Zahlen kommen: der Ertrag je Stück aus AG.Battle.packList (dieselben Zahlen wie im Reiter „Rucksack“), alles am Helden aus der
   Mitschrift u.buch (js/battle-sim.js), die Auslöser aus sim.ch.c[k].wy (js/chain.js). Alles geht auf: Gerundet wird jeder Ertrag eines Stücks
   bei einem Helden, alle größeren Zahlen sind Summen davon – in der Übersicht, im Fenster des Stücks und in dem des Helden steht dasselbe.

   Posten: d Schaden · t eingesteckt · b Schutz (Schilde, soweit sie etwas aufgehalten haben, dazu, was Rüstung und Leben aus Stücken
     abgehalten haben) · h Heilung · m Mana · e Sekunden betäubt */
(function () {
  const NB = '\u00a0', I = AG.ITEMS, F = AG.FINDS, clean = s => String(s).replace(/\u00ad/g, '');
  const ART = { d: ['Schaden', '#c8452f'], t: ['Eingesteckt', '#8a6a3a'], b: ['Schutz', '#3f74c4'], h: ['Heilung', '#3f8f3a'], m: ['Mana', '#7a58c8'], e: ['Betäubung', '#2b8ba0'] };
  const komma = (v, n = 1) => v.toFixed(n).replace('.', ','), sek = v => `${komma(v)}${NB}s`, pct = v => `${Math.round(v * 100)}${NB}%`;
  const zahl = (k, v) => k === 'e' ? sek(v) : `${v < 0 ? '−' : ''}${AG.fmt(Math.abs(v))}`, von = n => n + 's';
  const B = () => AG.Battle, E = () => AG.Expedition;

  /* Er, sie, es: für die Fragen über den Zeilen („Wem hat sie was gebracht?“). Was hier nicht steht, ist männlich. pl = Mehrzahl */
  const W = s => new Set(s.split(' '));
  const SIE = W('f_baerenkralle f_wolfsfaehrte f_phoenixfeder f_drachenfalle f_dornenranke f_drachenschuppe f_honigwabe f_feenglocke f_giftphiole f_keilermaske f_blutfledermaus f_schlangenranke f_sternschnuppe f_nebelmorchel f_spinnenkoenigin f_schneckenburg f_spukuhr f_urwurzel f_kroetenkrone f_bienenkoenigin f_dornenrinde f_mondlaterne f_stachelwabe f_hydra f_dornenkobra f_totenblume f_grubenhacke f_geode f_spinnenseide f_stimmgabel f_klangschale f_kristallkugel f_kristallharfe eichenklinge funkenschleuder heldenklinge glutklinge mooskapuze sternenrobe lederkappe eulenmaske mondkrone gluecksmuenze laterne kraeuterfibel wolfszahn handaxt zwergenaxt leinenrobe mondrobe himmelsrobe wildlederjacke eisenhaube wolfskopf pippa lyra elowen selene tilda lumi');
  const ES = W('f_jagdhorn f_rindenstueck f_moosherz f_sonnenzepter f_schnappmaul f_gluehglas f_irrlicht f_waechterauge f_runengeweih f_trollblut f_wachssiegel f_sternenhorn f_traumschaf f_einhorn f_katzengold f_prisma f_diamantherz jagdmesser lederwams kettenhemd rindenschild eisenschild turmschild glutherz sternenbuch nachtschatten morgenrot g_holzschild g_rezeptheft g_zahnrad g_gloeckchen g_mondband');
  const PL = W('f_feenfluegel reisestiefel windlaeufer wanderschuhe eisenstiefel schattensohlen siebenmeilen g_leisetreter');
  const er = id => SIE.has(id) ? 'sie' : ES.has(id) ? 'es' : 'er', hat = id => PL.has(id) ? 'haben sie' : `hat ${er(id)}`, ihn = id => SIE.has(id) ? 'sie' : 'ihn';

  /* ---------- Rechnen ---------- */
  const helden = () => B().heroes.filter(h => !h.bench);
  /* Alles, was für beide Fenster gleich ist: Posten je Held und zusammen, was Rüstung und Leben je Stück abgehalten haben, wie lang der Kampf war */
  const lage = () => {
    const b = B(), hs = helden(), use = b._use == null ? 1 : b._use, H = new Map(), ges = { d: 0, t: 0, b: 0, h: 0 };
    hs.forEach(u => { const T = u.buch, r = Math.round, s = (o, f) => Object.values(o).reduce((n, e) => n + r(e[0] * f), 0); H.set(u, T ? { d: s(T.d, 1), t: s(T.t, 1), h: s(T.h, 1), sch: s(T.s, use), ab: [] } : { d: r(u.sDmg || 0), t: r(u.sTaken || 0), h: r(Math.max(0, (u.sHeal || 0) - (u.sShield || 0))), sch: r((u.sShield || 0) * use), ab: [] }); });
    const dazu = (u, m, y) => { const v = y.b - (y.s || 0); if (v > 0 && H.has(u)) H.get(u).ab.push({ m, v }); };
    (b._pl || []).forEach(m => m.find ? (m.je || []).forEach(j => dazu(j.u, m, j.y)) : m.u && dazu(m.u, m, m.y));
    H.forEach(x => { x.b = x.sch + x.ab.reduce((a, z) => a + z.v, 0); for (const k in ges) ges[k] += x[k]; });
    return { hs, use, H, ges, zeit: (b.sim && b.sim.time) || 0 };
  };
  AG.Bilanz = { lage };

  /* Zeilen eines Postens so runden, dass sie zusammen die Zahl auf der Kachel ergeben (größter Rest zuerst) */
  const runde = (L, summe) => {
    const nk = L.length && L[0].k === 'e' ? 10 : 1, ziel = Math.round(summe * nk);
    L.forEach(r => { r.x = r.v * nk; r.r = Math.floor(r.x); });
    let rest = ziel - L.reduce((a, r) => a + r.r, 0);
    L.slice().sort((a, b) => (b.x - b.r) - (a.x - a.r)).forEach(r => { if (rest > 0) { r.r++; rest--; } });
    L.forEach(r => { r.v = r.r / nk; });
    return L;
  };
  /* Zeilen = [{ p Bild, n Name, t Text, c wie oft, k Posten, v Wert, wer: gehört zusammen, go: wohin ein Tipp führt }]
     y = Summen je Posten. Alle Posten runden, nach Größe ordnen; dahinter, was etwas gekostet hat, zuletzt blass, was nichts gebracht hat */
  const rang = v => v > 0 ? 2 : v < 0 ? 1 : 0;
  const ordne = (L, y) => {
    Object.keys(y).forEach(k => runde(L.filter(r => r.k === k && r.v), y[k]));
    return L.filter(r => r.v || r.null).sort((a, b) => rang(b.v) - rang(a.v) || Math.abs(b.v) * (b.k === 'e' ? 100 : 1) - Math.abs(a.v) * (a.k === 'e' ? 100 : 1));
  };
  /* Mehr Zeilen als Platz: erst je Held oder Stück eine Zeile mit seinem größten Posten und dem zweiten im Text, dann der Rest zusammengezählt */
  const dazu = Y => { const O = Object.entries(Y).filter(e => e[1] > 0).sort((a, b) => b[1] * (b[0] === 'e' ? 100 : 1) - a[1] * (a[0] === 'e' ? 100 : 1)); return O.length < 2 ? '' : O.length > 2 ? `${ART[O[0][0]][0]}, dazu ${O.slice(1).map(o => ART[o[0]][0]).join(' und ')}` : `${ART[O[0][0]][0]}, dazu ${zahl(O[1][0], O[1][1])}${NB}${ART[O[1][0]][0]}`; };
  const buendel = L => { const Y = {}; L.forEach(r => { if (r.v) Y[r.k] = (Y[r.k] || 0) + r.v; }); const k = Object.keys(Y).sort((a, b) => Y[b] * (b === 'e' ? 100 : 1) - Y[a] * (a === 'e' ? 100 : 1))[0]; return { k, v: Y[k], t: dazu(Y) || L.find(r => r.k === k).t, c: L.find(r => r.k === k).c }; };
  const knapp = (L, max, ab = 0) => {
    if (L.length <= max && !ab) return L;
    let R = L.filter(r => r.v); if (R.length <= max && !ab) return R;
    const by = new Map(); R.forEach(r => by.set(r.wer, [...(by.get(r.wer) || []), r]));
    if (by.size < R.length) { R = [...by.values()].map(l => l.length > 1 ? Object.assign({}, l[0], buendel(l)) : l[0]).sort((a, b) => b.v - a.v); }
    if (ab) R = R.slice(ab); if (R.length <= max) return R;
    const rest = R.slice(max - 1); return [...R.slice(0, max - 1), Object.assign(buendel(rest), { p: mehr, n: `${rest.length} weitere`, c: '', wer: 'rest', go: 'm' + (ab + max - 1) }, rest.every(r => r.k === rest[0].k) ? { t: ART[rest[0].k][0] } : null)];
  };

  /* ---------- Bilder und Namen ---------- */
  const bild = (src, cls = '') => `<img src="${src}"${cls ? ` class="${cls}"` : ''} alt="" draggable="false" decoding="sync">`;
  const pic = id => `<i class="k">${bild(AG.iconSrc(AG.pdef(id).icon))}</i>`, zeichen = ic => `<i class="k">${AG.icon(ic)}</i>`, gesicht = id => `<i style="--hc:${AG.HEROES[id].color}">${AG.face(id)}</i>`;
  const kann = id => `<i class="k f">${bild(`assets/skills/${AG.COMBAT[id].skill}.webp`)}</i>`, kannName = id => AG.SKILLS[AG.COMBAT[id].skill].name;
  const mehr = `<i class="k w">${AG.wannSvg('neben')}</i>`;
  const name = (id, max = 15) => AG.Info.name(id, max);
  /* Womit ein Fundstück Schaden macht, schützt oder heilt */
  const WIRKT = { gift: 'Gift', nebel: 'Gift', knall: 'Explosion', stich: 'Dornen', stachel: 'Dornen', biene: 'Biene', irr: 'Irrlichter', hieb: 'Hieb' };
  const wort = (id, k, u) => { const D = F[id];
    if (D.fx.full) return `${kannName(u.kind)} nochmal`;
    if (k === 'd') return D.fx.zap ? 'Blitz' : D.fx.crown ? 'Gift' : D.fx.root ? 'Dornen' : [...new Set(Object.keys(D.a || {}).map(a => WIRKT[a]).filter(Boolean))].join(' und ') || 'Schaden';
    return k === 'b' ? 'Schild' : 'Heilung'; };
  /* Womit eine Rolle trifft */
  const ROLLE = { rammbock: 'Ansturm', brandstifter: 'Brandfeld', fallensteller: 'Falle', sturmrufer: 'Sturmböe', strudel: 'Strudel', belagerer: 'Belagerung', meuchler: 'Überfall', spiegler: 'Spiegelung', seelenbinder: 'Seelenband' };

  /* ---------- Bausteine ---------- */
  const kopf = (n, sub, nav) => AG.Held.kopf([n, sub[1] || '', 0], sub[0], nav);
  const paar = (a, b) => `<div><b>${a}</b><small>${b}</small></div>`;
  const buehne = (img, l, r, cls = '') => `<div class="bu${cls}"><span class="bg" style="background-image:url(${AG.Held.grund()})"></span><span class="st"></span><span class="vg"></span>${l}${img}${r}</div>`;
  /* tip: Kacheln, die etwas zeigen können. nix: grau, „nichts“ · unter null: Das Stück hat gekostet (schwere Rüstung macht langsamer) */
  const kacheln = (L, ges, sel, tip) => `<div class="za" style="--n:${L.length}">${L.map(([k, v]) => { const x = k === 'e' ? Math.round(v * 10) / 10 : Math.round(v), an = tip && x > 0;
    const a = x > 0 && ges[k] ? Math.round(v / ges[k] * 100) : 0;
    return `<${an ? `button data-za="${k}"` : 'div'} class="${x > 0 ? '' : x < 0 ? 'neg' : 'nix'}${sel === k ? ' on' : ''}" style="--g:${ART[k][1]}"><b>${x ? zahl(k, x) : '–'}</b><small>${ART[k][0]}</small><em>${x > 0 ? ges[k] ? `${a < 1 ? `unter 1` : Math.min(100, a)}${NB}%${L.length > 4 || L.length > 3 && (a < 1 || a > 99) ? '' : ' der Gruppe'}` : k === 'm' ? 'aufgeladen' : 'zusammen' : x < 0 ? 'gekostet' : 'nichts'}</em></${an ? 'button' : 'div'}>`; }).join('')}</div>`;
  const reihen = (titel, L, max, ab) => { const R = knapp(L, max, ab), top = {}; R.forEach(r => { if (r.v > 0) { const g = r.k === 'm' || r.k === 'e' ? r.k : 'x'; top[g] = Math.max(top[g] || 0, r.v); } });
    return `<div class="pg haupt"><h4>${titel}</h4><div class="rr" style="--r:${R.length};--z:${R.length > 6 ? 38 : R.length > 5 ? 42 : R.length > 3 ? 46 : 54}px">${R.map(r => { const g = r.k === 'm' || r.k === 'e' ? r.k : 'x', go = r.go != null;
      return `<${go ? `button data-go="${r.go}"` : 'div'} class="${r.v > 0 ? '' : r.v < 0 ? 'neg' : 'null'}" style="--g:${ART[r.k || 'd'][1]};--w:${r.v > 0 ? (r.v / top[g]).toFixed(3) : 0}">${r.p}<p><b>${r.n}</b><small>${r.t}</small></p><u>${r.c || ''}</u><q>${r.v ? zahl(r.k, r.v) : '0'}</q></${go ? 'button' : 'div'}>`; }).join('')}</div></div>`; };
  const satz = (titel, t, cls = '') => `<div class="pg fe${cls}"><h4>${titel}</h4><p class="tx">${t}</p></div>`;
  const zeile = (ic, a, b, cls) => `<div class="pg fe"><p class="${cls}">${ic}<span><b>${a}</b><small>${b}</small></span></p></div>`;

  /* Anlässe: [Bild, Wort] – das Bild ist gemalt, wo es eins gibt */
  const AN = { faehig: ['it_crystal', 'Fähigkeit'], treffer: ['it_sword', 'Treffer'], krit: ['it_dagger', 'Krit'], heil: ['ic_heart', 'Heilung'], schild: ['it_shield', 'Schild'], gift: ['it_potion', 'Gift'], start: ['ic_power', 'Kampfbeginn'], getroffen: ['', 'Getroffen'], faellt: ['', 'Gegner fällt'], uhr: ['', 'Zeit'] };
  const anlass = k => AN[k] ? AN[k][0] ? bild(`assets/ui/${AN[k][0]}.webp`) : `<em class="wn">${AG.wannSvg(k)}</em>` : '';
  /* wy = { Anlass | Nummer | 's' + Nummer: wie oft } → höchstens drei Bilder mit Zahl; steht nur eins da, auch sein Name */
  const quellen = L => L.length ? L.slice(0, 3).map(([k, n]) => { const p = /^s?\d+$/.test(k) ? E().piece(+k.replace('s', '')) : null, w = p ? name(p.id, 14) : AN[k] ? AN[k][1] : '';
    return `<span${p ? ` data-go="k${k.replace('s', '')}"` : ''}>${p ? bild(AG.iconSrc(AG.pdef(p.id).icon)) : anlass(k)}${L.length < 2 && w ? `<q>${w}</q>` : ''}<b>${n}×</b></span>`; }).join('') : '<span class="no">nichts</span>';
  const kette = (a, b, c, d) => `<div class="pg"><div class="ke"><div><h4>${a}</h4><p>${b}</p></div><div><h4>${c}</h4><p>${d}</p></div></div></div>`;

  /* ---------- Fundstück ---------- */
  const mal = (n, w = '') => n >= .5 ? `${Math.round(n)}×${w}` : '';
  const POSTEN = ['d', 'b', 'h', 'm', 'e'];
  /* Text einer Zeile: „Schaden, je 359“. extra: statt „je …“ */
  const text = (k, v, n, extra) => `${ART[k][0]}${extra ? `, ${extra}` : n > 1.5 && Math.abs(v) >= 1 ? `, je ${k === 'e' ? sek(v / n) : AG.fmt(v / n)}` : ''}`;
  const zaehlt = (m, u) => { const f = u.fd && u.fd[m.k]; return f && F[m.id].med ? f.n || f.c || 0 : 0; };
  /* Zeilen zu Fundstück m: je Träger und je Stück, dem es geholfen hat. In einer Ausrüstung (in) steht es selbst als Zeile da */
  const fundReihen = (m, inn) => {
    const L = [], D = F[m.id];
    (m.je || []).forEach(({ u, y }) => { const n = zaehlt(m, u), H = AG.HEROES[u.kind], P = POSTEN.filter(k => Math.abs(y[k]) >= (k === 'e' ? .05 : .5)), wer = inn ? 'k' + m.id : u.uid;
      const kopf = inn ? { p: pic(m.id), n: name(m.id), wer } : { p: gesicht(u.kind), n: H.name, wer, go: 'h' + u.uid }, c = D.med ? `${Math.round(n)}×` : '';
      P.forEach(k => L.push(Object.assign({ k, v: y[k], c, t: D.med ? D.fx.full && n > 0 && !inn ? text(k, y[k], n) : text(k, y[k], n) : immer(m, u, k) }, kopf)));
      if (!P.length && !(m.an && m.an.length)) L.push(Object.assign({ null: 1, k: 'd', v: 0, c, t: warum(m, u, n) }, kopf)); });
    (m.an || []).forEach(({ f, y, n }) => { const P = POSTEN.filter(k => Math.abs(y[k]) >= (k === 'e' ? .05 : .5)), id = f.id, st = !f.find, kopf = { p: pic(id), n: name(id), wer: 'k' + f.k, go: 'k' + f.k }, c = n == null ? '' : P.length ? mal(n) : `${Math.round(n)}×`;
      const zus = m.up ? `${pct(m.up[1])} ${m.up[0] === 'st' ? 'stärker' : 'öfter'}` : '';
      P.forEach(k => L.push(Object.assign({ k, v: y[k], c, t: st ? 'Sternfeld, ' + ART[k][0] : n == null && zus ? `${ART[k][0]}, ${zus}` : text(k, y[k], n) }, kopf)));
      if (!P.length) L.push(Object.assign({ null: 1, k: 'd', v: 0, c, t: n > .5 ? 'brachte nichts Zählbares' : zus || 'brachte nichts' }, kopf)); });
    return L;
  };
  /* Stücke, die immer gelten: was der Held dadurch hatte („+36 Angriff“) */
  /* Stand des Stücks in diesem Kampf (danach kann es gewachsen sein). stumm: Es lag bei einem Helden, hatte aber nichts zu geben – Schneckenburg ohne Ecke, Keimling vor dem ersten Sieg */
  const stand = (m, u) => (u.gl || []).find(x => x.k === m.k && x.id === m.id) || m.st;
  const stumm = m => { const D = F[m.id], S = (m.je || []).map(j => stand(m, j.u)); return S.length > 0 && !(m.an && m.an.length) && ((!!D.je && !D.je.st && S.every(x => !x.jn)) || (!!D.fx.grow && S.every(x => !x.gr))); };
  const immer = (m, u, k) => { const a = B().armyOf(u), t = a && AG.szene(stand(m, u), { k: m.k, hs: [a] }), ab = /Leben|Rüstung|Schild|halten/, v = t && t.v.find(v => v.n && v.w && !/Sekunde/.test(v.w) && (k === 'b' ? ab.test(v.w) : k === 'h' ? !/Angriff|krit/.test(v.w) : !ab.test(v.w))); return v ? `${v.n[0] === '+' ? 'durch ' : ''}${v.n} ${t.v.length > 1 ? v.u : v.k}` : k === 'b' ? 'hielt mehr aus' : ART[k][0]; };
  const warum = (m, u, n) => { const f = u.fd && u.fd[m.k], D = F[m.id]; if (!n && D.med) return D.fx.rise ? 'ist nicht gefallen' : D.fx.ward ? 'wurde nicht gebraucht' : 'kam nicht dazu'; return !D.med ? 'brachte nichts' : f && f.gs > 0 ? 'Schild wurde nicht gebraucht' : (F[m.id].a && F[m.id].a.heil) || F[m.id].fx.kheal ? 'war nicht verletzt' : 'brachte nichts Zählbares'; };

  /* ---------- Ausrüstung ---------- */
  /* Der Ertrag eines Stücks, aufgeteilt auf seine Werte und Kniffe. Nimmt man sie einzeln weg, kommt es auf die Reihenfolge an, deshalb zählt
     der Mittelwert aus vorwärts und rückwärts – so ergeben alle Zeilen zusammen genau das, was ohne das Stück gefehlt hätte. */
  const WERTE = ['atk', 'spd', 'crit', 'mana', 'hp', 'def', 'ls', 'regen'];
  const zeugReihen = (m, G) => {
    const u = m.u, S = AG.Sim, a = B().armyOf(u), st = l => E().applyStats(AG.heroStats(a.id, a.st, null, l)), A = st(u.gl), O = st(u.gl.filter(x => x.k !== m.k || F[x.id])), id = m.id, IS = AG.itemStats({ id, plus: m.p || 0 }), L = AG.Screens.loot;
    const PA = A.perks || {}, PO = O.perks || {}, K = [...WERTE.filter(k => Math.abs((A[k] || 0) - (O[k] || 0)) > 1e-9), ...Object.keys(Object.assign({}, PA, PO)).filter(k => (PA[k] || 0) !== (PO[k] || 0)).map(k => 'p.' + k)];
    const weg = (T, k) => { const T2 = Object.assign({}, T, { perks: Object.assign({}, T.perks) }); if (k.startsWith('p.')) { const q = k.slice(2); if (PO[q] == null) delete T2.perks[q]; else T2.perks[q] = PO[q]; } else T2[k] = O[k]; return T2; };
    const Y = {}; K.forEach(k => { Y[k] = { d: 0, b: 0, h: 0 }; });
    [K, K.slice().reverse()].forEach(R => { let T = A, y0 = S.gearYield(u, A, A, G.use); R.forEach(k => { T = weg(T, k); const y1 = S.gearYield(u, A, T, G.use); ['d', 'b', 'h'].forEach(q => { Y[k][q] += (y1[q] - y0[q]) / 2; }); y0 = y1; }); });
    const buch = u.buch || { d: {}, t: {}, s: {}, h: {}, n: 0 }, sum = (o, i) => Object.values(o).reduce((s, e) => s + e[i], 0), hits = (buch.d.t || [0, 0, 0]), alle = hits[1] + ((buch.d.f || [0, 0])[1]), krits = hits[2] + ((buch.d.f || [0, 0, 0])[2]), abbekommen = sum(buch.t, 1), n = buch.n;
    const dif = k => (A[k] || 0) - (O[k] || 0), pd = k => (PA[k] || 0) - (PO[k] || 0), prz = v => `${String(Math.round(v * 1000) / 10).replace('.', ',')}${NB}%`;
    // [Text je Posten, wie oft]
    const T = {
      atk: { d: ['macht jeden Treffer härter', alle], h: ['macht die Heilung stärker', n], b: ['macht den Schild stärker', n] }, spd: { d: [dif('spd') < 0 ? 'weniger Treffer' : 'mehr Treffer', hits[1] * (1 - O.spd / A.spd)] },
      crit: { d: ['mehr kritische Treffer', krits * Math.min(1, Math.abs(dif('crit')) / Math.max(.01, (u.q || {}).c0 || 1))] }, mana: { '*': ['Fähigkeit kam früher', 0] }, hp: { '*': ['hielt mehr aus', 0] }, def: { '*': ['schwächt jeden Treffer ab', abbekommen] }, ls: { '*': ['heilt bei jedem Treffer', hits[1]] }, regen: { '*': ['heilt jede Sekunde', 0] },
      'p.manaOnCast': { n: `+${Math.round(pd('manaOnCast'))} Mana`, '*': ['nach jeder Fähigkeit', n] }, 'p.critHeal': { n: 'Krits heilen', '*': [`um ${prz(pd('critHeal'))} des Schadens`, krits] }, 'p.critDmg': { n: 'Krits härter', '*': [`jeder Krit +${prz(pd('critDmg'))}`, krits] }, 'p.amp': { n: 'Fähigkeit stärker', '*': [`wirkt um ${prz(pd('amp'))} mehr`, n] },
      'p.thorns': { n: 'Dornen', '*': [`${prz(pd('thorns'))} des Schadens zurück`, (buch.d.th || [0, 0])[1]] }, 'p.startShield': { n: 'Schild zu Beginn', '*': [`${prz(pd('startShield'))} Leben`, 1], 0: ['wurde nicht gebraucht', 1] }, 'p.lowShield': { n: 'Notschild', '*': [`${prz(pd('lowShield'))} Leben`, (buch.s.lo || [0, 0])[1]], 0: ['wurde nicht gebraucht', 0] },
      'p.revive': { n: 'Steht wieder auf', '*': [`mit ${prz(pd('revive'))} Leben`, (buch.h.rv || [0, 0])[1]], 0: ['wurde nicht gebraucht', 0] }, 'p.fullMana': { n: 'Volles Mana', '*': ['erste Fähigkeit sofort', 1] }
    };
    const out = [];
    K.forEach(k => { const t = T[k]; if (!t) return; const sk = !k.startsWith('p.'), own = sk && IS[k] ? IS[k] : dif(k), kopf = { p: sk ? zeichen(AG.STATS[k].icon) : pic(id), n: sk ? `${L.fmt(k, own)} ${AG.STATS[k].name}` : t.n, wer: k }, P = ['d', 'b', 'h'].filter(q => Math.abs(Y[k][q]) >= .5);
      P.forEach(q => { const [x, c] = t[q] || t['*'] || ['', 0]; out.push(Object.assign({ k: q, v: Y[k][q], t: Y[k][q] < 0 && sk && k !== 'spd' ? 'kostet etwas' : x, c: mal(Math.abs(c || 0)) }, kopf)); });
      if (!P.length) out.push(Object.assign({ null: 1, k: 'd', v: 0, t: (t[0] || ['brachte nichts'])[0], c: '' }, kopf)); });
    // Sternfeld: was es selbst ausgelöst hat
    if (m.s) { const y0 = S.gearYield(u, A, O, G.use), y = {}; POSTEN.forEach(k => { y[k] = m.y[k] - (y0[k] || 0); }); const P = POSTEN.filter(k => Math.abs(y[k]) >= (k === 'e' ? .05 : .5)), kopf = { p: zeichen('i-star'), n: 'Sternfeld', wer: 'stern', c: `${m.s.c}×` };
      P.forEach(k => out.push(Object.assign({ k, v: y[k], t: text(k, y[k], m.s.c) }, kopf)));
      if (!P.length) out.push(Object.assign({ null: 1, k: 'd', v: 0, t: m.s.c ? 'brachte nichts Zählbares' : 'kam nicht dazu' }, kopf)); }
    return out;
  };
  /* Zeile zum Sternfeld eines Ausrüstungsstücks: golden = erfüllt, grau = leer und was gefehlt hat */
  const sternfeld = (id, k, m) => {
    const S = AG.STAR, n = S.count(id); if (!n || !E().starsOn()) return '';
    const got = m && m.s ? m.s.lv : 0, seek = S.SEEK[AG.pieceKind(id)], art = { trinket: 'Ein', armor: 'Eine', weapon: 'Eine', boots: '', free: 'Ein' }[seek], fehlt = `${art} ${clean(S.WHERE[AG.pieceKind(id)])} ${seek === 'boots' ? 'hätten' : 'hätte'} mehr gebracht`.trim();
    if (!got) return zeile(AG.icon('i-star'), n > 1 ? 'Beide Sternfelder leer' : 'Sternfeld leer', fehlt, 'leer');
    return zeile(AG.icon('i-star'), n > 1 ? got > 1 ? 'Beide Sternfelder erfüllt' : 'Eins von zwei Sternfeldern erfüllt' : 'Sternfeld erfüllt', AG.Info.starLine(id, got), 'voll');
  };

  /* Alle Stücke in der Reihenfolge des Reiters: das Beste zuerst */
  const stuecke = () => B().packCells().sort((a, b) => a.g - b.g || b.v - a.v || a.it.k - b.it.k);
  const stueckBild = (t, G, sel, max, viel, ab) => {
    const P = E().piece(t.it.k), id = P.id, zeug = !!I[id], m = t.ms.find(x => !x.find === zeug) || t.ms[0] || { idle: 1, y: {}, id, k: t.it.k, us: [], find: zeug ? 0 : 1 }, inn = zeug ? t.ms.find(x => x.find) : null, C = ((B().sim && B().sim.ch) || {}).c || {}, K = (B().sim && B().sim.kr) || {}, D = F[id];
    const y = {}; POSTEN.forEach(k => { y[k] = t.ms.reduce((s, x) => s + ((x.y && x.y[k]) || 0), 0); });
    const da = !m.idle && !(!zeug && stumm(m)), alt = !G.hs.some(u => u.buch), c = C[t.it.k], kr = K[t.it.k], zeit = G.zeit, dauer = paar(sek(zeit), 'dauerte<br>der Kampf');
    // Zeilen
    let L = [];
    if (zeug && da && !alt && m.u) L = zeugReihen(m, G);
    if (!zeug && da) L = fundReihen(m);
    if (inn && !inn.idle) L.push(...fundReihen(inn, true).map(r => Object.assign(r, r.go ? {} : { t: `steckt darin, ${r.t}`.replace(/, je/, ' je') })));
    if (alt && da) L = POSTEN.filter(k => y[k] >= .5).map(k => ({ p: pic(id), n: ART[k][0], t: '', c: '', k, v: y[k], wer: k }));
    L = ordne(L, y);
    const arten = POSTEN.filter(k => L.some(r => r.k === k && r.v > 0)), posten = [...'dbh'].concat(['m', 'e'].filter(k => y[k] >= .5 || k === 'e' && y[k] >= .05)), tip = arten.length > 1;
    if (sel && !arten.includes(sel)) sel = null;
    const R = sel ? L.filter(r => r.k === sel) : L;
    // Bühne links und rechts
    const N = zeug ? 0 : c ? c.n : kr ? kr.n : D.med ? B().findCount(m) : 0, best = ['d', 'h', 'b'].filter(k => y[k] >= 1 && G.ges[k] >= 1).sort((a, b) => y[b] / G.ges[b] - y[a] / G.ges[a])[0], anteil = best && paar(pct(Math.min(1, y[best] / G.ges[best])), `${best === 'd' ? 'vom Schaden' : best === 'h' ? 'der Heilung' : 'vom Schutz'}<br>der Gruppe`);
    let l, r;
    if (zeug) { const h = P.h || (m.u && m.u.kind), H = h && AG.HEROES[h], x = m.u && G.H.get(m.u), q = x && ['d', 'b', 'h'].filter(k => y[k] >= 1 && x[k] >= 1).sort((a, b) => y[b] - y[a])[0];
      l = H ? `<div>${gesicht(h)}<small>getragen<br>von ${H.name}</small></div>` : '<div></div>';
      r = q ? paar(pct(Math.min(1, y[q] / x[q])), `von ${von(H.name)}<br>${ART[q][0]}`) : dauer; }
    else if (!da) { l = alt ? '<div></div>' : paar('0×', 'gewirkt'); r = dauer; }
    else if (m.an && !(D.med && N)) { const n = m.an.length, w = m.up ? paar(`+${pct(m.up[1])}`, m.up[0] === 'st' ? 'stärker' : 'öfter<br>ausgelöst') : null, extra = m.more != null && m.more >= .5 ? paar(`+${Math.round(m.more)}`, `Entladung${Math.round(m.more) > 1 ? 'en' : ''}`) : m.lit ? paar(`${m.lit}×`, 'Sternfeld<br>ausgelöst') : D.fx.lift ? paar('+1', 'Stern für<br>jedes davon') : D.eq ? paar(mal(m.an.reduce((s, x) => s + (x.n || 0), 0)) || '0×', 'zusätzlich<br>ausgelöst') : null;
      l = paar(n, n > 1 ? `${D.gb ? 'Stücken' : 'Stücken'}<br>geholfen` : 'Stück<br>geholfen'); r = w || extra || anteil || dauer; }
    else if (D.med) { l = paar(`${N}×`, kr ? 'entladen' : 'ausgelöst'); r = N > 1 ? paar(sek(zeit / N), 'im Schnitt<br>dazwischen') : anteil || dauer; }
    else { const a = m.je && m.je[0] && AG.szene(stand(m, m.je[0].u), { k: t.it.k, hs: [B().armyOf(m.je[0].u)] }), v = a && a.v[0]; l = v ? paar(v.n, v.w.replace(/ (?=\S+$)/, '<br>')) : dauer; r = v ? anteil || dauer : anteil || paar('immer', 'wirksam'); }
    // Fragen, Kette, Kleines darunter
    const an = m.an && m.an.length, je = m.je && m.je.length, frage = zeug || !da ? `Was ${hat(id)} gebracht?` : an && !L.some(r => /^h/.test(r.go || '') && r.v) ? D.z || c && c.n && !D.je ? `Welche Stücke ${hat(id)} ausgelöst?` : D.fx.wish ? `Welchen Sternfeldern ${hat(id)} geholfen?` : `Welchen Stücken ${hat(id)} geholfen?` : an ? `Was ${hat(id)} gebracht?` : `Wem ${hat(id)} was gebracht?`;
    let H = '';
    if (alt && !R.length) H += satz('Keine genauen Zahlen', 'Ab dem nächsten Kampf wird alles mitgeschrieben.');
    else if (!da) H += satz('Hat nicht gewirkt', grund(m, id), ' rot');
    else if (R.length) H += reihen(frage, R, max, ab);
    else H += satz('Hat nichts gebracht', D && D.z ? 'Kein Stück daneben hat ausgelöst.' : 'In diesem Kampf kam es nicht zum Zug.', ' rot');
    if (da && c && c.wy) { const zu = Object.entries(C).map(([k, o]) => [k, (o.wy && o.wy[t.it.k]) || 0]).filter(x => x[1]).sort((a, b) => b[1] - a[1]); H += kette('Ausgelöst durch', quellen(Object.entries(c.wy).sort((a, b) => b[1] - a[1])), 'Löste danach aus', quellen(zu)); }
    else if (da && c == null && !zeug && Object.values(C).some(o => o.wy && o.wy[t.it.k])) H += kette('Ausgelöst durch', quellen([['faehig', N]]), 'Löste danach aus', quellen(Object.entries(C).map(([k, o]) => [k, (o.wy && o.wy[t.it.k]) || 0]).filter(x => x[1]).sort((a, b) => b[1] - a[1])));
    if (da && kr) { const nh = Object.entries(kr.nh || {}), pr = kr.nx ? E().run().pack.it.map(i => i.k).find(k => F[E().piece(k).id] && E().gives('prism', k)) : 0, uhr = kr.n - (kr.nx || 0) - nh.reduce((s, x) => s + x[1], 0);
      H += kette('Entladen durch', quellen([['uhr', uhr], ...nh, ...(pr ? [['' + pr, kr.nx]] : [])].filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])), 'Lädt sich auf in', `<span><em class="wn">${AG.wannSvg('uhr')}</em><b>${String(Math.round(kr.every * 10) / 10).replace('.', ',')}${NB}Sekunden</b></span>`); }
    const wuchs = !zeug && ((B().run.rw || {}).grew || []).find(x => x.k === t.it.k);
    if (wuchs) H += zeile(`<em class="wn">${AG.wannSvg('kette')}</em>`, `Gewachsen auf +${String(Math.round(wuchs.gr * 10) / 10).replace('.', ',')}${NB}%`, 'Durch den Sieg, das bleibt für die Expedition', 'plus');
    if (zeug && da) H += sternfeld(id, t.it.k, m);
    if (viel && !da && !zeug && !alt) { const s = AG.Info.story(m.st || { id }, 'aus', { k: t.it.k }); if (s) H += `<div class="pg so"><h4>So würde ${er(id)} wirken</h4>${s}</div>`; }
    const sub = zeug ? `${P.h ? von(AG.HEROES[P.h].name) + ' ' : ''}${AG.Info.kind(id)}${inn ? ` mit ${name(inn.id, 22)}` : ''}` : AG.kurzText(id) || (D.mix ? `Aus ${D.mix.map(x => clean(F[x].name)).join(' und ')}` : ''), s = !zeug && AG.findStars(m.st || { id, s: P.s }) || 0;
    return { farbe: farbe(id), arten: tip ? arten : [], sel, html: kopf(clean(AG.pdef(id).name) + (zeug && P.p ? ` +${P.p}` : ''), [sub, s > 1 ? `<i>${AG.icon('i-star').repeat(s)}</i>` : ''], true) + buehne(`<img class="ob${da || alt ? '' : ' zu'}" src="${AG.iconSrc(AG.pdef(id).icon)}" alt="" draggable="false">`, l, r) + kacheln(posten.map(k => [k, y[k]]), G.ges, sel, tip) + H };
  };
  const farbe = id => { const f = AG.famOf(id); return f ? f.col : F[id] ? F[id].kri ? '#8f83dc' : F[id].glanz ? '#d9a22c' : '#86b05c' : AG.pcolor(id); };
  /* Warum hat ein Stück gar nicht gewirkt? */
  const grund = (m, id) => { if (I[id]) return m.h ? `${AG.HEROES[m.h].name} stand nicht auf dem Feld.` : 'Es war in diesem Kampf nicht dabei.';
    if (F[id].fx.grow) return ((B().run.rw || {}).grew || []).some(x => x.k === m.k) ? 'Er wirkt ab dem nächsten Kampf.' : 'Er wächst erst mit deinem nächsten Sieg.';
    const f = F[id].wald && E().waldMiss(m.k); if (f) return `Es fehlte: ${f}`; const x = F[id].fx;
    return x.lift ? 'Es berührt kein Fundstück, das gewirkt hat.' : x.wish ? 'Es berührt kein Stück mit Sternfeld.' : x.fork || x.prism ? 'Es berührt keinen Kristall, der gewirkt hat.' : 'Es berührt kein Stück eines Helden auf dem Feld.'; };

  /* ---------- Held ---------- */
  const heldBild = (u, G, sel, max, ab) => {
    const id = u.kind, H = AG.HEROES[id], S = G.H.get(u), Y = { d: S.d, t: S.t, b: S.b, h: S.h }, T = u.buch, name1 = AG.HEROES[id].name, use = G.use;
    if (!sel || Y[sel] < .5) sel = ['d', 't', 'b', 'h'].filter(k => Y[k] >= .5).sort((a, b) => Y[b] - Y[a])[0] || 'd';
    const fund = k => { const g = k > 0 && E().piece(+k); return g || null; };
    // Kniffe der Ausrüstung: gehören sie genau einem Stück, steht dessen Name da
    const traeger = p => { const L = (u.gl || []).filter(x => I[x.id] && I[x.id].perk && I[x.id].perk[p]); return L.length === 1 ? L[0] : null; }, wertVon = s => { const L = (u.gl || []).filter(x => I[x.id] && AG.itemStats({ id: x.id, plus: x.plus || 0 })[s] > 0); return L.length === 1 ? L[0] : null; };
    const kniff = (k, ic, n, t) => { const g = { th: traeger('thorns'), st: traeger('startShield'), lo: traeger('lowShield'), rv: traeger('revive'), ls: traeger('critHeal') || wertVon('ls'), rg: wertVon('regen') }[k]; return g ? { p: pic(g.id), n: name(g.id), t, go: 'k' + g.k, wer: 'k' + g.k } : { p: zeichen(ic), n, t: t === n ? '' : t, wer: k }; };
    const je = (v, n) => n > 1.5 && v / n >= 1 ? `, je ${AG.fmt(v / n)}` : '';
    const quelle = (art, q, e, f = 1) => { const v = e[0] * f, sf = q[0] === 's' && +q.slice(1) > 0, k = sf ? +q.slice(1) : +q; let r, n = e[1];
      if (q === 't') r = { p: zeichen('it-sword'), n: 'Treffer', t: `je ${AG.fmt(v / Math.max(1, n))}${e[2] ? `, davon ${e[2]} Krit${e[2] > 1 ? 's' : ''}` : ''}` };
      else if (q === 'f') { n = T.n; r = { p: kann(id), n: kannName(id), t: `Fähigkeit${je(v, n)}` }; }
      else if (sf) { const g = E().piece(k), s = u.sf && u.sf[k]; n = s ? s.c : n; r = { p: pic(g.id), n: name(g.id), t: `Sternfeld${je(v, n)}`, go: 'k' + k, wer: 'k' + k }; }
      else if (k > 0 && fund(k)) { const g = E().piece(k), fid = u.fd && u.fd[k] ? u.fd[k].id : g.id, x = u.fd && u.fd[k]; n = (x && (x.n || x.c)) || n; r = { p: pic(fid), n: name(fid), t: `${wort(fid, art, u)}${je(v, n)}`, go: 'k' + k, wer: 'k' + k + fid }; }
      else if (q === 'tal') r = { p: zeichen(AG.TALENTS[id].icon), n: AG.TALENTS[id].name, t: `Talent${je(v, n)}` };
      else if (q === 'th') r = kniff(q, 'it-shield', 'Dornen', `Dornen${je(v, n)}`);
      else if (q === 'ls') r = kniff(q, 'i-heart', 'Lebensraub', `Lebensraub${je(v, n)}`);
      else if (q === 'rg') { r = kniff(q, 'i-heart', 'Erholung', 'heilt jede Sekunde'); n = 0; }
      else if (q === 'st') r = kniff(q, 'it-shield', 'Schild zu Beginn', 'Schild zu Beginn');
      else if (q === 'lo') r = kniff(q, 'it-shield', 'Notschild', 'Notschild');
      else if (q === 'rv') r = kniff(q, 'i-heart', 'Wieder aufgestanden', 'wieder aufgestanden');
      else r = { p: zeichen('i-power'), n: 'Sonstiges', t: '' };
      return Object.assign({ k: art, v, c: mal(n), wer: q }, r); };
    let L = [], frage;
    if (sel === 'd') { frage = `Womit ${hat(id)} Schaden gemacht?`; L = Object.entries(T.d).map(([q, e]) => quelle('d', q, e)); }
    if (sel === 'h') { frage = `Womit ${hat(id)} geheilt?`; L = Object.entries(T.h).map(([q, e]) => quelle('h', q, e)); }
    if (sel === 'b') { frage = `Womit ${hat(id)} geschützt?`; L = Object.entries(T.s).map(([q, e]) => quelle('b', q, e, use));
      S.ab.forEach(({ m, v }) => { const o = L.find(r => r.go === 'k' + m.k && r.n === name(m.id)); if (o) { o.v += v; o.t = 'Schild und Abwehr'; } else L.push({ p: pic(m.id), n: name(m.id), t: I[m.id] ? abwehr(m.id) : F[m.id].a && F[m.id].a.def ? 'Rüstung' : 'hält Schaden ab', c: '', k: 'b', v, go: 'k' + m.k, wer: 'k' + m.k + m.id }); }); }
    if (sel === 't') { frage = `Wer hat ${ihn(id)} getroffen?`; L = Object.entries(T.t).map(([q, e]) => feind(q, e)); if (L.length > max) L = artgleich(L); }
    L = ordne(L.filter(r => r.v > 0), { [sel]: Y[sel] });
    const a = G.ges.d ? S.d / G.ges.d : 0, bis = u.alive ? G.zeit : u.tK || G.zeit, st = u.stars || 1;
    const html = kopf(name1, [`${AG.titleOf(id)}`, `<i>${AG.icon('i-star').repeat(st)}</i>`], G.hs.length > 1)
      + buehne(`<img class="fi" src="assets/units/${AG.skin(id)}_big.webp" alt="" draggable="false">`, paar(pct(a), 'vom Schaden<br>der Gruppe'), paar(sek(bis), u.alive ? 'gekämpft,<br>nicht gefallen' : 'gekämpft,<br>dann gefallen'), ' held')
      + kacheln(['d', 't', 'b', 'h'].map(k => [k, Y[k]]), G.ges, sel, true)
      + (L.length ? reihen(frage, L, max, ab) : satz('Noch nichts geleistet', `${name1} kam in diesem Kampf nicht zum Zug.`, ' rot'));
    return { farbe: H.color, html, sel, arten: ['d', 't', 'b', 'h'].filter(k => Y[k] >= .5) };
  };
  const abwehr = id => { const S = AG.itemStats({ id, plus: 0 }), T = ['def', 'hp'].filter(k => S[k] > 0).map(k => AG.STATS[k].name); return T.length ? T.join(' und ') : 'hält Schaden ab'; };
  /* Schlüssel in u.buch.t: Gegnerart, „*“ = Anführer, „|“ = seine Fähigkeit, „#“ = Rolle, „!“ = Großangriff */
  const NACH = { '|burn': 'Brand', '|puddle': 'Giftpfütze', '|mirror': 'zurückgeworfen', '|dornen': 'Dornen', '|chain': 'Kettenblitz' };
  const feind = (q, e) => { const je = `${e[1] > 1 ? `, je ${AG.fmt(e[0] / e[1])}` : ''}`, r = { k: 't', v: e[0], c: mal(e[1]) };
    if (q[0] === '#') return Object.assign(r, { p: `<i class="k r">${AG.roleIcon(q.slice(1))}</i>`, n: AG.FOE_ROLES[q.slice(1)].name, t: `${ROLLE[q.slice(1)] || 'Trick'}${je}`, wer: q });
    if (q[0] === '!') return Object.assign(r, { p: `<i class="k r">${AG.bigIcon(q.slice(1))}</i>`, n: AG.BIG[q.slice(1)].name, t: `Großangriff${je}`, wer: q });
    const [, kind, chef, was] = q.match(/^([^*|]+)(\*?)(\|.*)?$/), V = AG.VARIANT[kind], sk = AG.COMBAT[kind] && AG.COMBAT[kind].skill;
    return Object.assign(r, { p: `<i class="k g">${bild(AG.unitSrc(kind, 'big'), AG.unitCls(kind).trim())}</i>`, n: chef ? B().fight.name : AG.ENEMIES[kind].name, wer: kind + chef,
      t: was ? `${was === '|f' ? (sk && AG.SKILLS[sk] && AG.SKILLS[sk].name) || 'Fähigkeit' : NACH[was] || 'Fähigkeit'}${je}` : `Treffer${je}${e[2] ? `, ${e[2]} Krit${e[2] > 1 ? 's' : ''}` : ''}` }); };
  /* Viele Zeilen: je Gegnerart nur eine */
  const artgleich = L => { const by = new Map(); L.forEach(r => by.set(r.wer, [...(by.get(r.wer) || []), r])); return [...by.values()].map(l => l.length < 2 ? l[0] : Object.assign({}, l.slice().sort((a, b) => b.v - a.v)[0], { v: l.reduce((s, r) => s + r.v, 0), c: mal(l.reduce((s, r) => s + (parseInt(r.c) || 0), 0)), t: l.map(r => r.t.split(',')[0]).slice(0, 2).join(' und ') })); };

  /* ---------- Fenster ---------- */
  /* Ort = { a: 'k' Stück | 'h' Held, i: welcher in der Liste, sel: gewählte Kachel }. zurueck: Wer von einem Fenster ins nächste tippt, kommt wieder dahin */
  const MIN = 96;
  const fenster = ort => {
    const G = lage(), S = B()._pl && B()._pl.length ? stuecke() : [], H = AG.Bilanz.reihe(ort.sel || 'd'), zurueck = [], liste = () => ort.a === 'k' ? S : H;
    const s = AG.UI.sheet('<div class="cb-in"></div>', { center: true, bare: true, wrap: 'cb-wrap', cls: 'cb aw', onClose: () => AG.UI.untip() }), box = s.el.querySelector('.cb-in');
    const bau = (sel, max, viel) => { const x = ort.a === 'k' ? stueckBild(S[ort.i], G, sel, max, viel, ort.ab) : heldBild(H[ort.i], G, sel, max, ort.ab);
      box.innerHTML = `<div class="cb-r" style="--c:${x.farbe}">${x.html}</div><div class="cb-b${zurueck.length ? '' : ' one'}">${zurueck.length ? '<button data-b="z">Zurück</button>' : ''}<button class="g" data-b="s">Schließen</button></div>`; return x; };
    const buehneH = () => { const r = box.querySelector('.cb-r'); return r.scrollHeight > r.clientHeight + 1 ? 0 : r.querySelector('.bu').offsetHeight; };
    /* Wie viele Zeilen passen, und wie hoch bleibt die Bühne? */
    const passt = (sel, viel) => { let max = 7, x = bau(sel, max, viel), h; while ((h = buehneH()) < MIN && max > 3) x = bau(sel, --max, viel); return { x, max, h }; };
    const zeig = dir => {
      AG.UI.untip();
      let viel = true, P = passt(ort.sel, viel); if (P.x.sel !== undefined) ort.sel = P.x.sel;
      if (!P.x.arten.length && box.querySelector('.so') && P.h < 150) P = passt(ort.sel, viel = false);
      // Alle Kacheln eines Fensters teilen sich eine Höhe: Beim Umschalten bleibt die Bühne stehen, nur das Pergament wechselt seinen Inhalt
      if (P.x.arten.length && !ort.ab) { const L = [...new Set([ort.sel, ...(ort.a === 'k' ? [null] : []), ...P.x.arten])]; ort.h = Math.min(...L.map(k => k === ort.sel ? P.h : passt(k, false).h)); }
      if (P.x.arten.length) { bau(ort.sel, P.max, viel); const r = box.querySelector('.cb-r'); r.classList.add('fest'); r.style.setProperty('--bh', `${ort.h}px`); }
      const bu = box.querySelector('.bu'), h = bu.offsetHeight; bu.style.setProperty('--o', `${Math.max(66, Math.min(150, h - 28))}px`); bu.style.setProperty('--fh', `${Math.min(250, h - 16)}px`);
      const rr = box.querySelector('.fest .haupt .rr'); if (rr) { const n = +rr.style.getPropertyValue('--r'), pl = rr.parentNode, hoch = (pl.clientHeight - (rr.offsetTop - pl.querySelector('h4').offsetTop) - 1 - (n - 1) * 5) / n; rr.style.setProperty('--z', `${Math.max(parseFloat(rr.style.getPropertyValue('--z')), Math.min(56, Math.floor(hoch)))}px`); }
      box.querySelectorAll('.bu div b').forEach(e => { const w = e.parentNode.clientWidth, zu = e.scrollWidth; if (zu > 92) e.style.fontSize = `${Math.floor(29 * 92 / zu)}px`; });
      const n = box.querySelector('.cb-h b'), z = [...n.childNodes].filter(x => x.nodeType === 1).reduce((a, x) => a + x.offsetWidth + 7, 0), kopfB = box.querySelector('.cb-h').getBoundingClientRect(), nv = box.querySelector('.cb-nv'), platzN = kopfB.width - 2 * (nv ? nv.getBoundingClientRect().right - kopfB.left + 5 : 4), r = document.createRange(); r.selectNodeContents(n); const w = r.getBoundingClientRect().width; if (w > platzN) n.style.fontSize = `${Math.floor(25 * (platzN - z) / (w - z) * 10) / 10}px`;
      box.querySelectorAll('.rr small, .cb-h span, .fe small').forEach(e => { const zu = e.scrollWidth - e.clientWidth; if (zu > 0) e.style.fontSize = `${Math.max(9.5, parseFloat(getComputedStyle(e).fontSize) * (1 - (zu + 1) / e.scrollWidth)).toFixed(2)}px`; });
      box.querySelectorAll('.rr p b').forEach(e => { const zu = e.scrollWidth - e.clientWidth; if (zu > 0) e.style.fontSize = `${Math.max(11, 15.5 * (1 - (zu + 1) / e.scrollWidth)).toFixed(2)}px`; });
      box.classList.toggle('vor', dir > 0); box.classList.toggle('rueck', dir < 0);
      const an = (q, f) => box.querySelectorAll(q).forEach(b => b.onclick = () => f(b));
      an('[data-nv]', b => { const L = liste(); ort.i = (ort.i + +b.dataset.nv + L.length) % L.length; ort.ab = 0; if (ort.a === 'k') ort.sel = null; zeig(+b.dataset.nv); });
      an('[data-za]', b => { const k = b.dataset.za; ort.sel = ort.a === 'k' && ort.sel === k ? null : k; ort.ab = 0; zeig(0); });
      an('[data-go]', b => { const g = b.dataset.go; if (g[0] === 'm') { zurueck.push(Object.assign({}, ort)); ort = Object.assign({}, ort, { ab: +g.slice(1) }); return zeig(1); }
        const i = g[0] === 'k' ? S.findIndex(x => x.it.k === +g.slice(1)) : H.findIndex(u => u.uid === +g.slice(1)); if (i < 0 || g[0] === 'h' && !H[i].buch || g[0] === ort.a && i === ort.i) return;
        zurueck.push(Object.assign({}, ort)); ort = { a: g[0], i, sel: g[0] === 'h' && ort.sel ? ort.sel : null }; zeig(1); });
      an('[data-b]', b => { if (b.dataset.b === 's') return s.close(); ort = zurueck.pop(); zeig(-1); });
    };
    zeig(0);
    return s;
  };
  /* Helden geordnet wie im Reiter: wer in diesem Posten vorn liegt, zuerst */
  AG.Bilanz.reihe = k => { const G = lage(), v = u => k === 'x' ? G.H.get(u).b + G.H.get(u).h : G.H.get(u)[k] || 0; return G.hs.slice().sort((a, b) => v(b) - v(a)); };
  AG.Bilanz.stueck = k => { const i = stuecke().findIndex(t => t.it.k === k); return i < 0 ? null : fenster({ a: 'k', i }); };
  AG.Bilanz.held = (u, k) => { const G = lage(), x = G.H.get(u), sel = k === 'x' ? x.b >= x.h ? 'b' : 'h' : k; return fenster({ a: 'h', i: AG.Bilanz.reihe(sel).indexOf(u), sel }); };
})();
