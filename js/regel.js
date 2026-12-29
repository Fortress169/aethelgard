/* Was ein Stück macht, in ganzen Sätzen – überall dieselben: im Infofeld des Ladens (js/screens/shop.js), bei der Wahl nach dem Kampf, in Begegnungen,
   im Kampf, in der Auswertung, auf dem Heldenblatt, in der Beute und im Kodex (dort über AG.Info.regel). Aussehen: css/regel.css.
   Hier steht nur die Regel, so wie sie immer gilt: was es für den anliegenden Helden tut, wann und wie oft. Was gerade dabei herauskommt
   und durch welche Nachbarn, steht nicht da – das rechnet sich der Spieler selbst zusammen.
   Niemand schreibt die Sätze einzeln: Sie entstehen aus den Daten (js/forest.js, js/data.js), die Zahlen kommen aus AG.zahlen.
   Damit stimmen sie immer mit dem Kampf überein.

     AG.Regel.fund(f, { hs, k })    f = { id, s, gr, von } (von = Sterne vor dem Verschmelzen: Dann steht dabei, was es vorher war)
     AG.Regel.zeug(id, plus, held, sterne)   held: wer es trägt (null = noch niemand) · sterne: Sternfelder sind schon freigeschaltet
       → { art: Wort hinter dem Namen, t: Text, d: wichtige letzte Zeile } */
(function () {
  const NB = '\u00a0', R = AG.Regel = {}, Q = AG.FIND, F = AG.FINDS;
  const und = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} und ${L[L.length - 1]}`, oder = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} oder ${L[L.length - 1]}`;
  const gross = s => s.replace(/^./, c => c.toUpperCase()), pct = v => `${Math.round(v * 100)}${NB}%`, zahl = v => AG.Info.num(v);
  const sek = s => `${s}${NB}${s === '1' ? 'Sekunde' : 'Sekunden'}`, alle = s => s === '1' ? 'jede Sekunde' : `alle ${sek(s)}`, lv = (v, s) => Array.isArray(v) ? v[s - 1] : v * s;
  /* „68 statt 34“: Beim Verschmelzen steht die alte Zahl dabei */
  const statt = (n, o) => o && o !== n ? `<b>${n.replace(`${NB}%`, '')}</b> statt ${o}` : n;

  /* ---------- Wann ---------- */
  /* Bedingung mit dem Verb voran („Trifft der anliegende Held kritisch“). Der Held wird beim ersten Mal genannt, danach heißt es „er“. */
  const WENN = {
    krit: h => `trifft ${h} kritisch`, treffer: h => `trifft ${h} einen Gegner`, getroffen: h => `wird ${h} getroffen`, faehig: h => `nutzt ${h} seine Fähigkeit`,
    heil: h => `wird ${h} geheilt`, schild: h => `bekommt ${h} einen Schild`, gift: h => `vergiftet ${h} einen Gegner`, nachbar: () => 'löst ein anliegendes Fundstück aus', faellt: () => 'fällt ein Gegner'
  };
  const DANN = { krit: 'er kritisch trifft', treffer: 'er einen Gegner trifft', getroffen: 'er getroffen wird', faehig: 'er seine Fähigkeit nutzt', heil: 'er geheilt wird', schild: 'er einen Schild bekommt', gift: 'er einen Gegner vergiftet', nachbar: 'ein anliegendes Fundstück auslöst', faellt: 'ein Gegner fällt' };
  const AMHELD = ['krit', 'treffer', 'getroffen', 'faehig', 'heil', 'schild', 'gift'], HELD = 'der anliegende Held';
  /* → { t: Satzanfang, er: der Held ist darin schon genannt } */
  const wann = (ev, p) => {
    const O = [...AMHELD.filter(e => ev.includes(e)), ...['nachbar', 'faellt'].filter(e => ev.includes(e))], fest = [...(ev.includes('start') ? ['zu Kampfbeginn'] : []), ...(ev.includes('uhr') ? [alle(p)] : [])], er = O.some(e => AMHELD.includes(e));
    if (O.join() === 'treffer,gift') return { t: `Trifft oder vergiftet ${HELD} einen Gegner,`, er };
    if (O.join() === 'getroffen,heil') return { t: `Wird ${HELD} getroffen oder geheilt,`, er };
    if (!fest.length) return { t: `${gross(oder(O.map((e, i) => WENN[e](i ? 'er' : HELD))))},`, er };
    if (!O.length) return { t: gross(und(fest)), er };
    const d = O.map((e, i) => i ? DANN[e] : DANN[e].replace(/^er/, HELD)); return { t: `${gross(und([...fest, `wenn ${oder(d)}`]))},`, er };
  };

  /* ---------- Was ---------- */
  /* Jede Wirkung als Satz in Teilen: v = Verb, s = Subjekt, r = Rest. er: der Held ist schon genannt. n = Zahl
     g: gleiche Gruppe steht in einem Satz („steigt sein Angriff um 5 und seine Rüstung um 3“) */
  const wer = er => er ? 'er' : HELD, sein = (er, w, weibl) => er ? `sein${weibl ? 'e' : ''} ${w}` : `${weibl ? 'die' : 'der'} ${w} des anliegenden Helden`;
  const ENDE = ', bis der Kampf endet';
  const WAS = {
    atk: { g: 'mehr', s: er => sein(er, 'Angriff'), v: 'steigt', r: n => `um ${n}` }, krit: { g: 'mehr', s: er => sein(er, 'Krit-Chance', 1), v: 'steigt', r: n => `um ${n}` }, def: { g: 'mehr', s: er => sein(er, 'Rüstung', 1), v: 'steigt', r: n => `um ${n}` },
    wolf: { g: 'wolf', s: er => sein(er, 'Angriff'), v: 'steigt', r: n => `um ${n}` },
    amp: { g: 'amp', s: er => sein(er, 'Fähigkeit', 1), v: 'wird', r: n => `${n} stärker` },
    tempo: { g: 'tempo', s: wer, v: 'schlägt', r: n => `${sek(String(Q.HORN_T))} lang ${n} schneller zu` },
    mana: { g: 'gibt', s: wer, v: 'bekommt', r: n => `${n} Mana` }, schild: { g: 'gibt', s: wer, v: 'bekommt', r: n => `einen Schild, der ${n} Schaden abfängt` },
    heil: { g: 'heil', s: wer, v: 'wird', r: n => `um ${n} Leben geheilt` },
    hieb: { g: 'hieb', s: wer, v: 'schlägt', r: n => `noch einmal zu und macht ${n} Schaden` },
    gift: { g: 'gift', s: wer, v: 'vergiftet', r: () => 'einen Gegner' }, nebel: { g: 'gift', s: wer, v: 'vergiftet', r: () => 'alle Gegner' },
    knall: { g: 'knall', s: () => 'das Gift', v: 'explodiert', r: n => `beim Gegner mit dem meisten Gift und macht den Schaden von ${n} Sekunden auf einmal` },
    stich: { g: 'stich', s: () => 'Dornen', v: 'stechen', r: n => `einen Gegner und machen ${n} Schaden` }, stachel: { g: 'stich', s: () => 'Dornen', v: 'stechen', r: n => `einen Gegner und machen ${n} Schaden, mehr mit jeder Rüstung` },
    biene: { g: 'biene', s: () => 'eine Biene', v: 'sticht', r: n => `einen Gegner und macht ${n} Schaden` }, prall: { g: 'prall', s: () => 'Splitter', v: 'treffen', r: n => `einen Gegner und machen ${n} der Schildstärke als Schaden` },
    bruch: { g: 'bruch', s: () => 'ein Gegner', v: 'verliert', r: n => `${n} seiner Rüstung${ENDE}` }, beben: { g: 'bruch', s: () => 'alle Gegner', v: 'verlieren', r: n => `${n} ihrer Rüstung${ENDE}` },
    dumpf: { g: 'dumpf', s: () => 'ein Gegner', v: 'wird', r: n => `für ${n} Sekunden betäubt` }, irr: { g: 'irr', s: () => 'Irrlichter', v: 'treffen', r: n => `drei Gegner und machen je ${n} Schaden` }
  };
  /* Wird der Held ohnehin gerade geheilt, trifft er ohnehin einen Gegner oder nutzt er seine Fähigkeit, klingt es anders */
  const NOCH = { bruch: { bei: 'treffer', w: { g: 'bruch', s: () => 'der Gegner', v: 'verliert', r: n => `${n} seiner Rüstung${ENDE}` } }, heil: { bei: 'heil', w: { g: 'heil', s: wer, v: 'bekommt', r: n => `weitere ${n} Leben` } }, gift: { bei: 'treffer', w: { g: 'gift', s: wer, v: 'vergiftet', r: () => 'ihn' } }, amp: { bei: 'faehig', nur: 1, w: { g: 'amp', s: () => 'sie', v: 'wird', r: n => `${n} stärker` } } };
  const FOLGE = ['mehr', 'wolf', 'heil', 'gibt', 'amp', 'tempo', 'hieb', 'gift', 'knall', 'stich', 'prall', 'bruch', 'dumpf', 'biene', 'irr'];
  /* Alle Wirkungen a (Reihenfolge nach FOLGE) als Sätze hinter dem Satzanfang w */
  const taten = (w, a, n, z, ev, ruht) => {
    /* Bei mehreren Wirkungen steht der Schaden gleich beim Gift, und was bis zum Ende hält, steht nur einmal da */
    const gi = a.gift ? 'gift' : a.nebel ? 'nebel' : '', viel = gi && Object.keys(a).length > 1, haelt = viel ? { atk: 'Angriff', krit: 'Krit-Chance', def: 'Rüstung', amp: 'Fähigkeit' }[Object.keys(a).find(k => k === 'atk' || k === 'krit' || k === 'def' || k === 'amp')] : '';
    const wie = k => { const N = NOCH[k]; return N && ev.includes(N.bei) && (!N.nur || ev.length === 1 && K[0] === k) ? N.w : WAS[k]; }, K = Object.keys(a).sort((x, y) => FOLGE.indexOf(WAS[x].g) - FOLGE.indexOf(WAS[y].g)), G = [...new Set(K.map(k => WAS[k].g))].map(g => K.filter(k => WAS[k].g === g)); let er = w.er;
    /* Eine Gruppe: umgestellt („steigt sein Angriff um 5“) oder gerade („sein Angriff steigt um 5“), ohne Subjekt, wenn es dasselbe ist wie davor */
    const satz = (L, art) => { const T = L.map(wie), s = T[0].s(er), mehr = T.slice(1).map((t, i) => t.g === 'mehr' ? `${t.s(1)} ${t.r(n(L[i + 1]))}` : t.r(n(L[i + 1]))), mit = viel && L.includes(gi) ? ` mit ${n(gi)} Schaden pro Sekunde${haelt ? '' : ENDE}` : ''; er = 1;
      return `${art === 'um' ? `${T[0].v} ${s}` : art === 'ohne' ? T[0].v : `${s} ${T[0].v}`} ${und([T[0].r(n(L[0])), ...mehr])}${art === 'um' && (T[0].g === 'mehr' || T[0].g === 'amp') && !haelt ? ENDE : ''}${mit}`; };
    const S = [`${w.t} ${satz(G[0], 'um')}.`], selbst = q => wie(q[0]).s(1) === 'er';
    if (G[1]) S.push(`Dazu ${satz(G[1], 'um')}${G[2] ? ` und ${satz(G[2], selbst(G[1]) && selbst(G[2]) ? 'ohne' : 'gerade')}` : ''}.`);
    if (a.wolf) S.push(...(z ? ['Das bleibt'] : [...ruht, 'Der Angriff bleibt']).map((t, i, L) => i === L.length - 1 ? `${t} für die ganze Expedition.` : t));
    if (haelt) S.push(`${haelt} und Gift bleiben${ENDE}.`); else if (gi && !viel) S.push(`Jedes Gift macht ${n(gi)} Schaden pro Sekunde${ENDE}.`);
    if (z) S.push((G[1] ? 'Außerdem' : 'Dazu') + ' lösen alle anliegenden Fundstücke aus.');
    return a.wolf && !z ? S : [...S, ...ruht];
  };

  /* Tut ein Stück nur eins, und das nach der Uhr, steht das Wichtigste vorn */
  const DEM = 'dem anliegenden Helden', TAKT = {
    mana: (n, t) => `Gibt ${DEM} ${t} ${n} Mana`, schild: (n, t) => `Gibt ${DEM} ${t} einen Schild, der ${n} Schaden abfängt`, heil: (n, t) => `Heilt den anliegenden Helden ${t} um ${n} Leben`,
    gift: (n, t) => `Der anliegende Held vergiftet ${t} einen Gegner`, krit: (n, t) => `Erhöht die Krit-Chance des anliegenden Helden ${t} um ${n}${ENDE}`
  };

  /* ---------- Was immer gilt ---------- */
  const GIB = { atkP: n => `${n} mehr Angriff`, hpP: n => `${n} mehr Leben`, crit: n => `${n} Krit-Chance`, def: n => `${n} Rüstung`, amp: n => `${n} stärkere Fähigkeiten`, healUp: n => `${n} mehr Heilung`, hold: n => `${n} stärkere Schilde` };
  const stueck = f => `${AG.FAMS[f].name}-Stück`, stuecke = f => f === '*' ? 'Fundstücke' : f === 'uhr' ? 'Fundstücke' : `${AG.FAMS[f].name}-Stücke`;
  const MAL = { 1: 'einmal', 2: 'zweimal', 3: 'dreimal' }, FACH = { 2: 'doppelt', 3: 'dreifach', 4: 'vierfach', 5: 'fünffach', 6: 'sechsfach' };
  const wald = (f, a) => {
    const D = AG.waldDef({ id: f.id }), s = AG.findStars(f), v0 = f.von || 0, P = x => zahl(AG.waldP({ id: f.id, s: x })), p = statt(P(s), v0 && P(v0)), n = k => { const x = a.find(y => y.q === k); return statt(x.n.replace(/^\+/, ''), x.o && x.o.replace(/^\+/, '')); };
    const pr = v => statt(pct(v * s), v0 && pct(v * v0));
    if (D.kopie) return [`Macht das Fundstück links daneben nach und wirkt genauso, aber mit ${s > 1 ? `${s} Sternen` : 'einem Stern'}.`];
    if (D.w.length) {
      const w = wann(D.w, p), K = Object.keys(D.a), da = D.w.filter(e => e !== 'uhr' && e !== 'start').length, ruht = da && !D.w.includes('uhr') ? [`${da > 1 ? 'Jeweils höchstens' : 'Höchstens'} ${alle(p)}.`] : [];
      if (!K.length) return [`${w.t} lösen alle ${D.zs ? `${stuecke(D.zs)} im Rucksack` : 'anliegenden Fundstücke'} sofort aus.`, ...ruht];
      const kurz = K.length === 1 && !D.z && D.w.join() === 'uhr' && TAKT[K[0]], extra = K.length === 1 && K[0] === 'mana' && !D.z ? ['Damit setzt er seine Fähigkeit öfter ein.'] : [];
      if (kurz) return [`${kurz(n(K[0]), alle(p))}.`, ...extra, ...(D.a.gift ? [`Jedes Gift macht ${n('gift')} Schaden pro Sekunde${ENDE}.`] : [])];
      const S = taten(w, D.a, k => k === 'wolf' ? pr(D.a.wolf) : n(k), D.z, D.w, [...extra, ...ruht]);
      if (D.a.wolf && f.gr) S.push(`Bisher sind es ${zahl(f.gr)}${NB}%.`);
      return S;
    }
    const j = D.je;
    if (j && j.st) return [`Für jedes ${stueck(j.f)} im Rucksack wirken alle anderen ${stuecke(j.f)} ${pr(j.st)} stärker. Es zählt selbst mit.`];
    if (j) {
      const g = und(Object.keys(j.fx).map(k => GIB[k](k === 'def' ? statt(zahl(j.fx.def * s), v0 && zahl(j.fx.def * v0)) : pr(j.fx[k]))));
      if (j.t === 'ecke') return [`Liegt es in einer Ecke des Rucksacks, bekommt der anliegende Held ${g}.`];
      const fuer = { sack: () => `jedes ${stueck(j.f)} im Rucksack. Es zählt selbst mit`, zeug: () => 'jede anliegende Ausrüstung', waffe: () => 'jede anliegende Waffe', farben: () => 'jede Familie, von der ein Fundstück anliegt', leer: () => 'jedes leere Feld daneben', funde: () => 'jedes anliegende Fundstück', sterne: () => 'jeden Stern der anliegenden Fundstücke' }[j.t]();
      return [`Gibt dem anliegenden Helden ${g} für ${fuer}.`];
    }
    if (D.nb && D.nb.f === 'reihe') return [`Alle Fundstücke in derselben Reihe lösen ${pr(D.nb.fl)} öfter aus.`];
    if (D.nb && D.nb.f === 'einzig') return [`Liegt genau ein Fundstück an, wirkt dieses ${pr(D.nb.st)} stärker.`];
    if (D.nb) { const b = D.nb; return [b.f === 'uhr' ? `Anliegende Fundstücke, die alle paar Sekunden wirken, tun das ${pr(b.fl)} öfter.` : `Alle anliegenden ${stuecke(b.f)} ${b.st ? 'wirken' : 'lösen'} ${pr(b.st || b.fl)} ${b.st ? 'stärker' : 'öfter aus'}.`]; }
    if (D.eq && D.eq.schild) return ['Bekommt einer deiner Helden einen Schild, zählt das auch als genutzte Fähigkeit und löst die gleichen Fundstücke aus.'];
    if (D.eq && D.eq.treffer) return ['Jeder Treffer deiner Helden zählt auch als kritischer Treffer und löst die gleichen Fundstücke aus.'];
    if (D.eq) return [{ faehig: 'Jeder kritische Treffer deiner Helden zählt auch als genutzte Fähigkeit und löst die gleichen Fundstücke aus.', krit: 'Wird einer deiner Helden getroffen, zählt das auch als kritischer Treffer und löst die gleichen Fundstücke aus.', gift: 'Wird einer deiner Helden geheilt, zählt das auch als Vergiftung und löst die gleichen Fundstücke aus.' }[Object.values(D.eq)[0]]];
    if (D.alle) { const A = D.alle; return [A.t === 'farben' ? `Alle Fundstücke wirken ${pct(A.st)} stärker für jede Familie, die im Rucksack liegt.` : `Alle Fundstücke, die ${A.t === 'gross' ? 'mehr als ein' : 'nur ein'} Feld brauchen, wirken ${pct(A.st)} stärker.`]; }
    const x = D.fx;
    if (x.gold) return [`Nach jedem Sieg bekommst du ${statt(String(x.gold * s), v0 && String(x.gold * v0))} Sternfunken mehr.`];
    if (x.egg) return [`Nach ${x.egg} Siegen schlüpft daraus der Kristalldrache.${f.br ? ` Noch ${x.egg - f.br}.` : ''}`];
    if (x.bag) return ['Der Rucksack ist sofort so groß wie sonst erst im letzten Abschnitt.'];
    if (x.rost) return [`Jeder Treffer deiner Helden nimmt dem Gegner ${pct(x.rost)} seiner Rüstung${ENDE}.`];
    if (x.hold && D.glanz) return ['Alle Schilde deiner Helden halten doppelt so viel aus.'];
    if (x.lift) return ['Alle anliegenden Fundstücke zählen einen Stern mehr, höchstens aber drei Sterne.'];
    if (x.grow) { const w = v => `${zahl(x.grow * v)}${NB}%`; return [`Nach jedem Sieg bekommt der anliegende Held ${statt(w(s), v0 && w(v0))} mehr Angriff und Leben. Das bleibt für die ganze Expedition.${f.gr ? ` Bisher sind es ${zahl(f.gr)}${NB}%.` : ''}`]; }
    if (x.ward) { const q = z => z > 1 ? `Die ersten ${z}` : 'Der erste'; return [s > 1 ? `Die ersten ${v0 ? `<b>${s}</b>` : s} Großangriffe auf den anliegenden Helden gehen in jedem Kampf daneben.` : 'Der erste Großangriff auf den anliegenden Helden geht in jedem Kampf daneben.', `Dabei bekommen alle Helden einen Schild, der ${a[0].n.replace(/^\+/, '')} Schaden abfängt.`]; }
    if (x.rise) return [`Fällt einer deiner Helden, steht er einmal je Kampf mit ${pct(x.rise)} seines Lebens wieder auf.`];
    if (x.full) return ['Jede Fähigkeit deiner Helden wirkt sofort noch einmal.'];
    if (x.crown) return [`Jedes Gift deiner Helden macht ${FACH[1 + x.crown]} so viel Schaden.`];
    if (x.root) return ['Stechen Dornen einen Gegner, treffen sie auch alle Gegner direkt daneben.'];
    return [`Gibt dem anliegenden Helden ${und(Object.keys(x).filter(k => GIB[k]).map(k => GIB[k](k === 'def' ? zahl(x.def * s) : pr(x[k]))))}.`];
  };

  /* ---------- Kristallgrotte ---------- */
  const grotte = (f, a) => {
    const D = F[f.id], x = D.fx, s = AG.findStars(f), v0 = f.von || 0, pr = v => statt(pct(lv(v, s)), v0 && pct(lv(v, v0))), z = (v, e = q => String(q)) => statt(e(lv(v, s)), v0 && e(lv(v, v0))), n = i => { const y = a[i]; return statt(y.n.replace(/^[+−]/, ''), y.o && y.o.replace(/^[+−]/, '')); };
    const frueher = (wen, q) => { const w = lv(q, s); return `${wen} ${z(q)} ${w > 1 ? 'Sekunden' : 'Sekunde'} früher`; };
    const S = {
      f_quarzsplitter: () => `Die Fähigkeit des anliegenden Helden wirkt ${pr(x.amp)} stärker.`, f_grubenhacke: () => `Die Treffer des anliegenden Helden ignorieren ${pr(x.pierce)} der Rüstung.`, f_tropfstein: () => `Gibt dem anliegenden Helden ${pr(x.hpP)} mehr Leben.`,
      f_katzengold: () => `Gibt dem anliegenden Helden ${pr(x.crit)} Krit-Chance. Seine kritischen Treffer machen ${pr(x.critDmg)} mehr Schaden.`, f_geode: () => `Der anliegende Held beginnt jeden Kampf mit einem Schild, der ${n(0)} Schaden abfängt.`,
      f_spinnenseide: () => `Jeder Treffer des anliegenden Helden macht den Gegner für ${sek(String(Q.SLOW_T))} ${pr(x.slow)} langsamer.`, f_stimmgabel: () => frueher('Alle anliegenden Kristalle wirken', 1) + '.',
      f_klangschale: () => `Wirkt ein Kristall des anliegenden Helden, steigt sein Angriff um ${pr(x.tone)}${ENDE}.`, f_kristallkugel: () => frueher('Nutzt der anliegende Held seine Fähigkeit, wirken seine Kristalle', x.orb) + '.',
      f_prisma: () => 'Alle anliegenden Kristalle wirken jedes Mal doppelt.', f_wunschstern: () => 'Die Sternfelder anliegender Ausrüstung sind immer erfüllt, egal was daneben liegt.',
      f_kristallharfe: () => 'Nutzt der anliegende Held seine Fähigkeit, wirken alle seine Kristalle sofort.', f_diamantherz: () => 'Alle Schilde des anliegenden Helden halten doppelt so viel aus.'
    }[f.id];
    if (S) return [S()];
    if (!D.kri) return [`Gibt dem anliegenden Helden ${und(Object.keys(x).filter(k => GIB[k]).map(k => GIB[k](pr(x[k]))))}.`];
    /* Kristalle: alle paar Sekunden, die Zahlen in der Reihenfolge von AG.zahlen */
    if (!x.amp && !x.fork) { const t = alle(String(AG.krSec(f.id, 0, s))), nur = Object.keys(x).length === 1 && { kshield: TAKT.schild, kheal: TAKT.heil, kmana: TAKT.mana }[Object.keys(x)[0]]; if (nur) return [`${nur(n(0), t)}.`, ...(x.kmana ? ['Damit setzt er seine Fähigkeit öfter ein.'] : [])]; }
    const K = ['zap', 'kshield', 'kheal', 'kmana', 'khaste', 'kice', 'kecho'].filter(k => x[k]), T = [], w = `Alle ${sek(String(AG.krSec(f.id, 0, s)))}`; let er = 0;
    const ist = { zap: i => `treffen Blitze zwei Gegner und machen je ${n(i)} Schaden`, kshield: i => `bekommt ${wer(er)} einen Schild, der ${n(i)} Schaden abfängt`, kheal: i => `wird ${wer(er)} um ${n(i)} Leben geheilt`, kmana: i => `bekommt ${wer(er)} ${n(i)} Mana`,
      khaste: i => `schlägt ${wer(er)} ${sek(String(Q.SUN_T))} lang ${n(i)} schneller zu`, kice: i => `friert ein Gegner für ${n(i)} Sekunden ein`, kecho: () => `lösen alle goldenen Sterne an anliegender Ausrüstung sofort ${s > 1 ? `${v0 ? `<b>${MAL[s]}</b>` : MAL[s]} ` : ''}aus` };
    K.forEach((k, i) => { T.push(`${i ? 'Dazu' : w} ${ist[k](i)}.`); if (!['zap', 'kice', 'kecho'].includes(k)) er = 1; });
    if (x.amp) T.push(`${er ? 'Seine Fähigkeit' : 'Die Fähigkeit des anliegenden Helden'} wirkt immer ${pr(x.amp)} stärker.`);
    if (x.fork) T.push(frueher('Alle anliegenden Kristalle wirken', 1) + '.');
    return T;
  };

  /* Zahl und Wort bleiben in einer Zeile */
  const fest = t => t.replace(/(\d(?:<\/b>)?) (?=Mana|Schaden|Leben|Angriff|Rüstung|Gegner|Felder)/g, `$1${NB}`);
  const FAM = id => AG.famsOf(id).map(q => AG.FAMS[q].name);
  R.fund = (f, o) => {
    const D = F[f.id], a = AG.zahlen(Object.assign({ s: 1 }, f), o), fam = FAM(f.id), art = [...fam, ...(D.glanz ? [AG.findKind(f.id)] : [])], S = D.wald ? wald(f, a) : grotte(f, a);
    /* Was seine Zahlen verbessert */
    const mehr = D.wald && !D.glanz && fam.length && (Object.keys(D.a).length || (D.je && D.je.fx) || D.fx.grow) ? `Für jedes anliegende ${fam.length > 1 ? `${fam[0]}- oder ${fam[1]}` : fam[0]}-Stück ${pct(AG.REL)} stärker.` : '';
    const d = D.wald ? D.glanz ? D.fx.lift ? '' : 'Wirkt überall im Rucksack.' : mehr : D.kri ? `Für jeden goldenen Stern daneben 1${NB}Sekunde schneller.` : '';
    return { art: art.length ? art.join(', ') : D.wald ? 'Fundstück' : AG.findKind(f.id), fam: fam.length > 0, t: fest(S.join(' ')), d, eine: 1 };
  };

  /* ---------- Ausrüstung ---------- */
  const SIE = R.SIE = new Set(['pippa', 'lyra', 'elowen', 'tilda', 'lumi', 'selene']);
  /* Fürwörter eines Helden: er, ihn, ihm, sein, seine, seinen */
  const pron = h => SIE.has(h) ? { er: 'sie', ihn: 'sie', ihm: 'ihr', sein: 'ihr' } : { er: 'er', ihn: 'ihn', ihm: 'ihm', sein: 'sein' };
  const WERT = { hp: n => `${n} Leben`, atk: n => `${n} Angriff`, def: n => `${n} Rüstung`, spd: n => `${n} mehr Tempo`, crit: n => `${n} Krit-Chance`, regen: (n, p) => `jede Sekunde ${n} ${p.sein}es Lebens zurück`, mana: n => `zu Kampfbeginn ${n} Mana` };
  const LAST = { hp: n => `${n} Leben`, atk: n => `${n} Angriff`, def: n => `${n} Rüstung`, spd: n => `${n} Tempo`, crit: n => `${n} Krit-Chance`, mana: n => `${n} Mana` };
  const KNIFF = {
    manaOnCast: (v, p) => `Nach jeder Fähigkeit bekommt ${p.er} ${v} Mana zurück.`, critHeal: (v, p) => `${gross(p.sein)}e kritischen Treffer heilen ${p.ihn} um ${pct(v)} des Schadens.`, critDmg: (v, p) => `${gross(p.sein)}e kritischen Treffer machen ${pct(v)} mehr Schaden.`,
    amp: (v, p) => `${gross(p.sein)}e Fähigkeit wirkt ${pct(v)} stärker.`, thorns: (v, p) => `Wer ${p.ihn} trifft, bekommt ${pct(v)} des Schadens zurück.`, startShield: (v, p) => `${gross(p.er)} beginnt jeden Kampf mit einem Schild in Höhe von ${pct(v)} ${p.sein}es Lebens.`,
    lowShield: (v, p) => `Fällt ${p.sein} Leben unter 30${NB}%, bekommt ${p.er} einmal je Kampf einen Schild in Höhe von ${pct(v)} ${p.sein}es Lebens.`, revive: (v, p) => `Fällt ${p.er}, steht ${p.er} einmal je Kampf mit ${pct(v)} Leben wieder auf.`, fullMana: (v, p) => `${gross(p.sein)}e erste Fähigkeit ist sofort bereit.`
  };
  /* Wo der Nachbar liegen soll */
  const MIT = { schwert: 'einem Talisman am Griff', dolch: 'einem Talisman am Griff', axt: 'einem Talisman am Griff', hammer: 'einem Talisman am Griff', zweihammer: 'einem Talisman am Griff', zweiaxt: 'einem Talisman am Griff', bogen: 'einem Talisman an der Sehne', schleuder: 'einem Talisman an der Schlinge',
    zauberstab: 'einem Talisman an der Spitze', stab: 'einem Talisman an der Spitze', schild: 'einer Rüstung an der Seite', buch: 'einer Waffe an der Seite', leuchte: 'einer Waffe an der Seite', helm: 'einer Rüstung darunter', armor: 'Schuhen darunter', boots: 'einem freien Feld daneben' };
  const ORD = { 2: 'zweite', 3: 'dritte', 4: 'vierte', 5: 'fünfte' }, hit = f => f.shot ? 'Schuss' : 'Treffer', schnell = v => v === 1 ? 'doppelt so schnell' : v === 2 ? 'dreimal so schnell' : `${pct(v)} schneller`;
  /* Was ein erfülltes Sternfeld bringt (Verb voran) · dahinter, was sich mit zweien ändert */
  const STERN = {
    nthCrit: f => `ist jeder ${ORD[f.n]} ${hit(f)} ein kritischer Treffer mit doppelter Kraft`, nthMana: f => `gibt jeder ${ORD[f.n]} Treffer ${f.v} Mana`, nthStun: f => `betäubt jeder ${ORD[f.n]} Treffer den Gegner für ${f.s} Sekunden`,
    nthBurn: [f => `setzt jeder ${ORD[f.n]} Treffer den Gegner in Brand`, f => `jeder ${ORD[f.n]} und noch heißer`], nthExtra: () => 'trifft jeder Schuss auch einen zweiten Gegner',
    nthPower: [f => `macht jeder ${ORD[f.n]} ${hit(f)} ${FACH[f.x]}en Schaden`, f => `jeder ${ORD[f.n]} ${FACH[f.x]}en`],
    lowCrit: (f, p) => `trifft ${p.er} Gegner unter halbem Leben immer kritisch und doppelt so hart`, castStun: (f, p) => `betäubt ${p.sein}e Fähigkeit den Gegner für ${f.s} Sekunden`, castBurn: (f, p) => `setzt ${p.sein}e Fähigkeit den Gegner in Brand`,
    castHealAll: [(f, p) => `heilt ${p.sein}e Fähigkeit alle Helden um ${pct(f.v)} ihres Lebens`, f => `um ${pct(f.v)}`], castMana: [(f, p) => `gibt ${p.sein}e Fähigkeit allen anderen Helden ${f.v} Mana`, f => `${f.v}`],
    castShield: (f, p) => `gibt ${p.sein}e Fähigkeit ${p.ihm} einen Schild in Höhe von ${pct(f.v)} ${p.sein}es Lebens`, firstCast: (f, p) => `wirkt ${p.sein}e erste Fähigkeit ${FACH[f.v + 1]}`, nthCast: (f, p) => `wirkt ${p.sein}e Fähigkeit ${pct(f.v)} stärker`,
    block: [(f, p) => `prallen alle ${f.every} Sekunden für ${f.dur} Sekunden alle Treffer an ${p.ihm} ab`, f => `für ${f.dur}`], riposte: (f, p) => `betäubt ${p.er} alle ${f.every} Sekunden einen Angreifer für ${f.s} Sekunden`,
    tickShield: (f, p) => `bekommt ${p.er} alle ${f.every} Sekunden einen Schild in Höhe von ${pct(f.v)} ${p.sein}es Lebens`, tickHeal: (f, p) => `wird ${p.er} alle ${f.every} Sekunden um ${pct(f.v)} ${p.sein}es Lebens geheilt`,
    tickMana: [(f, p) => `bekommt ${p.er} alle ${f.every} Sekunden ${f.v} Mana`, f => `${f.v}`], tickThorns: f => `trifft alle ${f.every} Sekunden ein Dornenstoß alle Gegner daneben`, lowHeal: (f, p) => `wird ${p.er} bei halbem Leben einmal je Kampf um ${pct(f.v)} geheilt`,
    castBack: (f, p) => `bekommt ${p.er} nach jeder Fähigkeit ${f.v} Mana zurück`, lowPhase: [(f, p) => `ist ${p.er} bei halbem Leben einmal je Kampf für ${f.s} Sekunden unverwundbar`, f => `für ${f.s}`], killHeal: (f, p) => `heilt ${p.ihn} jeder Gegner, den ${p.er} besiegt, um ${pct(f.v)} ${p.sein}es Lebens`,
    critHaste: (f, p) => `schlägt ${p.er} nach jedem kritischen Treffer ${f.dur} Sekunden lang ${schnell(f.v)} zu`, nthDodge: [(f, p) => `weicht ${p.er} jedem ${ORD[f.n]}n Treffer aus`, f => `jedem ${ORD[f.n]}n`], heavyCut: [(f, p) => `sind schwere Treffer gegen ${p.ihn} ${pct(f.v)} schwächer`, f => `${pct(f.v)}`],
    startHaste: [(f, p) => `schlägt ${p.er} zu Kampfbeginn ${f.dur} Sekunden lang ${schnell(f.v)} zu`, f => `${f.dur} Sekunden lang ${schnell(f.v)}`]
  };
  const ZWEI = { trinket: 'mit zweien', armor: 'mit zweien', weapon: 'mit zweien', boots: 'mit zwei Paar', free: 'mit zweien' };
  const SUCHT = { trinket: 'von Waffen', armor: 'von Helmen und Schilden', weapon: 'von Büchern und Leuchten', boots: 'von Rüstungen' };
  const ART = { weapon: 'Waffe', helm: 'Helm', armor: 'Rüstung', boots: 'Schuhe', trinket: 'Talisman' }, NEBEN = { schild: 'Schild', buch: 'Buch', leuchte: 'Leuchte' };
  R.stern = (id, h) => { const Z = AG.STAR, n = Z.count(id), k = AG.pieceKind(id); if (!n) return ''; const f = Z.fx(id, 1), g = STERN[f.t], p = pron(h), eins = Array.isArray(g) ? g[0] : g; return `Mit ${MIT[k]} ${eins(f, p)}${n > 1 && Array.isArray(g) ? `, ${ZWEI[Z.SEEK[k]]} ${g[1](Z.fx(id, 2), p)}` : ''}.`; };
  R.art = (id, h) => { const I = AG.ITEMS[id]; return `${h ? `${AG.HEROES[h].name}s ` : ''}${ART[I.type] || NEBEN[I.kind] || 'Ausrüstung'}`; };
  R.zeug = (id, plus, h, sterne) => {
    const I = AG.ITEMS[id], p = pron(h), S = AG.itemStats({ id, plus: plus || 0 }), L = AG.Screens.loot, nm = h ? AG.HEROES[h].name : 'dem Träger', K = ['hp', 'atk', 'def', 'spd', 'crit', 'ls', 'regen', 'mana'].filter(k => I.stats[k]), n = k => L.fmt(k, Math.abs(S[k]), false).replace(' %', `${NB}%`);
    const plusW = K.filter(k => S[k] > 0 && k !== 'ls'), minus = K.filter(k => S[k] < 0), t = [plusW.length ? `Gibt ${nm} ${und(plusW.map(k => WERT[k](n(k), p)))}${minus.length ? `, kostet ${p.ihn} aber ${und(minus.map(k => LAST[k](n(k))))}` : ''}.` : minus.length ? `Kostet ${h ? nm : 'den Träger'} ${und(minus.map(k => LAST[k](n(k))))}.` : ''];
    if (S.ls > 0) t.push(`${gross(p.sein)}e Treffer heilen ${p.ihn} um ${n('ls')} des Schadens.`);
    Object.keys(I.perk || {}).forEach(k => t.push(KNIFF[k](I.perk[k], p)));
    const sucht = sterne && SUCHT[AG.STAR.SOUGHT(id)];
    return { art: R.art(id, h), t: fest(t.filter(Boolean).join(' ')), d: sterne ? R.stern(id, h) || (sucht ? `Passt zum Sternfeld ${sucht}.` : '') : '' };
  };

  /* ---------- Schlafende Stücke ---------- */
  /* n = AG.Expedition.need: der kürzeste Satz, warum es gerade nichts tut */
  R.fehlt = (h, da) => `${AG.HEROES[h].name} ${da ? 'auf dem Feld steht' : 'in der Gruppe ist'}`;
  R.schlaf = n => {
    const t = n.t, nah = /^(direkt|links) daneben (.*)/.exec(t), bei = /^ein Stück, das bei (.*) wirkt$/.exec(t), gift = /^ein Stück, das für (.*) vergiftet$/.exec(t);
    return `Schläft: ${n.art === 'erst' ? `${t}.` : bei ? `Kein Stück wirkt bei ${bei[1]}.` : gift ? gift[1] === 'dieselben Helden' ? 'Seine Helden vergiften noch niemanden.' : `${gift[1]} vergiftet noch niemanden.`
      : /ohne drei Sterne$/.test(t) ? 'Daneben ist nichts zu verstärken.' : /mit Uhr$/.test(t) ? 'Nichts daneben wirkt alle paar Sekunden.' : nah ? `${nah[1] === 'links' ? 'Links daneben' : 'Daneben'} fehlt ${nah[2]}.` : `Es fehlt ${t}.`}`; };
})();
