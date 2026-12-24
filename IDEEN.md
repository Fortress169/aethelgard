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

## Reiter „Rucksack“ nach dem Kampf – umgesetzt in Version 0.9.119 (Fassung mit Balken)
Nutzer: „notiz nebenbei: ich finde diese rucksack dmg heal seite nach dem kampf auch noch sehr unübersichtlich.“
Umgesetzt: statt der Liste mit bis zu 14 Zeilen der echte gepackte Rucksack. Unter jedem Stück zeigt ein Balken, wie viel es gebracht hat, die Farbe sagt die Art (Schaden, Schutz, Heilung). Das beste Stück jeder Art steht mit Zahl darunter, alles Weitere kommt beim Antippen.
Erster Vorschlag mit Zahlen auf den Bildern war ihm noch zu voll („kann man das noch übersichtlicher gestalten? also z.b. die zahlen in den waffen“). Aus zwei ruhigeren Fassungen hat er die mit Balken gewählt: „ja dann mach das mit den balken“.

## Info-Fenster übersichtlicher – Wunsch vom 24.12.2026 (Skizzen geschickt, wartet auf das Okay)
Nutzer: „Kann man diese Info Fenster irgendwie übersichtlicher gestalten? … farblich oder so … Ich will irgendwie schneller und leichter die wichtigen Infos sehen. Die sollen "herausstechen".“ (Bilder: Infofeld im Laden, Blase in der Aufstellung, Blase nach dem Kampf)
Vorschlag: überall derselbe Aufbau. Kopf mit Bild, Name, Sternen und Gesichtern der Träger; große Zahl mit Zeichen und Stichwort, daneben klein, wann es wirkt; Farbe sagt die Art (rot Schaden, blau Schutz, grün Heilung, violett Tempo und Mana); Sternfeld als goldene Zeile, wartet es, grau mit „Fehlt: …“; Ertrag nach dem Kampf als farbige Fußzeile.
Entwurf (Aussehen und Beispieldaten) in skizzen/info/. Beim Bau: alle 64 Fundstücke, alle Ausrüstungsteile, alle Hinweise und Knöpfe des Infofelds, Heldenkarte, Kodex und die Wahl nach dem Sieg im selben Stil; der Laden wird 18 px höher, die Rucksack-Fläche 14 px flacher.
Antwort zum ersten Entwurf: „gefällt mir schon besser aber es ist noch nicht gut genug … Irgendwie stört mich des Zeichen, die Prozent Anzeige und dann der Text dahinter. Das passt irgendwie optisch noch nicht. Irgendwie die proportionen? Mach mal noch ne andere Variante“
**Zweite Fassung** (skizzen/info/neu2.css, sk2.js; wartet auf das Okay): alles mittig, keine Zeichen mehr vor den Zahlen, Prozentzeichen und Stichwort so groß wie die Zahl und in derselben Schrift, je Fenster genau eine große Zahl auf einer Fläche in der Farbe der Art; nach dem Kampf ist das der Ertrag, die Wirkung steht klein darunter. Bei Ausrüstung gleich hohe Balken: Werte, Kniff, Sternfeld (golden, wartend grau), „Fehlt: …“ weiß mit rotem Rand.
Antwort zur zweiten Fassung: „Also die Fundstücke find ich schon ganz okay aber die Waffen gefallen mir immer noch nicht“
**Dritte Fassung, nur Ausrüstung** (skizzen/info/neu3.css, neu3_page.js, sk3.js; wartet auf das Okay): Fundstücke bleiben wie in der zweiten Fassung. Ausrüstung: Kopf mit größerem Bild und zweiter Zeile (Besonderheit oder Art), darunter eine Fläche in einer Farbe mit großen Zahlen in gleich breiten Spalten (Wort klein darunter), darunter das Sternfeld als eine Fläche mit Wirkung und Bedingung (golden aktiv, grau wartend mit „Fehlt: …“). „Drehen“ sitzt unter der Seitentasche statt im Infofeld. Im Kampf und danach eine große Zahl wie bei den Fundstücken. Laden 744 px hoch, Rucksackfläche 246 px, Infofeld 140 px.
Antwort zur dritten Fassung: „Aufteilung ist schon besser. Wieso hast du dich für die Farbe lila entschieden? … Können ja irgendwie machen dass wenn die Werte noch nicht aktiviert sind rot und wenn sie gelten grün?“ und „es sollte alles klar und selbstverständlich sein.“
**Vierte Fassung** (skizzen/info/neu4.css, sk4.js; wartet auf das Okay): Aufteilung wie in der dritten. Die Farbe der Fläche sagt nur noch, ob etwas gilt, bei Ausrüstung und Fundstücken gleich: grün = gilt, rot = gilt nicht, dann steht immer „Fehlt: …“ dabei (Talisman am Griff · Kael auf dem Feld · Ausrüstung direkt daneben). Im Angebot (noch nicht gekauft) hell ohne Wertung mit „Braucht: …“. Erfüllt: „Erfüllt: …“. Verwandte heißen beim Namen: „durch zwei Blüten daneben“. Nach dem Kampf eine helle Fläche, nur die Zahl trägt die Farbe der Balken (Schaden, Schutz, Heilung), damit Rot dort nicht wie „gilt nicht“ aussieht.
Antwort zur vierten Fassung: „Ich find das fehlen und wenns aktiviert ist sieht man noch nicht gut genug. Schau doch mal bei anderen Spielen wie sowas gelöst ist und mach dann paar Vorschläge“
**Drei Vorschläge** (skizzen/info/neu5.css, neu5_page.js, sk5.js; Wahl steht aus). Vorbilder: Backpack Battles (leere und gefüllte Sterne wurden in 0.5.3 deutlicher getrennt, dazu eine Bewegung beim Hinlegen), World of Warcraft (Set-Bonus grün, sonst grau; fehlende Teile grau), Balatro („Active!“ und die Karte wackelt), Path of Exile 2 (grau, rotes Ausrufezeichen, Grund dabei), Xbox-Richtlinie (nie nur Farbe).
1 Licht an, Licht aus: golden leuchtend, sonst grau mit gestricheltem Rand. 2 Haken und Ausrufezeichen: kräftig grün mit Haken, kräftig rot mit Ausrufezeichen. 3 Das fehlende Stück als Bild (Empfehlung): erfüllt liegt das echte Stück im Feld und die Zeile leuchtet grün, sonst blasser Umriss mit rotem Rand, und im Rucksack ist das passende Feld genauso markiert. Es gibt nur fünf Sorten: Talisman, Rüstung, Waffe, Schuhe, freies Feld. Legendäre Stücke brauchen zwei Bilder. Infofeld 152 px, Rucksackfläche 234 px.
Dabei gefunden: Beim ersten Öffnen des Ladens nach dem Start steht der breite Rucksack (5 Felder mit Seitentasche) in voller Größe und ragt 2,5 px über seine Fläche; nach dem ersten Tippen springt er auf die richtige Größe (`fitCell` läuft, bevor das Fenster da ist). Mit beheben.

## Noch offen
- Kampfpläne für die Gebiete 11–100 (Flüsterwald zuerst testen)
- Spätere Gebiete nachmessen (Rammbock-Wucht, Fallen-Beute gelten überall)
- Boss-Mechaniken mit Umstell-Pause
- Fallen unter Helden besser sichtbar, Kampfpläne im Kodex
- Prestige (bewusst zurückgestellt), Schrittweise Freischaltung, neue Helden/Synergien
