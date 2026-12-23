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

## Noch offen
- Kampfpläne für die Gebiete 11–100 (Flüsterwald zuerst testen)
- Spätere Gebiete nachmessen (Rammbock-Wucht, Fallen-Beute gelten überall)
- Boss-Mechaniken mit Umstell-Pause
- Fallen unter Helden besser sichtbar, Kampfpläne im Kodex
- Prestige (bewusst zurückgestellt), Schrittweise Freischaltung, neue Helden/Synergien
