# Ideen-Speicher (vom Nutzer gesichtet)

## Kampf fordernder machen – Brainstorm vom 20.12.2026
Gewollt:
- **Gelände auf dem Brett** (Felsen, Büsche/Tarnung, Anhöhe +1 Reichweite, Sumpf, Runenstein) – fester Bestandteil.
- **Kampfziele als Special** (Eskorte, Halten, Jagd, Rettung) – immer mal wieder, nicht ständig.
- **Knobelkämpfe als Special** (feste Helden, eine Lösung, Zusatzbedingung).

Abgelehnt (nicht wieder vorschlagen):
- Verhalten/Zielwahl der Helden einstellen
- Kombos durch Nachbarschaft
- Erschöpfung über die Expedition
- Befehle während des Kampfes
- Feind zieht nach deiner Aufstellung um
- Rundenbasierte Taktik statt Auto-Kampf

## Strategie-Ideen aus anderen Spielen – 20.12.2026
Gewollt (Favoriten, Nutzer: „machen wir so“):
- **Gegner mit Countdown**: Zahl über dem Gegner zählt runter, bei 0 große Fähigkeit; Treffer verschieben ihn.
- **Ausrüstung als Packrätsel**: Raster pro Held, Gegenstände mit Formen, Nachbarn wirken zusammen.
- **Risiko auf der Karte**: Schlüssel bei Elite für Truhe, verfluchte Abkürzungen, Händler gegen Herzen.
- **Expedition selbst bauen**: Landschaftskarten auf den Pfad legen, Kombinationen (z. B. zwei Wälder = Wolfsbau). Am 23.12. vom Nutzer zurückgestellt („erst mal weglassen“), nicht abgelehnt.
Abgelehnt: **Dorfverteidigung** (Helden an Engstellen im Dorf, Wellen über Wege) – gefiel dem Nutzer als Skizze gar nicht.
Skizzen der übrigen vier gefallen dem Nutzer.
Nicht gewählt (offen, nicht abgelehnt): Armee-Duell über Runden, Dorf als Legespiel, Fernkampf-Vorphase, Gegenstände mit Nachteilen, feindliche Heldengruppe.

## Ablage für den Rucksack – Frage des Nutzers vom 22.12.2026
„kann man auch irgendwie ein inventar für den rucksack mit einbauen? … wenn ich ja mal mehrere sachen sammeln will um sie zu fusionieren brauch ich ja irgendwo platz“
**Gebaut mit Version 0.9.103** (Nutzer: „okay“): **Seitentasche** mit zwei Plätzen rechts am Rucksack. Einzelheiten und Messung in KONZEPT.md, „Seitentasche: Stücke aufheben“.
- Was darin liegt, wirkt nicht im Kampf. Ein Platz fasst ein Stück jeder Größe.
- Aus der Tasche direkt auf das gleiche Stück im Rucksack ziehen verschmilzt, auch bei vollem Rucksack.
- Kommt mit dem Verschmelzen ab Stufe 9; vorher braucht man sie nicht.
- Warum nur zwei: In einer vereinfachten Rechnung (20.000 Expeditionen je Fall) bringt der erste Platz viel, der zweite noch etwas, der dritte nichts mehr, weil dann die Sternfunken fehlen. Mehr Platz nähme nur die Entscheidung weg.
- Gemessen: Der Boss der Stufe 10 bleibt schwer, die Gegner sind unverändert.
- Schilde, Waffen und Rüstung verschmelzen nicht, nur Fundstücke.

## Bedienung: Durchsicht vom 22.12.2026 (gebaut: Paket 1 in 0.9.110, Paket 2 in 0.9.111)
Auslöser (Nutzer): Ein Stück über zwei Felder lässt sich im Rucksack nicht mit anderen tauschen. „Ich will dass du solche Quality of life Sachen (für den Spieler), die eigentlich Standard sein sollten, in Spiel mit einbaust.“
Gemessen: Nur rund 40 % aller Züge auf belegte Felder gehen (große Stücke 12 bis 18 %, auf mehrere Stücke zugleich nie). Drehen klappt im vollen Rucksack in 4 bis 18 % der Fälle.

**Paket 1: Rucksack und Kampfablauf (gebaut in Version 0.9.110, siehe KONZEPT.md)**
1. Tauschen mit Verdrängen: Getroffene Stücke rücken auf den frei gewordenen Platz, sonst auf freie Felder, sonst in die Seitentasche. Gilt auch beim Kaufen und Drehen, mit Vorschau beim Ziehen.
2. Passt ein Stück nur gedreht, dreht es sich beim Ziehen von selbst.
3. Frisch Gekauftes bis zum nächsten Kampf zum vollen Preis zurückgeben (heute halber Preis).
4. Laden direkt aus der Aufstellung öffnen (heute 6 Tipps über die Karte).
5. „Nochmal“ nach einer Niederlage (heute 5 Tipps bis zum neuen Kampf, dann 3).
6. Held vom Feld auf einen Bank-Helden ziehen tauscht (heute bei voller Bank unmöglich).
7. Heldenkarte mit Fähigkeit im Laden durch Gedrückthalten (heute vor dem Kauf nirgends zu sehen).
8. Zu teures Stück ziehen: Rückmeldung statt keiner Reaktion.

**Paket 2: Beute, Helden, Karte (gebaut in Version 0.9.111, siehe KONZEPT.md)**
9. Mehrere Stücke auf einmal verkaufen, mit Vorauswahl „nützt keinem Helden“ (heute 2 bis 3 Tipps je Stück).
10. Stücke anderer Helden in der Auswahl zeigen, mit Gesicht (heute 8 Tipps für einen Wechsel).
11. Expedition abbrechen (heute nur durch absichtliches Verlieren aller Herzen).
12. Voller Trupp: neuen Helden antippen, dann den, der geht. Dazu Heldenstufe und Synergien im Fenster.
13. Sortierung der Beute merken (heute nach jedem Neustart zurückgesetzt).

Bewusst nicht vorgeschlagen: automatisch packen und „beste Ausrüstung anlegen“ (nähme dem Rucksack das Rätsel; die Kampfkraft allein sagt nicht, was je Feld am meisten bringt).

## Ideen aus Oaken Tower – 24.12.2026 (Punkte 1 und 2: Konzept liegt vor)
Nutzer: „schau dir mal das Spiel Oaken Tower an und schau ob wir von dieser Spielidee etwas für uns nutzen können? Das Spiel finde ich auch cool“
Quelle: nur Zusammenfassungen der Websuche (Wiki, Steam, Testberichte); die Seiten selbst waren von hier nicht erreichbar. Zahlen dort widersprechen sich teilweise.
So funktioniert es: Laden, dann kämpft der Turm von selbst gegen den gespeicherten Turm eines anderen Spielers. Zehn Siege, bevor die Herzen weg sind. An festen Tagen Begegnungen mit zwei Angeboten, 21 Arten besonderer Plätze, vier Vorteile vor dem Lauf, Stücke lösen ihre Nachbarn aus.

**Vorgeschlagen**
1. **Begegnungen, die den Rucksack prägen:** je Gebiet eigene, mit zwei guten Angeboten. Heute gibt es sechs, in jedem Gebiet dieselben, und keine berührt den Rucksack. Auf einem zufälligen Weg liegt etwa eine je Expedition (gerechnet aus der Kartenregel: 2,9 auf der Karte, 1,1 auf dem Weg).
2. **Runenfelder:** Eine Begegnung näht eine Rune auf ein Feld nach Wahl, sie bleibt bis zum Ende der Expedition. Bannerrune (Fundstück darauf stärkt die ganze Gruppe), Wuchsrune (Fundstück darauf wird nach jedem Sieg stärker). Die Feuerstellen der Aschewacht wären dieselbe Technik.
3. **Kettenreaktionen:** je Gebiet ein bis zwei Stücke, die ihre Nachbarn auslösen. Beispiel Aschewacht: Platzt der Lavastein, heizt er berührte Glut sofort eine Stufe weiter.

**Für später:** Vorteil vor der Expedition wählen, freigespielt durch Aufgaben (passt zum Prestige); Endlos-Modus („wie weit kommst du?“).
**Nicht empfohlen:** Kämpfe gegen andere Spieler (braucht einen Server, und Glück und Balance sind dort die häufigste Klage), Felder, die Stücke zufällig verwandeln, Waffen, die selbst kämpfen (vom Nutzer schon abgelehnt).
Reihenfolge: erst Begegnungen und Runenfelder, dann die Aschewacht. Der Nutzer hat am 24.12. mit „Okay“ zugestimmt, zuerst das Konzept auszuarbeiten. Es steht in KONZEPT.md, „Begegnungen und Runen im Feinen“; gebaut wird erst nach seinem Okay. Punkt 3 kommt mit dem Schatz der Aschewacht.
**Gemessen und verworfen:** Kreuzrune (ein Stück berührt auch über Eck), bringt nur 0 bis 6 %.

## Mehr Vielfalt im Kampf – Wunsch vom 24.12.2026 (V1 im Flüsterwald umgesetzt in Version 0.9.119; V2 und V3 warten auf das Okay)
Nutzer: „Aktuell fühlen sich die Kämpfe noch recht eintönig an. Können wir bisschen an der Vielfalt arbeiten? … bei oaken Tower hat man ein Unzahl an items die man miteinander kombinieren dann usw. Kann man das irgendwie mit reinbringen?“
**Nachgezählt (0.9.117):** vor dem letzten Kampf im Schnitt 4 bis 6 Fundstücke im Rucksack (Stufen 5 bis 20, auf echten Karten; die erste Zahl 4,3 stammte noch vom alten Messwerkzeug); 9 der 14 normalen Waldfunde ändern nur eine Zahl; außer Feenstaub, Rezepten und den Kristall-Helfern reagiert kein Fundstück auf ein anderes.
**Vorgeschlagen, wirkt nur zusammen:**
1. **Familien:** Jedes Fundstück gehört zu einer (Wald: Pilz, Wolf, Dorn, Licht, Honig), Wirkungen zählen berührte Mitglieder einer Familie.
2. **Auslöser statt Zahlen:** sichtbare Wirkungen, die sich gegenseitig auslösen; am Anfang der Kette steht immer ein Held. Waffen kämpfen nicht selbst.
3. **Mehr Funde je Expedition:** nach jedem Sieg eins von drei wählen, Ziel etwa acht bis zehn statt vier bis sechs.
4. **Andere Kämpfe:** Gelände auf dem Brett, ab und zu ein Kampf mit eigener Aufgabe (beides hatte der Nutzer schon gewünscht).
Reihenfolge (meine Empfehlung): Begegnungen fertig bauen, dann das hier mit dem Flüsterwald als Muster, dann Runen und Aschewacht.
**Früher freischalten** (Nutzer am 24.12.): „Es ist ja grundsätzlich ganz cool wenn man nach und nach Sachen freischaltet aber blöd ist's halt wenn dadurch erst relativ spät die ganze Vielfalt des Spiels freigeschaltet ist.“ Vorschlag: im Wald nach jeder Expedition etwas Neues, nach zehn ist alles offen.
Alles zusammen steht in KONZEPT.md, „Paket V im Feinen“ (Familien heißen dort Jagd, Dorn, Pilz, Mond, Blüte).

## Helden-Synergien – vom Nutzer am 25.12.2026 gestrichen, umgesetzt in Version 0.9.122
Nutzer: „Ich glaub fast ich würde in dem Zug die Helden synergien wegnehmen. Dann haben wir am Bildschirm mehr Platz und im Endeffekt brauchen wir die auch nicht mehr weil wir durch die Waffen Schon viele Kombinationsmöglichkeiten haben“
**Nicht wieder vorschlagen:** Boni dafür, dass zwei bestimmte Helden zusammen auf dem Feld stehen. Jeder Held hat seine Eigenheit fest (KONZEPT.md, „Paket G: gebaut und gemessen“).

## Der große Rucksack – Vorschlag vom 25.12.2026, umgesetzt in Version 0.9.122 („Okay hört sich gut an“)
Nutzer zum Ketten-Konzept: „Aber ich will eine Vielfalt in meinen Kombinationen. … Ich will eine Spieltiefe wie in oaken Tower oder Backpack Battle. Also warum schlägst du mir immer nur so halbe Lösungen vor? Jetzt streng dich an und mach einen guten Vorschlag“
**Merken: Bei diesem Thema ganze Vorschläge machen, keine Zwischenschritte.** Ursache war der Platz (sechs Fundstücke am Endboss) und die Menge (40 gleich große Stücke), nicht das einzelne Stück.
**Vorschlag:** Rucksack wächst je Abschnitt bis 6×6 · 120 Waldstücke in fünf Formen · für jede Richtung zwischen zwei Familien ein Stück · Leitstück am Anfang (eins von drei, zwölf insgesamt) · 30 Rezepte · fünf Angebote. Weiter gilt nur die eine Regel „Wann und Was“. Erst veröffentlichen, wenn alles da ist. Ausgearbeitet in KONZEPT.md „Paket G im Feinen“, Skizzen 44 bis 47, Aufsatz in `skizzen/gross/`.

## Tiefe durch Stücke statt durch Regeln – Wunsch vom 24.12.2026 (geht im großen Rucksack auf)
Nutzer, mit einer Analyse von Oaken Tower: „Können wir nicht spieltiefe durch sowas reinbringen? Und nicht gefühlt 20 verschiedene Mechaniken ins Spiel bringen“
**Gilt ab sofort: keine neuen Regeln vorschlagen.** Neues kommt als Stück, Gegner oder Held ins Spiel, nicht als weitere Mechanik.
**Nachgezählt (0.9.121):** neun Rucksack-Regeln mit eigener Einführung (Berühren, Familien, Verschmelzen, Seitentasche, Rezepte, Glanzstück-Wahl, Sternfelder, Vereinen, Aufladen). Geplant waren je Gebiet ein weiterer Kniff, dazu Runen, Feuerstellen, Gelände und Aufgaben. Von 64 Fundstücken ändern 23 nur eine Zahl, 9 reagieren direkt auf ein anderes Fundstück.
**Vorschlag:**
1. Eine Regel für alles: Jedes Fundstück hat ein Wann und ein Was, und was es auslöst, kann das nächste Stück auslösen. Am Anfang der Kette steht ein Held (Waffen kämpfen nicht selbst), nur Leuchtpilz, Moosherz und Kristalle haben eine eigene Uhr.
2. Zusammenlegen: Verschmelzen, Rezepte und Vereinen werden eine Regel (aufeinander ziehen, gebaut in Version 0.9.125). Aufladen fällt weg, Kristalle lösen einfach alle paar Sekunden aus.
3. Neue Arten von Stücken statt Regeln: löst Nachbarn noch einmal aus, wächst bis zum Ende der Expedition, zählt andere Stücke.
4. Gestrichen, wenn der Nutzer zustimmt: Runen, Hitze, Feuerstellen, die Kniffe der Gebiete 4 bis 10, Gelände (V2) und Aufgaben im Kampf (V2).
**Ausgearbeitet am 24.12. („Ja“ zum Konzept):** KONZEPT.md „Paket K im Feinen“, Skizzen 41 bis 43, Probe-Aufsatz in `skizzen/ketten/`.
**Aus Oaken Tower nicht übernehmen:** Kämpfe gegen andere Spieler, nur sechs Plätze (unser Packrätsel ist mehr), Waffen, die selbst kämpfen, ständiges Neu-Würfeln.

## Reiter „Rucksack“ nach dem Kampf – umgesetzt in Version 0.9.119 (Fassung mit Balken)
Nutzer: „notiz nebenbei: ich finde diese rucksack dmg heal seite nach dem kampf auch noch sehr unübersichtlich.“
Umgesetzt: statt der Liste mit bis zu 14 Zeilen der echte gepackte Rucksack. Unter jedem Stück zeigt ein Balken, wie viel es gebracht hat, die Farbe sagt die Art (Schaden, Schutz, Heilung). Das beste Stück jeder Art steht mit Zahl darunter, alles Weitere kommt beim Antippen.
Erster Vorschlag mit Zahlen auf den Bildern war ihm noch zu voll („kann man das noch übersichtlicher gestalten? also z.b. die zahlen in den waffen“). Aus zwei ruhigeren Fassungen hat er die mit Balken gewählt: „ja dann mach das mit den balken“.

## Info-Fenster übersichtlicher – umgesetzt in Version 0.9.120 („Mach Vorschlag 3“, 24.12.2026)
Wunsch des Nutzers zu Laden, Tipp im Kampf und Tipp nach dem Kampf: „Ich will irgendwie schneller und leichter die wichtigen Infos sehen. Die sollen ‚herausstechen‘.“ Leitsatz dazu: „es sollte alles klar und selbstverständlich sein“.
- **Gebaut:** Kopf mit Bild, Name und Gesicht des Trägers, darunter die Werte als große Zahlen, darunter eine Zeile, ob es gilt. Grün mit Haken und dem Bild des Nachbarn = aktiv. Grau mit rot gestricheltem Umriss, Ausrufezeichen und „Fehlt: …“ = es fehlt etwas. Im Rucksack ist das Feld markiert, auf das der fehlende Nachbar gehört. Beim Angebot steht „Braucht: …“ ohne Rot.
- Steht der Held nicht auf dem Feld oder liegt das Stück in der Seitentasche, ist das ganze Fenster grau.
- Kampf: große grüne Wirkung, darunter der Ertrag bisher. Bilanz: eine große Zahl in der Farbe ihrer Art, klein darunter der Rest und die Wirkung.
- **Fund-Wahl und Kodex „Funde“ (0.9.121, Nutzer: „Ja“):** je Karte derselbe Kopf und dieselbe große Zahl wie im Laden. Im Kodex liegt unten ein gleich großes Feld: Wirkung, daneben gleich breit, was zwei und drei Sterne bringen, eine Zeile Kleingedrucktes und der Spruch. Die Rezepte stehen als „a + b = c“ in zwei Spalten und lassen sich antippen. Noch nicht Entdecktes ist grau und sagt, wo es zu finden ist.
- **Verworfen auf dem Weg dorthin:** Zeilen aus Zeichen, Prozentzahl und Text (Proportionen gefielen nicht), Lila für die Wirkung, Rot und Grün nur als Schriftfarbe (nicht deutlich genug).
- Alle Texte stehen an einer Stelle: `js/info.js` (Fundstücke `FIND`, Sternfelder `STAR`, Kniffe `PERK`), das Aussehen in `css/info.css`. Neue Stücke brauchen dort ihren Eintrag.

## Genaue Auswertung nach dem Kampf – umgesetzt in Version 0.9.131 („Ja bau das so wie in Skizze 56“, 26.12.2026)
Wunsch des Nutzers: „Kann man da bei der Zusammenfassung irgendwie detaillierter zeigen was es gebracht hat? Damit man genau analysieren könnte was und wie viel und wie oft er was gemacht hat“
- Der Rucksack mit den Balken bleibt der Überblick. Antippen öffnet statt der Blase ein Fenster im Rahmen des Helden-Bildschirms, Pfeile blättern weiter.
- **Fundstück:** wie oft, wie dicht hintereinander, Schaden, Schutz und Heilung mit Anteil an der Gruppe, je Held eine Zeile (was, wie oft, wie viel), wodurch ausgelöst und was es danach ausgelöst hat.
- **Auslöser:** je ausgelöstem Stück eine Zeile. **Waffe und Rüstung:** je Wert eine Zeile, dazu das Sternfeld. **Held** (Antippen in den Reitern Schaden, Eingesteckt, Heilung): womit er es geschafft hat, umschaltbar über die vier Zahlen.
- Weggelassen: eine Zeitleiste „Wann im Kampf?“ (nimmt viel Platz, hilft beim Packen nicht).
- Beim Bauen dazugekommen: Stücke ohne Wirkung sind grau und sagen, was gefehlt hat, darunter die Bildergeschichte „So würde er wirken“. Mitwachsende Stücke zeigen, worauf sie gewachsen sind. Beim Held steht bei „Eingesteckt“, welcher Gegner ihn wie getroffen hat.
- Der Kampf schreibt mit (`u.buch` in `js/battle-sim.js`, Auslöser in `js/chain.js`), die Fenster stehen in `js/bilanz.js` und `css/bilanz.css`. Neue Schadens- oder Heilquellen brauchen dort ihren Eintrag, sonst fehlen sie in der Summe.
- Skizze, Stil und die Probe-Mitschrift liegen in `skizzen/auswertung/`.

## Durchsicht der Bedienung – 26.12.2026 (Punkte 5, 6, 8, 13, 15, 16, 17 umgesetzt in Version 0.9.132)

18 Punkte vorgelegt; der Nutzer: „Ich schreib jetzt mal nur zu den Sachen was die ich interessant finde. Der Rest fliegt eh raus.“

- **Gestrichen, nicht wieder vorschlagen:** 1 Tablet-Vollbild · 2 Ton, Musik, Vibration · 3 Kampf-Lesbarkeit im Gedränge · 7 dreifaches Tempo oder sofort zum Ergebnis · 14 größere Einstellungen.
- **Gebaut (0.9.132):** 5 gesperrte Knöpfe sagen, was fehlt (Stein-Knopf, Betrag rot, Blase) · 6 Figuren im laufenden Kampf antippen (Kampf hält an, Werte von jetzt) · 8 kleinste Schriften 11 bis 11,5 px, Tippflächen unsichtbar vergrößert („nur wenn dann das nicht zu groß wird“) · 13 gedrückt halten zeigt überall die Info · 15 „Stufe 12“-Knopf zurück zur eigenen Stufe, Dämmerung unter der oberen Leiste · 16 Gold, Bernstein, Kampfkraft erklären sich beim Antippen · 17 verschlungene Buchstaben, Meldungen über Überschriften, Zurück-Taste auf Android.
- **Alle sechs Skizzen (60–65) genehmigt am 26.12. („Ja mach“), gebaut in dieser Reihenfolge:** Skizze 60 „Schlafende Stücke“ im Rucksack (0.9.136: Was nichts tut, liegt im Mondlicht mit zZ; unten zeigt die Nacht, was es weckt; Sternenstaub vom passenden Stück im Angebot) · 63 Expeditionskarte (0.9.137: gemalte Medaillons, goldene Trittsteine, der eigene Held läuft als Figur den Weg) · 62 Sieg und Ende der Expedition (0.9.138: nach jedem Sieg jubelt die Gruppe unter dem Banner, der Stärkste vorn, Tippen geht sofort weiter; am Ende springt eine Schatztruhe auf und die Beute steht als Karten im Bogen darüber; neuer Held bekommt eine eigene Seite) · 61 Häuser-Ausbau (0.9.139: Stufen als Weg, groß was die nächste bringt, darunter was danach kommt; verschlossene Werkstätten zeigen im Bild, worauf man sich freut; Schmiede: Stufen 6, 8 und 10 machen das Schmieden je 10 % günstiger, Obergrenzen +4 bei 7 und +5 bei 9 bleiben) · 64 Dorf und Sternwarte (0.9.140: Holzschilder mit goldener Stufen-Münze über jedem Haus, die Sternwarte gehört als blaues Schild dazu; Meldungen auf Pergament mit Bild, immer an einer freien Stelle; Sternwarte mit großem Helden, Werte und Stufengrenze nebeneinander, gemalter blauer Knopf) · 65 Beute-Regal (0.9.141: Beute steht auf den Böden eines Regals in der Gildenhalle und leuchtet in der Farbe ihrer Seltenheit; ein kleines Gesicht am Stück sagt, für welchen Helden es die beste Wahl ist; leere Böden tragen Kerze, Laterne, Bücher, Globus, Schriftrolle, Tintenfass und unten die Schatztruhe, damit das Regal auch mit wenig Beute schön aussieht; Meldungen liegen auf der Leiste unter dem Regal). Abgelehnt waren davor die Skizzen 57, 58 und 59.
- **Beute wieder übersichtlich (Skizze 66, genehmigt 26.12. mit „Ja“, gebaut in 0.9.143 und 0.9.144).** Der Nutzer zweifelte nach 0.9.141: „Ich bin mir nicht sicher ob das wirklich alles jetzt übersichtlicher geworden ist?“ Ehrlicher Vergleich alt gegen neu: Expeditionskarte und Häuser deutlich klarer, Dorf etwas, Sternwarte und Rucksack kaum, das Beute-Regal (Skizze 65) schlechter: dunkle Stücke auf dunklem Holz, Requisiten sahen aus wie Beute. Jetzt: gemalter Rahmen, darin helle Fächer mit Rand in der Farbe der Seltenheit, roter Punkt = neu (wie überall im Spiel), Gesicht = beste Wahl für diesen Helden, keine Requisiten. **Lehre: Schön gemalt heißt nicht übersichtlich. Vor jedem Umbau alt und neu nebeneinanderlegen und zuerst fragen, ob man es schneller erfasst.**
- **Schatzkarte und ruhiger Rucksack (Skizzen 68 und 67, genehmigt 26.12. mit „Ja bau beides so ein“, gebaut in 0.9.145).** Auslöser war sein Urteil über die Expeditionskarte: „Des ist mir auch bisschen zu viel. Also es ist schon bisschen besser als das alte aber so richtig geil ist's noch nicht“. Grundsatz beider: **Farbe trägt nur, was gerade zählt, alles andere tritt zurück.** Karte: gezeichnet in Tusche auf Pergament, nur das Stück um die eigene Figur ist ausgemalt und wächst beim Weiterziehen; die nächsten Orte zeigen die echten Gegner auf goldenen Ringen, ferne Orte sind Tuschezeichen; oben nur Herzen, Sternfunken und Trupp; der Boss steht groß am Ende. Rucksack: in Ruhe nur die Bilder, eine goldene Marke auf der Fuge, wo zwei Stücke zusammenwirken, mondblau = schläft; Held, Familie, Zahlen und Pfeile erst beim Antippen, dann leuchten das Stück und seine Partner, der Rest wird matt. Kleiner Rucksack = größere Felder. **Der Laden hat jetzt in allen Gebieten denselben Aufbau** (schmale Angebote, Seitentasche daneben, Rucksack über die ganze Breite); Unterschiede in den Regeln hängen nur noch an `E.waldOn(r)`. Regeln, Stärken und Spielstände unverändert.

## Infofeld im Rucksack – umgesetzt in Version 0.9.147 (Skizze 69, „Ja bau das so ein und nimm die grünen Zeichen raus“, 27.12.2026)
- Anlass: „Ich find es ist einfach nicht übersichtlich was genau jetzt z.B. der Wetzstein mit dem Geweih macht“ und der Wunsch, beim Antippen zu sehen, ob eins der anwesenden Teile zum Stück passt.
- Aufbau: erst der Anlass („Wenn Pippa kritisch trifft:“), dann Bild und echte Zahl. Wache Stücke bei Tag, schlafende bei Nacht. Passende Stücke leuchten golden im Angebot, im Rucksack und in der Seitentasche. Das Infofeld selbst ist seit 0.9.152 durch reinen Text ersetzt (siehe unten), das Leuchten passender Stücke bleibt.
- Die grünen Zeichen im Helden-Reiter („kontert die nächsten Gegner“) sind weg; der Helden-Bildschirm bewertet die Klassenfähigkeit nicht mehr nach den kommenden Gegnern.

## Flüsterwald als Tutorial – umgesetzt in Version 0.9.150 („Ja bau das so ein“, 27.12.2026)
- Wörtlich: „Vielleicht können wir ja im kompletten flüsterwald quasi das Tutorial machen. Also hier wird man noch an die Hand genommen und ab dem nächsten Gebiet ist man dann mehr auf sich alleine gestellt.“ Vorher alle Stücke und Kombinationen prüfen („ich weiß nicht ob irgendwas nicht funktioniert oder ob es teilweise so gewollt ist“).
- Leichter wird das Spiel dadurch nicht, nur besser erklärt.
- **Stücke geprüft (0.9.148):** alle Fundstücke, Rezepte, Leitstücke, Kristalle und Ausrüstung in echten Kämpfen. Zwei Fehler behoben (Nachtschatten, Waldläufer-Kapuze), alles andere tut, was dransteht. Häufigster Grund für „tut nichts“: Das Stück wartet auf seinen Anlass, meist auf kritische Treffer.
- **Aufbau (Skizzen 70 bis 73, `skizzen/tutorial/`; Code: js/igel.js, js/tafel.js, css/igel.css, css/tafel.css):**
  - **Begleiter:** Der müde Wanderer (der Igel mit dem Korb voller Fundstücke, gibt es schon) führt durch den Wald. Immer am selben Platz, immer nur ein kurzer Satz, das Ziel leuchtet, der Spieler macht es selbst. Nichts blockiert. Nach dem Boss der Stufe 10 verabschiedet er sich, ab der Kristallgrotte ist man allein.
  - **Kampf, je Stufe eins:** 1 vorn und hinten · 2 Gegner antippen, blauer Balken = Fähigkeit · 3 Rammbock · 4 Fallen und erster Großangriff · 5 Treibjagd · 6 Meuchler · 7 Zange · 8 Bannerträger · 9 Hinterhalt · 10 Boss ohne Hilfe. Die Textkarten „Neuer Kampfplan“ entfallen im Wald, das Brett zeigt es.
  - **Rucksack, je Expedition eins:** nach der 1. einpacken · 2. Fundstück neben Ausrüstung, Familien · 3. Verschmelzen, Auslöser, Seitentasche · 4. Leitstück · 5. Rezept · 6. Sternfeld · 7. Vereinen. Jede Lektion ist ein echter Handgriff im eigenen Rucksack statt einer Textkarte.
  - **Tafel „Welches Stück wozu?“:** fünf Zeichen mal fünf Zeichen, links das Wenn, oben das Dann. Nachgeprüft: Alle 20 Stücke mit zwei Zeichen folgen der Regel (linkes Zeichen = wann, rechtes = was); auf der Schräge liegen die 11 Stücke einer Familie. Unentdecktes bleibt ein Schatten. Erreichbar neben „Angebot“ und über das Zeichen am Stück.
  - **Nach dem Kampf:** ein Satz, warum ein Stück still blieb; nach einer Niederlage, was passiert ist. Nur Tatsachen, keine Lösung.
- **Regeln beim Bau:** höchstens eine Lektion je Ladenbesuch und je Kampf (Neues über die Gegner kommt immer, aber höchstens drei Sätze vor einem Kampf); eine Lektion erscheint nur, wenn der Spieler sie gerade wirklich ausführen kann (z. B. zwei gleiche Stücke da sind); lässt er sie liegen, kommt sie noch einmal, danach gilt sie als bekannt; jedes stille Stück wird je Expedition nur einmal erwähnt. Alte Spielstände im Wald holen die Lektionen nach, ab der Kristallgrotte und in der Tagesprüfung schweigt er. Gemerkt wird in `S.tut.ig`.
- Nach einer Expedition zeigt im Wald eine reine Bilderkarte „Neu zu finden“, was dazugekommen ist; die Textkarten zu Rucksack-Regeln und Kampfplänen kommen dort nicht mehr.

## Infofeld im Rucksack nur als Text – umgesetzt in Version 0.9.152 (Skizze 76, „Ja“, 27.12.2026)
- **Anlass:** „Ich finde das das super schlecht erklärt ist. Was soll mir das sagen? ‚Alle 3 Sekunden für Lyras Fähigkeit +44 Mana? +30 % durch 2 Verwandte daneben‘“ und zum ersten neuen Entwurf mit Gesicht, Balken und kleinen Bildern: „Nein ich finde des sollte allgemeiner hingeschrieben sein. Da werden Bilder usw hingedacht anstatt dass es vernünftig als Text allgemein erklärt wird“.
- **Verworfen:** Bilder, Balken und Bruchstücke im Infofeld (auch die Fassung aus Skizze 69).
- **Vorschlag:** Name und Familie als Wort, darunter ein bis zwei ganze Sätze, was das Stück allgemein macht („Gibt dem Helden alle 3 Sekunden 44 Mana. Dadurch setzt er seine Fähigkeit öfter ein.“). Unten eine Zeile, ob es gerade wirkt: grün „Wirkt für Lyra. 30 % stärker, weil Irrlicht und Mondsplitter daneben liegen.“ oder rot „Wirkt noch nicht. Leg ihn direkt neben die Ausrüstung eines Helden.“ Der obere Text bleibt immer gleich, nur Zahl und untere Zeile ändern sich. Gilt genauso für schlafende Stücke, Angebote, Leitstücke und Ausrüstung.
- **Geändert (Skizze 76), gilt statt der unteren Zeile oben:** „Den Teil mit Lyra weglassen. Das soll sich der Spieler selbst zusammenrechnen. … Dann weiß man was er grundsätzlich macht und man weiß dass es z. B. für jedes anliegende Fundstück gilt“. Im Feld steht nur noch die Regel, nie das Ergebnis und nie ein Heldenname (außer bei Ausrüstung): „Gibt dem anliegenden Helden alle 3 Sekunden 34 Mana. Damit setzt er seine Fähigkeit öfter ein. **Für jedes anliegende Mond-Stück 15 % stärker.**“ Die Zahl ist der Grundwert ohne den Zuschlag. Ob ein Stück schläft, zeigt der Rucksack. Reine Auslöser haben keine Zahl und deshalb auch keinen Zuschlag. Eng wird es nur bei Rezept-Stücken mit vier Anlässen (Sternenhorn): Text beim Bauen kürzen.
- **So gebaut:** Die Sätze schreibt niemand einzeln, sie entstehen aus den Daten (`js/regel.js`, Aussehen `css/regel.css`), Zahlen und Kampf passen damit immer zusammen. Der Text ist in jedem Zustand derselbe (Rucksack, Angebot, Seitentasche, schlafend, beim Ziehen). Was gerade mit dem Stück ist, steht nie im Text, sondern auf einem kleinen Schild unten am Rahmen: rot, warum es schläft („Schläft: Daneben fehlt Ausrüstung.“) oder dass es in der Seitentasche nicht wirkt, grün, womit es sich verschmelzen oder vereinen lässt, braun, welches Fundstück darin steckt. Beim Verschmelzen steht die alte Zahl dabei („**68** statt 34“). Das alte Bilderfeld (`js/tag.js`) und das Nachtfeld sind weg.
- **Seit 0.9.153 überall („Ja“, 27.12.2026):** Wahl nach dem Kampf, Kampf, Auswertung, Heldenblatt, Kodex, Begegnungen und die Karte „Rezept entdeckt“ nehmen dieselben Sätze. Die Bildergeschichten (`js/szene.js`, `css/szene.css`) sind weg, die Zahlen für die Auswertung kommen aus `js/zahlen.js`. Bei der Wahl nach dem Kampf bleiben die drei großen Bilder oben. Im Kodex kann man unten einen, zwei oder drei Sterne antippen, der Text zeigt dann diese Wirkung. Der Spruch zu einem Rezept steht jetzt auf der Karte „Rezept entdeckt“, im Kodex nur, wenn Platz ist.
- **Dabei behoben:** Bei den längsten Rezepten (Hummelbär, Nebelgeist) lag die letzte Zeile der Vorschau unter dem Rahmen, und der Satz zu den Nachbarn fehlte. Das Infofeld ist jetzt etwas höher, der Knopf „Verschmelzen“ sitzt in der Zeile mit dem Namen, und der Text endet immer über dem Rahmen.

## Kristallgrotte mit großem Schatz – OK vom Nutzer („Ja“, 29.12.2026), im Bau (Skizzen 77 bis 82)
- Auftrag: „Ja arbeite den Vorschlag für die Kristallgrotte aus“. Gleiche Regeln wie im Wald, zwei neue Familien (Kristall, Erz) statt Dorn und Blüte, 64 neue Stücke, Aufladen fällt weg. Beschreibung in KONZEPT.md, Paket H. Veröffentlicht mit 0.9.154, mit seinen vier Sammelbildern (Prompts: skizzen/grotte/prompts.md).

## Ausrüstung im Angebot – Fehler behoben in Version 0.9.151 (27.12.2026)
- „Hier kommen irgendwie nur Fundstücke. Ist das normal?“ Im Wald lag Ausrüstung nur auf dem ersten Platz. Ungepackte Gratis-Stücke blieben dort liegen und versperrten ihn: 0 von 400 Angeboten mit Ausrüstung.
- Jetzt zählt, was ausliegt, nicht der Platz: Es liegt immer eine Ausrüstung aus (zwei, solange noch keine gepackt ist). Ein Geschenk verdeckt zuerst ein anderes Fundstück, das nach dem Einpacken wiederkommt. Einzige Ausnahme: Alle Plätze sind mit ungepackten Gratis-Stücken belegt.

## Noch offen
- Kampfpläne für die Gebiete 11–100 (Flüsterwald zuerst testen)
- Spätere Gebiete nachmessen (Rammbock-Wucht, Fallen-Beute gelten überall)
- Boss-Mechaniken mit Umstell-Pause
- Fallen unter Helden besser sichtbar, Kampfpläne im Kodex
- Prestige (bewusst zurückgestellt), Schrittweise Freischaltung, neue Helden/Synergien

## Echte Zahlen im Infofeld – Wunsch vom 29.12.2026 (gebaut, kommt mit 0.9.154)
„Es gibt ja so Sachen wie wenn man zwei Gift Fundstücke nebeneinander hat verstärkt sich das um X Prozent. Das könnte man doch irgendwie gleich im tooltip anzeigen oder? Also nicht nebeneinander-> macht z.B. 5 Schaden pro Sekunde und wenn man dann ein zweites gift Teil daneben tut wir die Zahl grün und es sind z.B. 9 Schaden.“
- Die Zahl im Satz ist immer die, die das Stück an dieser Stelle hat. Verstärken Nachbarn sie, ist sie grün. Einzelheiten in KONZEPT.md, „Echte Zahlen im Infofeld“.

## Dorfkasse von Anfang an und neue Zielwerte – Wunsch vom 29.12.2026 (gebaut, Version 0.9.155)
„Ja mach die dorfkasse von Anfang an. Und ganz ehrlich wenn ich einen perfekt gepackten Rucksack hab muss ich eigentlich zu 100% gewinnen können. Und mit einem gut gepackten wär 5/9 in Ordnung. Die schlecht gepackten dürfen ruhig immer verlieren“
- Dorfkasse und Tagesaufgaben sind beim ersten Öffnen da. Alle Stufen von 1 bis 100 sind neu eingestellt. Zahlen in KONZEPT.md, „Neue Zielwerte und Dorfkasse von Anfang an“.
- **Noch offen, ab Stufe 21:** Gut gepackt gelingt dort öfter als 5 von 9, weil diese Gebiete noch keinen eigenen Schatz haben. Der Abstand zwischen perfekt und gut wächst erst mit einem eigenen Schatz je Gebiet (zuerst Aschewacht).

## Hilfe nach Niederlagen – gezeichnet, wartet auf das OK (Skizze 83, 29.12.2026)
Anlass: Die Freunde kamen nicht über Stufe 4 hinaus. Nur Tatsachen, keine Lösungen:
1. Nach einer Niederlage leuchten die Stücke auf, die still blieben. Ein Tipp zeigt, was ihnen fehlte.
2. Lagen zwei gleiche Stücke getrennt, zeigt der Igel den Handgriff zum Verschmelzen im Laden wieder, bis man ihn einmal selbst gemacht hat.
3. Auf der Karte steht bei „Sehr gefährlich“ dazu, dass ein gut gepackter Rucksack am meisten Kraft bringt.

## Flüsterwald wieder schwerer – Wunsch vom 30.12.2026 (gebaut, Version 0.9.156)
„Also mittlerweile ist's wieder zu einfach“ · „Nein mach erst mal nur flüsterwald. Den Rest machen wir dann wenn der flüsterwald passt“
- Nur die Stufen 1 bis 10 sind schwerer. Zahlen in KONZEPT.md, „Flüsterwald wieder schwerer“.
- Der Wald passt (31.12.2026), die Kristallgrotte ist mit 0.9.158 nachgezogen, siehe unten. Offen: alles ab Stufe 21.

## Kampfkraft immer sichtbar, gewähltes Stück in Gold – Wunsch vom 31.12.2026 (gebaut, Version 0.9.157, Skizze 84, „Ja“)

- Der obere Balken des Rucksack-Rahmens zeigt die Kampfkraft und was der letzte Handgriff geändert hat, beim Ziehen schon vorher.
- Nur das gewählte Stück ist golden, was dazu passt, hat einen dünnen Rand.
- Einzelheiten und Messung in KONZEPT.md.

## Kristallgrotte wieder schwerer – Wunsch vom 31.12.2026 (gebaut, Version 0.9.158)
„Okay, mach mit der Kristallgrotte weiter“
- Stufen 11 bis 20 so angezogen wie der Wald. Zahlen in KONZEPT.md, „Kristallgrotte wieder schwerer“.
- **Offen, wartet auf sein Wort, dass die Grotte passt:** alles ab Stufe 21 genauso anziehen.

## Rucksack-Zeichen am Träger – Vorschlag vom 31.12.2026 (Skizze angeboten, wartet auf Antwort)
Der Nutzer hatte vier Borins aufgestellt und konnte nicht sehen, dass nur einer den Rucksack trägt.
- Vorschlag: ein kleines Rucksack-Zeichen an dem Helden, der die Ausrüstung trägt, nur wenn mehrere gleiche aufgestellt sind.
- Die Regel „nur einer trägt“ bleibt (sonst wäre viermal derselbe Held immer das Beste).
