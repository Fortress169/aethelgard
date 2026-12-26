/* Bildergeschichten zu den Fundstücken: links ein Bild, was passiert, rechts eins, was das Teil dann macht, darunter eine echte Zahl.
   So steht es überall gleich: Wahl nach dem Kampf, Laden, Kampf, Bilanz, Heldenblatt, Kodex und Begegnungen.
   Niemand schreibt das von Hand: Es entsteht aus den Werten in js/forest.js und js/data.js, dadurch stimmt es immer mit dem Kampf überein.

     AG.szene(f, o)  f = Sorte oder Stand im Rucksack (Expedition.findState), f.von = Zahl der Sterne vorher (zeigt „26 → 52“)
                o.k = Nummer des Stücks im Rucksack: Dann zeigt es den Helden, für den es dort wirkt, und die Stücke daneben
                     o.hs = Helden, für die es wirkt (Einträge der Gruppe) · sonst sucht es sich den aus der Gruppe, dem es am meisten bringt       → { l, r: { h: Bild als HTML, c: Unterschrift, k: knappe Unterschrift }, v: [Wert, …], kl: Kleingedrucktes, p: Pause in Sekunden, pf: Pause durch Nachbarn kürzer }
     Wert = { ic: Bild, n: Zahl, w: Wort dahinter, k: Wort im schmalen Feld, u: Einheit, wenn mehrere nebeneinander stehen, o: Zahl vorher }
   Die Bilder sind Bühnen von 160 × 86 (unten geht es weiter, falls der Rahmen höher ist); css/szene.css stellt sie in jeder Größe auf. */
(function () {
  const Q = AG.FIND, F = AG.FINDS, NB = '\u00a0', W = 160;
  const komma = v => String(v).replace('.', ',');
  const zahl = v => v >= 9.95 ? '' + Math.round(v) : komma(Math.round(v * 10) / 10), pct = v => `${Math.abs(v) >= 0.0995 ? Math.round(v * 100) : komma(Math.round(v * 1000) / 10)}${NB}%`;
  const und = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} und ${L[L.length - 1]}`, gross = t => t.replace(/^./, c => c.toUpperCase());
  const sek = s => s === '1' ? 'jede Sekunde' : `alle ${s}${NB}Sekunden`;

  /* ---------- Bausteine der Bilder ---------- */
  const im = (src, st, cls) => `<img src="${src}"${cls ? ` class="${cls}"` : ''} style="${st}" alt="" draggable="false" decoding="sync">`;
  const UI = k => /^fx_/.test(k) ? `assets/fx/${k.slice(3)}.webp` : `assets/ui/${k}.webp`, FXB = k => `assets/fx/${k}.webp`, IT = id => AG.iconSrc(AG.pdef(id).icon);
  const px = v => `${Math.round(v * 10) / 10}px`, at = (x, y, h) => `left:${px(x)};top:${px(y)};height:${px(h)}`;
  /* Wo in den großen Figuren das Gesicht sitzt: [Breite zu Höhe, Gesicht von links, Gesicht von oben, Größe] */
  const KOPF = { bram: [.757, .52, .18, 1.05], pippa: [.497, .52, .2, 1], lyra: [.723, .64, .24, 1], kael: [.7, .5, .2, 1], borin: [.987, .54, .17, .95], elowen: [.643, .5, .18, 1], rhen: [1.036, .53, .3, .95], selene: [.613, .6, .24, 1], tilda: [.69, .55, .25, .98], lumi: [.859, .53, .19, 1.05],
    bram5: [.7, .47, .27, 1.2], pippa5: [.947, .42, .24, 1.2], lyra5: [1.247, .56, .2, 1.1], kael5: [1.215, .64, .2, .95], borin5: [.979, .56, .2, 1.05], elowen5: [1.172, .56, .24, 1.2], rhen5: [1.069, .58, .22, 1], selene5: [1.094, .58, .25, 1.15], tilda5: [1.228, .55, .14, 1.15], lumi5: [.967, .53, .2, 1.1],
    feind: [1.048, .5, .24, 1] };
  /* Figur so aufstellen, dass ihr Gesicht bei (x, y) ist; h = Höhe */
  const fig = (k, src, x, y, h, cls = '') => { const [ar, fx, fy, g] = KOPF[k] || [.7, .5, .2, 1], H = h * g; return im(src, `${at(x - fx * H * ar, y - fy * H, H)}`, cls); };
  const held = (c, x, y, h, cls) => { const id = AG.picSkin(c.id), k = KOPF[id] ? id : c.id; return fig(k, AG.unitSrc(k, 'big'), x, y, h, cls); };
  const feind = (x, y, h, cls) => fig('feind', AG.unitSrc('funkenkobold', 'big'), x, y, h, cls);
  const stein = (src, x, y, g, cls = '') => `<span class="st${cls ? ' ' + cls : ''}" style="left:${px(x)};top:${px(y)};width:${px(g)};height:${px(g)}">${src ? im(src, '') : ''}</span>`;
  /* Bis zu drei Stücke nebeneinander, mittig in einem Feld der Breite w */
  const steine = (ids, w, cls) => { const n = Math.min(3, ids.length, w < 60 ? 1 : w < 100 ? 2 : 3), g = n === 1 ? (w < 60 ? 40 : 58) : n === 2 ? (w < 100 ? 33 : 52) : 44, a = n === 3 ? 6 : w < 100 ? 6 : 12; return ids.slice(0, n).map((id, i) => stein(id && IT(id), (w - n * g - (n - 1) * a) / 2 + i * (g + a), 43 - g / 2, g, `${cls || ''}${id ? '' : ' frei'}`)).join(''); };
  const uhr = (s, x, y, g) => `<span class="uhr${g < 50 ? ' s' : ''}" style="left:${px(x - g / 2)};top:${px(y - g / 2)};width:${px(g)};height:${px(g)}">${AG.wannSvg('uhr')}<b>${s}${NB}Sek.</b></span>`;
  const knopf = (k, x, y, g) => `<span class="uhr kn" style="left:${px(x - g / 2)};top:${px(y - g / 2)};width:${px(g)};height:${px(g)};--g:${px(g * .56)}">${AG.wannSvg(k)}</span>`;
  /* Das Bild seiner Fähigkeit */
  const koennen = (c, x, y, g) => `<span class="st ko" style="left:${px(x)};top:${px(y)};width:${px(g)};height:${px(g)}">${im(`assets/skills/${AG.COMBAT[c.id].skill}.webp`, '')}</span>`;
  const huelle = (x, y, g) => `<span class="hu" style="left:${px(x - g / 2)};top:${px(y - g / 2)};width:${px(g)};height:${px(g)}"></span>`;
  /* Mehrere Bilder nebeneinander in einem Rahmen, getrennt durch eine goldene Linie. L = [Breite → HTML] */
  const teile = L => { const n = L.length, w = W / n; return L.map((f, i) => `<span class="pa${i ? ' li' : ''}" style="left:${px(i * w)};width:${px(w)}">${f(w)}</span>`).join(''); };

  /* ---------- Was passiert (links) ---------- */
  /* n = Name des Helden, s = Sekunden · c: Unterschrift, k: knapp, m: neben anderen Anlässen (groß), mk: ebenso knapp */
  const WANN = {
    uhr: { c: (n, s) => gross(sek(s)), k: (n, s) => gross(sek(s)), m: (n, s) => sek(s), mk: (n, s) => `alle ${s}${NB}Sek.`, b: (c, w, s) => uhr(s, w / 2, 43, w < 100 ? 56 : 68) },
    start: { c: () => 'Der Kampf beginnt', k: () => 'Kampf beginnt', m: () => 'der Kampf beginnt', mk: () => 'Kampfbeginn', b: (c, w) => w < 100 ? im(UI('ic_power'), at(w / 2 - 27, 16, 54)) : held(c, 38, 30, 118) + feind(120, 30, 102) + im(UI('ic_power'), at(57, 19, 48), 'o') },
    krit: { c: n => `${n} trifft kritisch`, k: n => `${n} trifft kritisch`, m: n => `${n} trifft kritisch`, mk: () => 'Krit', b: (c, w) => w < 100 ? feind(w / 2, 32, 118) + im(FXB('levelup'), at(w / 2 - 42, 4, 84), 'o') + im(FXB('slash'), at(w / 2 - 28, 15, 58), 'o') : held(c, 42, 30, 124) + feind(122, 32, 102) + im(FXB('levelup'), at(74, -3, 88), 'o') + im(FXB('slash'), at(90, 12, 58), 'o') },
    treffer: { c: n => `${n} trifft einen Gegner`, k: n => `${n} trifft`, m: n => `${n} trifft`, mk: () => 'Treffer', b: (c, w) => w < 100 ? feind(w / 2, 32, 118) + im(FXB('slash'), at(w / 2 - 32, 10, 66), 'o') : held(c, 42, 30, 124) + feind(122, 32, 102) + im(FXB('slash'), at(80, 6, 70), 'o') },
    faehig: { c: n => `${n}s Fähigkeit wirkt`, k: n => `${n}s Fähigkeit`, m: n => `${n}s Fähigkeit wirkt`, mk: () => 'Fähigkeit', b: (c, w) => w < 100 ? held(c, w / 2, 30, 128) + koennen(c, w - 40, 44, 36) : held(c, 46, 30, 128) + koennen(c, 88, 13, 60) },
    faellt: { c: () => 'Ein Gegner fällt', k: () => 'Ein Gegner fällt', m: () => 'ein Gegner fällt', mk: () => 'Gegner fällt', b: (c, w) => feind(w / 2, 36, 112, 'tot') + knopf('faellt', w / 2 + (w < 100 ? 20 : 44), 26, w < 100 ? 34 : 40) },
    heil: { c: n => `${n} wird geheilt`, k: n => `${n} wird geheilt`, m: n => `${n} wird geheilt`, mk: () => 'Heilung', b: (c, w) => geheilt(c, w) },
    gift: { c: n => `${n} vergiftet einen Gegner`, k: n => `${n} vergiftet`, m: n => `${n} vergiftet`, mk: () => 'Gift', b: (c, w) => w < 100 ? feind(w / 2, 32, 118, 'gift') + im(FXB('flask'), at(w / 2 - 38, 8, 46), 'o') : held(c, 42, 30, 124) + feind(122, 32, 102, 'gift') + im(FXB('flask'), at(62, 10, 54), 'o') },
    schild: { c: n => `${n} bekommt einen Schild`, k: n => `${n} bekommt Schild`, m: n => `${n} bekommt einen Schild`, mk: () => 'Schild', b: (c, w) => held(c, w / 2, 30, 128) + huelle(w / 2, 45, w < 100 ? 76 : 88) },
    getroffen: { c: n => `${n} wird getroffen`, k: n => `${n} wird getroffen`, m: n => `${n} wird getroffen`, mk: () => 'getroffen', b: (c, w) => w < 100 ? held(c, w / 2, 30, 128) + im(FXB('impact'), at(w / 2 - 38, 24, 62), 'o') : held(c, 42, 30, 124) + feind(122, 32, 102) + im(FXB('impact'), at(52, 9, 62), 'o') },
    nachbar: { c: () => 'Ein Fundstück daneben wirkt', k: () => 'Stück daneben wirkt', m: () => 'ein Fundstück daneben wirkt', mk: () => 'Nachbar wirkt', b: (c, w) => steine([c.nb[0] || 'f_giftphiole'], w, 'an') + (w < 100 ? '' : im(FXB('levelup'), at(6, 18, 50), 'o') + im(FXB('levelup'), at(104, 18, 50), 'o')) }
  };
  const geheilt = (c, w) => held(c, w / 2, 30, 128) + (w < 100 ? im(FXB('heal'), at(w / 2 - 44, -1, 88), 'o') : im(FXB('heal'), at(0, -4, 92), 'o') + im(FXB('heal'), at(68, -4, 92), 'o'));
  const vorn = ['uhr', 'start', 'krit', 'treffer', 'faehig', 'getroffen', 'heil', 'gift', 'schild', 'nachbar', 'faellt'];
  const wann = (c, ev, s) => {
    const L = vorn.filter(w => ev.includes(w)), n = c.n;
    if (L.length === 1) { const w = WANN[L[0]]; return { h: w.b(c, W, s), c: w.c(n, s), k: w.k(n, s) }; }
    const oder = (T, f) => gross(`${T.slice(0, -1).join(', ')} oder ${T[T.length - 1]}`), same = L.filter(w => WANN[w].m(n, s).startsWith(n + ' '));
    const t = oder(L.map(w => { const x = WANN[w].m(n, s); return same.length > 1 && same.indexOf(w) > 0 ? x.slice(n.length + 1) : x; })), k = oder(L.map(w => WANN[w].mk(n, s)));
    if (L.length === 2) return { h: teile(L.map(w => b => WANN[w].b(c, b, s))), c: t, k };
    const g = L.length > 3 ? 36 : 44, a = 8, x0 = (W - L.length * g - (L.length - 1) * a) / 2 + g / 2;
    return { h: L.map((w, i) => knopf(w, x0 + i * (g + a), 43, g)).join(''), c: k, k, ls: L.map(w => [w, w === 'faehig' ? 'Fähigkeit' : gross(WANN[w].mk(n, s))]) };
  };

  /* ---------- Was es bringt (rechts) ---------- */
  /* z = für wen (h Held, g Gegner, k Nachbarn) · c = Unterschrift, wenn es allein steht · n = Hauptwort neben anderen (mehr: „mehr Angriff“)
     v(Held, Wert) = [Zahl, Wort, Wort im schmalen Feld, Einheit neben anderen] · kl = Kleingedrucktes · b = Bild am Helden */
  const BIS = 'bis der Kampf endet', MEHRMAL = 'jedes Mal mehr';
  const WAS = {
    atk: { z: 'h', ic: 'it_sword', c: n => `${n} schlägt härter zu`, n: 'Angriff', mehr: 1, v: (c, v) => ['+' + zahl(c.S.atk * v), 'Angriff'], kl: MEHRMAL },
    wolf: { z: 'h', ic: 'it_sword', c: n => `${n} schlägt härter zu`, n: 'Angriff', mehr: 1, v: (c, v) => ['+' + zahl(c.S.atk * v), 'Angriff'], kl: 'bleibt die ganze Expedition' },
    krit: { z: 'h', ic: 'it_dagger', c: n => `${n} trifft öfter kritisch`, n: 'Krit', mehr: 1, v: (c, v) => ['+' + pct(v), 'kritische Treffer', 'kritische Treffer', 'Krit'], kl: MEHRMAL },
    tempo: { z: 'h', ic: 'it_boots', c: n => `${n} schlägt schneller zu`, n: 'Tempo', mehr: 1, v: (c, v) => [pct(Math.min(v, Q.HASTE_MAX)), 'schneller', 'schneller', 'Tempo'], kl: `${Q.HORN_T}${NB}Sekunden lang` },
    def: { z: 'h', ic: 'it_armor', c: n => `${n} hält mehr aus`, n: 'Rüstung', mehr: 1, v: (c, v) => ['+' + zahl(v), 'Rüstung'], kl: MEHRMAL },
    amp: { z: 'h', ic: 'it_book', c: n => `${n}s Fähigkeit wird stärker`, n: 'stärkere Fähigkeit', v: (c, v) => [pct(v), 'stärker', 'stärker', 'stärker'], kl: MEHRMAL },
    mana: { z: 'h', ic: 'it_crystal', c: n => `${n}s Fähigkeit lädt sich auf`, n: 'Mana', v: (c, v) => ['+' + Math.round(v), 'Mana'], kl: c => `Fähigkeit bei ${c.mana}${NB}Mana` },
    heil: { z: 'h', ic: 'ic_heart', c: n => `${n} wird geheilt`, n: 'Heilung', v: (c, v) => ['+' + zahl(c.S.hp * v * (1 + c.up.healUp)), 'Leben'], kl: '' },
    schild: { z: 'h', ic: 'it_shield', c: n => `${n} bekommt einen Schild`, n: 'ein Schild', v: (c, v) => ['+' + zahl(c.S.hp * v), 'Schild'], kl: 'fängt Schaden ab' },
    gift: { z: 'g', ic: 'it_potion', c: n => `${n}s Gegner ist vergiftet`, k: () => 'Gegner ist vergiftet', n: 'Gift', v: (c, v) => [zahl(c.S.atk * v * (1 + c.up.crown)), 'Schaden pro Sekunde', 'Schaden je Sek.', 'je Sek.'], kl: BIS },
    nebel: { z: 'g', ic: 'it_potion', c: () => 'Alle Gegner sind vergiftet', n: 'Gift für alle', v: (c, v) => [zahl(c.S.atk * v * (1 + c.up.crown)), 'Schaden pro Sekunde', 'Schaden je Sek.', 'je Sek.'], kl: BIS },
    knall: { z: 'g', ic: 'it_potion', c: () => 'Das Gift explodiert', n: 'ein Knall', v: (c, v) => [zahl(v), 'Sekunden Gift auf einmal', 'Sek. Gift auf einmal', ''], kl: 'beim Gegner mit dem meisten Gift' },
    stich: { z: 'g', ic: 'f_dornenranke', c: () => 'Dornen stechen einen Gegner', n: 'ein Stich', v: (c, v) => [zahl(c.S.hp * v), 'Schaden', 'Schaden', 'Schaden'], kl: '' },
    stachel: { z: 'g', ic: 'f_dornenranke', c: () => 'Dornen stechen einen Gegner', n: 'ein Stich', v: (c, v) => [zahl(c.S.def * v), 'Schaden', 'Schaden', 'Schaden'], kl: c => `mehr mit jeder Rüstung` },
    biene: { z: 'g', ic: 'f_bienenritter', c: () => 'Eine Biene sticht einen Gegner', n: 'eine Biene', v: (c, v) => [zahl(c.S.atk * v), 'Schaden', 'Schaden', 'Schaden'], kl: '' },
    irr: { z: 'g', ic: 'f_irrlicht', c: () => 'Irrlichter treffen drei Gegner', n: 'Irrlichter', v: (c, v) => [zahl(c.S.atk * v), 'Schaden für jeden', 'Schaden für jeden', 'Schaden'], kl: '' },
    hieb: { z: 'g', ic: 'it_axe', c: n => `${n} schlägt sofort zu`, n: 'ein Hieb', v: (c, v) => [zahl(c.S.atk * v), 'Schaden', 'Schaden', 'Schaden'], kl: 'zusätzlich zum normalen Schlag' }
  };
  /* Werte, die immer gelten: b = Grundwert des Helden, auf den sich die Prozente beziehen */
  const FEST = {
    atkP: { ic: 'it_sword', c: n => `${n} schlägt härter zu`, n: 'Angriff', mehr: 1, v: (c, v) => ['+' + zahl(c.B.atk * v), 'Angriff'] },
    hpP: { ic: 'ic_heart', c: n => `${n} hat mehr Leben`, n: 'Leben', mehr: 1, v: (c, v) => ['+' + zahl(c.B.hp * v), 'Leben'] },
    crit: { ic: 'it_dagger', c: n => `${n} trifft öfter kritisch`, n: 'Krit', mehr: 1, v: (c, v) => ['+' + pct(v), 'kritische Treffer', 'kritische Treffer', 'Krit'] },
    def: { ic: 'it_armor', c: n => `${n} hält mehr aus`, n: 'Rüstung', mehr: 1, v: (c, v) => ['+' + zahl(v), 'Rüstung'] },
    amp: { ic: 'it_book', c: n => `${n}s Fähigkeit wird stärker`, n: 'stärkere Fähigkeit', v: (c, v) => [pct(v), 'stärker', 'stärker', 'stärker'] },
    healUp: { ic: 'fx_heal', c: n => `${n} wird stärker geheilt`, n: 'stärkere Heilung', v: (c, v) => ['+' + pct(v), 'Heilung'] }
  };
  AG.szeneBild = UI;
  const wert = (D, c, v) => { const [n, w, k, u] = D.v(c, v); return { ic: D.ic, n, w, k: k || w, u: u == null ? w : u }; };
  /* Zeichen am Helden: eins steht auf beiden Seiten, zwei teilen sich die Seiten */
  const zeichen = (L, w) => { const g = w < 100 ? 32 : 46, y = w < 100 ? 48 : 22, x = w < 100 ? 3 : 10, T = L.length > 1 ? L.slice(0, 2) : [L[0], L[0]]; return im(UI(T[0]), at(x, y, g), 'o') + im(UI(T[1]), `right:${px(x)};top:${px(y)};height:${px(g)}`, 'o' + (T[0] === T[1] ? ' um' : '')); };
  const amHelden = (c, w, L) => { const d = L.filter(k => !['heil', 'schild', 'healUp'].includes(k)).map(k => (WAS[k] || FEST[k]).ic);
    if (L.length === 1 && (L[0] === 'amp' || L[0] === 'mana')) return (w < 100 ? held(c, w / 2, 30, 128) + koennen(c, 3, 46, 34) : held(c, 46, 30, 128) + koennen(c, 88, 13, 60)) + (L[0] === 'mana' ? im(UI('it_crystal'), w < 100 ? `right:2px;top:46px;height:34px` : at(122, 40, 40), 'o') : im(FXB('levelup'), w < 100 ? `right:-4px;top:38px;height:48px` : at(118, 38, 52), 'o'));
    return (L.includes('heil') || L.includes('healUp') ? geheilt(c, w) : held(c, w / 2, 30, 128)) + (L.includes('schild') ? huelle(w / 2, 45, w < 100 ? 76 : 88) : '') + (d.length ? zeichen(d, w) : ''); };
  const FLIEGT = { stich: 'f_dornenranke', stachel: 'f_dornenranke', biene: 'f_bienenritter', irr: 'f_irrlicht' };
  const amGegner = (c, w, L) => {
    const gift = L.includes('gift') || L.includes('nebel') || L.includes('knall') ? 'gift' : '', viele = L.includes('nebel') || L.includes('irr'), eng = w < 100, fl = L.filter(k => FLIEGT[k]);
    let o = viele && !eng ? feind(32, 34, 96, gift) + feind(128, 34, 96, gift) + feind(80, 38, 112, gift) : viele ? feind(w / 2 - 22, 28, 84, gift) + feind(w / 2 + 22, 28, 84, gift) + feind(w / 2, 42, 100, gift) : feind(fl.length && !eng ? 104 : w / 2, 34, 128, gift);
    if (L.includes('gift') && !fl.length) o += eng ? im(FXB('flask'), at(2, 42, 40), 'o') : im(FXB('flask'), at(8, 12, 56), 'o') + im(FXB('flask'), 'right:8px;top:12px;height:56px', 'o um');
    if (L.includes('nebel')) o += im(FXB('flask'), at(eng ? w / 2 - 20 : 56, eng ? 46 : 44, eng ? 38 : 46), 'o');
    if (L.includes('knall')) o += im(FXB('impact'), at(w / 2 - 50, -7, 100), 'o gn');
    if (L.includes('hieb')) o += im(FXB('slash'), at(w / 2 - 42, 1, 84), 'o');
    if (fl.length === 1 && fl[0] === 'irr') o += (eng ? [[2, 40, 28], [w - 30, 40, 28], [w / 2 - 14, 4, 28]] : [[10, 34, 40], [60, 38, 40], [110, 34, 40]]).map(([x, y, g]) => im(IT('f_irrlicht'), at(x, y, g), 'o')).join('');
    else fl.forEach((k, i) => { const g = eng ? 36 : 52, x = eng ? (i ? w - g - 2 : 2) : 14 + i * 60; o += im(IT(FLIEGT[k]), at(x, eng ? 42 - i * 30 : 18 + i * 6, g), 'o') + (i ? '' : im(FXB('impact'), at(eng ? w / 2 - 6 : 60, eng ? 22 : 24, eng ? 34 : 42), 'o')); });
    return o; };
  const satz = L => { const m = L.filter(x => x.mehr).map(x => x.n), r = L.filter(x => !x.mehr).map(x => x.n), t = m.length ? [`mehr ${und(m)}`, ...r] : r; return gross(m.length > 1 && r.length ? `${t[0]}, dazu ${und(r)}` : und(t)); };
  /* Wirkungen eines Waldstücks: a = { Wirkung: Wert }, z = es löst auch Nachbarn aus */
  const was = (c, a, z) => {
    const K = Object.keys(a), mehr = K.filter(k => WAS[k].mehr), O = [...mehr, ...K.filter(k => !WAS[k].mehr)], H = O.filter(k => WAS[k].z === 'h'), G = O.filter(k => WAS[k].z === 'g'), P = [];
    if (H.length) P.push(w => amHelden(c, w, H)); if (G.length) P.push(w => amGegner(c, w, G)); if (z) P.push(w => nachbarn(c, w, z));
    const one = O.length === 1 && !z, D = WAS[O[0]], kl = [...new Set(O.map(k => typeof WAS[k].kl === 'function' ? WAS[k].kl(c) : WAS[k].kl).filter(Boolean))];
    const L = [...O.map(k => WAS[k]), ...(z ? [{ n: 'Nachbarn wirken auch' }] : [])];
    return { r: { h: P.length > 1 ? teile(P) : P[0](W), c: one ? D.c(c.n) : satz(L), k: one ? (D.k || D.c)(c.n) : z || O.length > 2 ? gross(und([...O.map(k => WAS[k].n), ...(z ? ['Nachbarn'] : [])])) : satz(L) }, v: O.map(k => wert(WAS[k], c, a[k])), kl: one ? kl.join(', ') : O.some(k => WAS[k].kl === BIS) ? `Gift wirkt, ${BIS}` : kl.length === 1 && O.every(k => WAS[k].kl === MEHRMAL) ? MEHRMAL : '' }; };
  const nachbarn = (c, w, fam) => steine(c.nb.length ? c.nb : typeof fam === 'string' ? BEI[fam] : ['f_giftphiole', 'f_jungbrunnen'], w, 'an');
  /* Beispiele, wenn noch nichts daneben liegt: Stücke mit einem Auslöser je Familie */
  const BEI = { jagd: ['f_baerenkralle', 'f_phoenixfeder', 'f_jagdhorn'], dorn: ['f_dornenranke', 'f_klettenkranz', 'f_moosherz'], bluete: ['f_jungbrunnen', 'f_bienenkorb', 'f_schnappmaul'], mond: ['f_irrlicht', 'f_sternensand', 'f_mondspeer'], pilz: ['f_giftphiole', 'f_leuchtpilz', 'f_fliegenpilz'],
    '*': ['f_giftphiole', 'f_jungbrunnen', 'f_irrlicht'], uhr: ['f_jungbrunnen', 'f_giftphiole', 'f_sternensand'], farben: ['f_baerenkralle', 'f_jungbrunnen', 'f_irrlicht'], gross: ['f_jungbrunnen', 'f_drachenfalle', 'f_baerenkralle'], klein: ['f_irrlicht', 'f_leuchtpilz', 'f_giftapfel'], kri: ['f_bergkristall', 'f_blitzkristall', 'f_rosenquarz'] };
  const st = f => `<q>${AG.FAMS[f].name}-Stück</q>`, sts = f => `<q>${AG.FAMS[f].name}-Stücke</q>`;

  /* ---------- Fundstücke des Flüsterwalds ---------- */
  const fest = (c, fx, m) => { const O = Object.keys(fx).filter(k => FEST[k]), L = O.map(k => FEST[k]); return { r: { h: amHelden(c, W, O), c: L.length > 1 ? satz(L) : L[0].c(c.n), k: L.length > 1 ? satz(L) : L[0].c(c.n) }, v: O.map(k => wert(FEST[k], c, fx[k] * m)), kl: '' }; };
  const text = (h, c, k) => ({ h, c, k: k || c }), W1 = (ic, n, w, k) => ({ ic, n, w, k: k || w, u: w });
  const wald = (c, f) => {
    const D = AG.waldDef(f), m = AG.waldM(f), s = AG.findStars(f), p = AG.waldP(f), sec = zahl(p), sec0 = zahl(AG.waldP({ id: f.id, as: f.as, s: f.s })), n = c.n;
    if (D.kopie) return { l: text(steine([c.nb[0] || 'f_giftphiole'], W), 'Das Fundstück links daneben'), r: text(steine([c.nb[0] || 'f_giftphiole', c.nb[0] || 'f_giftphiole'], W, 'an'), 'Es wirkt ein zweites Mal'), v: [W1('ic_star', '2×', 'die gleiche Wirkung', 'gleiche Wirkung')], kl: s > 1 ? `das zweite Mal mit ${s} Sternen` : 'das zweite Mal mit einem Stern' };
    if (D.w.length) {
      const a = {}, K = Object.keys(D.a); K.forEach(k => { a[k] = D.a[k] * m; });
      const l = wann(c, D.w, sec), uhrAllein = D.w.length === 1 && D.w[0] === 'uhr', einmal = D.w.length === 1 && D.w[0] === 'start', B = K.length ? was(c, a, D.z && (D.zs || 1)) : null;
      const o = B || { r: text(nachbarn(c, W, D.zs || 1), D.zs ? `Alle ${sts(D.zs)} wirken sofort` : 'Fundstücke daneben wirken sofort', D.zs ? `${sts(D.zs)} wirken sofort` : 'Stücke daneben wirken sofort'), v: [W1('', '+1', 'Wirkung für jedes davon', 'Wirkung für jedes')], kl: D.zs ? 'egal wo sie im Rucksack liegen' : '' };
      return { l, r: o.r, v: o.v, kl: o.kl, p: uhrAllein || einmal ? '' : sec, pf: sec !== sec0, uhr: D.w.includes('uhr') };
    }
    const j = D.je, jn = f.jn || 0;
    if (j) {
      const T = { sack: [() => BEI[j.f], `Für jedes ${j.f && st(j.f)} im Rucksack`, `Je ${j.f && st(j.f)}`, z => `${z} ${z > 1 ? sts(j.f) : st(j.f)} im Rucksack`], zeug: [() => c.zeug, 'Für jede Ausrüstung direkt daneben', 'Je Ausrüstung daneben', z => z > 1 ? `${z} Ausrüstungen daneben` : 'Eine Ausrüstung daneben'], waffe: [() => c.waffe, 'Für jede Waffe direkt daneben', 'Je Waffe daneben', z => z > 1 ? `${z} Waffen daneben` : 'Eine Waffe daneben'],
        farben: [() => BEI.farben, 'Für jede Familie direkt daneben', 'Je Familie daneben', z => z > 1 ? `${z} Familien daneben` : 'Eine Familie daneben'], leer: [() => ['', '', ''], 'Für jedes leere Feld direkt daneben', 'Je leeres Feld daneben', z => z > 1 ? `${z} leere Felder daneben` : 'Ein leeres Feld daneben'], ecke: [0, 'Liegt in einer Ecke des Rucksacks', 'Liegt in einer Ecke'] }[j.t];
      const mal = j.t !== 'ecke' && jn > 0 ? jn : 1, da = j.t !== 'ecke' && jn > 0;
      const L = j.t === 'ecke' ? text(ecke(f.id), T[1], T[2]) : { h: steine(da && c.nb.length ? c.nb : T[0](), W), c: da ? T[3](jn) : T[1], k: da ? T[3](jn) : T[2] };
      if (j.st) return { l: L, r: text(steine(c.hf.length ? c.hf : BEI[j.f], W, 'an'), `Alle ${sts(j.f)} wirken stärker`, `${sts(j.f)} wirken stärker`), v: [W1('', '+' + pct(j.st * s * mal), 'auf alle ihre Zahlen', 'stärker')], kl: mal > 1 ? `${pct(j.st * s)} für jedes ${st(j.f)}` : '' };
      const o = fest(c, j.fx, m * mal), e = mal > 1 ? fest(c, j.fx, m).v.map(v => v.n).join(' und ') : '';
      return { l: L, r: o.r, v: o.v, kl: mal > 1 ? `${e} für ${j.t === 'sack' || j.t === 'leer' ? 'jedes' : 'jede'} davon` : '' };
    }
    if (D.nb) { const b = D.nb, T = b.f === '*' ? 'Fundstücke' : b.f === 'uhr' ? 'Stücke mit Uhr' : sts(b.f), I = c.hf.length ? c.hf : BEI[b.f], q = 3, neu = zahl(q / (1 + b.fl * s));
      return { l: text(steine(I, W), `${T} direkt daneben`, `${T} daneben`), r: text(steine(I, W, 'an') + (b.st ? '' : knopf('uhr', 80, 17, 30)), b.st ? 'Sie wirken stärker' : 'Sie wirken öfter'), v: [W1('', pct(b.st ? b.st * s : b.fl * s), b.st ? 'stärker' : 'öfter')], kl: b.st ? 'gilt für alle ihre Zahlen' : `alle ${neu} statt alle ${q}${NB}Sekunden` }; }
    if (D.eq) { const von = Object.keys(D.eq)[0], zu = D.eq[von], Z = { faehig: ['Fähigkeits-Stücke', 'Fähigkeit', 'f_irrlicht', 'f_morgentau', 'f_mondspeer'], krit: ['Krit-Stücke', 'Krit', 'f_baerenkralle', 'f_wetzstein', 'f_drachenfalle'], gift: ['Gift-Stücke', 'Gift', 'f_sporenbeutel', 'f_giftkobold', 'f_bombenpilz'] }[zu];
      return { l: wann(c, [von], ''), r: text(steine(c.hf.length ? c.hf : Z.slice(2), W, 'an') + knopf(zu, 80, 17, 30), `Alle <q>${Z[0]}</q> wirken`, `<q>${Z[0]}</q> wirken`), v: [W1('', 'Auch', `ohne ${Z[1]}`)], kl: `Stücke, die sonst nur bei ${Z[1]} wirken` }; }
    if (D.alle) { const A = D.alle, z = jn || 0;
      return A.t === 'farben' ? { l: text(steine(BEI.farben, W), z ? `${z} ${z > 1 ? 'Familien' : 'Familie'} im Rucksack` : 'Für jede Familie im Rucksack', z ? `${z} ${z > 1 ? 'Familien' : 'Familie'}` : 'Je Familie im Rucksack'), r: text(steine(c.hf.length ? c.hf : BEI['*'], W, 'an'), 'Alle Fundstücke wirken stärker'), v: [W1('', pct(A.st * (z || 1)), 'stärker')], kl: z > 1 ? `${pct(A.st)} für jede Familie` : 'je mehr Familien, desto besser' }
        : { l: text(steine(c.hf.length ? c.hf : BEI[A.t], W), A.t === 'gross' ? 'Fundstücke mit mehreren Feldern' : 'Fundstücke mit nur einem Feld', A.t === 'gross' ? 'Stücke mit mehreren Feldern' : 'Stücke mit nur einem Feld'), r: text(steine(c.hf.length ? c.hf : BEI[A.t], W, 'an'), 'Sie wirken stärker'), v: [W1('', pct(A.st), 'stärker')], kl: 'egal wo sie im Rucksack liegen' }; }
    const x = D.fx;
    if (x.grow) { const v = x.grow * s / 100; return { l: text(feind(118, 40, 104, 'tot') + held(c, 48, 30, 128) + knopf('leit', 132, 24, 38), 'Du gewinnst einen Kampf', 'Kampf gewonnen'), r: text(amHelden(c, W, ['atkP', 'hpP']), `${n} wird stärker`, `${n} wird stärker`), v: [wert(FEST.atkP, c, v), wert(FEST.hpP, c, v)], kl: f.gr ? `ganze Expedition, bisher +${zahl(f.gr * m / s)}${NB}%` : 'bleibt die ganze Expedition' }; }
    if (x.ward) return { l: text(feind(W / 2, 34, 128, 'wut') + knopf('auge', 126, 24, 36), s > 1 ? `Die ersten ${s} Großangriffe` : 'Der erste Großangriff kommt', s > 1 ? `Erste ${s} Großangriffe` : 'Erster Großangriff'), r: text(amHelden(c, W, ['schild']), s > 1 ? 'Sie gehen daneben, alle Helden bekommen Schild' : 'Er geht daneben, alle Helden bekommen Schild', 'Geht daneben, Schild für alle'), v: [wert(WAS.schild, c, x.wardUp)], kl: 'für jeden deiner Helden' };
    if (x.lift) return { l: text(steine(c.hf.length ? c.hf : BEI['*'], W), 'Fundstücke direkt daneben', 'Fundstücke daneben'), r: text(steine(c.hf.length ? c.hf : BEI['*'], W, 'an') + im(UI('ic_star'), at(62, -2, 36), 'o'), 'Sie zählen einen Stern mehr', 'Ein Stern mehr'), v: [W1('ic_star', '+1', 'Stern für jedes davon', 'Stern für jedes')], kl: 'höchstens drei Sterne' };
    if (x.rise) return { l: text(held(c, W / 2, 34, 122, 'tot') + knopf('faellt', 126, 24, 38), 'Ein Held fällt'), r: text(geheilt(c, W), 'Er steht wieder auf', 'Er steht wieder auf'), v: [W1('ic_heart', pct(x.rise), 'seines Lebens')], kl: 'einmal je Held und Kampf' };
    if (x.full) return { l: wann(c, ['faehig'], ''), r: text(WANN.faehig.b(c, W) + im(FXB('levelup'), at(74, -1, 40), 'o') + im(FXB('levelup'), at(122, 40, 40), 'o'), 'Sie wirkt sofort noch einmal', 'Sie wirkt noch einmal'), v: [W1('it_book', '2×', 'jede Fähigkeit')], kl: 'gilt für alle deine Helden' };
    if (x.crown) return { l: wann(c, ['gift'], ''), r: text(amGegner(c, W, ['gift']), 'Das Gift wirkt stärker'), v: [W1('it_potion', `${zahl(1 + x.crown)}×`, 'so viel Schaden', 'so viel Schaden')], kl: 'gilt für alle deine Helden' };
    if (x.root) return { l: text(amGegner(c, W, ['stich']), 'Dornen stechen einen Gegner', 'Dornen stechen'), r: text(feind(32, 34, 96) + feind(128, 34, 96) + feind(80, 38, 112) + [16, 64, 112].map(z => im(IT('f_dornenranke'), at(z, 44, 34), 'o')).join(''), 'Die Gegner daneben trifft es auch', 'Trifft auch Gegner daneben'), v: [W1('', '100' + NB + '%', 'Schaden für jeden')], kl: 'gilt für alle deine Helden' };
    const o = fest(c, x, m); return { l: text(steine([f.id], W), 'Liegt neben deiner Ausrüstung'), r: o.r, v: o.v, kl: 'den ganzen Kampf' };
  };
  const ecke = id => `<span class="ec">${'<i></i>'.repeat(8)}</span>${stein(IT(id), 40, 11, 38, 'an')}`;

  /* ---------- Kristallgrotte ---------- */
  const lv = (v, s) => Array.isArray(v) ? v[s - 1] : v * s;
  const imKampf = c => text(held(c, 42, 30, 124) + feind(122, 32, 102) + im(UI('ic_power'), at(60, 22, 42), 'o'), 'Den ganzen Kampf');
  const blitze = (w, eis) => feind(w * .28, 32, w < 100 ? 92 : 108, eis ? 'eis' : '') + feind(w * .76, 34, w < 100 ? 92 : 108) + im(FXB('bolt'), at(w * .05, 26, w < 100 ? 22 : 34), 'o') + im(FXB('bolt'), at(w * .5, 34, w < 100 ? 22 : 34), 'o');
  const eis = w => feind(w / 2, 34, 128, 'eis') + `<span class="ei" style="left:${px(w / 2 - 38)}"></span>`;
  /* Kristall-Wirkungen: Werte aus fx mit Sternen → Bilder und Zahlen wie bei den Waldstücken */
  const KR = {
    zap: (c, x, s) => [w => blitze(w), 'Blitze treffen zwei Gegner', { n: 'Blitze' }, { ic: 'f_blitzkristall', n: zahl(c.S.atk * x.zap * s), w: 'Schaden für jeden', k: 'Schaden für jeden', u: 'Schaden' }],
    kshield: (c, x, s) => [w => amHelden(c, w, ['schild']), WAS.schild.c(c.n), WAS.schild, wert(WAS.schild, c, x.kshield * s), 'fängt Schaden ab'],
    kheal: (c, x, s) => [w => amHelden(c, w, ['heil']), WAS.heil.c(c.n), WAS.heil, wert(WAS.heil, c, x.kheal * s)],
    kmana: (c, x, s) => [w => amHelden(c, w, ['mana']), WAS.mana.c(c.n), WAS.mana, wert(WAS.mana, c, x.kmana * s), WAS.mana.kl(c)],
    khaste: (c, x, s) => [w => amHelden(c, w, ['tempo']), WAS.tempo.c(c.n), WAS.tempo, { ic: 'it_boots', n: pct(x.khaste * s), w: 'schneller', k: 'schneller', u: 'Tempo' }, `${Q.SUN_T}${NB}Sekunden lang`],
    kice: (c, x, s) => [w => eis(w), 'Ein Gegner friert ein', { n: 'ein Gegner friert ein' }, { ic: 'f_eiskristall', n: zahl(lv(x.kice, s)), w: 'Sekunden eingefroren', k: 'Sekunden im Eis', u: 'Sek.' }, 'er kann so lange nichts tun'],
    kecho: (c, x, s) => [w => im(UI('ic_star'), at(w / 2 - 28, 15, 56), 'o') + (w < 100 ? '' : im(FXB('levelup'), at(4, 18, 50)) + im(FXB('levelup'), at(106, 18, 50))), 'Goldene Sternfelder wirken sofort', { n: 'goldene Sternfelder', kn: 'Sternfelder' }, { ic: 'ic_star', n: `${s}×`, w: 'jedes Sternfeld daneben', k: 'jedes Sternfeld', u: 'Sternfeld' }]
  };
  const KRI = { f_bergkristall: 'kshield', f_blitzkristall: 'zap', f_rosenquarz: 'kheal' };
  const frueher = (c, s, l, wer) => ({ l, r: text(steine(kris(c), W, 'an') + knopf('uhr', 80, 17, 30), wer, 'Kristalle laden schneller'), v: [W1('', '−' + s, s > 1 ? 'Sekunden Wartezeit' : 'Sekunde Wartezeit')], kl: 'bis ein Kristall wirkt' });
  const kris = c => { const L = c.nb.filter(id => F[id] && F[id].kri); return L.length ? L : BEI.kri; };
  const krist = c => text(steine(kris(c), W), 'Kristalle direkt daneben', 'Kristalle daneben');
  const GROTTE = {
    f_quarzsplitter: (c, x, s) => ({ l: wann(c, ['faehig'], ''), r: text(amHelden(c, W, ['amp']), `${c.n}s Fähigkeit wird stärker`), v: [W1('it_book', pct(x.amp * s), 'stärker')], kl: 'jedes Mal' }),
    f_grubenhacke: (c, x, s) => ({ l: wann(c, ['treffer'], ''), r: text(feind(112, 32, 118) + im(UI('it_armor'), at(12, 16, 58), 'o') + im(FXB('slash'), at(6, 4, 78), 'o'), 'Der Treffer geht durch die Rüstung', 'Geht durch die Rüstung'), v: [W1('it_armor', pct(lv(x.pierce, s)), 'der Rüstung zählt nicht', 'Rüstung zählt nicht')], kl: 'jeder Treffer' }),
    f_tropfstein: (c, x, s) => Object.assign({ l: imKampf(c) }, fest(c, { hpP: x.hpP }, s)),
    f_katzengold: (c, x, s) => ({ l: imKampf(c), r: text(amHelden(c, W, ['krit']), 'Mehr Krits, und sie treffen härter', 'Mehr und härtere Krits'), v: [wert(WAS.krit, c, x.crit * s), { ic: 'it_sword', n: '+' + pct(x.critDmg * s), w: 'Krit-Schaden', k: 'Krit-Schaden', u: 'Schaden' }], kl: 'den ganzen Kampf' }),
    f_geode: (c, x, s) => ({ l: wann(c, ['start'], ''), r: text(amHelden(c, W, ['schild']), WAS.schild.c(c.n)), v: [wert(WAS.schild, c, x.startShield * s)], kl: 'fängt Schaden ab' }),
    f_spinnenseide: (c, x, s) => ({ l: wann(c, ['treffer'], ''), r: text(feind(W / 2, 34, 128, 'eis') + im(UI('it_boots'), at(12, 26, 44), 'o') + knopf('uhr', 132, 40, 38), 'Der Gegner wird langsamer'), v: [W1('it_boots', pct(lv(x.slow, s)), 'langsamer')], kl: 'jeder Treffer bremst' }),
    f_stimmgabel: (c, x, s) => frueher(c, s, krist(c), 'Sie laden schneller auf'),
    f_klangschale: (c, x, s) => ({ l: text(steine(['f_bergkristall'], W, 'an'), 'Ein Kristall wirkt'), r: text(amHelden(c, W, ['atk']), WAS.atk.c(c.n)), v: [wert(WAS.atk, c, x.tone * s)], kl: `${MEHRMAL}, ${BIS}` }),
    f_kristallkugel: (c, x, s) => frueher(c, x.orb * s, wann(c, ['faehig'], ''), `${c.n}s Kristalle laden schneller`),
    f_prisma: c => ({ l: krist(c), r: text(steine(kris(c), W, 'an'), 'Sie wirken jedes Mal doppelt', 'Sie wirken doppelt'), v: [W1('', '2×', 'jede Wirkung')], kl: 'den ganzen Kampf' }),
    f_wunschstern: c => ({ l: text(steine(c.waffe, W), 'Ausrüstung direkt daneben', 'Ausrüstung daneben'), r: text(im(UI('ic_star'), at(52, 15, 56), 'o') + im(FXB('levelup'), at(4, 18, 50)) + im(FXB('levelup'), at(106, 18, 50)), 'Ihre Sternfelder gelten als erfüllt', 'Sternfelder sind erfüllt'), v: [W1('ic_star', 'Immer', 'golden')], kl: 'egal was daneben liegt' }),
    f_kristallharfe: c => ({ l: wann(c, ['faehig'], ''), r: text(steine(BEI.kri, W, 'an'), `Alle Kristalle von ${c.n} wirken`, 'Alle Kristalle wirken'), v: [W1('', '+1', 'Wirkung für jeden Kristall', 'Wirkung für jeden')], kl: '', p: '3' }),
    f_diamantherz: (c, x) => ({ l: wann(c, ['schild'], ''), r: text(held(c, W / 2, 30, 128) + huelle(W / 2, 45, 88) + huelle(W / 2, 45, 108) + zeichen(['it_shield'], W), 'Der Schild hält mehr aus'), v: [W1('it_shield', `${zahl(1 + x.hold)}×`, 'so viel Schaden', 'so viel Schaden')], kl: 'gilt für alle deine Helden' })
  };
  const grotte = (c, f) => {
    const D = F[f.id], x = D.fx, s = AG.findStars(f), G = GROTTE[f.id]; if (G) return G(c, x, s);
    const e = String(f.e || AG.krSec(f.id, 0, s)), K = Object.keys(KR).filter(k => x[k]).map(k => KR[k](c, x, s)), extra = [];
    if (x.amp) extra.push([w => amHelden(c, w, ['amp']), WAS.amp.c(c.n), WAS.amp, { ic: 'it_book', n: pct(x.amp * s), w: 'stärkere Fähigkeit', k: 'stärker', u: 'stärker' }]);
    if (x.fork) extra.push([w => steine(['f_bergkristall'], w, 'an') + knopf('uhr', w / 2, 16, 26), 'Kristalle daneben laden schneller', { n: 'schnellere Kristalle' }, { ic: 'f_bergkristall', n: '−' + s, w: 'Sekunden', k: 'Sekunden', u: 'Sek.' }]);
    const A = [...K, ...extra]; if (!A.length) return null;
    return { l: wann(c, ['uhr'], e), r: { h: A.length > 1 ? teile(A.map(a => a[0])) : A[0][0](W), c: A.length > 1 ? satz(A.map(a => a[2])) : A[0][1], k: A.length > 1 ? satz(A.map(a => a[2].kn ? { n: a[2].kn } : a[2])) : A[0][1].replace('Goldene ', '') }, v: A.map(a => a[3]), kl: A.length > 1 ? 'jedes Mal, den ganzen Kampf' : A[0][4] || 'jedes Mal, den ganzen Kampf', x2: f.x2 };
  };

  /* ---------- Welcher Held steht im Bild? ---------- */
  /* Die Gruppe der laufenden Expedition, sonst die aus dem Dorf. → { a, S: Werte im Kampf, B: Werte ohne Fundstücke } */
  const gruppe = o => {
    const E = AG.Expedition, r = E.run();
    if (r && r.army && r.army.length && !(o && o.dorf)) {
      const field = E.fieldArmy(r, true), all = o && o.hs && o.hs.length ? o.hs : null, mine = field.filter(a => r.pack && E.packOf(a.id, r).length), L = all || (mine.length ? mine : field.length ? field : r.army);
      return L.map(a => ({ id: a.id, S: E.unitStats(a, field), base: () => r.pack && !r.daily ? E.applyStats(AG.heroStats(a.id, a.st, null, E.packItems(a, field, r).filter(x => !F[x.id]))) : E.unitStats(a, field) }));
    }
    const L = E.trupp(), ids = L.length ? L : ['bram'];
    return ids.map(id => ({ id, S: AG.heroStats(id), base: () => AG.heroStats(id) }));
  };
  const EREIGNIS = { getroffen: S => S.hp * (100 + S.def * 3), krit: (S, C) => (S.crit + (C.crit || 0) + .02) * S.spd, treffer: S => S.spd, faehig: (S, C) => 1 / (C.mana || 100), heil: S => S.hp, schild: S => S.hp };
  const NUTZEN = { hp: S => S.hp, atk: S => S.atk, sp: S => S.atk * S.spd, def: S => S.def, zauber: (S, C, H) => (H.role === 'mage' ? 2 : H.role === 'support' ? 1.5 : 1) / (C.mana || 100) };
  const WEM = { atk: 'sp', wolf: 'sp', krit: 'sp', tempo: 'sp', def: 'hp', amp: 'zauber', mana: 'zauber', heil: 'hp', schild: 'hp', gift: 'atk', nebel: 'atk', knall: 'atk', stich: 'hp', stachel: 'def', biene: 'atk', irr: 'atk', hieb: 'atk', atkP: 'sp', hpP: 'hp', crit: 'sp', healUp: 'hp', grow: 'sp', root: 'hp', crown: 'atk', full: 'zauber', critDmg: 'sp',
    zap: 'atk', kshield: 'hp', kheal: 'hp', kmana: 'zauber', khaste: 'sp', pierce: 'sp', slow: 'sp', startShield: 'hp', tone: 'sp', orb: 'zauber', harp: 'zauber', hold: 'hp', rise: 'hp' };
  const waehle = (f, L) => {
    if (L.length < 2) return L[0];
    const D = F[f.id].wald ? AG.waldDef(f) : F[f.id], R = [...(D.w || []), ...Object.keys(D.eq || {})].filter(w => EREIGNIS[w]).map(w => EREIGNIS[w]), N = [...Object.keys(D.a || {}), ...Object.keys((D.je && D.je.fx) || {}), ...Object.keys(D.fx || {})].filter(k => WEM[k]).map(k => NUTZEN[WEM[k]]);
    const T = [...R, ...N]; if (!T.length) return L[0];
    const P = T.map(g => { const v = L.map(h => g(h.S, AG.COMBAT[h.id], AG.HEROES[h.id])), m = Math.max(...v) || 1; return v.map(x => x / m); }), sum = L.map((h, i) => P.reduce((a, p) => a * p[i], 1));
    return L[sum.indexOf(Math.max(...sum))]; };

  /* Wie Stück k im Rucksack liegt: für wen es wirkt und welche Stücke es daneben braucht, stärkt oder auslöst */
  const lage = (k, f) => {
    const E = AG.Expedition, r = E.run(), pc = o => E.piece(o, r).id; if (!r || !r.pack || !E.packHas(k, r)) return {};
    const field = E.fieldArmy(r, true), D = F[f.id].wald ? AG.waldDef(f) : F[f.id], w = F[f.id].wald ? E.wald(r, field).get(k) : null, t = E.packTouch(k, r).map(pc), finds = t.filter(id => F[id]), all = fam => r.pack.it.map(it => pc(it.k)).filter(id => AG.famsOf(id).includes(fam));
    const nb = D.z && w && w.nb.length ? w.nb.map(pc) : D.je ? { zeug: t.filter(id => !F[id]), waffe: t.filter(id => !F[id] && AG.ITEMS[id].type === 'weapon'), farben: finds, sack: all(D.je.f) }[D.je.t] || [] : finds;
    return { nb: [...new Set(nb)], hf: w && w.hf ? [...new Set(w.hf.map(pc))] : [], hs: w ? w.hs : F[f.id].wald ? null : E.findFor(k, r, field) };
  };
  AG.szene = (f0, o0) => {
    const f = typeof f0 === 'string' ? { id: f0 } : f0, D = F[f.id], o = o0 && o0.k != null ? Object.assign(lage(o0.k, f), o0) : o0 || {}, L = gruppe(o), h = waehle(f, L); if (!D || !h) return null;
    let B = null; const up = { healUp: 0, crown: 0 }; (h.S.finds || []).forEach(x => { up.healUp += x.healUp || 0; up.crown = Math.max(up.crown, x.crown || 0); });
    const E = AG.Expedition, r = E.run(), zeug = r && r.army && r.gear ? r.gear.filter(g => g.h === h.id).map(g => g.id) : [], alle = zeug.length ? zeug : [AG.BASE_GEAR[h.id]], waffe = alle.filter(id => ['weapon', 'offhand'].includes(AG.ITEMS[id].type));
    const c = { id: h.id, n: AG.HEROES[h.id].name, S: h.S, up, mana: AG.COMBAT[h.id].mana || 100, nb: o.nb || [], hf: o.hf || [], zeug: alle, waffe: waffe.length ? waffe : ['klanhammer'], get B() { return B || (B = h.base()); } };
    const bau = q => D.wald ? wald(c, q) : grotte(c, q), a = bau(f); if (!a) return null;
    if (f.von) { const v = bau(Object.assign({}, f, { s: f.von, von: 0 })); a.v.forEach((x, i) => { if (v.v[i] && v.v[i].n !== x.n) x.o = v.v[i].n; }); if (v.p && v.p !== a.p) a.po = v.p; if (v.l.c !== a.l.c && a.uhr) a.po = ''; }
    a.id = h.id; a.g = D.wald ? 'wald' : 'grotte'; return a;
  };
  /* Was einem Stück fehlt (need, hilft: Expedition.waldNeed und waldHilft): links, was es braucht, rechts, was es dann macht – beides in Farbe.
     → { l, r: { h: Bild, c: Unterschrift }, z: Zeichen am linken Bild, da: Du hast das Passende schon oder es liegt im Angebot } */
  const NEBEN = { getroffen: 'getroffen wird', krit: 'kritisch trifft', heil: 'geheilt wird' };
  AG.fehlt = (f0, need, hilft, o) => {
    const f = typeof f0 === 'string' ? { id: f0 } : f0, D = AG.waldDef(f), a = AG.szene(f, o); if (!a || !need) return null;
    const n = AG.HEROES[a.id].name, s = AG.findStars(f), ids = hilft.ids, da = !!hilft.wo, nah = need.nah ? (need.links ? 'links daneben' : 'direkt daneben') : '', C = { id: need.h || a.id, n };
    const W2 = L => L.length === 2 && L[0].u === L[1].u ? `${L[0].n} oder ${L[1].n}${NB}${L[0].u}` : L.map(v => `${v.n}${NB}${L.length > 1 ? v.u : v.k}`.trim()).join(', ');
    // Auslöser und Wirkung, wenn beides in zwei Zeilen passt, sonst nur, was es bringt
    const beide = (wann, was) => wann.length < 25 && was.length < 25 && wann.length + was.length < 43 ? `${wann}: ${was}` : was;
    // ganze Stücke, unter dem Schild „Fehlt“ und über der Unterschrift
    const S = (L0, cls) => { const L = L0.slice(0, 3), g = L.length > 2 ? 41 : 44, a = 10.5; return L.map((id, i) => stein(IT(id), (W - L.length * g - (L.length - 1) * a) / 2 + i * (g + a), 21, g, cls)).join(''); };
    const l = need.art === 'held' ? { h: held(C, W / 2, 30, 128, 'aus'), c: need.h ? need.da ? `Stell ${AG.HEROES[need.h].name} auf das Feld` : `${AG.HEROES[need.h].name} ist nicht dabei` : 'Stell einen Helden auf das Feld' }
      : need.art === 'ecke' ? { h: ecke(f.id), c: 'Zieh es in eine Ecke' } : need.art === 'leer' ? { h: stein(IT(f.id), 32, 21, 44) + stein('', 84, 21, 44, 'frei'), c: 'Lass daneben ein Feld frei' }
      : { h: S(ids, da ? 'an' : 'wo'),
          c: hilft.wo === 'sack' ? need.fuer ? `Leg es neben ${n}s Ausrüstung` : `Zieh es ${nah}` : hilft.wo === 'tasche' ? 'In der Seitentasche' : hilft.wo === 'angebot' ? 'Oben im Angebot' : ids.length > 1 ? nah ? `Leg eins ${need.links ? 'links ' : ''}daneben` : 'Eins davon genügt' : nah ? `Leg es ${nah}` : 'Das hier genügt' };
    const v = W2(a.v), r = D.eq ? { h: a.l.h, c: `Wirkt auch, wenn ${n} ${NEBEN[Object.keys(D.eq)[0]]}` } : D.nb || D.alle || (D.je && D.je.st) ? { h: S(ids, 'an') + (D.nb && !D.nb.st ? knopf('uhr', 80, 12, 28) : ''), c: `${(D.nb ? 1 : ids.length) > 1 ? 'Wirken' : 'Wirkt'} ${v}` }
      : D.fx.lift ? { h: S(ids, 'an') + im(UI('ic_star'), at(66, 0, 28), 'o'), c: 'Zählt einen Stern mehr' } : D.kopie ? { h: S([ids[0], ids[0]], 'an'), c: 'Wirkt ein zweites Mal' } : D.w.length && D.z && !Object.keys(D.a).length ? { h: need.art === 'zeug' ? a.r.h : S(ids, 'an'), c: D.zs ? a.r.k : 'Löst Stücke daneben aus' } : { h: a.r.h, c: D.w.length ? beide(a.l.k, v) : v };
    return { l, r, da, g: a.g };
  };
  /* Kleingedrucktes mit der Pause: „bis der Kampf endet, höchstens alle 3 Sekunden“ */
  AG.szeneKlein = a => { const P = a.p ? `höchstens ${a.po ? `alle <i>${a.po}${NB}→</i> ` : ''}${a.po ? `<b>${a.p}</b>${NB}Sekunden` : a.pf ? `<b>${sek(a.p)}</b>` : sek(a.p)}` : ''; return gross([a.kl, P].filter(Boolean).join(', ')); };
  /* Nur was es bringt, für eine Zeile: „+34 Angriff, +15 % schneller“ */
  AG.szeneWert = (f, o) => { const a = AG.szene(f, o); return a ? a.v.map(v => `${v.n} ${a.v.length > 1 ? v.u : v.w}`.trim()).join(', ') : ''; };
})();
