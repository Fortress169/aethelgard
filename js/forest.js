/* Der Schatz des Flüsterwalds: 78 Fundstücke, 12 Leitstücke und 30 Rezepte.
   Für alle gilt eine Regel: Jedes Stück hat ein Wann und ein Was. Passiert das Wann bei einem seiner Träger (den Helden, deren Stücke es
   berührt), wirkt das Was für alle seine Träger. Und was es bewirkt, kann das Wann des nächsten Stücks sein.
   Danach ruht dieses Wann p Sekunden (bei zweien ruht jedes für sich). Löst ein Auslöser (z) das Stück aus, wirkt es immer sofort.

   Eintrag (AG.FINDS, zusätzlich zu den Feldern in data.js):
     b    Kasten [Breite, Höhe], m = Felder darin (nur wenn er nicht voll ist: 'X./XX' = Winkel), n = Zahl der Felder
          So eine Form gibt das Bild vor: Wie es darin liegt, misst tools/build_fit.py (danach laufen lassen).
     w    Wann: [Ereignisse] (in Worten: js/worte.js), leer = wirkt immer
     p    Pause in Sekunden (bei „uhr“: alle p Sekunden); reine Auslöser (z ohne a) teilen sie durch ihre Sterne
     a    Was: { Wirkung: Wert }, je Stern einmal so viel
     z    Auslöser: löst die Fundstücke aus, die er berührt (zs: stattdessen alle dieser Familie im Rucksack)
     nb   stärkt berührte Fundstücke { f: Familie | '*' | 'uhr', st: so viel stärker, fl: so viel öfter }
     je   zählt etwas und wird damit besser { t: was, f: Familie, fx: { Wert je Zähler } | st: alle dieser Familie so viel stärker }
          t: sack = Stücke der Familie im Rucksack · zeug = berührte Ausrüstung · waffe = berührte Waffen · farben = Familien daneben ·
             ecke = liegt in einer Ecke · leer = leere Felder daneben
     fx   Werte, die immer gelten (wie bei allen Fundstücken)
     kopie macht das Fundstück links daneben nach
     eq   Leitstück: ein Ereignis zählt auch als ein anderes { krit: 'faehig' }
     alle Leitstück: stärkt alles im Rucksack { t: farben | gross | klein, st }
     ex   ab so vielen gewerteten Expeditionen zu finden
   Wie Nachbarn ein Stück stärken, rechnet AG.Expedition.wald (js/pack.js), was im Kampf geschieht, steht in js/chain.js. */
{
  const F = AG.FINDS, Q = AG.FIND, sz = [0, 1, 2.05, 4.7, 7.4, 11.5];
  /* Übliche Stärke jeder Wirkung für ein kleines Stück mit einem Stern, das höchstens alle drei Sekunden auslöst. Große Stücke bekommen mehr
     (sz), seltenere im gleichen Maß. Die Zahl am Stück ist die, die im Kampf gilt. */
  const STD = AG.CHAIN_STD = { atk: 0.022, krit: 0.022, tempo: 0.13, gift: 0.045, nebel: 0.009, stich: 0.038, biene: 0.6, irr: 0.48, hieb: 0.18, heil: 0.018, schild: 0.012, def: 0.9, mana: 8, amp: 0.035, wolf: 0.01, knall: 0.42, stachel: 2 };
  /* Ausgleich der Familien */
  const FAM = AG.CHAIN_FAM = { jagd: 1.45, dorn: 0.95, bluete: 0.85, mond: 1.3, pilz: 0.92 };
  const MIX = 0.85;   // so stark ist das Was eines Rezepts, gemessen an seinen Teilen
  const round = (k, v) => { const u = k === 'def' ? 0.5 : k === 'mana' ? 1 : k === 'stachel' || k === 'knall' ? 0.1 : v >= 0.995 ? 0.1 : v >= 0.095 ? 0.01 : 0.005; return Math.max(u, Math.round(v / u) * u); };
  const famK = f => f.length ? f.reduce((a, q) => a * FAM[q], 1) ** (1 / f.length) : 1;
  const was = (a, n, p, fam) => { const o = {}; for (const k in a) o[k] = +round(k, a[k] * STD[k] * sz[n] * (p || 3) / 3 * famK(fam)).toFixed(3); return o; };

  /* id, Name, Familien, Form, Wann, Pause, Was (1 = üblich), Weiteres, Spruch */
  const L = [
    // ---------- Jagd ----------
    ['wetzstein', 'Wetzstein', 'jagd', '1x1', 'krit', 3, {}, { z: 1, ex: 3, fits: ['schwert', 'axt'], to: 'heldenklinge' }, 'Drei Züge, und selbst ein Buttermesser macht Eindruck.'],
    ['eschenzweig', 'Eschenzweig', 'jagd', '1x2', '', 0, {}, { je: { t: 'waffe', fx: { crit: 0.4 } }, ex: 2, fits: ['bogen'], to: 'eschenbogen' }, 'Biegsam und zäh. Daraus macht man die besten Bögen.'],
    ['baerenkralle', 'Bären\u00ADkralle', 'jagd', 'XX/.X', 'krit', 5, { atk: 1.35 }, { ex: 2 }, 'Der Bär wollte sie nicht zurück.'],
    ['jagdhorn', 'Jagdhorn', 'jagd', '2x1', 'start faellt uhr', 5, { tempo: 0.65 }, { ex: 2 }, 'Ein Stoß, und alle Beine werden schneller.'],
    ['wolfsfaehrte', 'Wolfs\u00ADfährte', 'jagd', '1x1', 'faellt', 3, { wolf: 2.5 }, { ex: 2 }, 'Wo einer läuft, laufen bald alle.'],
    ['phoenixfeder', 'Phönix\u00ADfeder', 'jagd', '1x2', 'uhr', 3, { krit: 1 }, { ex: 2 }, 'Einmal verbrannt, dreimal wiedergekommen.'],
    ['geisterkoecher', 'Geister\u00ADköcher', 'jagd', '1x2', '', 0, {}, { nb: { f: 'jagd', fl: 0.6 }, ex: 5 }, 'Leer ist er nie. Das macht die Leute nervös.'],
    ['wolfsmantel', 'Wolfsmantel', 'jagd', '2x2', '', 0, {}, { je: { t: 'sack', f: 'jagd', fx: { atkP: 0.18 } }, ex: 5 }, 'Warm und weich. Nur die Augen gucken mit.'],
    ['sturmfalke', 'Sturmfalke', 'jagd', '.X./XXX/.X.', 'nachbar', 3, { krit: 1.6, hieb: 2.4 }, { ex: 6 }, 'Erst der Schatten, dann der Donner.'],
    ['drachenfalle', 'Drachen\u00ADfalle', 'jagd', '2x2', 'krit', 5, { hieb: 2.5 }, { ex: 4 }, 'Bitte nicht hineintreten. Außer du bist gemeint.'],
    // ---------- Dorn ----------
    ['rindenstueck', 'Rinden\u00ADstück', 'dorn', '1x1', 'getroffen', 3, {}, { z: 1, ex: 3, fits: ['schild'], to: 'rindenschild' }, 'Von einer Eiche, die nichts dagegen hatte.'],
    ['dornenranke', 'Dornen\u00ADranke', 'dorn', '1x2', 'getroffen', 3, { stich: 2.1 }, { ex: 2 }, 'Wer hineingreift, merkt es sich.'],
    ['klettenkranz', 'Kletten\u00ADkranz', 'dorn', '1x1', 'getroffen', 3, { def: 2.6 }, { ex: 2 }, 'Man wird ihn nie wieder los. Das ist der Plan.'],
    ['schlehenzweig', 'Schlehen\u00ADzweig', 'dorn', '1x1', 'schild', 3, { stich: 2 }, { ex: 2 }, 'Die Beeren sind sauer. Die Dornen auch.'],
    ['moosherz', 'Moosherz', 'dorn', '.X/XX', 'uhr', 5, { schild: 0.65 }, { ex: 2 }, 'Weich, grün und erstaunlich stur.'],
    ['runenstein', 'Runenstein', 'dorn', '2x2', '', 0, {}, { je: { t: 'zeug', fx: { hpP: 0.12 } }, ex: 2, fits: ['hammer'], to: 'klanhammer' }, 'Die Rune bedeutet „standhaft“. Oder „Suppe“.'],
    ['stachelgolem', 'Stachel\u00ADgolem', 'dorn', '2x2', 'getroffen', 5, { stachel: 1.6 }, { ex: 4 }, 'Er schläft. Bitte nicht wecken. Zu spät.'],
    ['drachenschuppe', 'Drachen\u00ADschuppe', 'dorn', '1x1', '', 0, {}, { nb: { f: 'dorn', st: 0.35 }, ex: 4 }, 'Freiwillig abgegeben, sagt der Finder.'],
    ['totempfahl', 'Totem\u00ADpfahl', 'dorn', '1x3', '', 0, {}, { je: { t: 'sack', f: 'dorn', fx: { hpP: 0.05 } }, ex: 5 }, 'Drei Gesichter, und alle schauen dich an.'],
    ['moosling', 'Moosling', 'dorn', '1x1', 'nachbar', 3, { schild: 1.8 }, { ex: 6 }, 'Klein, grün und fest entschlossen.'],
    // ---------- Blüte ----------
    ['honigwabe', 'Honigwabe', 'bluete', '1x1', 'heil', 3, {}, { z: 1, ex: 3 }, 'Klebt an den Fingern und heilt fast alles.'],
    ['bienenkorb', 'Bienenkorb', 'bluete', '2x2', 'heil', 3, { biene: 1.5 }, { ex: 2 }, 'Fleißig, pünktlich und leicht reizbar.'],
    ['keimling', 'Keimling', 'bluete', '1x1', '', 0, {}, { fx: { grow: 4 }, ex: 2 }, 'Braucht nur Zeit. Und ein paar Siege.'],
    ['jungbrunnen', 'Jung\u00ADbrunnen', 'bluete', '.X./XXX', 'uhr', 3, { heil: 1.2 }, { ex: 2 }, 'Bitte nur nippen. Sonst schreist du wieder.'],
    ['feenglocke', 'Feenglocke', 'bluete', '1x2', '', 0, {}, { nb: { f: 'bluete', fl: 0.4 }, ex: 5 }, 'Läutet, wenn niemand hinhört.'],
    ['honigdrache', 'Honigdrache', 'bluete', '2x1', 'heil', 5, { heil: 0.8, atk: 0.3 }, { ex: 4 }, 'Speit kein Feuer. Klebt trotzdem.'],
    ['bienenritter', 'Bienen\u00ADritter', 'bluete', '1x1', 'nachbar', 3, { biene: 2.2 }, { ex: 6 }, 'Für die Königin! Und für den Honig.'],
    ['sonnenzepter', 'Sonnen\u00ADzepter', 'bluete', '1x3', '', 0, {}, { je: { t: 'sack', f: 'bluete', fx: { healUp: 0.1, hpP: 0.03 } }, ex: 5 }, 'Dreht sich zu dem, der gerade gewinnt.'],
    ['schnappmaul', 'Schnapp\u00ADmaul', 'bluete', '2x2', 'heil', 5, { hieb: 1.4, heil: 0.5 }, { ex: 6 }, 'Gießen auf eigene Gefahr.'],
    ['feenfluegel', 'Feenflügel', 'bluete', '.X./XXX/.X.', 'treffer', 3, { heil: 1.6, tempo: 0.8 }, { ex: 3 }, 'Die Fee hat noch ein zweites Paar.'],
    // ---------- Mond ----------
    ['gluehglas', 'Glühwürmchen\u00ADglas', 'mond', '1x1', 'faehig', 3, {}, { z: 1, ex: 3, fits: ['zauberstab'], to: 'gluehstab', short: 'Glühwürm\u00ADchenglas' }, 'Wer es schüttelt, hat es eilig.'],
    ['mondsplitter', 'Mondsplitter', 'mond', 'X./XX', 'start faehig', 3, { mana: 1.6 }, { ex: 2, fits: ['dolch'], to: 'mondsichel' }, 'Fällt nur in klaren Nächten vom Himmel.'],
    ['irrlicht', 'Irrlicht', 'mond', '1x1', 'faehig', 3, { irr: 2.8 }, { ex: 2 }, 'Folge ihm nicht. Lass es vorgehen.'],
    ['morgentau', 'Morgentau', 'mond', '.X/XX', 'faehig', 3, { amp: 2 }, { ex: 2 }, 'Gesammelt, bevor die Sonne ihn fand.'],
    ['waechterauge', 'Wächter\u00ADauge', 'mond', '1x1', '', 0, {}, { fx: { ward: 1, wardUp: 0.75 }, med: 1, word: 'Abgewehrt', ex: 4 }, 'Es blinzelt nie. Wer hier wen bewacht, bleibt offen.'],
    ['sternensand', 'Sternensand', 'mond', '1x2', 'uhr', 3, { mana: 1.6 }, { ex: 2 }, 'Läuft in beide Richtungen, wenn man wegsieht.'],
    ['zauberspiegel', 'Zauber\u00ADspiegel', 'mond', '1x2', '', 0, {}, { nb: { f: 'mond', st: 0.45 }, ex: 5 }, 'Er sagt die Wahrheit. Ungefragt.'],
    ['seelenfalter', 'Seelen\u00ADfalter', 'mond', '2x1', 'nachbar', 3, { irr: 0.85 }, { ex: 6 }, 'Verwechselt alles, was leuchtet.'],
    ['himmelsglobus', 'Himmels\u00ADglobus', 'mond', '2x2', '', 0, {}, { je: { t: 'sack', f: 'mond', fx: { amp: 0.25 } }, ex: 5 }, 'Norden ist, wo der Kratzer ist.'],
    ['mondspeer', 'Mondspeer', 'mond', '1x3', 'faehig', 5, { hieb: 1.7 }, { ex: 4 }, 'Trifft am besten bei Vollmond. Bei Neumond nur beim Zielen.'],
    // ---------- Pilz ----------
    ['sporenbeutel', 'Sporen\u00ADbeutel', 'pilz', '1x1', 'gift', 3, {}, { z: 1, ex: 3 }, 'Einmal drücken, dann schnell weg.'],
    ['fliegenpilz', 'Fliegen\u00ADpilz', 'pilz', 'XXX/.X.', 'treffer', 3, { gift: 1.7 }, { ex: 2 }, 'Schön anzusehen. Mehr bitte nicht.'],
    ['leuchtpilz', 'Leuchtpilz', 'pilz', '1x1', 'uhr', 4, { heil: 1, gift: 0.7 }, { ex: 2, fits: ['stab'], to: 'pilzstab' }, 'Sein Licht heilt kleine Kratzer. Essen sollte man ihn nicht.'],
    ['giftphiole', 'Giftphiole', 'pilz', '1x2', 'uhr', 3, { gift: 1 }, { ex: 2 }, 'Etikett unleserlich. Totenkopf deutlich.'],
    ['hexenbesen', 'Hexen\u00ADbesen', 'pilz', '1x3', '', 0, {}, { nb: { f: 'pilz', fl: 1 }, ex: 5 }, 'Kennt den Heimweg. Und jede Abkürzung.'],
    ['hexenring', 'Hexenring', 'pilz', '2x2', '', 0, {}, { je: { t: 'sack', f: 'pilz', st: 0.15 }, ex: 5 }, 'Tanzen auf eigene Gefahr.'],
    ['bombenpilz', 'Bombenpilz', 'pilz', '2x2', 'gift', 5, { knall: 1.7 }, { ex: 4 }, 'Wartet. Und wartet. Und …'],
    ['schleimling', 'Schleimling', 'pilz', '1x1', 'nachbar', 3, { gift: 2.2 }, { ex: 6 }, 'Den Knochen hat er schon mitgebracht.'],
    ['tintenteufel', 'Tinten\u00ADteufel', 'pilz', '1x1', 'start faellt', 3, { nebel: 5 }, { ex: 2 }, 'Schreibt nur schlechte Nachrichten.'],
    ['basilisk', 'Basilisk', 'pilz', 'X./XX/.X', 'getroffen', 3, { nebel: 2.3 }, { ex: 4 }, 'Nicht hinsehen. Wirklich nicht.'],
    // ---------- Brücken: jede Richtung zwischen zwei Familien ----------
    ['keilermaske', 'Keiler\u00ADmaske', 'jagd dorn', '1x1', 'krit', 5, { schild: 1.5 }, { ex: 3 }, 'Wer sie trägt, läuft nur noch geradeaus.'],
    ['blutfledermaus', 'Blutfleder\u00ADmaus', 'jagd bluete', 'XXX/.X.', 'krit', 3, { heil: 1.9 }, { ex: 3 }, 'Nimmt nur, was die anderen nicht brauchen.'],
    ['zauberkauz', 'Zauberkauz', 'jagd mond', '1x1', 'krit', 5, { mana: 2.2 }, { ex: 3 }, 'Der Hut war seine Idee.'],
    ['natternzahn', 'Natternzahn', 'jagd pilz', '..X/XXX', 'krit', 5, { gift: 2.3 }, { ex: 3 }, 'Klein, hohl und sehr nachtragend.'],
    ['runengeweih', 'Runen\u00ADgeweih', 'dorn jagd', '2x1', 'getroffen', 3, { atk: 1 }, { ex: 4 }, 'Die Zeichen sind älter als der Hirsch.'],
    ['trollblut', 'Trollblut', 'dorn bluete', '1x1', 'getroffen', 5, { heil: 1 }, { ex: 3 }, 'Wächst nach. Leider auch der Troll.'],
    ['sternenpanzer', 'Sternen\u00ADpanzer', 'dorn mond', '.X./XXX/.X.', 'getroffen', 3, { mana: 0.5, schild: 0.9 }, { ex: 4 }, 'Trägt den Himmel auf dem Rücken. Gemächlich.'],
    ['schlangenranke', 'Schlangen\u00ADranke', 'dorn pilz', '.XX/XX.', 'getroffen', 3, { gift: 1.9 }, { ex: 4 }, 'Zwei Köpfe, ein Gedanke: beißen.'],
    ['berserkermet', 'Berserker\u00ADmet', 'bluete jagd', '1x1', 'heil', 3, { atk: 1.8 }, { ex: 4 }, 'Mut in Krügen.'],
    ['wachssiegel', 'Wachs\u00ADsiegel', 'bluete dorn', '1x1', 'heil', 5, { schild: 1.9 }, { ex: 4 }, 'Hält Briefe zu. Und Wunden.'],
    ['traumfaenger', 'Traum\u00ADfänger', 'bluete mond', '1x2', 'heil', 3, { mana: 1 }, { ex: 5 }, 'Die schlechten bleiben hängen. Die guten auch.'],
    ['giftapfel', 'Giftapfel', 'bluete pilz', '1x1', 'heil', 3, { gift: 2.4 }, { ex: 5 }, 'Die rote Hälfte ist die gute. Glaubt man.'],
    ['sternschnuppe', 'Stern\u00ADschnuppe', 'mond jagd', '.X/.X/XX', 'faehig', 3, { krit: 0.9, atk: 0.6 }, { ex: 5 }, 'Der Wunsch ist schon eingelöst.'],
    ['mondkaefer', 'Mondkäfer', 'mond dorn', '1x1', 'faehig', 3, { schild: 1.8 }, { ex: 5 }, 'Trägt den Mond huckepack. Beschwert sich nie.'],
    ['loewenzahn', 'Löwenzahn', 'mond bluete', '1x1', 'faehig', 3, { heil: 2.6 }, { ex: 4 }, 'Einmal pusten, und alles wird gut.'],
    ['nebelmorchel', 'Nebel\u00ADmorchel', 'mond pilz', '1x2', 'faehig', 3, { nebel: 1.8 }, { ex: 3 }, 'Wer sie sucht, findet nur Nebel.'],
    ['giftkobold', 'Giftkobold', 'pilz jagd', '1x1', 'gift', 3, { atk: 1.8, tempo: 1.2 }, { ex: 5 }, 'Sein Rezept: von allem zu viel.'],
    ['pilzritter', 'Pilzritter', 'pilz dorn', '1x1', 'gift', 5, { schild: 2 }, { ex: 5 }, 'Der Helm ist angewachsen. Der Mut auch.'],
    ['hexenroehrling', 'Hexen\u00ADröhrling', 'pilz bluete', 'XXX/.X.', 'gift', 3, { heil: 1.8 }, { ex: 3 }, 'Die Hexe schwört darauf. Sie ist dreihundert.'],
    ['kristallpilz', 'Kristallpilz', 'pilz mond', '1x1', 'gift', 3, { mana: 2 }, { ex: 5 }, 'Leuchtet blau, wenn man lügt.'],
    // ---------- Einzelgänger: ihr Wert hängt vom Platz ab ----------
    ['regenbogenstein', 'Regenbogen\u00ADstein', '', '1x1', '', 0, {}, { je: { t: 'farben', fx: { atkP: 0.06, hpP: 0.04 } }, ex: 2 }, 'Fünf Farben, und keine gibt nach.'],
    ['spinnenkoenigin', 'Spinnen\u00ADkönigin', '', '2x2', '', 0, {}, { nb: { f: '*', fl: 1.2 }, ex: 6 }, 'Bei ihr laufen alle Fäden zusammen.'],
    ['schneckenburg', 'Schnecken\u00ADburg', '', 'X./XX', '', 0, {}, { je: { t: 'ecke', fx: { hpP: 0.18, def: 5 } }, ex: 2 }, 'Klein, aber mit Zugbrücke.'],
    ['nimmersatt', 'Nimmersatt', '', '2x1', '', 0, {}, { je: { t: 'leer', fx: { atkP: 0.16 } }, ex: 6 }, 'Sieht aus wie eine Truhe. Hofft er.'],
    ['drachenhort', 'Drachenhort', '', '2x2', '', 0, {}, { je: { t: 'zeug', fx: { atkP: 0.1, hpP: 0.08 } }, ex: 6 }, 'Er hat jede Münze gezählt. Wirklich jede.'],
    ['doppelgaenger', 'Doppel\u00ADgänger', '', '1x1', '', 0, {}, { kopie: 1, ex: 6 }, 'Er war zuerst da. Behauptet er.'],
    ['runenrabe', 'Runenrabe', '', '1x1', 'uhr', 4, {}, { z: 1, ex: 6 }, 'Weiß mehr, als er krächzt.'],
    ['spukuhr', 'Spukuhr', '', '1x2', '', 0, {}, { nb: { f: 'uhr', fl: 0.7 }, ex: 6 }, 'Geht vor. Meistens zur Tür hinaus.']
  ];
  /* Leitstücke: eins davon wählt man vor dem ersten Kampf, es gibt die Richtung vor. wahl = der Satz im Wahl-Fenster */
  const G = [
    ['leitwolf', 'Leitwolf', 'jagd', 'uhr', 8, { z: 1, zs: 'jagd', ex: 4, wahl: 'Alle 8 Sekunden lösen alle Jagd-Stücke im Rucksack aus.' }, 'Er heult nie. Er wartet.'],
    ['urwurzel', 'Urwurzel', 'dorn', '', 0, { fx: { root: 1 }, ex: 4, wahl: 'Jeder Stich trifft auch die Gegner daneben.' }, 'Älter als der Wald, sagt der Wald.'],
    ['bernsteintropfen', 'Bernstein\u00ADtropfen', 'bluete', '', 0, { fx: { rise: 0.5 }, med: 1, word: 'Steht wieder auf', ex: 4, wahl: 'Fällt ein Held, steht er einmal je Kampf mit 50\u00a0% Leben wieder auf.' }, 'Darin schläft ein zweiter Atemzug.'],
    ['vollmond', 'Vollmond', 'mond', '', 0, { fx: { full: 1 }, med: 1, ex: 4, wahl: 'Jede Fähigkeit deiner Helden wirkt sofort noch einmal.' }, 'Alles ist heute ein bisschen mehr.'],
    ['kroetenkrone', 'Kröten\u00ADkrone', 'pilz', '', 0, { fx: { crown: 1 }, ex: 4, wahl: 'Gift zählt doppelt.' }, 'Geküsst wurde sie nie. Sie hat es überlebt.'],
    ['feenstaub', 'Feenstaub', '', '', 0, { fx: { lift: 1 }, ex: 8, wahl: 'Fundstücke, die er berührt, zählen einen Stern höher.' }, 'Eine Prise macht aus Gut noch Besser.'],
    ['mondwolf', 'Mondwolf', 'jagd mond', '', 0, { eq: { krit: 'faehig' }, ex: 8, wahl: 'Jeder kritische Treffer zählt auch als Fähigkeit.' }, 'Heult nicht den Mond an. Er ist verwandt.'],
    ['igelkoenig', 'Igelkönig', 'dorn jagd', '', 0, { eq: { getroffen: 'krit' }, ex: 8, wahl: 'Getroffen zu werden zählt auch als kritischer Treffer.' }, 'Sein Hofstaat hält Abstand.'],
    ['bienenkoenigin', 'Bienen\u00ADkönigin', 'bluete pilz', '', 0, { eq: { heil: 'gift' }, ex: 8, wahl: 'Jede Heilung zählt auch als Vergiftung.' }, 'Sie summt, und alle hören zu.'],
    ['hexenkessel', 'Hexenkessel', '', '', 0, { alle: { t: 'farben', st: 0.09 }, ex: 4, wahl: 'Je mehr Familien im Rucksack liegen, desto stärker wird alles.' }, 'Rühren, nicht probieren.'],
    ['steinriese', 'Steinriese', '', '', 0, { alle: { t: 'gross', st: 0.35 }, ex: 4, wahl: 'Fundstücke, die mehr als ein Feld brauchen, wirken 35\u00a0% stärker.' }, 'Drei Bäume auf der Schulter, keine Eile.'],
    ['wichtelkoenig', 'Wichtel\u00ADkönig', '', '', 0, { alle: { t: 'klein', st: 0.4 }, ex: 4, wahl: 'Fundstücke, die nur ein Feld brauchen, wirken 40\u00a0% stärker.' }, 'Sein Reich passt in einen Stiefel.']
  ];
  /* Rezepte: Zwei verschiedene Stücke mit gleich vielen Sternen werden eins. Es hat beide Wann und beide Was und braucht weniger Platz
     als seine Teile. Zuletzt steht seine Form (ohne Angabe: ein Feld).
     Dahinter kann stehen, wie stark sein Was ist, gemessen an seinen Teilen (sonst MIX).
     RA: Was von einem Teil dazukommt, das selbst kein Was hat (der Eschenzweig gibt Krit). */
  const RA = { eschenzweig: { krit: 1 } };
  const R = [
    ['reisszahn', 'Reißzahn', 'wetzstein', 'wolfsfaehrte', 'Beißt auch ohne Wolf.'], ['dornenrinde', 'Dornen\u00ADrinde', 'rindenstueck', 'dornenranke', 'Rüstung mit eigener Meinung.', '1x2'],
    ['honigpilz', 'Honigpilz', 'leuchtpilz', 'honigwabe', 'Den darf man sogar essen.'], ['mondlaterne', 'Mondlaterne', 'mondsplitter', 'gluehglas', 'Leuchtet, wo der Mond nicht hinkommt.', '1x2'],
    ['giftpfeil', 'Giftpfeil', 'eschenzweig', 'fliegenpilz', 'Leise, spitz und nicht sehr nett.', '1x3'], ['stachelwabe', 'Stachelwabe', 'dornenranke', 'bienenkorb', 'Süß von innen. Nur von innen.', '2x2'],
    ['sternenhorn', 'Sternenhorn', 'jagdhorn', 'morgentau', 'Ruft die Sterne. Manchmal antworten sie.', '.XX/XX.'], ['falkenbogen', 'Falkenbogen', 'eschenzweig', 'sturmfalke', 'Zielt von selbst. Man muss nur loslassen.', '2x2'],
    ['runenbaer', 'Runenbär', 'baerenkralle', 'moosherz', 'Schlägt langsam und laut.', '2x2'], ['hydra', 'Hydra', 'natternzahn', 'baerenkralle', 'Drei Köpfe, keine Reue.', '2x2'],
    ['greif', 'Greif', 'phoenixfeder', 'zauberkauz', 'Halb Löwe, halb Adler, ganz verloren.', '1x2'], ['blutkelch', 'Blutkelch', 'blutfledermaus', 'wetzstein', 'Traubensaft. Ganz bestimmt.', '2x2'],
    ['keilerreiter', 'Keiler\u00ADreiter', 'moosling', 'keilermaske', 'Vorne Hauer, oben Mut.'], ['dornentroll', 'Dornen\u00ADtroll', 'trollblut', 'dornenranke', 'Umarmungen lehnt man höflich ab.', '1x2'],
    ['waldkoenig', 'Waldkönig', 'runengeweih', 'klettenkranz', 'Wenn er nickt, rauscht der ganze Wald.', '2x1'], ['dornenkobra', 'Dornen\u00ADkobra', 'schlangenranke', 'schlehenzweig', 'Ein Biss, zwei Probleme.', 'X./XX'],
    ['mondritter', 'Mondritter', 'sternenpanzer', 'mondkaefer', 'Im Helm brennt noch Licht.', '2x2', 0.55], ['drachenmet', 'Drachenmet', 'berserkermet', 'honigdrache', 'Der Zapfhahn beißt nur beim ersten Mal.', '2x1'],
    ['kerzenwicht', 'Kerzen\u00ADwicht', 'wachssiegel', 'gluehglas', 'Brennt für dich. Buchstäblich.'], ['traumschaf', 'Traumschaf', 'jungbrunnen', 'traumfaenger', 'Man zählt eins und schläft.', '2x2'],
    ['hummelbaer', 'Hummelbär', 'bienenritter', 'feenfluegel', 'Brummt zufrieden. Noch.', '2x2'], ['totenblume', 'Totenblume', 'giftapfel', 'schleimling', 'Kein gutes Geschenk.'],
    ['sternenfuchs', 'Sternen\u00ADfuchs', 'sternschnuppe', 'irrlicht', 'Wo sein Schweif war, regnet es Funken.', '2x2'], ['einhorn', 'Einhorn', 'loewenzahn', 'morgentau', 'Es gibt sie doch. Dieses ist kitzlig.', 'X./XX'],
    ['nebelgeist', 'Nebelgeist', 'nebelmorchel', 'seelenfalter', 'Er wollte nur nach dem Weg fragen.', '.X/XX'], ['himmelswal', 'Himmelswal', 'sternensand', 'mondsplitter', 'Er singt. Die Sterne antworten.', '.X/XX'],
    ['wutpilz', 'Wutpilz', 'giftkobold', 'fliegenpilz', 'Frag nicht, was ihn geärgert hat.', '2x2'], ['baumhirte', 'Baumhirte', 'pilzritter', 'rindenstueck', 'Kennt jeden Baum beim Vornamen.'],
    ['hexentrank', 'Hexentrank', 'hexenroehrling', 'giftphiole', 'Heilt dich. Die anderen eher nicht.', '.X/.X/XX', 0.72], ['sternenpilz', 'Sternenpilz', 'kristallpilz', 'sporenbeutel', 'Wächst nur, wo eine Schnuppe einschlug.']
  ];

  const fams = s => s ? s.split(' ') : undefined;
  /* '1x2' oder 'X./XX' → { b, n, m } */
  const form = s => { if (/^\d/.test(s)) { const b = s.split('x').map(Number); return { b, n: b[0] * b[1] }; }
    const z = s.split('/'), m = z.flatMap((r, y) => [...r].map((c, x) => c === 'X' ? [x, y] : 0).filter(Boolean)); return { b: [z[0].length, z.length], n: m.length, m }; };
  /* Ein Stück löst im Kampf aus (Medaillon, Zählwerk), wenn es ein Wann hat oder eine besondere Wirkung (med) */
  const put = (id, name, B, o) => {
    F['f_' + id] = Object.assign({ name, icon: 'itm-f_' + id, at: 1, wald: 1 }, B, { fx: {}, w: [], p: 0, a: {}, price: B.n, count: o.w && o.w.length ? 'max' : 'sum' }, o, o.w && o.w.length ? { med: 1 } : null); };
  L.forEach(([id, name, fam, b, w, p, a, o, desc]) => { const f = fams(fam), B = form(b); put(id, name, B, Object.assign({ fam: f, w: w ? w.split(' ') : [], p, a: was(a, B.n, p, f || []), rel: a, desc }, o)); });
  G.forEach(([id, name, fam, w, p, o, desc]) => put(id, name, form('1x1'), Object.assign({ fam: fams(fam), w: w ? w.split(' ') : [], p, glanz: 1, pick: 1, price: 0, note: 'Je Expedition wählst du eins.', desc }, o)));
  R.forEach(([id, name, x, y, desc, b, eig]) => { const A = F['f_' + x], B = F['f_' + y], f = [...new Set([...(A.fam || []).slice(0, (B.fam || []).length > 0 && !(B.fam || []).includes((A.fam || [])[0]) ? 1 : 2), ...(B.fam || [])])].slice(0, 2), p = Math.max(A.p, B.p), a = {};
    // wer dadurch seltener auslöst als sein Teil, bekommt dessen Wirkung im gleichen Maß stärker
    [[x, A], [y, B]].forEach(([q, D]) => { const v = RA[q] ? was(RA[q], D.n, p, D.fam) : D.a; for (const k in v) a[k] = +((a[k] || 0) + round(k, v[k] * (RA[q] ? 1 : p / D.p) * (eig || MIX))).toFixed(3); });
    put(id, name, form(b || '1x1'), { fam: f.length ? f : undefined, w: [...new Set([...A.w, ...B.w])], p, a, z: A.z || B.z, mix: ['f_' + x, 'f_' + y], price: A.price + B.price, desc }); });
  AG.WALD = { L: L.map(l => 'f_' + l[0]), G: G.map(l => 'f_' + l[0]), R: R.map(l => 'f_' + l[0]) };
  AG.MIXES = Object.keys(F).filter(k => F[k].mix);

  /* ---------- Stand im Rucksack ---------- */
  /* f = { id, s, v, st, fl, jn, as, gr } (Expedition.findState): Sterne, Verwandte daneben, Stärke und Häufigkeit durch andere Stücke,
     Stand des Zählers (je), wen es gerade nachmacht (as), Wachstum in Prozent (gr) */
  AG.waldDef = f => F[f.as || f.id];
  AG.nurZ = D => !!(D.z && !D.glanz && !Object.keys(D.a).length);
  /* Womit sein Was malgenommen wird · Sekunden Pause */
  AG.waldM = f => AG.findStars(f) * (1 + AG.REL * (f.v || 0)) * (f.st || 1);
  /* Ein reiner Auslöser hat keine Zahl, die mit den Sternen wachsen könnte: Er löst mit zwei Sternen doppelt und mit drei dreimal so oft aus */
  AG.waldP = f => { const D = AG.waldDef(f); return D.p ? D.p / (f.fl || 1) / (AG.nurZ(D) ? AG.findStars(f) : 1) : 0; };
  /* Was dem Träger immer gilt: { Wirkung: Wert } */
  const FEST = ['rise', 'full', 'crown', 'root', 'wardUp'];
  AG.waldFx = f => {
    const D = AG.waldDef(f), m = AG.waldM(f), e = {}, add = (k, v) => { e[k] = (e[k] || 0) + v; };
    for (const k in D.fx) {
      if (k === 'grow') { const g = (f.gr || 0) / 100 * m / AG.findStars(f); add('atkP', g); add('hpP', g); }
      else if (k === 'ward') add(k, AG.findStars(f));
      else if (k !== 'lift') add(k, D.fx[k] * (FEST.includes(k) ? 1 : m));
    }
    if (D.je && D.je.fx && f.jn) for (const k in D.je.fx) add(k, D.je.fx[k] * f.jn * m);
    if (D.a.wolf && f.gr) add('atkP', f.gr / 100);
    return e;
  };
}

/* Wirkt Waldstück a auf Waldstück b (löst es aus, stärkt es, lässt es öfter wirken, gibt ihm einen Stern)? Dieselben Regeln wie Expedition.wald, nur ohne Rucksack. */
AG.wirktAuf = (a, b) => { const F = AG.FINDS, x = F[a], y = F[b]; if (!x || !y || !x.wald || !y.wald) return false;
  const lauf = D => D.w.length > 0, hat = (D, q) => q === '*' || (D.fam || []).includes(q), wirkt = lauf(y) || !!(y.je && y.je.fx) || Object.keys(y.fx).some(k => !['ward', 'lift', 'full'].includes(k));
  return !!((x.z && (!x.zs || hat(y, x.zs)) && lauf(y)) || (x.nb && (x.nb.fl ? (x.nb.f === 'uhr' ? y.w.includes('uhr') : hat(y, x.nb.f) && lauf(y)) : hat(y, x.nb.f) && wirkt)) || (x.je && x.je.st && hat(y, x.je.f) && wirkt)
    || (x.alle && !y.glanz && wirkt && (x.alle.t === 'farben' || (x.alle.t === 'gross') === y.n > 1)) || (x.eq && y.w.includes(Object.values(x.eq)[0])) || (x.fx.lift && !y.glanz)); };
/* Wirken die Waldstücke a und b zusammen (eins wirkt auf das andere, zählt es, macht es nach oder liefert seinen Anlass)? Reihenfolge egal. */
AG.wirktMit = (a, b) => { const F = AG.FINDS, A = F[a], B = F[b]; if (!A || !B || !A.wald || !B.wald) return false;
  const hat = (D, q) => (D.fam || []).includes(q), ERG = { heil: ['heil'], schild: ['schild'], gift: ['gift', 'nebel'] }, FX = { crown: ['gift', 'nebel'], root: ['stich', 'stachel'] }, tut = (D, L) => L.some(q => D.a[q]);
  const eins = (x, y) => (y.w.includes('nachbar') && x.w.length > 0) || (x.je && (x.je.t === 'sack' ? hat(y, x.je.f) : x.je.t === 'farben' && !!y.fam)) || (x.kopie && !y.kopie && !y.glanz)
    || Object.keys(ERG).some(e => y.w.includes(e) && tut(x, ERG[e])) || Object.keys(FX).some(e => x.fx[e] && tut(y, FX[e]));
  return !!(AG.wirktAuf(a, b) || AG.wirktAuf(b, a) || eins(A, B) || eins(B, A)); };
