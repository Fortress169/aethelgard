/* Der Helden-Bildschirm: Figur auf dem Sockel, Ausrüstung links und rechts (farbig = gepackt und wirkt, grau = nicht im Rucksack),
   darunter die Fundstücke, die für den Helden wirken, seine Werte (grün = was der Rucksack dazu bringt) und seine Fähigkeiten.
   Er kommt im Kampf beim Antippen und im Laden beim Gedrückthalten eines Helden. Das Gegnerblatt trägt denselben Rahmen.

   AG.Held.open({ list, i, field, roles, bigs, foot, onClose })
     list:  [{ id, st, a, stats, pos, offer }]  a = Eintrag aus run.army (fehlt im Angebot) · stats = fertige Kampfwerte (sonst gerechnet)
            pos = AG.Sim.posInfo(…) oder null · bench = wartet auf der Bank · offer = Nummer im Angebot
     i:     welcher zuerst · field: wer auf dem Feld steht · roles, bigs: Rollen und Großangriffe, gegen die es gerade geht
     foot:  e => [{ t: Beschriftung, gold, off, run }]  Knöpfe unter dem Bild (jeder schließt das Fenster vorher)
   AG.Held.foe({ list, i, … })  siehe unten */
(function () {
  const NB = '\u00a0', img = (src, cls = '') => `<img${cls ? ` class="${cls}"` : ''} src="${src}" alt="" draggable="false">`;
  const OK = '<svg viewBox="0 0 24 24"><path d="M5 13l5 5 9-11"/></svg>', NO = '<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>';
  const STERN = '<svg viewBox="0 0 24 24"><path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.8 5.900 21.100l1.200-6.900-5-4.800 6.900-.900z"/></svg>';
  const SACK = '<svg class="sk" viewBox="0 0 24 24"><path fill-rule="evenodd" d="M8 6V5a4 4 0 0 1 8 0v1h1.500A2.500 2.500 0 0 1 20 8.500V19a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8.500A2.500 2.500 0 0 1 6.500 6zm2 0h4V5a2 2 0 0 0-4 0zm-3 7v4h10v-4z"/></svg>';
  const SILH = { helm: 'it-helmet', armor: 'it-armor', boots: 'it-boots', weapon: 'it-sword', offhand: 'it-shield', trinket: 'it-ring' };
  const pct = v => `${(Math.round(v * 1000) / 10).toString().replace('.', ',')}${NB}%`, komma = (v, d = 1) => v.toFixed(d).replace('.', ',');
  const zahl = n => Math.round(n).toString();

  /* ---------- Rahmen, für Helden und Gegner gleich ---------- */
  const kopf = (name, sub, nav) => `<div class="cb-h">${nav ? `<button class="cb-nv a" data-nv="-1" aria-label="Voriger"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><button class="cb-nv z" data-nv="1" aria-label="Nächster"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>` : ''}<b${name[2] > 14 ? ' class="eng"' : ''}>${name[0]}${name[1] || ''}</b><span>${sub}</span></div>`;
  const grund = () => { const r = AG.Expedition.run(), id = (AG.Battle.active() && AG.Battle.run && AG.Battle.run.region) || (r && r.region), B = AG.Screens.expedition.BG; return B[id] || B.fluesterwald; };
  const buehne = (fig, cls, innen) => `<div class="cb-s"><span class="bg" style="background-image:url(${grund()})"></span><span class="ray"></span><span class="vg"></span><span class="ped"></span>${img(fig, `fig ${cls}`.trim())}${innen}</div>`;
  const werte = L => `<div class="cb-v">${L.map(w => `<button data-w="${w.k}"${`${w.v}${w.d || ''}`.length > 8 ? ' class="eng"' : ''}>${AG.icon(w.ic)}<b>${w.v}${w.d ? `<i${w.d[0] === '−' ? ' class="neg"' : ''}>${w.d}</i>` : ''}</b><small>${w.n}</small></button>`).join('')}</div>`;
  const reihe = r => `<div class="${r.aus ? 'aus' : ''}${r.ja == null ? ' erst' : ''}"><i>${r.ic}</i><p><b>${r.n}</b>${r.t}${r.tip ? `<em>${r.tip}</em>` : ''}</p>${r.ja == null ? '' : `<u class="${r.ja ? 'j' : 'n'}">${r.ja ? OK : NO}</u>`}</div>`;
  const knoepfe = L => `<div class="cb-b${L.length < 2 ? ' one' : ''}">${L.map((b, i) => `<button class="${b.gold ? 'g' : ''}" data-b="${i}" ${AG.UI.no(b.off)}>${b.t}</button>`).join('')}</div>`;
  /* Blase zu einem Wert oder einem leeren Platz: Überschrift, darunter Zeilen [Wort, Wert, grün] */
  const blase = (el, titel, L) => AG.UI.tip(el, `<b>${titel}</b>${L.map(z => typeof z === 'string' ? `<p>${z}</p>` : `<span>${z[0]}<q${z[2] ? ` class="${z[2]}"` : ''}>${z[1]}</q></span>`).join('')}`, 'cb-t');

  /* Fenster öffnen und zwischen den Einträgen blättern. bau(e) → HTML, bind(el, e) hängt Tipps und Knöpfe an */
  const fenster = (list, i, bau, foot, bind, onClose, cls) => {
    let n = Math.max(0, i || 0);
    const s = AG.UI.sheet('<div class="cb-in"></div>', { center: true, bare: true, wrap: 'cb-wrap', cls: `cb ${cls}`, onClose: () => { AG.UI.untip(); onClose && onClose(); } });
    const box = s.el.querySelector('.cb-in');
    const zeig = dir => {
      const e = list[n], F = foot(e);
      AG.UI.untip();
      box.innerHTML = bau(e) + knoepfe(F); box.classList.toggle('vor', dir > 0); box.classList.toggle('rueck', dir < 0);
      box.querySelectorAll('[data-nv]').forEach(b => b.onclick = () => { n = (n + +b.dataset.nv + list.length) % list.length; zeig(+b.dataset.nv); });
      box.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { s.close(); const f = F[+b.dataset.b].run; f && f(); });
      bind(box, e);
    };
    zeig(0);
    return s;
  };

  /* Im laufenden Kampf: Leben (mit Schild) und Mana als Balken statt der Rucksack-Zeile, dazu, was gerade auf ihm liegt */
  const jetzt = n => { const w = v => `width:${Math.max(0, Math.min(100, v * 100)).toFixed(1)}%`, sh = Math.min(1, n.shield / n.maxHp);
    return `<div class="cb-l jetzt${n.maxMana ? '' : ' nur'}"><span class="hp">${AG.icon('i-heart')}<i><u style="${w(n.hp / n.maxHp)}"></u>${n.shield ? `<s style="${w(sh)}"></s>` : ''}<b>${zahl(n.hp)} / ${zahl(n.maxHp)}${n.shield ? ` <em>+${zahl(n.shield)}</em>` : ''}</b></i></span>
      ${n.maxMana ? `<span class="mp"><i><u style="${w(n.mana / n.maxMana)}"></u><b>Mana ${Math.min(100, Math.floor(n.mana / n.maxMana * 100))}${NB}%</b></i></span>` : ''}</div>`; };
  const zust = (n, sonst) => n && n.zust.length ? `<em class="zu">${n.zust.slice(0, 3).join(' · ')}</em>` : sonst;

  /* ---------- Held ---------- */
  /* Was seine Fähigkeit wirklich bringt: ein kurzer Satz mit der echten Zahl für seine jetzigen Werte (Formeln: js/battle-sim.js, P.skill) */
  const KANN = {
    barkwall: c => `Schützt sich mit ${c.g(c.hp * 0.25, 'Schild')}, Nachbarn mit etwas weniger.`,
    starfall: c => `Trifft das Ziel und alle Gegner daneben mit ${c.g(c.atk * 2.5, 'Schaden')}.`,
    spores: c => `Heilt die zwei am schwersten Verletzten um rund ${c.g(c.mean * 0.19 + c.atk * 1.5, 'Leben', c.mean * 0.19)}.`,
    whirl: c => `Trifft alle Gegner direkt neben sich mit ${c.g(c.atk * 1.5, 'Schaden')}.`,
    runebash: c => `Schützt sich mit ${c.g(c.hp * 0.2, 'Schild')} und betäubt alle Gegner neben sich.`,
    volley: c => `Drei Pfeile auf drei Gegner, jeder mit ${c.g(c.atk * 1.5, 'Schaden')}.`,
    salvo: c => `Fünf schnelle Bolzen auf ein Ziel, jeder mit ${c.g(c.atk * 0.75, 'Schaden')}.`,
    radiance: c => `Heilt alle Verbündeten um rund ${c.g(c.mean * 0.1 + c.atk * 1.1, 'Leben', c.mean * 0.1)}.`,
    moonbeam: c => `Trifft ein Ziel mit ${c.g(c.atk * 3, 'Schaden')} und betäubt es kurz.`,
    shadowstrike: c => `Springt zum schwächsten Gegner und trifft ihn mit ${c.g(c.atk * 2.3, 'Schaden')}.`
  };
  /* Stellung: wo er stehen will (im kleinen Brett golden) und was es bringt */
  const ORT = {
    tank: { t: 'In der vordersten Reihe: <strong>+20 % Leben</strong>, fängt Schaden der Nachbarn ab.', f: (x, y) => y === 0 },
    ranger: { t: 'In der hintersten Reihe: <strong>+15 % Angriff</strong>.', f: (x, y) => y === 2 },
    mage: { t: 'In der hintersten Reihe: <strong>+15 % Angriff</strong>.', f: (x, y) => y === 2 },
    assassin: { t: 'Ganz links oder ganz rechts: <strong>+15 % Krit</strong>.', f: (x, y) => x === 0 || x === 3 },
    support: { t: 'Neben Verbündeten: heilt und schützt sie <strong>30 % stärker</strong>.', f: (x, y) => (x === 1 || x === 2) && y === 1 }
  };
  const ANTWORT = {
    tank: 'Hält Rammbock, Meuchler und Strudel stand, tritt Fallen einfach los.',
    assassin: 'Jagt zuerst Gegner mit einer Rolle oder einem Großangriff.',
    ranger: 'Schießt zuerst auf Gegner, die aus der Ferne wirken, und sieht durch Tinte.',
    mage: 'Durchdringt den Schutz des Schildträgers, unterbricht den Priester.',
    support: 'Helden direkt daneben erleiden von Rollen-Angriffen nur halben Schaden.'
  };
  const brett = f => `<svg viewBox="0 0 34 26">${[0, 1, 2].map(y => [0, 1, 2, 3].map(x => `<rect x="${1 + x * 8.2}" y="${1 + y * 8.2}" width="7" height="7" rx="1.6" fill="${f(x, y) ? '#ffd25a' : 'rgba(255,240,205,.28)'}"/>`).join('')).join('')}</svg>`;

  /* Stand eines Helden: Werte mit und ohne Rucksack, seine Teile je Platz, die Fundstücke, die für ihn wirken */
  const stand = (e, field) => {
    const E = AG.Expedition, r = E.run(), id = e.id, daily = !!r.daily, auf = E.packOpen(r);
    const a = e.a || { u: -1, id, st: e.st, at: [0, 0] }, F = e.a ? field : [...field, a];
    const st = e.stats || E.unitStats(a, F), st0 = daily || !r.pack ? st : E.applyStats(AG.heroStats(id, a.st, null, []));
    const traegt = daily || !r.pack ? true : E.wearer(id, F) === a;
    const drin = r.pack ? new Set(r.pack.it.map(x => x.k)) : null, teile = {};
    if (daily) r.fix[id].items.forEach(x => { teile[AG.ITEMS[x.id].type] = { id: x.id, p: x.plus || 0, ok: true }; });
    else if (r.pack) (r.gear || []).filter(g => g.h === id).forEach(g => { const t = AG.ITEMS[g.id].type; if (!teile[t] || drin.has(g.k)) teile[t] = { k: g.k, id: g.id, p: g.p, g, drin: drin.has(g.k), ok: drin.has(g.k) && traegt }; });
    else AG.wornBy(id).forEach(x => { teile[x.slot] = { id: x.id, p: x.plus || 0, ok: true }; });
    const T = Object.values(teile);
    return { E, r, a, F, daily, auf, traegt, teile, n: T.length, gepackt: T.filter(t => t.drin).length, st, st0, lv: auf ? E.starLevels(r) : new Map(),
      finds: auf && traegt ? E.packBoosts(a, F, r) : [], p1: AG.statPower(id, st), p0: AG.statPower(id, st0) };
  };
  const doppelt = (Z, id) => { const w = Z.teile.weapon; return !!(w && !Z.teile.offhand && AG.twoHand(w.id)); };

  const platz = (Z, id, sl) => {
    const t = Z.teile[sl];
    if (!t && sl === 'offhand' && doppelt(Z, id)) { const w = Z.teile.weapon; return `<button class="cb-i zwei${w.ok ? '' : ' zu'}" data-sl="${sl}" style="--r:${AG.pcolor(w.id)}">${AG.icon(AG.pdef(w.id).icon)}</button>`; }
    if (!t) return `<button class="cb-i leer" data-sl="${sl}" aria-label="${AG.ITEM_TYPES[sl]}">${AG.icon(SILH[sl])}</button>`;
    const star = t.ok && t.k != null && Z.lv.get(t.k);
    return `<button class="cb-i${t.ok ? '' : ' zu'}" data-sl="${sl}" style="--r:${AG.pcolor(t.id)}" aria-label="${AG.Info.name(t.id, 99)}">${AG.icon(AG.pdef(t.id).icon)}${t.p ? `<s>+${t.p}</s>` : ''}${star ? `<u>${STERN}</u>` : ''}</button>`;
  };
  const fund = g => { const f = AG.famsOf(g.id)[0], F = AG.FINDS[g.id], c = f ? [AG.FAMS[f].col, AG.FAMS[f].bg] : F.kri ? ['#8f83dc', '#dcd7f7'] : F.glanz ? ['#d9a22c', '#f8e6ae'] : ['#86b05c', '#e2efcf'];
    return `<button data-f="${g.k}" data-id="${g.id}" style="--k:${c[0]};--g:${c[1]}" aria-label="${AG.Info.name(g.id, 99)}">${img(AG.iconSrc(F.icon))}</button>`; };

  const held = (e, o) => {
    const Z = stand(e, o.field), H = AG.HEROES[e.id], C = AG.COMBAT[e.id], N = e.now;
    if (N) { Z.st0 = N.w0 || Z.st; Z.st = Object.assign({}, Z.st, { hp: N.maxHp, atk: N.atk, def: N.def, spd: N.spd }); }   // grün und rot: was sich seit Kampfbeginn geändert hat
    const st = Z.st, A = AG.HERO_ANSWER[H.role], P = ORT[H.role];
    e._Z = Z;
    const diff = (k, m = 1) => { const v = Math.round(st[k] * m), d = v - Math.round(Z.st0[k] * m); return d ? `${d > 0 ? '+' : '−'}${Math.abs(d)}` : ''; };
    const gain = Math.round((Z.p1 / Z.p0 - 1) * 100), n = Z.finds.length;
    const links = !Z.auf ? '<q>Kampfkraft</q>' : `${SACK}<q>${!Z.gepackt ? 'Noch nichts gepackt' : Z.traegt ? `<b>${Z.gepackt} von ${Z.n}</b> Teilen gepackt` : e.bench ? 'Wirkt erst auf dem Feld' : 'Wirkt beim Stärkeren'}</q>`;
    const hier = [...A.roles.filter(x => o.roles.includes(x)).map(x => AG.roleIcon(x)), ...(A.bigs || []).filter(x => o.bigs.includes(x)).map(x => AG.bigIcon(x))].slice(0, 4);
    const amp = (1 + ((st.perks || {}).amp || 0)) * (st.rank >= 5 ? 1.4 : 1), hps = Z.F.map(x => x === Z.a ? st.hp : Z.E.unitStats(x, Z.F).hp);
    const c = { hp: st.hp, atk: st.atk, mean: hps.reduce((s, x) => s + x, 0) / Math.max(1, hps.length), g: (v, w, fest = 0) => `<strong>${zahl(fest + (v - fest) * amp)}${NB}${w}</strong>` };
    const titel = AG.titleOf(e.id), rolle = AG.ROLES[H.role];
    return `<div class="cb-r" style="--c:${H.color}">${kopf([H.name, `<i>${AG.icon('i-star').repeat(e.st)}</i>`, 0], zust(N, `${titel}${rolle && rolle !== titel ? ` · ${rolle}` : ''}`), o.list.length > 1)}
      ${buehne(`assets/units/${AG.skin(e.id)}_big.webp`, '', `<div class="cb-c l">${['helm', 'armor', 'boots'].map(s => platz(Z, e.id, s)).join('')}</div><div class="cb-c r">${['weapon', 'offhand', 'trinket'].map(s => platz(Z, e.id, s)).join('')}</div>
        ${Z.auf ? `<div class="cb-f${n > 9 ? ' zwei' : ''}" style="--n:${n > 9 ? Math.ceil(n / 2) : Math.max(n, 3)}">${n ? Z.finds.map(fund).join('') : '<span></span><span></span><span></span>'}</div>` : ''}`)}
      ${N ? jetzt(N) : `<div class="cb-l"><span>${links}</span><span class="p">${AG.icon('i-power')}<b>${zahl(Z.p1)}</b>${Z.auf && gain ? `<em${gain < 0 ? ' class="neg"' : ''}>${gain < 0 ? '−' : '+'}${Math.abs(gain)}${NB}%</em>` : ''}</span></div>`}
      ${werte([{ k: 'hp', ic: 'i-heart', v: zahl(st.hp), d: diff('hp'), n: 'Leben' }, { k: 'atk', ic: 'it-sword', v: zahl(st.atk), d: diff('atk'), n: 'Angriff' }, { k: 'def', ic: 'it-shield', v: zahl(st.def), d: diff('def'), n: 'Rüstung' }, { k: 'spd', ic: 'it-boots', v: zahl(st.spd * 100), d: diff('spd', 100), n: 'Tempo' }])}
      <div class="cb-k">${reihe({ ic: img(`assets/skills/${C.skill}.webp`), n: AG.SKILLS[C.skill].name, t: KANN[C.skill](c) })}
        ${reihe({ ic: brett(P.f), n: AG.Sim.posInfo(e.id, -1, -1, []).name, t: P.t.replace(/(\d) %/g, `$1${NB}%`), aus: e.pos && !e.pos.on, ja: e.pos ? e.pos.on : null })}
        ${reihe({ ic: hier.length ? `<span class="v${hier.length}">${hier.join('')}</span>` : AG.roleIcon(A.roles[0]), n: A.name, t: ANTWORT[H.role], aus: !hier.length, ja: !!hier.length })}</div></div>`;
  };

  /* Tipps auf Werte, Ausrüstung und Fundstücke */
  const tippHeld = (box, e) => {
    const Z = e._Z, IF = AG.Info, H = AG.HEROES[e.id], C = AG.COMBAT[e.id], st = Z.st, s0 = Z.st0, on = (q, f) => box.querySelectorAll(q).forEach(b => b.onclick = () => f(b));
    on('.cb-i', b => {
      const sl = b.dataset.sl, t = Z.teile[sl];
      if (!t) return blase(b, AG.ITEM_TYPES[sl], [sl === 'offhand' && doppelt(Z, e.id) ? `${IF.name(Z.teile.weapon.id, 99)} braucht beide Hände.` : `${H.name} trägt hier noch nichts.`]);
      // im Rucksack: dieselbe Blase wie überall im Kampf; sonst seine Werte und was fehlt
      IF.open(b, t.drin ? AG.Battle.gearHtml(t.g, t.ok) : IF.head({ id: t.id, p: t.p, who: [e.id], line: IF.perk(t.id) || IF.kind(t.id) })
        + IF.body(IF.stats(t.id, t.p) + (t.ok ? '' : IF.row({ state: 'no', slots: [{ s: 'no', g: SACK }], a: 'Wirkt noch nicht', b: ['Fehlt', 'Platz im Rucksack'] })), 'val'));
    });
    on('.cb-f button', b => { const k = +b.dataset.f, id = b.dataset.id, g = Z.finds.find(x => x.k === k && x.id === id);
      IF.open(b, AG.Battle.findHtml({ k, id, us: [{ kind: e.id, st: e.st }], hs: [Z.a], st: g }, true)); });
    on('.cb-v button', b => { const k = b.dataset.w, m = k === 'spd' ? 100 : 1, d = Math.round(st[k] * m) - Math.round(s0[k] * m), P = st.perks || {};
      const L = d ? [[e.now ? 'Zu Beginn des Kampfes' : 'Ohne Rucksack', zahl(s0[k] * m)], [e.now ? 'Seitdem' : 'Aus dem Rucksack', `${d > 0 ? '+' : '−'}${Math.abs(d)}`, d > 0 ? 'up' : 'neg']] : [];
      if (k === 'hp') { if (st.regen > 0) L.push(['Heilt sich je Sekunde', pct(st.regen)]); if (st.ls > 0) L.push(['Lebensraub', pct(st.ls)]); }
      if (k === 'atk') { L.push(['Reichweite', C.range > 1 ? `${C.range + (st.rank >= 3 && e.id === 'elowen' ? 1 : 0)} Felder` : 'direkt daneben'], ['Kritische Treffer', pct((C.crit || 0) + (st.crit || 0))]); }
      if (k === 'def') L.push(['Hält vom Schaden ab', pct(1 - 100 / (100 + 3 * st.def))]);
      if (k === 'spd') { L.push(['Schläge je Sekunde', komma(st.spd, 2)]); if (C.mana || C.skill) L.push(['Mana zu Beginn', zahl(Math.min((C.mana || 100) - 1, (C.startMana || 0) + (st.mana || 0) + Z.E.startMana()))], ['Fähigkeit bei', `${C.mana || 100} Mana`]); }
      blase(b, `${AG.STATS[k].name} ${zahl(st[k] * m)}`, L); });
  };

  /* ---------- Gegner ---------- */
  /* AG.Held.foe({ list, i }) · Eintrag: { name, sub, col, kind (Bild), cls, stats: { hp, atk, def, spd }, range, crit, rows: [{ ic, n, t, tip }] } */
  const KLEIN = new Set(['eiskobold', 'frostgeist', 'frostwolf', 'glitzerkralle', 'hortdrache', 'lavagolem', 'yeti']);   // ihr großes Bild ist kleiner als das vom Brett
  const seit = (e, k, m = 1) => { const w = e.now && e.now.w0, d = w ? Math.round(e.stats[k] * m) - Math.round(w[k] * m) : 0; return d ? `${d > 0 ? '+' : '−'}${Math.abs(d)}` : ''; };
  const gegner = (e, o) => { if (e.now) e.stats = { hp: e.now.maxHp, atk: e.now.atk, def: e.now.def, spd: e.now.spd };
    return `<div class="cb-r" style="--c:${e.col}">${kopf([e.name, '', e.name.length], zust(e.now, e.sub), o.list.length > 1)}
      ${buehne(`assets/units/${e.kind}_${KLEIN.has(e.kind) ? 'idle' : 'big'}.webp`, e.cls, '')}
      ${e.now ? jetzt(e.now) : ''}
      ${werte([{ k: 'hp', ic: 'i-heart', v: zahl(e.stats.hp), d: seit(e, 'hp'), n: 'Leben' }, { k: 'atk', ic: 'it-sword', v: zahl(e.stats.atk), d: seit(e, 'atk'), n: 'Angriff' }, { k: 'def', ic: 'it-shield', v: zahl(e.stats.def), d: seit(e, 'def'), n: 'Rüstung' }, { k: 'spd', ic: 'it-boots', v: zahl(e.stats.spd * 100), d: seit(e, 'spd', 100), n: 'Tempo' }])}
      <div class="cb-k">${e.rows.length ? e.rows.map(reihe).join('') : '<p class="leer">Keine besonderen Eigenschaften.</p>'}</div></div>`; };
  const tippGegner = (box, e) => box.querySelectorAll('.cb-v button').forEach(b => b.onclick = () => { const k = b.dataset.w, s = e.stats;
    blase(b, `${AG.STATS[k].name} ${zahl(s[k] * (k === 'spd' ? 100 : 1))}`, k === 'hp' ? ['So viel Schaden hält er aus.'] : k === 'atk' ? [['Reichweite', e.range > 1 ? `${e.range} Felder` : 'direkt daneben'], ...(e.crit ? [['Kritische Treffer', pct(e.crit)]] : [])]
      : k === 'def' ? [['Hält vom Schaden ab', pct(1 - 100 / (100 + 3 * s.def))]] : [['Schläge je Sekunde', komma(s.spd, 2)]]); });

  AG.Held = {
    kopf, grund,   // auch für die Auswertung (js/bilanz.js)
    open(o) { const p = Object.assign({ field: [], roles: [], bigs: [], i: 0 }, o); return fenster(p.list, p.i, e => held(e, p), p.foot, tippHeld, p.onClose, 'held'); },
    foe(o) { return fenster(o.list, o.i, e => gegner(e, o), e => [{ t: e.now ? 'Weiter kämpfen' : 'Schließen', gold: 1 }], tippGegner, o.onClose, 'foe'); }
  };
})();
