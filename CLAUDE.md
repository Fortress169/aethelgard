# Aethelgard – Leitlinien

Mobiles Hochformat-Spiel (Roguelike + Basisbau + Auto-Battler). Mit dem Nutzer auf Deutsch und per „du“ reden.

## Optik – oberste Regeln (vom Nutzer ausdrücklich festgelegt)
- **Übersicht geht vor.** Der Spieler muss jederzeit auf einen Blick sehen, wer wo steht.
- **Helden und Gegner müssen klar herausstechen**, sowohl vor dem Hintergrund als auch untereinander.
- **Jeder Held hat eine eigene Signaturfarbe**, die man auch an einer kleinen Figur erkennt.
- **Feinde passen zum Setting ihres Gebiets** (z. B. Frostwesen hell und eisig) – sie müssen nicht dunkel sein, aber auf dem Brett ihres Gebiets gut erkennbar bleiben.
- Es soll **schön und besonders** aussehen, kein 08/15-Look.
- **Gern Tiefe und Brettspiel-Gefühl**; hochwertig wirken ist ein Plus, aber nicht das Wichtigste.
- Die Arena darf atmosphärisch sein, aber ihre **Mitte bleibt ruhig**. Details gehören an den Rand.
- **Symmetrie ist dem Nutzer wichtig (ausdrücklich gefordert):** Gleichrangige Elemente nebeneinander oder untereinander (Schilder, Knöpfe, Karten, Spalten) sind gleich breit und hoch, fluchten sauber und haben gleiche Abstände, unabhängig vom Inhalt. Vor dem Abliefern per Skript nachmessen (Breiten, Höhen, Kanten, Abstände), auch mit langen Texten und großen Zahlen.
- Die Figuren sind im Spiel klein (etwa 1/4 der Breite, Feld 4×6). Einzelbilder mit großen Figuren täuschen, deshalb **immer in Originalgröße mit UI prüfen**.

## Arbeitsweise
- **Sorgfalt wie ein Vollblut-Spieleentwickler (vom Nutzer ausdrücklich gefordert):** Jede Arbeit so gründlich fertig machen, dass ein Gamer oder Profi-Entwickler nichts daran auszusetzen hätte. Der Nutzer soll nie hinterherräumen müssen. Vor dem Abliefern jede Änderung selbst wie ein Spieler durchklicken: alle Zustände (leer, voll, gesperrt, viele Einträge, gleiche Einträge), alle Helden, Popups und Auswahl, Rückwege. Prüfen, dass nichts überlappt, springt, abgeschnitten ist oder sich unerwartet verschiebt (Messung per Skript, nicht nur Augenmaß).
- **Auch Skizzen und Entwürfe sauber abliefern (vom Nutzer am 20.12.2026 ausdrücklich gefordert, nach einer unsauberen Skizze):** Vor dem Schicken stark vergrößert ansehen und per Skript nachmessen. Nichts steht über (Bilder liegen mit festem Rand in ihrem Feld), nichts wirkt angesetzt (Reiter, Marken), gleichrangige Teile sind gleich breit und liegen im Raster, kein Wort ist abgeschnitten. Für Bauteile, die es im Spiel schon gibt (Reiter, Marken, Karten), deren Stil übernehmen.
- **Safari beachten:** Das Spiel läuft auf dem iPhone in Safari, getestet wird hier aber mit Chromium. Deshalb keine Layout-Tricks, die nur in einem Browser sicher funktionieren (z. B. Zentrieren per transform in Animationen, Prozent-Höhen in Flex-Kindern). Lieber robuste Flex- oder Grid-Lösungen verwenden.
- **Nichts Großes ständig neu zeichnen:** Dauer-Animationen nur mit `transform` und `opacity`. Die laufenden Striche auf der Expeditionskarte (`stroke-dashoffset`) ließen Safari das ganze Kartenbild in jedem Bild neu zeichnen (bis 0.9.106, Folge: Karte sprang). Eine Ansicht, die schon steht, wird aufgefrischt, nicht neu gebaut (`stays` in `AG.UI.show`), und nie liegt dasselbe Bild ein zweites Mal an anderer Stelle dahinter. Zum Prüfen lässt sich WebKitGTK (`gir1.2-webkit2-4.1`, nah an Safari) mit Xvfb und ffmpeg aufnehmen; dabei die Seite einmal neu laden, sonst misst man den Erststart.
- **Zielgerät: iPhone 16 des Nutzers** (393×852, als Home-Bildschirm-App). Darauf abstimmen und damit prüfen (Playwright-Preset „iPhone 16“, Viewport auf 393×852 setzen). Andere Geräte nicht extra erwähnen.
- Designideen **erst besprechen**, nicht blind übernehmen.
- **Ehrliche Empfehlung statt Zustimmung (vom Nutzer am 20.12.2026 ausdrücklich gefordert, gilt immer und bei allem):** Vorschläge des Nutzers nicht einfach bejahen. Jede Idee prüfen und die Variante empfehlen, die für das Spielerlebnis am besten ist, mit kurzer Begründung. Das gilt auch, wenn sie vom Vorschlag abweicht oder ihm widerspricht.
- Keine unnötigen Technik-Erklärungen.
- Grafiken macht der Nutzer mit Nano Banana. Prompts kommen **zum Kopieren in den Chat**. GitHub-Uploads mache ich.
- **Stärke muss sich lohnen (vom Nutzer am 21.12.2026 gefordert, nach Paket 2c):** Wörtlich: „Also dass die Gegner grundsätzlich nachziehen finde ich nicht gut. Im Endeffekt hat man ja dann dadurch keinen Vorteil seine Gruppe stärker zu machen? Es sollte fordernd sein aber wenn man z.B. einen guten Run hat und gute Sachen bekommt sollte das auch deutlich merkbar sein. Und sind 1%/2%/3% stärker überhaupt merkbar? Das ist doch in Backpack Battle auch so dass gute Kombis dementsprechend belohnt werden?“ Meine Lesart: Ein neues System nicht dadurch „ausgleichen“, dass die Gegner je Spieler stärker werden; Wirkungen von wenigen Prozent sind zu klein, um sie zu spüren. Wie genau umgebaut wird, steht in KONZEPT.md unter „Entscheidungen“.
- **Schwer ist gewollt (vom Nutzer am 22.12.2026 gesagt, während des Baus von Paket B1):** Wörtlich: „Für dich zur Info. Das Spiel soll ruhig schwer sein“. Meine Lesart: Bei Zielwerten die fordernde Einstellung wählen (ordentlich gepackt reicht nur mit guter Aufstellung, schlampig gepackt scheitert). Stärke muss sich trotzdem deutlich lohnen (Regel darüber).
- **Beim Messen alles mitrechnen (vom Nutzer am 22.12.2026 gefordert):** Wörtlich: „du musst bei deinen tests schon alles mit einberechnen. equipment was man bekommt, helden die man auflevelt, gebäude die man upgraded usw.“ Schwierigkeit nie an einer Gruppe ohne Beute messen, sondern an ganzen Spielern: Beute, Training, Gebäude, Verkauf, Tagesaufgaben, Dorfkasse und das, was gescheiterte Anläufe einbringen. Danach mit vielen verschieden ausgerüsteten Spielern gegenprüfen.
- **So wenig Arbeit für den Nutzer wie möglich (ausdrücklich gewünscht):** Mehrere Gegenstände, Helden, Symbole usw. in **einem** Prompt als Sammelbild (Raster, weißer Hintergrund, Teile berühren sich nicht). Ausschneiden, Freistellen und Zuordnen mache ich. Einzelprompts nur, wenn sonst die Qualität spürbar leidet (z. B. große Hintergrundbilder) – dann kurz begründen.
- Bei Kampf-UI an typischen Auto-Battler-Abläufen orientieren: Laden als Popup zwischen den Runden, Hand bzw. Bank als Karten, Feld und Hand frei tauschbar, Verkaufen per Ziehen.
- Nichts scrollen, außer auf der Expeditionskarte.
- **Veröffentlichen:** `CACHE` in sw.js und `AG.VERSION` in js/data.js hochzählen. Nach jeder Änderung an `assets/` zusätzlich `python3 tools/build_sw.py` (Bilder mit Fingerabdruck, sonst lädt das Handy sie nicht neu bzw. Bilder erscheinen verzögert). Nach neuen oder geänderten Ausrüstungsbildern davor `python3 tools/build_fit.py` (Lage der Bilder im Rucksack). Neue JS- oder CSS-Dateien von Hand in die Liste `CODE` in sw.js eintragen.

## Ideen
- Gesammelte und abgelehnte Ideen stehen in `IDEEN.md`. Vor neuen Vorschlägen lesen, Abgelehntes nicht erneut vorschlagen.
