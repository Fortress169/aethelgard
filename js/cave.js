/* Der Schatz der Kristallgrotte: 64 neue Stücke, dazu 64 bekannte aus dem Flüsterwald (js/forest.js, dort steht auch der Bauplan der Einträge).
   Es gelten dieselben Regeln wie im Wald. Drei Familien kommen mit in die Tiefe (Jagd, Mond, Pilz), zwei bleiben draußen (Dorn, Blüte),
   dafür gibt es zwei neue:
     Kristall  Wann: ein Träger bekommt einen Schild · Was: Schilde und Splitter (prall: so viel vom Schild des Trägers als Schaden)
     Erz       Wann: ein Träger trifft · Was: bricht Rüstung (bruch: Anteil der anfänglichen Rüstung, beben: bei allen Gegnern), betäubt (dumpf: Sekunden)
   Neu in den Daten:
     nb.f  'reihe' = Fundstücke, die in derselben Reihe liegen · 'einzig' = das Fundstück, wenn genau eins anliegt
     je.t  'funde' = anliegende Fundstücke · 'sterne' = Sterne der anliegenden Fundstücke
     fx    gold: Sternfunken nach jedem Sieg (je Stern) · egg: schlüpft nach so vielen Siegen (wird: was daraus wird)
           hold: Schilde halten so viel mehr aus · rost: jeder Treffer nimmt so viel Rüstung · bag: Rucksack sofort ausgewachsen
     tr    in welchen Gebieten es zu finden ist (AG.TREASURES) · gx: ab so vielen gewerteten Expeditionen in der Grotte (AG.Save.state.gx) */
{
  const F = AG.FINDS;
  const L = [
    // ---------- Kristall ----------
    ['echogeode', 'Echogeode', 'kristall', '1x1', 'schild', 3, {}, { z: 1 }, 'Ruft man hinein, antwortet jemand anderes.'],
    ['kristallfee', 'Kristallfee', 'kristall', '1x2', 'uhr', 3, { schild: 0.8 }, {}, 'Klirrt leise, wenn sie lacht.'],
    ['kristallmammut', 'Kristall\u00ADmammut', 'kristall', '2x2', 'start uhr', 5, { schild: 0.5, prall: 0.25 }, {}, 'Schmilzt nicht. Schmollt nur.'],
    ['glasskorpion', 'Glas\u00ADskorpion', 'kristall', 'X./XX', 'schild', 3, { prall: 3.5 }, {}, 'Durchsichtig. Bis er zusticht.'],
    ['glasqualle', 'Glasqualle', 'kristall', '1x1', 'nachbar', 3, { schild: 1 }, {}, 'Schwebt. Niemand weiß, worin.'],
    ['prismalaterne', 'Prisma\u00ADlaterne', 'kristall', '1x2', '', 0, {}, { nb: { f: 'kristall', st: 0.3 } }, 'Aus einem Licht macht sie sieben.'],
    ['kristallthron', 'Kristall\u00ADthron', 'kristall', 'X./XX', '', 0, {}, { je: { t: 'sack', f: 'kristall', fx: { hold: 0.1 } } }, 'Bequem ist er nicht. Darum geht es auch nicht.'],
    ['diamantkaefer', 'Diamant\u00ADkäfer', 'kristall', '1x1', 'getroffen', 5, { schild: 0.8, prall: 0.6 }, {}, 'Wer drauftritt, braucht neue Schuhe.'],
    ['kronleuchter', 'Kron\u00ADleuchter', 'kristall', '.X./XXX/.X.', 'schild', 3, { prall: 2.1, schild: 0.6 }, {}, 'Hängt an nichts. Das beunruhigt ihn nicht.'],
    ['geisterharfe', 'Geister\u00ADharfe', 'kristall', '2x1', 'start faellt', 3, { schild: 1.5 }, {}, 'Spielt nur Abschiedslieder. Für die anderen.'],
    // ---------- Erz ----------
    ['klopfgeist', 'Klopfgeist', 'erz', '1x1', 'treffer', 3, {}, { z: 1 }, 'Klopft dreimal. Dann ist Ruhe. Dann klopft er wieder.'],
    ['beisshacke', 'Beißhacke', 'erz', '1x2', 'treffer', 3, { bruch: 1.4 }, {}, 'Gräbt gern. Kaut noch lieber.'],
    ['eisennashorn', 'Eisen\u00ADnashorn', 'erz', '2x2', 'treffer', 5, { hieb: 2.1 }, {}, 'Bremsen hat niemand eingebaut.'],
    ['donnerhammer', 'Donner\u00ADhammer', 'erz', 'XXX/.X.', 'treffer', 8, { dumpf: 0.45, hieb: 1.1 }, {}, 'Erst kommt der Schlag, dann das Echo.'],
    ['magnetwicht', 'Magnet\u00ADwicht', 'erz', '1x2', '', 0, {}, { nb: { f: 'erz', fl: 0.6 } }, 'Sehr anziehend. Leider auch für Löffel.'],
    ['erzwurm', 'Erzwurm', 'erz', 'X./XX', '', 0, {}, { je: { t: 'sack', f: 'erz', fx: { atkP: 0.12 } } }, 'Frisst sich satt und wird nur länger.'],
    ['goldesel', 'Goldesel', 'erz', '2x1', '', 0, {}, { fx: { gold: 2 } }, 'Bitte nicht unter ihm stehen bleiben. Oder gerade doch.'],
    ['zahnradmaus', 'Zahnrad\u00ADmaus', 'erz', '1x1', 'nachbar', 3, { bruch: 2 }, {}, 'Tickt, wenn sie Hunger hat.'],
    ['wanderamboss', 'Wander\u00ADamboss', 'erz', 'X./XX', 'uhr', 3, { def: 1.5, atk: 0.7 }, {}, 'Hat Füße bekommen. Und Heimweh.'],
    ['maulwurfgraf', 'Maulwurf\u00ADgraf', 'erz', '1x1', 'start faellt', 3, { beben: 5 }, {}, 'Kommt immer von unten. Das ist eine Frage des Stils.'],
    // ---------- Brücken: jede Richtung, an der eine neue Familie beteiligt ist ----------
    ['splitterluchs', 'Splitter\u00ADluchs', 'jagd kristall', '2x1', 'krit', 3, { schild: 0.5, prall: 0.7 }, {}, 'Jede Pfote ein kleines Unwetter.'],
    ['steinadler', 'Steinadler', 'jagd erz', '1x1', 'krit', 3, { bruch: 1.3 }, {}, 'Fliegt. Fragt nicht, wie.'],
    ['spiegelkatze', 'Spiegel\u00ADkatze', 'kristall jagd', '1x1', 'schild', 3, { krit: 1.6 }, {}, 'Welche von beiden ist echt? Beide sagen: ich.'],
    ['kristallkugel', 'Kristall\u00ADkugel', 'kristall mond', '1x1', 'schild', 3, { mana: 2.4 }, {}, 'Zeigt die Zukunft. Meistens Nebel.'],
    ['smaragdkroete', 'Smaragd\u00ADkröte', 'kristall pilz', '1x1', 'schild', 3, { gift: 2.2 }, {}, 'Schmuck, den man nicht anfassen sollte.'],
    ['kristallwidder', 'Kristall\u00ADwidder', 'kristall erz', '2x1', 'schild', 5, { hieb: 2.2 }, {}, 'Mit dem Kopf durch jede Wand. Die Wand ist schon gewarnt.'],
    ['kristallschwan', 'Kristall\u00ADschwan', 'mond kristall', '.X/XX', 'faehig', 3, { schild: 1.3 }, {}, 'War nie ein hässliches Entlein. Sagt er.'],
    ['meteor', 'Meteor', 'mond erz', '2x2', 'faehig', 5, { hieb: 2.3, dumpf: 0.3 }, {}, 'Schlecht gelaunt seit dem Aufprall.'],
    ['pilzkrabbe', 'Pilzkrabbe', 'pilz kristall', '2x1', 'gift', 3, { schild: 0.8 }, {}, 'Trägt ihren Garten immer bei sich.'],
    ['rostschnecke', 'Rost\u00ADschnecke', 'pilz erz', '1x1', 'gift', 3, { bruch: 1.7 }, {}, 'Wo sie war, quietscht es.'],
    ['uhrwerkfalke', 'Uhrwerk\u00ADfalke', 'erz jagd', '1x2', 'treffer', 3, { krit: 0.8, tempo: 0.7 }, {}, 'Einmal aufziehen, dann Deckung.'],
    ['sternenlore', 'Sternen\u00ADlore', 'erz mond', '2x1', 'treffer', 3, { mana: 1.6 }, {}, 'Fährt nachts. Lädt Licht. Fragt nicht nach dem Weg.'],
    ['quecksilbergeist', 'Quecksilber\u00ADgeist', 'erz pilz', '.X/XX', 'treffer', 3, { gift: 1.8 }, {}, 'Nicht aufwischen. Er mag das nicht.'],
    ['panzerassel', 'Panzer\u00ADassel', 'erz kristall', '1x1', 'treffer', 3, { schild: 0.8 }, {}, 'Rollt sich ein und die Sache aus.'],
    // ---------- Einzelgänger: ihr Wert hängt vom Platz ab ----------
    ['grubenlaterne', 'Gruben\u00ADlaterne', '', '1x1', '', 0, {}, { nb: { f: 'reihe', fl: 0.22 } }, 'Das Licht darin hat eigene Pläne.'],
    ['einsiedlerkrebs', 'Einsiedler\u00ADkrebs', '', '1x1', '', 0, {}, { nb: { f: 'einzig', st: 0.35 } }, 'Einen Freund hält er aus. Zwei sind ihm zu laut.'],
    ['hoehlenkrake', 'Höhlen\u00ADkrake', '', '2x2', '', 0, {}, { je: { t: 'funde', fx: { atkP: 0.14, hpP: 0.08 } } }, 'Acht Arme, und jeder hält etwas fest.'],
    ['sternmull', 'Sternmull', '', '1x1', '', 0, {}, { je: { t: 'sterne', fx: { atkP: 0.03, hpP: 0.02 } } }, 'Sieht nichts. Riecht jeden Stern.'],
    ['siebenschlaefer', 'Sieben\u00ADschläfer', '', '1x1', 'uhr', 15, { hieb: 2.6 }, {}, 'Wacht selten auf. Dann aber richtig.'],
    ['drachenei', 'Drachenei', '', '2x2', '', 0, {}, { fx: { egg: 4 }, wird: 'f_kristalldrache' }, 'Warm. Und es hat eben gezwinkert.']
  ];
  const G = [
    ['bergherz', 'Herz des Berges', 'kristall', '', 0, { fx: { hold: 1 }, short: 'Berg\u00ADherz' }, 'Schlägt einmal im Jahr. Heute war es so weit.'],
    ['zwergenkoenig', 'Zwergen\u00ADkönig', 'erz', '', 0, { fx: { rost: 0.02 } }, 'Kleiner König, großer Hammer.'],
    ['spiegelkoenigin', 'Spiegel\u00ADkönigin', 'kristall mond', '', 0, { eq: { schild: 'faehig' } }, 'Sie fragt schon lange niemanden mehr, wer die Schönste ist.'],
    ['runenschmied', 'Runen\u00ADschmied', 'erz jagd', '', 0, { eq: { treffer: 'krit' } }, 'Schlägt nie daneben. Nie.'],
    ['goldenegans', 'Goldene Gans', '', '', 0, { fx: { gold: 4 } }, 'Wer sie anfasst, klebt fest. Wer sie füttert, wird reich.'],
    ['bodenlosetasche', 'Bodenlose Tasche', '', '', 0, { fx: { bag: 2 } }, 'Unten liegt noch eine Tasche.']
  ];
  const R = [
    ['glockengeist', 'Glocken\u00ADgeist', 'echogeode', 'klopfgeist', 'Einer ruft, einer klopft. Schlafen kann hier niemand.'],
    ['kristallnixe', 'Kristallnixe', 'kristallfee', 'glasqualle', 'Singt so hoch, dass Gläser mitsingen.', '1x2'],
    ['glasnatter', 'Glasnatter', 'glasskorpion', 'natternzahn', 'Man sieht genau, was sie gestern gegessen hat.', '2x2'],
    ['bohrkaefer', 'Bohrkäfer', 'beisshacke', 'zahnradmaus', 'Durch Granit in vier Minuten.', '1x2'],
    ['donnerbueffel', 'Donner\u00ADbüffel', 'eisennashorn', 'donnerhammer', 'Das Gewitter läuft auf vier Beinen.', '2x2', 0.7],
    ['diamantbaer', 'Diamantbär', 'kristallmammut', 'diamantkaefer', 'Funkelt freundlich. Ist er nicht.', '2x2', 0.6],
    ['orakel', 'Orakel', 'kristallkugel', 'gluehglas', 'Es wusste, dass du das liest.'],
    ['goldphoenix', 'Goldphönix', 'steinadler', 'phoenixfeder', 'Seine Asche ist achtzehn Karat.', '1x2'],
    ['froschkoenig', 'Frosch\u00ADkönig', 'smaragdkroete', 'sporenbeutel', 'Küssen auf eigene Gefahr. Wirklich.'],
    ['saeuredrache', 'Säure\u00ADdrache', 'rostschnecke', 'giftphiole', 'Sein Schnupfen hat schon drei Brücken gekostet.', '2x1'],
    ['sternenzug', 'Sternenzug', 'sternenlore', 'sternensand', 'Nächster Halt: oben.', 'X./XX'],
    ['schwanenkoenigin', 'Schwanen\u00ADkönigin', 'kristallschwan', 'seelenfalter', 'Nachts ein Mensch, tags ein Schwan, immer im Dienst.', '2x2'],
    ['uhrwerkeule', 'Uhrwerkeule', 'uhrwerkfalke', 'zauberkauz', 'Rechnet nach. Du liegst falsch.', '1x2'],
    ['goldenesvlies', 'Goldenes Vlies', 'kristallwidder', 'wetzstein', 'Der Widder hätte es gern zurück.', '2x1'],
    ['kometendrache', 'Kometen\u00ADdrache', 'meteor', 'irrlicht', 'Wünsch dir was. Schnell.', '2x2', 0.75],
    ['geisterkapelle', 'Geister\u00ADkapelle', 'geisterharfe', 'jagdhorn', 'Spielt seit hundert Jahren dasselbe Lied. Es wird langsam gut.', '.XX/XX.'],
    ['saebelzahntiger', 'Säbelzahn\u00ADtiger', 'splitterluchs', 'baerenkralle', 'Ausgestorben? Das hat ihm niemand gesagt.', '2x2']
  ];
  const alt = Object.keys(F), dabei = ['jagd', 'mond', 'pilz'];
  AG.WALD.bau(L, G, R, {}, { gb: 1, gx: 0, tr: [1] });
  /* Von Anfang an liegen die Grundstücke beider neuer Familien aus, danach kommt nach jeder gewerteten Expedition in der Grotte ein Schwung dazu */
  ['spiegelkatze smaragdkroete splitterluchs pilzkrabbe steinadler rostschnecke uhrwerkfalke panzerassel sternmull spiegelkoenigin',
    'kristallkugel kristallschwan kristallwidder sternenlore meteor quecksilbergeist siebenschlaefer goldesel goldenegans',
    'kronleuchter geisterharfe kristallthron erzwurm maulwurfgraf hoehlenkrake drachenei runenschmied bodenlosetasche'].forEach((l, i) => l.split(' ').forEach(id => { F['f_' + id].gx = i + 1; }));
  // Das schlüpft aus dem Drachenei
  AG.WALD.bau([['kristalldrache', 'Kristall\u00ADdrache', 'kristall', '2x2', 'start uhr', 3, { irr: 1.9, schild: 0.6 }, { ei: 1 }, 'Vorhin passte er noch in ein Ei.']], [], [], {}, { gb: 1, gx: 3, tr: [1] });
  // Bekannte Stücke, die mit in die Tiefe kommen: alles, was nur zu Jagd, Mond und Pilz gehört oder zu keiner Familie
  alt.forEach(id => { const D = F[id]; if (!D.wald || (D.tr || []).includes(1)) return; D.tr = (D.fam || []).every(f => dabei.includes(f)) ? [0, 1] : [0]; });
  alt.filter(id => F[id].mix).forEach(id => { if (!F[id].mix.every(q => F[q].tr.includes(1))) F[id].tr = [0]; });
  AG.MIXES = Object.keys(F).filter(k => F[k].mix);
  /* Gehört Sorte id zum Schatz ts? */
  AG.inTreasure = (id, ts) => (F[id].tr || [F[id].gb || 0]).includes(ts);
}
