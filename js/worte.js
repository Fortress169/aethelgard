/* Worte und Zeichen zu den Fundstücken:
     AG.kurzText(id)    der knappe Satz auf der Karte im Fenster „Wähle ein Fundstück“, ohne Zahlen, höchstens drei schmale Zeilen
     AG.kartenName(id)  der Name mit der Stelle, an der er auf der schmalen Karte getrennt wird
     AG.wannSvg(k)      Zeichen für einen Anlass (Uhr, Krit, Heilung, …)
   Was ein Stück genau macht, steht überall in den Sätzen aus js/regel.js. */
(function () {
  const F = AG.FINDS;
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
    leitwolf: 'Löst alle Jagd-Stücke auf einmal aus', urwurzel: 'Stiche treffen auch Gegner daneben', bernsteintropfen: 'Gefallene Helden stehen wieder auf', vollmond: 'Jede Fähigkeit wirkt noch einmal',
    kroetenkrone: 'Jedes Gift wirkt doppelt so stark', feenstaub: 'Nachbarn zählen einen Stern höher', mondwolf: 'Jeder Krit zählt auch als Fähigkeit', igelkoenig: 'Getroffen werden zählt auch als Krit',
    bienenkoenigin: 'Jede Heilung zählt auch als Vergiftung', hexenkessel: 'Viele Familien machen alles stärker', steinriese: 'Stärkt alle großen Fundstücke', wichtelkoenig: 'Stärkt alle kleinen Fundstücke',
    // Kristallgrotte
    quarzsplitter: 'Macht alle Fähigkeiten stärker', grubenhacke: 'Treffer gehen durch die Rüstung', tropfstein: 'Gibt dem Helden mehr Leben', katzengold: 'Mehr Krits, und jeder trifft härter',
    geode: 'Großer Schild zu Kampfbeginn', spinnenseide: 'Treffer bremsen den Gegner', blitzkristall: 'Schleudert Blitze auf zwei Gegner', bergkristall: 'Gibt dem Helden immer wieder Schild',
    rosenquarz: 'Heilt den Helden immer wieder', saphir: 'Gibt dem Helden immer wieder Mana', sonnenstein: 'Macht den Helden immer wieder schnell', eiskristall: 'Friert immer wieder einen Gegner ein',
    echokristall: 'Löst goldene Sternfelder aus', stimmgabel: 'Kristalle daneben laden schneller', klangschale: 'Jede Entladung gibt Angriff', 
    prisma: 'Kristalle daneben entladen doppelt', wunschstern: 'Sternfelder daneben gelten immer', kristallharfe: 'Fähigkeiten entladen alle Kristalle', diamantherz: 'Schilde halten doppelt so viel aus',
    // Grotte groß
    echogeode: "Jeder neue Schild löst Nachbarn aus", kristallfee: "Gibt dem Helden immer wieder Schild", kristallmammut: "Großer Schild, der immer wieder kommt", glasskorpion: "Jeder neue Schild wirft Splitter", glasqualle: "Gibt Schild, wenn ein Nachbar auslöst", prismalaterne: "Stärkt alle Kristall-Stücke daneben", kristallthron: "Stärkere Schilde je Kristall-Stück", diamantkaefer: "Gibt Schild, wenn der Held getroffen wird", kronleuchter: "Jeder neue Schild bringt mehr Schild und Splitter", geisterharfe: "Schild zum Start und für jeden Besiegten", klopfgeist: "Treffer lösen alle Nachbarn aus", beisshacke: "Treffer brechen die Rüstung des Gegners", eisennashorn: "Treffer bringen einen schweren Schlag dazu", donnerhammer: "Treffer schlagen nach und betäuben", magnetwicht: "Erz-Stücke daneben lösen öfter aus", erzwurm: "Mehr Angriff für jedes Erz-Stück", goldesel: "Jeder Sieg bringt mehr Sternfunken", zahnradmaus: "Bricht Rüstung, wenn ein Nachbar auslöst", wanderamboss: "Im Kampf immer mehr Rüstung und Angriff", maulwurfgraf: "Bricht allen Gegnern die Rüstung", splitterluchs: "Jeder Krit gibt Schild und Splitter", steinadler: "Jeder Krit bricht Rüstung", spiegelkatze: "Jeder neue Schild gibt mehr Krit", kristallkugel: "Jeder neue Schild gibt Mana", smaragdkroete: "Jeder neue Schild vergiftet", kristallwidder: "Jeder neue Schild bringt einen Schlag", kristallschwan: "Jede Fähigkeit gibt Schild", meteor: "Fähigkeiten schlagen ein und betäuben", pilzkrabbe: "Jede Vergiftung gibt Schild", rostschnecke: "Jede Vergiftung bricht Rüstung", uhrwerkfalke: "Treffer geben Krit und Tempo", sternenlore: "Treffer geben Mana", quecksilbergeist: "Treffer vergiften stark", panzerassel: "Treffer geben Schild", grubenlaterne: "Die ganze Reihe löst öfter aus", einsiedlerkrebs: "Stärkt seinen einzigen Nachbarn", hoehlenkrake: "Stärker für jeden Nachbarn", sternmull: "Stärker für jeden Stern daneben", siebenschlaefer: "Wacht selten auf, schlägt dann hart zu", drachenei: "Nach vier Siegen schlüpft etwas", bergherz: "Schilde halten doppelt so viel aus", zwergenkoenig: "Jeder Treffer bricht Rüstung", spiegelkoenigin: "Schilde zählen auch als Fähigkeit", runenschmied: "Treffer zählen auch als Krit", goldenegans: "Legt nach jedem Sieg Sternfunken", bodenlosetasche: "Der Rucksack ist sofort ganz groß", glockengeist: "Schild und Treffer lösen Nachbarn aus", kristallnixe: "Schild mit der Zeit und durch Nachbarn", glasnatter: "Schilde und Krits vergiften und splittern", bohrkaefer: "Bricht Rüstung durch Treffer und Nachbarn", donnerbueffel: "Treffer lösen einen gewaltigen Stoß aus", diamantbaer: "Schild von allen Seiten", orakel: "Schild und Fähigkeit geben Mana", goldphoenix: "Gibt Krit und bricht Rüstung", froschkoenig: "Schild und Gift vergiften weiter", saeuredrache: "Vergiftet und zersetzt Rüstung", sternenzug: "Viel Mana durch Treffer und mit der Zeit", schwanenkoenigin: "Schild und Irrlichter", uhrwerkeule: "Treffer geben Krit, Mana und Tempo", goldenesvlies: "Schild und Krit schlagen nach", kometendrache: "Fähigkeiten lassen Kometen fallen", geisterkapelle: "Schild und Tempo", saebelzahntiger: "Krits geben Angriff, Schild und Splitter", kristalldrache: "Immer wieder Schild und Irrlichter"
  };
  AG.kurzText = id => KURZ[id.slice(2)] || '';
  /* Wo ein langer Name auf der schmalen Karte getrennt wird */
  const TRENN = ['Quarz|splitter', 'Gruben|hacke', 'Katzen|gold', 'Spinnen|seide', 'Blitz|kristall', 'Berg|kristall', 'Rosen|quarz', 'Sonnen|stein', 'Eis|kristall', 'Echo|kristall', 'Stimm|gabel', 'Klang|schale', 'Kristall|kugel', 'Wunsch|stern',
    'Kristall|harfe', 'Diamant|herz', 'Eschen|zweig', 'Wolfs|mantel', 'Feen|glocke', 'Honig|drache', 'Mond|splitter', 'Sternen|sand', 'Schleim|ling', 'Nattern|zahn', 'Kristall|pilz', 'Regen|bogen', 'Drachen|hort', 'Hexen|kessel', 'Totem|pfahl', 'Hexen|besen', 'Nimmer|satt', 'Blut|fleder'];
  AG.kartenName = id => TRENN.reduce((n, t) => n.replace(t.replace('|', ''), t.replace('|', '\u00ad')), F[id].short || F[id].name);

  /* ---------- Zeichen ---------- */
  /* Kette: Stücke, die sich gegenseitig auslösen. */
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
})();
