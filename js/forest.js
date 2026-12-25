/* Der Schatz des Flüsterwalds: 78 Fundstücke, 12 Leitstücke und 30 Rezepte.
   Für alle gilt eine Regel: Jedes Stück hat ein Wann und ein Was. Passiert das Wann bei einem seiner Träger (den Helden, deren Stücke es
   berührt), wirkt das Was für alle seine Träger. Und was es bewirkt, kann das Wann des nächsten Stücks sein.
   Danach ruht dieses Wann p Sekunden (bei zweien ruht jedes für sich). Löst ein Auslöser (z) das Stück aus, wirkt es immer sofort.

   Eintrag (AG.FINDS, zusätzlich zu den Feldern in data.js):
     b    Kasten [Breite, Höhe], m = Felder darin (nur wenn er nicht voll ist: 'X./XX' = Winkel), n = Zahl der Felder
          So eine Form gibt das Bild vor: Wie es darin liegt, misst tools/build_fit.py (danach laufen lassen).
     w    Wann: [Ereignisse] (AG.WANN), leer = wirkt immer
     p    Pause in Sekunden (bei „uhr“: alle p Sekunden)
     a    Was: { Wirkung: Wert } (AG.WAS), je Stern einmal so viel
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
    ['vollmond', 'Vollmond', 'mond', '', 0, { fx: { full: 1 }, med: 1, count: 'max', ex: 4, wahl: 'Alle Fähigkeiten deiner Helden wirken zweimal und lösen Fundstücke zweimal aus.' }, 'Alles ist heute ein bisschen mehr.'],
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
    F['f_' + id] = Object.assign({ name, icon: 'itm-f_' + id, at: 1, wald: 1 }, B, { fx: {}, w: [], p: 0, a: {}, price: B.n, count: 'max' }, o, o.w && o.w.length ? { med: 1 } : null); };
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
  /* Womit sein Was malgenommen wird · Sekunden Pause */
  AG.waldM = f => AG.findStars(f) * (1 + AG.REL * (f.v || 0)) * (f.st || 1);
  AG.waldP = f => { const D = AG.waldDef(f); return D.p ? D.p / (f.fl || 1) : 0; };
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

  /* ---------- Wann und Was in Worten ---------- */
  const NB = '\u00a0', komma = v => String(v).replace('.', ','), pct = v => `${Math.abs(v) >= 0.0995 ? Math.round(v * 100) : komma(Math.round(v * 1000) / 10)}${NB}%`, up = v => '+' + pct(v);
  const zahl = v => v >= 9.95 ? '' + Math.round(v) : komma(Math.round(v * 10) / 10), mal = v => zahl(v) + '×', END = 'bis zum Kampfende', LAUF = 'für die ganze Expedition';
  /* Wann: allein und neben einem zweiten (# = Sekunden) */
  AG.WANN = {
    krit: ['Kritischer Treffer', 'Kritischer Treffer'], treffer: ['Treffer', 'Treffer'], getroffen: ['Wird getroffen', 'Wird getroffen'], faehig: ['Fähigkeit', 'Fähigkeit'],
    heil: ['Wird geheilt', 'Wird geheilt'], schild: ['Bekommt Schild', 'Bekommt Schild'], gift: ['Vergiftet Gegner', 'Vergiftet Gegner'], faellt: ['Gegner besiegt', 'Gegner besiegt'],
    start: ['Kampfbeginn', 'Kampfbeginn'], uhr: ['Alle # Sekunden', 'Alle # Sekunden'], nachbar: ['Nachbar löst aus', 'Nachbar löst aus']
  };
  /* Was: [Zahl, Wort, Zusatz, y = Farbe in der Bilanz (d Schaden, b Schutz, h Heilung)] */
  AG.WAS = {
    atk: [up, 'Angriff', END, 'd'], krit: [up, 'Krit', END, 'd'], tempo: [up, 'Tempo', `${Q.HORN_T} Sekunden lang`, 'd'], gift: [pct, 'Gift', 'des Angriffs je Sekunde', 'd'], nebel: [pct, 'Gift', 'je Sekunde, auf alle', 'd'],
    stich: [pct, 'Stich', 'des vollen Lebens', 'd'], stachel: [mal, 'Rüstung', 'als Stich', 'd'], biene: [pct, 'Schaden', 'durch eine Biene', 'd'], irr: [pct, 'Schaden', 'auf drei Gegner', 'd'],
    hieb: [pct, 'Schaden', 'mit einem Hieb', 'd'], heil: [pct, 'Heilung', 'des vollen Lebens', 'h'], schild: [pct, 'Schild', 'des vollen Lebens', 'b'], def: [v => '+' + zahl(v), 'Rüstung', END, 'b'], mana: [v => '+' + Math.round(v), 'Mana', '', ''],
    amp: [up, 'Fähigkeiten', END, 'd'], wolf: [up, 'Angriff', LAUF, 'd'], knall: [mal, 'Gift', 'auf einen Schlag', 'd']
  };
  const FX = { atkP: 'Angriff', hpP: 'Leben', spdP: 'Tempo', crit: 'Krit', def: 'Rüstung', amp: 'Fähigkeiten', healUp: 'Heilung' }, fxN = (k, v) => k === 'def' ? '+' + zahl(v) : up(v);
  const fam = f => AG.FAMS[f].name, DA = 'direkt daneben', SACK = 'im Rucksack';
  /* Der Zähler eines Stücks: [allgemein, mit Stand n, wo] */
  const ZAEHL = {
    sack: [j => `Jedes ${fam(j.f)}-Stück`, (n, j) => n > 1 ? `${n} ${fam(j.f)}-Stücke` : `Ein ${fam(j.f)}-Stück`, SACK],
    zeug: [() => 'Jede Ausrüstung', n => n > 1 ? `${n}-mal Ausrüstung` : 'Einmal Ausrüstung', DA],
    waffe: [() => 'Jede Waffe', n => n > 1 ? `${n} Waffen` : 'Eine Waffe', DA],
    farben: [() => 'Jede Familie', n => n > 1 ? `${n} Familien` : 'Eine Familie', DA],
    ecke: [() => 'In einer Ecke', () => 'In einer Ecke', 'des Rucksacks'],
    leer: [() => 'Jedes leere Feld', n => n > 1 ? `${n} leere Felder` : 'Ein leeres Feld', DA]
  };
  const EQ = { krit: 'Kritischer Treffer', getroffen: 'Wird getroffen', heil: 'Wird geheilt' }, EQ2 = { faehig: 'auch als Fähigkeit', krit: 'auch als Krit', gift: 'auch als Vergiftung' };
  /* Stück f (Sorte oder Stand) als ein Satz „Wann → Was“ für die schmale Zeile im Info-Fenster:
     { w: [Wann, …] (fett, untereinander), ws: Zusatz dazu, a: [[Zahl, Wort], …] (fett, untereinander), as: Zusatz dazu, in: ws gehört zum Satz } */
  AG.waldSay = f => {
    const o = typeof f === 'string' ? { id: f } : f, D = AG.waldDef(o), m = AG.waldM(o), p = AG.waldP(o), sec = zahl(p), s = AG.findStars(o), T = (w, ws, a, as) => ({ w: [w], ws: ws || '', a, as: as || '', in: 1 });
    if (D.kopie) return T('Fundstück links', DA, [['Macht es nach']], `mit ${s > 1 ? s : 'einem'} Stern${s > 1 ? 'en' : ''}`);
    if (D.w.length) {
      const K = Object.keys(D.a), voll = D.a.tempo * m >= Q.HASTE_MAX, a = K.map(k => [AG.WAS[k][0](k === 'tempo' && voll ? Q.HASTE_MAX : D.a[k] * m), AG.WAS[k][1]]), uhr = D.w.includes('uhr'), ev = D.w.filter(x => x !== 'uhr');
      if (D.z) a.unshift([D.zs ? `Alle ${fam(D.zs)}-Stücke` : 'Nachbarn lösen aus']);
      return { w: [...ev, ...(uhr ? ['uhr'] : [])].map(x => AG.WANN[x][ev.length ? 1 : 0].replace('#', sec)),
        ws: !uhr && !(ev.length === 1 && ev[0] === 'start') ? `höchstens alle ${sec}${NB}s` : '', a, as: a.length > 1 ? '' : D.zs ? 'lösen aus' : D.z ? 'Pfeile zeigen, welche' : voll ? 'mehr geht nicht' : AG.WAS[K[0]][2] };
    }
    if (D.je) { const j = D.je, Z = ZAEHL[j.t], n = o.jn || 0, k = n || 1;
      return T(n ? Z[1](n, j) : Z[0](j), Z[2], j.st ? [[pct(j.st * s * k), 'stärker']] : Object.keys(j.fx).map(x => [fxN(x, j.fx[x] * m * k), FX[x]]), j.st ? `alle ${fam(j.f)}-Stücke` : n > 1 && Object.keys(j.fx).length < 2 ? `${Object.keys(j.fx).map(x => fxN(x, j.fx[x] * m))} für jede${/^s|le/.test(j.t) ? 's' : ''}` : ''); }
    if (D.nb) { const b = D.nb; return T(b.f === '*' ? 'Fundstücke' : b.f === 'uhr' ? '„Alle … Sekunden“' : `${fam(b.f)}-Stücke`, b.f === 'uhr' ? 'bei Fundstücken daneben' : DA, [[pct((b.st || b.fl) * s), b.st ? 'stärker' : 'öfter']], b.st ? '' : 'lösen sie aus'); }
    if (D.eq) { const k = Object.keys(D.eq)[0]; return T(EQ[k], 'gilt für alle Helden', [['Zählt doppelt']], EQ2[D.eq[k]]); }
    if (D.alle) { const A = D.alle, n = o.jn || 0; return A.t === 'farben' ? T(n ? n > 1 ? `${n} Familien` : 'Eine Familie' : 'Jede Familie', SACK, [[pct(A.st * (n || 1)), 'stärker']], 'alle Fundstücke') : T(A.t === 'gross' ? 'Große Fundstücke' : 'Kleine Fundstücke', A.t === 'gross' ? 'ab zwei Feldern' : 'mit nur einem Feld', [[pct(A.st), 'stärker']], 'überall im Rucksack'); }
    const x = D.fx;
    if (x.grow) return T('Nach jedem Sieg', o.gr ? `bisher +${zahl(o.gr * m / s)}${NB}%` : LAUF, [[`+${zahl(x.grow * s)}${NB}%`, 'Angriff'], [`+${zahl(x.grow * s)}${NB}%`, 'Leben']]);
    if (x.ward) return T(s > 1 ? `${s} Großangriffe` : 'Ein Großangriff', s > 1 ? 'die ersten im Kampf' : 'der erste im Kampf', [[s > 1 ? 'Gehen daneben' : 'Geht daneben']], `danach ${pct(x.wardUp)} Schild`);
    if (x.lift) return T('Fundstücke', DA, [['+1', 'Stern']], 'höchstens drei');
    if (x.rise) return T('Ein Held fällt', 'einmal je Held und Kampf', [['Steht wieder auf']], `mit ${pct(x.rise)} Leben`);
    if (x.full) return T('Jede Fähigkeit', 'gilt für alle Helden', [['Wirkt zweimal']], 'löst auch zweimal aus');
    if (x.crown) return T('Vergiftet Gegner', 'gilt für alle Helden', [[mal(1 + x.crown), 'Gift']]);
    if (x.root) return T('Jeder Stich', 'gilt für alle Helden', [['Trifft auch daneben']], 'mit voller Kraft');
    return T('Immer', '', Object.keys(x).filter(k => FX[k]).map(k => [fxN(k, x[k] * m), FX[k]]));
  };
  /* Derselbe Satz in einer Zeile */
  const klein = w => w.replace(/^(Wird|Bekommt|Vergiftet|Alle|Kritischer|Am)/, c => c.toLowerCase());
  AG.waldText = (f, mode) => { const t = AG.waldSay(f), w = t.w.map((x, i) => i ? klein(x) : x); return `${w.length > 1 ? `${w.slice(0, -1).join(', ')} oder ${w[w.length - 1]}` : w[0]}${t.in && t.ws && !/^gilt/.test(t.ws) ? ' ' + t.ws : ''}:${mode ? ' ' : '|'}${t.a.map(x => x.join(' ')).join(', ')}`; };
}
