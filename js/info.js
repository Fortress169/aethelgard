/* Info-Fenster: Laden, Fund-Wahl, Kampf, Bilanz, Heldenblatt und Kodex erklären ein Stück überall mit denselben Bausteinen.
   Kopf: Bild, Name, eine kurze Zeile, rechts die Gesichter der Träger.
   Werte: eine helle Fläche mit großen Zahlen, darunter das Wort. Eine einzelne Wirkung steht als Überschrift da, darunter, wann sie gilt.
   Zeile: ob es gilt. Grün mit Haken und dem Bild des Nachbarn = aktiv. Blass mit rot gestricheltem Umriss und Ausrufezeichen = es fehlt etwas.
     Blass ohne Rot = noch nicht im Rucksack („Braucht: …“).
   Regeln für die Wörter: Was fehlt, heißt immer „Fehlt: …“, was gilt, „Aktiv: …“. */
(function () {
  const NB = '\u00a0', clean = s => String(s).replace(/\u00ad/g, '');
  const num = v => Math.abs(v) >= 9.95 ? '' + Math.round(v) : String(Math.round(v * 10) / 10).replace('.', ',');
  const pct = v => `${Math.abs(v) >= 0.0995 ? Math.round(v * 100) : String(Math.round(v * 1000) / 10).replace('.', ',')}${NB}%`, up = v => '+' + pct(v), add = v => '+' + Math.round(v);
  const ORD = { 2: 'zweiten', 3: 'dritten', 4: 'vierten', 5: 'fünften', 6: 'sechsten', 7: 'siebten', 8: 'achten' }, N = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'];
  const lv = (v, s) => Array.isArray(v) ? v[s - 1] : v * s;

  /* ---------- Fundstücke: die Wirkung als große Zahl ---------- */
  /* x = Wirkung (schon mit Verwandten), s = Sterne, o = Stand (n, gr, e, x2) → [Zahl, Wort, wann] oder [[Zahl, Wort], [Zahl, Wort], wann].
     Bei zweien steht „wann“ in der Zeile unter dem Namen. Kristalle: „wann“ sind ihre Sekunden (every). */
  const every = o => `alle ${o.e}${NB}Sekunden${o.x2 ? ' doppelt' : ''}`;
  const FIND = {
    f_wetzstein: (x, s) => [up(x.atkP * s), 'Angriff'],
    f_eschenzweig: (x, s) => [up(x.crit * s), 'Krit', x.crit * s > 1 ? `über ${pct(1)} treffen Krits härter` : ''],
    f_wolfsfaehrte: (x, s, o) => [up(x.pack * s * Math.max(1, o.n || 1)), 'Angriff', o.n > 1 ? `${pct(x.pack * s)} für jeden Helden, den sie stärkt` : 'je Held, den sie stärkt'],
    f_jagdhorn: (x, s) => [up(x.horn * s), 'Tempo', `${AG.FIND.HORN_T} Sekunden: am Start und je besiegtem Gegner`],
    f_baerenkralle: (x, s) => [up(x.critAtk * s), 'Angriff', 'mehr mit jedem kritischen Treffer'],
    f_natternzahn: (x, s) => [pct(x.critPoi * s), 'Gift', 'des Angriffs je Sekunde, durch Krits'],
    f_leitwolf: x => [[up(x.lead), 'Angriff'], [up(x.lead / 2), 'Tempo'], 'je besiegtem Gegner'],
    f_rindenstueck: (x, s) => [add(x.def * s), 'Rüstung'],
    f_runenstein: (x, s) => [up(x.hpP * s), 'Leben'],
    f_dornenranke: (x, s) => [pct(x.thorns * s), 'Schaden', 'geht an den Angreifer zurück'],
    f_moosherz: (x, s) => [pct(x.lowShield * s), 'Schild', `einmal unter ${pct(AG.FIND.LOW)} Leben`],
    f_klettenkranz: (x, s) => ['+' + num(x.hitDef * s), 'Rüstung', 'mehr mit jedem erlittenen Treffer'],
    f_schlehenzweig: (x, s) => [pct(x.shThorn * s), 'Schaden', 'aus jedem Schild, auf den nächsten Gegner'],
    f_urwurzel: x => [pct(x.root), 'Schaden', 'Dornen treffen auch Gegner daneben'],
    f_honigwabe: (x, s) => [up(x.healUp * s), 'Heilung', 'jede Heilung wirkt stärker'],
    f_keimling: (x, s, o) => o.gr != null ? [['+' + num(o.gr * (1 + AG.REL * (o.v || 0))) + NB + '%', 'Angriff'], ['+' + num(o.gr * (1 + AG.REL * (o.v || 0))) + NB + '%', 'Leben'], `wächst +${num(x.grow * s)}${NB}% je Sieg`]
      : [[`+${num(x.grow * s)}${NB}%`, 'Angriff je Sieg'], [`+${num(x.grow * s)}${NB}%`, 'Leben je Sieg'], 'wächst'],
    f_loewenzahn: (x, s) => [pct(x.castHeal * s), 'Heilung', 'für alle Träger, bei jeder Fähigkeit'],
    f_bienenkorb: (x, s) => [pct(x.bees * s), 'Schaden', 'aus jeder Heilung, durch Bienen'],
    f_wachssiegel: (x, s) => [pct(x.over * s), 'Schild', 'aus Heilung über das volle Leben hinaus'],
    f_bernsteintropfen: x => [pct(x.rise), 'Leben', 'steht damit einmal wieder auf'],
    f_mondsplitter: (x, s) => [add(x.mana[s - 1]), 'Mana', 'am Start und nach jeder Fähigkeit'],
    f_gluehglas: (x, s) => [up(x.spdP * s), 'Tempo'],
    f_waechterauge: (x, s) => [`${s}`, s > 1 ? 'Großangriffe' : 'Großangriff', `abgewehrt, ${s > 1 ? 'je' : 'dann'} ${pct(x.wardUp[0])} Schild für alle`],
    f_irrlicht: (x, s) => [pct(x.wisp * s), 'Schaden', 'auf drei Gegner, bei jeder Fähigkeit'],
    f_morgentau: (x, s) => [add(x.dew * s), 'Mana', 'für andere Träger, bei jeder Fähigkeit'],
    f_vollmond: x => ['2×', 'Fähigkeit', x.full > 1 ? `beim zweiten Mal ${pct(x.full - 1)} stärker` : 'jede wirkt zweimal'],
    f_leuchtpilz: (x, s) => [pct(x.regen * s), 'Heilung', 'jede Sekunde'],
    f_fliegenpilz: (x, s) => [pct(x.poi * s), 'Gift', 'des Angriffs je Sekunde, durch Treffer'],
    f_nebelmorchel: (x, s) => [pct(x.poiCast * s), 'Gift', 'auf alle Gegner, bei jeder Fähigkeit'],
    f_sporenbeutel: (x, s) => [pct(x.spread[s - 1]), 'Gift', 'springt von Besiegten auf zwei andere'],
    f_hexenroehrling: (x, s) => [pct(x.poiHeal * s), 'Heilung', 'aus dem Schaden ihres Gifts'],
    f_kroetenkrone: x => [`${num(1 + x.crown)}×`, 'Gift', 'für ihre Träger'],
    f_feenstaub: () => ['+1', 'Stern', 'für berührte Fundstücke'],
    f_quarzsplitter: (x, s) => [up(x.amp * s), 'Wirkung', 'für jede Fähigkeit'],
    f_grubenhacke: (x, s) => [pct(x.pierce[s - 1]), 'Rüstung', 'wird bei jedem Treffer ignoriert'],
    f_tropfstein: (x, s) => [up(x.hpP * s), 'Leben'],
    f_katzengold: (x, s) => [[up(x.crit * s), 'Krit'], [up(x.critDmg * s), 'Krit-Schaden']],
    f_geode: (x, s) => [pct(x.startShield * s), 'Schild', 'zu Kampfbeginn'],
    f_spinnenseide: (x, s) => ['−' + pct(x.slow[s - 1]), 'Tempo', 'für getroffene Gegner'],
    f_blitzkristall: (x, s, o) => [pct(x.zap * s), 'Schaden', `auf zwei Gegner, ${every(o)}`],
    f_bergkristall: (x, s, o) => [pct(x.kshield * s), 'Schild', every(o)],
    f_rosenquarz: (x, s, o) => [pct(x.kheal * s), 'Heilung', every(o)],
    f_saphir: (x, s, o) => [add(x.kmana * s), 'Mana', every(o)],
    f_sonnenstein: (x, s, o) => [up(x.khaste * s), 'Tempo', `${AG.FIND.SUN_T} Sekunden lang, ${every(o)}`],
    f_eiskristall: (x, s, o) => [num(x.kice[s - 1]) + NB + 's', 'Eis', `auf einen Gegner, ${every(o)}`],
    f_echokristall: (x, s, o) => [`${s}×`, 'auslösen', `goldene Sternfelder, ${every(o)}`],
    f_stimmgabel: (x, s) => [`−${s}`, s > 1 ? 'Sekunden' : 'Sekunde', 'Aufladen für berührte Kristalle'],
    f_klangschale: (x, s) => [up(x.tone * s), 'Angriff', 'mehr mit jeder Entladung'],
    f_kristallkugel: (x, s) => [`−${x.orb * s}`, 'Sekunden', 'Aufladen, bei jeder Fähigkeit'],
    f_prisma: () => ['2×', 'Entladung', 'für berührte Kristalle'],
    f_wunschstern: () => ['Nur', 'goldene Sterne', 'für berührte Stücke'],
    f_kristallharfe: () => ['Entlädt', 'Kristalle', 'bei jeder Fähigkeit, höchstens alle 3 Sekunden'],
    f_diamantherz: x => [`${num(1 + x.hold)}×`, 'Schild', 'jeder Schild hält mehr aus'],
    f_reisszahn: (x, s, o) => o.n ? [up((x.atkP + x.pack * o.n) * s), 'Angriff', `${pct(x.pack * s)} davon je Held, den er stärkt`] : [[up(x.atkP * s), 'Angriff'], [up(x.pack * s), 'je Held']],
    f_dornenrinde: (x, s) => [[add(x.def * s), 'Rüstung'], [pct(x.thorns * s), 'Schaden zurück']],
    f_honigpilz: (x, s) => [[pct(x.regen * s), 'Heilung je Sekunde'], [up(x.healUp * s), 'stärkere Heilung']],
    f_mondlaterne: (x, s) => [[add(x.mana[s - 1]), 'Mana je Fähigkeit'], [up(x.spdP * s), 'Tempo']],
    f_giftpfeil: (x, s) => [[up(x.crit * s), 'Krit'], [pct(x.poi * s), 'Gift je Sekunde']],
    f_stachelwabe: (x, s) => [[pct(x.thorns * s), 'Schaden zurück'], [pct(x.bees * s), 'Bienen je Heilung']],
    f_sternenhorn: (x, s) => [[up(x.horn * s), `Tempo, ${AG.FIND.HORN_T} Sekunden`], [add(x.dew * s), 'Mana für andere']],
    f_frostblitz: (x, s, o) => [[pct(x.zap * s), 'auf zwei Gegner'], [num(x.kice[s - 1]) + NB + 's', 'Eis auf einen'], every(o)],
    f_lebenskristall: (x, s, o) => [[pct(x.kshield * s), 'Schild'], [pct(x.kheal * s), 'Heilung'], every(o)],
    f_sternsaphir: (x, s, o) => [[add(x.kmana * s), 'Mana'], [up(x.amp * s), 'Fähigkeiten'], every(o)],
    f_singkristall: (x, s, o) => [[`${s}×`, 'goldene Sterne'], [`−${s}${NB}s`, 'Kristalle daneben'], every(o)]
  };
  /* Fundstück f = { id, s, v, n, gr, e, x2 } → { cols: [[Zahl, Wort]], t: wann } */
  const find = f => {
    const F = AG.FINDS[f.id], o = F.kri && f.e == null ? Object.assign({}, f, { e: AG.krSec(f.id, 0, f.s) }) : f, a = FIND[f.id](AG.findAt(f).fx, AG.findStars(f), o);
    return Array.isArray(a[0]) ? { cols: a.filter(Array.isArray), t: a.find(x => typeof x === 'string') || '' } : { cols: [[a[0], a[1]]], t: a[2] || '' };
  };

  /* ---------- Sternfelder ---------- */
  /* → [groß, wann, in einer Zeile (sonst beides hintereinander), knapper für Stücke mit zwei Sternfeldern] */
  const hit = p => p.shot ? 'Schuss' : 'Treffer', nth = p => `bei jedem ${ORD[p.n]} ${hit(p)}`, no = p => `bei jedem ${p.n}. ${hit(p)}`, sec = n => `${n}${NB}Sekunden`;
  const STAR = {
    nthCrit: p => [`${p.x || 1}×${NB}Krit`, nth(p)],
    nthMana: p => [`+${p.v}${NB}Mana`, nth(p)],
    nthStun: p => [`${p.s}${NB}s${NB}Betäubung`, nth(p), `${p.s}${NB}s betäubt ${nth(p)}`],
    nthBurn: p => [`${p.dur}${NB}s${NB}Feuer`, nth(p), 0, `${p.dur}${NB}s Feuer ${no(p)}`],
    nthExtra: () => ['2 Ziele', 'mit jedem Schuss'],
    nthPower: p => [`${p.x}×${NB}Schaden`, nth(p), 0, `${p.x}× Schaden ${no(p)}`],
    lowCrit: p => [`${p.x || 1}×${NB}Krit`, 'gegen Ziele unter halbem Leben', `${p.x || 1}× Krit bei Zielen unter halbem Leben`],
    castStun: p => [`${p.s}${NB}s${NB}Betäubung`, 'nach jeder Fähigkeit', `${p.s}${NB}s betäubt nach jeder Fähigkeit`],
    castBurn: p => [`${p.dur}${NB}s${NB}Feuer`, 'nach jeder Fähigkeit'],
    castHealAll: p => [`${pct(p.v)}${NB}Heilung`, 'für alle bei jeder Fähigkeit', 0, `Fähigkeiten heilen alle um ${pct(p.v)}`],
    castMana: p => [`+${p.v}${NB}Mana`, 'für Verbündete bei jeder Fähigkeit', 0, `+${p.v} Mana für alle je Fähigkeit`],
    castShield: p => [`${pct(p.v)}${NB}Schild`, 'bei jeder Fähigkeit'],
    firstCast: p => [`${p.v + 1}×${NB}Wirkung`, 'bei der ersten Fähigkeit'],
    nthCast: p => [`+${pct(p.v)}${NB}Wirkung`, 'bei jeder Fähigkeit'],
    block: p => [`${p.dur}${NB}s${NB}unverwundbar`, `alle ${sec(p.every)}`, 0, `Alle ${p.every}${NB}s: ${p.dur}${NB}s unverwundbar`],
    riposte: p => [`${p.s}${NB}s${NB}Betäubung`, `für Angreifer, alle ${sec(p.every)}`, `Alle ${p.every}${NB}s: Angreifer ${p.s}${NB}s betäubt`],
    tickShield: p => [`${pct(p.v)}${NB}Schild`, `alle ${sec(p.every)}`],
    tickHeal: p => [`${pct(p.v)}${NB}Heilung`, `alle ${sec(p.every)}`],
    tickMana: p => [`+${p.v}${NB}Mana`, `alle ${sec(p.every)}`],
    tickThorns: p => ['Dornenstoß', `auf alle daneben, alle ${sec(p.every)}`, `Dornenstoß ringsum alle ${sec(p.every)}`],
    lowHeal: p => [`${pct(p.v)}${NB}Heilung`, 'einmal bei halbem Leben'],
    castBack: p => [`+${p.v}${NB}Mana`, 'nach jeder Fähigkeit'],
    lowPhase: p => [`${p.s}${NB}s${NB}unverwundbar`, 'einmal bei halbem Leben', 0, `Halbes Leben: ${p.s}${NB}s unverwundbar`],
    killHeal: p => [`${pct(p.v)}${NB}Heilung`, 'je besiegtem Gegner'],
    critHaste: p => [`${1 + p.v}×${NB}Tempo`, `${sec(p.dur)} nach jedem Krit`, `${1 + p.v}× Tempo ${p.dur}${NB}s lang nach jedem Krit`],
    nthDodge: p => ['Ausweichen', nth(p), 0, `Weicht jedem ${p.n}. Treffer aus`],
    heavyCut: p => [`−${pct(p.v)}${NB}Schaden`, `bei Treffern über ${pct(p.at)} Leben`, 0, `Harte Treffer: ${pct(p.v)} schwächer`],
    startHaste: p => [p.v >= 1 ? `${1 + p.v}×${NB}Tempo` : `+${pct(p.v)}${NB}Tempo`, `in den ersten ${sec(p.dur)}`, 0, `${1 + p.v}× Tempo, erste ${sec(p.dur)}`]
  };
  const star = (id, n) => { const f = AG.STAR.fx(id, n); return STAR[f.t](f); };
  const starLine = (id, n) => { const a = star(id, n); return AG.STAR.count(id) > 1 && a[3] || a[2] || `${a[0]} ${a[1]}`; };
  /* Was ein Sternfeld sucht, und wo: „Talisman“ + „am Griff“ (der Helm sucht sein zweites Stück daneben) */
  const place = (id, i) => { const k = AG.pieceKind(id); return k === 'helm' && i ? 'daneben' : clean(AG.STAR.WHERE[k]).replace(/^(freies Feld|\S+) /, ''); };
  const SEEK2 = { trinket: ['2 Talismane', 'zweiter Talisman', 'beide Talismane'], armor: ['2 Rüstungen', 'zweite Rüstung', 'beide Rüstungen'], weapon: ['2 Waffen', 'zweite Waffe', 'beide Waffen'],
    boots: ['2 Paar Schuhe', 'zweites Paar Schuhe', 'beide Paar Schuhe'], free: ['2 freie Felder', 'zweites freies Feld', 'beide Felder frei'] };

  /* ---------- Kniffe in Kurzform (Zeile unter dem Namen) ---------- */
  const PERK = {
    manaOnCast: v => `+${v} Mana nach jeder Fähigkeit`, critHeal: v => `Krits heilen ${pct(v)} des Schadens`, critDmg: v => `Krits treffen ${pct(v)} härter`,
    amp: v => `Fähigkeiten wirken ${pct(v)} stärker`, thorns: v => `Wirft ${pct(v)} des Schadens zurück`, startShield: v => `${pct(v)} Schild zu Kampfbeginn`,
    lowShield: v => `${pct(v)} Schild, einmal unter ${pct(0.3)} Leben`, revive: v => `Steht einmal mit ${pct(v)} Leben auf`, fullMana: () => 'Erste Fähigkeit sofort bereit'
  };
  const perk = id => { const P = AG.ITEMS[id].perk; return P ? Object.keys(P).filter(k => PERK[k]).map(k => PERK[k](P[k])).join(' · ') : ''; };

  /* ---------- Bausteine ---------- */
  const STAR_SVG = c => `<svg class="if-star${c ? ' ' + c : ''}" viewBox="0 0 24 24"><path d="M12 2.2l3 6.3 6.9.9-5.1 4.8 1.3 6.9L12 17.7l-6.1 3.4 1.3-6.9L2.1 9.4 9 8.5z"/></svg>`;
  const OK = '<svg viewBox="0 0 24 24"><path d="M4.5 12.8l5 5L19.5 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const NO = '<svg viewBox="0 0 24 24"><path d="M12 4v9.500" stroke="#fff" stroke-width="4.200" stroke-linecap="round"/><circle cx="12" cy="19.300" r="2.500" fill="#fff"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="4.200" stroke-linecap="round"/></svg>';
  const pic = icon => `<img src="${AG.iconSrc(icon)}" alt="" draggable="false">`;
  /* Name eines Stücks; lange nehmen ihre Kurzform („Glutherz“ statt „Glutherz des Hortdrachen“) */
  const name = (id, max = 19) => { const D = AG.pdef(id), n = clean(D.name); return n.length > max && D.short ? clean(D.short) : n; };
  /* Kopf: { id, name (sonst der des Stücks), p (Plus), s + up (Sterne, einer davon vom Feenstaub), line (HTML), who: [Helden], q: Bild geheim } */
  const head = o => {
    const D = AG.pdef(o.id), f = o.q ? [] : AG.famsOf(o.id), n = (o.s > 1 || o.up ? o.s : 0) + (o.up ? 1 : 0), who = o.who || [], nm = `${clean(o.name || name(o.id))}${o.p ? ` +${o.p}` : ''}`;
    const eng = nm.length * 9.9 + (n ? 6 + 15 * n : 0) > (who.length > 3 ? 180 : who.length > 2 ? 192 : who.length > 1 ? 184 : 205);   // langer Name neben Sternen und Gesichtern
    return `<div class="if-h" style="--c:${AG.pcolor(o.id)};${o.q ? '' : AG.famVars(o.id)}"><span class="if-pic${o.q ? ' q' : ''}">${o.q ? '<b>?</b>' : pic(D.icon)}${f.map((x, i) => `<em class="${i ? 'r' : ''}" style="--c:${AG.FAMS[x].col}">${AG.famSvg(x)}</em>`).join('')}</span>`
      + `<div class="if-n"><div${eng ? ' class="eng"' : ''}><b>${nm}</b>${n ? `<span class="if-st">${Array.from({ length: n }, (_, i) => STAR_SVG(o.up && i === n - 1 ? 'up' : '')).join('')}</span>` : ''}</div>${o.line ? `<div class="if-u">${o.line}</div>` : ''}</div>`
      + `${who.length ? `<span class="if-who${who.length > 2 ? ` many m${who.length}` : ''}">${who.map(h => `<i style="--c:${AG.HEROES[h].color}">${AG.face(h)}</i>`).join('')}</span>` : '<span></span>'}</div>`;
  };
  /* Kopf einer Familie: statt des Bildes ihr Zeichen */
  const famHead = (f, line) => `<div class="if-h" style="--c:${AG.FAMS[f].col}"><span class="if-pic fam">${AG.famSvg(f)}</span><div class="if-n"><div><b>Familie ${AG.FAMS[f].name}</b></div><div class="if-u">${line}</div></div><span></span></div>`;
  /* Werte: [[Zahl, Wort]]; eine einzelne mit t wird zur Überschrift */
  const cols = (list, cls = '') => `<div class="if-c${cls ? ' ' + cls : ''}" style="--n:${list.length}">${list.map(([n, w]) => `<div class="${/^−/.test(n) && cls !== 'big' ? 'neg' : ''}"><b>${n}</b><small>${w}</small></div>`).join('')}</div>`;
  const say = (n, t, cls = '') => `<div class="if-c one${cls ? ' ' + cls : ''}"><div><b>${n}</b>${t ? `<small>${t}</small>` : ''}</div></div>`;
  /* Fundstück: eine Wirkung als Überschrift, zwei als Spalten */
  const effect = (f, cls) => { const b = find(f); return b.cols.length > 1 ? cols(b.cols, cls) : say(b.cols[0].join(' '), b.t, cls); };
  const how = f => { const b = find(f); return b.cols.length > 1 ? b.t : ''; };
  /* Zeile unter dem Namen eines Fundstücks: seine Art, dazu wann es wirkt (few: wenig Platz neben den Gesichtern) */
  const line = (f, few) => { const art = AG.famText(f.id), t = how(f); return !t ? art : few || art.length + t.length > 32 ? t.replace(/^./, c => c.toUpperCase()) : `${art} · ${t}`; };
  /* Zwei gleich breite Felder: was es mit zwei und mit drei Sternen bringt */
  const steps = id => { const at = s => find({ id, s }).cols, w = n => n + (/^−\d+$/.test(n) ? NB + 's' : /^\d+$/.test(n) ? '×' : '');
    return `<div class="if-s${at(3).length > 1 ? ' zwei' : ''}">${[2, 3].map(s => `<span><span class="if-st">${STAR_SVG().repeat(s)}</span><b>${at(s).map(c => w(c[0])).join(' · ')}</b></span>`).join('')}</div>`; };
  /* Werte eines Stücks als Spalten */
  const stats = (id, p, cls) => { const L = AG.Screens.loot, S = AG.itemStats({ id, plus: p || 0 }), l = L.stats(AG.ITEMS[id]).map(k => [L.fmt(k, S[k]), k === 'regen' ? 'Leben je Sekunde' : AG.STATS[k].name]); return l.length ? cols(l, cls) : ''; };
  /* Bild links in der Zeile. s: 'ok' Haken · 'no' es fehlt (Umriss) · 'of' blass, ohne Urteil · 'add' goldenes Plus. free: ein leeres Feld; g: Zeichen als SVG */
  const slot = ({ s, icon, free, g }) => `<i class="if-p ${s}${free ? ' free' : ''}">${free ? '' : g || pic(icon)}${s === 'of' ? '' : `<u>${s === 'ok' ? OK : s === 'add' ? PLUS : NO}</u>`}</i>`;
  /* Zeile: state 'on' grün · 'no' blass mit rotem Fehlt · 'of' blass · 'gold' · slots: Bilder · a: oben fett · b: darunter ([Wort, Text] oder HTML) · go: wohin ein Tipp führt */
  const row = ({ state, slots, a, b, go, cls = '' }) => `<div class="if-r ${state}${slots.length > 1 ? ' two' : ''}${cls ? ' ' + cls : ''}"${go ? ` data-go="${go}"` : ''}><span class="if-ps">${slots.map(slot).join('')}</span><span class="if-t"><b>${a}</b>${b ? `<small>${Array.isArray(b) ? `<b>${b[0]}:</b> ${b[1]}` : b}</small>` : ''}</span></div>`;
  /* Zeile zum Sternfeld von Stück id. spots = seine Sternfelder: [{ ok, by: Sorte des Nachbarn (oder null), wish: durch den Wunschstern, out: hinter dem Rand }].
     mode 'of': noch nicht im Rucksack, 'off': zählt gerade nicht (Held fehlt, Seitentasche) – beides ohne Rot */
  const stars = (id, spots, mode, cls) => {
    const S = AG.STAR, n = S.count(id), k = AG.pieceKind(id), seek = S.SEEK[k], free = seek === 'free', got = mode === 'of' ? 0 : spots.filter(x => x.ok).length, pale = mode === 'of' || mode === 'off';
    const list = Array.from({ length: n }, (_, i) => mode !== 'of' && spots[i] || { ok: false });
    const slots = list.map(x => x.ok ? { s: pale ? 'of' : 'ok', free: free && !x.wish, icon: x.wish ? AG.FINDS.f_wunschstern.icon : x.by ? AG.pdef(x.by).icon : S.SEEK_ICON[seek] } : { s: pale ? 'of' : 'no', free, icon: S.SEEK_ICON[seek] });
    const wish = list.some(x => x.wish), one = n < 2, W2 = SEEK2[seek], miss = list.findIndex(x => !x.ok), at = place(id, Math.max(0, miss)), what = free ? 'freies Feld' : S.SEEK_NAME[seek];
    const word = mode === 'of' ? 'Braucht' : got === n ? (mode === 'off' ? 'Erfüllt' : 'Aktiv') : 'Fehlt';
    const text = got === n && n ? (wish ? 'durch den Wunschstern' : one ? free ? 'freies Feld daneben' : `${name(list[0].by)} ${at}` : W2[2])
      : one ? (list[0].out && !free && mode !== 'of' ? `Platz ${at}` : `${what} ${at}`)
      : got ? (k === 'helm' ? `${what} ${at}` : W2[1]) : W2[0] + (k === 'helm' ? '' : ` ${at}`);
    return row({ state: pale ? 'of' : got ? 'on' : 'no', slots, a: starLine(id, got), b: [word, text], cls: `${cls || ''}${got && got < n && !pale ? ' part' : ''}` });
  };
  /* Was für ein Stück ist das? So heißt es auch, wenn ein Sternfeld danach sucht */
  const kind = id => { const k = AG.pieceKind(id), K = AG.KINDS[k]; return K ? K.name : { helm: 'Helm', armor: 'Rüstung', boots: 'Schuhe', trinket: 'Talisman' }[k]; };
  /* So heißen die Fundstücke einer Familie: durch …, zwei …, neben anderen … */
  const KIN = { jagd: ['einen Jagdfund', 'Jagdfunde', 'Jagdfunden'], dorn: ['einen Dornfund', 'Dornfunde', 'Dornfunden'], bluete: ['eine Blüte', 'Blüten', 'Blüten'], mond: ['einen Mondfund', 'Mondfunde', 'Mondfunden'], pilz: ['einen Pilz', 'Pilze', 'Pilzen'] };
  /* Stand der Sternfelder eines gepackten Stücks für stars(): erfüllt, durch den Wunschstern, hinter dem Rand, von welchem Stück (o = seine Nummer) */
  const spots = (k, r = AG.Expedition.run()) => { const E = AG.Expedition, it = E.packHas(k, r), id = E.piece(k, r).id, [W, H] = E.packSize(), grid = E.packGrid(r), wish = E.wished(k, r, r.pack.it, grid);
    return E.starSpots(id, it.x, it.y, it.r).map(sp => { const out = sp.nx < 0 || sp.ny < 0 || sp.nx >= W || sp.ny >= H, o = out ? 0 : grid.get(sp.ny * W + sp.nx), real = E.starOk(id, sp, grid, r);
      return { ok: real || !!wish, wish: !real && !!wish, out, by: real && o ? E.piece(o, r).id : null, o }; }); };

  /* ---------- Blase (Kampf, Bilanz, Heldenblatt): derselbe Kopf, darunter eine Fläche ---------- */
  const mini = id => `<span class="if-mini"><img src="${AG.iconSrc(AG.pdef(id).icon)}" alt=""></span>`;
  /* Fläche unter dem Kopf. cls 'on' = grün, 'sum' = Ertrag der Bilanz, 'off' = zählt gerade nicht */
  const body = (html, cls = '') => `<div class="if-b${cls ? ' ' + cls : ''}">${html}</div>`;
  /* Eine Zeile Kleingedrucktes: Wirkung fett, dann wann sie gilt; n = wie oft ausgelöst */
  const foot = (n, t, c, pic = '') => `<p>${pic}<b>${n}</b>${t ? ' ' + t : ''}${c ? `<small>${c}</small>` : ''}</p>`;
  const starFoot = (id, n, c) => { const a = star(id, n); return foot(a[0], a[1], c); };
  const findFoot = (f, c, pic) => { const b = find(f); return foot(b.cols.map(x => x.join(' ')).join(', ') + (b.t && b.cols.length > 1 ? ',' : ''), b.t, c, pic); };
  /* Langer Name neben Sternen und vielen Gesichtern: erst rücken die Gesichter zusammen, dann wird der Name kleiner */
  const fit = t => { const h = t.querySelector('.if-h'), n = h.querySelector('.if-n'), d = n.firstElementChild, b = d.querySelector('b'), over = () => d.scrollWidth - n.clientWidth;
    d.classList.remove('eng'); if (over() > 0) h.classList.add('eng'); if (over() > 0) d.classList.add('eng');
    const w = over(); if (w > 0) b.style.setProperty('font-size', `${Math.max(11, 13.6 * (1 - (w + 1) / b.offsetWidth)).toFixed(2)}px`, 'important');
    const u = n.querySelector('.if-u'), x = u ? u.scrollWidth - n.clientWidth : 0; if (x > 0) u.style.fontSize = `${Math.max(12, 13.5 * (1 - (x + 1) / u.scrollWidth)).toFixed(2)}px`; };
  const open = (el, html) => { AG.UI.tip(el, html, 'if'); const t = AG.UI._tip.t; fit(t); t.style.setProperty('--c', t.querySelector('.if-h').style.getPropertyValue('--c')); return AG.UI._tip; };
  AG.Info = { spots, mini, body, foot, starFoot, findFoot, open, fit, kind, name, KIN, find, star, starLine, perk, head, famHead, cols, say, effect, how, line, steps, stats, row, stars, place, clean, N, pct };
})();
