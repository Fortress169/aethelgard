/* Info-Fenster: Fund-Wahl, Kampf, Auswertung, Heldenblatt, Beute und Kodex erklären ein Stück überall mit denselben Bausteinen.
   Kopf: Bild, Name, eine kurze Zeile, rechts die Gesichter der Träger.
   Text: was es macht, in ganzen Sätzen, ohne Bilder und ohne Rechnen (js/regel.js). Im Laden steht derselbe Text im Holzrahmen (regelBox in js/screens/shop.js). */
(function () {
  const NB = '\u00a0', clean = s => String(s).replace(/\u00ad/g, '');
  const num = v => Math.abs(v) >= 9.95 ? '' + Math.round(v) : String(Math.round(v * 10) / 10).replace('.', ',');
  const pct = v => `${Math.abs(v) >= 0.0995 ? Math.round(v * 100) : String(Math.round(v * 1000) / 10).replace('.', ',')}${NB}%`;
  const ORD = { 2: 'zweiten', 3: 'dritten', 4: 'vierten', 5: 'fünften', 6: 'sechsten', 7: 'siebten', 8: 'achten' }, N = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'];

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

  /* ---------- Bausteine ---------- */
  const STAR_SVG = c => `<svg class="if-star${c ? ' ' + c : ''}" viewBox="0 0 24 24"><path d="M12 2.2l3 6.3 6.9.9-5.1 4.8 1.3 6.9L12 17.7l-6.1 3.4 1.3-6.9L2.1 9.4 9 8.5z"/></svg>`;
  const OK = '<svg viewBox="0 0 24 24"><path d="M4.5 12.8l5 5L19.5 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const NO = '<svg viewBox="0 0 24 24"><path d="M12 4v9.500" stroke="#fff" stroke-width="4.200" stroke-linecap="round"/><circle cx="12" cy="19.300" r="2.500" fill="#fff"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="4.200" stroke-linecap="round"/></svg>';
  const pic = icon => `<img src="${AG.iconSrc(icon)}" alt="" draggable="false">`;
  /* Name eines Stücks; lange nehmen ihre Kurzform („Glutherz“ statt „Glutherz des Hortdrachen“) */
  const name = (id, max = 19) => { const D = AG.pdef(id), n = clean(D.name); return n.length > max && D.short ? clean(D.short) : n; };
  /* Kopf: { id, name (sonst der des Stücks), p (Plus), s + up (Sterne, einer davon vom Feenstaub), line (HTML), who: [Helden], q: Bild geheim, end: Knopf ganz rechts (HTML) } */
  /* n Sterne, dazu einer aus dem Feenstaub (up) */
  const sterne = (n, up) => n + (up ? 1 : 0) > 0 ? `<span class="if-st">${STAR_SVG('').repeat(n)}${up ? STAR_SVG('up') : ''}</span>` : '';
  const head = o => {
    const D = AG.pdef(o.id), f = o.q ? [] : AG.famsOf(o.id), n = (o.s > 1 || o.up ? o.s : 0) + (o.up ? 1 : 0), who = o.who || [], nm = `${clean(o.name || name(o.id))}${o.p ? ` +${o.p}` : ''}`;
    const eng = nm.length * 9.9 + (n ? 6 + 15 * n : 0) > (/if-do/.test(o.end) ? 131 : who.length > 3 ? 180 : who.length > 2 ? 192 : who.length > 1 ? 184 : 205);   // langer Name neben Sternen und Gesichtern
    return `<div class="if-h" style="--c:${AG.pcolor(o.id)};${o.q ? '' : AG.famVars(o.id)}"><span class="if-pic${o.q ? ' q' : ''}">${o.q ? '<b>?</b>' : pic(D.icon)}${f.map((x, i) => `<em class="${i ? 'r' : ''}" style="--c:${AG.FAMS[x].col}">${AG.famSvg(x)}</em>`).join('')}</span>`
      + `<div class="if-n"><div${eng ? ' class="eng"' : ''}><b>${nm}</b>${sterne(n - (o.up ? 1 : 0), o.up)}</div>${o.line ? `<div class="if-u">${o.line}</div>` : ''}</div>`
      + ends(`${who.length ? `<span class="if-who${who.length > 2 ? ` many m${who.length}` : ''}">${who.map(h => `<i style="--c:${AG.HEROES[h].color}">${AG.face(h)}</i>`).join('')}</span>` : '<span></span>'}`, o.end) + '</div>';
  };
  const ends = (who, end) => end ? `<span class="if-end">${who}${end}</span>` : who;
  /* Eine Aussage als Überschrift, darunter klein, was dazugehört */
  const say = (n, t, cls = '') => `<div class="if-c one${cls ? ' ' + cls : ''}"><div><b>${n}</b>${t ? `<small>${t}</small>` : ''}</div></div>`;
  /* Was ein Stück macht, in ganzen Sätzen. o = { t, d } aus AG.Regel.fund oder AG.Regel.zeug */
  const regel = o => `<div class="rt"><p>${o.t}</p>${o.d ? `<p class="rg-d">${o.d}</p>` : ''}</div>`;
  /* In einem Feld mit fester Höhe: die Schrift so groß, wie der Text es zulässt (von bis Pixel). → die Größe */
  const passt = (box, von, bis) => { const n = box && box.querySelector('.rt'); let f = von; if (n) while (n.style.setProperty('--t', `${f}px`), n.scrollHeight > n.clientHeight + 0.5 && f > bis) f -= 0.5; return f; };
  /* Kodex: drei gleich breite Knöpfe für ein, zwei und drei Sterne. Der Text darüber zeigt dann, was es damit macht */
  const stufen = s => `<div class="if-s">${[1, 2, 3].map(n => `<button class="${n === s ? 'on' : ''}" data-st="${n}" aria-pressed="${n === s}" aria-label="Mit ${n === 1 ? 'einem Stern' : `${N[n]} Sternen`}"><span class="if-st">${STAR_SVG().repeat(n)}</span></button>`).join('')}</div>`;
  /* Bild links in der Zeile. s: 'ok' Haken · 'no' es fehlt (Umriss) · 'of' blass, ohne Urteil · 'add' goldenes Plus. free: ein leeres Feld; g: Zeichen als SVG */
  const slot = ({ s, icon, free, g }) => `<i class="if-p ${s}${free ? ' free' : ''}">${free ? '' : g || pic(icon)}${s === 'of' ? '' : `<u>${s === 'ok' ? OK : s === 'add' ? PLUS : NO}</u>`}</i>`;
  /* Zeile: state 'on' grün · 'no' blass mit rotem Fehlt · 'of' blass · 'gold' · slots: Bilder · a: oben fett · b: darunter ([Wort, Text] oder HTML) · go: wohin ein Tipp führt */
  const row = ({ state, slots, a, b, go, cls = '' }) => `<div class="if-r ${state}${slots.length > 1 ? ' two' : ''}${cls ? ' ' + cls : ''}"${go ? ` data-go="${go}"` : ''}><span class="if-ps">${slots.map(slot).join('')}</span><span class="if-t"><b>${a}</b>${b ? `<small>${Array.isArray(b) ? `<b>${b[0]}:</b> ${b[1]}` : b}</small>` : ''}</span></div>`;
  /* Was für ein Stück ist das? So heißt es auch, wenn ein Sternfeld danach sucht */
  const kind = id => { const k = AG.pieceKind(id), K = AG.KINDS[k]; return K ? (K.name === AG.pdef(id).name && K.h === 2 ? 'Zweihandwaffe' : K.name) : { helm: 'Helm', armor: 'Rüstung', boots: 'Schuhe', trinket: 'Talisman' }[k]; };
  /* Stand der Sternfelder eines gepackten Stücks: erfüllt, durch den Wunschstern, hinter dem Rand, von welchem Stück (o = seine Nummer) */
  const spots = (k, r = AG.Expedition.run()) => { const E = AG.Expedition, it = E.packHas(k, r), id = E.piece(k, r).id, [W, H] = E.packSize(r), grid = E.packGrid(r), wish = E.wished(k, r, r.pack.it, grid);
    return E.starSpots(id, it.x, it.y, it.r).map(sp => { const out = sp.nx < 0 || sp.ny < 0 || sp.nx >= W || sp.ny >= H, o = out ? 0 : grid.get(sp.ny * W + sp.nx), real = E.starOk(id, sp, grid, r);
      return { ok: real || !!wish, wish: !real && !!wish, out, by: real && o ? E.piece(o, r).id : null, o }; }); };

  /* ---------- Blase (Kampf, Bilanz, Heldenblatt): derselbe Kopf, darunter eine Fläche ---------- */
  /* Fläche unter dem Kopf. cls 'on' = grün, 'off' = zählt gerade nicht */
  const body = (html, cls = '') => `<div class="if-b${cls ? ' ' + cls : ''}">${html}</div>`;
  /* Langer Name neben Sternen und vielen Gesichtern: erst rücken die Gesichter zusammen, dann wird der Name kleiner.
     Auch eine Zeile, die auf schmalen Schirmen nicht passt, wird kleiner. */
  const fit = t => { const h = t.querySelector('.if-h'), n = h.querySelector('.if-n'), d = n.firstElementChild, b = d.querySelector('b'), over = () => d.scrollWidth - n.clientWidth;
    d.classList.remove('eng'); if (over() > 0) h.classList.add('eng'); if (over() > 0) d.classList.add('eng');
    const w = over(); if (w > 0) b.style.setProperty('font-size', `${Math.max(11, 13.6 * (1 - (w + 1) / b.offsetWidth)).toFixed(2)}px`, 'important');
    const u = n.querySelector('.if-u'), x = u ? u.scrollWidth - n.clientWidth : 0; if (x > 0) u.style.fontSize = `${Math.max(12, 13.5 * (1 - (x + 1) / u.scrollWidth)).toFixed(2)}px`;
    const L = [...t.querySelectorAll('.if-t > b, .if-t > small')].filter(e => e.scrollWidth > e.clientWidth); if (!L.length) return;
    const f = L.map(e => parseFloat(getComputedStyle(e).fontSize) * (e.clientWidth - 1) / e.scrollWidth); L.forEach((e, i) => { e.style.fontSize = `${Math.max(11.5, f[i]).toFixed(2)}px`; }); };
  const open = (el, html) => { AG.UI.tip(el, html, 'if'); const t = AG.UI._tip.t; fit(t); t.style.setProperty('--c', t.querySelector('.if-h').style.getPropertyValue('--c')); return AG.UI._tip; };
  AG.Info = { spots, body, open, fit, kind, name, starLine, head, sterne, say, stufen, row, regel, passt, clean, N, num };
})();
