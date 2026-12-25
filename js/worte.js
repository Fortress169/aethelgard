/* Worte zu den Fundstücken. Es gibt genau zwei Fassungen:
     AG.kurzText(id)  der knappe Satz auf der Karte im Fenster „Wähle ein Fundstück“, ohne Zahlen, höchstens drei schmale Zeilen
     AG.satz(f)       der genaue Satz mit allen Zahlen. So steht er überall: Wahl, Laden, Kampf, Bilanz, Heldenblatt, Kodex, Begegnung
   Den genauen Satz schreibt niemand von Hand: Er entsteht aus den Werten in js/forest.js, dadurch stimmt er immer mit dem Kampf überein.
   f = Sorte oder Stand im Rucksack (Expedition.findState). Ergebnis:
     { ic: Zeichen des Auslösers (AG.wannSvg), sec: Sekunden darunter ('' = keine), fx: sec ist durch Nachbarn verbessert,
       s: der Satz als HTML, n: seine Länge in Zeichen, h: [[Bild, Wort, Erklärung], …] für alles, was man wissen muss (leer = Spruch zeigen) } */
(function () {
  const Q = AG.FIND, NB = '\u00a0', F = AG.FINDS;
  const komma = v => String(v).replace('.', ','), pct = v => `${Math.abs(v) >= 0.0995 ? Math.round(v * 100) : komma(Math.round(v * 1000) / 10)}${NB}%`, up = v => '+' + pct(v);
  const zahl = v => v >= 9.95 ? '' + Math.round(v) : komma(Math.round(v * 10) / 10);
  const fam = f => AG.FAMS[f].name, st = f => `${fam(f)}-Stück`;

  /* ---------- Auf der Karte ---------- */
  const KURZ = {
    // Jagd
    wetzstein: 'Löst nach einem Krit alle Nachbarn aus', eschenzweig: 'Mehr Krit für jede Waffe daneben', baerenkralle: 'Jeder Krit gibt mehr Angriff', jagdhorn: 'Lässt den Helden schneller zuschlagen',
    wolfsfaehrte: 'Besiegte Gegner geben dauerhaft Angriff', phoenixfeder: 'Gibt im Kampf immer mehr Krit', geisterkoecher: 'Jagd-Stücke daneben lösen öfter aus', wolfsmantel: 'Mehr Angriff für jedes Jagd-Stück',
    sturmfalke: 'Greift an, wenn ein Nachbar auslöst', drachenfalle: 'Schnappt nach einem Krit kräftig zu',
    // Dorn
    rindenstueck: 'Treffer auf den Helden lösen Nachbarn aus', dornenranke: 'Sticht zurück, wenn der Held getroffen wird', klettenkranz: 'Jeder Treffer auf den Helden gibt Rüstung', schlehenzweig: 'Jeder neue Schild sticht einen Gegner',
    moosherz: 'Gibt dem Helden immer wieder Schild', runenstein: 'Mehr Leben für jede Ausrüstung daneben', stachelgolem: 'Sticht zurück, stärker mit viel Rüstung', drachenschuppe: 'Stärkt alle Dorn-Stücke daneben',
    totempfahl: 'Mehr Leben für jedes Dorn-Stück', moosling: 'Gibt Schild, wenn ein Nachbar auslöst',
    // Blüte
    honigwabe: 'Jede Heilung löst alle Nachbarn aus', bienenkorb: 'Jede Heilung schickt eine Biene los', keimling: 'Jeder Sieg gibt Angriff und Leben', jungbrunnen: 'Heilt den Helden immer wieder kräftig',
    feenglocke: 'Blüte-Stücke daneben lösen öfter aus', honigdrache: 'Jede Heilung heilt mehr und gibt Angriff', bienenritter: 'Schickt eine Biene, wenn ein Nachbar auslöst', sonnenzepter: 'Mehr Heilung und Leben je Blüte-Stück',
    schnappmaul: 'Beißt nach jeder Heilung zu und heilt weiter', feenfluegel: 'Treffer heilen und machen schneller',
    // Mond
    gluehglas: 'Jede Fähigkeit löst alle Nachbarn aus', mondsplitter: 'Fähigkeiten geben gleich wieder Mana', irrlicht: 'Fähigkeiten schicken Irrlichter los', morgentau: 'Fähigkeiten werden immer stärker',
    waechterauge: 'Wehrt den ersten Großangriff ab', sternensand: 'Gibt dem Helden immer wieder Mana', zauberspiegel: 'Stärkt alle Mond-Stücke daneben', seelenfalter: 'Irrlichter, wenn ein Nachbar auslöst',
    himmelsglobus: 'Stärkere Fähigkeiten je Mond-Stück', mondspeer: 'Schlägt nach jeder Fähigkeit zu',
    // Pilz
    sporenbeutel: 'Jede Vergiftung löst alle Nachbarn aus', fliegenpilz: 'Treffer vergiften den Gegner', leuchtpilz: 'Heilt den Helden und vergiftet den Gegner', giftphiole: 'Vergiftet den Gegner immer wieder',
    hexenbesen: 'Pilz-Stücke daneben lösen öfter aus', hexenring: 'Jedes Pilz-Stück stärkt alle Pilz-Stücke', bombenpilz: 'Lässt das Gift im Gegner explodieren', schleimling: 'Vergiftet, wenn ein Nachbar auslöst',
    tintenteufel: 'Vergiftet alle Gegner auf einmal', basilisk: 'Wird der Held getroffen, vergiftet er alle',
    // Brücken
    keilermaske: 'Jeder Krit gibt dem Helden Schild', blutfledermaus: 'Jeder Krit heilt den Helden', zauberkauz: 'Jeder Krit gibt dem Helden Mana', natternzahn: 'Jeder Krit vergiftet den Gegner',
    runengeweih: 'Jeder Treffer auf den Helden gibt Angriff', trollblut: 'Heilt den Helden, wenn er getroffen wird', sternenpanzer: 'Mana und Schild, wenn der Held getroffen wird', schlangenranke: 'Vergiftet, wenn der Held getroffen wird',
    berserkermet: 'Jede Heilung gibt mehr Angriff', wachssiegel: 'Jede Heilung gibt auch Schild', traumfaenger: 'Jede Heilung gibt auch Mana', giftapfel: 'Jede Heilung vergiftet einen Gegner',
    sternschnuppe: 'Fähigkeiten geben Krit und Angriff', mondkaefer: 'Jede Fähigkeit gibt Schild', loewenzahn: 'Jede Fähigkeit heilt den Helden', nebelmorchel: 'Fähigkeiten vergiften alle Gegner',
    giftkobold: 'Vergiften gibt Angriff und Tempo', pilzritter: 'Jede Vergiftung gibt Schild', hexenroehrling: 'Jede Vergiftung heilt den Helden', kristallpilz: 'Jede Vergiftung gibt Mana',
    // Einzelgänger
    regenbogenstein: 'Stärker mit jeder Familie daneben', spinnenkoenigin: 'Alle Nachbarn lösen viel öfter aus', schneckenburg: 'Macht zäh, wenn sie in einer Ecke liegt', nimmersatt: 'Mehr Angriff für leere Felder daneben',
    drachenhort: 'Stärker mit jeder Ausrüstung daneben', doppelgaenger: 'Macht das Stück links daneben nach', runenrabe: 'Löst alle Nachbarn immer wieder aus', spukuhr: 'Stücke mit Uhr daneben laufen schneller',
    // Leitstücke
    leitwolf: 'Löst alle Jagd-Stücke auf einmal aus', urwurzel: 'Stiche treffen auch Gegner daneben', bernsteintropfen: 'Gefallene Helden stehen wieder auf', vollmond: 'Alle Fähigkeiten wirken zweimal',
    kroetenkrone: 'Jedes Gift wirkt doppelt so stark', feenstaub: 'Nachbarn zählen einen Stern höher', mondwolf: 'Jeder Krit zählt auch als Fähigkeit', igelkoenig: 'Getroffen werden zählt auch als Krit',
    bienenkoenigin: 'Jede Heilung zählt auch als Vergiftung', hexenkessel: 'Viele Familien machen alles stärker', steinriese: 'Stärkt alle großen Fundstücke', wichtelkoenig: 'Stärkt alle kleinen Fundstücke',
    // Kristallgrotte
    quarzsplitter: 'Macht alle Fähigkeiten stärker', grubenhacke: 'Treffer gehen durch die Rüstung', tropfstein: 'Gibt dem Helden mehr Leben', katzengold: 'Mehr Krits, und jeder trifft härter',
    geode: 'Großer Schild zu Kampfbeginn', spinnenseide: 'Treffer bremsen den Gegner', blitzkristall: 'Schleudert Blitze auf zwei Gegner', bergkristall: 'Gibt dem Helden immer wieder Schild',
    rosenquarz: 'Heilt den Helden immer wieder', saphir: 'Gibt dem Helden immer wieder Mana', sonnenstein: 'Macht den Helden immer wieder schnell', eiskristall: 'Friert immer wieder einen Gegner ein',
    echokristall: 'Löst goldene Sternfelder aus', stimmgabel: 'Kristalle daneben laden schneller', klangschale: 'Jede Entladung gibt Angriff', kristallkugel: 'Fähigkeiten laden Kristalle auf',
    prisma: 'Kristalle daneben entladen doppelt', wunschstern: 'Sternfelder daneben gelten immer', kristallharfe: 'Fähigkeiten entladen alle Kristalle', diamantherz: 'Schilde halten doppelt so viel aus'
  };
  AG.kurzText = id => KURZ[id.slice(2)] || '';
  /* Wo ein langer Name auf der schmalen Karte getrennt wird */
  const TRENN = ['Quarz|splitter', 'Gruben|hacke', 'Katzen|gold', 'Spinnen|seide', 'Blitz|kristall', 'Berg|kristall', 'Rosen|quarz', 'Sonnen|stein', 'Eis|kristall', 'Echo|kristall', 'Stimm|gabel', 'Klang|schale', 'Kristall|kugel', 'Wunsch|stern',
    'Kristall|harfe', 'Diamant|herz', 'Eschen|zweig', 'Wolfs|mantel', 'Feen|glocke', 'Honig|drache', 'Mond|splitter', 'Sternen|sand', 'Schleim|ling', 'Nattern|zahn', 'Kristall|pilz', 'Regen|bogen', 'Drachen|hort', 'Hexen|kessel', 'Totem|pfahl', 'Hexen|besen', 'Nimmer|satt', 'Blut|fleder'];
  AG.kartenName = id => TRENN.reduce((n, t) => n.replace(t.replace('|', ''), t.replace('|', '\u00ad')), F[id].short || F[id].name);

  /* ---------- Zeichen ---------- */
  /* Bilder zu den Wirkungen. Stich, Biene und Irrlicht sehen aus wie das, was im Kampf fliegt. */
  const BILD = { heil: 'ic_heart', gift: 'it_potion', tempo: 'it_boots', atk: 'it_sword', krit: 'it_dagger', schild: 'it_shield', def: 'it_armor', mana: 'it_crystal', amp: 'it_book', hieb: 'it_axe', stern: 'ic_star' },
    STUECK = { stich: 'f_dornenranke', biene: 'f_bienenritter', irr: 'f_irrlicht' };
  const FARBE = { heil: '#b8301f', leben: '#b8301f', gift: '#22703b', tempo: '#8a4a12', atk: '#a83d20', krit: '#a83d20', schild: '#2f5b9c', def: '#6b4a22', mana: '#1c65ae', amp: '#6b3fa0', hieb: '#a83d20', stich: '#7a4a10', biene: '#8a5a00', irr: '#1c65ae', stern: '#8a5a00', plus: '#8a4a12', blitz: '#1c65ae', eis: '#1c65ae' };
  /* Stern: eine Zahl, die Nachbarn verbessert haben. Kette: Stücke, die sich gegenseitig auslösen. */
  const SVG = {
    uhr: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2.6a7.4 7.4 0 1 1 0 14.8 7.4 7.4 0 0 1 0-14.8zm-1.2 2.6v5.5l4 2.7 1.3-1.9-2.9-2V7.2z',
    start: 'M3 2l8.2 7.4L9.4 11.2 2 4.500zM21 2l1 2.500-11.800 11.300 1.500 1.500-1.700 1.700-2-2-3.300 3.500L2.500 19l3.500-3.300-2-2L5.700 12l1.500 1.500zM14.500 12.700l1.800-1.800 1 1 1.500-1.400 1.700 1.700-2 2L22 18.500 19.500 21l-3.700-3.500-2 2-1.700-1.700 1.900-1.700z',
    faellt: 'M12 2c-5 0-8.500 3.400-8.500 8 0 3 1.500 5.300 3.700 6.500V20c0 1 .8 2 1.800 2h6c1 0 1.800-1 1.800-2v-3.500c2.200-1.200 3.700-3.500 3.700-6.500 0-4.600-3.500-8-8.500-8zM8.500 9a2.100 2.100 0 1 1 0 4.200 2.100 2.100 0 0 1 0-4.200zm7 0a2.100 2.100 0 1 1 0 4.200 2.100 2.100 0 0 1 0-4.200zM12 13.500l1.200 2.500h-2.400z',
    krit: 'M12 1.500l2.300 6 5.900-2.700-2.700 5.900 6 2.300-6 2.300 2.700 5.900-5.900-2.700-2.300 6-2.300-6-5.900 2.700 2.700-5.900-6-2.300 6-2.300-2.700-5.900 5.900 2.700z',
    treffer: 'M21.500 2.500l-1 5.200L11 17.200 6.800 13l9.500-9.500zM5.500 12.500l6 6-1.800 1.800-1.600-1.600-3.300 3.200-2.700-2.700 3.200-3.300-1.600-1.600z',
    getroffen: 'M12 2l8.500 3v6.500c0 5-3.500 8.600-8.500 10.500-5-1.900-8.500-5.500-8.500-10.500V5zm1 4l-5 7h3.300L10.500 18l5.200-7.200h-3.300z',
    schild: 'M12 2l8.500 3v6.500c0 5-3.500 8.600-8.500 10.500-5-1.900-8.500-5.500-8.500-10.500V5zm0 3L6.200 7v4.500c0 3.400 2.200 6 5.800 7.600z',
    heil: 'M12 21C6.500 17 2.500 13.400 2.500 8.900 2.500 6 4.700 4 7.300 4c1.900 0 3.700 1 4.700 2.800C13 5 14.800 4 16.700 4c2.600 0 4.800 2 4.800 4.900 0 4.500-4 8.100-9.500 12.100z',
    faehig: 'M9.500 3l1.900 5.100 5.100 1.900-5.100 1.900L9.500 17l-1.900-5.100L2.500 10l5.100-1.900zM18 13.500l1.200 3.300 3.300 1.200-3.300 1.200L18 22.500l-1.200-3.300-3.300-1.200 3.300-1.200zM18.500 2l.8 2.200 2.200.8-2.200.8-.8 2.200-.8-2.200-2.200-.8 2.200-.8z',
    gift: 'M12 2c3.400 4.600 6.800 8.300 6.800 12.700A6.800 6.800 0 0 1 12 21.500a6.800 6.800 0 0 1-6.800-6.800C5.200 10.300 8.600 6.600 12 2zM8.200 14.200a4 4 0 0 0 3.600 4.600v-1.900a2.200 2.200 0 0 1-1.800-2.700z',
    kette: 'M10 6H7a6 6 0 0 0 0 12h3v-2.600H7a3.400 3.400 0 0 1 0-6.800h3zm4 0v2.600h3a3.400 3.400 0 0 1 0 6.800h-3V18h3a6 6 0 0 0 0-12zM8 10.700v2.600h8v-2.600z',
    sack: 'M8 6V5a4 4 0 0 1 8 0v1h1.500A2.500 2.500 0 0 1 20 8.500V19a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8.500A2.500 2.500 0 0 1 6.500 6zm2 0h4V5a2 2 0 0 0-4 0zm-3 7v4h10v-4z',
    neben: 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zM15.700 13h2.600v2.700H21v2.600h-2.700V21h-2.600v-2.700H13v-2.600h2.700z',
    leit: 'M2.500 7l5 3.900L12 3.500l4.500 7.400 5-3.900-1.800 10.500H4.300zM4.500 19h15v2h-15z',
    auge: 'M12 5c5 0 8.700 3.600 10.500 7-1.800 3.400-5.500 7-10.500 7S3.300 15.400 1.500 12C3.300 8.600 7 5 12 5zm0 2.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zm0 2.300a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400z',
    blitz: 'M14.500 1.500L4.500 13.500h5.700L8.500 22.500l11-13h-6.300z',
    eis: 'M10.900 1.500h2.200v3.700l2.300-1.700 1.200 1.700-3.500 2.600v2.300l2-1.150.5-4.300 2.100.3-.3 2.800 3.200-1.900 1.100 1.900-3.200 1.850 2.600 1.150-.85 1.900-4-1.700-2 1.150 2 1.150 4-1.700.85 1.900-2.600 1.150 3.200 1.850-1.100 1.900-3.200-1.900.3 2.800-2.100.3-.5-4.300-2-1.150v2.300l3.500 2.600-1.200 1.700-2.300-1.700v3.700h-2.200v-3.700l-2.300 1.700-1.200-1.700 3.500-2.600v-2.300l-2 1.150-.5 4.300-2.100-.3.3-2.800-3.200 1.900-1.100-1.900 3.200-1.850-2.600-1.150.85-1.900 4 1.700 2-1.150-2-1.150-4 1.700-.85-1.900 2.600-1.150-3.200-1.850 1.100-1.900 3.200 1.900-.3-2.800 2.100-.3.5 4.300 2 1.150V7.800L7.400 5.200l1.200-1.700 2.300 1.700z',
    kristall: 'M12 1.500l6 6.500-2.200 12.500L12 22.500l-3.800-2L6 8zm0 3.600L8.700 8.700 12 10zM10.500 11.700l-2-.8 1.400 8 .6.300z'
  };
  AG.wannSvg = k => `<svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${SVG[k] || SVG.sack}"/></svg>`;
  const pic = k => BILD[k] ? `<img src="assets/ui/${BILD[k]}.webp" alt="" draggable="false">` : STUECK[k] ? `<img src="${AG.iconSrc(F[STUECK[k]].icon)}" alt="" draggable="false">` : SVG[k] ? `<svg class="wt-k" viewBox="0 0 24 24"><path fill-rule="evenodd" d="${SVG[k]}"/></svg>` : '';
  AG.wasBild = pic;
  /* Ein Wert im Satz: Bild, Zahl und Wort in der Farbe der Wirkung. Ist er durch Nachbarn besser geworden, steht ein grüner Pfeil dahinter. */
  const W = (k, t, plus) => `<b class="wt${plus ? ' up' : ''}" style="--w:${FARBE[k] || FARBE.plus}">${pic(k)}${t.replace(/ /g, NB)}</b>`, B = (t, plus) => `<b${plus ? ' class="up"' : ''}>${t.replace(/ /g, NB)}</b>`;
  const und = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} und ${L[L.length - 1]}`, gross = t => t.replace(/^./, c => c.toUpperCase());

  /* ---------- Wann ---------- */
  /* allein am Satzanfang · neben anderen (Reihenfolge = Reihenfolge im Satz) */
  const EINS = {
    start: () => `Zu ${B('Kampfbeginn')}`, uhr: (s, u) => s === '1' ? B('Jede Sekunde', u) : `Alle ${B(s + ' Sekunden', u)}`, krit: () => `Bei einem ${B('kritischen Treffer')}`, treffer: () => `Bei einem ${B('Treffer')}`, faehig: () => `Nach jeder ${B('Fähigkeit')}`,
    faellt: () => `Fällt ein ${B('Gegner')}`, heil: () => `Bei jeder ${B('Heilung')}`, gift: () => `Bei jeder ${B('Vergiftung')}`, schild: () => `Bei jedem neuen ${B('Schild')}`,
    getroffen: () => `Wird der Held ${B('getroffen')}`, nachbar: () => `Löst ein ${B('Nachbar')} aus` };
  const MEHR = {
    start: () => `zu ${B('Kampfbeginn')}`, uhr: (s, u) => s === '1' ? B('jede Sekunde', u) : `alle ${B(s + ' Sekunden', u)}`, krit: () => `bei einem ${B('kritischen Treffer')}`, treffer: () => `bei einem ${B('Treffer')}`, faehig: () => `nach jeder ${B('Fähigkeit')}`,
    faellt: () => `wenn ein ${B('Gegner')} fällt`, heil: () => `bei jeder ${B('Heilung')}`, gift: () => `bei jeder ${B('Vergiftung')}`, schild: () => `bei jedem neuen ${B('Schild')}`,
    getroffen: () => `wenn der Held ${B('getroffen')} wird`, nachbar: () => `wenn ein ${B('Nachbar')} auslöst` };

  /* ---------- Was ---------- */
  /* Wirkung → [Bild, Zahl mit Wort, was dahinter steht, [Wort, Erklärung]]. v = Wert, x = der Satz enthält auch etwas gegen Gegner */
  const seines = 'seines vollen Lebens', END = 'bis zum Kampfende';
  const WAS = {
    atk: v => ['atk', `${up(v)} Angriff`, '', ['Angriff', `steigt jedes Mal, ${END}`]],
    krit: v => ['krit', `${up(v)} Krit`, '', ['Krit', `mehr kritische Treffer, ${END}`]],
    tempo: v => ['tempo', `${up(Math.min(v, Q.HASTE_MAX))} Tempo`, '', ['Tempo', `Der Held schlägt ${Q.HORN_T} Sekunden lang schneller zu`]],
    amp: v => ['amp', `${up(v)} Wirkung`, 'für Fähigkeiten', ['Fähigkeiten', `jedes Mal stärker, ${END}`]],
    def: v => ['def', `+${zahl(v)} Rüstung`, '', ['Rüstung', `schwächt Schaden ab, ${END}`]],
    mana: v => ['mana', `${Math.round(v)} Mana`, '', ['Mana', 'lädt seine Fähigkeit auf']],
    wolf: v => ['atk', `${up(v)} Angriff`, 'für die ganze Expedition', ['Angriff', 'bleibt auch nach dem Kampf, bis die Expedition endet']],
    heil: (v, x) => ['heil', `${pct(v)} Heilung`, x ? 'für den Helden' : '', ['Heilung', `${pct(v)} ${seines}`]],
    schild: v => ['schild', `${pct(v)} Schild`, '', ['Schild', `fängt Schaden ab, bis zu ${pct(v)} seines Lebens`]],
    gift: v => ['gift', `${pct(v)} Gift`, 'für den Gegner', ['Gift', `jede Sekunde ${pct(v)} seines Angriffs als Schaden, bis der Kampf endet`]],
    nebel: v => ['gift', `${pct(v)} Gift`, 'für alle Gegner', ['Gift', `jede Sekunde ${pct(v)} seines Angriffs als Schaden, bis der Kampf endet`]],
    knall: v => ['gift', `${zahl(v)}× Gift`, 'auf einen Schlag', ['Knall', `Der Gegner mit dem meisten Gift nimmt sofort den Schaden von ${zahl(v)} Sekunden`]],
    stich: v => ['stich', `${pct(v)} Stich`, 'gegen einen Gegner', ['Stich', `trifft den nächsten Gegner mit ${pct(v)} ${seines}`]],
    stachel: v => ['stich', `${zahl(v)}× Rüstung`, 'als Stich', ['Stich', `trifft den nächsten Gegner mit der ${zahl(v)}-fachen Rüstung des Helden`]],
    biene: v => ['biene', `${pct(v)} Schaden`, 'durch eine Biene', ['Biene', `sticht den nächsten Gegner mit ${pct(v)} seines Angriffs`]],
    irr: v => ['irr', `${pct(v)} Schaden`, 'durch drei Irrlichter', ['Irrlichter', `treffen die drei nächsten Gegner mit ${pct(v)} seines Angriffs`]],
    hieb: v => ['hieb', `${pct(v)} Schaden`, 'mit einem Hieb', ['Hieb', `trifft seinen Gegner mit ${pct(v)} seines Angriffs`]]
  };
  const FEIND = ['gift', 'nebel', 'knall', 'stich', 'stachel', 'biene', 'irr', 'hieb'];
  const FX = { atkP: ['atk', 'Angriff'], hpP: ['heil', 'Leben'], crit: ['krit', 'Krit'], def: ['def', 'Rüstung'], amp: ['amp', 'Wirkung'], healUp: ['heil', 'Heilung'], spdP: ['tempo', 'Tempo'] }, fxN = (k, v) => k === 'def' ? '+' + zahl(v) : up(v);
  const NACHBARN = ['kette', 'Nachbarn', 'alle Fundstücke, die direkt daneben liegen'], NACHBAR = ['kette', 'Nachbar', 'ein Fundstück, das direkt daneben liegt'];
  const ZAEHLT = { sack: ['jedes ', j => st(j.f), j => st(j.f) + 'e', ' im Rucksack', 'Stück'], zeug: ['jede ', () => 'Ausrüstung', () => 'Ausrüstungsteile', ' daneben', 'Teil'], waffe: ['jede ', () => 'Waffe', () => 'Waffen', ' daneben', 'Waffe'],
    farben: ['jede ', () => 'Familie', () => 'Familien', ' daneben', 'Familie'], leer: ['jedes ', () => 'leere Feld', () => 'leere Felder', ' daneben', 'Feld'] };

  const JE1 = `einmal${NB}pro${NB}Sekunde`;
  /* f = Sorte oder Stand im Rucksack; f.mz = Mehrzahl, auch wo es nur eins ist (zum Vergleich mit mehr Sternen) */
  const wald = f => {
    const D = AG.waldDef(f), m = AG.waldM(f), p = AG.waldP(f), sec = zahl(p), s = AG.findStars(f), g = { id: f.id, as: f.as, s: f.s, gr: f.gr, jn: f.jn }, m0 = AG.waldM(g), sec0 = zahl(AG.waldP(g));
    if (D.kopie) return ['neben', `Macht das Fundstück ${B('links daneben')} nach, mit ${s > 1 ? `${W('stern', s + ' Sternen')}` : `${W('stern', 'einem Stern')}`}.`, []];
    if (D.w.length) {
      const K = Object.keys(D.a), x = K.length < 3 && K.some(k => FEIND.includes(k)), R = K.map(k => { const a = WAS[k](D.a[k] * m, x), b = WAS[k](D.a[k] * m0, x); return { t: W(a[0], a[1], a[1] !== b[1]) + (a[2] ? ' ' + a[2] : ''), n: a[2], h: [a[0], a[3][0], a[3][1]] }; });
      const ev = Object.keys(MEHR).filter(w => D.w.includes(w)), uhr = ev.includes('uhr'), ic = uhr ? 'uhr' : ev.find(w => w !== 'start' && w !== 'faellt') || ev[0], one = ev.length < 2, when = one ? EINS[ev[0]](sec, sec !== sec0) : gross(und(ev.map(w => MEHR[w](sec, sec !== sec0))));
      const rest = !uhr && !(one && ev[0] === 'start') ? ` Höchstens${NB}${sec === '1' ? sec !== sec0 ? `<b class="up">${JE1}</b>` : JE1 : `alle${NB}${sec !== sec0 ? `<b class="up">${sec}${NB}Sekunden</b>` : `${sec}${NB}Sekunden`}`}.` : '';
      const was = D.zs ? `alle ${B(st(D.zs) + 'e')} im Rucksack` : `alle ${B('Nachbarn')}`, h = R.map(r => r.h), wenn = /^(Wird|Löst|Fällt)/.test(when) ? ',' : /wenn /.test(when) ? ',' : '';
      if (D.z && !R.length) return [ic, `${when}${wenn} lösen ${was} mit aus.${rest}`, D.zs ? [] : [NACHBARN], uhr ? sec : '', sec !== sec0];
      const text = R.length === 1 ? R[0].t : R.some(r => r.n) ? R.map(r => r.t).join(', ').replace(/, (?=[^,]*$)/, R.length > 2 ? ' und ' : ', ') : und(R.map(r => r.t));
      if (D.z) h.push(NACHBARN); else if (ev.includes('nachbar') && h.length < 2) h.push(NACHBAR);
      return [ic, `${when}: ${text}${D.z ? `, und ${was} lösen mit aus` : ''}.${rest}`, h, uhr ? sec : '', sec !== sec0];
    }
    const j = D.je, n = f.jn || 0;
    if (j) {
      const Z = ZAEHLT[j.t], wo = Z ? n ? `durch ${B(n > 1 ? `${n} ${Z[2](j)}` : `${{ sack: 'ein', leer: 'ein' }[j.t] || 'eine'} ${j.t === 'leer' ? 'leeres Feld' : Z[1](j)}`)}${Z[3]}` : `für ${Z[0]}${B(Z[1](j))}${Z[3]}` : '';
      if (j.st) return ['sack', `Alle ${B(st(j.f) + 'e')} wirken ${W('plus', `${pct(j.st * s * (n || 1))} stärker`)} ${wo}.`, []];
      const k = Object.keys(j.fx), T = a => (j.fx.amp ? `${B('Fähigkeiten')}: ` : '') + und(k.map(x => W(FX[x][0], `${fxN(x, j.fx[x] * m * a)} ${FX[x][1]}`, m !== m0)));
      if (j.t === 'ecke') return ['neben', `Liegt sie in einer ${B('Ecke')} des Rucksacks: ${T(1)}.`, []];
      return [j.t === 'sack' ? 'sack' : 'neben', `${T(n || 1)} ${wo}${n > 1 ? `, ${k.map(x => fxN(x, j.fx[x] * m)).join(' und ')} je ${Z[4]}` : ''}.`, []];
    }
    if (D.nb) { const b = D.nb, wer = b.f === '*' ? `Alle ${B('Fundstücke')} daneben` : b.f === 'uhr' ? `Fundstücke daneben, die ${B('alle paar Sekunden')} auslösen, tun das` : `${B(st(b.f) + 'e')} daneben`;
      return ['neben', b.st ? `${wer} wirken ${W('plus', `${pct(b.st * s)} stärker`)}.` : b.f === 'uhr' ? `${wer} ${W('plus', `${pct(b.fl * s)} öfter`)}.` : `${wer} lösen ${W('plus', `${pct(b.fl * s)} öfter`)} aus.`, []]; }
    if (D.eq) { const k = Object.keys(D.eq)[0], a = { krit: `Jeder ${B('kritische Treffer')} zählt auch als ${B('Fähigkeit')}`, getroffen: `Wird ein Held ${B('getroffen')}, zählt das auch als ${B('kritischer Treffer')}`, heil: `Jede ${B('Heilung')} zählt auch als ${B('Vergiftung')}` }[k];
      return ['leit', `${a}. Das gilt für alle Helden.`, [['kette', 'Das heißt', { faehig: 'Krits lösen auch Stücke aus, die auf eine Fähigkeit warten', krit: 'Treffer auf deine Helden lösen auch Stücke aus, die auf einen Krit warten', gift: 'Heilungen lösen auch Stücke aus, die auf eine Vergiftung warten' }[D.eq[k]]]]]; }
    if (D.alle) { const A = D.alle;
      return A.t === 'farben' ? ['leit', `Alle Fundstücke wirken ${W('plus', `${pct(A.st * (n || 1))} stärker`)} ${n ? `durch ${B(n > 1 ? `${n} Familien` : 'eine Familie')}` : `für jede ${B('Familie')}`} im Rucksack.`, []]
        : ['leit', `Fundstücke mit ${B(A.t === 'gross' ? 'mehr als einem Feld' : 'nur einem Feld')} wirken ${W('plus', `${pct(A.st)} stärker`)}.`, []]; }
    const x = D.fx, gz = v => `+${zahl(v)}${NB}%`;
    if (x.grow) return ['faellt', `Nach jedem ${B('gewonnenen Kampf')}: ${W('atk', `${gz(x.grow * s)} Angriff`)} und ${W('heil', `${gz(x.grow * s)} Leben`)} für die ganze Expedition.${f.gr ? ` Bisher${NB}${gz(f.gr * m / s)}.` : ''}`, []];
    if (x.ward) return ['auge', `${s > 1 || f.mz ? `Die ersten ${B(`${s} Großangriffe`)} im Kampf gehen` : `Der erste ${B('Großangriff')} im Kampf geht`} daneben. Danach bekommen alle Helden ${W('schild', `${pct(x.wardUp)} Schild`)}.`, [['schild', 'Schild', `fängt Schaden ab, bis zu ${pct(x.wardUp)} ihres Lebens`]]];
    if (x.lift) return ['leit', `Fundstücke daneben zählen ${W('stern', 'einen Stern')} höher. Mehr als drei Sterne gibt es nicht.`, []];
    if (x.rise) return ['leit', `Fällt ein Held, steht er mit ${W('heil', `${pct(x.rise)} Leben`)} wieder auf. Das geht einmal je Held und Kampf.`, []];
    if (x.full) return ['leit', `Jede ${B('Fähigkeit')} deiner Helden wirkt ${W('plus', 'zweimal')} und löst Fundstücke zweimal aus.`, []];
    if (x.crown) return ['leit', `Jedes ${B('Gift')} deiner Helden wirkt ${W('gift', x.crown === 1 ? 'doppelt so stark' : `${zahl(1 + x.crown)}-mal so stark`)}.`, []];
    if (x.root) return ['leit', `Jeder ${B('Stich')} deiner Helden trifft auch die Gegner daneben, mit voller Kraft.`, [['stich', 'Stich', 'Dornen, die ein Fundstück auf einen Gegner wirft']]];
    return ['sack', `${und(Object.keys(x).filter(k => FX[k]).map(k => W(FX[k][0], `${fxN(k, x[k] * m)} ${FX[k][1]}`)))}, den ganzen Kampf.`, []];
  };

  /* ---------- Kristallgrotte ---------- */
  /* x = Wirkung, s = Sterne, e = alle wie viel Sekunden sich der Kristall entlädt */
  const lv = (v, s) => Array.isArray(v) ? v[s - 1] : v * s, alle = e => `Alle ${B(e + ' Sekunden')}: `, SH = v => ['schild', 'Schild', `fängt Schaden ab, bis zu ${pct(v)} seines Lebens`], HE = v => ['heil', 'Heilung', `${pct(v)} ${seines}`], MA = ['mana', 'Mana', 'lädt seine Fähigkeit auf'];
  const ANG = v => ['blitz', 'Schaden', `${pct(v)} seines Angriffs`], GOLD = ['stern', 'Sternfeld', 'die goldene Marke an einem Stück Ausrüstung'], LAD = ['mana', 'Kristalle', 'laden sich im Kampf auf und entladen sich'];
  const GROTTE = {
    quarzsplitter: (x, s) => ['faehig', `Jede ${B('Fähigkeit')} hat ${W('amp', `${up(x.amp * s)} Wirkung`)}.`, []],
    grubenhacke: (x, s) => ['treffer', `Jeder ${B('Treffer')} ignoriert ${W('def', `${pct(lv(x.pierce, s))} der Rüstung`)} des Gegners.`, []],
    tropfstein: (x, s) => ['heil', `Der Held hat ${W('heil', `${up(x.hpP * s)} Leben`)}, den ganzen Kampf.`, []],
    katzengold: (x, s) => ['krit', `${W('krit', `${up(x.crit * s)} Krit`)}, und kritische Treffer richten ${W('atk', `${pct(x.critDmg * s)} mehr Schaden`)} an.`, []],
    geode: (x, s) => ['start', `Zu ${B('Kampfbeginn')}: ${W('schild', `${pct(x.startShield * s)} Schild`)}.`, [SH(x.startShield * s)]],
    spinnenseide: (x, s) => ['treffer', `Jeder ${B('Treffer')} bremst den Gegner um ${W('tempo', pct(lv(x.slow, s)))}.`, []],
    blitzkristall: (x, s, e) => ['uhr', `${alle(e)}${W('blitz', `${pct(x.zap * s)} Schaden`)} auf zwei Gegner.`, [ANG(x.zap * s)], e],
    bergkristall: (x, s, e) => ['uhr', `${alle(e)}${W('schild', `${pct(x.kshield * s)} Schild`)}.`, [SH(x.kshield * s)], e],
    rosenquarz: (x, s, e) => ['uhr', `${alle(e)}${W('heil', `${pct(x.kheal * s)} Heilung`)}.`, [HE(x.kheal * s)], e],
    saphir: (x, s, e) => ['uhr', `${alle(e)}${W('mana', `${Math.round(x.kmana * s)} Mana`)}.`, [MA], e],
    sonnenstein: (x, s, e) => ['uhr', `${alle(e)}${W('tempo', `${up(x.khaste * s)} Tempo`)}.`, [['tempo', 'Tempo', `Der Held schlägt ${Q.SUN_T} Sekunden lang schneller zu`]], e],
    eiskristall: (x, s, e) => ['uhr', `${alle(e)}Ein Gegner ist ${W('eis', `${zahl(lv(x.kice, s))} Sekunden`)} eingefroren und kann nichts tun.`, [], e],
    echokristall: (x, s, e) => ['uhr', `${alle(e)}Löst ${W('stern', 'goldene Sternfelder')} sofort aus${s > 1 ? `, ${s}-mal` : ''}.`, [GOLD], e],
    stimmgabel: (x, s) => ['neben', `${B('Kristalle')} daneben entladen sich ${W('plus', s > 1 ? `${s} Sekunden früher` : 'eine Sekunde früher')}.`, [LAD]],
    klangschale: (x, s) => ['kristall', `Jede ${B('Entladung')} eines Kristalls: ${W('atk', `${up(x.tone * s)} Angriff`)}.`, [['atk', 'Angriff', `steigt jedes Mal, ${END}`]]],
    kristallkugel: (x, s) => ['faehig', `Nach jeder ${B('Fähigkeit')} entladen sich seine Kristalle ${W('plus', `${x.orb * s} Sekunden früher`)}.`, [LAD]],
    prisma: () => ['leit', `${B('Kristalle')} daneben entladen sich ${W('plus', 'doppelt')}.`, [LAD]],
    wunschstern: () => ['leit', `Alle ${W('stern', 'Sternfelder')} an Stücken daneben gelten als erfüllt.`, [GOLD]],
    kristallharfe: () => ['leit', `Nach jeder ${B('Fähigkeit')} entladen sich alle Kristalle des Helden. Höchstens${NB}alle${NB}3${NB}Sekunden.`, [LAD]],
    diamantherz: x => ['leit', `Jeder ${W('schild', 'Schild')} deiner Helden hält ${W('plus', x.hold === 1 ? 'doppelt so viel' : `${zahl(1 + x.hold)}-mal so viel`)} aus.`, []]
  };

  const bau = o => { const D = F[o.id], s = AG.findStars(o); return D.wald ? wald(o) : GROTTE[o.id.slice(2)] ? GROTTE[o.id.slice(2)](D.fx, s, D.kri ? o.e || AG.krSec(o.id, 0, s) : 0) : null; };
  const glatt = t => t.replace(/<[^>]*>/g, '');
  /* Zwei Fassungen desselben Satzes (mit weniger und mit mehr Sternen): Jede Zahl, die sich ändert, steht als „16 % → 32 %“ da */
  const ZAHL = /([+−]?\d+(?:,\d+)?(?:×|\u00a0?%)?)/;
  const schritt = (alt, neu) => {
    const m = neu.includes(JE1) && alt.match(/alle\u00a0[\d,]+\u00a0Sekunden(?=\.$)/);   // „höchstens alle 1,5 Sekunden“ wird zu „einmal pro Sekunde“
    if (m) return schritt(alt.replace(m[0], JE1), neu).replace(JE1, `<i class="vor">${m[0]}${NB}→</i> ${JE1}`);
    const a = alt.split(ZAHL), b = neu.split(ZAHL);
    return a.length !== b.length || a.some((t, i) => i % 2 === 0 && t !== b[i]) ? neu : b.map((t, i) => i % 2 && t !== a[i] ? `<i class="vor">${a[i]}${NB}→${NB}</i>${t}` : t).join(''); };
  /* f.von = Zahl der Sterne vorher: Der Satz zeigt, was sich mit den neuen Sternen (f.s) ändert */
  AG.satz = f => {
    const o = typeof f === 'string' ? { id: f } : f, a = bau(o);
    if (a && o.von) { a[1] = schritt(bau(Object.assign({}, o, { s: o.von, von: 0, mz: 1 }))[1], a[1]);
      if (glatt(a[1]).length > 145) a[1] = a[1].replace(/ Höchstens[^.<]*\.$/, ''); }   // drei Wirkungen mit Vorher und Nachher: Die Pause ändert sich nicht und hat keinen Platz mehr
    return a && { ic: a[0], s: a[1], h: a[2] || [], sec: a[3] ? String(a[3]) : '', fx: !!a[4], n: a[1].replace(/<[^>]*>/g, '').length + (a[1].match(/<img|<svg/g) || []).length * 2 };
  };
  /* Derselbe Satz ohne Bilder und Farben */
  AG.satzText = f => glatt(AG.satz(f).s);
  /* Nur was es bringt, für eine Zeile: „+34 % Angriff“ */
  AG.wertText = f => { const w = AG.satz(f).s.match(/<b class="wt.*?<\/b>/g); return w ? w.map(glatt).join(', ') : 'löst Nachbarn aus'; };
})();
