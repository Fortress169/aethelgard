# Konzept: Vier neue Spielsysteme

Stand: 20.12.2026. Es ist nur ein Entwurf, und ohne dein Okay wird nichts umgesetzt.

## Worum es geht

Du hast gesagt, die Kämpfe sind dir zu langweilig. Sie sollen fordernder sein und mehr Taktik verlangen.
Die vier Systeme greifen an verschiedenen Stellen an:

| System | Wo | Welche Entscheidung kommt dazu |
|---|---|---|
| Großangriffe (Countdown) | im Kampf | Aufstellung, wen ich wie schnell ausschalte, welche Helden ich mitnehme |
| Expeditionsrucksack | Expedition, Laden | Was ich kaufe, für wen, und wie ich es packe |
| Weg selbst bauen | Expedition | Wie meine Reise verläuft: Heilung, Beute, Gefahr |
| Risiko auf der Karte | Expedition | Ob ich etwas wage, um mehr zu bekommen |

Die vier Systeme folgen gemeinsamen Grundsätzen:

1. **Alles ist sichtbar, bevor es passiert.** Kein Glück, sondern lesen und planen, wie bei den Gegnerrollen.
2. **Jede Regel lässt sich in einem Satz erklären.** Die Tiefe entsteht aus Kombinationen, nicht aus Sonderregeln.
3. **Es kommt nicht alles auf einmal.** Jedes System wird im Flüsterwald Stufe für Stufe eingeführt (Fahrplan unten).
4. **Die Optik folgt den bestehenden Regeln.** Die Mitte der Arena bleibt ruhig, und Helden und Gegner stechen weiter heraus.
5. **Jede Zahl wird gemessen.** Die Schwierigkeit prüfe ich per Simulation, auch zusammen mit dem Mitwachsen.

---

## 1. Großangriffe (Gegner mit Countdown)

**Stand: im Flüsterwald gebaut und gemessen (20.12.2026).** Dieser Abschnitt beschreibt, was im Spiel ist. Was sich gegenüber dem ersten Entwurf geändert hat, steht unten unter „Geändert nach der Messung“.

### Spielidee
Einige Gegner sammeln Kraft für einen **Großangriff**.
- Ein Ring über ihrem Lebensbalken zählt herunter. Bei 0 schlagen sie zu, danach lädt die Uhr neu.
- Schon in der Aufstellung siehst du, **was** der Angriff tut und **wen** er trifft.
- **Wen es trifft, entscheidet deine Aufstellung.** Es zählt der Platz, auf den du einen Helden vor dem Kampf stellst, nicht der Ort, an dem er später gerade kämpft.

Du hast drei Antworten darauf:
1. **Umstellen:** Du stellst so auf, dass der Angriff niemanden oder den Richtigen trifft.
2. **Stören:** Fähigkeiten deiner Helden und Betäubungen werfen die Uhr zurück.
3. **Zuvorkommen:** Du schaltest den Gegner aus, bevor die Uhr abläuft. Dann bleibt der Angriff aus.

### Die Stör-Regel
Trifft eine **Fähigkeit** eines Helden den Gegner oder wird er **betäubt**, springt seine Uhr um 2 Sekunden zurück.
- Normale Treffer zählen nicht. Sonst hinge es vom Zufall ab, wer gerade wen schlägt.
- So zählt, wen du mitnimmst: Magier und Betäuber werden zu Gegenmitteln, und Mana bekommt eine taktische Rolle.
- Klingentänzer und Fernkämpfer greifen Gegner mit Großangriff bevorzugt an.

### Die drei Arten
Jede Art verlangt eine andere Antwort, damit sich die Kämpfe nicht gleich anfühlen.

| Art | Was passiert | Antwort | Anzeige |
|---|---|---|---|
| **Feld-Angriff** | trifft alle, die beim Einschlag auf seinen Feldern stehen | so aufstellen, dass die Gruppe woanders hinläuft | Felder am Boden (im Kampf blass, vor dem Einschlag glühen sie auf) |
| **Ziel-Angriff** | trifft den Helden, auf den seine Regel zeigt | jemanden hinstellen, der es aushält | gepunktete Linie vom Gegner zum Ziel, Marke über dem Helden; wandert beim Umstellen mit |
| **Ruf-Angriff** | stärkt alle Gegner | stören oder ausschalten | Wellen um den Rufer |

### Flüsterwald
| Gegner | Großangriff | Art | Wirkung |
|---|---|---|---|
| Feuerkobold | **Funkenregen** | Feld | 5 Felder als Kreuz. Wer beim Einschlag dort steht, verliert 35 % seines Lebens. |
| Aschegeist | **Aschenmal** | Ziel | Zeichnet den hintersten Helden seiner Spalte: 4 Sekunden lang greifen alle Gegner nur ihn an. Steht dort keiner, zählt die nächste Spalte. |
| Schattengoblin (nur in Elitekämpfen) | **Kriegsgeheul** | Ruf | Alle Gegner schlagen 5 Sekunden lang 40 % härter zu. Der Rufer bleibt hinten stehen. |
| Bernsteinwächter (Boss) | **Bernsteinflut** | Feld, wandernd | Versiegelt die markierte Reihe: 10 % Leben Schaden und 2,5 Sekunden Betäubung. Danach ist die Reihe dran, in der gerade die meisten Helden stehen. Unter halbem Leben läuft seine Uhr schneller. |

**Zeitplan:** Der erste Angriff kommt nach 7 Sekunden, danach alle 9. Hat ein Kampf zwei Großangriffe, kommt der zweite 3 Sekunden versetzt.

**Der Gegner zielt einmal, dann bist du dran:**
- Beim ersten Öffnen eines Kampfes zielt der Gegner dorthin, wo deine Gruppe beim ersten Einschlag stehen wird, wenn sie so bleibt (drei unsichtbare Probekämpfe bis dahin, rund 15 ms). Das Kreuz legt sich auf möglichst viele Helden, die Bernsteinflut nimmt die vollste Reihe, und der Aschegeist stellt sich dem Fernkämpfer gegenüber, der am meisten austeilt.
- Danach bleibt alles fest, nur die Reihe der Bernsteinflut wandert im Kampf. Du siehst es und stellst um.
- Gegner mit Großangriff haben 40 % mehr Leben, damit sie lange genug stehen.

**Wie viele es gibt:**
- In normalen Kämpfen höchstens ein Großangriff, in Elitekämpfen höchstens zwei, der Boss hat seinen eigenen.
- Stufe 4 bringt den Funkenregen, Stufe 6 das Aschenmal, Stufe 8 das Kriegsgeheul. In den Stufen 4 bis 7 kommen sie nicht zusammen mit Kampfplänen, damit man beides erst einzeln lernt.

### Optik und Bedienung
- **Uhr:** Ein Ring über dem Lebensbalken des Gegners, mit der Sekunde in der Mitte. Jede Art hat ihre eigene Farbe und ein eigenes Zeichen: Feld orange mit Flamme, Ziel violett mit Auge, Ruf gold mit Horn.
- **Marken über den Helden:** Nur beim Ziel-Angriff sitzt eine Marke über dem Helden, den er meint. Sie bleibt im Kampf über ihm, egal wohin er läuft. Feld-Angriffe haben seit 0.9.109 keine Marken mehr: Da sprechen die Felder.
- **Felder am Boden (seit Version 0.9.101 auch im Kampf, Wunsch des Nutzers vom 22.12.):** Schraffiert mit gestrichelter Kante. Im Kampf bleiben sie blass liegen, damit die Brettmitte ruhig bleibt. In den letzten knapp zwei Sekunden füllen sie sich mit Glut, dann schlägt es sichtbar ein: Beim Funkenregen regnet es Funken auf die fünf Felder, bei der Bernsteinflut schießen Kristalle aus der Reihe. Wird der Gegner gestört, geht die Glut zurück; fällt er, verschwinden die Felder.
- **Bei 0:** Der Name erscheint groß über dem Gegner, unter jedem getroffenen Helden blitzt ein Ring auf. Beim Aschenmal behält der gezeichnete Held 4 Sekunden lang einen violetten Ring unter den Füßen.
- **Stören:** Am Ring erscheint „+2 s“, und der Ring dreht sichtbar zurück.
- **Antippen:** Das Band „Angriff“ im Kopf erklärt den Großangriff mit einem Tipp. Das Gegnerblatt zeigt eine eigene Zeile. Die Kartenvorschau zeigt Großangriffe wie Rollen.
- **Einführung:** Beim ersten Großangriff erklärt ein kurzes Blatt die Uhr.
- **Kodex:** Reiter „Gegner“, erste Seite.

### Schwierigkeit (gemessen)
Kämpfe mit Großangriff nehmen am Mitwachsen teil, wie die Kampfpläne. Gemessen mit Bram, Pippa, Lyra und Kael in den Stufen 4 bis 10, unter echten Bedingungen:
- **Wer nichts tut, verliert meistens.** Ein Großangriff macht den Kampf in der Standard-Aufstellung meist um 5 bis 20 % schwerer, zwei zusammen um bis zu 50 %.
- **Wer umstellt, gewinnt oft.** Schon die einfachste Antwort (markierte Helden zur Seite) macht etwa zwei von drei Kämpfen um 7 bis 30 % leichter. Dort ist das oft der Unterschied zwischen sicherer Niederlage und sicherem Sieg. In den übrigen Kämpfen reicht die einfachste Antwort nicht, dort muss man die Aufstellung weiter umbauen.
- Kein Kampf wird ohne Umstellen unschaffbar: Die Stärke der Gegner richtet sich nach der Standard-Aufstellung mit dem Angriff.
- Der Boss ist durch die Bernsteinflut etwa ein Zehntel schwerer, wenn man sie nicht beachtet.

### Geändert nach der Messung
- **Bis 0.9.108 zählte die Aufstellung, seit 0.9.109 der Standort beim Einschlag (Wunsch des Nutzers vom 22.12.).** Wörtlich: „wenn am feld die animation abläuft und ein charakter drinnen steht sollte er dann auch den jeweiligen schaden bekommen“. Im allerersten Entwurf war diese Regel schon einmal da und wirkte kaum (0 bis 15 %), weil die Felder auf die Startplätze zielten und fast alle Helden (97 %) beim ersten Einschlag woanders stehen. Die Lösung ist das vorausschauende Zielen. Gemessen in den Stufen 4, 7 und 9 mit der Mustergruppe:

| Treffer durch Funkenregen je Kampf | alte Regel | neue Regel, alte Felder | neue Regel, vorausgezielt |
|---|---|---|---|
| Aufstellung bleibt, wie sie ist | 1,6 bis 2,0 | 1,1 bis 1,9 | 1,6 bis 2,2 |
| beste von sechs anderen Aufstellungen | 0,1 bis 0,4 | 0,1 bis 0,4 | 0,2 bis 0,4 |

  Umstellen lohnt sich also so sehr wie vorher. Beim Boss trafen zwei feste Reihen fast nie (81 % ins Leere), darum wandert seine Reihe: 1,9 Helden beim ersten Einschlag, danach 1,0 bis 1,3. Weil jeder dieser Kämpfe geeicht wird, blieb die Schwierigkeit der Stufen gleich (erster Anlauf, sorgfältig: 37 bis 70 % statt 48 bis 63 %, je 90 Anläufe, Unterschiede im Rahmen des Zufalls).
- **Aschenmal statt Aschenschleier.** Das Blenden („verfehlt 3 Sekunden alles“) hatte fast keine Wirkung (0 bis 7 %) und keine Antwort, die man sehen konnte. Das Mal ist klar: Alle Gegner greifen 4 Sekunden lang den Gezeichneten an. Trifft es die Magierin, kostet das 10 bis 30 %, trifft es den Wächter, fast nichts.
- **Bernsteinflut mit 10 % Schaden.** Nur die Betäubung war zu schwach (etwa 5 %), mit 15 % Schaden war es zu viel (20 bis 25 %).
- **Die Schützende Hand halbiert keine Großangriffe.** Sonst hätte Pippa sie nebenbei entschärft, ohne dass der Spieler etwas tun muss.

### Verbindung zu bestehenden Rollen
Belagerer, Priester, Sturmrufer und Strudel handeln heute auch „alle paar Sekunden“, nur sieht man es nicht genau.
**Vorschlag für später:** Sie bekommen dieselbe Uhr, nur als Anzeige; ihre Regeln bleiben gleich. So gibt es im ganzen Spiel eine einzige Sprache für alles, was auf Zeit passiert.

---

## 2. Expeditionsrucksack (Packrätsel im Lauf)

Stand: dritter Entwurf. Die Regeln sind ausgearbeitet, der Laden hat zwei Reiter (Skizzen 7 bis 9).
Neu seit 20.12.: der Stufenplan, mit dem der Rucksack klein anfängt und mit dem Fortschritt wächst (Abschnitt „So wächst der Rucksack ins Spiel“), dazu Grundausrüstung und Sattlerei. Der Nutzer hat alles am 20.12. bestätigt.
Der erste Entwurf (Rucksack im Dorf statt Ausrüstungsplätzen) ist verworfen, weil das Rätsel dort nach einmal Packen gelöst wäre.
**Paket 2a (der Kern) ist gebaut und veröffentlicht (Version 0.9.93), Paket 2b (Fundstücke und Kombinationen) ebenso (Version 0.9.94), Paket 2c (Sternfelder, Rucksack-Leiste im Kampf, Bilanz) ebenso (Version 0.9.97).** Was dabei gemessen und entschieden wurde, steht in den Abschnitten „Paket 2a: gebaut und gemessen“, „Paket 2b: gebaut und gemessen“ und „Paket 2c: gebaut und gemessen“.

### Spielidee in drei Sätzen
- **Im Dorf** rüstest du deine Helden aus wie heute. Das ist dein **Vorrat**.
- **In der Expedition** beginnt der Rucksack leer. Der Laden bietet neben Helden auch Ausrüstung an, und zwar genau die Stücke, die deine Helden im Dorf tragen.
- **Nur was im Rucksack liegt, wirkt.** Wie du packst, entscheidet, wie stark es wirkt.

Das ist dieselbe Logik wie bei den Helden: Du besitzt sie dauerhaft, musst sie aber in jeder Expedition neu anheuern.

### Die Regeln im Überblick
Jede Regel passt in einen Satz. Die Tiefe entsteht daraus, dass sie sich gegenseitig im Weg stehen.

| Regel | In einem Satz |
|---|---|
| Träger | Ein Stück wirkt für den Helden, der es im Dorf trägt, solange er auf dem Feld steht. |
| Form | Jede Art von Ausrüstung hat eine feste Form, ein Schild ist immer 2×2. |
| Sternfeld | Seltene und bessere Stücke suchen an einer festen Stelle einen bestimmten Nachbarn; liegt er dort, wird eine zweite Wirkung wach. |
| Kette | Drei Stücke desselben Elements, die sich berühren, geben allen ihren Trägern einen Bonus. |
| Fundstücke | Kleine Teile aus dem Gebiet, die keinem Helden gehören. Sie wirken nur für die Träger der Stücke, die sie berühren. |
| Kombination | Berührt ein Fundstück ein passendes Stück, kannst du beide vereinen: Das Stück wird für diese Expedition zu einem besseren. |

**Grundsatz (20.12., aus einer Frage des Nutzers):** Alles im Rucksack macht bestimmte Helden stärker, nie pauschal die ganze Gruppe.
- Ein Stück wirkt für seinen Träger. Sternfelder und Ketten ebenso.
- Fundstücke trägt niemand. Sie wirken deshalb nur über die Stücke, die sie berühren, also für deren Träger.
- Verstärkungen für die ganze Gruppe gibt es im Spiel schon: Segen, Tränke und Synergien. Der Rucksack soll davon keine zweite Sorte sein.
- Zu jeder Wirkung im Rucksack kann das Spiel deshalb ein Gesicht zeigen.

### Woher die Stücke kommen
- Der Laden zeigt auf der Rucksack-Seite **3 Ausrüstungsstücke und 1 Fundstück**. Solange es noch keine Fundstücke gibt (Paket 2a), sind es 4 Ausrüstungsstücke.
- Angeboten werden nur Stücke von Helden, die schon in deiner Gruppe sind (Feld oder Bank).
- Jedes Stück gibt es einmal. Gekauft ist gekauft, danach erscheint es nicht mehr. Gibst du es zurück, liegt es wieder in der Auslage.
- Sind weniger als 3 Stücke übrig, füllen Fundstücke die Plätze.
- **Preise** (gemessen): Grundausrüstung und gewöhnlich 1, selten 2, episch 2, legendär 3 Sternfunken. Die ersten Werte (episch 3, legendär 5) waren zu steil: Mit legendärer Ausrüstung passten nur noch 5 Stücke in eine Expedition. Fundstücke kosten 2 bis 4 (Startwerte).
- Zurückgeben bringt den halben Preis, aufgerundet. Seit 0.9.110 gibt es für alles, was seit dem letzten Kampf gekauft wurde, den vollen Preis zurück (umentschieden). Geld verdienen lässt sich damit nie.
- „Neu“ und „Einfrieren“ gelten für die Seite, die du gerade siehst.

**Beute aus Kämpfen** (vom Nutzer am 20.12. entschieden):
- Im Rucksack liegt nur, was die Helden **vor dem Aufbruch** angelegt hatten, dazu die Fundstücke aus dem Laden.
- Beute aus Kämpfen und Truhen wandert ins Lager wie heute. Benutzen kannst du sie ab der nächsten Expedition, wenn du sie angelegt hast.
- Mein früherer Vorschlag, Beute im selben Lauf gratis einzupacken, ist verworfen. Er stammte aus der Zeit vor Grundausrüstung und Kombinationen. Beide lösen besser, wofür er gedacht war: Der Rucksack ist nie leer, und im Lauf entsteht trotzdem Neues.
- Die Rollen sind damit klar getrennt: Im Dorf baust du den Vorrat, in der Expedition spielst du ihn.
- Wörter: Was man im Kampf gewinnt, heißt überall **Beute**. **Fundstücke** sind nur die kleinen Teile, die der Laden verkauft.

### Grundausrüstung (Idee des Nutzers, am 20.12. so entschieden)
Jeder Held bringt ein einfaches, graues Stück mit. Damit gibt es den Rucksack von Anfang an.

- **Ein Stück je Held, kein ganzer Satz.** Bei sechs grauen Stücken je Held gäbe es keine leeren Plätze mehr, die Beute füllen kann, der erste Laden hätte 24 Stücke für 9 Felder, und gute Beute ginge im Angebot zwischen grauen Stücken unter.
- Es passt zur Rolle des Helden und hat kleine Werte (etwa ein Drittel eines gewöhnlichen Stücks). Beispiele: Brams Holzschild (2×2), Kaels Wurfdolch (1×2), Lyras Lehrstab (1×2), Pippas Laterne (1×2), Elowens Jagdbogen (2×2). Die Namen sind kurz, damit sie einzeilig auf die Karte passen.
- **Es gehört fest zum Helden.** Man kann es nicht verkaufen, nicht schmieden und keinem anderen geben, und es liegt nicht im Lager.
- Legst du in denselben Platz etwas Besseres, tritt es zurück. Wird der Platz wieder leer, ist es wieder da. Ein Held ist also nie ohne Ausrüstung.
- Im Laden kostet es 1 Sternfunken wie ein gewöhnliches Stück. Es hat kein Sternfeld und kein Element.
- Die vier Startstücke brauchen zusammen 10 Felder, der erste Rucksack hat 9. Schon der erste Rucksack stellt also eine kleine Frage.
- Auch später freigeschaltete Helden kommen mit ihrem Stück und sind sofort Teil des Rucksacks.
- Bilder: ein Sammelbild mit 10 Teilen.

Warum fest zum Helden und nicht als gewöhnliche weiße Gegenstände: Sonst lägen bald zehn weiße Teile im Lager, man könnte sie verkaufen und hätte wieder Helden ohne alles.

### Für wen ein Stück wirkt
- Jedes Stück wirkt für **seinen Träger**, so wie du es im Dorf angelegt hast.
- Steht der Träger nicht auf dem Feld, **ruht** das Stück (grau im Rucksack). Als Nachbar für Sternfelder und Ketten zählt es trotzdem.
- Stehen zwei gleiche Helden auf dem Feld, wirkt das Stück für den stärkeren.
- Die Schmiede zählt weiter: Ein verbessertes Stück hat auch im Rucksack bessere Werte.

### Der Rucksack
- Ein gemeinsamer Rucksack für die ganze Gruppe.
- **Die Größe hängt an einem neuen Dorfgebäude, der Sattlerei** (Idee des Nutzers, am 20.12. so entschieden). Jede Ausbaustufe gibt eine Reihe oder Spalte mehr:

| Sattlerei | Größe | Felder | frühestens ab Stufe |
|---|---|---|---|
| noch nicht gebaut | 3×3 | 9 | 1 |
| Stufe 1 | 4×3 | 12 | 4 |
| Stufe 2 | 4×4 | 16 | 7 |
| Stufe 3 | 5×4 | 20 | 12 |
| Stufe 4 | 5×5 | 25 | 18 |
| dazu im Lauf das Fundstück Gürteltasche | 6×5 | 30 | 21 |

- **Nur die Größe hängt am Gebäude.** Die Regeln (Fundstücke, Sternfelder, Elemente) kommen weiter mit der erreichten Stufe, damit sie zu den Gegnern passen.
- **Jede Ausbaustufe hat eine Mindeststufe.** Sonst könnte man sich früh einen großen Rucksack ergrinden, und die Kämpfe würden zu leicht.
- Das Wachsen nach Elitekämpfen aus dem früheren Entwurf entfällt. Zwei Regeln fürs Wachsen wären eine zu viel. Im Lauf wächst der Rucksack nur durch die Gürteltasche.
- Im Dorf entsteht eine echte Wahl: Gildenhalle (mehr Helden) oder Sattlerei (mehr Platz). Das ist dieselbe Frage wie im Laden, nur dauerhaft.
- Kosten wie bei den anderen Gebäuden: 200, 500, 1100 und 2000 Gold, ab der zweiten Stufe dazu 2, 4 und 6 Bernstein. Das ist je Stufe etwa eine halbe bis zwei Expeditionen Gold. Die Gegnerstärke ist mit der Größe gemessen, die auf der jeweiligen Stufe möglich ist.
- Bestehende Spielstände bekommen die Ausbaustufe geschenkt, die zu ihrer erreichten Stufe passt.
- Bilder: das Gebäude für das Dorfbild und ein Innenraum.
- Der Rucksack liegt immer mittig auf derselben Fläche (319×268). Er wächst in diese Fläche hinein, bis er sie mit 6×5 ganz füllt. Dadurch springt im Fenster nie etwas (Skizze 10).
- 6×5 ist das Höchstmaß. Mehr passt auf dem iPhone 16 nicht sauber ins Fenster, das haben die Skizzen gezeigt.
- Ein voll ausgerüsteter Held braucht 10 bis 13 Felder, fünf Helden also rund 55. Hinein passt am Ende etwa die Hälfte. Du musst wählen: alle ein bisschen ausrüsten oder wenige voll.

### Formen
Die Form hängt nur von der Art ab. Das lernt man einmal und kann dann jeden Rucksack lesen.

| Art | Form | Felder |
|---|---|---|
| Talisman | 1×1 | 1 |
| Helm | 1×1 | 1 |
| Schuhe | 1×1 | 1 |
| Foliant | 1×1 | 1 |
| Einhandwaffe (Schwert, Dolch, Axt, Hammer, Zauberstab) | 1×2 | 2 |
| Leuchte | 1×2 | 2 |
| Kampfstab | 1×3 | 3 |
| Bogen, Schleuder | 2×2 | 4 |
| Brustrüstung | 2×2 | 4 |
| Schild | 2×2 | 4 |
| Kriegshammer, Streitaxt | 2×3 | 6 |

- Lange Stücke lassen sich drehen. Quadratische bleiben, wie sie sind.
- Ein Wächter mit Schwert und Schild braucht genauso viel Platz wie einer mit Kriegshammer (6 Felder).

### Sternfelder
- **Gewöhnliche Stücke haben keins.** Damit ist der Anfang von selbst einfach: Wer neu ist, besitzt fast nur Gewöhnliches und packt erst einmal nur.
- **Seltene und epische Stücke haben eins, legendäre zwei.**
- Das Sternfeld liegt je Art an einer festen Stelle und sucht immer dieselbe Art von Nachbar:

| Art | Sternfeld liegt | sucht |
|---|---|---|
| Schwert, Dolch, Axt, Hammer | neben dem Griff | Talisman |
| Zauberstab, Kampfstab | neben der Spitze | Talisman |
| Bogen, Schleuder | neben dem Griff | Talisman |
| Schild | an der Seite | Rüstung |
| Foliant, Leuchte | an der Seite | Waffe |
| Helm | darunter | Rüstung |
| Rüstung | darunter | Schuhe |
| Schuhe | an der Seite | ein leeres Feld |
| Talisman | hat keins | (wird von Waffen gesucht) |

- **Daraus ergibt sich ein Bild, das man sofort versteht:** Die Ausrüstung will so liegen, wie man sie trägt. Helm über der Rüstung, Schuhe darunter, der Schild an der Seite, der Talisman am Griff.
- Ein ganzer Held, so gelegt, füllt fast den halben Rucksack. Genau das ist die Entscheidung: einen Helden schön legen oder mehrere halb.
- Schuhe wollen Luft. Das ist der Gegenspieler zum Vollstopfen.
- Der Nachbar muss nicht demselben Helden gehören. Der Bonus geht an den Träger des Stücks mit dem Sternfeld.

**Was ein erfülltes Sternfeld bringt** (am 21.12. umgestellt: Auslöser statt stiller Prozente, damit man es im Kampf sieht)
- Ein erfülltes Sternfeld weckt eine Wirkung, die im Kampf als Ereignis auslöst (★). Der Kniff eines Stücks (✦) bleibt wie heute immer wach, das Sternfeld kommt dazu.
- **Seltene** Stücke bekommen ihre Wirkung nach der Art des Stücks. Die Werte gelten seit Paket A (Version 0.9.98, etwa dreimal so stark wie in 0.9.97):

| Art | Sternfeld erfüllt durch | Wirkung |
|---|---|---|
| Schwert, Dolch, Axt | Talisman am Griff | Jeder vierte Treffer trifft dreifach |
| Hammer, Zweihänder | Talisman am Griff | Jeder fünfte Treffer betäubt 2 Sekunden |
| Bogen, Schleuder | Talisman am Griff | Jeder vierte Schuss trifft vierfach |
| Zauberstab, Kampfstab | Talisman an der Spitze | Jeder vierte Treffer gibt +30 Mana |
| Schild | Rüstung an der Seite | Alle 8 Sekunden ein Schild (10 % Leben) |
| Foliant, Leuchte | Waffe an der Seite | Die erste Fähigkeit wirkt dreifach |
| Helm | Rüstung darunter | Unter halbem Leben einmal 35 % heilen |
| Rüstung | Schuhe darunter | Alle 5 Sekunden 6 % Leben heilen |
| Schuhe | leeres Feld an der Seite | Zu Kampfbeginn 6 Sekunden +75 % Tempo |

- **Epische und legendäre** Stücke haben stattdessen eine eigene Wirkung (legendäre in zwei Stufen: ein Sternfeld erfüllt / beide):

| Stück | Wirkung |
|---|---|
| Glutklinge | Jeder dritte Treffer: doppelter Krit |
| Schattenbiss | Ziele unter halbem Leben: doppelter Krit |
| Morgenrot (legendär) | Jeder fünfte / dritte Treffer entzündet das Ziel |
| Kriegshammer | Jeder fünfte Treffer betäubt 3 Sekunden |
| Sturmbogen | Jeder Schuss trifft ein zweites Ziel |
| Sonnenbogen (legendär) | Jeder dritte Schuss trifft fünffach / jeder zweite sechsfach |
| Sternenstab | Nach jeder Fähigkeit: Ziel 2 s betäubt |
| Glutzweig | Nach jeder Fähigkeit brennt das Ziel 3 s |
| Weltenast (legendär) | Jede Fähigkeit heilt alle um 7 % / 15 % Leben |
| Turmschild | Alle 6 Sekunden prallt 2 s lang alles ab |
| Drachenwall (legendär) | Alle 5 Sekunden prallt 2 s / 3 s lang alles ab |
| Foliant des Lehrlings | Jede Fähigkeit wirkt 60 % stärker |
| Buch der Sterne (legendär) | Jede Fähigkeit gibt Verbündeten +30 / +50 Mana |
| Eulenmaske | Nach jeder Fähigkeit +40 Mana |
| Hornhelm | Alle 5 Sekunden: Angreifer 3 s betäubt |
| Wolfskopfhaube | Jeder besiegte Gegner heilt 40 % Leben |
| Mondsilberkrone (legendär) | Alle 4 Sekunden +25 / +45 Mana |
| Panzer des Wurzelwächters | Alle 5 s ein Dornenstoß auf alle daneben |
| Mondrobe | Jede Fähigkeit: Schild (20 % Leben) |
| Waldläufermantel | Jeder Krit gibt 3 Sekunden doppeltes Tempo |
| Himmelsrobe (legendär) | Bei halbem Leben einmal 8 s / 14 s unverwundbar |
| Nachtschattenwams (legendär) | Weicht jedem dritten / zweiten Treffer aus |
| Drachenschuppenpanzer (legendär) | Treffer über 3 % Leben: 30 % / 60 % schwächer |
| Windläufer-Stiefel | Zu Kampfbeginn 8 Sekunden doppeltes Tempo |
| Siebenmeilenstiefel (legendär) | Zu Kampfbeginn 10 s doppeltes / 12 s dreifaches Tempo |

- Keine Wirkung hängt an Großangriffen: Die gibt es nur im Flüsterwald (Stufen 1 bis 10), Sternfelder öffnen aber erst in Stufe 12. Die geplanten Beispiele für Turmschild, Sternenstab und Wurzelpanzer sind deshalb durch Wirkungen ersetzt, die in jedem Kampf auslösen.
- Warum welche Wirkung so geworden ist, steht in „Paket 2c: gebaut und gemessen“ und in „Paket A: gebaut und gemessen“.
- Jede Wirkung passt in eine Zeile, damit sie im Infofeld und in der Erklärung im Kampf nie umbricht (nachgemessen: die längste braucht 299 von 299 px im Tipp, im Infofeld 247 von 299 px).
- Ein legendäres Stück mit zwei Sternfeldern hat eine Wirkung in zwei Stufen, nicht zwei Wirkungen. So bleibt es bei einem Medaillon je Stück.

### Elemente und Ketten
Jedes Stück gehört zu einem von fünf Elementen. Die Farbe des Stücks im Rucksack zeigt es.

| Element | Thema | Kette (3 Stücke) | Große Kette (5 Stücke) |
|---|---|---|---|
| Glut | Krit | +8 % Krit | +15 % Krit, Krits treffen 20 % härter |
| Mond | Mana und Zauber | +15 Startmana | +30 Startmana, Fähigkeiten 10 % stärker |
| Wald | Heilung | +1 % Leben je Sekunde | +2 % Leben je Sekunde |
| Eisen | Schutz | +10 Rüstung | +20 Rüstung, Kampfbeginn mit Schild (10 % Leben) |
| Sturm | Tempo | +8 % Tempo | +15 % Tempo |

- Eine Kette entsteht, wenn sich die Stücke Kante an Kante berühren.
- **Alle Träger in der Kette bekommen den Bonus.** Eine Kette aus Stücken von drei Helden stärkt also drei Helden. Das belohnt es, die Ausrüstung verschiedener Helden zu verzahnen, und steht dem „schön legen“ eines einzelnen Helden im Weg.
- Zuordnung der 68 Stücke:

| Element | Stücke |
|---|---|
| Glut (12) | Funkenschleuder, Glutklinge, Morgenrot, Sonnenbogen, Glutzweig, Drachenschuppenpanzer, Drachenwall, Glutherz, Blutstein-Ring, Glücksmünze, Wolfszahn-Kette, Wolfskopfhaube |
| Mond (14) | Mondsichel-Dolch, Sternenstab, Kristallstab, Sternenrobe, Mondrobe, Himmelsrobe, Leinenrobe, Eulenmaske, Mondsilberkrone, Silberreif, Spitzhut, Mondtropfen, Buch der Sterne, Foliant des Lehrlings |
| Wald (16) | Eichenklinge, Weidenbogen, Birkenstab, Eichenstab, Pilzstab, Weltenast, Rindenschild, Mooskapuze, Panzer des Wurzelwächters, Kräuterbeutel, Kräuterfibel, Feenlaterne, Dornenkranz, Bernsteinamulett, Lederwams, Wanderschuhe |
| Eisen (13) | Rostzahn, Klanhammer, Kriegshammer, Zwergenstreitaxt, Handaxt, Kettenhemd, Stahlbrustpanzer, Eisenhelm des Klans, Eisenhaube, Hornhelm, Eisenschild, Turmschild, Eisenbeschlagene Stiefel |
| Sturm (13) | Eschenbogen, Sturmbogen, Schattenbiss, Windläufer-Stiefel, Siebenmeilenstiefel, Reisestiefel, Schattensohlen, Runenring, Federhut, Lederkappe, Wildlederjacke, Waldläufermantel, Nachtschattenwams |

### Fundstücke im Flüsterwald
Fundstücke gibt es nur in der Expedition. Sie gehören keinem Helden und sind je Gebiet anders. Der Nutzer hat sie am 20.12. mit der Regel „wirken nur über berührte Stücke“ bestätigt.

Jedes Fundstück kann zweierlei: **liegen bleiben** und alle Stücke stärken, die es berührt, oder sich mit einem passenden Stück **vereinen** (siehe Kombinationen).

| Fundstück | Preis | Liegt es im Rucksack: Träger der berührten Stücke bekommen | Vereint mit | wird zu |
|---|---|---|---|---|
| Wetzstein | 2 | +10 % Angriff | Schwert oder Axt | Heldenklinge (neues seltenes Schwert) |
| Rindenstück | 2 | +8 Rüstung | Schild | Rindenschild |
| Mondsplitter | 2 | +12 Startmana; ab Stufe 16 zählt er zusätzlich als Mond-Stück für Ketten (2d) | Dolch | Mondsichel-Dolch |
| Eschenzweig | 2 | +10 % Krit | Bogen | Eschenbogen |
| Leuchtpilz | 2 | heilen 0,5 % Leben je Sekunde | Kampfstab | Pilzstab |
| Glühwürmchenglas | 2 | +10 % Tempo | Zauberstab | Glühwurmstab (neuer seltener Zauberstab) |
| Runenstein | 2 | +10 % Leben | Hammer | Klanhammer |
| Gürteltasche (ab Stufe 21, Paket 2e) | 4 | braucht kein Feld: Der Rucksack wächst auf 6×5. Einmal je Expedition. | – | – |
| Wächterauge (nur aus Truhen, Paket 3) | – | Der erste Großangriff jedes Kampfes verfehlt die Träger der berührten Stücke. | – | – |

- Alle Fundstücke sind 1×1.
- „Gewöhnlich“ schließt die graue Grundausrüstung ein. Die Ergebnisse sind Stücke, die es im Spiel schon gibt, jeweils die nächste Seltenheit derselben Art. Form und Träger bleiben deshalb gleich.
- Fundstücke gibt es ab Stufe 5, Kombinationen ab Stufe 7. Der Laden bietet bevorzugt Fundstücke an, die zu Stücken deiner Gruppe passen.
- Die Werte sind gemessen (siehe „Paket 2b: gebaut und gemessen“). Vereinen lassen sich nur gewöhnliche und graue Stücke der genannten Art.
- Das Wort „Fundstück“ benutzt heute schon der Händler auf der Karte für einen zufälligen Gegenstand. Der heißt dann „Beutestück“, damit nichts doppelt heißt.
- Gestrichen am 20.12.: das Funkenglas (1 Sternfunken nach jedem Kampf). Es hätte keinem Helden geholfen, und fürs Sparen gibt es schon die Zinsen.
- Warum es Fundstücke überhaupt gibt: Die eigene Ausrüstung kennt man nach ein paar Läufen auswendig. Fundstücke sind zufällig und je Gebiet anders. Sie sorgen dafür, dass man nicht jedes Mal gleich packt.
- Ein Fundstück in der Mitte berührt bis zu vier Stücke. Die Mitte des Rucksacks wird dadurch wertvoll.
- Die Bilder kommen als ein Sammelbild (7 Fundstücke, Gürteltasche und Wächterauge für später, dazu Heldenklinge, Glühwurmstab und Jagdmesser).

### Kombinationen (Wunsch des Nutzers, am 20.12. so entschieden)
Vorbild sind die Rezepte aus Backpack Battles, wo zum Beispiel das Holzschwert mit Wetzsteinen zum Heldenschwert wird. Bisher gab es das nur als spätes „Veredeln“. Jetzt wird es ein eigener, früher Schritt (Skizze 11).

**Die Regel in einem Satz:** Berührt ein Fundstück ein passendes Stück, kannst du beide vereinen. Das Stück wird für diese Expedition zu einem besseren.

**Ablauf**
**Überholt seit 0.9.125:** Man zieht die Stücke direkt aufeinander, siehe „Draufziehen statt nebeneinander“ (Entscheidung 44).

1. Liegt ein Fundstück neben einem passenden Stück, erscheint auf der Fuge eine goldene Marke mit Plus. Beide Felder bekommen einen goldenen Rahmen.
2. Tippst du die Marke oder das Fundstück an, zeigt das Infofeld, was entsteht: Bild, Name, Träger und Werte.
3. Der Knopf „Vereinen“ führt es aus. Das Feld des Fundstücks wird frei, das Stück verwandelt sich an Ort und Stelle. Das Fundstück steckt ab jetzt als **Fassung** im Stück (kleine runde Marke auf dem Bild) und wirkt weiter für dessen Träger. Die anderen Nachbarn verlieren es.

**Was dabei gilt**
- **Nicht von selbst.** In Backpack Battles verschmilzt alles automatisch nach dem Kampf. Hier entscheidest du mit einem Tipp. Sonst könnte man ein Fundstück nie neben ein passendes Stück legen, nur um es zu stärken.
- **Nur für diese Expedition.** Zu Hause trägt der Held weiter sein altes Stück. Das passt zum Rest: Auch ★★-Helden baust du in jeder Expedition neu auf.
- **Das Ergebnis ist ein echtes Stück aus dem Spiel,** die nächste Seltenheit derselben Art (Eichenstab → Pilzstab). Es bringt sein Sternfeld und sein Element mit. Neue Bilder braucht das kaum.
- **Gewöhnliche und graue Stücke sind die Basis.** Sie bleiben dadurch im ganzen Spiel nützlich. Vor allem neue Helden, die erst ihre Grundausrüstung haben, holen im Lauf auf.
- **Ein Stück lässt sich einmal je Expedition vereinen.**
- **Die Wahl:** liegen lassen (stärkt bis zu vier Träger) oder vereinen (macht ein Stück besser, behält die Wirkung für dessen Träger und gibt ein Feld frei).
- **Keine Kombination aus zwei Ausrüstungsstücken.** Beide gehören Helden, eins von beiden würde verschwinden.
- Was man selbst besitzt, bleibt günstiger und verlässlicher: Ein seltenes Stück kostet 2 Sternfunken und ist sicher da. Die Kombination kostet 3 und braucht Glück im Angebot.
- Jede entdeckte Kombination steht im Kodex. Was zusammenpasst, sagt schon die Karte des Fundstücks („passt zu: Kampfstab“).
- Spätere Gebiete bringen eigene Fundstücke und damit neue Kombinationen, auch mit epischem Ergebnis (zum Beispiel Kristallsplitter und Birkenstab → Kristallstab in der Kristallgrotte).

### Was das für den Rest des Spiels heißt
- **Ausrüsten im Dorf wird zum Deckbau.** Du legst fest, was im Lauf auftauchen kann. Wenige starke Stücke kommen verlässlicher als viele mittelmäßige.
- **Neue Gebiete bringen neue Ausrüstung und eigene Fundstücke.** Dadurch ändern sich mit jedem Gebiet die möglichen Bauweisen, und die Kämpfe laufen anders.
- **Verbindung zu den anderen Systemen:**
  - Truhen enthalten die Gürteltasche oder seltene Fundstücke.
  - Manche Stücke stören Großangriffe.
  - Nach einer Niederlage kannst du vor dem Neuversuch umpacken. Das ist ein zweiter Hebel neben der Aufstellung.
- **Helden starten jede Expedition ohne Ausrüstungswirkung.** Die Gegnerstärke ist dafür in allen Stufen neu vermessen, mit einem „typischen Rucksack“ je Abschnitt (siehe „Paket 2a: gebaut und gemessen“).
- **Einkommen:** bleibt, wie es war. Über die Preise ist erreicht, dass am Ende einer Stufe etwa 8 bis 12 Stücke möglich sind, aber nie alles.
- **Spielstände:** Nichts geht verloren, die Ausrüstung bleibt angelegt.
- **Tägliche Herausforderung:** bekommt feste Ausrüstung.

### So wächst der Rucksack ins Spiel (Stufenplan)
Vom Nutzer am 20.12. bestätigt. Auslöser: Der Rucksack ist fast ein zweites Spiel im Spiel. Er soll deshalb klein anfangen und mit dem Fortschritt größer und kniffliger werden.

**Grundsätze**
- **Höchstens eine neue Regel je Stufe**, über alle Systeme hinweg. Neue Gegner, Kampfpläne und weitere Großangriffe zählen als Inhalt, nicht als Regel.
- Jede Regel kommt zuerst **allein und in ihrer kleinsten Form**.
- **Was noch nicht offen ist, sieht man nicht.** Keine grauen Felder, keine gesperrten Reiter.
- Freigeschaltet wird nach der **höchsten erreichten Stufe**, wie bei den Gebäuden. Was offen ist, gilt überall, auch in alten Stufen.
- Jede Freischaltung bekommt wie die Gebäude eine Karte mit Bild und einem Satz (die gibt es im Spiel schon). Im Laden wird sie beim ersten Vorkommen gezeigt. Nie mehr als ein Hinweis je Ladenbesuch.

**Die Stufenleiter**

| Schritt | Ab Stufe | Neu | Gebiet |
|---|---|---|---|
| 1 Einpacken und kaufen | 1, nach dem ersten Elitekampf | Der Reiter „Rucksack“ erscheint. Die Grundausrüstung deiner Helden liegt im Angebot und kostet 1 Sternfunken. Nur was im Rucksack liegt, wirkt. | Flüsterwald |
| 2 Sattlerei | 4 | Neues Gebäude im Dorf: Der Rucksack lässt sich ausbauen. | Flüsterwald |
| 3 Fundstücke | 5 | Der vierte Platz der Angebotsreihe. Fundstücke wirken für die Träger der Stücke, die sie berühren. | Flüsterwald |
| 4 Kombinationen | 7 | Ein Fundstück und ein passendes Stück lassen sich vereinen. | Flüsterwald |
| 5 Sternfelder | 12 | Seltene Stücke suchen einen Nachbarn an fester Stelle. | Kristallgrotte |
| 6 Elemente und Ketten | 16 | Die Stücke bekommen ihre Farbe. Drei gleiche, die sich berühren, bilden eine Kette. | Kristallgrotte |
| 7 Gürteltasche und große Ketten | 21 | Die Gürteltasche als Fundstück, Ketten aus fünf Stücken. | Aschewacht |

- Formen gelten von Anfang an, werden aber nicht erklärt: Im 3×3-Rucksack merkt man von selbst, dass ein Schild mehr Platz braucht als ein Helm. „Drehen“ erscheint, sobald ein langes Stück gewählt ist.
- Vor Schritt 5 sind seltene Stücke einfach bessere Stücke, ohne Stern. Vor Schritt 6 sind alle Stücke pergamentfarben; mit Schritt 6 bekommen sie ihre Elementfarbe. Das ist dann ein sichtbarer Moment.
- Das frühere „Veredeln“ (Stufe 24) geht in den Kombinationen auf.
- Ab den Mondruinen (Stufe 31) kommen keine neuen Regeln mehr, nur neuer Inhalt: eigene Fundstücke und Ausrüstung je Gebiet, legendäre Stücke mit zwei Sternfeldern.
- Zwischen zwei Regeln des Rucksacks liegen immer mindestens zwei Stufen zum Einspielen.

**Neu anfangen**
Der Rucksack ist von Anfang an im Spiel, aber nicht im allerersten Laden.
1. Die ersten Kämpfe von Stufe 1 laufen wie heute: anheuern, aufstellen, kämpfen. Der Laden hat keine Reiter. In diesen Läden reichen die Sternfunken gerade für die Helden. Wer hier Ausrüstung statt Helden kauft, verliert.
2. Nach dem ersten Elitekampf (etwa der vierte Kampf) ist das Feld meist voll, und es gibt 7 Sternfunken.
3. Im nächsten Laden gibt es die Reiter „Helden“ und „Rucksack“. Auf der Rucksack-Seite liegt die Grundausrüstung der Helden (je 1 Sternfunken). Rahmen und wandernder Punkt zeigen den ersten Griff, im Stil des geführten ersten Laufs (Skizze 10).
   Davor erscheint einmal die Karte „Der Rucksack“ mit einem Satz. Ihr Bild ist der eigene Rucksack mit den Stücken der eigenen Helden. Rahmen und Punkt bleiben, bis das erste Stück gekauft ist.
4. Liegt ein Stück im Rucksack, sagt das Infofeld, was es bringt. Mehr erklärt das Spiel in Stufe 1 nicht.
5. Ab Stufe 2 ist der Rucksack in jeder Expedition vom ersten Laden an da.

**Nie ein leerer Reiter**
- Mit der Grundausrüstung bringt jeder angeheuerte Held mindestens ein Stück mit. Die Rucksack-Seite ist also nie leer, sobald ein Held in der Gruppe ist.
- Zu Beginn einer Expedition ist die Gruppe leer. Der Reiter bekommt seinen roten Punkt, sobald du den ersten Helden angeheuert hast.
- Leere Plätze der Angebotsreihe sind gestrichelt, wie die freien Bankplätze.

**Bestehende Spielstände**
- Nichts geht verloren. Alle Schritte bis zur erreichten Stufe sind sofort offen.
- Erklärt wird trotzdem einzeln: beim ersten Laden das Einpacken und Kaufen, alles Weitere erst, wenn es zum ersten Mal vorkommt.
- Alle Helden bekommen ihre Grundausrüstung. Sie zeigt sich nur in Plätzen, die leer sind.
- Die Karte „Der Rucksack“ sehen sie auf der Expeditionskarte, danach die Karte der Sattlerei. Die Sattlerei bekommen sie in der Ausbaustufe geschenkt, die zu ihrer erreichten Stufe passt.
- Eine Expedition, die beim Update schon lief, geht nach den alten Regeln zu Ende (alle Ausrüstung wirkt, Laden ohne Reiter).

### Der Laden: Optik und Bedienung (Skizzen 7 bis 11)
**Aufbau**
- Der Laden hat zwei Reiter: **Helden** und **Rucksack**. Sie sehen aus wie die Reiter in den Dorfgebäuden, sind gleich breit, und daneben stehen die Sternfunken.
- Ein roter Punkt am Reiter zeigt, dass dort neue Ware liegt.
- **Beide Seiten haben dasselbe Gerüst:** Reiter, vier Karten, Hauptteil, Infofeld, Knöpfe. Die Karten, das Infofeld und die Knöpfe stehen auf beiden Seiten an derselben Stelle. Beim Wechseln springt nichts.
- Alle drei Knöpfe sind gleich hoch und haben dieselbe Form.

**Helden-Seite**
- Vier Heldenkarten wie heute.
- **Deine Gruppe als festes Raster 6×2:** oben das Feld, unten die Bank.
  - Heute brechen die Gesichter je nach Gildenhalle in 7+2, 7+3 oder 7+4 um. Das Raster geht in jedem Fall auf: 4 bis 6 Plätze auf dem Feld (gesperrte mit Schloss) und 5 auf der Bank, dazu ein Feld „Verkauf“.
  - Die Gesichter werden größer (47 statt 41 Punkte).
  - Verkaufen: Held auf „Verkauf“ ziehen oder antippen und dann „Verkauf“ antippen.
  - Helden lassen sich schon im Laden zwischen Feld und Bank verschieben und tauschen. So sieht man sofort, wessen Ausrüstung wirkt und welche ruht.
- **Synergien als Raster** mit drei gleich breiten Spalten. Aktive sind farbig, die anderen blass.
- Das Infofeld zeigt die Zinsen und den Hinweis zum Verkaufen.

**Rucksack-Seite**
- Vier Karten „Aus dem Dorf“: Bild auf der Farbe des Elements, Name, „für Kael“ mit Gesicht, Form und Preis. So ist auf einen Blick klar, wessen Ausrüstung das ist.
- Lange Namen bekommen für die Karte einen Kurznamen (z. B. „Eisenstiefel“ statt „Eisenbeschlagene Stiefel“).
- Darunter der Rucksack aus Leder. Jedes Stück liegt mit festem Rand in seinen Feldern, trägt die Farbe seines Elements und das kleine Gesicht seines Trägers.
- **Marken auf den Fugen** zeigen, was gerade wirkt: ein goldener Stern für ein erfülltes Sternfeld, das Zeichen des Elements für eine Kette. Dieselben Marken stehen im Infofeld vor der Erklärung.
- Das Infofeld zeigt die aktiven Wirkungen. Sind es mehr als zwei, blättert Antippen weiter.

**Bedienen**
- **Ziehen aus dem Angebot in den Rucksack ist der Kauf.** Grüne Felder zeigen, wo das Stück landet.
- Beim Anheben zeigt das Stück sein Sternfeld. Liegt dort schon der richtige Nachbar, leuchtet er golden auf.
- Umgekehrt leuchten beim Anheben die Sternfelder der anderen Stücke auf, die auf genau so ein Stück warten.
- Während des Ziehens zeigt das Infofeld die Karte des Stücks: Werte, Träger, Element und die Sternfeld-Wirkung.
- Umräumen ist jederzeit kostenlos. Legst du ein Stück auf ein anderes, tauschen die beiden die Plätze, wenn es passt.
- Antippen wählt ein Stück aus. Dann bietet das Infofeld „Drehen“ an. Gedreht wird nur über diesen Knopf. Ein frisch gekauftes Stück ist gleich ausgewählt.
- Zurückgeben: das Stück aus dem Rucksack auf die Kartenreihe ziehen. Es liegt danach wieder in der Auslage.
- Reicht das Geld oder der Platz nicht, ist die Karte blass und der Preis rot.

**Im Kampf und in der Aufstellung**
- Das Heldenblatt zeigt, was der Held gerade aus dem Rucksack bekommt: die gepackten Stücke und Fundstücke als kleine Bilder (antippen zeigt Werte und Kniff) und wie viel Kampfkraft sie zusammen bringen. Ruht die Ausrüstung, steht dort, warum.
- Was die Stücke im Kampf tun, zeigt die Rucksack-Leiste (Abschnitt „Der Rucksack im Kampf sichtbar“). Der frühere Plan ohne eigene Leiste ist seit dem 21.12. überholt.

### Paket 2a: gebaut und gemessen (Version 0.9.93)
**Was anders gebaut ist als geplant**
- Schuhe und Bücher brauchen 1 Feld statt 2. Sonst hätten die vier Startstücke kaum in den ersten Rucksack gepasst, und ein Held hätte bis zu 14 Felder gebraucht.
- Die Auslage zeigt 4 Ausrüstungsstücke, bis mit 2b die Fundstücke den vierten Platz bekommen.
- Zurückgeben rundet auf, und zurückgegebene Stücke liegen wieder in der Auslage.
- Die Karte „Der Rucksack“ zeigt kein gemaltes Bild, sondern den eigenen Rucksack mit den eigenen Stücken.
- Im Heldenmenü sieht man die Grundausrüstung in ihrem Platz. Im Vergleich wird angezeigt, dass sie zurücktritt oder wiederkommt.
- Der Kodex erklärt unter „Ablauf“ Rucksack und Träger (zwei Seiten mit je vier Zeilen).

**Geld**
- Ein Spieler, der erst das Feld füllt und je Abschnitt einen ★★ mehr hat, hat für Ausrüstung rund 3,4 Sternfunken je Kampf übrig. Bei 5 Helden auf dem Feld beginnt das ab dem zweiten Kampf, bei 6 ab dem dritten bis vierten.
- Gepackt am Ende einer Stufe (Stücke der Feldhelden): Stufe 3 rund 3 Stücke (8 von 9 Feldern), Stufe 8 rund 7 bis 9, Stufe 30 rund 12 (23 von 25 Feldern), Stufe 45 rund 11, Stufe 60 rund 8 (17 von 25 Feldern).
- Früh begrenzt der Platz, spät das Geld. Beides zusammen hält das Versprechen „8 bis 12 Stücke, nie alles“.

**Der „typische Rucksack“**
- Das Spiel schätzt, was eine ordentliche Gruppe vor ihrem wievielten Kampf gepackt hat: so viel Geld wie oben, davon die Stücke, die den Helden am meisten bringen, solange Platz ist. Dazu ein kleiner Abschlag, weil nicht immer das Wunschstück ausliegt.
- Gegen einen simulierten Spieler liegt die Schätzung in den Stufen 1 bis 20 auf 2 bis 4 % genau, später bis 10 % darüber (ein Spieler, der mitdenkt, packt besser als der simulierte).
- Damit rechnen das Mitwachsen der Gegner (Flüsterwald) und die Einschätzung auf der Karte.

**Ausgleich der Gegnerstärke**
- Ohne Ausgleich wären die späteren Gebiete deutlich schwerer geworden, weil nur ein Teil der Ausrüstung wirkt: Kristallgrotte 10 bis 25 %, Aschewacht und Mondruinen 20 bis 45 %, ab dem Wolkengipfel 45 bis 70 %. Am stärksten im ersten Abschnitt, weil der Rucksack leer beginnt.
- Deshalb sind die Gegner je Gebiet und Abschnitt um genau diesen Anteil schwächer:

| Gebiet (Stufen) | Abschnitt 1 | Abschnitt 2 | Abschnitt 3 |
|---|---|---|---|
| Flüsterwald (1–10) | 100 % | 100 % | 100 % |
| Kristallgrotte (11–20) | 82 % | 90 % | 93 % |
| Aschewacht (21–30) | 70 % | 78 % | 83 % |
| Mondruinen (31–40) | 68 % | 76 % | 81 % |
| Frostpass (41–50) | 66 % | 71 % | 78 % |
| Bernsteinfeste (51–60) | 64 % | 69 % | 76 % |
| ab Wolkengipfel (61–100) | 60 % | 65 % | 70 % |

- Nachgemessen: Mit Rucksack und Ausgleich verlangt jede Stufe wieder so viel Kampfkraft wie vorher (Abweichung meist unter 10 %, die Einschätzung auf der Karte bleibt bis Stufe 70 auf 4 % gleich).
- Im Flüsterwald braucht es keinen Ausgleich: Dort ist wenig Ausrüstung im Spiel, und die neue Grundausrüstung gleicht den kleinen Unterschied aus.
- Der Ausgleich ist fest und hängt nicht am Spielstand. Es gilt also wirklich: Was nicht im Rucksack liegt, hat keine Wirkung, auch keine versteckte.
- Angenommen ist die Ausrüstung, die man im jeweiligen Gebiet etwa trägt. **Mit 2c bis 2e kommt mehr Kraft aus dem Rucksack; dann wird neu gemessen** (für 2c erledigt, siehe „Paket 2c: gebaut und gemessen“). Für die Fundstücke (2b) gibt es einen eigenen Ausgleich, siehe unten.

**Geprüft**
- Regeln im Zufallstest (20.000 Züge über alle Rucksackgrößen): nichts überlappt, nichts liegt draußen, Geld und Auslage stimmen.
- Alle 99 Lagen der 78 Ausrüstungsbilder im Rucksack: kein Bild ragt über sein Feld, überall mindestens 3,5 Punkte Rand, das Gesicht des Trägers verdeckt höchstens 8 %.
- Namen und Infofeld für alle Stücke (156 Fälle), alle Ladenzustände, echte Berührung (ziehen, umräumen, zurückgeben, verkaufen).
- Neuer Spieler durch Stufe 1, bestehende Spielstände, laufende alte Expedition, Tagesprüfung, Neuladen im Laden, im Kampf und während der Einführung.
- Kämpfe aller 100 Stufen ohne Fehler.

### Paket 2b: gebaut und gemessen (Version 0.9.94)
**Was anders gebaut ist als geplant**
- **Die Fassung (neu):** Beim Vereinen bleibt das Fundstück im Stück stecken und wirkt weiter für dessen Träger. Gemessen war Vereinen ohne das eine Falle: Ein gewöhnliches Stück wird durchs Vereinen nur 1 bis 5 % stärker, liegen lassen bringt aber jedem berührten Helden 2 bis 7 %. Für Kael und Rhen wäre Vereinen sogar schlechter gewesen als nichts zu tun. Mit der Fassung lohnt sich die goldene Marke immer für den Träger (Eichenklinge und Wetzstein: zusammen rund +21 % für Kael), und die Wahl bleibt echt: Die anderen Nachbarn verlieren die Wirkung.
- **Alle Fundstücke kosten 2 Sternfunken.** Leuchtpilz und Glühwürmchenglas (geplant 3) waren nicht stärker als die anderen.
- **Werte angehoben,** damit jedes Fundstück einem passenden Helden etwa gleich viel bringt: Rüstung 8 statt 6, Startmana 12 statt 10, Krit 10 % statt 4 %, Tempo 10 % statt 5 %.
- **Der Wetzstein** wirkt wie alle anderen für die Träger der berührten Stücke, nicht nur für Waffen. Eine Regel für alle ist leichter zu merken.
- **Glühwürmchenglas** vereint sich mit dem Zauberstab zum neuen Glühwurmstab. Geplant war die Leuchte, aber eine gewöhnliche Leuchte gibt es nicht.
- **Runenstein (neu):** +10 % Leben, vereint sich mit dem Hammer zum Klanhammer. So hat auch Borin eine Kombination.
- **Jagdmesser (neu):** ein gewöhnlicher Dolch, damit der Mondsplitter mehr als ein Ausgangsstück hat.
- **Heldenblatt und Heldenzeile im Laden** zeigen „+N % Kampfkraft“ statt der Summe aller Werte. Mit Fundstücken wurde die Summe zu lang, und die eine Zahl sagt mehr.
- Ein vereintes Stück zeigt im Infofeld seinen Kniff, sonst die Fassung. Tippt man die runde Marke an, erklärt das Infofeld das Fundstück selbst.
- Ein neues Fundstück im Angebot ist nie eins, das dort schon liegt.
- Gürteltasche und Wächterauge sind gemalt, kommen aber erst mit 2e und Paket 3 ins Spiel.

**Stärke**
- Ein Fundstück bringt einem passenden Helden 4 bis 7 % Kampfkraft, einem unpassenden 1 bis 2 %. Zum Vergleich ein einzelnes Stück: gewöhnlich 4 %, selten 7 %, episch 14 %, legendär 30 %.
- Für 2 Sternfunken ist ein Fundstück damit etwa so viel wert wie ein seltenes Stück, wenn es zwei Helden berührt, und mehr, wenn es drei oder vier berührt. Das belohnt kluges Packen.
- Gemessen mit zwei simulierten Spielern. Der eine kauft erst Ausrüstung und Fundstücke vom Rest: Er hat in Stufe 5 bis 8 am Ende 0,7 bis 2,4 Fundstücke liegen, später nur 0,2 bis 0,5, weil das Geld knapp ist. Der andere kauft immer das, was je Sternfunke am meisten bringt: Er hat 2 bis 3,5 Fundstücke, die je gut zwei Helden stärken.
- Die Gruppe wird dadurch stärker: im Flüsterwald um 2 bis 6 %, später um 0,5 % (erster Spieler) bis 6 % (zweiter Spieler), jeweils zum Ende der Stufe hin.

**Ausgleich der Gegnerstärke**
- Damit die Kämpfe nicht leichter werden, sind die Gegner ab Stufe 5 um die Mitte zwischen beiden Spielern stärker:

| Gebiet (Stufen) | Abschnitt 1 | Abschnitt 2 | Abschnitt 3 |
|---|---|---|---|
| Flüsterwald (5–10) | +1 % | +3 % | +4 % |
| Kristallgrotte (11–20) | – | +1 % | +3 % |
| Aschewacht (21–30) | – | +0,5 % | +2 % |
| ab Mondruinen (31–100) | – | – | +1 % |

- Nachgemessen mit Probekämpfen in Stufe 8: Die neuen Gegner verlangen von einer Gruppe mit einem gut gelegten Fundstück (zwei Helden berührt) so viel wie die alten von einer Gruppe ohne (Abweichung unter 1 %). Ohne Fundstück braucht man gut 3 % mehr Kraft.
- Die Einschätzung auf der Karte und das Mitwachsen der Gegner rechnen die Fundstücke mit ein und bleiben deshalb wie bisher (Abweichung höchstens 2 %).
- Wer Fundstücke klug legt, hat also einen kleinen Vorsprung, wer sie liegen lässt, einen kleinen Rückstand.

**Geprüft**
- Regeln im Zufallstest (27.000 Züge über alle Rucksackgrößen, mit Fundstücken, Vereinen und Fassung): nichts überlappt, Geld, Preise, Auslage und die Wirkung je Held stimmen mit einer unabhängigen Nachrechnung überein.
- Alle 13 möglichen Paare: Form, Träger und Platz bleiben beim Vereinen gleich.
- Infofeld und Karten für alle Stücke, Fundstücke und vereinten Stücke (auch +5 und längste Namen): nichts läuft über.
- Echte Berührung: Marke antippen, Vorschau, Vereinen, Fassung antippen, ziehen, zurückgeben, zurückkaufen.
- Einführungskarten „Fundstücke“ und „Vereinen“ (gleich groß), Kodex-Seite „Funde“, Heldenblatt auch mit 11 Bildern in einer Reihe.
- Laufende Expedition aus Version 0.9.93, Neuladen, neuer Spieler, Tagesprüfung, Kämpfe aller Gebiete.

### Paket 2c: gebaut und gemessen (Version 0.9.97)
Stand von Version 0.9.97. Die Stärken und der Ausgleich der Gegner sind seit Paket A (Version 0.9.98) überholt, siehe „Paket A: gebaut und gemessen“. Leiste, Bilanz und Einführung gelten weiter.

**Maßeinheit: Gruppenkraft**
- Gemessen wird, um wie viel ein erfülltes Sternfeld eine Gruppe aus fünf Helden stärker macht. Maßstab: +3 % Leben und Angriff für alle fünf sind 3 % Gruppenkraft.
- Je Wirkung ein Träger jeder Rolle (Bram, Kael, Lyra, Elowen, Pippa), 160 Kämpfe je Wert, Stufe 20; Kontrolle in Stufe 40.

| Seltenheit | bester Träger | Mittel über alle Träger (Stufe 20) | Mittel (Stufe 40) |
|---|---|---|---|
| selten | 0,7 bis 1,5 % | 0,7 % | 0,9 % |
| episch | 1,3 bis 2,2 % | 1,2 % | 1,3 % |
| legendär, ein Sternfeld | 1,3 bis 1,8 % | 1,2 % | 1,7 % |
| legendär, beide | 2,5 bis 4,0 % | 2,6 % | 2,9 % |

- Der Wert hängt stark vom Träger und vom einzelnen Kampf ab (zwischen Stufe 20 und 40 schwankt dieselbe Wirkung um das 0,3- bis 3-Fache). Deshalb rechnet die Kampfkraft-Anzeige mit einem festen Wert je Seltenheit: 4,5 % / 7,5 % / 8 % (beide: 15 %) der Kampfkraft des Trägers.

**Was anders gebaut ist als geplant, und warum**
- **Seltene Waffen kritten nicht mehr.** „Jeder fünfte Treffer ist ein Krit“ brachte 0,1 bis 0,5 % und war auf Kriegern fast wertlos. Jetzt: Klingen „Jeder sechste Treffer trifft doppelt“, Bögen und Schleudern „Jeder fünfte Schuss trifft doppelt“, Hämmer und Zweihänder „Jeder sechste Treffer betäubt 1 Sekunde“.
- **Betäubung durch einen Treffer kostet die volle Zeit** (Hämmer, Hornhelm): Auch der nächste Schlag des Betäubten wartet so lange. Sonst verpufft sie, wenn er ohnehin gerade ausholt. Die Betäubung nach einer Fähigkeit (Sternenstab) bleibt eine gewöhnliche: Mit der vollen Fassung brachte sie auf Pippa 4,1 %.
- **Turmschild, Sternenstab, Wurzelpanzer:** Die geplanten Wirkungen hingen an Großangriffen, die es nur im Flüsterwald gibt. Neu: „Alle 6 Sekunden prallt ein Treffer ab“, „Nach jeder Fähigkeit: Ziel 1 s betäubt“, „Alle 5 s ein Dornenstoß auf alle daneben“.
- **Schattenbiss:** „Ziele unter halbem Leben: immer Krit“ statt „Erster Treffer je Gegner ist ein Krit“ (0,3 %).
- **Drachenschuppenpanzer:** eine Schwelle (Treffer über 5 % Leben), die Minderung wächst mit der Stufe (20 % / 40 %). Vorher lagen die beiden Stufen bei 0,75 % und 4,2 %.
- **Eulenmaske:** „Nach der ersten Fähigkeit +35 Mana“ statt Mana unter halbem Leben.
- **Nachtschattenwams:** jeder achte / fünfte Treffer statt öfter (vorher bis 6,3 %).
- **Sonnenbogen:** jeder dritte Schuss trifft doppelt / dreifach statt Krit (wie die seltenen Bögen, nur stärker).
- Angehoben: Helm 12 % statt 8 %, Foliant und Leuchte 60 % statt 25 %, Schuhe 4 statt 3 Sekunden, Windläufer-Stiefel 5 Sekunden +35 %, Glutklinge jeder dritte statt jeder vierte Treffer. Gesenkt: Schild alle 8 Sekunden 3 % statt alle 6 Sekunden 4 %.
- **Zwei gleiche Zählwerke auf einem Helden** (dasselbe Stück in beiden Händen) laufen versetzt, damit sie nicht im selben Schlag auslösen.

**Die Gegner ziehen nach, aber nur so weit, wie die Gruppe ihre Sternfelder nutzt** (mit Paket A gestrichen: Der Nutzer will kein Nachziehen je Spieler, Entscheidung 14)
- Für jeden Kampf jenseits des Flüsterwalds wird einmal ausgerechnet, was die typische Gruppe dieses Trupps aus ihren Sternfeldern holt: der typische Rucksack des Abschnitts, davon 70 % der erreichbaren Sternfelder erfüllt. Um genau so viel werden die Gegner stärker (gemessen 0 bis 8 %; am Anfang einer Expedition meist nichts, im letzten Abschnitt am meisten, weil sich der Rucksack erst füllt).
- Wer keine Stücke mit Sternfeld besitzt, bekommt keine stärkeren Gegner. Vor Stufe 12 ändert sich nichts.
- Im Flüsterwald (vermessene Kämpfe) kämpft die typische Gruppe der Vermessung schon mit ihren Sternfeldern.
- Auch die empfohlene Kampfkraft und die Gefahr-Anzeige rechnen damit.
- **Kontrolle über zehn Stufen (12 bis 82), je drei Kämpfe:** Die typische Gruppe braucht jetzt das 0,99- bis 1,05-Fache der früheren Kraft, im Mittel das 1,01-Fache. Das Spiel wird nicht leichter.
- Alle Kämpfe einer Expedition (bis zu 19) sind zusammen in unter 10 ms nachgezogen, nichts ruckelt. Laufende Expeditionen aus der Vorversion ziehen beim ersten Öffnen eines Kampfes genau einmal nach.
- **Ehrliche Grenze:** In sehr späten Stufen (etwa ab 65) liegen im typischen Rucksack wenige Stücke ohne erreichbares Sternfeld, dort gibt es keinen Ausgleich. Wer dort gezielt Sternfelder erfüllt, gewinnt ein paar Prozent.

**Rucksack-Leiste**
- Bis acht Medaillons 40 px, bis zehn 32 px, bis zwölf 28 px, bis vierzehn 24 px, darüber 22, 20 und 18 px. Immer eine Reihe, mittig, auf ganzen Pixeln, gleiche Abstände. Unter 24 px steht die Zahl der Auslösungen nur noch im Tipp.
- Gesucht per Rechner: Im größten Rucksack (5×5) lassen sich höchstens 14 bis 15 Sternfeld-Stücke erfüllen, denkbar sind etwa 17. Geprüft ist die Leiste mit 1 bis 20.
- Der Ring zeigt je nach Wirkung ein Zählwerk (bis acht Abschnitte), eine Uhr, das Mana oder „einmal je Kampf“.
- Löst ein Sternfeld aus, blitzt das Medaillon, unter dem Träger leuchtet ein goldener Ring, und am Ziel steht die Zahl oder ein Wort mit dem Bild des Stücks. Solange der Schriftzug „Kampf!“ über dem Brett liegt, warten die Zeichen.
- In der Tagesprüfung gibt es keine Leiste (dort gibt es keinen Rucksack).

**Bilanz nach dem Kampf** (Stand 0.9.97; seit 0.9.102 zeigt der Reiter jedes gepackte Stück, siehe „Reiter ‚Rucksack‘: was jedes Stück beiträgt“)
- Vier gleich breite Reiter (je 76 px). Zwei Spalten, Zellen 155×30 px. Die Liste wächst mit der Zahl der Einträge; geprüft mit 0, 5, 10 und 17 Einträgen, langen Namen und großen Zahlen: nichts abgeschnitten, beim Umschalten springt nichts, das Fenster bleibt auf dem Bildschirm.

**Einführung ohne Zwang**
- Statt des geführten Zieh-Schritts: Die Karte „Sternfelder“ kommt im Laden, sobald das erste Stück mit Sternmarke im Rucksack oder im Angebot liegt. Solange alle Sternfelder warten, steht im Infofeld die Zeile „Blasse Sternmarke: Antippen zeigt, was fehlt.“ Im ersten Kampf mit Medaillon erklärt ein Tipp die Leiste, danach nie wieder.
- Grund: Der Zieh-Schritt hätte ein bestimmtes Stück und einen freien Platz verlangt, die nicht jeder Spieler gerade hat.

**Außerdem**
- Kodex: ab Stufe 12 hat der Rucksack zwei Seiten (Sternfelder und Medaillons kommen dazu).
- Dorf: Die Karte eines Stücks zeigt seine Sternfeld-Wirkung in einer eigenen Zeile (★).
- Heldenblatt im Kampf: Stücke mit Sternfeld tragen ihre Marke (golden = erfüllt, blass = wartet), der Tipp nennt die Wirkung.
- Laden: Die Hinweiszeilen sind gekürzt, damit jede in eine Zeile passt (nachgemessen, auch die Tipps aller 44 Stücke mit Sternfeld).

### Ausbauplan: Spieltiefe wie Backpack Battles (Vorschlag vom 21.12.; 2c ist gebaut, 2d bis 2i sind durch „Neue Richtung: Der Rucksack entscheidet den Lauf“ ersetzt)
Wunsch des Nutzers am 21.12.: „Ich will wirklich so eine Spieltiefe wie bei Backpack Battle.“ Dieser Abschnitt ist ein Vorschlag zum Besprechen. Gebaut wird erst nach dem Okay je Baustein.

**Woher die Tiefe dort kommt und wo wir stehen**

| Quelle der Tiefe in Backpack Battles | bei uns heute | Lücke |
|---|---|---|
| Wenig Platz, unregelmäßige Formen | nur Rechtecke, Platz früh knapp | Formen sind zu brav |
| Nachbarschaft mit festen Stellen (Sterne), die sich gegenseitig im Weg stehen | Fundstücke wirken auf alles, was sie berühren | kaum Zielkonflikte beim Legen |
| Rezepte über mehrere Schritte | ein Schritt (Fundstück + Stück) | keine Pläne über mehrere Läden |
| Bauweisen, die sich lohnen, wenn man sie durchzieht | keine | Kaufen ist „nimm das Beste je Sternfunke“ |
| Jede Runde zufällige Ware, auf die man reagieren muss | eigene Ausrüstung ist bekannt, 7 gleichartige Fundstücke | man packt bald jedes Mal ähnlich |
| Taschen: Der Platz selbst ist jede Runde anders | Rucksack ist immer dasselbe Rechteck | keine Abwechslung im Raster |
| Kampfwerte je Gegenstand | „+N % Kampfkraft“ je Held | man sieht nicht, was ein Kniff im Kampf getan hat |

**Bausteine** (jede Regel ein Satz; Wirkungen gehen weiter nur an die Träger der erreichten Stücke)

| Nr. | Baustein | Regel in einem Satz | Welche Entscheidung dadurch entsteht |
|---|---|---|---|
| 1 | Sternfelder (2c, schon ausgearbeitet) | Seltene Stücke suchen an fester Stelle einen bestimmten Nachbarn. | einen Helden „schön legen“ oder mehrere halb |
| 2 | Elemente und Ketten (2d, schon ausgearbeitet) | Drei Stücke eines Elements, die sich berühren, stärken alle ihre Träger. Neu: Fundstücke tragen dann auch ein Element. | Ausrüstung verschiedener Helden verzahnen; Bauweise im Lauf wählen |
| 3 | Reichweite | Auf jedem Fundstück steht, wen es erreicht: was es berührt, seine Reihe, seine Spalte oder alle acht Felder ringsum. | Reihe, Spalte und Mitte werden unterschiedlich wertvoll; Fundstücke streiten um dieselben Plätze |
| 4 | Große Fundstücke | Seltene und epische Fundstücke haben eigene Formen (Stange, Winkel, T) und stärkere oder besondere Wirkungen; je Gebiet ein wachsendes Stück. | echtes Packen; ein starker Fund lohnt es, umzubauen |
| 5 | Besondere Felder | In jeder Expedition sind zwei bis drei Felder des Rucksacks besonders, zum Beispiel ein Runenfeld: Das Stück darauf wirkt 20 % stärker. | jede Expedition packt sich anders, auch mit derselben Ausrüstung |
| 6 | Rezeptketten | Zwei gleiche Fundstücke werden zu einem starken; ein seltenes Stück wird mit einem seltenen Fundstück episch. | Platz freihalten und über mehrere Läden planen |
| 7 | Signaturstücke | Jeder Held hat ein eigenes Fundstück, das seine Fähigkeit verändert; je Expedition trägst du nur eines. | Die Expedition bekommt einen Hauptdarsteller |
| 8 | Rucksack-Bilanz | Nach dem Kampf steht, was die besonderen Wirkungen getan haben. | Man lernt, was sich lohnt (keine neue Regel) |

**Bewusst nicht übernommen**
- Gegenstände, die selbst kämpfen (Ausdauer, Abklingzeiten): Bei uns kämpfen die Helden auf dem Brett. Ein zweiter Kampf im Rucksack nähme die Übersicht.
- Verschmelzen von selbst: bleibt ein Tipp (entschieden am 20.12.).
- Zufällige Ausrüstung im Lauf: Es bleibt bei der eigenen Ausrüstung plus Fundstücken (entschieden am 20.12.).
- Echte Taschen als zweite Ebene unter den Stücken: auf 6×5 Feldern zu unübersichtlich. Besondere Felder und die Gürteltasche erfüllen den Zweck.
- Ein Fundstück, das Sternfunken bringt: am 20.12. gestrichen.

**Reihenfolge (Vorschlag)**

| Paket | Inhalt | ab Stufe |
|---|---|---|
| 2c | Sternfelder, Rucksack-Leiste im Kampf, Rucksack-Bilanz (**gebaut, Version 0.9.97**) | 12 |
| 2d | Elemente und Ketten | 16 |
| 2e | Reichweite | 18 |
| 2f | Gürteltasche, große Ketten, große Fundstücke | 21 |
| 2g | Besondere Felder | 24 |
| 2h | Rezeptketten mit Rezeptbuch im Kodex | 27 |
| 2i | Signaturstücke | 31 |

- Es bleibt bei höchstens einer neuen Regel je Stufe und mindestens zwei Stufen Abstand.
- Jeder Baustein bringt Kraft in den Rucksack. Die Gegner werden jedes Mal neu vermessen, das Spiel wird dadurch nicht leichter.
- Zu jedem gewählten Baustein gibt es vor dem Bau eine saubere Skizze.

### Der Rucksack im Kampf sichtbar (Wunsch des Nutzers am 21.12., Richtung am 21.12. bestätigt)
Wunsch des Nutzers: Die Waffen sollen nicht selbst kämpfen („das wären zwei Kämpfe gleichzeitig“), aber im Kampf muss sichtbar sein, was die Kombinationen im Rucksack bringen, „optisch so eingebaut, dass es übersichtlich bleibt“. Zur Richtung sagte der Nutzer: „ja hört sich schon gut an. gehen wir mal in die richtung“. Skizzen 12 und 13 zeigen es im echten Kampfbild. Gebaut wird mit Paket 2c, erst nach dem Okay.

**Grundsatz: Die Ausrüstung kämpft durch ihren Helden.**
- Alles, was aus klugem Packen kommt (Sternfelder, später Ketten, große Fundstücke, Signaturstücke), ist im Kampf ein Ereignis: „Jeder vierte Treffer ist ein Krit“, „Der erste Großangriff prallt ab“. Stille Prozente bleiben den Grundwerten der Stücke.
- Folge für den Ausbauplan: Die einfachen Sternfeld-Boni seltener Stücke und die Ketten-Boni (bisher „+5 % Krit“, „+15 Startmana“) werden zu kleinen Auslösern. Für die Sternfelder ist das schon umgeschrieben (Abschnitt „Sternfelder“), für die Ketten folgt es mit Paket 2d.

**Die Rucksack-Leiste**
- Sie liegt zu Füßen der eigenen Seite, im freien Streifen zwischen Bank und Synergie-Schildern.
- **Ein Medaillon je Stück mit erfülltem Sternfeld.** Die goldene Sternmarke im Rucksack, das Medaillon im Kampf und der Eintrag in der Bilanz sind dasselbe. Ein Sternfeld, das noch wartet, hat kein Medaillon. Wer umpackt und es erfüllt, sieht im nächsten Kampf ein Medaillon mehr.
- Kniffe (✦) allein stehen nicht in der Leiste und zählen im Medaillon nicht mit. Grund: Im späten Spiel trägt fast jedes Stück einen Kniff, das wären 12 bis 18 Medaillons. Kniffe wirken wie heute. So hat jedes Medaillon genau eine Wirkung, und der Ring ist eindeutig.
- Der Ring hat die Signaturfarbe des Trägers und zeigt die Ladung: als Zählwerk in Stücken („jeder vierte Treffer“) oder als Bogen (Zeit, Mana).
- Zustände: lädt · bereit (voller Ring, leichtes Leuchten) · löst aus (goldener Schein) · verbraucht (grau). Unten rechts steht, wie oft es in diesem Kampf ausgelöst hat.
- Reihenfolge: wie die Träger auf dem Brett stehen (vordere Reihe vor hinterer, links vor rechts). Die Stücke eines Helden liegen nebeneinander.
- Größe: bis acht Medaillons 40 px mit 7 px Abstand, bei neun und zehn 32 px, bei elf und zwölf 28 px. Mehr als zwölf erfüllte Sternfelder passen nach meiner Rechnung nicht in den größten Rucksack. Das prüfe ich beim Bau mit einer Suche über zufällige Rucksäcke.
- Vor dem Kampf sieht man die Leiste schon, damit klar ist, welche Wirkungen wach sind.

**Wenn ein Stück auslöst: drei Zeichen im selben Moment, alle golden**
- Das Medaillon blitzt golden.
- Unter dem Träger leuchtet kurz ein goldener Ring.
- Die Zahl am Ziel trägt das kleine Bild des Stücks (bei Schild oder Heilung steht es am Helden selbst).
- Gold heißt damit im ganzen Kampf: Dein Rucksack wirkt gerade.

**Pause und Antippen**
- In der Pause erklärt ein Tipp auf ein Medaillon vier Dinge, je eine Zeile: Name und Träger, die Wirkung (★), die Ursache im Rucksack („Sternfeld: Talisman am Griff“) und den Ertrag bisher („Bisher 3× · +429 Schaden“). Der Träger ist auf dem Brett golden markiert.
- Erträge zählen immer den Gewinn durch das Sternfeld, mit Pluszeichen. Bei einem erzwungenen Krit ist das der Mehrschaden gegenüber einem normalen Treffer, nicht der ganze Treffer.
- Das ist nur Auskunft, kein Befehl (Befehle im Kampf sind abgelehnt).

**Regeln für die Übersicht**
- Keine Linien oder Geschosse von der Leiste zum Brett, nichts Neues in der Brettmitte.
- Je Held höchstens ein Zeichen gleichzeitig. Wirkungen lösen in spürbarem Takt aus, nicht bei jedem Treffer.
- Nach dem Kampf zeigt die Rucksack-Bilanz (Baustein 8) dieselben Medaillons mit ihrem Ertrag.

**Offen**
- Die Farben mancher Helden liegen nah beieinander (Borin kupfer, Kael orange). Der goldene Ring unter dem Träger und der Tipp in der Pause lösen das, die Ringfarbe allein nicht immer. In der Bilanz trägt jedes Medaillon deshalb zusätzlich ein kleines Trägerbild.
- Die heutigen Fundstücke geben stille Werte und stehen nicht in der Leiste. Mit „Reichweite“ und „große Fundstücke“ bekommen sie eigene Auslöser.
- Spätere Pakete bringen weitere Auslöser (eine Kette als ein Medaillon, das Signaturstück). Ob die Leiste dann reicht, entscheide ich beim jeweiligen Paket mit einer Skizze.

### Paket 2c im Feinen: Sternfelder, Rucksack-Leiste, Bilanz (Skizzen 12 bis 15, vom Nutzer am 21.12. freigegeben, gebaut in Version 0.9.97)
Ein Beispiel zieht sich durch alle vier Skizzen: Kaels Glutklinge mit dem Runenring am Griff, dazu Brams Helm, Panzer und Stiefel übereinander und Borins Turmschild neben dem Panzer. Lyras Sternenstab wartet noch auf einen Talisman an der Spitze.

| Skizze | zeigt |
|---|---|
| 14 | Rucksack-Seite mit Sternmarken, Glutklinge angetippt |
| 12 | Kampf: Die Glutklinge löst aus (Medaillon, Ring unter Kael, Zahl mit Bild) |
| 13 | Pause: Erklärung per Tipp auf das Medaillon |
| 15 | Ergebnis: Reiter „Rucksack“ mit der Bilanz |

**Regeln der Sternfelder, genauer**
- Ein Sternfeld ist eine bestimmte Fuge am Rand des Stücks. Erfüllt ist es, wenn das Feld hinter dieser Fuge von der gesuchten Art belegt ist. Bei Schuhen muss es frei sein. Der Rand des Rucksacks zählt nicht als freies Feld.
- Das Sternfeld dreht sich mit dem Stück. Quadratische Stücke lassen sich wie heute nicht drehen, ihr Sternfeld liegt fest: Helm unten, Rüstung unten am linken Feld, Schild links am oberen Feld, Schuhe rechts.
- Der Nachbar muss nicht demselben Helden gehören (wie bisher geplant).

**Im Rucksack (Skizze 14)**
- Die Sternmarke ist eine runde Marke (15 px) auf der Fuge. Gold mit dunklem Stern heißt erfüllt, blass mit hohlem Stern heißt wartet. Wartende Marken sieht man immer, so weiß man, wo noch etwas fehlt.
- Die Marke sitzt bei zwei Dritteln der Fuge, damit sie nie ein Trägerbild berührt. Liegt auf derselben Fuge ein Fundstück-Punkt, rückt der auf ein Drittel.
- Beim Ziehen wandert die Marke mit dem Stück und wird golden, sobald die Stelle passt. Tippt man ein Stück mit erfülltem Sternfeld an, leuchtet der Partner golden.
- Das Infofeld hat vier Zeilen: Name, Werte, Kniff (✦), Sternfeld (★ und die Wirkung). Wartet das Sternfeld, steht dort ein hohler Stern, ein kleines Symbol der gesuchten Art und die Wirkung in blasser Schrift. Geprüft mit dem Sternenstab: passt in eine Zeile.
- Dafür wird das Laden-Fenster 16 px höher (718 statt 702) und das Infofeld 84 statt 68 px. Die Rucksack-Fläche bleibt 319×268. Nachgemessen: nichts verschiebt sich, die Zeilen haben 7 px Rand oben und unten.

**Im Kampf (Skizzen 12 und 13)**
- Wie im Abschnitt „Der Rucksack im Kampf sichtbar“. Im Beispiel: fünf Medaillons, die Glutklinge löst zum dritten Mal aus, das Turmschild wartet auf einen Großangriff, die Stiefel sind verbraucht.
- Bei ungerader Zahl liegen die Medaillons auf halben Pixeln (393 px Breite). Beim Bau lege ich die Leiste auf ganze Pixel, damit die Ringe auf dem iPhone scharf bleiben.

**Nach dem Kampf (Skizze 15)**
- Die Kampfstatistik bekommt einen vierten Reiter „Rucksack“. „Heilung & Schild“ heißt dafür kurz „Heilung“ (vier gleich breite Reiter, je 76 px).
- Zwei Spalten, Zeilen 30 px hoch wie bei den Helden, Platz für zehn Einträge. Jeder Eintrag: Medaillon mit kleinem Trägerbild, Name, darunter „5× · +715 Schaden“. Stücke, die nicht ausgelöst haben, stehen blass mit „nicht ausgelöst“ da. Das ist gewollt: Man sieht, was in diesem Kampf nichts gebracht hat.
- Reihenfolge wie in der Leiste. Ein Tipp auf einen Eintrag zeigt dieselbe Erklärung wie in der Pause.
- Die Höhe des Fensters richtet sich nach dem höchsten Reiter, beim Umschalten springt nichts. Gemessen: Fenster 353×414 vor und nach dem Umschalten, auch mit acht Einträgen, langen Namen („Eisenhelm des Klans“, „Siebenmeilenstiefel“) und fünfstelligen Zahlen; kein Text wird abgeschnitten.
- Den Reiter gibt es, sobald Sternfelder offen sind (Stufe 12 erreicht). Ist kein Sternfeld erfüllt, steht dort ein Satz statt einer leeren Fläche.

**Einführung**
- Geplant war ein geführter Schritt im ersten Laden nach Stufe 12. Gebaut ist es ohne Zwang: eine Karte im passenden Moment, eine Hinweiszeile und ein Tipp im ersten Kampf mit Medaillon (siehe „Paket 2c: gebaut und gemessen“).

**Stärke**
- Alle Wirkungen sind gemessen und die Gegner ziehen nach, damit das Spiel nicht leichter wird (Zahlen in „Paket 2c: gebaut und gemessen“).

**Ehrliche Grenzen**
- Vor Stufe 12 ändert sich nichts. Auch danach ist die Leiste leer, solange kein Sternfeld erfüllt ist.
- Kniffe bleiben im Kampf so still wie heute.

### Bedenken und wie ich sie löse
| Bedenken | Lösung |
|---|---|
| Zu viel auf einmal: Helden kaufen, aufstellen und packen | zwei Reiter statt einem vollen Fenster; kleiner Rucksack am Anfang; gewöhnliche Stücke ohne Sternfeld |
| Zu viele Regeln | fünf Regeln, jede ein Satz; sie kommen einzeln über die ersten 24 Stufen (Stufenplan), und was noch nicht offen ist, sieht man nicht |
| Neue Spieler haben keine Ausrüstung | jeder Held bringt seine Grundausrüstung mit; der Rucksack öffnet nach dem ersten Elitekampf |
| Sternfunken sind heute schon knapp | Einkommen und Preise neu vermessen, damit beides möglich ist, aber nie alles |
| Alle 100 Stufen müssen neu vermessen werden | per Simulation mit einem „typischen Rucksack“ je Abschnitt |
| Viele Stücke verdünnen den Laden | das ist gewollt (Deckbau) und wird erklärt; Neu-Würfeln bleibt |
| Platz auf dem iPhone | per Skizze geprüft und nachgemessen: beide Seiten passen ohne Scrollen, gleiche Breiten und Abstände, nichts ragt über |
| Mehr Inhalt nötig | Formen und Elemente folgen festen Regeln; von Hand schreibe ich nur die rund 25 besonderen Wirkungen und die Fundstücke je Gebiet |

### Entschieden
Angelegte Ausrüstung wirkt **nur im Rucksack** (Weg A, vom Nutzer gewählt). Die Helden starten jede Expedition ohne Ausrüstungswirkung und werden im Lauf stärker.

---

## Neue Richtung: Der Rucksack entscheidet den Lauf (Nutzer am 21.12., Konzept wartet auf das Okay)

**Was der Nutzer will (wörtlich, 21.12.)**
- „Also ich finde es gut wenn man quasi einen Run nur mit gut gepackten Rucksack schafft. Also wo dann gute Kombis entstehen. Vor allem bei den Endbossen eines Gebietes. Viele Kombinationsmöglichkeiten muss es geben. Damit man viel rumprobieren kann und viele Wege zum Ziel führen. Jedes Gebiet hat seine eigenen Sachen die man in den Rucksack packen kann wodurch es in jedem Gebiet anders zu spielen ist.“
- „Die Helden + Rüstung sind die Grundlage (die muss natürlich auch passen) aber der Rucksack im Run soll entscheidend sein ob man den Run schafft.“
- Dazu vom selben Tag: Die Gegner sollen nicht grundsätzlich nachziehen, und Stärke soll deutlich merkbar sein (Entscheidung 14).

Dieser Abschnitt ersetzt den „Ausbauplan: Spieltiefe wie Backpack Battles“ (Pakete 2d bis 2i). Dessen Ideen wandern als Kniffe in einzelne Gebiete. Gebaut wird erst nach dem Okay je Paket.

### Wo wir heute stehen (gemessen)
Gemessen im Schlusskampf der Stufen 10, 20 und 30, je 48 Aufstellungen. Die Zahl sagt, um wie viel stärker die Gruppe gegenüber einem leeren Rucksack ist.

| Rucksack | Stufe 10 (Flüsterwald) | Stufe 20 (Kristallgrotte) | Stufe 30 (Aschewacht) |
|---|---|---|---|
| leer | 0 | 0 | 0 |
| Ausrüstung gepackt, Fundstücke und Sternfelder liegen gelassen | +10 % | +23 % | +20 % |
| ordentlich (typisch) | +14 % | +32 % | +24 % |
| sehr gut (fünf Fundstücke, jeder Held drei Wirkungen) | +18 % | etwa +45 % | etwa +40 % |

- **Gut packen bringt heute 4 bis 15 % gegenüber ordentlich.** Das entscheidet keinen Lauf.
- Im Flüsterwald trägt der ganze Rucksack vom leeren bis zum sehr guten nur 18 %. Die Stufe der Helden zählt dort viel mehr.
- Der Boss der Stufe 10 ist heute eine Wand, über die man mit Heldenstufen kommt, nicht mit dem Rucksack: Bei einer Gruppe, die auf der Kippe steht, gewinnt der leere Rucksack 18 % der Kämpfe, der ordentliche 52 %, der sehr gute nicht messbar mehr (um 50 %).
- Ehrlich: Die Messung nimmt Helden zwei Stufen über der Spielstufe an. Wie stark man an einem Boss üblicherweise ankommt, lege ich in Paket B als Mustergruppe fest (siehe „Feste Gegner“). Die Abstände zwischen den Zeilen gelten unabhängig davon.

### Grundsätze
1. **Grundlage und Entscheidung.** Helden und Ausrüstung aus dem Dorf sind die Grundlage. Was man im Lauf daraus im Rucksack baut, entscheidet, ob man den Lauf schafft.
2. **Feste Gegner.** Jede Stufe hat eine feste Stärke, für alle gleich. Sie rechnet mit einer Mustergruppe (so stark, wie man dort üblicherweise ankommt, abgeleitet aus Gold-Einkommen und Trainingskosten) und einem ordentlich gepackten Rucksack. Nichts reagiert mehr auf die Ausrüstung oder den Lauf des Spielers.
3. **Der Endboss ist die Prüfung.** Normale Kämpfe schafft ein ordentlicher Rucksack. Der Endboss eines Gebiets verlangt einen guten. Nach einer Niederlage kann man umpacken und es mit dem nächsten Herz noch einmal versuchen.
4. **Der Rucksack wiegt etwa dreimal so viel wie heute.** Fundstücke und Sternfelder werden entsprechend stärker. Ein guter Rucksack macht die Gruppe dann etwa 70 % stärker als ein leerer, ein schlampiger nur 20 %.
5. **Viele Wege.** Jedes Gebiet bietet mindestens drei verschiedene Rucksäcke, die den Boss schlagen. Das weise ich je Gebiet per Simulation nach, ebenso, dass ein schlampiger es nicht schafft.
6. **Jedes Gebiet hat seinen eigenen Schatz.** In einem Gebiet gibt es nur dessen Fundstücke. Sie folgen einem Thema und einem Kniff, der das gute Packen dort anders macht.
7. **Die Grundregeln bleiben überall gleich:** Nur was im Rucksack liegt, wirkt. Fundstücke wirken über Berührung. Sternfelder suchen einen Nachbarn. Fundstück und passendes Stück lassen sich vereinen.
8. **Pech darf nicht entscheiden.** Jeder Weg hat mehrere Stücke, die ihn tragen. Der Laden bietet bevorzugt Passendes an, Neu-Würfeln bleibt billig.
9. **Gleiche Fundstücke stapeln nicht.** Jede Sorte wirkt je Held einmal. Das belohnt verschiedene Stücke statt fünfmal dasselbe.

### Zielwerte (werden je Gebiet gemessen)

| Rucksack | Stärke gegenüber leer | normaler Kampf | Schlusskampf einer Stufe | Endboss des Gebiets (je Versuch) |
|---|---|---|---|---|
| schlampig | +20 % | knapp | selten | fast nie |
| ordentlich | +45 % | sicher | meist | etwa jeder dritte Versuch |
| gut | +70 % | deutlich | sicher | etwa drei von vier |
| meisterhaft | +100 % und mehr | überlegen | überlegen | fast immer |

- Ein Kampf kippt schon bei 5 % mehr oder weniger Stärke deutlich (gemessen beim Mitwachsen). 15 bis 20 % Abstand zwischen den Zeilen reichen deshalb für eine klare Prüfung.
- Der erste Endboss (Stufe 10) prüft milder: Dort soll ein ordentlicher Rucksack etwa jeden zweiten Versuch gewinnen. Ab der Kristallgrotte gilt die Tabelle.
- Wer mehr Heldenstufen hat als die Mustergruppe, kommt auch mit weniger Rucksack durch. Das ist gewollt: Stärke aus dem Dorf soll sich lohnen.

### Aufbau eines Gebietsschatzes
- **Grundstücke (3 bis 7):** einfache Wirkung für die Träger der berührten Stücke.
- **Kombistücke (3 bis 4):** lohnen sich nur mit dem passenden Drumherum. Sie tragen die drei Wege des Gebiets.
- **Glanzstück (1 bis 2):** selten und teurer (3 Sternfunken). Es macht aus einem guten Rucksack einen meisterhaften.
- **Kombinationen:** Jedes Gebiet hat eigene Paare zum Vereinen.
- Die Stücke kommen über die Stufen des Gebiets nach und nach ins Angebot. Eine Kodex-Seite „Schatz des Gebiets“ zeigt sie und die entdeckten Kombinationen.
- Wirkungen, die im Kampf auslösen, bekommen ein Medaillon in der Rucksack-Leiste (wie die Sternfelder). So sieht man, was die Kombi tut.

### Die zehn Gebiete (Entwurf, jedes wird vor dem Bau einzeln ausgearbeitet und gezeigt)

| Gebiet | Thema | Kniff: So packt man dort gut |
|---|---|---|
| Flüsterwald (1 bis 10) | Wald: Heilung, Dornen, Wachsen | **Berühren.** Ein Fundstück in der Mitte stärkt bis zu vier Helden. Hier lernt man die Grundregeln. |
| Kristallgrotte (11 bis 20) | Kristall: Mana, Auslöser | **Aufladen.** Kristalle lassen die Sternfelder der berührten Stücke öfter oder stärker auslösen. |
| Aschewacht (21 bis 30) | Glut: Brand, Tempo | **Hitze.** Glutstücke werden stärker, je länger der Kampf dauert. Die Gruppe muss den Anfang überstehen. |
| Mondruinen (31 bis 40) | Mond: Krit, Ausweichen | **Linien.** Mondrunen wirken auf ihre ganze Reihe oder Spalte statt auf Nachbarn. |
| Frostpass (41 bis 50) | Frost: Schild, Verlangsamen | **Lücken.** Eisstücke werden stärker, je mehr freie Felder neben ihnen bleiben. |
| Bernsteinfeste (51 bis 60) | Hort: Reichtum | **Sparen.** Hortstücke werden stärker, je mehr Sternfunken man zurückhält. Man kann Platz dazukaufen. |
| Wolkengipfel (61 bis 70) | Sturm: Tempo, Blitz | **Ketten.** Der Blitz springt durch eine Kette sich berührender Sturmstücke. Je länger, desto stärker. |
| Versunkene Tiefe (71 bis 80) | Tiefe: Schild, Heilung | **Einschließen.** Eine Perle wirkt erst, wenn sie rundum eingeschlossen ist. |
| Nebelmoor (81 bis 90) | Moor: Gift, Risiko | **Preis.** Moorstücke sind sehr stark, kosten ihre Nachbarn aber etwas. |
| Zwielichtburg (91 bis 100) | Zwielicht | **Mischen.** Jeder Lauf bringt die Schätze zweier zufälliger Gebiete. Die Meisterprüfung. |

- Die Ideen des alten Ausbauplans stecken darin: Ketten (Wolkengipfel), Reichweite (Mondruinen), besondere Felder (Frostpass), mehr Platz (Bernsteinfeste), Rezepte (Kombinationen je Gebiet), Signaturstücke (Glanzstücke).
- Die Elemente als Regel für alle 68 Ausrüstungsstücke entfallen. Die Familien entstehen jetzt aus den Schätzen der Gebiete.

### Der Flüsterwald als Muster (Entwurf)
*Ausgearbeitet und gemessen in „Paket B im Feinen: Der Flüsterwald als Muster“ weiter unten. Wo beide voneinander abweichen, gilt das Feinkonzept.*

**Der Waldschatz: 12 Fundstücke.** Sieben gibt es schon, fünf kommen dazu. Alle Zahlen sind Zielwerte.

| Fundstück | Art | Wirkung für die Träger der berührten Stücke | heute |
|---|---|---|---|
| Wetzstein | Grundstück | +25 % Angriff | +10 % |
| Eschenzweig | Grundstück | +25 % Krit | +10 % |
| Glühwürmchenglas | Grundstück | +25 % Tempo | +10 % |
| Runenstein | Grundstück | +25 % Leben | +10 % |
| Rindenstück | Grundstück | +20 Rüstung | +8 |
| Mondsplitter | Grundstück | +30 Startmana | +12 |
| Leuchtpilz | Grundstück | heilt 1,5 % Leben je Sekunde | 0,5 % |
| Wolfsfährte (neu) | Kombistück | +8 % Angriff je Held, dessen Stück sie berührt | – |
| Dornenranke (neu) | Kombistück | Dornen: 15 % des erlittenen Schadens zurück | – |
| Honigwabe (neu) | Kombistück | Heilung wirkt 50 % stärker | – |
| Keimling (neu) | Kombistück | wächst: +3 % Leben nach jedem Sieg, solange er im Rucksack liegt | – |
| Feenstaub (neu) | Glanzstück | Die Fundstücke, die er berührt, wirken doppelt | – |

**Drei Wege durch den Flüsterwald**

| Weg | Idee | trägt sich mit |
|---|---|---|
| Rudel | Viele Helden auf einmal stärken: Fundstücke in die Mitte | Wolfsfährte, Wetzstein, Eschenzweig, Glühwürmchenglas |
| Bollwerk | Die Beschützer halten alles aus und schlagen zurück | Dornenranke, Runenstein, Rindenstück, Leuchtpilz, Honigwabe |
| Wachstum | Früh säen, spät ernten | Keimling, Vereinen (Heldenklinge und Co. mit Fassung), Leuchtpilz, Honigwabe |

- Der Feenstaub passt zu jedem Weg. Er macht die Mitte des Rucksacks noch wertvoller.
- Keine neue Regel: Alle neuen Stücke wirken über Berührung. Nur der Feenstaub berührt Fundstücke statt Ausrüstung.
- Einführung: Grundstücke ab Stufe 5 und Vereinen ab Stufe 7 wie heute. Die Kombistücke kommen einzeln ab Stufe 6 ins Angebot, der Feenstaub ab Stufe 9. Jedes neue Stück trägt beim ersten Mal die Marke „Neu“.
- **Der Bernsteinwächter (Stufe 10) wird die erste Prüfung.** Seine feste Stärke rechnet mit der Mustergruppe und einem ordentlichen Rucksack.
- Dafür brauche ich ein Sammelbild mit den fünf neuen Fundstücken.

### Was mit dem Gebauten geschieht
- **Pakete 2a, 2b, 2c bleiben.** Rucksack, Fundstücke, Vereinen, Sternfelder, Leiste und Bilanz sind die Grundregeln der neuen Richtung.
- **Der Ausgleich aus 2c fällt weg** (Gegner wurden stärker, wenn die Helden Stücke mit Sternfeld tragen). **Erledigt mit Paket A.**
- **Sternfelder werden etwa dreimal so stark.** Ein erfülltes Feld macht seinen Träger um rund 15 % stärker (selten), 25 % (episch) oder bis 45 % (legendär mit beiden Feldern). **Erledigt mit Paket A**, gemessen etwas darunter: rund 12 %, 20 % und 35 %.
- **Die festen Ausgleichstabellen bleiben das Werkzeug** (je Gebiet und Abschnitt, für alle gleich). Sie werden je Paket neu gemessen. Mit Paket A ist die Tabelle für Sternfelder dazugekommen.
- **Das Mitwachsen im Flüsterwald fällt ganz weg (Entscheidung des Nutzers am 21.12.).** Überall gilt feste Stärke, auch beim Wiederholen geschaffter Stufen. Jeder Kampf wird weiter einzeln geeicht, aber an der Mustergruppe der Stufe statt am eigenen Trupp. Mein Vorschlag, die Gegner beim Wiederholen mitwachsen zu lassen, ist abgelehnt: „ne würde ich nicht machen. Wieso willst du das machen? Man soll's ja durchspielen und dann mit diesem Prestige wieder von vorne anfangen oder?“ Folge: Mit einem viel stärkeren Trupp sind alte Stufen leicht. Zum Testen als neuer Spieler: Spielstand als Datei sichern, neues Spiel, später zurückladen.
- **Fundstücke des Flüsterwalds gibt es später nur noch im Flüsterwald** (Nutzer am 21.12.: „ja“). Bis ein Gebiet seinen eigenen Schatz hat, bleibt es dort wie heute.

### Reicht das für die Tiefe von Backpack Battles? (Frage des Nutzers am 21.12.; die vier Bausteine sind am 21.12. angenommen: „Ja“)
Ehrliche Antwort: mit dem Stand oben noch nicht ganz. Vier Quellen der Tiefe fehlten. Sie sind jetzt feste Bausteine des Konzepts:

| Baustein | Was es ist | ab |
|---|---|---|
| Auslöser-Stücke | Fundstücke reagieren auf Ereignisse im Kampf (Treffer, Krit, Fähigkeit, Heilung, besiegter Gegner) und über gemeinsame Zustände aufeinander (Brand, Gift, Dornen, Schild, Tempo, Mana). Jedes zeigt sich als Medaillon in der Rucksack-Leiste. | Flüsterwald (wenige), Kristallgrotte (voll) |
| Verschmelzen und Rezepte | Zwei gleiche Fundstücke nebeneinander verschmelzen wie Helden zu einem stärkeren (★★) und geben ein Feld frei. Dazu Rezepte aus zwei verschiedenen Fundstücken. Alles Entdeckte steht im Kodex. | Flüsterwald |
| Glanzstück-Wahl | Nach dem ersten Elitekampf wählt man eins von drei Glanzstücken des Gebiets. Es prägt den Lauf (wie die Unterklasse in Backpack Battles). | Kristallgrotte |
| Taschen im Lauf | Für Sternfunken kauft man Felder dazu, bis 6×6. Platz oder Stücke: Beides zugleich geht nicht. **Gemessen am 23.12.: lohnt sich heute nie. Vorschlag stattdessen: Feuerstellen (siehe „Paket D im Feinen“).** | offen |

- Der Schatz je Gebiet wächst damit von 12 auf etwa 20 Fundstücke (rund 8 Grundstücke, 8 Kombi- und Auslöser-Stücke, 4 Glanzstücke).
- „Gleiche Fundstücke stapeln nicht“ (Grundsatz 9) bekommt so seinen Sinn: Das zweite gleiche Stück ist nicht nutzlos, es verschmilzt.
- Ab den Mondruinen kommen keine neuen Regeln mehr, nur der Schatz und der Kniff des Gebiets.
- **Was auch dann anders bleibt:** Backpack Battles hat mehrere hundert Gegenstände, wir kämen je Lauf auf etwa 30 verschiedene Dinge plus die eigene Ausrüstung. Bei uns kämpfen die Helden, der Rucksack verstärkt sie (Entscheidung 12); dafür gibt es Aufstellung, Synergien und ★★-Helden. Mehr als 36 Felder gehen auf dem iPhone nicht sauber (6×6 bei 44 px je Feld, muss per Skizze geprüft werden).
- Aufwand: je Gebiet etwa 20 Bilder (ein bis zwei Sammelbilder).

### Reihenfolge (jedes Paket einzeln fertig, geprüft, hochgeladen)

| Paket | Inhalt | braucht vom Nutzer |
|---|---|---|
| A | Feste Gegner ab Stufe 12: Ausgleich aus 2c raus, Sternfelder dreimal so stark, feste Tabelle für alle. **Erledigt mit Version 0.9.98.** | nichts |
| B | Flüsterwald als Muster: Waldschatz, Verschmelzen, Mustergruppe je Stufe, Boss als Prüfung, Mitwachsen raus. **B1 erledigt mit Version 0.9.99** (siehe „Paket B1: gebaut und gemessen“), **B2 (Rezepte ab Stufe 14) erledigt mit Version 0.9.104.** | ein Sammelbild (ist da) |
| C | Kristallgrotte: Kristallschatz mit dem Kniff „Aufladen“, Boss als Prüfung. **C1 (Gegner) erledigt mit Version 0.9.112** (siehe „Paket C1: gebaut und gemessen“), **C2 (Kristallschatz) mit Version 0.9.113** (siehe „Paket C2: gebaut und gemessen“), **C3 (Glanzstück-Wahl und Rezepte) mit Version 0.9.114** (siehe „Paket C3: gebaut und gemessen“). | ein Sammelbild |
| D | Aschewacht: Schatz mit dem Kniff „Hitze“, Feuerstellen, Boss als Prüfung. Konzept steht („Paket D im Feinen“), wartet auf das Okay. | ein Sammelbild |
| E und weiter | je Gebiet ein Paket, in der Reihenfolge des Spiels | je ein Sammelbild |

- Vor jedem Gebietspaket gibt es das Feinkonzept mit Skizze und dem Nachweis der drei Wege.
- Nach Paket B testet der Nutzer, bevor weitere Gebiete folgen.

### Ehrliche Grenzen
- Es ist ein Umbau der Stärke im ganzen Spiel, Gebiet für Gebiet. Bis ein Gebiet an der Reihe ist, spielt es sich wie heute.
- Im Rucksack ist wenig Platz (16 bis 25 Felder). Mehr als vier bis sechs Fundstücke passen selten neben die Ausrüstung. Die Tiefe kommt aus der Wahl und der Lage, nicht aus der Menge.
- Stärkere Fundstücke machen Fehler teurer. Ob es einen Rucksack gibt, der alles andere aussticht, prüfe ich je Gebiet mit einem Rechner, der die besten Belegungen sucht.
- Wer Sternfelder und Fundstücke liegen lässt, hat es schwerer als heute.
- Die Kniffe der Gebiete ab der Aschewacht sind erste Ideen. Sie können sich beim Ausarbeiten noch ändern.

### Paket A: gebaut und gemessen (Version 0.9.98)
**Was sich geändert hat**
- **Kein Nachziehen je Spieler mehr.** Kein Gegner wird stärker, weil die eigenen Helden Stücke mit Sternfeld tragen. Wer zwei Spielstände mit verschiedener Ausrüstung vergleicht, trifft in derselben Stufe auf gleich starke Gegner (geprüft).
- **Alle 44 Sternfeld-Wirkungen sind neu eingestellt**, im Mittel etwa 2,5-mal so stark wie in 0.9.97, beim passenden Träger rund dreimal.
- **Eine feste Tabelle ab Stufe 12**, für alle gleich: Die Gegner rechnen damit, dass eine ordentliche Gruppe einen Teil ihrer Sternfelder erfüllt.

**Stärke eines erfüllten Sternfelds** (Gruppenkraft, gleiche Messung wie in Paket 2c: 3 % sind so viel wie +3 % Leben und Angriff für alle fünf Helden)

| Seltenheit | 0.9.97, Stufe 20 | jetzt, Stufe 20 (Mittel aller Träger) | jetzt, Stufe 20 (passender Träger) | jetzt, Stufe 40 (Mittel) |
|---|---|---|---|---|
| selten | 0,9 % | 2,4 % | 3,1 % | 2,6 % |
| episch | 1,5 % | 4,2 % | 5,6 % | 3,9 % |
| legendär, ein Sternfeld | 1,6 % | 4,3 % | 5,2 % | 3,9 % |
| legendär, beide | 3,0 % | 7,7 % | 9,1 % | 6,1 % |

- Auf den Träger bezogen sind das rund +12 % (selten), +20 % (episch) und +20 % / +35 % (legendär) seiner Kampfkraft. Mit diesen Werten rechnet auch die Kampfkraft-Anzeige.
- Zauberer-Gruppe (Bram, Pippa, Selene, Tilda, Lyra) als Gegenprobe: Buch der Sterne 4,4 % / 5,7 %, Mondsilberkrone 3,8 % / 5,7 %, Weltenast 3,5 % / 5,8 %.
- **Ehrlich:** Geplant war dreimal so stark, gemessen sind es im Mittel das 2,3- bis 2,8-Fache und nur beim passenden Träger das Dreifache. Mehr ging bei einigen Wirkungen nicht, ohne dass sie auf einem einzelnen Helden ausufern (Mana auf Pippa, zwei Träger des Buchs der Sterne).
- Was ein einzelnes Feld bringt, schwankt weiter stark mit Träger und Kampf (Faktor 2 bis 3 in beide Richtungen). Mana-Stücke sind auf Pippa stark und auf Lyra schwach, Verteidigung zählt spät weniger als früh.

**Neu gebaute Wirkungen**
- **Schildwall (Turmschild, Drachenwall):** Alle 6 Sekunden (legendär 5) prallt 2 Sekunden lang (legendär bis 3) alles ab. „Ein Treffer prallt ab“ blieb auch öfter ausgelöst bei 3,5 bis 4,6 % hängen, weil der eine Treffer meist ein kleiner war.
  - Im Kampf: Das Wort „Schildwall“ mit dem Bild des Schilds, das Medaillon zeigt den Wall als ablaufenden Ring. Beim ersten abgeprallten Treffer je Wall steht „Abgeprallt“, danach gibt es nur noch Funken (höchstens drei je Sekunde), damit es über dem Helden ruhig bleibt.
- **Eulenmaske:** „Nach jeder Fähigkeit +40 Mana“ statt einmal +35 (brachte nur 1 bis 1,6 %). Mit +50 wären es auf Pippa 13,6 % gewesen.
- **Glutklinge, Schattenbiss:** „doppelter Krit“. Der Treffer ist ein Krit mit doppeltem Krit-Schaden. Zwei Schattenbiss auf einem Helden zählen einmal.
- **Seltene Waffen:** jeder vierte Treffer trifft dreifach (Bögen und Schleudern vierfach), Hämmer betäuben jeden fünften Treffer 2 Sekunden.
- **Sturmbogen, Foliant des Lehrlings:** wirken bei jedem Schuss und jeder Fähigkeit. Ihr Medaillon zeigt deshalb einen vollen Ring statt eines Zählwerks.
- **Buch der Sterne:** +30 / +50 Mana, weiter nur für Verbündete. Mit dem Träger selbst oder höheren Werten könnten zwei Träger einander endlos aufladen.
- **Tempo:** Schuhe 6 Sekunden +75 %, Windläufer-Stiefel 8 Sekunden doppeltes Tempo, Siebenmeilenstiefel 10 Sekunden doppeltes / 12 Sekunden dreifaches, Waldläufermantel 3 Sekunden doppeltes Tempo je Krit. Die Schlagbewegung der Figur läuft dabei höchstens 1,7-mal so schnell, damit nichts zappelt.
- **Drachenschuppenpanzer:** Schwelle 3 % statt 5 % Leben, Minderung 30 % / 60 %. Sein Zeichen erscheint höchstens einmal je Sekunde.
- Alle Texte sind neu nachgemessen (Infofeld, Tipp im Kampf, Heldenblatt, Karte im Dorf): keine Zeile bricht um, nichts ragt heraus.

**Feste Tabelle für Sternfelder** (um so viel sind die Gegner stärker, für alle gleich)

| Gebiet | Abschnitt 1 | Abschnitt 2 | Abschnitt 3 |
|---|---|---|---|
| Kristallgrotte (ab Stufe 12) | – | +4 % | +6 % |
| Aschewacht | – | +4 % | +10 % |
| Mondruinen | – | +6 % | +8 % |
| Frostpass | – | +6 % | +12 % |
| Bernsteinfeste | – | +6 % | +12 % |
| Wolkengipfel bis Zwielichtburg | – | – | – |

- **So gemessen:** Mustergruppe der Stufe mit typischem Rucksack des Abschnitts, davon 70 % der erreichbaren Sternfelder erfüllt. 19 Stufen von 12 bis 58, je zwei Ausrüstungen, je Wert 704 Kämpfe.
- Gemessene Mittel (Abschnitt 2 / 3): Kristallgrotte 1,04 / 1,06 · Aschewacht 1,04 / 1,10 · Mondruinen 1,07 / 1,07 · Frostpass 1,07 / 1,14 · Bernsteinfeste 1,07 / 1,16.
- Im ersten Abschnitt liegt noch so wenig im Rucksack, dass kein Sternfeld zustande kommt. Die Werte steigen mit den Gebieten, weil die Mustergruppe erst seltene, später epische Stücke trägt.
- **Kontrolle:** Die ordentliche Gruppe braucht gegenüber früher das 0,88- bis 1,06-Fache der Kraft, im Mittel das 1,00-Fache. 61 von 76 Messungen liegen innerhalb von 5 %. Das Spiel wird für sie weder leichter noch schwerer.
- **Wer keine Sternfelder erfüllt,** hat es in den Abschnitten 2 und 3 um den Tabellenwert schwerer als bisher. **Wer alle erreichbaren erfüllt,** ist dort im Mittel 3,5 % stärker als vorgesehen (einzelne Kämpfe bis 15 %).
- Die Gefahr-Anzeige vergleicht weiter die eigene Gruppe mit dem, was der Kampf verlangt. Erfüllte Sternfelder zählen dabei über die Kampfkraft der eigenen Helden.
- Eine laufende Expedition aus Version 0.9.97 wird beim ersten Öffnen einmal umgestellt: Der Ausgleich je Spieler geht raus, der feste Aufschlag kommt rein (geprüft für Stufe 20 und 34, danach genau so stark wie neu erzeugt).
- Tagesprüfung und Flüsterwald sind nicht betroffen. Das Mitwachsen im Flüsterwald bleibt bis Paket B; es misst jetzt ohne Sternfelder, damit sie beim Wiederholen alter Stufen ein echter Vorteil sind.

**Ehrliche Grenzen von Paket A**
- **Zwischen „ordentlich gepackt“ und „alle Sternfelder erfüllt“ liegen nur 2 bis 4 %.** Im typischen Rucksack sind im Schlussabschnitt 3 bis 8 Sternfelder erreichbar, die ordentliche Gruppe erfüllt davon schon 2 bis 6. Zwischen „gar keine“ und „ordentlich“ liegen je nach Gebiet im Mittel 4 bis 16 %. Das allein entscheidet noch keinen Lauf.
- Den großen Hebel bringen erst die Gebietsschätze (Paket B und folgende): stärkere Fundstücke, Kombistücke und die Wahl, welche Stücke man einpackt, damit mehr Sternfelder erreichbar werden.
- Frostpass und Bernsteinfeste streuen stark (im Schlussabschnitt 1,07 bis 1,25 je nach Kampf und Ausrüstung). Die Tabelle ist dort mit +12 % bewusst vorsichtig angesetzt, damit niemand ohne Sternfelder vor einer Wand steht. Eine Nachmessung in Stufe 58 zeigt dieselbe Streuung: Ein einzelnes episches Feld bringt dort für sich 1 bis 3 %, vier zusammen in der Gruppe 13 bis 24 %.
- Ab dem Wolkengipfel steht in der Tabelle nichts: Die Mustergruppe kauft dort zuerst ihre legendären Talismane, die kein Sternfeld haben. Wer dort gezielt Sternfelder erfüllt, hat einen Vorsprung. Das wird mit dem Paket des jeweiligen Gebiets neu gemessen.
- Gemessen ist mit einer angenommenen Mustergruppe je Stufe. Wie stark man an einer Stufe wirklich ankommt, legt erst Paket B fest (Mustergruppe aus Gold-Einkommen und Trainingskosten).

### Paket B im Feinen: Der Flüsterwald als Muster (Skizzen 16 bis 19, vom Nutzer am 22.12. freigegeben, B1 gebaut in Version 0.9.99)
Stand 21.12., vor dem Bau. Was gebaut wurde und wo es von diesem Feinkonzept abweicht, steht im Abschnitt „Paket B1: gebaut und gemessen“ gleich danach. Die Zahlen hier stammen aus einer Probe-Messung: Die neuen Fundstücke habe ich nur im Testlauf nachgebaut und gegen den echten Boss kämpfen lassen.

**Paket B in fünf Sätzen**
1. Der Flüsterwald bekommt seinen Schatz: 16 Fundstücke statt 7, die alten etwa dreimal so stark.
2. Zwei gleiche Fundstücke nebeneinander verschmelzen zu einem stärkeren (★★, später ★★★).
3. Einige Fundstücke lösen im Kampf aus und zeigen sich als Medaillon in der Rucksack-Leiste.
4. Die Gegner haben eine feste Stärke, für alle gleich. Das Mitwachsen fällt weg.
5. Der Bernsteinwächter (Stufe 10) wird die erste Prüfung: Ein schlampiger Rucksack schafft ihn fast nie, ein durchgezogener Weg meist.

#### Der Waldschatz
(Werte wie im Spiel seit Version 0.9.115, siehe „Waldfunde gestärkt, Stufen 5 bis 15 neu eingestellt“.)

Alle Fundstücke sind 1×1 und wirken wie bisher für die Träger der Stücke, die sie berühren. Jede Sorte wirkt je Held einmal; liegt sie mehrfach an, zählt die mit den meisten Sternen.

| Fundstück | ab Stufe | Wirkung für die Träger der berührten Stücke | ★★ | ★★★ | heute |
|---|---|---|---|---|---|
| Wetzstein | 5 | +50 % Angriff | +100 % | +150 % | +10 % |
| Eschenzweig | 5 | +70 % Krit (über 100 % werden kritische Treffer stärker) | +140 % | +210 % | +10 % |
| Glühwürmchenglas | 5 | +50 % Tempo | +100 % | +150 % | +10 % |
| Runenstein | 5 | +18 % Leben | +36 % | +54 % | +10 % |
| Rindenstück | 5 | +15 Rüstung | +30 | +45 | +8 |
| Mondsplitter | 5 | +30 Mana zu Kampfbeginn und nach jeder Fähigkeit | +45 | +60 | +12 nur am Anfang |
| Leuchtpilz | 5 | heilt 1,8 % Leben je Sekunde | 3,6 % | 5,4 % | 0,5 % |
| Wolfsfährte (neu) | 6 | +15 % Angriff je Held, den sie stärkt (bei vier Helden +60 %) | doppelt | dreifach | – |
| Dornenranke (neu) | 6 | wirft 40 % des erlittenen Schadens zurück | 80 % | 120 % | – |
| Keimling (neu) | 7 | wächst: nach jedem Sieg +3 % Angriff und Leben | +6 % je Sieg | +9 % je Sieg | – |
| Honigwabe (neu) | 8 | Heilung wirkt 60 % stärker | 120 % | 180 % | – |
| Moosherz (neu, löst aus) | 8 | unter 30 % Leben: einmal je Kampf ein Schild in Höhe von 25 % des Lebens | 50 % | 75 % | – |
| Jagdhorn (neu, löst aus) | 8 | zu Kampfbeginn und nach jedem besiegten Gegner: 5 Sekunden lang +100 % Tempo | +200 % | +300 % | – |
| Wächterauge (neu, löst aus) | 9 | wehrt den ersten Großangriff auf seine Träger ab, dann bekommen alle Helden einen Schild von 50 % ihres Lebens | zweimal | dreimal | – |
| Feenstaub (neu, Glanzstück) | 10 | die Fundstücke, die er berührt, zählen einen Stern höher | – | – | – |
| Bernsteintropfen (neu, Glanzstück) | 10 | wer fallen würde, steht einmal je Kampf mit 60 % Leben wieder auf | – | – | – |

- **Preise:** Fundstücke 2 Sternfunken wie heute, Glanzstücke 3.
- **Glanzstücke** gibt es je Expedition einmal. Sie haben keine Sterne und verschmelzen nicht.
- **Für den Spieler gibt es nur zwei Wörter:** „Fundstück“ und „Glanzstück“. Die Einteilung in Grundstücke, Kombistücke und Auslöser ist nur meine Planung.
- **Der Mondsplitter ändert sich:** Bisher gab er nur Startmana, und ein zweiter Stern hätte kaum etwas gebracht. Jetzt bleibt nach jeder Fähigkeit Mana stehen. Fähigkeiten kommen öfter, und jede wirft die Uhr eines Großangriffs zurück.
- **Der Keimling** zeigt sein Wachstum als Zahl auf dem Stück. Verschmelzen zwei Keimlinge, zählt ihr Wachstum zusammen. Früh kaufen lohnt, spät kaufen bringt wenig.
- **Vereinen bleibt, wie es ist:** Die sieben alten Fundstücke lassen sich weiter mit dem passenden grauen oder gewöhnlichen Stück vereinen. Die Fassung behält die Sterne des Fundstücks.
- Das Wächterauge ist schon gemalt. Die Gürteltasche kommt mit den Taschen im Lauf (Aschewacht).

#### Verschmelzen (neue Regel ab Stufe 9, Skizze 16)
**Überholt seit 0.9.125:** Man zieht die Stücke direkt aufeinander, siehe „Draufziehen statt nebeneinander“ (Entscheidung 44).

**Die Regel in einem Satz:** Liegen zwei gleiche Fundstücke nebeneinander, kannst du sie zu einem stärkeren verschmelzen.

1. Zwischen den beiden erscheint dieselbe goldene Marke wie beim Vereinen. Beide Felder bekommen den goldenen Rahmen.
2. Tippst du die Marke an, zeigt das Infofeld, was entsteht: „Wetzstein ★★ · +100 % Angriff“.
3. Der Knopf „Verschmelzen“ führt es aus. Das stärkere Fundstück bleibt auf dem Feld des zuerst gepackten, das andere Feld wird frei.

- **Zwei ★ ergeben ★★, zwei ★★ ergeben ★★★.** Mehr geht nicht. ★★ wirkt doppelt, ★★★ dreifach. Die Sterne stehen klein und golden am unteren Rand des Stücks.
- **Nicht von selbst,** wie beim Vereinen. Zwei einzelne Wetzsteine an zwei Stellen stärken bis zu acht Helden-Plätze einfach, ein ★★ stärkt bis zu vier doppelt. Das ist eine echte Wahl zwischen breit und hoch.
- **Warum zwei und nicht drei wie bei den Helden:** Fundstücke sind seltener im Angebot als Helden. Zwei Dinge, die sich berühren und eins werden, versteht man außerdem ohne Erklärung.
- **Der Laden hilft:** Ab Stufe 9 liegt ein Fundstück, das du schon im Rucksack hast, doppelt so oft aus. Sind alle Stücke der Gruppe gekauft, füllen Fundstücke wie heute auch die vorderen Plätze. In einem groben Modell (20.000 Läufe) sieht man je Expedition rund 35 Fundstück-Karten. Ein ★★ gelingt praktisch immer, meist auch ein zweites. Ein ★★★ braucht vier gleiche und bleibt selten (etwa jeder zwanzigste Lauf, wenn man nicht gezielt darauf spielt).
- **Geld wird wieder knapp.** Am Boss sind neben Helden und Ausrüstung rund 18 Sternfunken für Fundstücke übrig, im 4×4-Rucksack der Mustergruppe aber nur 3 bis 6 Felder frei. Verschmelzen ist der Weg, mehr Geld in denselben Platz zu stecken.
- Zurückgeben bringt die Hälfte dessen, was drinsteckt (was seit dem letzten Kampf bezahlt wurde, voll; seit 0.9.110).

#### Rezepte (ab Stufe 14, Paket B2, erledigt mit Version 0.9.104)
**Die Regel in einem Satz:** Manche Paare verschiedener Fundstücke verschmelzen zu einem neuen Fundstück, das beides kann.

| Paar | wird zu | kann |
|---|---|---|
| Wetzstein + Wolfsfährte | Reißzahn | +50 % Angriff und +15 % Angriff je Held |
| Rindenstück + Dornenranke | Dornenrinde | +15 Rüstung und 40 % Schaden zurück |
| Leuchtpilz + Honigwabe | Honigpilz | heilt 1,8 % je Sekunde, Heilung wirkt 60 % stärker |
| Mondsplitter + Glühwürmchenglas | Mondlaterne | +30 Mana und +50 % Tempo |

- Gleiche Marke, gleicher Knopf wie beim Verschmelzen. Beide Teile müssen gleich viele Sterne haben, das Ergebnis hat dieselben.
- Der Gewinn ist ein freies Feld. Bei 3 bis 6 freien Feldern ist das viel.
- Rezept-Fundstücke kann man nicht kaufen. Im Kodex stehen sie als „? + ? = ?“, bis man sie entdeckt hat. Welche Paare passen, findet der Spieler selbst heraus: Die Marke erscheint, sobald zwei passende sich berühren.
- **Warum erst ab Stufe 14 und nicht im Flüsterwald:** Die Stufen 2 bis 9 sind mit je einer neuen Regel belegt, Stufe 10 ist die Prüfung. Zwei Regeln in einer Stufe wären gegen den Stufenplan. Beim ersten Durchspielen kommt der Flüsterwald deshalb ohne Rezepte aus; der Nachweis unten gilt ohne sie. Wer die Stufe 14 erreicht hat, hat sie überall.
- **Warum als eigenes Paket B2:** B1 ist schon groß. Getrennt kann ich jedes sauber prüfen, und du kannst B1 früher testen.

#### Fundstücke, die im Kampf auslösen (Skizze 18)
- Moosherz, Jagdhorn, Wächterauge und Bernsteintropfen bekommen ein **Medaillon in der Rucksack-Leiste**, genau wie die Sternfelder. Die Leiste gibt es damit schon ab Stufe 8 statt ab Stufe 12.
- **Ein Fundstück, ein Medaillon,** auch wenn es mehrere Helden stärkt. Der Ring des Medaillons ist in die Farben dieser Helden geteilt. So sieht man, für wen es wirkt, und die Leiste bleibt kurz.
- **Jedes Ringstück gehört einem Helden.** Leuchtet es, ist die Wirkung für ihn bereit oder läuft gerade. Ist es dunkel, ist sie für ihn verbraucht. Sind alle dunkel, wird das ganze Medaillon blass.
- Die Scheibe ist grün wie die Fundstücke im Laden, bei Glanzstücken golden. So unterscheidet man sie später auf einen Blick von den Sternfeldern.
- Löst es aus, leuchtet das Medaillon, und über dem Helden steht das goldene Zeichen mit dem Bild des Fundstücks („+50 % Tempo“, „Schild“, „Verfehlt“, „Steht wieder auf“). Beim Jagdhorn laufen die Ringstücke fünf Sekunden lang ab, wie beim Schildwall. Lange Zeichen bleiben auch am Brettrand ganz im Bild.
- Verbrauchte Medaillons (Moosherz, Bernsteintropfen, Wächterauge) werden blass.
- **Die Bilanz** nach dem Kampf nennt für jedes Fundstück, was es gebracht hat: wie oft ausgelöst, wie viel Schaden zurückgeworfen, wie viel geheilt oder geschützt. Reine Werte-Stücke stehen mit ihrem Wert und ihren Helden da.
- Tippen auf ein Medaillon in der Pause erklärt es, wie heute.

#### Der Laden (Skizzen 16 und 17)
- Karten, Ziehen, Infofeld und grüne Punkte bleiben. Neu sind nur: Sterne am Stück, die Zahl am Keimling, der goldene Rahmen der Glanzstücke und die Marke „Neu“.
- **Neu:** Ein Fundstück, das der Spielstand noch nie gesehen hat, trägt im Angebot einmal die Marke „Neu“.
- **Infofeld:** Bei der Wolfsfährte steht der aktuelle Wert („+36 % Angriff für“ und drei Gesichter), beim Keimling Wert und Siege, beim Feenstaub die Fundstücke, die er hebt.
- **Feenstaub** berührt Fundstücke statt Ausrüstung. Seine Punkte auf den Fugen sind golden statt grün.
- **Kodex, Reiter „Funde“ wird zum Sammelalbum „Schatz des Flüsterwalds“ (Skizze 19):** alle 16 Fundstücke als Kacheln in vier Reihen, Glanzstücke golden. Was man noch nie gesehen hat, ist ein Schattenriss. Tippen zeigt im Feld darunter Wirkung, Sternstufen und womit es sich vereinen lässt. Oben steht, wie viele entdeckt sind. Mit B2 kommen die Rezepte dazu, spätere Gebiete bekommen je eine eigene Seite.

#### Einführung über die Stufen (erstes Durchspielen)

| Stufe | Neue Regel (höchstens eine) | Neu im Angebot |
|---|---|---|
| 5 | Fundstücke (wie heute) | die sieben alten, mit den neuen Werten |
| 6 | – (Dorf: Alchemiehütte) | Wolfsfährte, Dornenranke |
| 7 | Vereinen (wie heute) | Keimling |
| 8 | – (Dorf: Dorfkasse) | Honigwabe, Moosherz, Jagdhorn; die Rucksack-Leiste erscheint mit dem ersten Medaillon |
| 9 | **Verschmelzen**, dazu die Seitentasche (seit 0.9.103) | Wächterauge |
| 10 | – (die Prüfung) | Feenstaub, Bernsteintropfen |
| 14 | Rezepte (Paket B2) | – |

- Verschmelzen bekommt wie jede Regel eine Karte mit Bild und einem Satz. Zwischen Vereinen (7) und Verschmelzen (9) liegen die geforderten zwei Stufen.
- Neue Fundstücke sind Inhalt, keine Regel. Sie erklären sich über ihre Karte.
- Bestehende Spielstände haben sofort alles, was zu ihrer erreichten Stufe gehört. Die Karte „Verschmelzen“ sehen sie beim ersten passenden Paar.

#### Feste Gegner: die Mustergruppe
> **Überholt seit 0.9.106:** Die Mustergruppe trägt keine graue Grundausrüstung mehr, sondern die Beute eines typischen Spielers. Tabelle und Rechnung in diesem Abschnitt gelten nicht mehr, siehe „Mustergruppe mit echter Beute“.

**So stark kommt man beim ersten Durchspielen an.** Gerechnet aus dem, was man verdient und was Ausbau und Training kosten:
- Eine saubere Expedition im Flüsterwald bringt 675 Gold (Stufe 10 mit Boss 745). Dazu kommen Startgold (450), Tagesaufgaben, verkaufte Beute und ab Stufe 8 die Dorfkasse. Mit gelegentlich einem zweiten Anlauf sind das rund 950 Gold je Stufe.
- Bis zum Boss hat man so etwa 9.500 Gold. Gildenhalle, Schmiede, Alchemiehütte und Sattlerei kosten bis dahin 2.200, der Rest reicht für fünf Helden auf Stufe 4 bis 5.

| Stufe | Helden auf dem Feld | Heldenstufen | Gildenhalle | Schmiede | Alchemie | Rucksack |
|---|---|---|---|---|---|---|
| 1 | 4 | 1 | 1 | 1 | 1 | 3×3 |
| 2 | 4 | 2 | 2 | 1 | 1 | 3×3 |
| 3 | 4 | 3 | 2 | 2 | 1 | 3×3 |
| 4 | 4 | 4, 4, 3, 3 | 2 | 2 | 1 | 4×3 |
| 5 | 5 | 4, 4, 4, 4, 2 | 3 | 2 | 1 | 4×3 |
| 6 | 5 | 4 | 3 | 2 | 2 | 4×3 |
| 7 | 5 | 4 | 3 | 3 | 2 | 4×4 |
| 8 | 5 | 5, 4, 4, 4, 4 | 3 | 3 | 3 | 4×4 |
| 9 | 5 | 5, 5, 4, 4, 4 | 3 | 3 | 3 | 4×4 |
| 10 | 5 | 5, 5, 5, 4, 4 | 3 | 3 | 3 | 4×4 |

- Die Mustergruppe trägt ihre graue Grundausrüstung. Im Kampf sind es Bram, Kael, Lyra, Pippa und ab Stufe 5 Elowen; je Abschnitt ist ein Held mehr ★★.
- **Gemessen:** Die heutigen Gegner passen schon zu dieser Gruppe. Die Schlusskämpfe der Stufen 1 bis 9 stehen für sie auf der Kippe (nötige Stärke 0,89 bis 1,15; 1 heißt genau passend). Die frühere Annahme „Heldenstufe = Spielstufe + 2“ war für den Flüsterwald zu hoch, an der Kurve muss ich trotzdem kaum drehen.
- Normale Kämpfe wären für die Mustergruppe ohne Mitwachsen zu leicht (meist um 0,6, in den Stufen 9 und 10 bis 0,98). Das war die Klage „extra schlecht aufgestellt und trotzdem gewonnen“.

**So wird geeicht**
- Jeder Kampf wird wie heute einmal im Hintergrund gemessen, aber an der Mustergruppe seiner Stufe mit ordentlich gepacktem Rucksack statt am eigenen Trupp. Das Ergebnis ist für alle Spieler gleich.
- Ziel je Kampf, wie seit 0.9.96: Mit einem Drittel der 64 sinnvollen Aufstellungen gewinnt die Mustergruppe einen normalen Kampf, mit einem Achtel einen Elitekampf. Geeicht wird in beide Richtungen, also auch leichter, wenn ein Kampf zufällig zu schwer gewürfelt ist.
- Wer stärker ist als die Mustergruppe oder besser packt, hat es leichter. Wer schwächer ist, sieht es an der Gefahr-Anzeige und kann trainieren oder besser packen.
- **Das Mitwachsen entfällt ganz** (Entscheidung des Nutzers). Laufende Expeditionen behalten ihre Kämpfe.
- **Gebiete ab der Kristallgrotte:** Bis sie ihren eigenen Schatz haben, liegt dort der Waldschatz mit den neuen Werten aus, und Verschmelzen gilt auch dort. Die feste Tabelle für Fundstücke messe ich für diese Gebiete neu, wie bei Paket A. Sonst ändert sich dort nichts.

#### Der Boss als Prüfung (Probe-Messung)
Mustergruppe der Stufe 10 gegen den Bernsteinwächter in seiner heutigen Stärke. Gemessen mit dem Verfahren des Spiels: 64 sinnvolle Aufstellungen, der Boss zielt wie im echten Kampf. Im Rucksack liegen die fünf Grundstücke der Helden (13 von 16 Feldern) und drei Fundstücke.

| Rucksack | Fundstücke | Sternfunken | stärker als leer | gewinnt mit … der 64 Aufstellungen |
|---|---|---|---|---|
| leer | – | 0 | 0 | 0 % |
| nur Ausrüstung | – | 5 | +6 % | 0 % |
| schlampig | drei, die nicht zum Helden passen, achtlos gelegt | 6 | +18 % | 13 % |
| ordentlich | Wetzstein, Runenstein, Glühwürmchenglas, je ★ | 6 | +29 % | 33 % |
| gemischt, ohne Plan | Wetzstein ★★, Dornenranke ★★, Mondsplitter | 10 | +33 % | 39 % |
| **Rudel** | Wolfsfährte ★★ (stärkt vier), Jagdhorn, dazu Wetzstein ★★ oder Glühwürmchenglas ★★ | 10 | +45 bis +54 % | 55 bis 64 % |
| Rudel, schlecht gelegt | dieselben Stücke, jedes stärkt nur einen oder zwei | 10 | +18 % | 16 % |
| **Bollwerk** | Dornenranke ★★, Runenstein ★★, Moosherz – oder Rindenstück ★★, Leuchtpilz ★★, Honigwabe | 10 | +44 bis +48 % | 59 bis 86 % |
| **Wachstum** | Keimling ★★ (früh gekauft), dazu Runenstein ★★ oder Wetzstein ★★, vom Feenstaub auf ★★★ gehoben | 11 | +50 bis +58 % | 53 bis 63 % |
| **Zauber** | Mondsplitter ★★, Glühwürmchenglas ★★, Wetzstein | 10 | +48 % | 70 % |
| meisterhaft | ein Weg mit ★★★ oder Glanzstück | 11 bis 16 | +56 bis +72 % | 70 bis 100 % |

**Was die Messung zeigt**
- **Die Prüfung steht mit der heutigen Boss-Stärke.** Schlampig 13 %, ordentlich ein Drittel, ein durchgezogener Weg mehr als die Hälfte, meisterhaft bis alle. Der Boss muss dafür nicht stärker werden.
- **Vier Wege statt drei, alle etwa gleich stark** (+44 bis +58 %). Der vierte, „Zauber“, entsteht allein aus den alten Fundstücken, sobald man sie verschmilzt.
- **Ein Weg schlägt das Sammelsurium:** Dieselben 10 Sternfunken ohne Plan bringen +33 %, mit Plan +44 bis +58 %.
- **Das Legen entscheidet:** Dieselben Rudel-Stücke bringen gut gelegt +45 %, schlecht gelegt +18 %.
- **Stärke ist deutlich merkbar:** Vom leeren zum guten Rucksack sind es rund 50 % statt heute 18 %.
- Ehrlich: Die Zielwerte der Tabelle weiter oben (ordentlich +45 %, gut +70 %) erreicht der Flüsterwald nicht. Neben der Grundausrüstung der Mustergruppe bleiben nur 3 bis 6 Felder frei. Für das erste Gebiet halte ich das für richtig. Die größeren Rucksäcke der späteren Gebiete tragen mehr.

**Die Wege in einem Satz**
- **Rudel (breit):** Fundstücke dorthin, wo sie möglichst viele Helden berühren. Die Wolfsfährte belohnt genau das.
- **Bollwerk (gebündelt):** alles um die Stücke der Beschützer. Bram hält, wirft Schaden zurück und steht wieder auf.
- **Wachstum (hoch):** wenige Sorten, früh gekauft, hoch verschmolzen, der Feenstaub mittendrin.
- **Zauber:** Mana und Tempo. Fähigkeiten kommen so oft, dass der Großangriff des Bosses kaum noch durchkommt.

**Auch das gehört zum Packen**
- Großes Stück oder Platz: Brams Schild und Elowens Bogen belegen je vier Felder. Sie haben aber auch den längsten Rand, an dem Fundstücke anliegen können.
- Wer Helden mit kleinen Grundstücken mitnimmt (Tilda, Lumi), hat mehr Platz für Fundstücke.
- Ein Stück wegzulassen kann sich lohnen. Der Held bekommt dann aber gar nichts mehr aus dem Rucksack.

#### Zum Testen: ein Probe-Spielstand (Vorschlag)
Dein Spielstand ist dem Flüsterwald längst entwachsen. Mit festen Gegnern ist der Boss der Stufe 10 für dich leicht, die Prüfung würdest du nie sehen. Mein Vorschlag: eine Test-Adresse, die deinen Spielstand sichert und einen Probe-Spielstand lädt (Mustergruppe, Stufe 9 geschafft). Eine zweite Adresse holt deinen Spielstand zurück. Das Werkzeug nützt bei jedem weiteren Gebiet wieder.

#### Bedenken und ehrliche Grenzen
- **Es ist eine Probe-Messung.** Die Wirkungen sind im Test nachgebaut. Beim Bau messe ich alles mit dem echten Code neu, auch die normalen Kämpfe der Stufen 5 bis 9. Die Werte in der Tabelle können sich dabei noch um ein paar Punkte verschieben.
- **Schutz wiegt gegen den Boss mehr als Angriff.** In der ersten Runde war das Bollwerk fast doppelt so stark wie das Rudel. Deshalb stehen in der Tabelle jetzt +30 % Angriff neben +18 % Leben. Zwischen den Wegen bleibt eine Spanne (53 bis 86 %), die ich beim Bau weiter angleiche.
- **Noch nicht gemessen:** das Wächterauge. Der Mondsplitter mit ★★★ (75 Mana nach jeder Fähigkeit) könnte zu stark sein; wenn ja, bekommt er eine Obergrenze.
- **Die Mustergruppe ist eine Rechnung, kein Messwert.** Ob man wirklich mit Stufe 4 bis 5 am Boss ankommt, zeigt erst dein Test mit einem frischen Spielstand. Die Tabelle ist dann die eine Stellschraube.
- **Pech im Angebot:** Jeder Weg hat vier bis fünf Stücke, die ihn tragen, und braucht davon drei. Neu-Würfeln kostet weiter 1 Sternfunken.
- **16 statt 20 Fundstücke:** Für das Gebiet, in dem man alles lernt, halte ich 16 für die bessere Zahl. Ab der Kristallgrotte kommen 20 und die Glanzstück-Wahl.
- **Wer Fundstücke liegen lässt, hat es schwerer als heute.** Das ist gewollt, muss aber in den Stufen 5 und 6 sanft anfangen. Deshalb eiche ich jede Stufe einzeln mit dem, was dort schon im Angebot liegt.

#### Was ich dafür brauche
Ein Sammelbild mit 12 Bildern (4×3 auf Weiß): Wolfsfährte, Dornenranke, Keimling, Honigwabe, Moosherz, Jagdhorn, Feenstaub, Bernsteintropfen und die vier Rezept-Fundstücke Reißzahn, Dornenrinde, Honigpilz, Mondlaterne. Den Prompt schicke ich, sobald die Liste steht.

#### Aufteilung
| Paket | Inhalt | Version |
|---|---|---|
| B1 | Waldschatz (16 Fundstücke, neue Werte), Verschmelzen, Medaillons und Bilanz für Fundstücke, Kodex-Seite, feste Gegner mit Mustergruppe, Mitwachsen raus, Boss als Prüfung, Tabellen der späteren Gebiete neu gemessen, Probe-Spielstand | 0.9.99 |
| B2 | Rezepte (vier Paare), Kodex-Einträge dazu, Freischaltung ab Stufe 14 | **erledigt mit 0.9.104** |

#### Skizzen
| Nr. | Zeigt |
|---|---|
| 16 | Laden, Rucksack-Seite: zwei gleiche Wetzsteine mit goldener Marke, Infofeld „Wetzstein ★★“, Knopf „Verschmelzen“ |
| 17 | Laden nach dem Verschmelzen: Sterne am Stück, Keimling mit Zahl, im Angebot die Marke „Neu“ und ein Glanzstück |
| 18 | Kampf: Rucksack-Leiste mit drei Fundstück-Medaillons, geteilter Ring, goldenes Zeichen über den Helden; dazu die Leiste etwas später (Ring läuft ab, ein Ringstück verbraucht) |
| 19 | Kodex, Reiter „Funde“: Sammelalbum „Schatz des Flüsterwalds“ mit Infofeld |

In den Skizzen stehen für die neuen Fundstücke vorhandene Bilder als Platzhalter. Die echten kommen mit dem Sammelbild.

### Paket B1: gebaut und gemessen (Version 0.9.99)
Freigabe des Nutzers am 22.12.: „Ja“. Während des Baus kam dazu: „Für dich zur Info. Das Spiel soll ruhig schwer sein“.

**Was gebaut ist**
- **Waldschatz:** 16 Fundstücke statt 7, die alten etwa dreimal so stark. Zwei gleiche nebeneinander verschmelzen ab Stufe 9 zu ★★, später zu ★★★. Feenstaub und Bernsteintropfen sind Glanzstücke (ab Stufe 10), der Keimling wächst mit jedem Sieg.
- **Im Kampf sichtbar:** Fundstücke, die auslösen, stehen als Medaillon mit geteiltem Ring in der Rucksack-Leiste. Die Bilanz nach dem Kampf zeigt, was jedes gebracht hat.
- **Kodex:** Sammelalbum „Schatz des Flüsterwalds“.
- **Feste Gegner im Flüsterwald** (Stufen 3 bis 10, alle Kämpfe mit Plan oder Großangriff): geeicht an der Mustergruppe der Stufe, für alle Spieler gleich. Das Mitwachsen ist ganz entfernt.
- **Probe-Spielstand** zum Testen.
- **Gebiete ab der Kristallgrotte:** feste Tabelle für Fundstücke neu gemessen.

**So wird jetzt geeicht (weicht vom Feinkonzept ab)**
Das Feinkonzept sah für jeden Kampf dasselbe Ziel vor: Die Mustergruppe gewinnt einen normalen Kampf mit einem Drittel der 64 sinnvollen Aufstellungen, einen Elitekampf mit einem Achtel. Ganze Expeditionen, mit diesen Zielen durchgespielt, endeten aber fast immer schon im ersten Abschnitt. Dort ist der Rucksack noch leer, Packen kann also nichts retten. Jetzt steigt der Anspruch über die Expedition:

| Kampf | Abschnitt 1 | Abschnitt 2 | Abschnitt 3 |
|---|---|---|---|
| normaler Kampf | die Hälfte | 40 % | ein Drittel |
| Elitekampf | ein Viertel | ein Fünftel | ein Sechstel (Schlusskampf einer normalen Stufe) |
| Harte Stelle (Stufe 5) | – | – | ein Sechstel |
| Boss (Stufe 10) | – | – | ein Achtel |

- In den Stufen 3 und 4 gibt es noch keine Fundstücke. Dort gelten in allen Abschnitten die Werte des ersten.
- **Der Boss ist nicht mehr „in heutiger Stärke“**, sondern wie jeder Kampf geeicht. Je nach Aufstellung des Bosses ist er damit bis zu 11 % schwächer oder bis zu 14 % stärker als im Feinkonzept angenommen, meist rund 9 % stärker. Vorher hing es vom Zufall ab, ob man eine leichte oder eine schwere Boss-Aufstellung bekam.
- **Die Mustergruppe lernt Fundstücke nach und nach:** Stufe 5 keins (dort werden sie eingeführt), Stufe 6 eins, Stufe 7 zwei, ab Stufe 8 drei (Wetzstein, Runenstein, Glühwürmchenglas, passend gelegt, je ★).
- **Vier Helden am Start:** Die Sternfunken vom Start reichen üblicherweise für vier Helden (gemessen: im Mittel 4,0 / 4,3 / 4,7 Helden vor den ersten drei Kämpfen). Die Mustergruppe stellt ihren fünften Helden deshalb erst ab dem dritten Kampf.
- Geeicht wird in beide Richtungen, höchstens auf die Hälfte und das Zweieinhalbfache. Gemessen: normale Kämpfe werden im Mittel 1,3- bis 1,7-mal so stark wie gewürfelt, Elitekämpfe 1,1- bis 1,4-mal.
- Laufende Expeditionen aus älteren Versionen behalten ihre schon gemessenen Kämpfe, die übrigen werden nach dem neuen Verfahren geeicht.

**Wie schwer es ist (ganze Expeditionen durchgespielt)**
> **Überholt seit 0.9.106:** Diese Zahlen galten nur für Spieler in grauer Grundausrüstung. Mit echter Beute war der Flüsterwald viel leichter. Die gültige Tabelle steht unter „Mustergruppe mit echter Beute“.

Je Stufe 36 bis 40 Expeditionen mit echtem Weg, Rasten und drei Herzen. Die Spalten sind Probe-Spieler mit dem Dorf der Mustergruppe. „Sorgfältig aufgestellt“ heißt: bis zu sechs sinnvolle Aufstellungen durchdacht; „flüchtig“: drei.

| Stufe | nur Ausrüstung, sorgfältig | schlampig gepackt, sorgfältig | ordentlich gepackt, flüchtig | ordentlich gepackt, sorgfältig | ein Weg gebaut, flüchtig | ein Weg gebaut, sorgfältig |
|---|---|---|---|---|---|---|
| 4 | rund 55 % (es gibt noch keine Fundstücke) | – | rund 20 % | rund 55 % | – | – |
| 5 | 38 % | 50 % | 23 % | 57 % | 48 % | 80 % |
| 6 | 6 % | 11 % | 3 % | 39 % | 33 % | 69 % |
| 7 | 0 % | 3 % | 23 % | 65 % | 45 % | 80 % |
| 8 | – | 0 % | 14 % | 44 % | 31 % | 75 % |
| 9 | – | 0 % | 17 % | 44 % | 42 % | 83 % |
| 10 (Boss) | 0 % | 0 % | 10 % | 43 % | 57 % | 83 % |

- „Ordentlich“ sind drei passende Fundstücke je ★. „Ein Weg“ ist ein durchgezogener Rucksack: im zweiten und dritten Abschnitt 4 und 8 % stärker als ordentlich, ab Stufe 9 mit Verschmelzen 8 und 15 %. Meisterhaft gepackt (★★★ oder Glanzstück) schafft Stufe 10 zu 88 bis 95 %.
- **Der Rucksack entscheidet:** Wer nur Ausrüstung packt oder Fundstücke achtlos legt, scheitert ab Stufe 6 fast immer. Ordentlich gepackt reicht nur mit guter Aufstellung. Ein gebauter Weg trägt meist durch.
- **Die Aufstellung entscheidet mit:** Wer einfach irgendeine sinnvolle Aufstellung nimmt, schafft so gut wie keine Expedition, auch mit gutem Rucksack nicht.
- **Das Dorf zählt deutlich:** Eine Heldenstufe mehr als die Mustergruppe (rund +6 % Stärke) hebt „ordentlich, sorgfältig“ auf 89 % (Stufe 10) bis 97 % (Stufe 7). Eine Heldenstufe weniger lässt dieselbe Gruppe fast immer scheitern; dann hilft nur ein gebauter Weg (25 %) oder Training.
- In den Stufen 6 und 8 bis 10 packt der ordentliche Probe-Spieler genau wie die Mustergruppe, in den Stufen 5 und 7 liegt er ein Fundstück vor ihr. Daher die Sprünge in der Spalte.

**Einschätzung auf der Gebietskarte (weicht vom Feinkonzept ab)**
- Im Flüsterwald (Stufen 3 bis 10) vergleicht die Karte den eigenen Trupp mit der Mustergruppe der Stufe, beide ohne Fundstücke: ab 4,5 % stärker „Gut machbar“, bis 3,5 % schwächer „Fordernd“, darunter „Sehr schwer“. Die Schwellen stammen aus den Durchläufen oben. Mit dem Trupp der Mustergruppe steht dort also „Fordernd“.
- Die Gefahr-Anzeige vor jedem Kampf rechnet mit demselben Vergleich und bis zu 20 Probekämpfen. Für die Mustergruppe heißt ein normaler Kampf im ersten Abschnitt „Machbar“, ein Elitekampf meist „Gefährlich“.
- Alle anderen Stufen behalten ihre bisherige Einschätzung.

**Der Boss als Prüfung, neu gemessen**
Mustergruppe der Stufe 10 gegen den Bernsteinwächter in seiner geeichten Stärke (eine Aufstellung des Bosses, 64 sinnvolle eigene Aufstellungen).

| Rucksack | stärker als leer | gewinnt mit … der 64 Aufstellungen |
|---|---|---|
| leer | 0 | 0 % |
| nur Ausrüstung | +6 % | 0 % |
| schlampig | +21 % | 2 % |
| ordentlich | +27 % | 13 % |
| ordentlich, Fundstücke an mehr Helden gelegt | +31 % | 20 % |
| gemischt, ohne Plan | +35 % | 17 % |
| Rudel | +44 bis +52 % | 38 bis 58 % |
| Rudel, schlecht gelegt | +20 % | 2 % |
| Bollwerk | +45 bis +53 % | 44 bis 66 % |
| Wachstum | +50 bis +55 % | 52 bis 63 % |
| Zauber | +43 % | 45 % |
| mit Wächterauge | +40 % | 39 % |
| meisterhaft | +56 bis +75 % | 66 bis 98 % |

- In der durchgespielten Expedition gewinnt den Boss beim ersten Versuch: ordentlich gepackt 22 bis 44 %, ein Weg rund 80 %, meisterhaft rund 95 %.
- Die vier Wege liegen jetzt enger beieinander als in der Probe-Messung (38 bis 66 % statt 53 bis 86 %).
- **Mondsplitter gedeckelt:** 25 / 45 / 60 Mana statt 25 / 50 / 75. Mit ★★★ war der Zauber-Weg der Ausreißer (+100 bis +115 % gegenüber leer, die anderen Meister-Wege +56 bis +75 %); jetzt liegt er bei +70 %.
- **Wächterauge** ist gemessen (+40 %) und wehrt auch das Kriegsgeheul ab.

**Gebiete ab der Kristallgrotte**
- Dort liegt bis zu ihrem eigenen Schatz der Waldschatz mit den neuen Werten aus, Verschmelzen gilt auch dort.
- Gemessen mit echten Kämpfen in den Stufen 13 bis 75, zwei Spieler: Wer erst alle Ausrüstung packt und Fundstücke nur vom Rest kauft, gewinnt durch sie +0 / +1 / +2 % je Abschnitt. Wer immer kauft, was je Sternfunke am meisten bringt, gewinnt +2 / +12 / +21 %.
- Die feste Tabelle nimmt wie bisher die Mitte: Die Gegner sind dort je Abschnitt **1 / 6 / 10 % stärker** (bisher 0 bis 3 %). Für alle gleich. Wer Fundstücke klug legt, ist den Gegnern rund 10 % voraus; wer sie liegen lässt, hat es im dritten Abschnitt spürbar schwerer als in 0.9.98.
- Laufende Expeditionen behalten ihre Kämpfe.

**Probe-Spielstand**
- Lädt die Mustergruppe vor einer Stufe (3 bis 14): Helden, Heldenstufen, Gebäude und Freischaltungen wie beim ersten Durchspielen, 300 Gold. Seit 0.9.106 mit ihrer ganzen Ausrüstung und dem, was unbenutzt im Beutel liegt. Auf 14 sind die Rezepte unentdeckt.
- Zwei Wege hinein: in den Einstellungen „Spielstand laden …“ und dort `probe 10` eintippen (Zahl = Stufe), oder die Adresse des Spiels mit `?probe=10` am Ende.
- Der eigene Spielstand wird vorher beiseitegelegt und nie überschrieben. Zurück: in den Einstellungen „Zurück zu meinem Spielstand“, oder `probe aus` eintippen, oder die Adresse mit `?probe=aus`.

**Kleinere Abweichungen von den Skizzen**
- Laden: Der Knopf „Verschmelzen“ ist 90 px breit; die Gesichter der gestärkten Helden stehen im Infofeld auf einer eigenen Zeile; das Infofeld hat ab Stufe 5 immer vier Zeilen; jedes Fundstück trägt höchstens eine Verschmelzen-Marke.
- Kampf: Die Fundstück-Medaillons stehen links von den Sternfeldern; es gibt zwei getrennte Tipps zur Leiste. Der Ertrag des Jagdhorns erscheint als zusätzlicher Schaden.
- Bilanz: Der Reiter war ab Stufe 5 da (seit 0.9.102 ab Stufe 2); die Zeilen der Fundstücke zeigen keine Sterne.
- Kodex: Die Kacheln des Albums sind 76×58 px, das Feld darunter hat vier Zeilen.
- Gebietskarte: Lange Stufennamen (Glühwurmlichtung, Bernsteinwächter, Eiszapfenschlucht, Versunkener Palast) wurden abgeschnitten; sie stehen jetzt etwas kleiner ganz in ihrer Zeile.

**Ehrliche Grenzen**
- **Die Mustergruppe bleibt eine Rechnung.** Ob man beim ersten Durchspielen wirklich so stark ankommt, zeigt erst ein Test mit frischem Spielstand. Die Tabelle der Mustergruppe ist die eine Stellschraube; die Karte zeigt ehrlich an, wenn man darunter liegt.
- **Kämpfe kippen schnell:** Rund 6 % Stärke entscheiden, ob dieselbe Expedition meist gelingt oder meist scheitert. Das macht Packen und Training deutlich spürbar, verzeiht aber wenig.
- **Die Probe-Spieler sind Rechenmodelle.** Ein Mensch, der die Pläne der Gegner liest, stellt eher besser auf als „sechs durchdachte Aufstellungen“; wer nicht hinschaut, eher schlechter.
- **Ab der Kristallgrotte sind die Kämpfe nicht an einer Mustergruppe geeicht.** Dort gilt weiter die Kurve mit festen Tabellen, bis jedes Gebiet sein eigenes Paket bekommt.

### Reiter „Rucksack“: was jedes Stück beiträgt (Version 0.9.102)

**Die Darstellung ist seit 0.9.119 eine andere:** Der Reiter zeigt den Rucksack so, wie du ihn gepackt hast. Jedes Stück trägt einen Balken (rot Schaden, blau Schutz, grün Heilung), Stücke ohne eigenen Ertrag sind grau, das beste jeder Art steht mit seiner Zahl darunter. Wie der Ertrag berechnet wird, gilt weiter wie hier beschrieben.
Anlass: „Und wann soll der Schadensbildschirm nach dem Kampf von den Waffen kommen?“ Freigegeben vom Nutzer mit „ja bitte“.

- **Ab Stufe 2** (sobald es den Rucksack gibt) zeigt der vierte Reiter nach jedem Kampf **jedes gepackte Stück mit seinem Anteil**: Waffen zusätzlichen Schaden, Rüstung und Schilde, was sie abgefangen haben, andere die Heilung.
- **Der Anteil ist das, was ohne die Werte des Stücks gefehlt hätte.** Der Kampf schreibt je Held mit, was er ausgeteilt, eingesteckt und geheilt hat (`AG.Sim.trackGear`, nur im echten Kampf, nie in den unsichtbaren Messungen). Nach dem Kampf wird für jedes Stück gerechnet, wie viel davon an seinen Werten hing (`AG.Sim.gearYield`). Was Sternfeld oder Fundstück selbst ausgelöst haben, kommt dazu. Schilde zählen nur, soweit sie wirklich etwas aufgehalten haben.
- **Verbindungen zählen beim Fundstück.** Der Schaden durch den Wetzstein steht beim Wetzstein, nicht bei der Klinge, die er berührt.
- Reihenfolge: Schaden (rot), abgefangen (blau), Heilung (grün), sonst ausgelöst, zuletzt blass, was nichts gebracht hat, für niemanden wirkt oder zu einem Helden auf der Bank gehört. Die Balken vergleichen Stücke derselben Farbe. Antippen zeigt Werte, Wirkung und alle Posten, auch was das Stück gekostet hat (schwere Rüstung macht langsamer).
- **Geprüft:** je 60 Kämpfe mit und ohne das Stück, nur bei Stücken ohne Nachbarwirkung vergleichbar (Wetzstein ★★★ gerechnet 3450, echt 3426; Schattensohlen 396 zu 385; Glutklinge 1469 zu 1455; Turmschild 541 zu 430). Kleine Beträge streuen stark, weil jeder Kampf anders verläuft.
- Bis 16 Stücke Zeilen von 30 px, darüber 25 px. Reicht der Bildschirm nicht (sehr volle Rucksäcke auf ganz kleinen Geräten), drei Spalten nur mit Bild und Zahl. Beim Umschalten springt nichts.

### Seitentasche: Stücke aufheben (Version 0.9.103)
Anlass: „kann man auch irgendwie ein inventar für den rucksack mit einbauen? … wenn ich ja mal mehrere sachen sammeln will um sie zu fusionieren brauch ich ja irgendwo platz“. Freigegeben vom Nutzer mit „okay“ (zwei Plätze ab Stufe 9, jeder für ein Stück beliebiger Größe).

- **Zwei Plätze rechts am Rucksack**, offen ab Stufe 9 zusammen mit dem Verschmelzen. Jeder fasst ein Stück jeder Größe; große werden kleiner gezeichnet.
- **Was darin liegt, wirkt nicht im Kampf.** Die Stücke sehen dort matt aus, das Infofeld sagt es dazu.
- **Ziehen geht in alle Richtungen:** Angebot, Rucksack und Tasche. Liegt am Ziel ein anderes Stück, tauschen beide (seit 0.9.110 mit Verdrängen, siehe „Bedienung, Paket 1“). Zurückgeben geht auch aus der Tasche.
- **Gleiches auf Gleiches ziehen verschmilzt**, auch bei vollem Rucksack und auch direkt aus dem Angebot. Fundstück auf passende Ausrüstung öffnet die Vorschau zum Vereinen. Die goldene Marke am Riemen gibt es seit 0.9.125 nicht mehr: Zwillinge leuchten beim Ziehen auf.
- **Nur Fundstücke verschmelzen.** Schilde, Waffen und Rüstung nicht: Ihr Wert kommt aus dem Dorf.
- Beide Plätze sind Regeln in `js/pack.js` (`run.pack.side`, `AG.PACK.SIDE`). Alte laufende Expeditionen ohne Tasche starten mit leeren Plätzen.
- Einführung als Karte beim ersten Blick auf die Rucksack-Seite, auch für Spielstände, die schon weiter sind.

**Gemessen: Wie viel leichter wird Stufe 10?** Ein Probe-Spieler kauft im echten Laden ein (echte Angebote, Preise, Neu-Würfeln; 3000 Läufe je Fall), danach treten je 24 seiner Rucksäcke gegen den echten Boss an.

| Boss der Stufe 10 | Aufstellungen, die gewinnen |
|---|---|
| nur Ausrüstung, keine Fundstücke | 0 % |
| drei einfache Fundstücke | 32 % |
| gut eingekauft, ohne Tasche | 63 % |
| ohne Tasche, aber mit Umweg (Ausrüstung kurz zurückgeben, um Platz zu schaffen) | 73 % |
| gut eingekauft, mit Tasche | 73 % |

- Ganze Expeditionen (je 80): gut eingekauft schaffen es mit drei ausprobierten Aufstellungen je Kampf 65 % ohne und 68 % mit Tasche, mit sechs 89 % und 93 %. Der Unterschied liegt im Rahmen der Streuung. Wer nur ordentlich packt, schafft weiter 14 % und 48 %.
- Die Tasche ersetzt also vor allem einen umständlichen Umweg, den es schon gab. **Die Gegner bleiben unverändert.**
- Der zweite Platz bringt an Stärke kaum mehr als der erste (nur bei viel Geld messbar). Er bleibt, damit man umräumen kann. In größeren Rucksäcken (Stufe 14 und 20) macht die Tasche nach derselben Einkaufs-Rechnung für die Stärke keinen Unterschied; Kämpfe habe ich dort nicht nachgemessen.

### Paket B2: Rezepte, gebaut und gemessen (Version 0.9.104)
Freigegeben vom Nutzer mit „ja“ auf „Soll ich die vier Rezepte als nächstes Paket bauen?“. Regel, Paare und Werte wie im Feinkonzept oben („Rezepte (ab Stufe 14 …)“), die Bilder stammen aus dem Sammelbild zu Paket B.

**So spielt es sich**
- Ab der erreichten Stufe 14, dann überall. Eine Karte führt es ein, sobald die Stufe 14 erreicht ist (wie bei den anderen Rucksack-Schritten), spätestens im Laden, wenn zum ersten Mal zwei passende Teile nebeneinanderliegen. Sie verrät nicht, welche Paare es gibt.
**Überholt seit 0.9.125:** Man zieht die Stücke direkt aufeinander, siehe „Draufziehen statt nebeneinander“ (Entscheidung 44).
- **Unbekannt:** An der goldenen Marke steht nur „Das ergibt etwas Neues“. Die Vorschau zeigt die Umrisse des neuen Stücks und seine Wirkung, der Name bleibt offen („Neues Rezept“). Beim Ziehen leuchtet kein Ziel auf, denn das wäre ein Tipp.
- **Entdeckt:** Nach dem ersten Mal zeigt eine Karte „Rezept entdeckt“ die beiden Teile und das Ergebnis. Ab dann nennt der Laden den Namen, und passende Teile leuchten beim Ziehen auf.
- **Ziehen:** Aus dem Angebot auf das passende Teil kauft und verschmilzt sofort. Aus der Seitentasche öffnet es die Vorschau mit Knopf. Im Rucksack tauschen die beiden die Plätze, dort verschmilzt man über die Marke. So geht nichts aus Versehen verloren. (Seit 0.9.125 öffnet jedes Draufziehen die Vorschau mit Knopf, auch aus dem Angebot und im Rucksack.)
- **Zwei Möglichkeiten zugleich** (zwei gleiche und ein Rezept): Beide Marken erscheinen, der Spieler wählt.
- Zwei gleiche Rezept-Stücke verschmelzen wie jedes Fundstück zu ★★ und ★★★. Mit Ausrüstung vereinen lassen sie sich nicht. Zurückgeben bringt so viel wie bei den Teilen.
- **Kodex, Reiter „Funde“:** zweite Seite „Rezepte“ mit vier Zeilen, „? + ? = ?“ bis zur Entdeckung.
- **Der Laden hilft:** Das Gegenstück zu einem Teil, das man hat, liegt doppelt so oft aus, genau wie bisher schon der Zwilling. Dasselbe gilt für die Teile eines Rezept-Stücks, das noch Sterne bekommen kann.
- **Bilanz und Kampf-Tipp** zählen beide Wirkungen eines Rezept-Stücks. Dornen und Heilung mehrerer Stücke addieren sich, und jedes bekommt nur seinen eigenen Anteil gutgeschrieben.

**Gemessen: Lohnt es sich?** Gleich viel Geld, gegen den Boss der Stufe 10 im 4×4-Rucksack, je 48 Aufstellungen mit zwei Kämpfen (nur zum Vergleich, im Flüsterwald gibt es Rezepte beim ersten Durchspielen nicht):

| Rucksack | mit Rezept | dieselben Teile einzeln |
|---|---|---|
| Reißzahn ★★ | 56 % | 51 % |
| Dornenrinde ★★ | 66 % | 57 % |
| Honigpilz ★★ | 47 % | 36 % |
| Mondlaterne ★★ | 55 % | 55 % |
| Reißzahn ★★ + Mondlaterne ★★ (16 Sternfunken) | 93 % | 81 % (bester Rucksack ohne Rezept) |

- Der Gewinn kommt fast ganz vom freien Feld. Die Werte aus dem Feinkonzept bleiben.
- **Wie oft kommt ein Rezept zustande?** Ein Probe-Spieler kauft auf Stufe 14 ein (je 500 Läufe, Rucksack 5×4). Trägt die Gruppe volle Ausrüstung (18 Felder), kommt in 54 % der Läufe mindestens ein Rezept zustande, bei etwas mehr Geld in 73 %. Ohne das Gegenstück-Gewicht im Laden wären es 42 % und 60 %. Die errechnete Stärke der Fundstücke steigt am Boss von 1,39 auf 1,45.
- **Ehrlich:** Rezepte zählen, wenn es eng ist. Bleiben Felder frei (nur Grundausrüstung oder ein 5×5-Rucksack auf Stufe 20), begrenzt das Geld und nicht der Platz. Dann bringen sie fast nichts. Das ist richtig so, denn der Rucksack soll eine Platzfrage sein.
- **Die Gegner bleiben unverändert.** Kämpfe der Stufen 11 bis 20 habe ich mit Rezepten nicht eigens gemessen.
- **Geprüft:** alle vier Paare in beiden Richtungen, ungleiche Sterne, Stufe 13 und 14, 60.000 zufällige Züge in den Regeln, sechs Zufallsspieler an der echten Oberfläche, alle Handgriffe, 893 Infotexte auf zwei Schirmgrößen, ganze Expeditionen auf den Stufen 12 und 14, dazu alle bisherigen Prüfungen.

### Bedienung, Paket 1: Rucksack und Kampfablauf (Version 0.9.110)
Auslöser (Nutzer am 22.12.): Ein Stück über zwei Felder ließ sich im Rucksack nicht mit anderen tauschen. Punkte 1 bis 8 der Durchsicht in IDEEN.md, freigegeben mit „Ja“.

**Tauschen mit Verdrängen**
- Ein Stück darf auf belegte Felder. Was im Weg liegt, rückt weiter: zuerst auf den frei gewordenen Platz, dann auf freie Felder, zuletzt in die Seitentasche (ab Stufe 9). Verschoben wird so wenig wie möglich. Bleibt für ein Stück kein Platz, geht der Zug nicht.
- Gilt beim Umräumen, Drehen, Kaufen und beim Ziehen aus der Tasche.
- Beim Ziehen sieht man vorher, wohin alles rückt (goldener Rand am neuen Platz). Loslassen daneben: Alles gleitet zurück.
- Passt ein Stück nur gedreht in eine Lücke, dreht es sich beim Ziehen von selbst.
- Ragt ein Stück über den Rand, rastet es dort ein, solange seine Mitte über dem Rucksack hängt. Weiter draußen loslassen bricht ab.
- Reihenfolge am Ziel: freies Feld, vereinen oder Rezept, genauer Tausch, verschmelzen, verdrängen.
- Gemessen, Züge auf belegte Felder, die gehen (vorher → jetzt): Stufe 5 47 → 69 %, Stufe 8 40 → 59 %, Stufe 10 und 13 rund 40 → 100 %. Große Stücke 12 bis 18 → 68 bis 100 %, Drehen 4 bis 18 → 88 bis 100 %.

**Laden**
- Frisch Gekauftes gibt es bis zum nächsten Kampf zum vollen Preis zurück.
- Karte oder Held gedrückt halten zeigt die große Heldenkarte mit Werten, Fähigkeit und Antwort auf Gegnerrollen, samt Knopf zum Anheuern bzw. Verkaufen. Sie ist dieselbe wie im Kampf. Bei vielen Kästen gibt das Bild Höhe ab, damit nichts scrollt.
- Zu teures Stück ziehen oder antippen: Die Karte wackelt, und das Infofeld sagt, wie viele Sternfunken fehlen.

**Kampf**
- „Laden“ über „Kampf!“: aus der Aufstellung direkt in den Laden und zurück, der letzte Reiter bleibt offen. Fehlt in der Tagesprüfung „Anspruchsvoll“ (feste Truppe).
- Nach einer Niederlage stehen „Karte“ und „Nochmal“ nebeneinander. „Nochmal“ führt in den Laden und dann in dieselbe Aufstellung.
- Ein Held vom Feld auf einem Bank-Helden tauscht mit ihm den Platz, auch bei voller Bank und als einziger Held auf dem Feld.

Die Gegner sind unverändert, ebenso Preise und Einkommen (bis auf die volle Rückgabe vor dem Kampf).

### Bedienung, Paket 2: Beute, Helden, Karte (Version 0.9.111)
Punkte 9 bis 13 der Durchsicht in IDEEN.md, freigegeben mit „Ja Go“.

**Mehrere Stücke verkaufen**
- „Verkaufen“ oben rechts in der Beute schaltet in den Verkaufsmodus. Vorn liegt schon markiert, was keinem Helden nützt. Antippen wählt an und ab, Halten zeigt die Karte, unten stehen Anzahl und Erlös.
- „Nützt keinem Helden“ heißt: bringt keinem Helden Kampfkraft, auch keinem, der erst noch dazukommt (für die bleibt je Platz das beste freie Stück liegen). Episches und Legendäres markiert das Spiel nie selbst.
- Verkauft wird nur, was zum gewählten Reiter gehört. Ist etwas Episches oder Legendäres dabei, fragt der Knopf nach.
- Die Sortierung der Beute bleibt im Spielstand gemerkt.

**Ausrüstung von einem anderen Helden übernehmen**
- Die Auswahl am Helden zeigt neben der Tasche auch, was andere tragen, mit deren Gesicht. Zuerst steht, was mehr Kampfkraft bringt, Freies jeweils vor Getragenem. Weggelassen wird, was es genauso frei in der Tasche gibt oder was der Held schon trägt.
- Der Vergleich zeigt beide Helden nebeneinander: wer gewinnt, wer verliert. Kann der andere das bisherige Stück tragen, bekommt er es dafür (Tausch), sonst bleibt sein Platz frei.

**Expedition abbrechen**
- Auf der Karte stehen bei laufender Expedition „Abbrechen“ und „Fortsetzen“ nebeneinander. Eine Rückfrage zeigt, was mit nach Hause kommt. Gold und Beute bleiben, Sterne gibt es nicht.
- Wer noch keine Station betreten hat, bekommt seine Tränke zurück.

**Trupp**
- Immer zwei Reihen zu fünf Plätzen, mit Heldenstufe. Darunter alle neun Synergien und wie weit der Trupp sie bringt (antippen erklärt sie).
- Voller Trupp: erst den Neuen antippen, dann den, der dafür bleibt.

---

### Paket C im Feinen: Die Kristallgrotte (Skizzen 20 bis 24; C1, C2 und C3 sind gebaut)
Stand 23.12. C1, C2 und C3 sind im Spiel (siehe „Paket C1“, „Paket C2“ und „Paket C3: gebaut und gemessen“). Die Werte in der Tabelle sind die aus dem Spiel, die übrigen Zahlen stammen aus einer Probe-Messung: Der neue Schatz ist nur im Testlauf nachgebaut und kämpft gegen den echten Kristallkoloss.

**Paket C in fünf Sätzen**
1. Die Stufen 11 bis 20 bekommen einen eigenen Schatz aus 20 Fundstücken; den Waldschatz gibt es dort nicht mehr.
2. Sieben davon sind Kristalle: Sie laden sich im Kampf auf und entladen sich immer wieder.
3. Goldene Sterne laden sie schneller. So greifen Sternfelder und Fundstücke zum ersten Mal ineinander.
4. Ab Stufe 18 wählt man nach dem ersten Elitekampf eines von drei Glanzstücken.
5. Die Gegner bekommen feste Stärken, eigene Kampfpläne und Großangriffe, und der Kristallkoloss wird die zweite Prüfung.

#### Der Kniff: Aufladen (neue Regel ab Stufe 14, Skizze 20)
**Die Regel in einem Satz:** Ein Kristall lädt sich im Kampf auf und entlädt sich dann für die Träger aller Stücke, die er berührt.

- Grundzeit 8 Sekunden. Jeder goldene Stern an den berührten Stücken spart eine Sekunde, schneller als alle 3 Sekunden geht es nicht.
- Die Sekunden stehen immer am Kristall. Beim Umräumen sieht man sofort, ob es besser wird. Rechnen muss man nichts.
- ★★ und ★★★ verstärken die Wirkung, nicht das Tempo.
- **Kristalle sind im Laden blauviolett**, andere Fundstücke grün, Glanzstücke golden.
- **Warum das ein echtes Packrätsel ist:** Sternfelder wollen Ausrüstung oder freie Felder als Nachbarn, Kristalle wollen genau zwischen die Stücke mit goldenen Sternen. Beides will denselben Platz.
- **Abweichung vom Entwurf:** Dort sollten Kristalle die Sternfelder verstärken. Das wären 25 verschiedene Wirkungen je Kristall, die niemand überblickt, und alle Kristalle wären gleich. Die alte Idee lebt im Echokristall weiter.

#### Der Kristallschatz
Alle Stücke sind 1×1 und wirken für die Träger der berührten Stücke. Jede Sorte zählt je Held einmal.

| Stück | Art | ab Stufe | Wirkung | ★★ | ★★★ |
|---|---|---|---|---|---|
| Quarzsplitter | Fundstück | 11 | Fähigkeiten wirken 70 % stärker | 140 % | 210 % |
| Grubenhacke | Fundstück | 11 | Treffer ignorieren 50 % der Rüstung | 80 % | 100 % |
| Tropfstein | Fundstück | 11 | +20 % Leben | +40 % | +60 % |
| Katzengold | Fundstück | 11 | +30 % Krit, kritische Treffer 50 % stärker | doppelt | dreifach |
| Geode | Fundstück | 11 | Schild zu Kampfbeginn: 100 % des Lebens | 200 % | 300 % |
| Spinnenseide | Fundstück | 11 | Treffer bremsen das Ziel um 30 % | 45 % | 60 % |
| Blitzkristall | Kristall | 14 | trifft zwei Gegner mit 500 % Angriff | 1000 % | 1500 % |
| Bergkristall | Kristall | 14 | Schild: 20 % des Lebens | 40 % | 60 % |
| Rosenquarz | Kristall | 14 | heilt 20 % des Lebens | 40 % | 60 % |
| Saphir | Kristall | 15 | +60 Mana; was über volles Mana hinausgeht, zählt für die nächste Fähigkeit | +120 | +180 |
| Sonnenstein | Kristall | 15 | 4 Sekunden +250 % Tempo | +500 % | +750 % |
| Eiskristall | Kristall | 16 | friert einen Gegner 1,5 Sekunden ein, hält auch die Uhr eines Großangriffs an; wer auftaut, ist 3 Sekunden geschützt, dann trifft es einen anderen | 2,2 s | 3 s |
| Stimmgabel | Fundstück | 16 | zählt für berührte Kristalle wie ein goldener Stern | zwei | drei |
| Echokristall | Kristall | 17 | löst die goldenen Sternfelder der berührten Stücke sofort aus | zweimal | dreimal |
| Klangschale | Fundstück | 17 | jede Entladung: +20 % Angriff bis Kampfende | +40 % | +60 % |
| Kristallkugel | Fundstück | 17 | jede Fähigkeit lädt die Kristalle 2 Sekunden weiter auf | 4 s | 6 s |
| Prisma | Glanzstück | 18 | berührte Kristalle entladen sich doppelt | – | – |
| Wunschstern | Glanzstück | 18 | berührte Stücke haben nur goldene Sterne | – | – |
| Kristallharfe | Glanzstück | 18 | nach jeder eigenen Fähigkeit entladen sich die Kristalle des Helden, auch hier höchstens alle 3 Sekunden | – | – |
| Diamantherz | Glanzstück | 18 | Schilde halten doppelt so viel aus | – | – |

- Preise wie im Flüsterwald: 2 Sternfunken.
- **Vereinen** geht mit den sechs Fundstücken ab Stufe 11, zum Beispiel Quarzsplitter + Zauberstab.
- **Vier eigene Rezepte:** Blitzkristall + Eiskristall = Frostblitz, Bergkristall + Rosenquarz = Lebenskristall, Saphir + Quarzsplitter = Sternsaphir, Echokristall + Stimmgabel = Singkristall. Im Spiel findet man sie selbst heraus.
- **Sammelbild (6×4, Prompt am 23.12. geschickt), Reihenfolge:** Quarzsplitter, Grubenhacke, Tropfstein, Katzengold, Geode, Spinnenseide / Blitzkristall, Bergkristall, Rosenquarz, Saphir, Sonnenstein, Eiskristall / Stimmgabel, Echokristall, Klangschale, Kristallkugel, Prisma, Wunschstern / Kristallharfe, Diamantherz, Frostblitz, Lebenskristall, Sternsaphir, Singkristall. Der Wunschstern ist nachtblau, weil goldene Sterne im Spiel schon Sternfunken und Sternfelder sind.
- **Wer schon weiter ist,** hat alles sofort, was zu seiner erreichten Stufe gehört.

#### Vier Wege
- **Gewitter:** Blitz, Eis, Stimmgabel, Klangschale; dazu das Prisma. Viel Schaden, wenig Schutz.
- **Kristallpanzer:** Berg, Rosenquarz, Tropfstein, Geode; dazu das Diamantherz. Hält lange aus.
- **Zauber:** Saphir, Quarzsplitter, Kristallkugel; dazu die Harfe. Eine Fähigkeit nach der anderen.
- **Sternentakt:** Echo, Sonnenstein, Grubenhacke, Katzengold; dazu der Wunschstern. Lebt von den Sternfeldern der Ausrüstung.

#### Glanzstück-Wahl (neue Regel ab Stufe 18, Skizze 21)
- Nach dem ersten gewonnenen Elitekampf einer Expedition stehen drei Glanzstücke zur Wahl. Eines nimmt man mit.
- Es liegt danach kostenlos vorn im Angebot, bis man es einpackt. So klappt es auch mit vollem Rucksack und voller Seitentasche.
- Glanzstücke der Grotte kann man nicht kaufen. Die Wahl ist der Moment, in dem man sich für einen Weg entscheidet.

#### Der Kampf (Skizzen 22 und 23)
- Kristalle liegen links in der Rucksack-Leiste. Ihr Ring ist in die Farben der Helden geteilt und füllt sich beim Laden. Ist er voll, blitzt das Medaillon auf.
- Schaden und Heilung aus einer Entladung tragen das Bild des Kristalls. Die Bilanz nennt für jeden Kristall, wie oft er sich entladen und was er gebracht hat.

**Gegner der Stufen 11 bis 20**
- **Feste Stärke wie im Flüsterwald:** Die Mustergruppe reicht heute bis Stufe 14 und wird bis Stufe 20 verlängert. Grundlage sind 90 durchgerechnete Spieler mit Beute, Training, Gebäuden und gescheiterten Anläufen. Auf Stufe 20 hat der typische Spieler Heldenstufen von etwa 7 bis 9, Schmiede und Alchemiehütte voll ausgebaut und den 5×5-Rucksack.
- **Heute sind die Stufen 11 bis 14 zu leicht:** Ein sorgfältiger Spieler schafft den ersten Anlauf in 100, 73, 92 und 92 % der Fälle.
- **Kampfpläne** gibt es heute nur im Flüsterwald. Die Grotte bekommt passende davon.
- **Eiszapfen** (Eiskobold, Feld-Angriff): trifft eine ganze Spalte. Wer seine Helden hintereinander stellt, verliert viel.
- **Fangnetz** (Kristallspinne, Ziel-Angriff): hält einen Helden 3 Sekunden fest.
- **Kristallsturm** (Kristallkoloss): Er hüllt sich in einen Kristallpanzer, während seine Uhr läuft. Zerbricht der Panzer vorher, fällt der Sturm aus. Sonst trifft er alle Helden.
- **Jeder Weg hat eine eigene Antwort auf den Boss:** Gewitter und Sternentakt zerbrechen den Panzer, der Kristallpanzer hält den Sturm aus, Zauber wirft mit Fähigkeiten die Uhr zurück.

#### Der Boss als Prüfung (Probe-Messung)
Typischer Spieler der Stufe 20 mit 24 Sternfunken gegen den Kristallkoloss, zwei Fassungen des Kampfes, je 48 bis 64 sinnvolle Aufstellungen. Der Boss steht auf etwa dem Doppelten seiner heutigen Stärke. „Stärker als leer“ heißt: so viel stärkere Gegner schafft dieselbe Gruppe.

| Rucksack | stärker als leer | gewinnt mit … der Aufstellungen |
|---|---|---|
| leer | 1,0-fach | 0 % |
| schlampig (vier oder fünf Fundstücke, achtlos gelegt) | 1,7- bis 2,0-fach | 0 % |
| nur Ausrüstung, gut gelegt | 2,1-fach | 0 % |
| bunt gemischt, gut gelegt | 2,7-fach | 0 % |
| ordentlich (Hacke, Tropfstein, Seide) | 3,1-fach | 29 % |
| **Sternentakt** | 2,9- bis 3,1-fach | 20 bis 35 % |
| **Gewitter** (drei Fassungen) | 2,5- bis 3,6-fach | 0, 30 und 57 % |
| **Zauber** (zwei Fassungen) | 3,3- bis 4,2-fach | 57 und 100 % |
| **Kristallpanzer** (zwei Fassungen) | 2,9- bis 3,5-fach | 23 und 54 % |
| ein Weg mit seinem Glanzstück | 3,2- bis 4,9-fach | 35 bis 100 % |

- **Das Legen entscheidet:** Achtlos gelegte Fundstücke sind schlechter als gar keine, gut gelegte machen die Gruppe etwa anderthalbmal so stark wie Ausrüstung allein.
- **Eine Endlosschleife gab es im Test nicht.** Saphir, Kristallkugel und Harfe zusammen sind stark, die Grenze von 3 Sekunden hält sie im Zaum.
- **Noch nicht im Gleichgewicht:** Der Sternentakt ist ohne Wunschstern etwas zu schwach, eine Fassung des Gewitters scheiterte ganz, der Zauber und das Diamantherz sind eher zu stark, und das Prisma bringt bisher kaum etwas. Das ist beim Bau angeglichen (siehe „Paket C2“ und „Paket C3“), zusammen mit dem Kristallpanzer des Bosses. Der fehlt in dieser Messung noch.

#### Einführung über die Stufen

| Stufe | Neue Regel (höchstens eine) | Neu im Angebot |
|---|---|---|
| 11 | – (Dorf: Sternwarte) | die sechs ersten Fundstücke der Grotte |
| 12 | Sternfelder (wie heute) | – |
| 13 | – (Dorf: Werkstatt) | – |
| 14 | **Aufladen** | Blitzkristall, Bergkristall, Rosenquarz |
| 15 | – | Saphir, Sonnenstein |
| 16 | **Rezepte** (heute 14) | Eiskristall, Stimmgabel |
| 17 | – (Tagesprüfung, heute 16) | Echokristall, Klangschale, Kristallkugel |
| 18 | **Glanzstück-Wahl** (eigene Karte) | die vier Glanzstücke |
| 19 | – | – |
| 20 | – (die Prüfung) | – |

- Rezepte rücken von 14 auf 16, weil Aufladen der Kern der Grotte ist und zuerst kommen soll. Wer sie schon hat, behält sie.
- **Weg bauen und Risiko** bleiben eigene Pakete danach. Zusammen mit dem Schatz wäre es zu viel auf einmal.

#### Bedenken und ehrliche Grenzen
- **Acht Medaillons und mehr:** Mit Sternfeldern und Kristallen wird die Leiste voll. Ab neun werden die Medaillons kleiner, wie heute schon.
- **Mehr zu überblicken als im Flüsterwald.** Deshalb nur eine neue Regel auf einmal und die Sekunden direkt am Kristall.
- Alle Werte sind Probe-Werte und werden beim Bau mit dem echten Code neu gemessen, auch die normalen Kämpfe.

#### Aufteilung
| Paket | Inhalt | braucht vom Nutzer |
|---|---|---|
| C1 | Gegner: Mustergruppe bis Stufe 20, feste Stärken, Kampfpläne, Eiszapfen, Fangnetz, Kristallsturm. Bis C2 gilt weiter der Waldschatz, danach wird neu geeicht. **Erledigt mit Version 0.9.112.** | nichts |
| C2 | Kristallschatz (16 Stücke), Aufladen, Kampfanzeige, Kodex-Seite, Rezepte auf Stufe 16 | ein Sammelbild (24 Bilder, am 23.12. bekommen). **Erledigt mit Version 0.9.113.** |
| C3 | Glanzstück-Wahl mit vier Glanzstücken, vier Rezepte der Grotte. **Erledigt mit Version 0.9.114.** | nichts (dasselbe Sammelbild) |

#### Skizzen
| Nr. | Zeigt |
|---|---|
| 20 | Laden: Kristalle mit ihren Sekunden, goldene Sterne an den Nachbarn, Infofeld |
| 21 | Glanzstück-Wahl nach dem Elitekampf |
| 22 | Kampf: Der Blitzkristall entlädt sich auf zwei Gegner, der Eiskobold markiert eine Spalte |
| 23 | Boss: Kristallkoloss im Kristallpanzer, seine Uhr läuft |
| 24 | Kodex, Reiter „Funde“: „Schatz der Kristallgrotte“ mit 20 Kacheln |

Die Bilder der Fundstücke sind in den Skizzen gezeichnete Platzhalter.

### Paket C1: gebaut und gemessen (Version 0.9.112)
Stand 23.12. Die Stufen 11 bis 20 haben jetzt feste, geeichte Gegner wie der Flüsterwald.

**Was im Spiel ist**
- **Eiszapfen** (ab Stufe 11), **Fangnetz** (ab 13), Kampfplan **Beschuss** (ab 17), **Kristallwall** (ab 19), Boss mit **Kristallsturm** (Stufe 20). Je Stufe höchstens eine neue Regel, die ersten drei Stufen steht das Neue vorn, danach kommt alles gemischt. Ab Stufe 11 sind auch die Pläne und der Funkenregen aus dem Wald dabei.
- Zwei Großangriffe in einem Kampf haben immer verschiedene Farben, damit man auf dem Brett jeden sofort erkennt.
- Kristallsturm: Der Panzer hält 12 % des Boss-Lebens aus. Bricht er vor Ablauf der Uhr, fällt der Sturm aus und der Koloss taumelt 1,5 Sekunden. Sonst verlieren alle Helden 35 % ihres Lebens. Danach wächst ein neuer Panzer.
- Abweichung von Skizze 22: Die Spalte der Eiszapfen ist orange markiert, nicht eisblau. Orange heißt im ganzen Spiel „dieses Feld wird getroffen“.
- Bis C2 gibt es in der Grotte weiter den Waldschatz.

**Mustergruppe bis Stufe 20.** Ausgewählt aus 150 durchgerechneten Spielern, am nächsten am Durchschnitt. Auf Stufe 13 und 14 ist ihre Ausrüstung auf +1 und +2 begrenzt: Die Werkstatt ist dort neu, und mit den ausgewählten Stücken lag sie 6 bis 11 % über dem Durchschnitt. Die Stärke der Gegner steigt dadurch gleichmäßig. Die Probe-Spielstände gehen jetzt bis 20 und tragen genau diese Ausrüstung.

**Ganze Spieler, erster Anlauf** (Helden, Ausrüstung, Gebäude, Schmiede und Einkäufe mitgerechnet)

| Stufe | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 (Boss) | alle | Anläufe |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Rucksack mit Plan (12 Spieler) | 50 | 67 | 83 | 58 | 82 | 45 | 70 | 90 | 80 | 90 % | 71 % | 1,65 |
| sorgfältig, ohne Plan (6 Spieler) | 33 | 40 | 80 | 60 | 80 | 40 | 20 | 60 | 100 | 60 % | 57 % | 2,31 |

- **Korrektur zum Boss:** Die 90 % stammen von nur zehn Spielern und waren Glück. Alle Messreihen zusammen: mit Plan 34 von 46 (74 %), ohne Plan 9 von 15 (60 %) im ersten Anlauf.
- Mit und ohne Plan liegen zu nah beieinander. Der Waldschatz passt nicht zur Grotte, und die Gegner sind nicht auf einen Weg geeicht. Die Gegner nur stärker zu machen träfe beide gleich, das wäre mehr Wiederholen statt mehr Taktik. Der richtige Zeitpunkt ist die neue Eichung mit C2.
- Die nachgestellten Spieler prüfen bis zu sechs Aufstellungen im Voraus und nehmen die erste, die gewinnt. Ein echter Spieler kann das nicht, stellt aber gezielter auf.
- Zum Vergleich der Flüsterwald: sorgfältig 48 bis 63 %, Boss 59 %, mit Plan am Boss 90 %.
- Stufe 13 war im ersten Entwurf eine Mauer (17 % sorgfältig, 4 von 12 Spielern kamen in zehn Anläufen nicht durch), vor allem der Elitekampf im zweiten Abschnitt. Nach der Begrenzung der Mustergruppe: 50 % ohne Plan, 75 % mit Plan (je 16 Spieler), je einer blieb hängen.
- Boss einzeln: Der erste Panzer bricht je nach Aufstellung in 27 bis 37 % der Fälle. Danach gewinnt man deutlich öfter (39 und 71 %) als nach einem Sturm (6 und 25 %).
- **Stärke lohnt sich, und die Karte sagt die Wahrheit** (193 Stufen-Versuche, Schwellen wie im Wald): „Gut machbar“ gelingt zu 87 % im ersten Anlauf, „Fordernd“ zu 61 %, „Sehr schwer“ zu 29 %.
- **Grenzen:** Bei 6 bis 12 Spielern je Zahl streut ein einzelner Wert um 15 bis 20 Punkte; verlässlich sind die Summen. Nach C2 (neuer Schatz) wird neu geeicht.

**Kopfzeile und Laden-Knopf**
- Der Knopf „Laden“ lag auf dem iPhone ab vier Rucksack-Medaillons über ihnen. Er sitzt jetzt oben rechts unter den Sternfunken. Gemessen mit 0 bis 17 Medaillons: keine Überdeckung.
- Dabei gefunden: Die Titelkarte verdeckte auf dem iPhone die Uhr des Bosses (in 10 von 10 Boss-Kämpfen, auch auf Stufe 10) und teils die Zeichen der hinteren Gegner. Die Karte ist jetzt flacher, Kampfplan und Großangriff stehen nebeneinander. Nachgemessen auf den Stufen 4, 10, 12, 15, 17 und 20: in keinem Kampf verdeckt. Auch sechs Herzen passen hinein.

### Paket C2: gebaut und gemessen (Version 0.9.113)
Stand 23.12. Die Stufen 11 bis 20 haben ihren eigenen Schatz, und die Gegner sind neu und schwerer geeicht.

**Was im Spiel ist**
- 16 Fundstücke der Grotte (Tabelle oben), der Kniff **Aufladen** ab Stufe 14 mit Einführungskarte, blauviolette Kristalle mit ihren Sekunden am Stück.
- Kampf: Lade-Ringe an den Medaillons, Entladungen tragen das Bild des Kristalls, Ertrag je Kristall im Tipp und in der Bilanz. Zahlen über einer Figur stapeln sich jetzt sauber, statt sich zu überdecken.
- Kodex, Reiter „Funde“: eine Seite je Schatz, dazu die Rezepte. Rezepte ab Stufe 16, Tagesprüfung ab Stufe 17. Wer sie schon hatte, behält sie.
- Laufende Expeditionen aus älteren Versionen behalten den Waldschatz. Neue auf den Stufen 11 bis 20 bekommen den Kristallschatz.
- Die vier Rezepte der Grotte (Frostblitz, Lebenskristall, Sternsaphir, Singkristall) kamen mit C3. Seitdem ist die Karte „Rezepte“ eine normale Karte im Dorf auf Stufe 16.

**Ehrlicher gemessen als vorher.** Die Probe-Messungen vor C2 rechneten mit einem gedachten, perfekten Rucksack und waren zu günstig. Jetzt spielt der Testspieler mit dem echten Laden: echtes Angebot, Preise, Verschmelzen, Sternfelder, 160 Spielstände der Stufen 10 bis 20. „Mit Plan“ packt immer wieder neu und hält Angriff und Schutz im Gleichgewicht. „Ohne Plan“ kauft, was gerade am meisten Kampfkraft bringt, und räumt nie um.

**Werte der Fundstücke.** Mit den Werten aus dem Konzept brachte ein einzelnes Fundstück nur 2 bis 10 %, ein ganzer Weg kaum mehr als Ausrüstung allein. Nach dem Anheben (Stufe 20, ein Stück auf dem besten freien Feld, so viel stärkere Gegner schafft die Gruppe):
- ★ 6 bis 19 %, ★★ 10 bis 25 %, ★★★ 12 bis 36 %. Am schwächsten sind Saphir und Geode einzeln, am stärksten Blitz und Sonnenstein.
- Die angezeigte Kampfkraft eines Fundstücks ist an diese Messung angeglichen (vorher zeigte Katzengold 24 %, brachte aber 8 %). Klangschale und Kristallkugel zeigen ohne Kristall 0, denn dann bringen sie nichts.

| Rucksack für 24 Sternfunken, Stufe 20 | schafft Gegner … so stark wie die geeichten |
|---|---|
| nur Ausrüstung | 1,0-fach |
| bunt gemischt / ordentlich | 1,1- / 1,2-fach |
| Kristallpanzer | 1,25- bis 1,4-fach |
| Gewitter | 1,4- bis 1,9-fach |
| Zauber | 1,3- bis 1,5-fach |
| Sternentakt | 1,1- bis 1,5-fach |

- Reiner Schaden trägt nicht: Wer alles auf die Angreifer legt und den Schildträger nackt lässt, verliert die Gruppe in 11 Sekunden, bevor die Kristalle oft genug auslösen.
- **Niemand steht für immer still:** Ein Eiskristall mit ★★★ hätte den Boss dauerhaft eingefroren. Wer auftaut, ist jetzt 3 Sekunden geschützt, der Kristall trifft dann einen anderen Gegner. Höchstens die Hälfte der Zeit gemessen.

**Schwierigkeit, erster Anlauf** (zwei Gegenproben mit frischen Wegen, je Zahl 56 bis 60 Expeditionen)

| Stufe | 10 (Boss) | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 (Boss) | 11 bis 19 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| mit Plan | 48 | 63 | 57 | 57 | 50 | 57 | 50 | 52 | 50 | 59 | 50 % | 55 % |
| ohne Plan | 25 | 53 | 53 | 32 | 30 | 30 | 36 | 36 | 39 | 41 | 29 % | 39 % |
| Ziel | 50 / 20 | | | | | | | | | | 50 / 20 | 60 / 35 |

- Der Aufschlag je Stufe steht in `AG.PLAN_K.tune`. Der Auftaktkampf ist auf diesen Stufen 8 % milder (seit 0.9.115 der erste Wert der Tabelle `tune`): Auf Stufe 11 war er eine Mauer, obwohl man vorher noch nichts kaufen konnte.
- Auf Stufe 11 und 12 macht Planen noch wenig Unterschied. Dort gibt es erst sechs Fundstücke und kaum Sternfelder.
- Einschätzung auf der Karte, erster Anlauf: „Gut machbar“ 56 %, „Fordernd“ 50 %, „Sehr schwer“ 32 % (mit Plan 65, 58 und 40 %).
- Kämpfe dauern im Mittel 45 Spielsekunden, auf den Stufen mit Kristallen nicht länger als ohne.
- **Grenzen:** Ein einzelner Wert streut um etwa 7 Punkte. Der Testspieler prüft bis zu sechs Aufstellungen im Voraus, das kann ein Mensch nicht. Stufe 20 ist zwischen den beiden Gegenproben um 1 % angezogen worden, das Eis erst vor der zweiten geändert.
- **Aufgefallen, nicht geändert:** Auch die Waldfunde sind einzeln schwach (★ 0 bis 6 % auf Stufe 10, die Dornenranke fast nichts). Behoben in Version 0.9.115.

### Paket C3: gebaut und gemessen (Version 0.9.114)
Stand 23.12. Damit ist die Kristallgrotte fertig: 20 Fundstücke, 4 Rezepte, eigene Gegner, die Wahl als neue Regel.

**Was im Spiel ist**
- **Glanzstück-Wahl** ab Stufe 18, mit Einführungskarte im Dorf. Nach dem ersten gewonnenen Elitekampf stehen drei von vier Glanzstücken zur Wahl. Das Fenster lässt sich nicht wegtippen, aber mit „Rucksack“ kann man vorher nachsehen, was passt. Die Auswahl steht fest, auch nach dem Neuladen. Danach kommt der Segen.
- Das gewählte Stück liegt kostenlos im Angebot und bleibt dort, bis es gepackt ist: Neu-Würfeln, Kampf und Zurücklegen räumen es nicht weg. Ist das Angebot eingefroren, weicht nur ein Stück Ausrüstung. Liegen lauter Fundstücke aus, kommt es in die Seitentasche.
- **Prisma:** berührte Kristalle entladen sich 0,4 Sekunden später ein zweites Mal, am Kristall steht „2×“. **Wunschstern:** alle Sternfelder der berührten Stücke sind golden. **Kristallharfe:** nach jeder Fähigkeit entladen sich die Kristalle ihres Trägers, höchstens alle 3 Sekunden. **Diamantherz:** Schilde halten doppelt so viel aus.
- **Vier Rezepte ab Stufe 16:** Frostblitz, Lebenskristall, Sternsaphir, Singkristall. Jedes kann, was seine Teile konnten, und braucht ein Feld statt zwei. Der Singkristall lädt auch sich selbst schneller, sonst wäre er nach dem Verschmelzen langsamer als vorher.
- Kodex: die vier Glanzstücke in der Seite der Grotte, eine eigene Seite „Rezepte der Kristallgrotte“. Bilanz und Tipp im Kampf nennen den Ertrag jedes Glanzstücks.
- Der große Knopf im Laden sagt jetzt, wohin er führt: „Aufstellen“, „Zur Karte“ oder „Zur Wahl“.

**Jedes Glanzstück hat seinen Weg** (Stufe 20, gleicher Rucksack mit und ohne Glanzstück, so viel stärkere Gegner schafft die Gruppe)

| Glanzstück | Gewitter | Kristallpanzer | Zauber | Sternentakt |
|---|---|---|---|---|
| Prisma | **18 %** | 10 % | **17 %** | −3 % |
| Wunschstern | 11 % | 9 % | 9 % | **27 %** |
| Kristallharfe | 14 % | **27 %** | −2 % | 13 % |
| Diamantherz | **20 %** | 18 % | 13 % | 6 % |

- Rezepte im selben Vergleich gegen ihre beiden Teile: Frostblitz, Lebenskristall und Sternsaphir 10 bis 24 % stärker, der Singkristall etwa gleichauf (−5 und +9 %). Dazu kommt das freie Feld. Diese Zahlen streuen stark, sie sind nur eine Richtung.

**Gegner nachgezogen.** Ein Glanzstück macht die Gruppe stärker, deshalb sind die Gegner ab dem zweiten Abschnitt auf den Stufen 18 bis 20 10 % stärker (seit 0.9.115 in der Tabelle `tune` enthalten). Auf den Stufen 17 und 18 war der Schlusskampf geschenkt, dafür verlor man die Herzen im ersten Abschnitt, bevor das Packen etwas ausmacht. Die Stärke ist dort nach hinten verschoben (`late`).

**Schwierigkeit, erster Anlauf** (14 Spieler, 14 Karten, je Zahl 56 Expeditionen)

| Stufe | 16 | 17 | 18 | 19 | 16 bis 19 | 20 (Boss) |
|---|---|---|---|---|---|---|
| mit Plan | 53 | 53 | 49 | 58 | 53 % | 52 % |
| ohne Plan | 32 | 45 | 26 | 31 | 34 % | 30 % |
| Ziel | | | | | 60 / 35 % | 50 / 20 % |

- **Besser gemessen als bisher:** Frühere Gegenproben benutzten je Durchgang nur vier verschiedene Karten. Je nach Karte und Spieler schwankt der Erfolg aber von 0 bis 100 %. Eine Probe mit vier starken Spielern ergab am Endboss 69 %, eine mit vier schwachen 14 % (bei 6 % stärkeren Gegnern). Jetzt sind alle 14 Spieler über 14 Karten verteilt.
- **Grenzen:** Eine einzelne Zahl schwankt um etwa 7 Punkte. Die Stufen 10 bis 15 sind nicht neu gemessen, dort hat sich nichts geändert. Der planende Testspieler verschmilzt nur in jedem fünften Lauf ein Rezept, denn dafür müssen beide Teile zufällig ausliegen. Die Kristallharfe wählt er selten, weil sie bei ihm erst mit gut gelegten Kristallen glänzt.

### Waldfunde gestärkt, Stufen 5 bis 15 neu eingestellt (Version 0.9.115)
Stand 23.12. Anlass: Die Waldfunde waren einzeln kaum zu spüren (★ 0 bis 6 %), und die Stufen 5 bis 15 waren nie mit der ausgewogenen Messung geprüft.

**Neue Werte** (die Tabelle „Der Waldschatz“ oben ist nachgezogen). Gemessen auf Stufe 10: so viel stärkere Gegner schafft die Gruppe mit dem Fundstück

| Fundstück | ★ vorher | ★ jetzt | ★★ vorher | ★★ jetzt | ★★★ jetzt |
|---|---|---|---|---|---|
| Wetzstein | 4 % | 10 % | 9 % | 15 % | 15 % |
| Eschenzweig | 3 % | 9 % | 7 % | 13 % | 17 % |
| Glühwürmchenglas | 6 % | 10 % | 7 % | 17 % | 16 % |
| Rindenstück | 5 % | 10 % | 17 % | 25 % | – |
| Leuchtpilz | 4 % | 7 % | 7 % | 14 % | – |
| Wolfsfährte | 10 % | 10 % | 16 % | 20 % | – |
| Dornenranke | 1 % | 8 % | 5 % | 15 % | 24 % |
| Honigwabe | 5 % | 8 % | 9 % | 15 % | – |
| Moosherz | 5 % | 9 % | 9 % | 13 % | – |
| Jagdhorn | 4 % | 11 % | 7 % | 13 % | 14 % |
| Mondsplitter | 4 % | 5 % | 15 % | 14 % | 34 % |
| Bernsteintropfen (Glanzstück) | 12 % | 17 % | – | – | – |

- Unverändert sind Runenstein (7 und 15 %), Keimling (12 und 28 %) und Feenstaub: Sie waren schon stark genug.
- **Krit über 100 % verfällt nicht mehr.** Was darüber hinausgeht, macht jeden kritischen Treffer stärker. Vorher war ein zweiter Eschenzweig verschenkt. Die Erklärung steht am Fundstück und im Tipp zum Krit-Wert.
- **Wächterauge mit neuer Belohnung:** Es wehrt den Großangriff ab, und alle Helden bekommen einen Schild von 50 % ihres Lebens. Mehr Angriff für den Träger brachte in der Messung fast nichts, weil das Auge erst spät im Kampf auslöst und meist auf den Beschützern liegt. Es bleibt ein Spezialist: im Mittel +4 % in Kämpfen mit Großangriff, gezielt eingesetzt etwa das Doppelte.
- Die vier Rezepte des Waldes erben die neuen Werte. Die Wege liegen dicht beieinander: durchgezogen 0,99 bis 1,08, das Bollwerk 1,12, ohne Plan 0,92 bis 0,98.
- Die Kampfkraft rechnet die Fundstücke jetzt so, wie sie wirken: Angriff und Dornen weniger, Rüstung mehr. Vorher zeigte das Rindenstück +1 %, obwohl es 11 % brachte.

**Gegner neu eingestellt.** `AG.PLAN_K.tune` ist jetzt eine Tabelle: je Stufe fünf Werte für Auftakt, Abschnitt 1, 2, 3 und Schluss. Vorher verlor man die Herzen im ersten Abschnitt, bevor das Packen etwas ausmacht, und der Schluss war geschenkt. Jetzt beginnt eine Expedition milder und wird zum Ende hin schwerer.

**Schwierigkeit, erster Anlauf** (Spieler mit allem, was sie bis dahin haben, je Zahl 60 Expeditionen)

| Stufe | 5 | 6 | 7 | 8 | 9 | 10 (Boss) | 11 | 12 | 13 | 14 | 15 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| mit Plan, vorher | 27 | 17 | 7 | 22 | 43 | 43 % | 58 | 57 | 58 | 62 | 53 |
| mit Plan, jetzt | 70 | 58 | 55 | 60 | 60 | 47 % | 55 | 60 | 62 | 60 | 53 |
| ohne Plan, vorher | 18 | 2 | 7 | 12 | 27 | 30 % | 52 | 57 | 40 | 43 | 30 |
| ohne Plan, jetzt | 38 | 25 | 25 | 28 | 52 | 35 % | 43 | 55 | 37 | 43 | 32 |

- Diese Einstellung hat der Nutzer noch am selben Tag verworfen: Das Spiel soll schwer sein. Es gilt der nächste Abschnitt.
- Auf Stufe 12 macht Planen weiter wenig Unterschied, dort gibt es kaum Fundstücke der Grotte.
- Die Stufen 16 bis 20 sind unverändert (Gegenprobe mit Plan 46 bis 61 %, ohne 21 bis 38 %).
- **Einschätzung auf der Karte:** Sie vergleicht jetzt nur noch die Kampfkraft mit der Mustergruppe, der Aufschlag je Stufe steckt nicht mehr darin. In 1880 Expeditionen passt sie: „Gut machbar“ 70 % mit Plan und 48 % ohne, „Fordernd“ 64 und 32 %, „Sehr schwer“ 41 und 26 %.
- **Grenzen:** Eine einzelne Zahl schwankt um etwa 6 Punkte. Der Testspieler prüft mehrere Aufstellungen im Voraus, das kann ein Mensch nicht.

### Das Spiel wird schwer (Version 0.9.116)
Stand 23.12. Der Nutzer zu 0.9.115, in der ich die Stufen 5 bis 9 leichter gemacht hatte: „Nein!! Ich will ein schweres Spiel. Schreib das in deine Notizen !!“ Die Regel steht in CLAUDE.md, alle älteren Zielwerte in diesem Dokument (60 / 35 % und 50 / 20 %) sind damit überholt.

**Neues Ziel** (Zahlen von mir): Wer gut packt, schafft höchstens jede dritte Expedition, einen Gebiets-Boss höchstens jede vierte. Ohne Plan höchstens halb so oft.

**Der Messfehler dahinter.** Bisher habe ich an Spielern gemessen, die etwa jeden zweiten Anlauf gewinnen. In einem schweren Spiel verliert man öfter, und jeder Anlauf bringt Beute und Gold. Wer pro Stufe rund drei Anläufe braucht, ist deshalb etwa 10 % stärker. Diese Spieler schafften selbst bei schon deutlich angezogenen Gegnern noch 44 bis 73 %. Geeicht ist jetzt an ihnen (16 Spieler, die 30 % ihrer Anläufe gewinnen).

**Schwierigkeit** (je Zahl 64 Expeditionen, einzelne Zahlen schwanken um etwa 6 Punkte)

| Stufe | 5 | 6 | 7 | 8 | 9 | 10 (Boss) | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 (Boss) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| mit Plan | 33 | 36 | 28 | 27 | 25 | 28 % | 31 | 34 | 25 | 19 | 33 | 33 | 30 | 30 | 31 | 27 % |
| ohne Plan | 6 | 5 | 16 | 12 | 8 | 8 % | 23 | 20 | 6 | 14 | 17 | 12 | 9 | 8 | 14 | 19 % |

- **Der Anfang bleibt schaffbar, der Rest wird hart:** Die Gegner sind im ersten Abschnitt bis zu 16 % stärker als an der Mustergruppe geeicht, ab dem zweiten 8 bis 55 %. Dort entscheidet, was man gepackt hat.
- **Keine geschenkten Kämpfe mehr:** Die Eichung durfte Gegner höchstens 2,5-mal so stark machen (`cal`). Einzelne Kämpfe im letzten Abschnitt stießen daran und waren bis zu einem Drittel schwächer als vorgesehen, vor allem auf Stufe 9 und 10. Die Grenze liegt jetzt bei 4,5, in den geprüften Stufen erreicht sie kein Kampf.
- **Niemand bleibt stecken:** Jede verlorene Expedition bringt Beute, Gold und Training. Bei 30 % Erfolg sind es im Mittel drei bis vier Anläufe je Stufe, im schlechtesten Fall 20.
- **Einschätzung auf der Karte, jetzt vier Worte:** „Gut machbar“ nur noch für deutlich überlegene Trupps, „Fordernd“ (50 % mit Plan, 19 % ohne), „Schwer“ (32 / 16 %) und „Sehr schwer“ (13 / 2 %).
- Nebenbei behoben: Nach der harten Stelle (Stufe 5, 15 …) stand über dem Sieg „Gebiet befreit“. Das steht jetzt nur noch beim Gebiets-Boss.
- **Stufen 3 und 4 unverändert:** Sie sind schon sehr schwer, der Testspieler schafft dort 3 bis 5 % der Anläufe. Er ist dort aber schwächer gerüstet als die Mustergruppe, die Zahl ist nur eine Richtung.
- **Ab Stufe 21** gilt noch die alte Rechnung ohne feste Gegner. Sie kommt mit den Paketen der Gebiete dran.
- **Nachtrag vom 24.12.:** Diese Zahlen waren falsch gemessen, das Spiel war viel leichter. Berichtigt mit 0.9.118, siehe „Paket R1“.
- **Grenze:** Der Testspieler prüft bis zu sechs Aufstellungen im Voraus. Das kann ein Mensch nicht, für ihn ist es noch etwas schwerer.

### Paket R1: Begegnungen, gebaut und gemessen (Version 0.9.118)
Gebaut nach dem Feinkonzept darunter. Hier steht, was anders geworden ist und was die Messung ergab.

**Geänderte Angebote** (damit beide Angebote einer Figur etwas wert sind)

| Figur | Geändert |
|---|---|
| Der Lichterreigen | hieß „Glühwürmchen-Reigen“, der Name war für die Karte zu lang |
| Der Honigbaum, der Steinschleifer | Ein Stern bringt zusätzlich 3 Sternfunken. |
| Der Wunschbrunnen | Das gewünschte Fundstück hat ab Stufe 9 schon zwei Sterne. |
| Der Pilzkreis | Gelingt in drei von vier Fällen (statt zwei von drei). Hineintreten bringt +30 % Leben (statt 20 %). Steht erst im zweiten Abschnitt, vorher hat man oft noch kein Fundstück. |
| Der Spiegelsee | Das Spiegelbild hat einen Stern mehr, dazu 3 Sternfunken. |
| Die Tauschhändlerin | Das eingetauschte Fundstück hat einen Stern mehr, dazu 5 statt 3 Sternfunken. Der Nachlass gilt bis zum Ende der Expedition. |
| Der Steinschleifer | Der Kristall lädt 3 statt 2 Sekunden schneller. Steht erst im zweiten Abschnitt. |
| Der alte Schacht | Das Glanzstück kostet kein Herz mehr. Erz bringt 4 statt 6 Sternfunken. |

**Segen und Training** (nur auf Karten mit Figuren)

| | vorher | jetzt | erspart im Lauf so viele Herzen (Stufe 10 / 20) |
|---|---|---|---|
| Eichenkraft | +20 % Leben | gleich | 2,1 / 1,1 |
| Funkenklinge | +15 % Angriff | +40 % | 1,7 / 1,6 |
| Flinke Pfoten | +15 % Tempo | +40 % | 1,7 / 1,2 |
| Sternenstaub | +35 Mana zu Beginn | volle Mana zu Beginn, dazu +30 Mana nach jeder Fähigkeit | 2,3 / 1,5 |
| Rindenhaut | +12 Rüstung | +22 | 3,3 / 2,2 |
| Glücksfund | +2 Sternfunken je Sieg | gleich | 3,1 / 3,6 |
| Training am Lagerfeuer | +8 % Angriff | +10 % Angriff und Leben | 1,9 / 1,5 |

**Wert der Angebote** (ersparte Herzen, wenn man das Angebot an beiden Begegnungen bekommt; auf echten Karten, 32 Läufe je Zeile, ±0,5)
- Stufe 10: Fundstück aus dem Korb 3,0 · Schuhe flicken 3,3 · Wachs 2,3 · Fundstück wünschen 3,3 · Segen 3,2 · Held 2,5 · Funkenglas 3,2 · Moos 2,3. Pilzkreis (nur einmal, im zweiten Abschnitt) 0,6 und 1,6.
- Stufe 20: Spiegelsee 0,2 und 1,3 · Tauschen 0,6, Handeln 2,4 · Segen 2,6 · Ruf des Sieges 4,3 mit drei Siegen, deshalb zurück auf zwei · Schleifen 0,8, Polieren 1,1 (nur einmal) · Glanzstück 0,8 (±1,1), Erz 2,3 mit 5 Sternfunken, deshalb 4. Spiegelsee und Tauschen haben danach noch Sternfunken dazubekommen.
- **Bleibt schwächer:** die Angebote der Grotte, die ein Fundstück verändern. Auf Stufe 20 steckt mehr Stärke in Ausrüstung und Helden als in einem einzelnen Stück. Das gehört zum Paket „Mehr Vielfalt im Kampf“ (IDEEN.md).

**Auf der Karte** (je Weg, 1.650 Karten): 8,2 Kämpfe, 2,0 Begegnungen, 1,8 Lagerfeuer und Händler.

#### Neu geeicht – und ein Fehler in meinen alten Zahlen
- **Der Fehler:** Das Messwerkzeug hat für benachbarte Startwerte fast denselben Zufall benutzt. Auf den Stufen 5 und 8 bis 11 hatte dadurch jede gemessene Expedition nur vier Kämpfe statt acht. Segen, Training, Rast und Heiltee waren gar nicht dabei. Die Angabe „höchstens jede dritte Expedition“ aus 0.9.116 war deshalb falsch.
- **Nachgemessen auf echten Karten:** Version 0.9.117 schaffte ein guter Packer in 75 bis 100 % der Läufe, im Mittel in 85 %.
- **Jetzt geeicht** auf echten Karten des Spiels, der Weg Ebene für Ebene gewählt, mit allem, was ein Spieler bekommt (16 Spieler, 14 Karten je Stufe, 48 Läufe je Stufe mit Plan und 32 ohne, ±7 Punkte):

| Stufe | 0.9.117, guter Packer | 0.9.118, guter Packer | 0.9.118, ohne Plan |
|---|---|---|---|
| 5 | 94 % | 27 % | 16 % |
| 6 | 88 % | 29 % | 22 % |
| 7 | 75 % | 25 % | 12 % |
| 8 | 81 % | 31 % | 9 % |
| 9 | 75 % | 27 % | 12 % |
| 10 | 75 % | 21 % | 0 % |
| 11 | 100 % | 29 % | 12 % |
| 12 | 75 % | 31 % | 6 % |
| 13 | 88 % | 27 % | 3 % |
| 14 | 81 % | 27 % | 9 % |
| 15 | 81 % | 21 % | 9 % |
| 16 | 94 % | 29 % | 3 % |
| 17 | 88 % | 31 % | 0 % |
| 18 | 94 % | 33 % | 0 % |
| 19 | 88 % | 27 % | 3 % |
| 20 | 81 % | 21 % | 3 % |

Mittel: 85 % / 27 % / 7 %. 16, 48 und 32 Läufe je Zeile; bei 48 Läufen liegt der wahre Wert meist innerhalb von ±7 Punkten.

- **Wo man verliert:** Auftakt 0,1 Niederlagen je Lauf, Abschnitt 1 etwa 1,1, Abschnitt 2 etwa 1,8, Abschnitt 3 etwa 1,4. Jeder Abschnitt fordert, keiner ist eine Mauer vor der ersten Entscheidung.
- **Packen entscheidet:** Mit Plan schafft man etwa viermal so viele Expeditionen wie ohne.
- **Ab Stufe 21** ein fester Zuschlag (`AG.PACK.AFTER`): im dritten Gebiet an den Stufen 21 bis 23 gemessen (ein guter Packer schafft dort 34 bis 50 %, vorher 94 bis 100 %), danach nur so viel, dass nichts leichter wird. Jedes Gebiet bekommt mit seinem Paket eine eigene Eichung.
- **Laufende Expeditionen** behalten Karte, Segen und Gegnerstärke von vorher.
- **Mitgeliefert (Hinweis des Nutzers mit Bild vom 24.12.):** Bei sechs verschiedenen Helden schoben sich die Synergie-Schilder im Kampf in drei Reihen unter die Medaillons des Rucksacks. Jetzt sind es höchstens zwei gleich breite Reihen (nachgemessen für alle 847 Gruppen aus einem bis sechs Helden).
- **Grenze:** Der Testspieler prüft bis zu sechs Aufstellungen im Voraus und packt sehr gut. Für einen Menschen ist es eher noch schwerer.

### Paket V im Feinen: Mehr Vielfalt im Flüsterwald (Skizzen 36 bis 40; V1 gebaut in 0.9.119, V2 und V3 noch nicht)
Zwei Wünsche des Nutzers vom 24.12.: „Aktuell fühlen sich die Kämpfe noch recht eintönig an … bei oaken Tower hat man ein Unzahl an items die man miteinander kombinieren dann usw.“ und „blöd ist's halt wenn dadurch erst relativ spät die ganze Vielfalt des Spiels freigeschaltet ist“. Das Konzept hat er mit „Ja mach mal“ freigegeben, den Bau von V1 mit „Ja schick mir den Prompt und fang schon mal an“. Was beim Bau anders wurde, steht unter „V1 gebaut“.

**In fünf Sätzen**
1. Jedes Waldfundstück gehört zu einer von fünf Familien: Jagd, Dorn, Pilz, Mond oder Blüte.
2. Berühren sich Verwandte im Rucksack, wirkt jeder von beiden 25 % stärker.
3. Viele neue Funde lösen etwas aus („wenn …, dann …“), und die Auslöser greifen ineinander.
4. Nach jedem Sieg wählst du eins von drei Fundstücken, eins davon passt immer zu dem, was du schon hast.
5. Nach jeder Expedition kommt etwas Neues dazu, auch nach einer verlorenen, und nach zehn Expeditionen ist im Wald alles offen.

**Warum es heute eintönig ist (nachgezählt):** Vor dem letzten Kampf liegen nur 4 bis 6 Fundstücke im Rucksack. 9 der 14 normalen Waldfunde ändern nur eine Zahl. Je Kampf lösen die Funde 0- bis 7-mal etwas Sichtbares aus.

#### Regeln
- Wie bisher wirkt ein Fundstück nur für die Träger der Stücke, die es berührt.
- Jeder berührte Verwandte macht es 25 % stärker. Eine goldene Lasche verbindet die beiden, das Infofeld nennt die Zahl (Skizze 37).
- Am Anfang jeder Kette steht ein Held: ein Treffer, eine Fähigkeit, ein Schild, eine Heilung. Fundstücke kämpfen nie selbst.
- Ein Auslöser kann keinen gleichartigen Auslöser starten (Bienen heilen nicht, Gift löst keinen Treffer aus). So entsteht keine Endlosschleife.
- **Gift** ist das einzige neue Wort: Schaden jede Sekunde bis zum Ende des Kampfes, mehrere Vergiftungen zählen zusammen.
- Jede Familie hat Farbe und Zeichen, damit man sie nicht nur an der Farbe erkennt.

#### Die Funde
Neu sind 13 normale, 4 Glanzstücke und 3 Rezepte. Zusammen sind es 27 normale, 6 Glanzstücke und 7 Rezepte (heute 14, 2 und 4). Zahlen für einen Stern, vor dem Ausgleich.

| Familie | schon da | neu | Glanzstück |
|---|---|---|---|
| **Jagd** (rotorange, Pfote): schneller und härter, je länger der Kampf dauert | Wetzstein, Eschenzweig, Wolfsfährte, Jagdhorn | **Bärenkralle:** jeder kritische Treffer +12 % Angriff bis zum Kampfende (höchstens 20-mal). **Natternzahn:** kritische Treffer vergiften (25 % Angriff je Sekunde) | **Leitwolf** (neu): je besiegtem Gegner +20 % Angriff, +10 % Tempo |
| **Dorn** (grün, Dornblatt): einstecken und zurückgeben | Rindenstück, Runenstein, Dornenranke, Moosherz | **Klettenkranz:** jeder erlittene Treffer +1 Rüstung (höchstens 30-mal). **Schlehenzweig:** ein Schild trifft den nächsten Gegner mit seiner Stärke | **Urwurzel** (neu): zurückgeworfener Schaden trifft auch die Gegner daneben, halb so stark |
| **Pilz** (violett, Pilz): Gift | Leuchtpilz | **Fliegenpilz:** Treffer vergiften (8 % Angriff je Sekunde). **Nebelmorchel:** jede Fähigkeit vergiftet alle Gegner (10 %). **Sporenbeutel:** fällt ein vergifteter Gegner, springt 60 % seines Gifts auf zwei andere. **Hexenröhrling:** Gift heilt seine Träger um 50 % des Schadens | **Krötenkrone** (neu): Gift zählt doppelt |
| **Mond** (blau, Sichel): Fähigkeiten | Mondsplitter, Glühwürmchenglas, Wächterauge | **Irrlicht:** jede Fähigkeit trifft drei Gegner zusätzlich (320 % Angriff). **Morgentau:** jede Fähigkeit gibt den anderen Trägern 25 Mana | **Vollmond** (neu): Fähigkeiten wirken doppelt |
| **Blüte** (gold, Blüte): Heilung, die auch angreift | Honigwabe, Keimling | **Bienenkorb:** jede Heilung schickt Bienen (50 % davon als Schaden). **Wachssiegel:** Heilung über das volle Leben hinaus wird zum Schild (höchstens das halbe Leben). **Löwenzahn:** jede Fähigkeit heilt alle Träger um 6 % | Bernsteintropfen |

- Ohne Familie bleibt der **Feenstaub** (Glanzstück).
- **Rezepte:** Reißzahn (Jagd), Dornenrinde (Dorn), Mondlaterne (Mond) und Honigpilz (Pilz und Blüte) gibt es schon. Neu sind drei Brücken, die für beide Familien zählen: **Giftpfeil** (Fliegenpilz + Eschenzweig), **Stachelwabe** (Dornenranke + Bienenkorb), **Sternenhorn** (Jagdhorn + Morgentau). Das Spiel verrät sie nicht.
- Beispiel für eine Kette: Lyra wirkt ihre Fähigkeit → Löwenzahn heilt alle Träger → der Bienenkorb schickt für jede Heilung Bienen los → was zu viel geheilt wurde, macht das Wachssiegel zum Schild → der Schlehenzweig trifft damit den nächsten Gegner.

#### Eins von drei (Skizze 36)
- Nach jedem gewonnenen Kampf, kostenlos. Einer der drei Funde ist immer ein Verwandter von etwas im Rucksack.
- Das gewählte Stück liegt danach im Angebot, bis es eingepackt wird. „Rucksack“ zeigt vorher, ob es passt.
- Der Fundstück-Platz im Laden bleibt (2 Sternfunken).
- Nach dem ersten gewonnenen Elitekampf wählt man stattdessen ein Glanzstück, jetzt auch im Wald.
- Durchgerechnet mit 20.000 Expeditionen, vor dem letzten Kampf:

| | Funde gesammelt | aus der Hauptfamilie | mindestens fünf Verwandte |
|---|---|---|---|
| mit Plan | 8,5 | 6,6 | 86 % der Expeditionen |
| mit Plan, aber ohne die Regel „eins passt immer“ | – | 4,4 | 47 % |
| ohne Plan | 9,6 | 3,2 | 17 % |

- Die Regel sorgt also dafür, dass ein Plan fast immer aufgeht. Wer keinen hat, bekommt mehr Stücke, aber nichts, was zusammenpasst.
- Größere Rucksäcke braucht es nicht: Durch Verschmelzen belegen die Funde im Schnitt 6 Felder.

#### Freischalten: nach jeder Expedition etwas Neues (Skizze 39)
Heute hängt fast jede Regel an einer Stufe, und die Stufen sind schwer. Nachgerechnet, wie viele Expeditionen es bis dahin mindestens braucht (guter Packer: 27 % gewonnen, mittlerer Spieler: 15 %):

| Neu nach Expedition | Was | heute, guter Packer | heute, mittlerer Spieler |
|---|---|---|---|
| 1 | Rucksack | 1 | 1 |
| 2 | Fundstücke der Familien Jagd und Dorn, eins von drei | 5 | 6 |
| 3 | Verschmelzen und Seitentasche | 20 | 33 |
| 4 | Familie Blüte | neu | neu |
| 5 | Rezepte | 46 | 80 |
| 6 | Familie Mond | neu | neu |
| 7 | Glanzstück-Wahl | 53 | 93 |
| 8 | Familie Pilz | neu | neu |
| 9 | Sternfelder | 31 | 53 |
| 10 | Vereinen | 12 | 20 |

- **Es zählt jede Expedition, auch eine verlorene.** Wer an einer schweren Stufe hängt, bekommt trotzdem etwas Neues zum Ausprobieren. Gezählt werden nur Expeditionen mit mindestens einem gewonnenen Kampf, damit sofortiges Abbrechen nichts bringt.
- Höchstens eine Karte je Expedition, mit Bild und einem Satz. Das ersetzt die Regel „zwei Stufen Abstand zwischen zwei Rucksack-Regeln“ aus dem Fahrplan.
- Was zu den Gegnern gehört, bleibt an den Stufen: Kampfpläne 3, Großangriffe 4, Gelände 6, Aufgaben 7. Die Begegnungen rücken von 5 auf 3.
- Dorf und Grotte rücken ebenfalls vor (Paket V3): Dorfkasse 8 → 6, Aufladen 14 → 11, Tagesprüfung 17 → 12, Runen 19 → 13, Braukessel 21 → 14, Gildenaufträge 31 → 16. Schmiede 3, Sattlerei 4, Sternwarte 11 und Werkstatt 13 bleiben, die Alchemiehütte rückt von 6 auf 5.
- **Bestehende Spielstände:** Wer Stufe 5 erreicht hat, bekommt im Wald alles sofort. Niemand verliert etwas.

#### Andere Kämpfe (Paket V2, Skizze 40)
Beides steht als gewollt im Ideen-Speicher. Die Zahlen werden erst vor dem Bau von V2 gemessen.
- **Gelände im Wald**, in etwa jedem dritten Kampf, höchstens zwei Arten zugleich. Es liegt schon bei der Aufstellung da und gilt für beide Seiten:
  - **Umgestürzter Baum:** sperrt zwei Felder, alle müssen herum. So entsteht ein Engpass.
  - **Mondlicht:** Wer darauf steht, lädt Mana doppelt so schnell.
  - **Dornenhecke:** Wer hindurchgeht, nimmt Schaden und wird langsamer.
- **Aufgaben**, etwa eine je Expedition, mit eigener Belohnung: einen Dieb erwischen, bevor er flieht; eine Zeit lang durchhalten; einen Wanderer beschützen. Scheitert nur die Aufgabe, geht die Belohnung verloren, sonst nichts.

#### Gemessen in einer Kopie des Spiels
Boss der Stufe 10, alle Aufbauten mit derselben Ausrüstung. Die Zahl sagt, wie stark der Boss sein darf, damit man ihn noch schlägt (1,0 = heute, ganz ohne Funde 0,73).

| Aufbau | ohne Verwandten-Regel | mit Verwandten-Regel |
|---|---|---|
| Jagd | 1,66 | 2,11 |
| Dorn | 1,80 | 2,13 |
| Pilz | 1,85 | 1,91 |
| Mond | 1,88 | 1,85 bis 2,11 |
| Blüte | 1,89 | 2,30 |
| acht zufällige Mischungen, bestmöglich gepackt | – | 1,22 bis 2,02, im Schnitt 1,56 |
| gute Aufbauten von heute | 1,11 / 1,22 / 1,57 | – |

- Je Kampf lösen die Funde jetzt 20- bis 110-mal etwas aus, heute 0- bis 7-mal.
- Jede Familie ist für sich ein guter Weg, und ein klarer Plan schlägt eine zufällige Mischung um etwa ein Drittel.
- **Alle Stufen von 2 bis 20 werden danach neu eingestellt.** Ziel: Mit gutem Rucksack mindestens so schwer wie heute (höchstens jede dritte Expedition gelingt), ohne Plan höchstens halb so oft.

#### Bedenken und wie ich sie löse
- **Dorn wird zu stark**, wenn neun Funde auf wenigen Trägern liegen (3,24). Das gleiche ich beim Bau aus.
- **Der Bernsteintropfen ist fast überall das beste Glanzstück.** Er wird umgebaut, sodass er in der Blüte glänzt und nicht in jedem Rucksack.
- **Zu viel los im Kampf:** Gift zeigt sich nur als violetter Teil des Lebensbalkens und mit ein paar Blasen (Skizze 38), ohne eigene Zahl. Bienen und Irrlichter fliegen gebündelt. Die Bildrate wird auf dem iPhone-Maß gemessen.
- **Jagd-Kämpfe sind nach etwa 8 Sekunden vorbei**, die Wirkungen zum Aufbauen kommen dann kaum zum Tragen. Mit den neu eingestellten Gegnern dauern sie länger; das wird nachgemessen.
- **Zu viel Text:** Jeder Fund hat höchstens zwei kurze Zeilen, die Familie steht als Zeichen am Stück.

#### V1 gebaut (Version 0.9.119)
**Festgelegt beim Bau** (stand so nicht im Konzept):
- Der Zähler der gewerteten Expeditionen läuft auch nach der zehnten weiter.
- **Keins von den dreien:** Wer nichts nehmen will, bekommt 1 Sternfunken. Ein zweites Antippen hebt die Auswahl auf. Bei der Glanzstück-Wahl gibt es kein „Keins“.
- Hat man noch kein Fundstück, kommen die drei aus drei verschiedenen Familien. Sonst ist eins davon immer verwandt mit dem, was man schon hat. Wanderer und Tauschhändlerin bieten nach derselben Regel an.
- Ist im Angebot kein Platz für das gewählte Stück, weicht ein Stück Ausrüstung und kommt danach zurück.
- **Kristallgrotte:** Auch dort gibt es nach jedem Sieg eins von drei. Ihre Funde bekommen erst mit V3 Familien. Die Glanzstücke der Grotte sind ab Stufe 14 dabei.
- Die Karten der Gebäude (Schmiede, Sattlerei, Alchemiehütte, Dorfkasse) warten nicht hinter den Karten des Waldes: Der Reiter „Dorf“ zeigt einen roten Punkt, die Karte kommt beim Betreten des Dorfs.
- Die Karte „Familien“ zeigt der Laden, sobald zwei Verwandte beisammen sind.
- Prozentwerte ab 10 % stehen gerundet da.
- „Treffer vergiften“ zählt alle Treffer. Die Urwurzel trifft die Gegner neben dem Angreifer. Der violette Teil des Lebensbalkens zeigt, was das Gift in den nächsten drei Sekunden nimmt. Rezepte aus zwei Familien tragen beide Zeichen.
- **Laufende Expeditionen** aus älteren Versionen enden nach ihren alten Regeln (kein eins von drei, Gegner nach der alten Tabelle `PLAN_K.tune118`).

**Zähere Gegner, dafür mit weniger Wucht** (`PLAN_K.tough`): Mit den neuen Funden wächst der Schaden der Helden viel stärker als ihr Leben. Gegner, die einfach nur mit einem Faktor stärker werden, fallen dann in Sekunden oder töten in Sekunden: Im letzten Abschnitt des Waldes war die Hälfte der Siege nach 8 Sekunden vorbei. Seitdem hält ein Gegner umso mehr aus und schlägt umso sanfter zu, je stärker er eingestellt ist (Leben × k, Angriff ÷ k, k = Faktor der Tabelle hoch 0,5 im Wald, hoch 0,2 in der Grotte). Die Schwierigkeit bleibt gleich, der Kampf dauert länger. Laufende ältere Expeditionen und die Gebiete ab Stufe 21 sind davon nicht betroffen.

**Werte nach dem Ausgleich** (ein Stern, abweichend von der Tabelle im Konzept):
| Fund | Konzept | gebaut |
|---|---|---|
| Natternzahn | 25 % Angriff je Sekunde | 30 % |
| Klettenkranz, Bärenkralle, Leitwolf | – | wie im Konzept |
| Dornenranke | – | wirft 40 % zurück |
| Schlehenzweig | volle Schildstärke | 80 % |
| Urwurzel | halb so stark | 40 % |
| Fliegenpilz, Giftpfeil | 8 % | 11 % |
| Nebelmorchel | 10 % | 15 % |
| Hexenröhrling | 50 % des Schadens | dazu eine Grenze: höchstens 3 % Leben je Sekunde und Stern. Gift wächst ohne Ende, ohne Grenze war man irgendwann unbesiegbar |
| Irrlicht | 320 % Angriff | 500 % |
| Morgentau | 25 Mana | 35 Mana |
| Honigwabe | – | Heilung wirkt 25 % stärker |
| Leuchtpilz, Honigpilz | – | heilen 1 % Leben je Sekunde |
| Bienenkorb | 50 % | 40 % |
| Wachssiegel | höchstens das halbe Leben | höchstens 30 % des Lebens |
| Löwenzahn | 6 % | 4 % |
| Bernsteintropfen | – | steht mit 30 % Leben auf, je Verwandtem 20 % mehr |

**Familien im Vergleich** (Boss der Stufe 10, alle mit derselben Ausrüstung; so viel stärker als die Eichung dürfen die Gegner sein, damit man noch gewinnt; Mittel aus drei Suchläufen je Familie, mit der Zähigkeit oben. Bei der Jagd kam danach noch eine kleine Änderung an der Bärenkralle dazu):
| Familie | früh im Lauf (meist ein bis zwei Sterne) | spät im Lauf (zwei bis drei Sterne) |
|---|---|---|
| Jagd | 3,1 bis 3,7 | 4,5 |
| Dorn | 3,0 | 4,2 |
| Pilz | 2,7 | 4,2 |
| Mond | 2,6 | 5,1 |
| Blüte | 2,5 | 5,0 |

Früh ist die Jagd die einfachste und stärkste Familie, spät ziehen Mond und Blüte vorbei. Das darf so sein: Es gibt keinen Weg, der immer der beste ist.

**Schwierigkeit** (ganze Expeditionen auf echten Karten, je Stufe 32 bis 48 mit gutem Rucksack und 16 ohne Plan; so viele gelingen):
| Stufe | 0.9.118, gut gepackt | 0.9.119, gut gepackt | 0.9.119, ohne Plan |
|---|---|---|---|
| 2 | 100 % | 56 % | 38 % |
| 3 | 47 % | 38 % | 19 % |
| 4 | 31 % | 28 % | 0 % |
| 5 bis 9 | Stufen 5 bis 20: 21 bis 33 %, im Schnitt 27 % | 31 / 31 / 21 / 21 / 34 % | im Schnitt 1 % |
| 10 (Boss) | 21 % | 19 % | 0 % |
| 11 bis 19 | siehe oben | 28 / 19 / 31 / 31 / 21 / 22 / 28 / 28 / 28 % | im Schnitt 5 % |
| 20 (Boss) | 21 % | 19 % | 12 % |

- Bei 32 bis 48 Expeditionen je Stufe schwankt eine einzelne Zahl um etwa 8 Punkte.
- **Stufe 2** verlor vorher niemand. Seit 0.9.119 fordert auch sie (`PACK.EARLY`), weil man dort schon packen und wählen kann.
- **Keine Stufe von 5 bis 20 liegt unter der Tabelle der 0.9.118.**
- **Ab Stufe 21** hätten die zusätzlichen Funde das Spiel leichter gemacht (Stufe 21: 19 → 62 %, Stufe 24: 31 → 50 %). Der Zuschlag `PACK.AFTER` ist deshalb höher: jetzt 19 und 25 %. Die Gebiete ab Stufe 31 sind im selben Verhältnis mitgezogen, dort ist nichts gemessen.
- **Kampfdauer im Wald, letzter Abschnitt:** im Schnitt 18 Sekunden Spielzeit, wie in 0.9.118 (19). Mit den neuen Funden, aber ohne die zäheren Gegner, wären es 9 gewesen.
- Die Einschätzung auf der Gebietskarte passt noch: Wo „Schwer“ steht, gelangen 35 % im Wald und 28 % in der Grotte, bei „Sehr schwer“ 21 und 12 %.

**Nebenbei behoben:** Das Siegfenster war nach rechts verschoben, wenn es vier Belohnungen zugleich gab, und lange Kampfnamen schauten hinter dem Band „Sieg!“ hervor.

#### Pakete
| Paket | Inhalt | brauche ich vom Nutzer |
|---|---|---|
| V1 | fünf Familien mit allen Funden und Rezepten, eins von drei, Glanzstück-Wahl im Wald, neuer Freischalt-Plan im Wald, Kodex, Anzeige im Laden, im Kampf und in der Bilanz, Stufen 2 bis 20 neu einstellen | ein Sammelbild mit 20 Funden (5 × 4) |
| V2 | Gelände und Aufgaben im Wald | ein Sammelbild mit dem Gelände |
| V3 | Dorf und Grotte früher, Familien für den Schatz der Grotte | ein Sammelbild |

Empfehlung: erst V1, dann spielt der Nutzer damit. Gefällt es, folgen V2 und V3, danach Runen (R2) und Aschewacht, die dann gleich mit Familien gebaut werden.

#### Skizzen
| Nr. | Zeigt |
|---|---|
| 36 | Nach dem Sieg: eins von drei, mit Familie |
| 37 | Rucksack mit Familien: Zeichen am Stück, goldene Laschen zwischen Verwandten |
| 38 | Kampf: Gift im Lebensbalken, Bienen |
| 39 | Freischalt-Plan des Waldes, neu gegen heute |
| 40 | Gelände: umgestürzter Baum, Mondlicht, Dornenhecke |

In den Skizzen sind die neuen Funde und das Gelände nur Platzhalter.

### Paket H im Feinen: Die Kristallgrotte mit großem Schatz (Skizzen 77 bis 82; Vorschlag und OK vom 29.12.2026, gebaut mit Version 0.9.154)
**Anlass:** „Ja arbeite den Vorschlag für die Kristallgrotte aus“ auf meine Empfehlung, dass die Grotte nach dem Wald ein Rückschritt ist: Vor Stufe 11 liegen 78 verschiedene Funde im Angebot, auf Stufe 11 noch 6, ab Stufe 18 dann 16, alle ein Feld groß, ohne Familien, mit 4 Rezepten. Die Aschewacht bietet dieselben Stücke an.

**Grundsatz (24.12.):** Tiefe kommt aus Stücken, nicht aus neuen Regeln. In der Grotte gelten genau die Regeln des Waldes: Rucksack wächst bis 6×6, fünf Angebote, eins von drei nach jedem Sieg, Leitstück vor dem ersten Kampf, Formen, Familien, Verschmelzen, Rezepte, Tafel „Welches Stück wozu?“. **Das Aufladen der Kristalle fällt weg**, mit ihm die 24 alten Kristallstücke und die Freischaltung auf Stufe 14.

**Fünf Familien in jedem Gebiet.** Jagd, Mond und Pilz kommen mit in die Tiefe. Dorn und Blüte bleiben im Wald (in einer Höhle wächst nichts). Neu:
- **Kristall** (türkis, Edelstein): legt los, wenn ein Held einen Schild bekommt. Gibt Schilde und wirft Splitter (Schaden nach der Stärke des Schilds, gerechnet höchstens mit dem halben Leben des Helden).
- **Erz** (bronze, Amboss): legt los, wenn ein Held trifft. Bricht Rüstung, schlägt nach, betäubt kurz (derselbe Gegner höchstens alle 3 Sekunden).
So bleibt es bei fünf Zeichen auf der Tafel und der Überblick erhalten („Ich tu mich nämlich gerade auch schwer einen Überblick zu behalten über die ganzen items“). Spätere Gebiete nach demselben Muster: drei bekannte Familien kommen mit, zwei sind neu (Aschewacht: Glut, Frostpass: Frost).

**Der Schatz: 128 Stücke, 64 bekannt, 64 neu** (Wortlaut aller neuen Stücke in `skizzen/grotte/texte.js`, Werte in js/cave.js):
- **Kristall (10):** Echogeode, Kristallfee, Kristallmammut, Glasskorpion, Glasqualle, Prismalaterne, Kristallthron, Diamantkäfer, Kronleuchter, Geisterharfe
- **Erz (10):** Klopfgeist, Beißhacke, Eisennashorn, Donnerhammer, Magnetwicht, Erzwurm, Goldesel, Zahnradmaus, Wanderamboss, Maulwurfgraf
- **Brücken (14):** Splitterluchs, Steinadler, Spiegelkatze, Kristallkugel, Smaragdkröte, Kristallwidder, Kristallschwan, Meteor, Pilzkrabbe, Rostschnecke, Uhrwerkfalke, Sternenlore, Quecksilbergeist, Panzerassel
- **Einzelgänger (6, dazu die 8 aus dem Wald):** Grubenlaterne, Einsiedlerkrebs, Höhlenkrake, Sternmull, Siebenschläfer, Drachenei (schlüpft nach vier Siegen: Kristalldrache)
- **Leitstücke (6, dazu 8 aus dem Wald):** Herz des Berges, Zwergenkönig, Spiegelkönigin, Runenschmied, Goldene Gans, Bodenlose Tasche
- **Rezepte (17, dazu 12 aus dem Wald):**
  - Glockengeist = Echogeode + Klopfgeist
  - Kristallnixe = Kristallfee + Glasqualle
  - Glasnatter = Glasskorpion + Natternzahn
  - Bohrkäfer = Beißhacke + Zahnradmaus
  - Donnerbüffel = Eisennashorn + Donnerhammer
  - Diamantbär = Kristallmammut + Diamantkäfer
  - Orakel = Kristallkugel + Glühwürmchenglas
  - Goldphönix = Steinadler + Phönixfeder
  - Froschkönig = Smaragdkröte + Sporenbeutel
  - Säuredrache = Rostschnecke + Giftphiole
  - Sternenzug = Sternenlore + Sternensand
  - Schwanenkönigin = Kristallschwan + Seelenfalter
  - Uhrwerkeule = Uhrwerkfalke + Zauberkauz
  - Goldenes Vlies = Kristallwidder + Wetzstein
  - Kometendrache = Meteor + Irrlicht
  - Geisterkapelle = Geisterharfe + Jagdhorn
  - Säbelzahntiger = Splitterluchs + Bärenkralle

**Freischaltung:** Auf Stufe 11 sofort alles Bekannte und die Grundstücke beider neuer Familien, danach etwa zehn neue je gewerteter Expedition, alles bis etwa Stufe 15. Ab Stufe 21 gilt dieser Schatz weiter, bis das nächste Gebiet seinen eigenen hat.

**Ohne Igel:** ab der Grotte keine Führung mehr. Beim Eintritt einmal eine Karte, die die beiden neuen Familien nennt.

**Gemessen in der Probe (Stufe 15 bis 18, Test-Spieler mit Beute, Training und Gebäuden):**
- 24 Expeditionen mit dem ganzen Schatz (Stufe 16): 90 verschiedene Stücke lagen am Ende im Rucksack, zwei Rucksäcke teilen im Schnitt 11 % ihrer Stücke, höchstens die Hälfte. Am häufigsten: Einsiedlerkrebs und Echogeode in 13 von 24. Kampfdauer im Schnitt 30 Sekunden.
- Jedes Stück einzeln in 20 fertige Rucksäcke gelegt: neue im Schnitt so stark wie die bekannten (−0,04 gegen −0,07), keins tot.
- Die 15 Wege aus einer oder zwei Familien liegen noch zwischen ×0,53 (Mond und Erz) und ×1,98 (Pilz und Kristall). Kristall ist noch zu stark, Erz und Mond zu schwach, und manche Wege sind nach 5 Sekunden fertig.

**Beim Bau zu tun:**
1. (Erledigt, Werte unten.) Wege bis auf ein Drittel angleichen, Kämpfe 30 bis 45 Sekunden (wie Paket G6). Glockengeist ist zu stark; Höhlenkrake, Kristallmammut und Drachenei sind zu schwach.
2. Stufen 11 bis 20 neu eichen, schwer: ab Stufe 11 höchstens jede dritte Expedition für einen guten Packer, Boss höchstens jede vierte, ohne Plan höchstens halb so oft. Ganze Spieler, die oft verlieren, echte Karten. Mustergruppe der Grotte mit neuen Stücken packen. Stufen ab 21 nachmessen.
3. Begegnungen Steinschleifer und Schacht brauchen neue Angebote (hingen am Aufladen).
4. Laufende Expeditionen in der Grotte dürfen nicht kaputtgehen: Alte Kristalle bleiben darin bis zum Ende nutzbar oder werden zum vollen Preis zurückgegeben.
5. Kodex (Album der Grotte), Bilanz, Wahl nach dem Kampf, Kampfleiste, „Was fehlt“ für die neuen Wirkungen; Sätze mit doppeltem Wort glätten (Kronleuchter, Froschkönig).
6. 64 Bilder: vier Sammelbilder zu je 16.

Alles davon ist erledigt.

**Die Bilder (vier Sammelbilder vom Nutzer, 29.12.2026):** liegen als `art/raw/items_x1.webp` bis `items_x4.webp`, `tools/build_items.py` schneidet sie aus. Was dabei angepasst wurde:
- Kristallthron, Erzwurm und Sternenzug wirkten in drei Feldern untereinander winzig. Sie liegen jetzt als Winkel im Rucksack (weiter drei Felder, gleicher Preis) und sind dadurch bis zu doppelt so groß zu sehen.
- Goldesel, Splitterluchs und Kristallwidder stehen gerade, obwohl ihr Feld breiter als hoch ist. Kronleuchter, Thron und Zug werden nie schräg gelegt (`GERADE` in tools/build_fit.py). Dieselbe Regel hilft zwei Waldstücken: Jagdhorn und Seelenfalter lagen bisher klein und gekippt in ihrem breiten Feld, jetzt füllen sie es aus.
- Der Rauch des Sternenzugs ist gekürzt, lose Sterne um den Kometendrachen und gemalte Lichthöfe sind entfernt (sie wären als heller Rand zu sehen gewesen).

**Schwierigkeit, wie sie jetzt eingestellt ist (gemessen 29.12.2026):** immer ganze Expeditionen auf echten Karten, mit Spielern, die oft verlieren und dabei mitwachsen (Beute, Training, Häuser, Aufstieg in der Sternwarte, sechster Held).
- **Stufen 11 bis 20** (je 32 gute Packer): Stufe 11 34 %, 12 25 %, 13 22 %, 14 25 %, 15 19 %, 16 16 %, 17 25 %, 18 19 %, 19 9 %, Boss auf Stufe 20 9 %. Danach auf Stufe 11 die letzten Kämpfe noch angezogen. Ohne Plan (Stufen 11, 14, 17, 20) gelingt keine einzige.
- **Ab Stufe 21** hat jedes Gebiet jetzt seine eigene Zeile (`AG.PACK.AFTER`, vorher galt eine für alles ab Stufe 31). Je 16 Spieler: Stufe 21 25 %, 25 31 %, 30 19 %, 31 bis 40 im Schnitt 34 % (danach noch angezogen), 45 25 %, 50 19 %, 55 38 % und 60 38 bis 50 % (danach angezogen), 65 31 %, 70 25 %, 75 25 %, 80 19 %, 85 6 %, 90 31 %, 100 19 %. Eine einzelne Zahl schwankt um etwa 11 Punkte. Jedes Gebiet bekommt mit seinem eigenen Schatz später eine eigene Eichung.
- **Der Test-Spieler war ab Stufe 20 zu schwach gerechnet:** Er ließ niemanden aufsteigen und stellte nie einen sechsten Helden auf. Richtig wächst seine Kampfkraft von 15.800 (Stufe 20) auf 24.500 (Stufe 41), 29.200 (Stufe 65) und 37.000 (Stufe 95). Damit ist gemessen.
- **Einschätzung auf der Gebietskarte ab Stufe 21:** Sie kam bisher aus einer Probe mit Kämpfen und sagte mit dem neuen Zuschlag fast überall „Gut machbar“. Jetzt vergleicht sie wie auf den Stufen 3 bis 20 die Kampfkraft am Ende der Expedition mit einer festen, gemessenen Kurve (`AG.PACK.NEED`). Wer der Stufe gerade gewachsen ist, liest „Schwer“. Ein Spieler der Stufe 20 liest auf Stufe 25 „Sehr schwer“. Dauert unter 10 ms statt mehrerer Sekunden.
- **Laufende Expeditionen** ab Stufe 21 bekommen den neuen Zuschlag nur, wenn der erste Abschnitt noch nicht vorbei ist (nachgeprüft auf den Stufen 21, 30, 35, 65 und 95: Die Kämpfe sind dann genau so stark wie in einer neu begonnenen).

**Stärke der Wege, wie sie jetzt eingestellt ist (gemessen 29.12.2026, je Weg 16 fertige Rucksäcke auf den Stufen 14 und 18, 1 = Mittel aller Wege):**
- Alle 15 Wege liegen zwischen ×0,73 und ×1,28 (in der Probe ×0,53 bis ×1,98), jeder Wert schwankt um etwa 0,12: Erz 1,28 · Kristall und Erz 1,22 · Jagd und Pilz 1,21 · Pilz 1,16 · Pilz und Kristall 1,12 · Jagd und Erz 1,07 · Pilz und Erz 1,06 · Kristall 1,06 · Jagd 1,02 · Mond und Erz 1,00 · Jagd und Kristall 0,91 · Jagd und Mond 0,85 · Mond und Pilz 0,76 · Mond und Kristall 0,76 · Mond 0,73. Schwächer sind die Wege mit Mond, obwohl Mond angehoben wurde.
- **Kampfdauer:** in dieser Messung im Mittel 18 Sekunden, weil die Rucksäcke dort fertig gepackt sind. Reines Kristall kämpft am längsten (75 Sekunden), Jagd am kürzesten (8 bis 9). In ganzen Expeditionen dauern die Kämpfe im Mittel 20 bis 41 Sekunden.
- **Ein Schild wird höchstens halb so groß wie das Leben des Helden** (`AG.SHIELD_MAX`). Ohne diese Grenze wurden Rucksäcke mit viel Kristall unverwundbar. Das gilt überall im Spiel, auch im Wald, und steht in der Erklärung zum Wert „Leben“.
- **Auch der Wald ändert sich dadurch ein wenig:** Mond-Stücke sind dort etwas stärker (`AG.CHAIN_FAM` 1,3 → 1,45), Pilz-Stücke etwas schwächer (0,92 → 0,8). Auf den Stufen 4, 6, 8 und 10 gelingen damit 14 von 64 Expeditionen statt 16 von 64, es ist also nicht leichter geworden. An den Texten der 120 Waldstücke haben sich nur diese Zahlen geändert.

### Echte Zahlen im Infofeld (Wunsch vom 29.12.2026, Version 0.9.154)
**Wortlaut:** „Es gibt ja so Sachen wie wenn man zwei Gift Fundstücke nebeneinander hat verstärkt sich das um X Prozent. Das könnte man doch irgendwie gleich im tooltip anzeigen oder? Also nicht nebeneinander-> macht z.B. 5 Schaden pro Sekunde und wenn man dann ein zweites gift Teil daneben tut wir die Zahl grün und es sind z.B. 9 Schaden.“
- **Im Rucksack** steht im Satz die Zahl, die das Stück an genau dieser Stelle hat, mit allem, was der Rucksack beiträgt: Stücke derselben Familie daneben (je 15 %), Verstärker (Zauberspiegel, Hexenring), „öfter“ (Hexenbesen, Geisterköcher), Feenstaub, Leitstücke (Krötenkrone). Ist sie dadurch anders als allein, wird sie grün. Trifft „Für jedes anliegende Pilz-Stück 15 % stärker“ gerade zu, ist auch dieser Satz grün. Beispiel Giftphiole: allein 7,6 Schaden pro Sekunde, neben einem Pilz-Stück **8,8**, neben zweien **9,9**.
- **Beim Ziehen** ändert sich die Zahl schon, bevor man loslässt. **Beim Verschmelzen** stehen beide echten Zahlen da („24 statt 12“).
- **Stücke, die zählen** („für jedes Erz-Stück im Rucksack“), nennen ab zwei auch die Summe: „Jetzt sind es 96 % mehr Angriff.“
- **Nicht im Rucksack** (Angebot, Wahl nach dem Kampf, Kodex) bleibt es bei der Zahl des einzelnen Stücks. Im Kampf und auf dem Heldenblatt gilt dasselbe wie im Rucksack.
- Gerechnet in js/zahlen.js (`up` = verstärkt) aus dem Stand `AG.Expedition.findState`, Sätze in js/regel.js. Nachgemessen: jedes Stück mit und ohne Verstärkung, ein und drei Sterne, auf 393×852, 375×667 und 360×780 – alles passt ins Feld.

### Paket G: gebaut und gemessen (Version 0.9.122)
Gebaut nach dem Vorschlag darunter. Hier steht, was dabei anders geworden ist, die endgültige Stückliste und was die Messung ergab.

**Was der Nutzer während des Baus gesagt hat (25.12.):**
- Zu den ersten Bildern: „ehrlich gesagt finde ich die Bilder zu langweilig … wir können ja auch bisschen coolere Bilder machen oder? … einen touch Fantasy mit reinbringen?“ Zu den neuen Bögen: „Ja merk dir das bitte mit dem Fantasytouch. Die grundsätzliche Richtung gefällt mir jetzt.“ Darum heißen viele Stücke anders als im Vorschlag (Phönixfeder statt Adlerfeder, Honigdrache statt Honigtopf, Trollblut statt Brombeere). Die Regel steht in `CLAUDE.md`.
- Zu den Formen: „Unterschiedliche Formen der Gegenstände wären vielleicht auch noch gut oder?“ Es sind jetzt auch Winkel, Haken, Treppe, T und Kreuz dabei, alle drehbar.
- Zu den Synergien: „Ich glaub fast ich würde in dem Zug die Helden synergien wegnehmen. Dann haben wir am Bildschirm mehr Platz und im Endeffekt brauchen wir die auch nicht mehr weil wir durch die Waffen Schon viele Kombinationsmöglichkeiten haben“.

**Was anders ist als im Vorschlag:**
- **Leitstücke wirken für alle Helden**, egal was sie berühren. Man wählt sie vor dem ersten Kampf, da steht der Rucksack noch gar nicht.
- **Preis = Zahl der Felder** (1 bis 5), Rezepte kosten so viel wie ihre Teile.
- **Sternfunken im Wald:** 8 je Kampf, 12 je Elitekampf. Alles, was sonst Sternfunken bringt (Trost, Begegnungen, Glücksfund), zählt dort doppelt.
- **Ein Stück löst höchstens alle 3 bis 5 Sekunden aus.** Von einem Stück zum nächsten vergehen 0,3 Sekunden, damit man die Kette im Kampf durch die Leiste laufen sieht.
- **Laufende Expeditionen** im Wald gehen mit dem großen Rucksack weiter. Was nicht mehr passt, rückt auf einen freien Platz, in die Seitentasche oder wird zum vollen Preis zurückgegeben. Wer den ersten Abschnitt schon hinter sich hat, trifft weiter auf Gegner in der Stärke von 0.9.121 (`tune121`), denn die neuen setzen einen viel volleren Rucksack voraus.

**Helden ohne Synergien:** Jeder Held behält seine Eigenheit fest, statt dass zwei Helden sie sich teilen müssen.

| Held | Eigenheit (fest) |
|---|---|
| Bram | mehr Rüstung und Leben, heilt sich langsam |
| Pippa | heilt sich langsam, heilt kräftiger |
| Lyra | greift schneller an |
| Kael | greift schneller an, trifft öfter kritisch |
| Borin | mehr Rüstung und Leben |
| Elowen | mehr Angriff, heilt sich langsam |
| Tilda | mehr Leben und Angriff |
| Lumi | startet mit Mana, heilt kräftiger |
| Selene | startet mit Mana, stärkere Fähigkeit |
| Rhen | startet mit Mana, trifft öfter kritisch |

- Gemessen mit 25 verschiedenen Gruppen am Boss der Stufe 10: im Mittel genauso stark wie vorher (0,95- bis 1,12-fach). Die übrigen Gebiete bleiben damit so schwer wie zuvor.
- **Platz:** Im Kampf ist die ganze Zeile unter der Bank frei. Dort liegt die Rucksack-Leiste mit größeren Medaillons, in der Aufstellung steht darunter ein breiter Knopf. Im Laden zeigen Anheuer-Karten die Rolle statt der Synergie, darunter stehen „Auf dem Feld“ und „Auf der Bank“ mit je sechs Plätzen und Namen.
- Gilden-Aufträge fragen nur noch nach Rollen.

**Die Stücke** (Werte bei einem Stern; ab = nach so vielen gewerteten Expeditionen)

| Jagd | Wetzstein | 1×1 | Kritischer Treffer: Nachbarn lösen aus | 3 |
| Jagd | Eschenzweig | 1×2 | Jede Waffe direkt daneben: +40 % Krit | 2 |
| Jagd | Bärenkralle | 3 Felder, Form ■■/□■ | Kritischer Treffer: +34 % Angriff | 2 |
| Jagd | Jagdhorn | 2×1 | Kampfbeginn, Gegner besiegt oder alle 5 Sekunden: +42 % Tempo | 2 |
| Jagd | Wolfsfährte | 1×1 | Gegner besiegt: +3,5 % Angriff | 2 |
| Jagd | Phönixfeder | 1×2 | Alle 3 Sekunden: +6,5 % Krit | 2 |
| Jagd | Geisterköcher | 1×2 | Jagd-Stücke direkt daneben: 60 % öfter | 5 |
| Jagd | Wolfsmantel | 2×2 | Jedes Jagd-Stück im Rucksack: +18 % Angriff | 5 |
| Jagd | Sturmfalke | 5 Felder, Form □■□/■■■/□■□ | Nachbar löst aus: +59 % Krit, 720 % Schaden | 6 |
| Jagd | Drachenfalle | 2×2 | Kritischer Treffer: 800 % Schaden | 4 |
| Dorn | Rindenstück | 1×1 | Wird getroffen: Nachbarn lösen aus | 3 |
| Dorn | Dornenranke | 1×2 | Wird getroffen: 16 % Stich | 2 |
| Dorn | Klettenkranz | 1×1 | Wird getroffen: +2 Rüstung | 2 |
| Dorn | Schlehenzweig | 1×1 | Bekommt Schild: 7 % Stich | 2 |
| Dorn | Moosherz | 3 Felder, Form □■/■■ | Alle 5 Sekunden: 6 % Schild | 2 |
| Dorn | Runenstein | 2×2 | Jede Ausrüstung direkt daneben: +12 % Leben | 2 |
| Dorn | Stachelgolem | 2×2 | Wird getroffen: 38× Rüstung | 4 |
| Dorn | Drachenschuppe | 1×1 | Dorn-Stücke direkt daneben: 35 % stärker | 4 |
| Dorn | Totempfahl | 1×3 | Jedes Dorn-Stück im Rucksack: +5 % Leben | 5 |
| Dorn | Moosling | 1×1 | Nachbar löst aus: 2 % Schild | 6 |
| Blüte | Honigwabe | 1×1 | Wird geheilt: Nachbarn lösen aus | 3 |
| Blüte | Bienenkorb | 2×2 | Wird geheilt: 570 % Schaden | 2 |
| Blüte | Keimling | 1×1 | Nach jedem Sieg für die ganze Expedition: +4 % Angriff, +4 % Leben | 2 |
| Blüte | Jungbrunnen | 4 Felder, Form □■□/■■■ | Alle 3 Sekunden: 14 % Heilung | 2 |
| Blüte | Feenglocke | 1×2 | Blüte-Stücke direkt daneben: 40 % öfter | 5 |
| Blüte | Honigdrache | 2×1 | Wird geheilt: 4 % Heilung, +2 % Angriff | 4 |
| Blüte | Bienenritter | 1×1 | Nachbar löst aus: 110 % Schaden | 6 |
| Blüte | Sonnenzepter | 1×3 | Jedes Blüte-Stück im Rucksack: +10 % Heilung, +3 % Leben | 5 |
| Blüte | Schnappmaul | 2×2 | Wird geheilt: 260 % Schaden, 9,5 % Heilung | 6 |
| Blüte | Feenflügel | 5 Felder, Form □■□/■■■/□■□ | Treffer: 28 % Heilung, +100 % Tempo | 3 |
| Mond | Glühwürmchenglas | 1×1 | Fähigkeit: Nachbarn lösen aus | 3 |
| Mond | Mondsplitter | 3 Felder, Form ■□/■■ | Kampfbeginn oder Fähigkeit: +78 Mana | 2 |
| Mond | Irrlicht | 1×1 | Fähigkeit: 170 % Schaden | 2 |
| Mond | Morgentau | 3 Felder, Form □■/■■ | Fähigkeit: +43 % Fähigkeiten | 2 |
| Mond | Wächterauge | 1×1 | Ein Großangriff der erste im Kampf: Geht daneben | 4 |
| Mond | Sternensand | 1×2 | Alle 3 Sekunden: +34 Mana | 2 |
| Mond | Zauberspiegel | 1×2 | Mond-Stücke direkt daneben: 45 % stärker | 5 |
| Mond | Seelenfalter | 2×1 | Nachbar löst aus: 110 % Schaden | 6 |
| Mond | Himmelsglobus | 2×2 | Jedes Mond-Stück im Rucksack: +25 % Fähigkeiten | 5 |
| Mond | Mondspeer | 1×3 | Fähigkeit: 310 % Schaden | 4 |
| Pilz | Sporenbeutel | 1×1 | Vergiftet Gegner: Nachbarn lösen aus | 3 |
| Pilz | Fliegenpilz | 4 Felder, Form ■■■/□■□ | Treffer: 52 % Gift | 2 |
| Pilz | Leuchtpilz | 1×1 | Alle 4 Sekunden: 2 % Heilung, 4 % Gift | 2 |
| Pilz | Giftphiole | 1×2 | Alle 3 Sekunden: 8,5 % Gift | 2 |
| Pilz | Hexenbesen | 1×3 | Pilz-Stücke direkt daneben: 100 % öfter | 5 |
| Pilz | Hexenring | 2×2 | Jedes Pilz-Stück im Rucksack: 15 % stärker | 5 |
| Pilz | Bombenpilz | 2×2 | Vergiftet Gegner: 8,1× Gift | 4 |
| Pilz | Schleimling | 1×1 | Nachbar löst aus: 9 % Gift | 6 |
| Pilz | Tintenteufel | 1×1 | Kampfbeginn oder Gegner besiegt: 4 % Gift | 2 |
| Pilz | Basilisk | 4 Felder, Form ■□/■■/□■ | Wird getroffen: 14 % Gift | 4 |
| Jagd/Dorn | Keilermaske | 1×1 | Kritischer Treffer: 3,5 % Schild | 3 |
| Jagd/Blüte | Blutfledermaus | 4 Felder, Form ■■■/□■□ | Kritischer Treffer: 28 % Heilung | 3 |
| Jagd/Mond | Zauberkauz | 1×1 | Kritischer Treffer: +40 Mana | 3 |
| Jagd/Pilz | Natternzahn | 4 Felder, Form □□■/■■■ | Kritischer Treffer: 150 % Gift | 3 |
| Dorn/Jagd | Runengeweih | 2×1 | Wird getroffen: +5,5 % Angriff | 4 |
| Dorn/Blüte | Trollblut | 1×1 | Wird getroffen: 2,5 % Heilung | 3 |
| Dorn/Mond | Sternenpanzer | 5 Felder, Form □■□/■■■/□■□ | Wird getroffen: +51 Mana, 14 % Schild | 4 |
| Dorn/Pilz | Schlangenranke | 4 Felder, Form □■■/■■□ | Wird getroffen: 59 % Gift | 4 |
| Blüte/Jagd | Berserkermet | 1×1 | Wird geheilt: +4,5 % Angriff | 4 |
| Blüte/Dorn | Wachssiegel | 1×1 | Wird geheilt: 3,5 % Schild | 4 |
| Blüte/Mond | Traumfänger | 1×2 | Wird geheilt: +17 Mana | 5 |
| Blüte/Pilz | Giftapfel | 1×1 | Wird geheilt: 10 % Gift | 5 |
| Mond/Jagd | Sternschnuppe | 4 Felder, Form □■/□■/■■ | Fähigkeit: +20 % Krit, +13 % Angriff | 5 |
| Mond/Dorn | Mondkäfer | 1×1 | Fähigkeit: 2,5 % Schild | 5 |
| Mond/Blüte | Löwenzahn | 1×1 | Fähigkeit: 5 % Heilung | 4 |
| Mond/Pilz | Nebelmorchel | 1×2 | Fähigkeit: 3,5 % Gift | 3 |
| Pilz/Jagd | Giftkobold | 1×1 | Vergiftet Gegner: +4,5 % Angriff, +18 % Tempo | 5 |
| Pilz/Dorn | Pilzritter | 1×1 | Vergiftet Gegner: 3,5 % Schild | 5 |
| Pilz/Blüte | Hexenröhrling | 4 Felder, Form ■■■/□■□ | Vergiftet Gegner: 21 % Heilung | 3 |
| Pilz/Mond | Kristallpilz | 1×1 | Vergiftet Gegner: +17 Mana | 5 |
| alle | Regenbogenstein | 1×1 | Jede Familie direkt daneben: +6 % Angriff, +4 % Leben | 2 |
| alle | Spinnenkönigin | 2×2 | Fundstücke direkt daneben: 120 % öfter | 6 |
| alle | Schneckenburg | 3 Felder, Form ■□/■■ | In einer Ecke des Rucksacks: +18 % Leben, +5 Rüstung | 2 |
| alle | Nimmersatt | 2×1 | Jedes leere Feld direkt daneben: +16 % Angriff | 6 |
| alle | Drachenhort | 2×2 | Jede Ausrüstung direkt daneben: +10 % Angriff, +8 % Leben | 6 |
| alle | Doppelgänger | 1×1 | Fundstück links direkt daneben: Macht es nach | 6 |
| alle | Runenrabe | 1×1 | Alle 4 Sekunden: Nachbarn lösen aus | 6 |
| alle | Spukuhr | 1×2 | „Alle … Sekunden“ bei Fundstücken daneben: 70 % öfter | 6 |

**Die zwölf Leitstücke** (eins von drei vor dem ersten Kampf)

| Jagd | Leitwolf | 1×1 | Alle 8 Sekunden lösen alle Jagd-Stücke im Rucksack aus. | 4 |
| Dorn | Urwurzel | 1×1 | Jeder Stich trifft auch die Gegner daneben. | 4 |
| Blüte | Bernsteintropfen | 1×1 | Fällt ein Held, steht er einmal je Kampf mit 50 % Leben wieder auf. | 4 |
| Mond | Vollmond | 1×1 | Jede Fähigkeit deiner Helden wirkt sofort noch einmal (seit 0.9.130 ohne die Fundstücke ein zweites Mal auszulösen). | 4 |
| Pilz | Krötenkrone | 1×1 | Gift zählt doppelt. | 4 |
| alle | Feenstaub | 1×1 | Fundstücke, die er berührt, zählen einen Stern höher. | 8 |
| Jagd/Mond | Mondwolf | 1×1 | Jeder kritische Treffer zählt auch als Fähigkeit. | 8 |
| Dorn/Jagd | Igelkönig | 1×1 | Getroffen zu werden zählt auch als kritischer Treffer. | 8 |
| Blüte/Pilz | Bienenkönigin | 1×1 | Jede Heilung zählt auch als Vergiftung. | 8 |
| alle | Hexenkessel | 1×1 | Je mehr Familien im Rucksack liegen, desto stärker wird alles. | 4 |
| alle | Steinriese | 1×1 | Fundstücke, die mehr als ein Feld brauchen, wirken 35 % stärker. | 4 |
| alle | Wichtelkönig | 1×1 | Fundstücke, die nur ein Feld brauchen, wirken 40 % stärker. | 4 |

**Die 30 Rezepte** (aus zwei Stücken mit gleich vielen Sternen)

| Jagd | Reißzahn | 1×1 | Kritischer Treffer oder Gegner besiegt: Nachbarn lösen aus, +3 % Angriff | Wetzstein + Wolfsfährte |
| Dorn | Dornenrinde | 1×2 | Wird getroffen: Nachbarn lösen aus, 14 % Stich | Rindenstück + Dornenranke |
| Pilz/Blüte | Honigpilz | 1×1 | Wird geheilt oder alle 4 Sekunden: Nachbarn lösen aus, 1,5 % Heilung, 3,5 % Gift | Leuchtpilz + Honigwabe |
| Mond | Mondlaterne | 1×2 | Kampfbeginn oder Fähigkeit: Nachbarn lösen aus, +66 Mana | Mondsplitter + Glühwürmchenglas |
| Jagd/Pilz | Giftpfeil | 1×3 | Treffer: +5,5 % Krit, 44 % Gift | Eschenzweig + Fliegenpilz |
| Dorn/Blüte | Stachelwabe | 2×2 | Wird getroffen oder wird geheilt: 14 % Stich, 480 % Schaden | Dornenranke + Bienenkorb |
| Jagd/Mond | Sternenhorn | 4 Felder, Form □■■/■■□ | Kampfbeginn, Gegner besiegt, Fähigkeit oder alle 5 Sekunden: +36 % Tempo, +61 % Fähigkeiten | Jagdhorn + Morgentau |
| Jagd | Falkenbogen | 2×2 | Nachbar löst aus: +56 % Krit, 610 % Schaden | Eschenzweig + Sturmfalke |
| Jagd/Dorn | Runenbär | 2×2 | Kritischer Treffer oder alle 5 Sekunden: +29 % Angriff, 5 % Schild | Bärenkralle + Moosherz |
| Jagd/Pilz | Hydra | 2×2 | Kritischer Treffer: 130 % Gift, +29 % Angriff | Natternzahn + Bärenkralle |
| Jagd/Mond | Greif | 1×2 | Kritischer Treffer oder alle 5 Sekunden: +9 % Krit, +34 Mana | Phönixfeder + Zauberkauz |
| Jagd/Blüte | Blutkelch | 2×2 | Kritischer Treffer: Nachbarn lösen aus, 24 % Heilung | Blutfledermaus + Wetzstein |
| Dorn/Jagd | Keilerreiter | 1×1 | Nachbar löst aus oder kritischer Treffer: 6 % Schild | Moosling + Keilermaske |
| Dorn/Blüte | Dornentroll | 1×2 | Wird getroffen: 2 % Heilung, 23 % Stich | Trollblut + Dornenranke |
| Dorn/Jagd | Waldkönig | 2×1 | Wird getroffen: +4,5 % Angriff, +1,5 Rüstung | Runengeweih + Klettenkranz |
| Dorn/Pilz | Dornenkobra | 3 Felder, Form ■□/■■ | Wird getroffen oder bekommt Schild: 50 % Gift, 6 % Stich | Schlangenranke + Schlehenzweig |
| Dorn/Mond | Mondritter | 2×2 | Wird getroffen oder Fähigkeit: +28 Mana, 9 % Schild | Sternenpanzer + Mondkäfer |
| Blüte/Jagd | Drachenmet | 2×1 | Wird geheilt: +8 % Angriff, 3,5 % Heilung | Berserkermet + Honigdrache |
| Blüte/Mond | Kerzenwicht | 1×1 | Wird geheilt oder Fähigkeit: Nachbarn lösen aus, 3 % Schild | Wachssiegel + Glühwürmchenglas |
| Blüte/Mond | Traumschaf | 2×2 | Wird geheilt oder alle 3 Sekunden: 12 % Heilung, +14 Mana | Jungbrunnen + Traumfänger |
| Blüte | Hummelbär | 2×2 | Nachbar löst aus oder Treffer: 94 % Schaden, 24 % Heilung, +85 % Tempo | Bienenritter + Feenflügel |
| Blüte/Pilz | Totenblume | 1×1 | Wird geheilt oder Nachbar löst aus: 16 % Gift | Giftapfel + Schleimling |
| Mond/Jagd | Sternenfuchs | 2×2 | Fähigkeit: +17 % Krit, +11 % Angriff, 140 % Schaden | Sternschnuppe + Irrlicht |
| Mond/Blüte | Einhorn | 3 Felder, Form ■□/■■ | Fähigkeit: 4,5 % Heilung, +37 % Fähigkeiten | Löwenzahn + Morgentau |
| Mond/Pilz | Nebelgeist | 3 Felder, Form □■/■■ | Fähigkeit oder Nachbar löst aus: 3 % Gift, 94 % Schaden | Nebelmorchel + Seelenfalter |
| Mond | Himmelswal | 3 Felder, Form □■/■■ | Kampfbeginn, Fähigkeit oder alle 3 Sekunden: +95 Mana | Sternensand + Mondsplitter |
| Pilz/Jagd | Wutpilz | 2×2 | Vergiftet Gegner oder Treffer: +4 % Angriff, +15 % Tempo, 44 % Gift | Giftkobold + Fliegenpilz |
| Pilz/Dorn | Baumhirte | 1×1 | Vergiftet Gegner oder wird getroffen: Nachbarn lösen aus, 3 % Schild | Pilzritter + Rindenstück |
| Pilz/Blüte | Hexentrank | 4 Felder, Form □■/□■/■■ | Vergiftet Gegner oder alle 3 Sekunden: 15 % Heilung, 6 % Gift | Hexenröhrling + Giftphiole |
| Pilz/Mond | Sternenpilz | 1×1 | Vergiftet Gegner: Nachbarn lösen aus, +14 Mana | Kristallpilz + Sporenbeutel |

**Gemessen: Große Stücke waren zu schwach für ihren Platz.** Jedes der 108 Stücke wurde in zwölf fertige Rucksäcke der Stufe 10 gelegt (an die beste Stelle, kleinere weichen dafür), danach entschied der echte Kampf gegen Boss und Elite.
- Ergebnis im ersten Durchgang: Stücke mit ein bis zwei Feldern sind gleichwertig (höchstens 1 % Unterschied). Stücke mit vier Feldern machten die Gruppe 14 % schwächer, die drei Kreuze (fünf Felder) um die Hälfte. In 109 Rucksäcken guter Spieler lag die Drachenfalle einmal, der Sturmfalke nie.
- Geändert: Die Stärke wächst jetzt schneller als die Größe (`sz` in `js/forest.js`: 1 · 2,05 · 4,7 · 7,4 · 11,5 für ein bis fünf Felder). Die Kreuze haben zwei Wirkungen bekommen (Sturmfalke Krit und Schaden, Feenflügel Heilung und Tempo, Sternenpanzer Mana und Schild). Große Heil-Stücke heilen alle 3 statt alle 5 Sekunden, denn ein großer Schub auf einmal verpufft an vollen Leben.
- Danach in 157 Rucksäcken guter Spieler: Sternenpanzer 47-mal, Sternensand 13, Bienenkorb 12, Drachenfalle und Schnappmaul 11, Sturmfalke 5. Am häufigsten sind Drachenschuppe (72), Honigpilz (70) und Honigwabe (66), also liegt kein Stück in mehr als der Hälfte der Rucksäcke.
- Nie lagen dort nur einige Rezepte (Giftpfeil, Falkenbogen, Einhorn, Nebelgeist, Wutpilz, Hexentrank): Dafür müssen zwei bestimmte Stücke mit gleich vielen Sternen zusammenkommen, das passiert in 157 Läufen bei 30 Rezepten nicht mit jedem.
- Die Kampfkraft-Schätzung (`AG.chainPower` in `js/ui.js`) ist an diese Kämpfe angeglichen: Angriff, Krit, Tempo, Schild, Bienen und Schläge zählen mehr, Heilung, Gift und Mana weniger.

**Schwierigkeit in 0.9.122** (neuere Zahlen unter „Draufziehen statt nebeneinander“; ganze Expeditionen auf echten Karten, mit Rast, Heiltee, Segen, Training, Begegnungen und Leitstück; Spieler, die pro Stufe etwa drei Anläufe brauchen; so viele gelingen):
| Stufe | gut gepackt | Expeditionen | ohne Plan |
|---|---|---|---|
| 1 (Einstieg) | 88 % | 16 | 50 % |
| 2 | 69 % | 16 | 19 % |
| 3 | 38 % | 64 | 0 % |
| 4 | 23 % | 64 | 0 % |
| 5 | 23 % | 48 | 0 % |
| 6 | 21 % | 48 | 0 % |
| 7 | 27 % | 48 | 0 % |
| 8 | 29 % | 48 | 0 % |
| 9 | 29 % | 48 | 0 % |
| 10 (Boss) | 16 % | 64 | 0 % |

- Damit liegen die Stufen 5 bis 9 bei höchstens jeder dritten Expedition und der Gebiets-Boss bei höchstens jeder vierten. Ohne Plan kommt ab Stufe 3 niemand durch (je 16 Expeditionen).
- **Stufe 1** bekam ihren ersten Zuschlag (`PACK.EARLY`: 1 · 1,15 · 1,35). Mit dem großen Rucksack verlor dort sonst niemand einen Kampf, auch wahllos gepackt nicht. Der erste Abschnitt bleibt ruhig zum Lernen.
- **Die Kurve hat sieben Werte je Stufe** (`PLAN_K.tune`: Auftakt · je Abschnitt die normalen Kämpfe und der letzte). Mit fünf Werten war der letzte Kampf eines Abschnitts zu leicht oder die Kämpfe davor eine Mauer, weil der Rucksack innerhalb eines Abschnitts stark wächst.
- Am Endkampf dürfen die Gegner auf Stufe 10 jetzt 33-mal so stark sein wie gegen die Mustergruppe ohne Funde. Früher waren es 5,9. So viel mehr bringt ein guter großer Rucksack.
- Zähigkeit im Wald: `PLAN_K.tough` 0,42. Ein gewonnener Kampf dauert im Mittel 23 (erster Abschnitt), 30 und 40 Kampfsekunden, der Endkampf 56. Bei 1× ist das die Hälfte in echten Sekunden.
- **Die Wörter vor dem Kampf stimmen** (Stufen 5, 7 und 10, 184 Versuche): „Leicht“ wird zu 95 % gewonnen, „Machbar“ zu 87 %, „Gefährlich“ zu 41 %, „Sehr gefährlich“ zu 26 %.
- **Kristallgrotte:** unverändert. Kontrolle mit dem alten Messprogramm: neue Version und 0.9.121 beide 28 %. Mit dem neuen Programm (320 Expeditionen) 18 %.
- **Zwei Fehler im Messprogramm, die ich dabei gefunden habe** (nicht im Spiel): Das Angebot im Wald hatte nach dem ersten Einkauf vier statt fünf Karten, und in der Grotte verfiel jedes Geschenk nach einem Sieg. Beides machte die Test-Spieler zu schwach. Merke: Ein neues Messprogramm immer erst an einer Stufe prüfen, deren Ergebnis bekannt ist.
- Die verdeckten Rechnungen im Hintergrund kosten so viel wie in 0.9.121 (zusammen rund eine Sekunde je Expedition, in kurzen Stücken), obwohl jetzt 17 statt 6 Stücke im Rucksack liegen.

### Draufziehen statt nebeneinander (Version 0.9.125)
**Nutzer am 25.12.:** „Kann man die Familienteile nicht auf 2 oder 3 Sterne aufwerten?“ – „Naja aber das Nebeneinander finde ich blöd. Warum nicht einfach drauf ziehen? Wenn ich keinen Platz im Rucksack hab kann ich's nicht aufwerten?“ – „Und z.B. diese phönixfeder kann ich nicht verbinden? Oder Check ich's nur nicht?“ Auf den Vorschlag mit vier Punkten: „Ja bau das so“.

1. **Aufeinander ziehen, sonst nichts.** Beim Ziehen leuchten alle passenden Stücke golden. Hält man das Stück irgendwo über den Zwilling, verschmelzen beide, egal wie voll der Rucksack ist und woher es kommt (Angebot, Rucksack, Seitentasche). Das goldene Plus auf der Fuge und das Nebeneinanderlegen gibt es nicht mehr.
2. **Rezepte und Vereinen genauso.** Weil etwas anderes entsteht, zeigt das Infofeld erst das Ergebnis, ein Knopf bestätigt. Solche Paare tauschen beim Draufziehen nicht mehr die Plätze. Unbekannte Rezepte leuchten nicht, sie zeigen beim Draufhalten nur „Neues Rezept“.
3. **Goldenes Band ★★ oder ★★★** auf der Karte im Angebot und bei „Wähle ein Fundstück“, wenn man das Stück mit gleich vielen Sternen schon hat. Beim Antippen steht der Wert vorher und nachher im Satz („16 % → 32 % Stich“).
4. **Sterne für die sechs reinen Auslöser** (Wetzstein, Rindenstück, Honigwabe, Glühwürmchenglas, Sporenbeutel, Runenrabe): Vorher brachten Sterne dort nichts. Jetzt lösen sie mit jedem Stern öfter aus: alle 3 → 1,5 → 1 Sekunde, der Runenrabe alle 4 → 2 → 1,3 Sekunden (`AG.nurZ` und `AG.waldP` in `js/forest.js`).

**Regeln im Code:** `packGoals` in `js/pack.js` liefert alle Ziele eines Stücks (`join` gleiches Stück, `mix` Rezept, `fuse` Ausrüstung), dazu wie viele Felder das Ergebnis mehr braucht. Ein Ziel gilt als getroffen, wenn mindestens ein Drittel des kleineren Stücks darüberliegt oder seine Mitte im anderen liegt.

**Geprüft:**
- Jede Form im randvollen Rucksack über jedes Feld ihres Zwillings gehalten: 140 von 140 verschmelzen, in 0.9.124 waren es 57 von 140.
- Alle 30 Rezepte in beide Richtungen: 120 von 120 zeigen die Vorschau.
- Alle Waldstücke haben einen Satz mit Vorher und Nachher, keiner läuft über.

**Schwierigkeit neu gemessen:** Dieselben Läufe in 0.9.124 und mit den Auslöser-Sternen verglichen, bringt die Änderung am Ende der Stufe 10 rund 2 % Kraft (12 Paare, ± 1,5 %). Der Test-Spieler hat auch vorher schon ohne Nebeneinander verschmolzen. Für echte Spieler wird es also etwas mehr sein. Darum sind die Gegner im Flüsterwald auf den Stufen 3 bis 10 ab dem zweiten Abschnitt 3 bis 5 % stärker. Stufe 5, 8 und 9 bekamen noch etwas mehr, vor allem im letzten Kampf (`PLAN_K.tune`). Ganze Expeditionen auf echten Karten, gut gepackt:

| Stufe | gelingen | Expeditionen |
|---|---|---|
| 3 | 25 % | 32 |
| 4 | 19 % | 32 |
| 5 | 25 % | 48 |
| 6 | 25 % | 32 |
| 7 | 22 % | 32 |
| 8 | 25 % (danach der letzte Kampf noch 9 % stärker) | 32 |
| 9 | 31 % | 48 |
| 10 (Boss) | 19 % | 32 |

Ohne Plan wurde nicht neu gemessen: In 0.9.122 kam ab Stufe 3 niemand durch, und die Gegner sind seither nur stärker geworden.

### Auswahl immer sichtbar (Version 0.9.126)

Anlass: Ein graues (ruhendes) Stück zeigte beim Antippen keinen goldenen Rand, weil der Grau-Filter auf dem ganzen Stück lag und den Rand mitfärbte. Seitdem gilt im ganzen Spiel:

- **Gewählt heißt weiß-goldener Rand mit Leuchten**, bei Stücken jeder Form, Angebotskarten (auch eingefroren), Helden im Laden, Medaillons (auch verbrauchten), Bildern im Heldenblatt und Stücken in der Bilanz. Auf der Karte ist es der grüne Ring, auch auf der aktuellen Stufe und auf dem Boss.
- **Nur eins trägt diesen Rand.** Partner des gewählten Stücks leuchten schwächer und nur golden.
- **Grau ist der Inhalt, nie das ganze Stück** (pack.css, `.sp-it.rest`).
- **Infoblasen markieren ihr Element** (`AG.UI.tip` setzt `tip-on`), solange sie offen sind.

### Paket G im Feinen: Der große Rucksack (Skizzen 44 bis 47; Vorschlag vom 25.12., gebaut in Version 0.9.122, siehe oben)
**Wunsch des Nutzers (24.12., zum Ketten-Konzept):** „Ja das ist ja schon mal ganz Gut. Aber ich will eine Vielfalt in meinen Kombinationen. … Ich will eine Spieltiefe wie in oaken Tower oder Backpack Battle. Also warum schlägst du mir immer nur so halbe Lösungen vor?“ Paket G ersetzt Paket K als Ganzes. Die Regel „Wann und Was“ von dort bleibt der Kern.

**Woran es bisher lag:** nicht an den einzelnen Stücken, sondern am Platz und an der Menge. Am Endboss der Stufe 10 hat der Rucksack 16 Felder. Davon nimmt die Ausrüstung der Helden den größten Teil, es bleiben im Schnitt 6 Fundstücke. Alle Fundstücke sind 1×1, und im ganzen Wald gibt es mit Rezepten 40. Backpack Battles nennt auf Steam über 500 Gegenstände in verschiedenen Formen, Oaken Tower über 120. Mit sechs gleich großen Stücken gibt es keine Bauweisen, egal wie gut jedes einzelne ist.

**Der Vorschlag:**
1. **Der Rucksack wächst im Lauf der Expedition.** Nach jedem Abschnitt kommen kostenlos eine Reihe und eine Spalte dazu, höchstens bis 6×6. Die Sattlerei bestimmt wie heute, womit man startet. Stufe 10: 4×4 → 5×5 → 6×6. Stufe 1: 3×3 → 4×4 → 5×5. So gibt es schon früh Platz für Kombinationen. Mehr als 6×6 geht auf dem iPhone nicht sauber.
2. **120 Waldstücke statt 40, in fünf Formen** (1×1, 1×2, 2×1, 2×2, 1×3). Große Stücke sind stark, kosten aber Platz für Nachbarn.
3. **Jede Familie kann mit jeder** (Skizze 47). Jede Familie hat ihr eigenes Wann und ihr eigenes Was. Für jede Richtung zwischen zwei Familien gibt es ein Stück: 5 eigene und 20 Brücken.
4. **Leitstück am Anfang:** vor dem ersten Kampf eins von drei, zwölf gibt es. Es gibt die Richtung vor, wie die Klasse in Backpack Battles. Manche ändern, was als Auslöser zählt. Die Glanzstücke gehen darin auf.
5. **30 Rezepte statt 7.**
6. **Mehr Auswahl:** fünf Karten statt vier (ein Stück Ausrüstung, vier Fundstücke), rund doppelt so viele Sternfunken, Preise nach Größe (1 bis 4). Die Wahl eins von drei nach jedem Sieg bleibt.

**Es bleibt bei einer Regel für alles:** Jedes Stück hat ein Wann und ein Was. Was ein Stück bewirkt, kann das Wann des nächsten sein. Dazu wie heute: Berühren, Familien, Draufziehen (Verschmelzen, Rezepte und Vereinen in einem), Leitstück, Sternfelder. Die Seitentasche bleibt reine Ablage.

**Es fällt weg, wenn der Nutzer zustimmt:** Runen (R2), Hitze und Feuerstellen (Aschewacht), Aufladen (Grotte), die Kniffe der Gebiete 4 bis 10, Gelände und Aufgaben im Kampf (V2). Andere Gebiete bekommen dafür eigene Stücke.

**Die zwölf Leitstücke:**

| Leitstück | Familie | Was es ändert |
|---|---|---|
| Leitwolf | Jagd | löst alle 6 Sekunden die Jagd-Stücke neben sich aus, mehr Angriff |
| Urwurzel | Dorn | Stiche treffen auch die Gegner daneben, mehr Leben |
| Bernsteintropfen | Blüte | ein gefallener Held steht einmal auf, mehr Heilung |
| Vollmond | Mond | Fähigkeiten wirken doppelt (wie heute) |
| Krötenkrone | Pilz | Gift zählt doppelt |
| Feenstaub | alle | berührte Fundstücke haben einen Stern mehr |
| Mondwolf (neu) | Jagd/Mond | Krit zählt auch als Fähigkeit |
| Dornenkrone (neu) | Dorn/Jagd | getroffen werden zählt auch als Krit |
| Bienenkönigin (neu) | Blüte/Pilz | Heilung zählt auch als Vergiftung |
| Hexenkessel (neu) | alle | alles wird stärker, je mehr Familien im Rucksack liegen |
| Hünenstein (neu) | alle | große Stücke viel stärker |
| Ameisenhaufen (neu) | alle | kleine Stücke stärker |

**Alle 78 Fundstücke** (Werte in `skizzen/gross/daten.js`):

| Familie | Stück | Form | Wann | Was |
|---|---|---|---|---|
| Jagd | Wetzstein | 1×1 | Krit | **löst Nachbarn aus** |
| Jagd | Eschenzweig | 1×2 | immer | mehr Krit, je berührte Waffe: mehr Krit |
| Jagd | Bärenkralle | 1×1 | Krit | mehr Angriff |
| Jagd | Jagdhorn | 2×1 | Kampfbeginn, jemand fällt, alle 5 Sekunden | schneller |
| Jagd | Wolfsfährte | 1×1 | jemand fällt | Angriff, bleibt bis zum Ende der Expedition |
| Jagd | Adlerfeder (neu) | 1×1 | alle 3 Sekunden | mehr Krit |
| Jagd | Köcher (neu) | 1×2 | immer | Jagd-Nachbarn: öfter |
| Jagd | Wolfsfell (neu) | 2×2 | immer | je Jagd-Stück im Rucksack: mehr Angriff und Tempo |
| Jagd | Falkenauge (neu) | 1×1 | ein Nachbar löst aus | mehr Krit |
| Jagd | Bärentatze (neu) | 2×2 | Krit | schwerer Hieb |
| Dorn | Rindenstück | 1×1 | getroffen | **löst Nachbarn aus** |
| Dorn | Dornenranke | 1×2 | getroffen | sticht zurück |
| Dorn | Klettenkranz | 1×1 | getroffen | Rüstung |
| Dorn | Schlehenzweig | 1×1 | Schild erhalten | sticht zurück |
| Dorn | Moosherz | 1×1 | alle 4 Sekunden | Schild |
| Dorn | Runenstein | 2×2 | immer | mehr Leben, je berührte Ausrüstung: mehr Leben |
| Dorn | Igelfell (neu) | 2×2 | getroffen | Stacheln in alle Richtungen |
| Dorn | Baumharz (neu) | 1×1 | immer | Dorn-Nachbarn: stärker |
| Dorn | Wurzelgeflecht (neu) | 1×3 | immer | je Dorn-Stück im Rucksack: mehr Rüstung und Leben |
| Dorn | Hagebutte (neu) | 1×1 | ein Nachbar löst aus | Schild |
| Blüte | Honigwabe | 1×1 | geheilt | **löst Nachbarn aus** |
| Blüte | Bienenkorb | 2×2 | geheilt | Bienen |
| Blüte | Keimling | 1×1 | immer | wächst nach jedem Sieg |
| Blüte | Kamille (neu) | 1×1 | alle 4 Sekunden | Heilung |
| Blüte | Blütenkranz (neu) | 1×2 | immer | Blüte-Nachbarn: öfter |
| Blüte | Honigtopf (neu) | 2×1 | geheilt | Heilung, mehr Angriff |
| Blüte | Wildbiene (neu) | 1×1 | ein Nachbar löst aus | Bienen |
| Blüte | Sonnenblume (neu) | 1×3 | immer | je Blüte-Stück im Rucksack: mehr Heilung und Leben |
| Blüte | Rosenstock (neu) | 2×2 | geheilt | schwerer Hieb, Heilung |
| Blüte | Pollen (neu) | 1×1 | Treffer | Heilung |
| Mond | Glühwürmchenglas | 1×1 | Fähigkeit | **löst Nachbarn aus** |
| Mond | Mondsplitter | 1×1 | Kampfbeginn, Fähigkeit | Mana |
| Mond | Irrlicht | 1×1 | Fähigkeit | trifft drei Gegner |
| Mond | Morgentau | 1×1 | Fähigkeit | Fähigkeiten stärker |
| Mond | Wächterauge | 1×1 | immer | wehrt den ersten Großangriff ab |
| Mond | Sternenstaub (neu) | 1×1 | alle 3 Sekunden | Mana |
| Mond | Silberspiegel (neu) | 1×2 | immer | Mond-Nachbarn: stärker |
| Mond | Mondmotte (neu) | 1×1 | ein Nachbar löst aus | trifft drei Gegner |
| Mond | Sternkarte (neu) | 2×2 | immer | je Mond-Stück im Rucksack: mehr Fähigkeiten und Angriff |
| Mond | Mondsichel (neu) | 1×3 | Fähigkeit | schwerer Hieb |
| Pilz | Sporenbeutel | 1×1 | vergiftet | **löst Nachbarn aus** |
| Pilz | Fliegenpilz | 1×1 | Treffer | Gift |
| Pilz | Leuchtpilz | 1×1 | alle 3 Sekunden | Heilung, Gift |
| Pilz | Giftmorchel (neu) | 1×2 | alle 3 Sekunden | Gift |
| Pilz | Myzel (neu) | 1×3 | immer | Pilz-Nachbarn: öfter und stärker |
| Pilz | Hexenring (neu) | 2×2 | immer | je Pilz-Stück im Rucksack: alle Pilz-Stücke stärker |
| Pilz | Riesenbovist (neu) | 2×2 | vergiftet | platzt: Schaden an allen |
| Pilz | Schimmel (neu) | 1×1 | ein Nachbar löst aus | Gift |
| Pilz | Tintling (neu) | 1×1 | Kampfbeginn, jemand fällt | Gift auf alle |
| Pilz | Stinkmorchel (neu) | 1×2 | getroffen | Gift auf alle |
| Jagd/Dorn | Keilerhauer (neu) | 1×1 | Krit | Schild |
| Jagd/Blüte | Wildrose (neu) | 1×1 | Krit | Heilung |
| Jagd/Mond | Eulenfeder (neu) | 1×1 | Krit | Mana |
| Jagd/Pilz | Natternzahn | 1×1 | Krit | Gift |
| Dorn/Jagd | Hirschgeweih (neu) | 2×1 | getroffen | mehr Angriff |
| Dorn/Blüte | Brombeere (neu) | 1×1 | getroffen | Heilung |
| Dorn/Mond | Silberdistel (neu) | 1×1 | getroffen | Mana |
| Dorn/Pilz | Giftefeu (neu) | 1×2 | getroffen | Gift |
| Blüte/Jagd | Honigwein (neu) | 1×1 | geheilt | mehr Angriff |
| Blüte/Dorn | Wachssiegel | 1×1 | geheilt | Schild |
| Blüte/Mond | Mondblume (neu) | 1×1 | geheilt | Mana |
| Blüte/Pilz | Herbstzeitlose (neu) | 1×1 | geheilt | Gift |
| Mond/Jagd | Sternschnuppe (neu) | 1×1 | Fähigkeit | mehr Krit, mehr Angriff |
| Mond/Dorn | Mondstein (neu) | 1×1 | Fähigkeit | Schild |
| Mond/Blüte | Löwenzahn | 1×1 | Fähigkeit | Heilung |
| Mond/Pilz | Nebelmorchel | 1×2 | Fähigkeit | Gift auf alle |
| Pilz/Jagd | Tollkirsche (neu) | 1×1 | vergiftet | mehr Angriff, schneller |
| Pilz/Dorn | Zunderpilz (neu) | 1×1 | vergiftet | Schild |
| Pilz/Blüte | Hexenröhrling | 1×1 | vergiftet | Heilung |
| Pilz/Mond | Bläuling (neu) | 1×1 | vergiftet | Mana |
| alle | Vierblättriges Kleeblatt (neu) | 1×1 | immer | je andere Familie daneben: mehr Angriff und Leben |
| alle | Spinnennetz (neu) | 2×2 | immer | alle Nachbarn: öfter |
| alle | Schneckenhaus (neu) | 1×1 | immer | wenn es in einer Ecke liegt: mehr Leben und Rüstung |
| alle | Vorratskorb (neu) | 2×1 | immer | je leeres Feld daneben: mehr Angriff und Tempo |
| alle | Elsternnest (neu) | 2×2 | immer | je berührte Ausrüstung: mehr Angriff und Leben |
| alle | Spiegelpfütze (neu) | 1×1 | immer | macht das linke Stück nach |
| alle | Rabenfeder (neu) | 1×1 | alle 3 Sekunden | **löst Nachbarn aus** |
| alle | Kuckucksuhr (neu) | 1×2 | immer | Nachbarn mit Uhr: öfter und stärker |

**30 Rezepte** (das Ergebnis hat beide Wann und beide Was seiner Zutaten; die ersten sieben gibt es schon): Reißzahn = Wetzstein + Wolfsfährte · Dornenrinde = Rindenstück + Dornenranke · Honigpilz = Leuchtpilz + Honigwabe · Mondlaterne = Mondsplitter + Glühwürmchenglas · Giftpfeil = Eschenzweig + Fliegenpilz · Stachelwabe = Dornenranke + Bienenkorb · Sternenhorn = Jagdhorn + Morgentau · Falkenbogen = Eschenzweig + Falkenauge · Bärenherz = Bärenkralle + Moosherz · Vipernbiss = Natternzahn + Bärenkralle · Greifenfeder = Adlerfeder + Eulenfeder · Blutrose = Wildrose + Wetzstein · Eichenschild = Hagebutte + Keilerhauer · Brombeerhecke = Brombeere + Dornenranke · Waldkrone = Hirschgeweih + Klettenkranz · Giftdorn = Giftefeu + Schlehenzweig · Mondharnisch = Silberdistel + Mondstein · Königsmet = Honigwein + Honigtopf · Wachskerze = Wachssiegel + Glühwürmchenglas · Traumtee = Kamille + Mondblume · Hummelnest = Wildbiene + Pollen · Totenblume = Herbstzeitlose + Schimmel · Sternenregen = Sternschnuppe + Irrlicht · Pusteblume = Löwenzahn + Morgentau · Nebelkrone = Nebelmorchel + Mondmotte · Polarlicht = Sternenstaub + Mondsplitter · Wutpilz = Tollkirsche + Fliegenpilz · Baumpilz = Zunderpilz + Rindenstück · Hexentrank = Hexenröhrling + Giftmorchel · Sternenpilz = Bläuling + Sporenbeutel.

**Sechs Bauweisen als Beispiel (Skizze 46, nur aus Stücken, die schon ein Bild haben):** Giftjäger, Stachelwall, Bienenschwarm, Mondgewitter, Wolfsrudel, Kräutergarten.

**Laden (Skizze 44, auf dem iPhone 16 nachgemessen):** 6×6 mit Feldern in heutiger Größe (46 px). Platz dafür schaffen schmale Angebotskarten (Bild, Form, Preis, Name beim Antippen), die Seitentasche als sechste Spalte im Angebot und ein flacheres Info-Fenster: links wann, rechts was. Das Blatt ist 744 px hoch, möglich sind 759 px. Kleine Pfeile zeigen vom gewählten Stück auf alles, was es auslöst.

**Probe-Messung (Aufsatz auf 0.9.121; ganze Expeditionen der Stufe 10 mit neun Kämpfen, echter Ausrüstung, Kaufen, Neu-Würfeln, Verschmelzen und Rezepten; gemessen am Endboss):**

| | heute (24 Expeditionen) | neu (24 Expeditionen) | neu, hastig gepackt (16) |
|---|---|---|---|
| Fundstücke im Rucksack | 6,5 | 13,9 | 9,8 |
| je Abschnitt | – | 5,4 / 9,5 / 13,9 | 2,6 / 6,6 / 9,8 |
| Nachbarn, die sich auslösen, je Sekunde | 0 | 2,7 | 2,0 |
| gleiche Stücke in zwei Rucksäcken | 28 % | 20 % | 24 % |
| verschiedene Stücke in allen Expeditionen | 35 | 93 | 54 |
| Stärke des Rucksacks (nur innerhalb „neu“ vergleichbar) | – | 4,67 (2,32 bis 14,89) | 2,43 (0,79 bis 5,87) |

- **Packen entscheidet:** Hastig gepackt ist nur gut halb so stark.
- 35 % aller denkbaren Paare von zwei Fundstücken wirken direkt aufeinander, im Schnitt hat jedes 27 Partner.
- **Familien und Familienpaare:** je drei Expeditionen für alle 15 Wege, Mittel 5,9. Der schwächste Weg liegt beim 0,6-Fachen (Jagd und Dorn), der stärkste beim 1,7-Fachen (Blüte und Pilz). Danach habe ich Blüte und Mond gesenkt und Pilz leicht angehoben, je Weg aber nicht noch einmal gemessen.

**Noch offen, gehört zum Bauen:**
- Wege angleichen: kein Weg soll mehr als ein Drittel vom Mittel abweichen. Den Schwachen Schaden geben, nicht mehr Leben, sonst dauern Kämpfe über eine Minute.
- 24 Stücke hat der Probe-Spieler in 24 Expeditionen nie genommen (unter anderem Eschenzweig, Bienenkorb, Kamille, Irrlicht). Riesenbovist, Tintling und Kleeblatt nimmt er zu oft.
- Alle Stufen von 2 bis 10 neu eichen, so schwer wie jetzt oder schwerer. Die Gegner müssen deutlich stärker werden, weil der Rucksack viel mehr kann.
- Die Stufen 11 bis 20 behalten ihre heutigen Regeln, bis die Grotte ihre eigenen Stücke nach demselben Muster bekommt.
- Laufende Expeditionen beim Update sauber zu Ende bringen.

**Freischalten:** Man beginnt mit rund 25 einfachen Stücken aus allen fünf Familien. Nach jeder Expedition kommen etwa zwölf dazu, zuerst die Auslöser und Brücken. Bis Stufe 8 ist alles da.

**Bilder:** 80 neue Stücke (51 Fundstücke, 6 Leitstücke, 23 Rezepte), also vier Sammelbilder mit je 20.

**Ablauf:** alles auf einem Seitenzweig bauen und erst veröffentlichen, wenn alle 120 Stücke mit Bild da sind. Eine Zwischenfassung mit wenigen Stücken wäre wieder halb. Reihenfolge: Regel und großer Rucksack → Laden → neue Stücke und Rezepte → Kampfanzeige, Bilanz, Kodex, Einführung → ausgleichen und eichen → durchklicken. Der Aufsatz liegt in `skizzen/gross/`.

### Paket K im Feinen: Ketten im Flüsterwald (Skizzen 41 bis 43; Vorschlag vom 24.12., nicht gebaut, geht in Paket G auf)
**Wunsch des Nutzers (24.12.):** „Können wir nicht spieltiefe durch sowas reinbringen? Und nicht gefühlt 20 verschiedene Mechaniken ins Spiel bringen“ (mit einer Analyse von Oaken Tower). Zum Ausarbeiten dieses Konzepts hat er „Ja“ gesagt, gebaut wird erst nach einem weiteren Okay.

**Die eine Regel:** Jedes Fundstück hat ein Wann und ein Was. Was ein Stück bewirkt, kann das Wann des nächsten sein.
- Wie heute muss ein Fundstück Ausrüstung berühren. Diese Helden sind seine Träger: Bei ihnen passiert das Wann, und für sie alle wirkt das Was.
- Jede Familie hat ein Stück, das seine Nachbarn auslöst: Wetzstein (Krit), Rindenstück (getroffen), Honigwabe (geheilt), Glühwürmchenglas (Fähigkeit), Sporenbeutel (vergiftet). Berührte Fundstücke lösen dann sofort mit aus, auch wenn ihr eigenes Wann gerade nicht passiert.
- Ein Auslöser kann einen anderen auslösen, so entstehen lange Ketten. Die einzige Bremse ist seine Pause: 2,5 / 2 / 1,5 Sekunden mit ★ / ★★ / ★★★. Alle anderen Stücke lösen aus eigener Kraft höchstens alle zwei Sekunden aus.
- Ausnahme mit eigener Uhr: Leuchtpilz und Moosherz. Alle anderen Ketten beginnen bei einem Helden.
- Rezepte erben beide Wann und beide Was ihrer Zutaten.
- Verwandte daneben stärken wie bisher das Was um 25 %, nicht die Pause eines Auslösers (sonst werden späte Ketten endlos).

**Alle Waldfunde (Werte mit einem Stern, je Stern noch einmal so viel):**

| Familie | Fundstück | Wann | Was |
|---|---|---|---|
| Jagd | **Wetzstein** | Krit | löst Nachbarn aus |
| | Bärenkralle | Krit | +20 % Angriff bis Kampfende |
| | Natternzahn | Krit | 35 % des Angriffs als Gift |
| | Jagdhorn | Kampfbeginn, Gegner fällt | +50 % Tempo, 5 Sekunden |
| | Wolfsfährte | Gegner fällt | +1 % Angriff bis zum Ende der Expedition |
| | Eschenzweig | immer | +70 % Krit |
| | Leitwolf (Glanzstück) | Gegner fällt | +10 % Angriff, +5 % Tempo |
| Dorn | **Rindenstück** | getroffen | löst Nachbarn aus |
| | Dornenranke | getroffen | sticht mit 8 % des Lebens |
| | Klettenkranz | getroffen | +2 Rüstung bis Kampfende |
| | Schlehenzweig | Schild erhalten | sticht mit 7 % des Lebens |
| | Moosherz | alle 4 Sekunden | 2,5 % Schild |
| | Runenstein | immer | +18 % Leben |
| | Urwurzel (Glanzstück) | immer | Stiche treffen auch die Gegner daneben (40 %) |
| Blüte | **Honigwabe** | geheilt | löst Nachbarn aus |
| | Bienenkorb | geheilt | Bienen: 200 % des Angriffs |
| | Wachssiegel | geheilt | 1,2 % Schild |
| | Löwenzahn | Fähigkeit | 1,5 % Heilung |
| | Keimling | nach dem Sieg | wächst weiter wie heute |
| | Bernsteintropfen (Glanzstück) | Held fällt | steht einmal wieder auf |
| Mond | **Glühwürmchenglas** | Fähigkeit | löst Nachbarn aus |
| | Irrlicht | Fähigkeit | 260 % des Angriffs auf drei Gegner |
| | Morgentau | Fähigkeit | Fähigkeiten 25 % stärker bis Kampfende |
| | Mondsplitter | Kampfbeginn, Fähigkeit | +15 Mana |
| | Wächterauge | Großangriff | wehrt ihn ab wie heute |
| | Vollmond (Glanzstück) | Fähigkeit | wirkt doppelt |
| Pilz | **Sporenbeutel** | vergiftet | löst Nachbarn aus |
| | Hexenröhrling | vergiftet | 2 % Heilung |
| | Fliegenpilz | Treffer | 25 % des Angriffs als Gift |
| | Nebelmorchel | Fähigkeit | 14 % Gift auf alle Gegner |
| | Leuchtpilz | alle 3 Sekunden | 1,5 % Heilung |
| | Krötenkrone (Glanzstück) | immer | Gift zählt doppelt |
| Alle | Feenstaub (Glanzstück) | immer | berührte Fundstücke: +1 Stern |

**Drei Ketten als Beispiel:**
1. Eschenzweig macht viele Krits → Wetzstein → Irrlicht und Nebelmorchel, ohne dass jemand seine Fähigkeit wirkt.
2. Leuchtpilz heilt → Honigwabe → Irrlicht und noch einmal der Leuchtpilz, der wieder heilt.
3. Der Tank wird getroffen → Rindenstück → Moosherz gibt ihm einen Schild → Schlehenzweig sticht.

**Aus neun Regeln werden sechs:** Berühren (mit Wann und Was) · Familien · aufeinander ziehen (Verschmelzen, Rezepte und Vereinen in einem) · Seitentasche · Glanzstück-Wahl · Sternfelder. Aufladen fällt weg: Kristalle lösen einfach alle paar Sekunden aus. Danach kommt keine weitere Regel dazu. Neue Gebiete bringen neue Stücke mit anderem Wann und Was.

**Es fallen weg, wenn der Nutzer zustimmt:** Runen (R2), Hitze und Feuerstellen (Aschewacht), die Kniffe der Gebiete 4 bis 10, Gelände und Aufgaben im Kampf (V2).

**Was der Spieler sieht:**
- Rucksack (Skizze 41): Vom Auslöser zeigt ein kleiner Pfeil in seiner Familienfarbe auf jeden Nachbarn, den er auslöst. Das Info-Fenster bleibt, wie es ist: groß das Was, klein darunter das Wann, unten grün, welche Nachbarn mitmachen.
- Kampf (Skizze 42): Die Medaillons leuchten nacheinander auf, der Auslöser liegt links vor den Stücken, die er auslöst.
- Übersicht (Skizze 43): alle Waldfunde mit Wann und Was.

**Einführung:** Die ersten Fundstücke eines neuen Spielers sind einfache (heute ist der Wetzstein das Beispielbild, das ändert sich). Ein Auslöser kommt erst ins Angebot, wenn schon zwei Fundstücke im Rucksack liegen.

**Probe-Messung (Aufsatz auf 0.9.121, Boss der Stufe 10 mit echter Ausrüstung; Zahl = wie stark der Gegner sein darf, ohne Fundstücke 1,07):**

| Rucksack | heute | mit Ketten | ohne Auslöser | hastig gepackt |
|---|---|---|---|---|
| Jagd | 3,33 | 2,72 | 2,27 | 2,09 |
| Dorn | 2,80 | 2,62 | 2,59 | 2,10 |
| Blüte | 2,10 | 3,12 | 2,55 | 2,02 |
| Mond | 2,49 | 2,83 | 2,37 | 1,80 |
| Pilz | 2,26 | 2,45 | 1,78 | 1,66 |
| Krit und Mond | 2,59 | 2,34 | 2,33 | 1,72 |
| Krit und Bienen | 1,81 | 2,12 | 1,68 | 1,44 |
| Honig und Mond | 1,77 | 2,15 | 1,49 | 1,52 |
| Sporen, Krit und Mond | 2,79 | 2,80 | 1,95 | 1,74 |
| Dorn und Mond | 2,57 | 2,23 | 1,82 | 1,52 |
| bunt ohne Plan | 1,89 | 1,68 | 1,76 | 1,42 |

- Die fünf Familien liegen näher beieinander als heute (2,45 bis 3,12 statt 2,10 bis 3,33).
- Auslöser machen im Schnitt gut 20 % stärker, in den besten Fällen über 40 %. Ohne Plan bringen sie nichts.
- Hastig gepackt ist im Schnitt rund 30 % schwächer. Heute sind es rund 28 %: Sauber packen lohnt sich also ähnlich wie bisher, neu ist, welche Stücke zusammenpassen.
- Zwölf Zufalls-Sammlungen (mit den Werten kurz vor der letzten Änderung): im Mittel 2,1, heute genauso.
- Spät in der Expedition (★★ und ★★★, dreifach so harter Gegner): 2,8 bis 5,5, heute 2,3 bis 5,0. Mit kürzeren Pausen (2 / 1,5 / 1 Sekunde, dazu durch Verwandte verkürzt) kamen Dorn auf 9,8 und Blüte auf 7,3. Deshalb die längeren Pausen und weniger Schild und Heilung.
- Offen fürs Bauen: Blüte, Mond und Dorn kämpfen gegen den Boss 42 bis 83 Sekunden (heute 32 bis 67), das soll kürzer werden. Der Mess-Packer findet nicht jede gute Kette. Danach alle Stufen von 2 bis 20 neu eichen, so schwer wie jetzt oder schwerer.

**Umfang:** Keine neuen Bilder nötig. Zwei Pakete: K1 Wald (Regel, 33 Fundstücke, Anzeige, neu eichen), K2 Grotte (Kristalle nach derselben Regel, Vereinen und Verschmelzen zusammenlegen). Der Aufsatz mit allen Werten liegt in `skizzen/ketten/`.

### Begegnungen und Runen im Feinen (Skizzen 29 bis 35; Begegnungen gebaut in 0.9.118, Runen noch nicht)
Idee aus Oaken Tower (Hinweis des Nutzers vom 24.12.), Konzept mit seinem „Okay“ ausgearbeitet. Das ist der Plan vor dem Bau; wo der Abschnitt „Paket R1“ darüber etwas anderes sagt, gilt der. Die Runen warten auf ein eigenes Okay.

**In fünf Sätzen**
1. Jede Expedition hat genau zwei Begegnungen, eine im ersten und eine im zweiten Abschnitt.
2. Dort stehen jeweils zwei Figuren nebeneinander auf der Karte, und dein Weg entscheidet, zu wem du kommst.
3. Jede Figur macht zwei gute Angebote, und du bekommst nur eines davon.
4. Fast alle Angebote verändern den Rucksack, die Helden oder die Herzen dieser Expedition.
5. Ab Stufe 19 näht die Runenstickerin eine Rune auf ein Feld deiner Wahl, und um dieses Feld herum packst du den Rest der Expedition.

**Warum das dem Spiel guttut:** Heute liegt auf einem Weg im Schnitt etwa eine Begegnung, manchmal gar keine. Es gibt sechs, in jedem Gebiet dieselben, und keine berührt den Rucksack. Vorher sieht man nur „eine unbekannte Begegnung“. So wird aus einem Zufall eine Entscheidung, die man planen kann.

#### Die Regel auf der Karte (Skizzen 31 und 32)
- Abschnitt 1: Ebene 2 oder 3 besteht nur aus zwei Begegnungen. Abschnitt 2: ebenso Ebene 2 oder 3. Abschnitt 3 hat keine, dort zeigt sich, was man daraus gemacht hat.
- Auf den übrigen Ebenen gibt es keine Begegnungen mehr, dafür mehr Kämpfe.
- Jede Figur steht mit ihrem Bild auf der Karte. Antippen zeigt beide Angebote schon vorher, auch wenn sie noch nicht erreichbar ist.
- Niemand begegnet dir in einer Expedition zweimal.
- Gerechnet über 40.000 Wege:

| Je Expedition im Schnitt | Kämpfe | Begegnungen | Lagerfeuer und Händler |
|---|---|---|---|
| heute | 7,5 | 1,1 | 2,4 |
| neu | 7,2 | 2,0 | 1,9 |

- Weniger Lagerfeuer heißt weniger Herzen. Das ist gewollt.

#### Die Figuren im Flüsterwald (ab Stufe 5)
Bis Stufe 4 bleiben die heutigen sechs Begegnungen, weil es dort noch keine Fundstücke gibt.

| Figur | Angebot 1 | Angebot 2 | ab Stufe |
|---|---|---|---|
| Der müde Wanderer | **In den Korb greifen:** eins von drei Fundstücken, ab Stufe 9 mit ★★ | **Seine Schuhe flicken:** +6 Sternfunken | 5 |
| Der Honigbaum | **Honig naschen:** +1 Herz, auch über drei hinaus | **Wachs mitnehmen:** ein Fundstück deiner Wahl steigt um einen Stern (vor Stufe 9: +5 Sternfunken) | 5 |
| Der Wunschbrunnen | **Ein Fundstück wünschen:** eines deiner Wahl liegt kostenlos im nächsten Angebot | **Um Segen bitten:** einen von drei Segen wählen | 5 |
| Der Glühwürmchen-Reigen | **Ihnen folgen:** ein Held mit einem Stern steigt auf zwei | **Ein Glas füllen:** die nächsten drei Siege bringen je 3 Sternfunken mehr | 5 |
| Die moosige Truhe (riskant) | **Aufbrechen:** Beute für zu Hause, selten oder episch; in einem von vier Fällen kostet es ein Herz | **Das Moos durchsuchen:** +5 Sternfunken | 5 |
| Der Pilzkreis (riskant) | **Ein Fundstück hineinlegen:** in zwei von drei Fällen steigt es um zwei Sterne, sonst verschwindet es | **Selbst hineintreten:** kostet ein Herz, dafür die ganze Gruppe +20 % Leben | 9 |

#### Die Figuren in der Kristallgrotte

| Figur | Angebot 1 | Angebot 2 | ab Stufe |
|---|---|---|---|
| Der Spiegelsee | **Ein Fundstück spiegeln:** du bekommst es ein zweites Mal, mit gleich vielen Sternen | **Einen Helden spiegeln:** ein Held mit einem Stern steigt auf zwei | 11 |
| Die Tauschhändlerin, eine alte Fledermaus | **Tauschen:** ein Fundstück gegen ein anderes deiner Wahl mit gleich vielen Sternen, dazu 3 Sternfunken | **Handeln:** Fundstücke kosten bis zum nächsten Elitekampf 1 statt 2 Sternfunken | 11 |
| Das Echo | **Einen Segen rufen:** einen von drei Segen wählen | **Den Sieg rufen:** die nächsten zwei Siege zahlen doppelte Sternfunken | 11 |
| Der Steinschleifer (Skizze 33) | **Kristall schleifen:** ein Kristall deiner Wahl lädt 2 Sekunden schneller | **Fundstück polieren:** ein Fundstück deiner Wahl steigt um einen Stern | 14 |
| Der alte Schacht (riskant) | **Hinabsteigen:** kostet ein Herz, dafür wählst du ein zweites Glanzstück aus zweien | **Erz sammeln:** +6 Sternfunken | 18 |

- Ein Angebot nimmt nie das letzte Herz. Wer nur noch eines hat, kann diese Angebote nicht wählen.
- „Riskant“ steht am Angebot, die Folge steht im Text. Nichts davon ist versteckt.
- **Aschewacht** (kommt mit Paket D2), erste Ideen: Der Köhler hebt eine Glut um einen Stern oder versetzt eine Feuerstelle auf ein Feld deiner Wahl.
- Gebiete ohne eigene Figuren nutzen bis zu ihrem Paket die der Grotte.

#### Runen (neue Regel ab Stufe 19, Skizzen 29, 30, 34 und 35)
**Die Regel in einem Satz:** Eine Rune gehört zu einem Feld im Rucksack und wirkt auf das Fundstück, das dort liegt.

| Rune | Wirkung | Wozu |
|---|---|---|
| **Kraftrune** | Das Fundstück wirkt anderthalbmal so stark. | sofort stark |
| **Wuchsrune** | Das Fundstück wird nach jedem Sieg 20 % stärker, höchstens doppelt so stark. | anfangs nichts, ab dem dritten Sieg besser als die Kraftrune |
| **Bannerrune** | Das Fundstück stärkt die ganze Gruppe. | für Stücke, die sonst wenige Helden erreichen |
| **Taktrune** | Der Kristall lädt schneller und ist zu Beginn schon voll. | nur, wo es Kristalle gibt |

- Die Runenstickerin steht ab Stufe 19 in jeder Expedition bei der ersten Begegnung, neben einer anderen Figur. Sie bietet zwei der vier Runen an.
- Höchstens eine Rune je Expedition. Das Feld suchst du aus, danach bleibt sie dort bis zum Ende.
- Das Fundstück darauf darfst du jederzeit wechseln. Ausrüstung und Glanzstücke nehmen keine Rune an.
- **Warum das ein echtes Packrätsel ist:** Das beste Feld für die Rune ist das mit den richtigen Nachbarn, und genau dort liegt meist schon ein Stück.
- **Die Feuerstellen der Aschewacht (ab 24) sind dieselbe Technik.** Wer Runen kennt, versteht sie sofort.
- **Ausnahme von einer alten Regel:** Bisher wirkt nichts im Rucksack auf die ganze Gruppe (Entscheidung 4). Die Bannerrune tut es, aber nur für ein Fundstück und nur, wenn man dafür auf die anderen Runen verzichtet.

#### Probe-Messung
Verfahren: ein gut gepackter Rucksack der Mustergruppe, dann derselbe Rucksack mit dem Angebot auf dem besten Feld oder Stück. Gemessen wird, um wie viel stärker die Gegner sein dürfen (Aufstellungen im Kampf gegen den Boss und zwei weitere Kämpfe). Acht Wege: vier der Grotte auf Stufe 20 (Gewitter, Panzer, Zauber, Takt), vier des Waldes auf Stufe 10 (Rudel, Bollwerk, Zauber, Wachstum).

| Angebot | Stufe 20, vier Wege | Stufe 10, vier Wege |
|---|---|---|
| Fundstück +1 Stern | 4 / 10 / 3 / 12 % | 5 / 13 / 5 / 0 % |
| Held steigt auf zwei Sterne | 2 / 24 / 5 / 9 % | 5 / 6 / 4 / 1 % |
| Kristall 2 Sekunden schneller | 6 / 6 / 11 / 12 % | – |
| Kraftrune (anderthalbfach) | 6 / 10 / 7 / 8 % | 8 / 13 / 12 / 10 % |
| Wuchsrune, voll gewachsen (doppelt) | 13 / 27 / 2 / 12 % | 16 / 28 / 38 / 17 % |
| Bannerrune | 21 / 5 / 15 / 2 % | 8 / 1 / 7 / 1 % |
| Taktrune (2 Sekunden schneller und voll) | 9 / 9 / 25 / 12 % | – |

- **Die Angebote lohnen sich, und keines ist immer das beste.** Beim Panzer-Weg ist es der Held oder die Wuchsrune, beim Gewitter die Bannerrune, beim Zauber die Taktrune.
- **Kurz gegen lang geht auf:** Die Kraftrune hilft ab dem nächsten Kampf, die Wuchsrune ist am Ende etwa doppelt so viel wert.
- **Die Taktrune ist beim Zauber-Weg zu stark** (25 %). Beim Bau prüfe ich 1 statt 2 Sekunden.
- **Verworfen:** eine Kreuzrune, mit der ein Stück auch über Eck berührt. Sie brachte 0 bis 6 %, das spürt niemand.
- **Nebenbei gefunden:** Angriff und Tempo für die ganze Gruppe bringen heute fast nichts. Das Training am Lagerfeuer (+8 % Angriff) liegt bei höchstens 2 %, +16 % Angriff bei 1 bis 6 %, der Segen „Flinke Pfoten“ bei höchstens 4 %. „Eichenkraft“ (+20 % Leben) bringt 7 bis 19 %. Damit eine Segen-Wahl eine echte Wahl ist, hebe ich die schwachen auf das Niveau der Eichenkraft, zusammen mit den Begegnungen.
- **Noch nicht gemessen:** das zweite Glanzstück aus dem Schacht, das Wünschen, Tauschen und Handeln und alle Sternfunken-Beträge. Sie werden beim Bau so eingestellt, dass beide Angebote einer Figur ungefähr gleich viel wert sind.
- **Grenze:** Je Weg ist es ein einziger Rucksack, einzelne Zahlen schwanken um einige Punkte.

#### Das Spiel bleibt schwer
Alles, was man hier gewinnt, wird in die Gegner eingerechnet. Die Stufen 5 bis 20 werden danach neu geeicht, mit den Zielen aus „Das Spiel wird schwer“: mit gutem Packen höchstens jede dritte Expedition, beim Boss höchstens jede vierte. Wer an den Begegnungen vorbeispielt, hat es also schwerer als heute.

#### Einführung
| Stufe | Neu |
|---|---|
| 5 | Begegnungen mit zwei Angeboten. Keine neue Regel, deshalb keine Karte. |
| 9 | Angebote mit Sternen, Pilzkreis (die Regel „Verschmelzen“ kommt ohnehin hier) |
| 11, 14, 18 | Figuren der Grotte, sobald ihre Regel offen ist |
| **19** | **Runen**, mit eigener Karte. Die einzige freie Stufe der Grotte; bis zur Hitze (21) liegen zwei Stufen dazwischen. |

- Auf Stufe 18 kommt die Glanzstück-Wahl, direkt davor. Sie ist eine Belohnung und keine Packregel, deshalb halte ich den Abstand für vertretbar.

#### Bedenken
- **Mehr Tipps:** Manche Angebote brauchen einen zweiten Schritt, die Wahl des Stücks oder Feldes. Er bleibt deshalb im selben Fenster (Skizze 33), nur das Einnähen zeigt den Rucksack.
- **Noch eine Farbe im Rucksack:** Türkis für Runen neben Grün, Blauviolett und Gold. In der Skizze bleibt es ruhig, weil es nur ein Feld ist.
- **Laufende Expeditionen** behalten ihre alte Karte bis zum Ende.

#### Aufteilung
| Paket | Inhalt | braucht vom Nutzer |
|---|---|---|
| R1 | Kartenregel, elf Figuren mit ihren Angeboten, Vorschau auf der Karte, Fenster mit Wahl des Stücks, Segen und Training angleichen, Stufen 5 bis 20 neu eichen | ein Sammelbild (4×3: elf Figuren und die Runenstickerin) |
| R2 | vier Runen ab Stufe 19, Einnähen, Anzeige im Laden, im Kampf und in der Bilanz, Kodex-Seite, Stufen 19 und 20 neu eichen | nichts (dasselbe Sammelbild) |

Danach folgt die Aschewacht (D1 bis D3).

#### Skizzen
| Nr. | Zeigt |
|---|---|
| 29 | Die Runenstickerin bietet zwei Runen an |
| 30 | Laden: Fundstück auf der Bannerrune, freies Feld mit Wuchsrune (nur zum Zeigen; im Spiel gibt es eine Rune je Expedition) |
| 31 | Karte: zwei Begegnungen nebeneinander, der Weg entscheidet |
| 32 | Vorschau auf der Karte: beide Angebote des Steinschleifers |
| 33 | Begegnung: Angebot gewählt, Kristall ausgesucht, vorher und nachher |
| 34 | Rune einnähen: Feld antippen, die Wirkung steht darunter |
| 35 | Kodex: die vier Runen |

In den Skizzen fehlen noch die Bilder der Figuren.

### Paket D im Feinen: Die Aschewacht (Skizzen 25 bis 28; Vorschlag vom 23.12., noch nicht gebaut)
Gebaut wird erst nach dem Okay des Nutzers. Alle Zahlen stammen aus einer Probe-Messung: Schatz, Hitze und Großangriffe sind nur im Testlauf nachgebaut.

**Paket D in fünf Sätzen**
1. Die Stufen 21 bis 30 bekommen einen eigenen Schatz aus 20 Fundstücken und vier Rezepten.
2. Acht davon sind Glut: Sie werden im Kampf immer heißer und damit immer stärker.
3. In jeder Expedition glühen drei andere Felder des Rucksacks, deshalb packt man jedes Mal neu.
4. Das Feuer nimmt auf dem Brett Platz weg: Wer dicht steht, brennt gemeinsam.
5. Der Turmwächter ist die dritte Prüfung und ein Wettlauf: Er setzt Reihe um Reihe in Brand, während die eigene Glut heißer wird.

#### Der Kniff: Hitze (neue Regel ab Stufe 21, Skizze 25)
**Die Regel in einem Satz:** Glut wird im Kampf alle 5 Sekunden heißer, und je mehr Glut sie berührt, desto heißer kann sie werden.

- Jede Glut beginnt mit Hitze 1. Allein kommt sie bis Hitze 2, mit jeder berührten Glut eine Stufe weiter, höchstens bis 5.
- Die Wirkung zählt je Hitze. Eine Fackel mit Hitze 5 ist fünfmal so stark wie am Anfang.
- Die höchste Hitze steht immer am Stück. Rechnen muss man nichts.
- Ausrüstung aus Feuer zählt als berührte Glut: Glutklinge, Glutzweig, Funkenschleuder, Morgenrot, Glutherz.
- ★★ und ★★★ verstärken die Wirkung, nicht die Hitze.
- **Glut ist im Laden orange**, andere Fundstücke grün, Kristalle blauviolett, Glanzstücke golden.
- **Warum das ein echtes Packrätsel ist:** Jede Seite, an der Glut liegt, fehlt für die Ausrüstung eines Helden. Heiß oder viele Helden: Beides zugleich geht nicht.
- **Warum es sich anders kämpft als die Grotte:** Kristalle wirken im Takt, Glut ist am Anfang schwach und am Ende stark. Die Gruppe muss den Anfang überstehen.

#### Feuerstellen (neue Regel ab Stufe 24, Skizze 25)
**Die Regel in einem Satz:** In jeder Expedition glühen drei Felder deines Rucksacks, und Glut darauf startet zwei Stufen heißer.

- Die Felder liegen in jeder Expedition woanders und bleiben bis zu ihrem Ende gleich.
- In der Messung sah der beste Rucksack bei jeder Lage anders aus. Wer die Lage nutzt, wird bis zu 10 % stärker.
- **Das ersetzt die „Taschen im Lauf“** (Felder für Sternfunken kaufen). Die Messung sprach dagegen: Knapp sind die Sternfunken, nicht der Platz. Alle elf Zusatzfelder brachten bei gleich vielen Sternfunken nichts. Fünf Sternfunken dafür auszugeben machte die Gruppe etwa 15 % schwächer. Erst mit 30 statt 24 Sternfunken brachten sie rund 10 %. Der Kauf wäre also eine Falle. Die Idee passt vielleicht in ein späteres Gebiet mit mehr Sternfunken.

#### Der Schatz der Aschewacht
Zum ersten Mal haben Fundstücke eigene Formen. Bisher waren alle 1×1.

| Stück | Art | Form | ab Stufe | Wirkung mit ★ (★★ doppelt, ★★★ dreifach, wenn nichts anderes dasteht) |
|---|---|---|---|---|
| Kohlestück | Glut | 1×1 | 21 | +17 % Angriff je Hitze |
| Fackel | Glut | 1×2 | 21 | Treffer setzen Gegner 3 Sekunden in Brand: 25 % Angriff je Sekunde und Hitze |
| Ofenkachel | Glut | 1×1 | 21 | 5,5 % weniger Schaden je Hitze, zusammen höchstens 65 % |
| Kerzenstumpf | Glut | 1×1 | 21 | jede Fähigkeit schlägt eine Stichflamme: 75 % Angriff je Hitze, auch auf Nachbarn des Ziels |
| Wärmstein | Glut | 1×1 | 22 | heilt 0,9 % Leben je Sekunde und Hitze |
| Feuersalamander | Glut | 2×1 | 23 | +15 % Tempo je Hitze |
| Teekessel | Glut | 2×2 | 24 | jede Fähigkeit gibt dem Träger und seinen Nachbarn einen Schild: 4,5 % Leben je Hitze |
| Lavastein | Glut | 2×2 | 25 | platzt alle 5 Sekunden: 160 % Angriff je Hitze um das Ziel |
| Schürhaken | Fundstück | 1×3 | 21 | +60 % Schaden gegen Brennende |
| Rußmaske | Fundstück | 1×1 | 21 | die ersten 10 Sekunden 30 % weniger Schaden (45 / 60 %) |
| Löscheimer | Fundstück | 1×2 | 21 | +15 % Leben, Feuer der Gegner schadet nur halb (25 % / gar nicht) |
| Hufeisen | Fundstück | 1×1 | 21 | +20 % Krit, +10 % Angriff |
| Zunderdose | Fundstück | 1×1 | 23 | berührte Glut startet zwei Stufen heißer |
| Blasebalg | Fundstück | 2×1 | 23 | heizt berührte Glut eine Sekunde schneller |
| Aschenurne | Fundstück | 1×2 | 24 | jeder besiegte Gegner: +35 % Angriff bis Kampfende und 35 % Leben |
| Alarmglocke | Fundstück | 1×1 | 25 | jeder Großangriff: 5 Sekunden +80 % Tempo |
| Ewige Flamme | Glanzstück | 1×2 | 21 | berührte Glut startet mit voller Hitze |
| Drachenherz | Glanzstück | 1×1 | 21 | berührte Glut wird immer heißer, ohne Grenze, und zwei Sekunden schneller |
| Phönixfeder | Glanzstück | 1×2 | 21 | steht einmal mit halbem Leben wieder auf und verbrennt alle ringsum |
| Drachenatem | Glanzstück | 1×2 | 21 | Brand springt auf die Nachbarn des Ziels über |

- Preise wie bisher: 2 Sternfunken. Die Glanzstück-Wahl läuft wie in der Grotte, hier gleich ab Stufe 21.
- **Vier eigene Rezepte:** Kohlestück + Fackel = Pechfackel (1×2), Ofenkachel + Wärmstein = Kachelofen (2×2), Kerzenstumpf + Teekessel = Stövchen (2×2), Feuersalamander + Blasebalg = Hausdrache (2×2). Im Spiel findet man sie selbst heraus.
- **Sammelbild (6×4):** die 20 Stücke und die vier Rezepte. Den Prompt gibt es nach dem Okay.

#### Vier Wege
- **Brand:** Fackel, Lavastein, Schürhaken; dazu der Drachenatem. Alles brennt, wenig Schutz.
- **Schmiede:** Ofenkachel, Wärmstein, Löscheimer, Teekessel; dazu die Phönixfeder. Hält aus, bis der Ofen glüht.
- **Dampf:** Kerzenstumpf, Teekessel, Rußmaske oder Zunderdose; dazu die Ewige Flamme. Lebt von Fähigkeiten, auch für Lyra und Pippa.
- **Asche:** Kohlestück, Feuersalamander, Aschenurne; dazu das Drachenherz. Wird mit jedem besiegten Gegner stärker.

#### Der Kampf (Skizzen 26 und 27)
- Glut liegt links in der Rucksack-Leiste. Ihr Ring füllt sich bis zum nächsten Heizen, die Zahl daneben ist die Hitze. Das Medaillon wird dabei von Rot über Orange bis Weiß heller.
- **Lavabrocken** (Lavagolem, Feld-Angriff, ab Stufe 22): trifft neun Felder auf einmal, die Mitte härter. Wer dicht steht, verliert viel.
- **Lauffeuer** (Glutschlange, Ziel-Angriff, ab Stufe 27): setzt einen Helden 4 Sekunden in Brand und springt auf alle über, die direkt neben ihm stehen.
- **Leuchtfeuer** (Turmwächter): Jeder Einschlag setzt die nächste eigene Reihe in Brand, von hinten nach vorn, bis zum Ende des Kampfes. Wer ihn stört, gewinnt Zeit.
- **Neue Kampfpläne:** Brandnest (Brandstifter und Rammbock, ab Stufe 26) und Glutwall (Schildträger und Brandstifter, ab Stufe 29). Dazu die bekannten Pläne aus Wald und Grotte.
- **Feste Stärke bis Stufe 30**, mit dem ganzen Spieler gemessen (Beute, Training, Gebäude, gescheiterte Anläufe). Die Zielwerte aus „Das Spiel wird schwer“ gelten hier genauso.

#### Der Boss als Prüfung (Probe-Messung)
Typischer Spieler der Stufe 30 mit 24 Sternfunken gegen den Turmwächter, zwei Fassungen des Kampfes, je 40 sinnvolle Aufstellungen.

| Rucksack | stärker als leer | gewinnt mit … der Aufstellungen |
|---|---|---|
| leer | 1,0-fach | 0 % |
| nur Ausrüstung, gut gelegt | 2,5-fach | 1 % |
| schlampig (vier oder fünf Fundstücke, achtlos gelegt) | 2,4- bis 2,8-fach | 0 und 1 % |
| bunt gemischt, gut gelegt | 2,6- bis 2,9-fach | 3 und 6 % |
| **Brand** (drei Fassungen, eine mit Drachenatem) | 3,1- bis 3,4-fach | 4, 21 und 23 % |
| **Schmiede** (zwei Fassungen) | 2,8- bis 3,4-fach | 4 und 44 % |
| Schmiede mit Phönixfeder | 3,6-fach | 36 % |
| **Dampf** (drei Fassungen, eine mit Ewiger Flamme) | 3,6-fach | 54, 61 und 65 % |
| **Asche** | 3,4-fach | 24 % |
| Asche mit Drachenherz | 3,2-fach | 13 % |

- **Alle vier Wege kommen durch, ohne Plan fast nichts.** Schlechte Fassungen eines Weges scheitern auch.
- **Der Anfang entscheidet:** In verlorenen Kämpfen fallen Kael und Elowen nach 7 bis 9 Sekunden, gewonnene dauern im Mittel 30 Sekunden. Genau dafür sind Rußmaske, Zunderdose und Feuerstellen da.
- **Noch nicht im Gleichgewicht:** Dampf ist zu stark, das Drachenherz bringt zu wenig. Das wird beim Bau mit dem echten Code angeglichen, und zwar nach oben: Die Gegner richten sich nach den starken Wegen.

#### Einführung über die Stufen

| Stufe | Neue Regel oder neuer Gegner (höchstens eins) | Neu im Angebot |
|---|---|---|
| 21 | **Hitze** | Kohlestück, Fackel, Ofenkachel, Kerzenstumpf, Schürhaken, Rußmaske, Löscheimer, Hufeisen, die vier Glanzstücke zur Wahl |
| 22 | Lavabrocken | Wärmstein |
| 23 | – (Dorf: Braukessel, heute 21) | Feuersalamander, Zunderdose, Blasebalg |
| 24 | **Feuerstellen** | Teekessel, Aschenurne |
| 25 | – | Lavastein, Alarmglocke |
| 26 | Brandstifter (Kampfplan Brandnest) | – |
| 27 | Lauffeuer | – |
| 28 | – | – |
| 29 | Kampfplan Glutwall | – |
| 30 | – (die Prüfung) | – |

- Der Braukessel rückt von 21 auf 23, damit Stufe 21 nur die Hitze erklärt. Wer ihn schon hat, behält ihn.

#### Bedenken und ehrliche Grenzen
- **Formen der Fundstücke:** Die Seitentasche, das Verschmelzen und die Rezepte rechnen heute damit, dass ein Fundstück ein Feld braucht. Das muss beim Bau überall geprüft werden, vor allem wenn aus zwei kleinen Stücken ein großes wird und der Platz fehlt.
- **Drei Farben im Rucksack** (grün, orange, golden) und dazu die Feuerstellen: In der Skizze bleibt es übersichtlich, auf dem iPhone muss es sich noch zeigen.
- Alle Werte sind Probe-Werte und werden beim Bau neu gemessen, auch die normalen Kämpfe.

#### Aufteilung
| Paket | Inhalt | braucht vom Nutzer |
|---|---|---|
| D1 | Gegner: Mustergruppe bis Stufe 30, feste Stärken, Kampfpläne, Lavabrocken, Lauffeuer, Leuchtfeuer. Bis D2 gilt weiter der Kristallschatz, danach wird neu geeicht. | nichts |
| D2 | Schatz der Aschewacht (16 Stücke mit Formen), Hitze, Feuerstellen, Kampfanzeige, Kodex-Seite, Braukessel auf Stufe 23 | ein Sammelbild (24 Bilder) |
| D3 | vier Glanzstücke der Aschewacht und vier Rezepte | nichts (dasselbe Sammelbild) |

#### Skizzen
| Nr. | Zeigt |
|---|---|
| 25 | Laden: Glut mit ihrer höchsten Hitze, drei Feuerstellen, Infofeld |
| 26 | Kampf: Hitze in der Rucksack-Leiste, der Lavagolem holt zum Lavabrocken aus |
| 27 | Boss: Zwei Reihen brennen, die dritte ist markiert |
| 28 | Kodex, Reiter „Funde“: „Schatz der Aschewacht“ mit 20 Kacheln |

Die Bilder der Fundstücke sind in den Skizzen gezeichnete Platzhalter.

## 3. Weg selbst bauen (Landschaftskarten)

**Zurückgestellt** (Nutzer am 23.12.: „Ich würd mal des mit dem weg bauen erst mal weglassen. Machen wir anders weiter“). Nicht abgelehnt, aber erst wieder vorschlagen, wenn der Nutzer danach fragt.

### Spielidee
Zu Beginn jedes Abschnitts ziehst du **4 Landschaftskarten** und legst **3** davon als Weg bis zur Elite.
- Jede Landschaft bringt bestimmte Stationen mit.
- Die Reihenfolge zählt. Wer z. B. angeschlagen ist, legt die Lichtung direkt vor die Elite.
- Bestimmte Karten nacheinander ergeben **Besonderes.**

### Regeln
- Ein Abschnitt besteht wie heute aus 3 Wegstufen und der Elite. Neu ist, dass **du** die 3 Wegstufen auswählst.
- Jede Karte erzeugt eine Wegstufe mit 2 bis 3 Stationen. Zwischen den Stationen wählst du weiter deinen Weg wie heute.
- **Die Karte zeigt vorher genau, was kommt**, als kleine Symbole der Stationen. Nur „Begegnung“ bleibt eine Überraschung.
- Eine Karte bleibt ungenutzt. Auch das ist eine Entscheidung.
- Die nicht gebauten Abschnitte liegen im Nebel. Nur ihre Elite am Ende sieht man.

**Flüsterwald-Stapel (erste Fassung):**

| Karte | Stationen | ab Stufe |
|---|---|---|
| Wald | 2 Kämpfe, 1 Begegnung | 4 |
| Lichtung | Lagerfeuer, Begegnung | 4 |
| Pilzkreis | Kampf, Händler, Begegnung | 4 |
| Ruine | **Schatzwächter**, Kampf, Truhe | 5 |
| Moor | 2 **Fluchkämpfe**, Lagerfeuer | 6 |
| Kreuzweg | **Dunkler Händler**, Kampf, Begegnung | 7 |

**Kombinationen** (aufeinanderfolgende Karten):

| Kombination | Ergebnis |
|---|---|
| Wald + Wald | **Wolfsbau**: ein besonderer Rudelkampf mit Gegenstand als Belohnung |
| Lichtung + Pilzkreis | **Feenring**: das Lagerfeuer heilt 2 Herzen |
| Ruine + Moor | **Verfluchter Hort**: die Truhe enthält etwas Legendäres, ist aber von Fluchkämpfen umgeben |

- Kombinationen, die du noch nicht kennst, zeigt die Karte als „?“, bis du sie entdeckst. Danach stehen sie im Kodex.
- Entdecken soll Spaß machen.

### Optik und Bedienung
- **Das Bauen findet direkt auf der Karte statt** (wie in der Skizze):
  - Oben liegen 3 leere Lichtungen im Nebel, unten die Hand mit 4 Karten.
  - Du ziehst eine Karte auf einen Platz, oder tippst die Karte und dann den Platz an. Sofort wachsen dort die Stationen aus dem Boden.
  - Eine Kombination leuchtet mit einem goldenen Band auf.
- Umlegen geht beliebig oft, bis du auf **„Weg festlegen“** tippst.
- Langes Drücken auf eine Karte zeigt ihre Stationen im Detail.
- Die Karten tragen eigene kleine Landschaftsbilder im Stil der Spielkarten.
- Ich habe darauf geachtet, dass das schnell geht: ein Bildschirm, kein Scrollen, und etwa 10 bis 20 Sekunden je Abschnitt.

### Was gleich bleibt
- Die tägliche Herausforderung behält zufällige Karten, damit sie für alle gleich ist.
- Die Stufen 1 bis 3 bleiben wie heute, damit man zuerst das Grundspiel lernt.

### Grafiken
- Ein Sammelbild mit 8 Landschaftsvignetten (für Flüsterwald und Reserve).
- Ein Nebelrand für die unerkundeten Abschnitte.
- Die Prompts bekommst du, wenn es so weit ist.

---

## 4. Risiko auf der Karte

Die Risiko-Stationen kommen **über die Landschaftskarten** ins Spiel (Ruine, Moor, Kreuzweg). Damit greifen System 3 und 4 ineinander:
- Du entscheidest beim Bauen, wie viel Risiko du dir holst.
- Beim Gehen entscheidest du, ob du es wirklich eingehst.

### Schatzwächter, Schlüssel und Truhe
- Der **Schatzwächter** ist ein freiwilliger Kampf in Elite-Stärke. Ein Sieg bringt einen **Schlüssel.**
- Schlüssel bleiben die ganze Expedition über erhalten. Die Kopfleiste zeigt sie neben den Herzen.
- Eine **Truhe** öffnet sich nur mit Schlüssel.
  - Ihr Inhalt ist ein sicherer epischer Gegenstand oder die Wahl aus drei Segen.
  - Ohne Schlüssel kann man sie nur rütteln: +1 Sternfunke. So ist sie keine Sackgasse.
- Verlierst du gegen ihn, kostet das wie jede Niederlage ein Herz. Danach darfst du es erneut versuchen oder ohne Schlüssel weiterziehen.
- Die Entscheidung lautet: Lohnt es sich, ein Herz zu riskieren?

### Fluchkämpfe
- Ein Fluchkampf ist ein normaler Kampf mit violettem Rand.
- Die Gegner bekommen eine **zusätzliche Eigenschaft**, die in der Vorschau sichtbar ist, und sind etwas stärker.
- Dafür gibt es **doppelte Sternfunken und einen sicheren Gegenstand.**
- Das ersetzt den Fluchpfad aus der Skizze: Eine Abkürzung hätte hier keinen Wert, weil jeder Kampf auch Belohnung bringt.

### Dunkler Händler
Er tauscht **ein Herz** gegen Macht: einen legendären Gegenstand, einen Segen nach Wahl oder +8 Sternfunken.
- **Meine Empfehlung (siehe Fragen):** Der Tausch kostet **keinen Stern.**
  - Sterne messen, wie gut du kämpfst.
  - Das Risiko ist, mit weniger Herzen weiterzuziehen.
- Wie bei den Begegnungen nimmt er nie das letzte Herz. Mit nur einem Herz lehnt er ab.

### Optik
- Eigene Symbole: Truhe verschlossen oder offen, Schlüssel, Händler mit Kapuze, violetter Fluchrand.
- Eine Truhe leuchtet golden, sobald du einen Schlüssel hast.
- Das Vorschau-Popup zeigt Risiko und Lohn in zwei klaren Zeilen.

---

## Gefahr-Anzeige auf der Expeditionskarte (0.9.95, mit dem neuen Mitwachsen in 0.9.96 neu geeicht)
**Stand 0.9.99:** Das Mitwachsen gibt es nicht mehr. Die Gefahr-Anzeige vergleicht im Flüsterwald jetzt den eigenen Trupp mit der Mustergruppe (siehe „Paket B1: gebaut und gemessen“). Der Abschnitt hier beschreibt den Weg dorthin.

Anlass (Nutzer am 21.12.): Der nächste Kampf stand auf „Sehr gefährlich“, der Elitekampf desselben Abschnitts auf „Leicht“.

**Ursachen**
- Spätere Kämpfe wurden eingeschätzt, bevor ihre Gegner mitgewachsen waren, der nächste Kampf erst danach.
- Gerechnet wurde mit der Aufstellung, die vom letzten Kampf zufällig noch stand. Zwei vertauschte Helden machten aus „machbar“ ein „sehr gefährlich“.
- Dahinter lag ein Fehler im Mitwachsen selbst (nächster Abschnitt): Elitekämpfe waren oft wirklich leichter als normale.

**So wird jetzt eingeschätzt** (für die Gruppe, nie für die alte Aufstellung)
- Die Frage ist dieselbe wie beim Mitwachsen, nur für die eigene Gruppe: Wie viel Luft hat sie, bis nur noch jede dritte sinnvolle Aufstellung gewinnt?
- **Rechnung:** was der Kampf verlangt, gegen die Kampfkraft der eigenen Gruppe. Das ist die erste Erwartung.
- **Probe:** bis zu 20 unsichtbare Kämpfe in 20 verschiedenen sinnvollen Aufstellungen der eigenen Gruppe prüfen und berichtigen die Erwartung (zum Beispiel: kein Beschützer gegen einen Sturmangriff). Ist die Lage früh eindeutig, hört die Probe auf.
- Dieselbe Gruppe gegen denselben Kampf wird nur einmal gerechnet; erneutes Antippen kostet nichts.
- In Kämpfen ohne Kampfplan (ab Stufe 11) und in der Tagesprüfung bleibt es bei der Probe in Standard-Aufstellung (unverändert seit 0.9.95, nachgeprüft: dieselben Stufen).
- Jeder Kampf wird erst gemessen und dann gezeigt, auch wenn er noch nicht erreichbar ist.

**Was die Stufen bedeuten** (gemessen in 0.9.96: 16 durchgespielte Expeditionen auf den Stufen 2 bis 10, 1206 Paare aus Gruppe und Kampf, je 20 sinnvolle Aufstellungen)

| Stufe | mit einer sinnvollen Aufstellung zu gewinnen | Anteil der Aufstellungen, die gewinnen |
|---|---|---|
| Leicht | praktisch immer | etwa drei von vier |
| Machbar | in 19 von 20 Fällen | etwa jede dritte |
| Gefährlich | in rund 6 von 10 Fällen | etwa jede neunte |
| Sehr gefährlich | in 1 von 25 Fällen | fast keine |

- Ein typischer Trupp sieht den nächsten normalen Kampf meist als „Machbar“ und den Elitekampf, wenn er davorsteht, meist als „Gefährlich“. Weiter entfernte Kämpfe stehen höher, weil der Trupp bis dahin noch wächst.
- Elite oder Boss gegen den nächsten normalen Kampf desselben Abschnitts (vom selben Standpunkt aus): höhere Stufe 18-mal, gleiche 36-mal, niedrigere 0-mal von 54. In 0.9.95 war es 7-mal von 58 die niedrigere.
- Zeit je Antippen: 31 bis 55 ms im Mittel (höchstens 85 ms), auf einem dreimal langsameren Gerät etwa 100 bis 170 ms. Wiederholtes Antippen: 0 ms.

---

## Mitwachsen der Gegner (neu in Version 0.9.96, mit Version 0.9.99 entfernt)
**Stand 0.9.99:** Entfernt (Entscheidung des Nutzers am 21.12.: überall feste Stärke). An seine Stelle tritt die Eichung an der Mustergruppe, für alle Spieler gleich (siehe „Paket B1: gebaut und gemessen“). Der Abschnitt bleibt als Geschichte stehen.

Entscheidung des Nutzers am 21.12.: „Ja“, „Jetzt darfst du das Mitwachsen machen“.

**Was vorher falsch war**
- Jeder Kampf wurde an einer einzigen Standard-Aufstellung geeicht. Passte sie zufällig gut, wurde der Kampf brutal; passte sie schlecht, wurde er leicht.
- Gemessen an 66 Kämpfen: Bei normalen Kämpfen gewann im Mittel jede dritte sinnvolle Aufstellung, aber mit einer Spanne von 0 % bis 98 %. 5 Kämpfe waren kaum zu gewinnen, 11 gewann fast jede Aufstellung.
- Ein Elitekampf war nur in 56 % der Vergleiche schwerer als ein normaler Kampf desselben Abschnitts.

**Wie jetzt geeicht wird**
- Gemessen wird an 64 verschiedenen sinnvollen Aufstellungen der typischen Gruppe: Beschützer vorn, Nahkämpfer meist vorn, Fernkämpfer meist hinten, die Gruppe steht beisammen. Jeder Kampf hat seine eigenen 64.
- Die Gegner werden so stark gemacht, dass davon ein fester Anteil gewinnt:

| Kampf | Anteil der Aufstellungen, die gewinnen |
|---|---|
| normaler Kampf | jede dritte |
| Elitekampf | jede achte |
| Boss | jede zehnte |

- Jede der 64 Proben läuft bei der Gegnerstärke, die nach allen bisherigen am wahrscheinlichsten die gesuchte ist. So trifft das Verfahren die Stärke auf etwa 2 % genau (vorher schwankte sie um gut 10 %).
- Wie bisher gilt: Die Gegner ziehen nur nach, nie zurück. Ein Kampf, der von Haus aus schwerer ist, bleibt, wie er ist.
- Gemessen wird weiter im Hintergrund auf der Karte, nie während eines Kampfes.

**Gemessen** (66 Kämpfe aus vier Expeditionen, Stufen 2, 4, 5 und 7, je 100 Probekämpfe in frischen Aufstellungen)

| | vorher | jetzt |
|---|---|---|
| normaler Kampf: Anteil gewinnender Aufstellungen | 35 %, Spanne 0 bis 98 % | 30 %, Spanne 8 bis 55 % |
| normale Kämpfe, die kaum zu gewinnen sind (unter 3 %) | 5 von 54 | 0 |
| normale Kämpfe, die fast jede Aufstellung gewinnt (über 60 %) | 11 von 54 | 0 |
| Elitekampf: Anteil gewinnender Aufstellungen | 24 %, Spanne 1 bis 66 % | 10 %, Spanne 0 bis 19 % |
| Elite oder Boss schwerer als ein normaler Kampf desselben Abschnitts | 56 % | 96 % |
| Gegnerstärke im Mittel | – | normale Kämpfe +2 %, Elite und Boss +4 % |

- Eine sinnvolle Aufstellung gewinnt oder verliert schon bei 5 % mehr oder weniger Gegnerstärke deutlich öfter (bei +5 % nur noch jede achte statt jede dritte). Deshalb reichen wenige Prozent Unterschied, damit sich ein Elitekampf klar schwerer anfühlt.
- Aufwand: 64 statt 42 Probekämpfe je Kampf, im Mittel 105 bis 145 ms (höchstens 210 ms), verteilt auf kleine Häppchen im Hintergrund. Die erste Etage ist nach etwa 2 Sekunden vermessen, eine ganze Expedition nach 8 bis 10 Sekunden. Das Bild bleibt dabei flüssig: Der längste Abstand zwischen zwei Bildern war 21 bis 26 ms, auch auf einem dreimal langsameren Gerät.
- Die Einschätzung auf der Gebietskarte („Gut machbar“, „Fordernd“, „Sehr schwer“) habe ich mit dem neuen Maß gegengerechnet: auf allen 17 geprüften Stufen dasselbe Urteil. Sie bleibt unverändert.

**Laufende Expeditionen aus 0.9.95:** Schon gemessene Kämpfe behalten Gegnerstärke und Einschätzung. Nur Kämpfe, die noch nicht gemessen waren, bekommen das neue Verfahren.

**Offen:** Der Boss der Stufe 10 ist für einen typischen Trupp von Haus aus etwa 20 bis 35 % schwerer als das Ziel (er wird also nie nachgezogen). Das ist der bisherige Stand und war nicht Teil dieses Umbaus.

---

## Fahrplan (so lernt man es nach und nach)
Vom Nutzer am 20.12. bestätigt („ja das passt so“). Er ersetzt den Fahrplan, der alles in den Flüsterwald gelegt hatte (Großangriffe ab Stufe 2, Weg bauen ab 4, Ruine 5, Moor 6, Kreuzweg 7). Mit dem Stufenplan für den Rucksack wäre das zu dicht: Der Flüsterwald bringt heute schon in jeder Stufe von 3 bis 9 einen neuen Kampfplan, dazu Gebäude und Helden.

Jedes Gebiet bekommt ein Thema:
- **Flüsterwald (1 bis 10): kämpfen und packen lernen.** Rucksack-Schritte 1 bis 4 und die Großangriffe.
- **Kristallgrotte (11 bis 20): die Karte gehört dir.** Weg bauen und Risiko, dazu Rucksack-Schritte 5 und 6.
- **Aschewacht (21 bis 30): Meisterschaft.** Rucksack-Schritt 7, alles greift ineinander.
- **Ab den Mondruinen (31):** keine neuen Regeln mehr, nur neuer Inhalt je Gebiet.

| Stufe | Rucksack | Kampf und Karte | Dorf (wie heute) |
|---|---|---|---|
| 1 | nach dem ersten Elitekampf: **Rucksack mit der Grundausrüstung** | Grundspiel | Dorfkasse und Tagesaufgaben (seit 0.9.155, vorher Stufe 8) |
| 2 | – | – | – |
| 3 | – | Kampfpläne beginnen (wie heute) | Schmiede |
| 4 | – | **Großangriffe:** Funkenregen | **Sattlerei** (Rucksack ausbauen) |
| 5 | **Fundstücke** | – | Borin, Elowen |
| 6 | – | Aschenmal | Alchemiehütte, Tilda, Lumi |
| 7 | **Kombinationen** | – | – |
| 8 | – | Kriegsgeheul; ab hier Großangriffe auch zusammen mit Kampfplänen | Selene, Rhen |
| 9 | – | alles zusammen | – |
| 10 | – | Boss mit Bernsteinflut | – |
| 11 | – | **Weg bauen** mit drei einfachen Landschaftskarten | Sternwarte |
| 12 | **Sternfelder** | – | – |
| 13 | – | Karte mit **Schatzwächter, Schlüssel und Truhe** | Werkstatt (seit 0.9.105, vorher Stufe 11) |
| 14 | **Rezepte** | – | – |
| 15 | – | Karte mit **Fluchkämpfen** | – |
| 16 | **Elemente und Ketten** | – | Tagesprüfung |
| 17 | – | Karte mit dem **Dunklen Händler** | – |
| 18–19 | – | alles zusammen, Kombinationen entdecken | – |
| 20 | – | Boss | – |
| 21 | **Gürteltasche, große Ketten** | – | Braukessel |

- **Offen (Durchsicht am 22.12.):** Stufe 4 bringt Großangriffe und Sattlerei zugleich; ob das zu viel ist, zeigt das Probespielen. Nach Stufe 16 kommen heute nur noch Braukessel (21) und Gildenaufträge (31). Die Dorf-Systeme ab Stufe 11 werden zusammen mit „Weg bauen“ neu sortiert, sonst liegt in den Stufen 11 und 13 wieder Zweierlei.
- Weg bauen und Risiko gelten nach der Freischaltung in allen Gebieten, auch im Flüsterwald. Die Skizzen 2 und 4 bleiben also gültig.
- Abschnitt 1 ist daran angepasst: Der erste Großangriff kommt in Stufe 4, und Großangriffe treffen erst ab Stufe 8 mit Kampfplänen zusammen.
- Truhen (ab 13) enthalten Fundstücke, die man sofort packen kann, und Beute fürs Lager. Deshalb kommt der Rucksack vor der Karte.
- **Seit 0.9.119:** Im Flüsterwald öffnet nach jeder Expedition etwas Neues, statt an Stufen zu hängen. Siehe „Paket V im Feinen“, „Freischalten“. Dorf und Grotte folgen erst mit V3.

### Werkstatt erst ab Stufe 13 (Version 0.9.105)
Anlass: Frage des Nutzers, ob die Reihenfolge der Freischaltungen Sinn ergibt. In Stufe 11 öffneten Sternwarte und Werkstatt zugleich, gegen die Regel „höchstens eine neue Regel je Stufe“. Jetzt: 11 Sternwarte, 12 Sternfelder, 13 Werkstatt, 14 Rezepte.
- Wer die Werkstatt auf Stufe 11 oder 12 schon kennt (Karte gesehen), behält sie.
- **Gemessen:** Derselbe Spieler einmal mit Werkstatt ab 11 und einmal ab 13, mit gleicher Beute und 950 Gold je Stufe. Kampfkraft bei 60 Spielern, Kämpfe bei 36 Spielern gegen dieselben Gegner mit denselben Aufstellungen. Das gesparte Gold geht ins Training und in Gebäude.

| Stufe | Kampfkraft ohne Werkstatt | Schlusskampf mit / ohne Werkstatt gewonnen |
|---|---|---|
| 11 | −1 % | 74 % / 72 % |
| 12 | −2 % | 87 % / 87 % |
| 13 (beide offen) | gleich | 68 % / 69 % |

- **Die Gegner bleiben deshalb unverändert.**
- **Auffällig, aber nicht Teil dieser Änderung:** Die Stufen 11 bis 13 sind mit sinnvoller Aufstellung leicht. Elitekämpfe gewinnt der Probe-Spieler zu 90 bis 99 %, normale Kämpfe im letzten Abschnitt immer. Gegen „Das Spiel soll ruhig schwer sein“ ist das zu wenig. Gehört ins Paket C (Kristallgrotte): feste, an einer Mustergruppe geeichte Gegner wie im Flüsterwald.

### Mustergruppe mit echter Beute (Version 0.9.106)
**Anlass:** Der Nutzer wollte in den Probe-Spielständen echte Ausrüstung haben („ich glaube aktuell hab ich da mit den helden nur die standard anfangsausrüstung“). Beim Zusammenstellen fiel auf: Auch die Gegner im Flüsterwald waren an einer Gruppe in grauer Grundausrüstung geeicht. Dazu der Nutzer am 22.12.: „du musst bei deinen tests schon alles mit einberechnen. equipment was man bekommt, helden die man auflevelt, gebäude die man upgraded usw.“

**Wie leicht es wirklich war (0.9.105):** Ganze Spieler von Stufe 1 bis 10 durchgerechnet, mit Kämpfen, Niederlagen, Beute, Training, Gebäuden, Verkauf, Tagesaufgaben und Dorfkasse. Sorgfältige Spieler schafften jede Stufe zu 67 bis 100 % im ersten Anlauf, flüchtige zu 67 bis 100 %. Am Ende einer Expedition waren sie 27 bis 46 % stärker als die Mustergruppe.

**Was jetzt gilt**
- Die Mustergruppe ist ein typischer Spieler: ausgewählt aus 270 durchgerechneten, am nächsten am Durchschnitt. Heldenstufen, Gebäude, getragene Stücke und Beutel stehen je Stufe fest in `AG.MUSTER` (Stufen 1 bis 14; geeicht wird bis 10).
- **Annahme:** Ab Stufe 3 gelingt jeder zweite Anlauf, dazu vier Expeditionen am Tag, zwei von drei Tagesaufgaben, ab Stufe 8 anderthalb volle Dorfkassen am Tag. Wer schneller durchkommt, hat weniger gesammelt und es damit schwerer; wer öfter scheitert, holt auf.
- Das Nachsammeln nach Niederlagen darf nicht aus den gemessenen Anläufen zurück in die Mustergruppe fließen: Im Versuch schaukelte sich das hoch, und Stufe 4 brauchte im Mittel sieben Anläufe.
- Gepackt wird nach dem, was je Feld am meisten bringt; Fundstücke kommen davor hinein, soweit die Gruppe dadurch stärker wird. Die Anteile (PLAN_K.share) sind unverändert.
- Die Einschätzung auf der Gebietskarte packt die eigene Gruppe jetzt genauso (vorher schlechter als die Mustergruppe). Mit dem Probe-Spielstand steht dort „Fordernd“.
- Laufende Expeditionen behalten ihre Kämpfe.

**Gemessen: erster Anlauf** (je Stufe 90 Anläufe von verschieden ausgerüsteten Spielern auf 18 Wegen)

| Stufe | ordentlich gepackt, flüchtig aufgestellt | ordentlich gepackt, sorgfältig | ein Weg gebaut, sorgfältig | nur Ausrüstung, sorgfältig |
|---|---|---|---|---|
| 3 | 37 % | 54 % | – | – |
| 4 | 32 % | 48 % | – | – |
| 5 | 41 % | 63 % | 73 % | 37 % |
| 6 | 32 % | 49 % | 57 % | 28 % |
| 7 | 28 % | 48 % | 59 % | 18 % |
| 8 | 41 % | 50 % | 71 % | 8 % |
| 9 | 33 % | 54 % | 78 % | 21 % |
| 10 (Boss) | 44 % | 59 % | 90 % | 22 % |

- Gegenprobe mit zwölf ganzen Spielern gegen die neuen Gegner: ab Stufe 3 im Mittel 1,9 Anläufe je Stufe, in jeder Stufe im Mittel höchstens 16 % stärker und höchstens 3 % schwächer als die Mustergruppe. Ein Spieler blieb nach zehn Anläufen auf Stufe 6 stehen. Annahme und Ergebnis passen zusammen.
- **Grenzen:** Die Streuung je Zahl liegt bei rund ±5 Punkten. „Ein Weg“ ist weiterhin als fester Zuschlag gerechnet (KONZEPT, Paket B1), nicht Stück für Stück gelegt. Wie oft jemand am Tag spielt, ist geschätzt.
- **Im echten Spiel nachgeprüft** (Probe-Spielstände 5, 8 und 10, echter Laden, echte Oberfläche): Die Helden sind ohne Rucksack so stark wie die der Mustergruppe (0,88 bis 1,07; ein Kampf 1,20). Mit überlegter Aufstellung gingen alle neun Kämpfe des ersten Abschnitts gut. Wer wahllos nur Ausrüstung einpackt und kein Fundstück, liegt im zweiten Abschnitt der Stufen 8 und 10 bei 81 bis 97 % der Mustergruppe und scheitert dort am Elitekampf.
- Im echten Laden kommt ein überlegter Packer genauso weit wie die Mustergruppe, obwohl nur vier Stücke auf einmal ausliegen (je Stufe 150 Einkäufe; Abschnitt 1 und 2 im Mittel 98 bis 104 %, am Schluss ab Stufe 5 110 bis 130 %).

**Kristallgrotte (Stufen 11 bis 14), dieselbe Messung:** Dort gibt es die Mustergruppe noch nicht, die Gegner sind die alten. Der erste Anlauf gelingt sorgfältigen Spielern zu 100 / 73 / 92 / 92 %, flüchtigen zu 98 / 73 / 90 / 92 %. Das ist viel zu leicht: Sorgfalt macht dort kaum einen Unterschied. **Behoben mit Version 0.9.112** (Paket C1).

## Reihenfolge der Umsetzung
Jedes Paket wird einzeln fertig, geprüft und hochgeladen. Danach testest du, bevor das nächste kommt.

1. **Großangriffe.** Sie treffen deine Kritik am direktesten: Kampf, Optik, Einführung, Kodex, Messung.
2. **Expeditionsrucksack.** Er ist der größte Umbau und verändert die Stärke der Helden im Lauf. Deshalb kommt er vor der Karte, damit Truhen und Händler gleich die richtigen Belohnungen haben. Er kommt in fünf Teilpaketen, die den Schritten des Stufenplans folgen:
   - **2a Kern:** Rucksack-Seite im Laden, Träger und Formen, einpacken, kaufen, zurückgeben, umräumen, drehen, Grundausrüstung, Sattlerei, Einführung für Neulinge. Alle Stufen werden neu vermessen. Dafür brauche ich zwei Bilder: die Grundausrüstung als Sammelbild und die Sattlerei. **Erledigt mit Version 0.9.93.**
   - **2b Fundstücke und Kombinationen** für den Flüsterwald, mit Kodex-Seite. Dafür brauche ich ein Sammelbild. **Erledigt mit Version 0.9.94.**
   - **2c Sternfelder** mit den 25 besonderen Wirkungen, Rucksack-Leiste im Kampf und Bilanz. **Erledigt mit Version 0.9.97.**
   - **Paket A** (neue Richtung „Der Rucksack entscheidet den Lauf“): Sternfelder etwa dreimal so stark, kein Nachziehen je Spieler, feste Tabelle. **Erledigt mit Version 0.9.98.** Weiter geht es mit Paket B (Flüsterwald als Muster), 2d und 2e sind dadurch ersetzt.
   - **2d Elemente und Ketten** (Kristallgrotte).
   - **2e Gürteltasche und große Ketten** (Aschewacht).
   - Nach jedem Teilpaket ist das Spiel rund und spielbar, und die Gegnerstärke wird neu gemessen.
3. **Weg bauen und Risiko**, zusammen, weil sie ineinandergreifen.

## So prüfe ich jedes Paket
- **Simulation:** Die Schwierigkeit wird gemessen (schlechte, normale und kluge Aufstellung), auch zusammen mit dem Mitwachsen.
- **Durchklicken wie ein Spieler, alle Zustände:**
  - leer und voll
  - erster Besuch und Neuladen mitten im Kampf oder Bau
  - Niederlage und Neuversuch
  - kleine und große Gruppen, alle Helden
- **Symmetrie und Überlappung:** per Skript nachgemessen, auf dem iPhone 16.
- **Ruckeln:** Messung der Bildwechsel im Kampf.
- **Altes testet weiter:** Rollen, Pläne, Boss und Kodex-Seiten.

## Entscheidungen
1. **Stören der Uhr:** Nur Fähigkeiten und Betäubungen werfen sie zurück (Nutzer: ok).
2. **Rucksack:** Er wird in der Expedition aus der angelegten Ausrüstung der Helden gepackt (Vorschlag des Nutzers). Ausrüstung wirkt nur im Rucksack (Weg A).
   - Der Laden bekommt dafür zwei Reiter, Helden und Rucksack (Nutzer: ein Fenster war zu voll).
3. **Dunkler Händler:** Der Herz-Tausch kostet keinen Stern und nimmt nie das letzte Herz. Der Nutzer hat mir die Entscheidung überlassen.

4. **Fundstücke** bleiben und wirken nur für die Träger der Stücke, die sie berühren. Nichts im Rucksack wirkt pauschal für die Gruppe (Nutzer am 20.12.: „finde ich gut“).
5. **Fahrplan mit einem Thema je Gebiet:** Weg bauen und Risiko ab der Kristallgrotte, erster Großangriff in Stufe 4 (Nutzer am 20.12.: „ja das passt so“).
6. **Kombinationen:** Fundstück und passendes Stück lassen sich vereinen, per Tipp, nur für die Expedition, nie zwei Ausrüstungsstücke (Nutzer am 20.12.: „ja passt so“).
7. **Grundausrüstung:** ein graues Stück je Held, fest zum Helden gehörig. Der Rucksack öffnet in Stufe 1 nach dem ersten Elitekampf (Nutzer am 20.12.: „ja ich denke schon“).
8. **Sattlerei:** Das neue Dorfgebäude bestimmt nur die Größe des Rucksacks, die Regeln kommen mit der erreichten Stufe (Nutzer am 20.12.: „ja ich denke schon“).
9. **Keine Beute im Lauf:** Im Rucksack liegt nur, was die Helden vor dem Aufbruch angelegt hatten, dazu Fundstücke (Entscheidung des Nutzers am 20.12.).
10. **Rucksack weiter ausbauen** (Wunsch des Nutzers am 21.12.): „Ich will wirklich so eine Spieltiefe wie bei Backpack Battle.“ Der Ausbauplan steht im Abschnitt „Ausbauplan: Spieltiefe wie Backpack Battles“ und wartet auf die Entscheidung des Nutzers.
11. **Mitwachsen an mehreren Aufstellungen eichen** (Nutzer am 21.12.: „Ja“, „Jetzt darfst du das Mitwachsen machen“). Umgesetzt in Version 0.9.96, siehe „Mitwachsen der Gegner“.
12. **Rucksack im Kampf sichtbar** (Nutzer am 21.12.): Die Waffen kämpfen nicht selbst, aber eine Rucksack-Leiste zeigt, was das Packen im Kampf bringt („ja hört sich schon gut an. gehen wir mal in die richtung“). Das Feinkonzept steht in „Paket 2c im Feinen“.
13. **Paket 2c bauen** (Nutzer am 21.12.: „ja“). Umgesetzt in Version 0.9.97, siehe „Paket 2c: gebaut und gemessen“.

14. **Kein Nachziehen je Spieler, Stärke soll deutlich merkbar sein** (Nutzer am 21.12. nach dem Test von 0.9.97): „Also dass die Gegner grundsätzlich nachziehen finde ich nicht gut. Im Endeffekt hat man ja dann dadurch keinen Vorteil seine Gruppe stärker zu machen? Es sollte fordernd sein aber wenn man z.B. einen guten Run hat und gute Sachen bekommt sollte das auch deutlich merkbar sein. Und sind 1%/2%/3% stärker überhaupt merkbar?“
   - Betrifft den Ausgleich aus Paket 2c (Gegner werden stärker, wenn die Helden Stücke mit Sternfeld tragen) und die Größe der Sternfeld-Wirkungen (1 bis 3 % Gruppenkraft je Feld).
   - Umgesetzt mit Paket A in Version 0.9.98: Ausgleich je Spieler gestrichen; Sternfelder etwa dreimal so stark; die Stufen ab 12 haben eine feste Stärke, die für alle gleich mit einem ordentlich gepackten Rucksack rechnet. Siehe „Paket A: gebaut und gemessen“.
   - Offen: ob das Mitwachsen im Flüsterwald (reagiert auf die Stärke des Trupps aus dem Dorf, nie auf den Lauf) ebenfalls geändert wird.
15. **Der Rucksack entscheidet den Lauf** (Nutzer am 21.12.: „Ja in diese Richtung soll es gehen. Die Helden + Rüstung sind die Grundlage (die muss natürlich auch passen) aber der Rucksack im run soll entscheidend sein ob man den run schafft. Passt so“). Das Konzept steht im Abschnitt „Neue Richtung: Der Rucksack entscheidet den Lauf“ und wartet auf das Okay je Paket.
16. **Antworten des Nutzers auf das Konzept (21.12.):** „Grundsätzlich ja. Aber bekommen wir auf diese Weise eine solche spieltiefe wie Backpack Battle?“ (Antwort und Vorschlag im Abschnitt „Reicht das für die Tiefe von Backpack Battles?“). Mitwachsen beim Wiederholen: abgelehnt, überall feste Stärke. Jedes Gebiet nur mit eigenem Schatz: „ja“. Paket A ist gebaut (Version 0.9.98).
17. **Vier Bausteine für mehr Tiefe** (Nutzer am 21.12.: „Ja“): Auslöser-Stücke, Verschmelzen und Rezepte, Glanzstück-Wahl, Taschen im Lauf gehören fest zum Konzept. Als Nächstes kommt das Feinkonzept für Paket B (Flüsterwald als Muster) mit Skizzen; gebaut wird nach dem Okay.
18. **Paket B1 bauen** (Nutzer am 22.12.: „Ja“ auf „Soll ich Paket B1 so bauen (Version 0.9.99) und dir zuerst den Prompt für das Sammelbild schicken?“). Meine Empfehlungen blieben ohne Widerspruch: Rezepte erst ab Stufe 14 als eigenes Paket B2, 16 statt 20 Fundstücke im Flüsterwald, Probe-Spielstand. Umgesetzt in Version 0.9.99, siehe „Paket B1: gebaut und gemessen“.
19. **Das Spiel darf schwer sein** (Nutzer am 22.12., während des Baus von B1): „Für dich zur Info. Das Spiel soll ruhig schwer sein“. Meine Lesart: Bei der Wahl der Zielwerte nehme ich die fordernde Einstellung. Ordentlich gepackt reicht nur mit guter Aufstellung, schlampig gepackt scheitert. Was Stärke bringt, bleibt trotzdem deutlich spürbar (Entscheidung 14).
20. **Seitentasche bauen** (Nutzer am 22.12.: „okay“ auf „Soll ich die Seitentasche so bauen: zwei Plätze ab Stufe 9, jeder für ein Stück beliebiger Größe?“). Umgesetzt in Version 0.9.103, siehe „Seitentasche: Stücke aufheben“.
21. **Paket B2 bauen** (Nutzer am 22.12.: „ja“ auf „Soll ich die vier Rezepte als nächstes Paket bauen?“). Umgesetzt in Version 0.9.104, siehe „Paket B2: Rezepte, gebaut und gemessen“.
22. **Werkstatt auf Stufe 13** (Nutzer am 22.12.: „ja mach mal“ auf „Soll ich die Werkstatt auf Stufe 13 verschieben und die Stufen 11 und 12 neu messen?“). Umgesetzt in Version 0.9.105, siehe „Werkstatt erst ab Stufe 13“.
23. **Messungen immer mit dem ganzen Spieler** (Nutzer am 22.12.: „du musst bei deinen tests schon alles mit einberechnen. equipment was man bekommt, helden die man auflevelt, gebäude die man upgraded usw.“). Umgesetzt in Version 0.9.106, siehe „Mustergruppe mit echter Beute“.
24. **Feld-Angriffe treffen, wer beim Einschlag im Feld steht** (Nutzer am 22.12.: „wenn am feld die animation abläuft und ein charakter drinnen steht sollte er dann auch den jeweiligen schaden bekommen“; die Erklärung zur Aufstellung in den Beschreibungen fällt weg). Umgesetzt in Version 0.9.109, siehe „Geändert nach der Messung“.
25. **Kampftempo:** Das alte 2× ist seit 0.9.108 das normale Tempo, das neue 2× ist doppelt so schnell (Nutzer am 22.12.).
26. **Selbstverständliche Bedienung gehört ins Spiel** (Nutzer am 22.12.: „Ich will dass du solche Quality of life Sachen (für den Spieler), die eigentlich Standard sein sollten, in Spiel mit einbaust.“). Punkte 1 bis 8 der Durchsicht umgesetzt in Version 0.9.110 („Ja“), siehe „Bedienung, Paket 1“. Punkte 9 bis 13 umgesetzt in Version 0.9.111 („Ja Go“), siehe „Bedienung, Paket 2“. Bewusst nicht dabei: automatisch packen und „beste Ausrüstung anlegen“.
27. **Konzept für die Kristallgrotte ausarbeiten** (Nutzer am 23.12.: „Ja mach mal“ auf „Soll ich das Konzept für die Kristallgrotte ausarbeiten?“). Das gilt nur für das Konzept, nicht für den Bau. Siehe „Paket C im Feinen“.
28. **C1 bauen und veröffentlichen** (Nutzer am 23.12.: „ja mach“ auf „Soll ich den ersten Schritt bauen und veröffentlichen, also die stärkeren Gegner der Stufen 11 bis 20 mit Großangriffen und neuem Boss, dazu den Fehler mit dem Knopf „Laden“?“). Gilt nur für C1. Umgesetzt in Version 0.9.112.
29. **C2 bauen** (Nutzer am 23.12.: „und ja schick mal den prompt für die bilder“ auf „Soll ich den Kristallschatz mit dem Aufladen bauen und dir dafür zuerst den Prompt für das Sammelbild schicken?“). C3 noch nicht. Umgesetzt in Version 0.9.113, siehe „Paket C2: gebaut und gemessen“.
30. **Schwerer eichen** (Nutzer am 23.12. zu den Zahlen von C1: „ist das nicht immer noch relativ leicht?“, dann „ja auf jeden fall.“ auf meinen Vorschlag). Ziel für den ersten Anlauf mit Plan / ohne Plan: Gebiets-Bosse etwa 50 / 20 %, Stufen 11 bis 19 etwa 60 / 35 %, dasselbe Boss-Ziel im Flüsterwald (Stufe 10). Umgesetzt in Version 0.9.113.
31. **C3 bauen und veröffentlichen** (Nutzer am 23.12.: „ja“ auf „Soll ich die Glanzstück-Wahl und die vier Grotten-Rezepte bauen und veröffentlichen?“). Umgesetzt in Version 0.9.114, siehe „Paket C3: gebaut und gemessen“.
32. **Waldfunde stärken, Stufen 5 bis 15 neu einstellen** (Nutzer am 23.12.: „ja okay“ auf „Soll ich die schwachen Fundstücke im Flüsterwald stärker machen und die Stufen 5 bis 15 neu einstellen?“). Umgesetzt in Version 0.9.115, siehe „Waldfunde gestärkt, Stufen 5 bis 15 neu eingestellt“.
33. **Das Spiel soll schwer sein** (Nutzer am 23.12.: „Nein!! Ich will ein schweres Spiel. Schreib das in deine Notizen !!“). Die Zielwerte aus Punkt 30 sind damit ersetzt. Umgesetzt in Version 0.9.116, siehe „Das Spiel wird schwer“.
34. **Weg bauen zurückgestellt** (Nutzer am 23.12.: „Ich würd mal des mit dem weg bauen erst mal weglassen. Machen wir anders weiter“). Als Nächstes kommt die Aschewacht. Ihr Konzept steht unter „Paket D im Feinen“ und wartet auf das Okay.
35. **Konzept für Begegnungen und Runen ausarbeiten, Aschewacht danach** (Nutzer am 24.12.: „schau dir mal das Spiel Oaken Tower an und schau ob wir von dieser Spielidee etwas für uns nutzen können“, dann „Okay“ auf „Soll ich zuerst das genaue Konzept für die Begegnungen und Runen ausarbeiten und die Aschewacht danach bauen?“). Das gilt nur für das Konzept, nicht für den Bau. Siehe „Begegnungen und Runen im Feinen“.
36. **R1 bauen und veröffentlichen** (Nutzer am 24.12.: „Ja schick mir den prompt und dann kannst du schon mal anfangen. Das Bild schick ich dir dann“ auf „Soll ich die Begegnungen für die Stufen 5 bis 20 bauen und veröffentlichen und dir dafür zuerst den Prompt für das Sammelbild mit den zwölf Figuren schicken?“). Gilt für die Begegnungen. Die Runen (R2) noch nicht. Umgesetzt in Version 0.9.118, siehe „Paket R1“.
37. **Konzept für mehr Vielfalt im Flüsterwald ausarbeiten** (Nutzer am 24.12.: „Ja mach mal“ auf „Soll ich dafür das genaue Konzept für den Flüsterwald ausarbeiten, mit allen Familien, Auslösern und Skizzen, bevor ich etwas baue?“). Dazu sein Wunsch, dass die Vielfalt früher offen ist. Das gilt nur für das Konzept, nicht für den Bau. Siehe „Paket V im Feinen“.
38. **V1 bauen und veröffentlichen** (Nutzer am 24.12.: „Ja schick mir den Prompt und fang schon mal an“ auf die Frage, ob V1 gebaut werden soll). Das Sammelbild mit den 20 neuen Funden kam am selben Tag. V2 (Gelände, Aufgaben) und V3 (Dorf und Grotte früher) sind damit nicht freigegeben, sie brauchen je ein eigenes Okay. V1 umgesetzt in Version 0.9.119, siehe „V1 gebaut“.
39. **Reiter „Rucksack“ nach dem Kampf mit Balken** (Nutzer am 24.12.: „ich finde diese rucksack dmg heal seite nach dem kampf auch noch sehr unübersichtlich“, dann zu zwei ruhigeren Skizzen: „ja dann mach das mit den balken“). Umgesetzt in Version 0.9.119: der gepackte Rucksack mit einem Balken je Stück, darunter das beste Stück für Schaden, Schutz und Heilung, alles Weitere beim Antippen.
40. **Info-Fenster in Laden, Kampf und Bilanz** (Nutzer am 24.12.: „Mach Vorschlag 3“). Umgesetzt in Version 0.9.120. Fund-Wahl und Kodex „Funde“ folgten in Version 0.9.121. Aufbau und Regeln stehen in `IDEEN.md`, die Skizzen in `skizzen/info/`. Bei neuen Fundstücken und Sternfeldern (Aschewacht, Runen) gehört die Kurzform in `js/info.js` dazu.

41. **Der große Rucksack im Flüsterwald** (Nutzer am 25.12.: „Okay hört sich gut an“). Damit fallen weg: Runen (R2), Hitze und Feuerstellen, die Kniffe der Gebiete 4 bis 10, Gelände und Aufgaben im Kampf (V2). Das Aufladen der Kristallgrotte bleibt, bis die Grotte ihre Stücke nach demselben Muster bekommt. Dazu kamen seine Wünsche nach Bildern mit einem Hauch Fantasy und nach verschiedenen Formen. Umgesetzt in Version 0.9.122, siehe „Paket G: gebaut und gemessen“.
42. **Helden-Synergien weg** (Nutzer am 25.12.: „Ich glaub fast ich würde in dem Zug die Helden synergien wegnehmen.“ Begründung: mehr Platz auf dem Bildschirm, und Kombinationen gibt es durch den Rucksack genug). Jeder Held behält seine Eigenheit fest. Umgesetzt in Version 0.9.122.
43. **Fenster „Wähle ein Fundstück“ und Beschreibungen in ganzen Sätzen** (Nutzer am 25.12.: „Ja bau das so“ auf die Skizzen 52 und 53). Umgesetzt in Version 0.9.124: drei große gemalte Karten mit einem kurzen Text, das Pergament darunter zeigt nach dem Antippen den genauen Satz mit Zahlen. Kein „Wer“ und keine Spalten mehr („Des "wem" find ich unnötig“). Derselbe Satz steht überall: Laden, Kampf, Bilanz, Heldenblatt, Kodex, Begegnungen, Rezeptkarte. Alle Texte kommen aus `js/worte.js`: kurz von Hand (`KURZ`), genau aus den echten Werten gebaut (`AG.satz`). Neue Waldstücke brauchen dort einen Eintrag in `KURZ`. Die Kartenrahmen baut `tools/build_rahmen.py`.
44. **Aufeinander ziehen statt nebeneinanderlegen, Sterne für Auslöser** (Nutzer am 25.12.: „Ja bau das so“ auf die vier Punkte). Umgesetzt in Version 0.9.125, siehe „Draufziehen statt nebeneinander“. Die Gegner im Flüsterwald sind ab dem zweiten Abschnitt mindestens 3 bis 5 % stärker, weil die Auslöser-Sterne und das leichtere Verschmelzen Kraft bringen.
45. **Beschreibungen als kleine Bildergeschichte** (Nutzer am 26.12.: „die Beschreibungen noch nicht so gut … was das Teil jetzt wirklich macht“, dann „Ja mach mal“ auf die Skizze 55). Umgesetzt in Version 0.9.127: links ein Bild, was passiert, rechts ein Bild, was das Stück dann macht, dazu die echte Zahl für den Helden im Bild. Beim Aussuchen ist das der Held der Gruppe, dem das Stück am meisten hilft; liegt es im Rucksack, der Held, bei dem es dort wirkt. Dieselbe Geschichte steht im Wahl-Fenster (groß) sowie in Laden, Kampf, Heldenblatt, Kodex, Begegnungen und Rezept-Fenster (schmal). Alles entsteht in `js/szene.js` aus den Werten in `js/forest.js` und `js/data.js`; niemand schreibt Zahlen von Hand. Grün mit Haken wirkt, grau mit rotem Zeichen fehlt etwas, vor dem Verschmelzen steht „vorher → nachher“. Die ausgeschriebenen Sätze (`AG.satz`) sind damit weg, auf den Wahl-Karten bleibt der Kurzsatz `AG.kurzText`.
46. **Helden-Bildschirm und Gegnerfenster wie in World of Warcraft** (Nutzer am 26.12.: „Hier könnte man doch einen schönen Charakterbildschirm a la world of Warcraft machen?“, dann „Ja mach mal“ auf die Skizze 54). Umgesetzt in Version 0.9.128: Der Held steht groß auf einem Sockel im aktuellen Gebiet, links und rechts seine sechs Plätze (farbig = im Rucksack und wirkt, grau = nicht im Rucksack), darunter rund die Fundstücke, die für ihn wirken. Die Zahlen zeigen in Grün, was der Rucksack bringt; Reichweite, kritische Treffer und Schläge je Sekunde stehen in der Blase beim Antippen. Fähigkeit, Platz auf dem Feld und Rolle haben je ein Bild und einen kurzen Satz mit echter Zahl, dazu ein grüner Haken, wenn es gerade gilt. Pfeile blättern durch die Gruppe, das Angebot oder die Gegner. Dasselbe Fenster öffnet sich beim Halten einer Karte im Laden; Gegner stehen im selben Rahmen. Alles in `js/held.js` und `css/held.css`.
47. **Vollmond repariert** (gefunden am 26.12. beim Zeichnen der Skizze 56). Bei Lyra, Elowen und Tilda verpuffte die zweite Fähigkeit, weil ihre Geschosse aus der Liste fielen. Seit Version 0.9.130 gilt für alle Helden die einfache Regel: Jede Fähigkeit wirkt noch einmal, in voller Stärke. Für die Fundstücke zählt sie aber nur einmal; vorher löste das zweite Mal sie sofort wieder aus und überging dabei ihre Pause. Genau das war zu stark: Schon mit dem Fehler war der Vollmond das beste Leitstück, repariert mit halber Stärke und Auslösen kam er auf 38 % geschaffte Expeditionen, mit einem Drittel auf der zweiten Kartenreihe noch auf 41 % (dort die anderen: 23 %). Endstand auf den Stufen 5, 7, 8 und 10: Vollmond 31 % (79 von 256), die anderen Leitstücke 24 % (85 von 351). Gleich gut wäre „jede zweite Fähigkeit wirkt noch einmal und löst aus“ gewesen (30 %), das ist aber schwerer zu verstehen. Schon in 0.9.129 repariert: Schilde zählten beim Vollmond als Heilung, und die Übersicht nach dem Kampf war zu schmal.
48. **Genaue Auswertung nach dem Kampf** (Nutzer am 26.12.: „Damit man genau analysieren könnte was und wie viel und wie oft er was gemacht hat“, dann „Ja bau das so wie in Skizze 56“). Umgesetzt in Version 0.9.131: Antippen eines Stücks oder eines Helden öffnet ein eigenes Fenster mit großen Zahlen und einer Zeile je Quelle (was, wie oft, wie viel). Bei Fundstücken steht dazu, wodurch sie ausgelöst wurden und was sie danach ausgelöst haben. Der Kampf selbst ist unverändert: Gleiche Kämpfe mit alter und neuer Version enden gleich.

Damit ist das Konzept für alle vier Systeme entschieden. Umgesetzt wird erst nach dem ausdrücklichen Okay des Nutzers.

## Frage vom 29.12.2026: Warum scheitern die Freunde spätestens auf Stufe 4? (gemessen mit 0.9.154, nichts geändert)

Simulierte Neulinge ab Stufe 1, ganze Expeditionen auf echten Karten, mit Beute, Training, Häusern und Verkauf.

| Spieler | Stufe 3 | Stufe 4 |
|---|---|---|
| kauft drauflos, räumt nie um, stellt zufällig auf | 0 von 180 | nie erreicht |
| packt vernünftig, aber nicht gründlich | 8 von 80 | 3 von 95 |
| packt fast perfekt, prüft sechs Aufstellungen | 5 von 9 | 5 von 19 |

Je 24 Expeditionen auf Stufe 4 aus demselben Stand, mit je einer Schwäche:

| Schwäche | geschafft | Kampfkraft am Ende von Abschnitt 1 / 2 (Mustergruppe = 1) |
|---|---|---|
| keine | 4 | 1,8 / 5,4 |
| stellt zufällig auf | 2 | 1,8 / 5,0 |
| verschmilzt nie | 2 | 1,5 / 4,0 |
| würfelt nie | 1 | nicht ausgewertet |
| packt nur kurz überlegt | 1 | 1,4 / 2,2 |
| räumt nie um | 0 | 1,1 / 2,8 |
| legt Stücke irgendwohin | 0, alle enden in Abschnitt 1 | 0,9 / – |

- Wiederholen hilft kaum: 15 Anläufe auf Stufe 3 machen die Gruppe 20 % stärker, sie kommt trotzdem nicht weiter (1,8 gegen 2,1 Siege).
- Das Spiel zeigt woandershin: Die Gefahr auf der Karte sagt „Dein Trupp ist dafür zu schwach – verstärke ihn vorher.“ Nach einer Niederlage nennt der Igel nur, wer zuerst fiel; warum ein Stück still blieb, sagt er nur nach Siegen (js/igel.js, bilanz).
- Dorfkasse: Sie öffnet erst mit Stufe 8, und im Dorf deutet vorher nichts auf sie hin. (Seit 0.9.155 von Anfang an offen, siehe unten.)

## Neue Zielwerte und Dorfkasse von Anfang an (Wunsch vom 29.12.2026, Version 0.9.155)

Wörtlich: „Ja mach die dorfkasse von Anfang an. Und ganz ehrlich wenn ich einen perfekt gepackten Rucksack hab muss ich eigentlich zu 100% gewinnen können. Und mit einem gut gepackten wär 5/9 in Ordnung. Die schlecht gepackten dürfen ruhig immer verlieren“

**Dorfkasse und Tagesaufgaben** sind ab dem ersten Öffnen da. Beim neuen Spiel liegen schon zwei Stunden Gold bereit (120). Nach der ersten Expedition zeigt ein Satz auf die Kasse, wenn sie bis dahin niemand geleert hat. Alte Spielstände vor Stufe 8 bekommen beides beim nächsten Dorfbesuch, mit der üblichen Karte.

**Wer gemeint ist (so gemessen):**

| Spieler | packt | stellt auf |
|---|---|---|
| perfekt | probiert 300 bis 700 Umbauten je Laden und behält den besten | vergleicht 6 bis 8 Aufstellungen |
| gut | probiert 60 Umbauten | vergleicht 2 |
| schlecht | legt die Stücke irgendwohin, räumt nie um | eine, ohne Vergleich |

Ein aufmerksamer Mensch packt eher besser als der „perfekte“ Testspieler. Darum gilt: Testspieler um 93 bis 95 % heißt für einen wirklich perfekten Rucksack praktisch immer.

**Expeditionen geschafft (Prozent; bis Stufe 20 je Stufe 19 bis 57, ab Stufe 21 je Stufe 10 bis 40 ganze Expeditionen auf echten Karten, daraus für jeden Kampf die Grenze gemessen und mit den endgültigen Gegnerstärken durchgerechnet):**

| Stufen | perfekt | gut | schlecht |
|---|---|---|---|
| 1 und 2 (Bedienung lernen) | 95 | 91 | um 80 |
| 3 bis 10 (Flüsterwald) | 94 | 65 | 3: 63 · 4: 35 · 5: 21 · 6: 10 · 7: 22 · 8: 37 (wenige Läufe, die Zahlen schwanken) |
| 11 bis 20 (Kristallgrotte) | 91 | 70 | nicht gemessen |
| 21 bis 30 | 95 | 88 | nicht gemessen |
| 31 bis 40 | 96 | 79 | |
| 41 bis 50 | 94 | 84 | |
| 51 bis 60 | 95 | 67 | |
| 61 bis 70 | 94 | 89 | |
| 71 bis 80 | 97 | 89 | |
| 81 bis 90 | 95 | 77 | |
| 91 bis 100 | 92 | 86 | |

- Die Zahl für „gut“ liegt im Mittel über 5 von 9. Härter ging es nicht, ohne dass auch perfekte Rucksäcke öfter verlieren; „perfekt gewinnt“ geht vor.
- **Ab Stufe 21** liegen perfekt und gut enger beieinander, weil diese Gebiete noch keinen eigenen Schatz haben. Der Abstand wächst erst mit einem eigenen Schatz je Gebiet.
- **Vorher (0.9.154):** Auf den Stufen ab 21 schaffte auch ein perfekter Packer keine einzige von 58 Expeditionen, die Gegner im letzten Abschnitt waren drei- bis sechsmal so stark wie jetzt.
- **Kontrolle im echten Ablauf** mit der ersten Fassung der neuen Werte: perfekt 124 von 144 Expeditionen ab Stufe 21 geschafft, schwächste Stufen 25, 45 und 95. Danach sind diese Stellen in zwei Schritten nachgezogen. Neue Karten mit fast fertigen Werten: Stufen 3 bis 20 36 von 40, Stufen 25, 35, 40, 80, 95 und 100 42 von 48; danach mit den endgültigen Werten Stufen 40, 71, 75 und 80 28 von 32. Rund neun von zehn sind also gemessen, nicht hundert Prozent.
- Perfekte Packer sind an Spielern gemessen, die jede Stufe gleich schaffen (wenig Zusatzbeute), gute an Spielern mit etwa zwei Anläufen je Stufe.
- **So sind die Kämpfe jetzt verteilt:** Der allererste Kampf jeder Expedition ist leichter als die übrigen, weil dort noch niemand etwas gepackt hat. Danach steigt es je Abschnitt, der letzte Kampf eines Abschnitts ist immer der härteste.
- **Tabellen:** `AG.PLAN_K.tune` (Stufen 3 bis 20), `AG.PACK.EARLY` (1 und 2), `AG.PACK.AFTER` und `NIVEAU` (ab 21, je Gebiet sieben Werte und ein Niveau je Stufe). Laufende Expeditionen bekommen beim Laden die neue Stärke für alles, was noch kommt (`AG.Pack.staerkeFix`).
- **Gefahr auf der Karte:** Wer eine Stufe gerade erreicht, sieht meist „Schwer“ (`Battle.REC`).
- **Messfehler, der nicht noch einmal passieren soll:** Mein Messprogramm rechnete ab Stufe 21 ohne die zähen Gegner (mehr Leben, weniger Angriff, `AG.zaeh`). Damit sahen die Gebiete ab 21 viel härter aus, als sie sind. Aufgefallen ist es nur, weil die Zahlen einer älteren Messung widersprachen. Ergebnisse immer gegen eine zweite, unabhängige Messung im echten Ablauf halten.

## Flüsterwald wieder schwerer (Wunsch vom 30.12.2026, Version 0.9.156)

Wörtlich, nachdem der Nutzer die 0.9.155 gespielt hatte: „Also mittlerweile ist's wieder zu einfach“. Auf meinen Plan, alle Stufen anzuziehen: „Nein mach erst mal nur flüsterwald. Den Rest machen wir dann wenn der flüsterwald passt“. Darum sind nur die Stufen 1 bis 10 neu, ab Stufe 11 gilt alles aus 0.9.155 weiter.

**Woran es lag (zwei Messlücken):**

- **Spieler mit vielen Anläufen fehlten.** Wer lange gescheitert ist (das war bis 0.9.154 normal), hat viel Beute und hohe Heldenstufen. Gut gepackt schaffte so ein Spieler in 0.9.155 rund 85 % der Expeditionen (Stufen 4, 6, 8, 10), nicht 65 %. Künftig immer beide messen: wenig Beute (zwei Anläufe je Stufe) und viel Beute.
- **Der „perfekte“ Testspieler war nicht perfekt.** Er probierte 500 Umbauten je Laden und 8 Aufstellungen. Ein stärkerer mit 2500 Umbauten und 24 Aufstellungen kommt bei gleichen Gegnern deutlich weiter. An ihm ist jetzt gemessen, wie stark die Gegner werden dürfen („beste Packer“).

**Was sich geändert hat (Gegnerstärke gegen 0.9.155):** Auftakt +4 bis +14 %, erster Abschnitt +14 bis +26 %, zweiter Abschnitt +22 bis +36 %, dritter Abschnitt +5 bis +15 %, Schlusskampf +20 bis +31 %. Ausnahme Stufe 3: Dort bleiben dritter Abschnitt und Schlusskampf gleich, weil mit den wenigen Funden dieser Stufe auch die besten Packer sonst öfter verlieren. Stufe 1 und 2: +4 bis +11 % ab dem zweiten Abschnitt. Werte: `AG.PLAN_K.tune` und `AG.PACK.EARLY`, die alten liegen in `tune155` und `EARLY155`.

**Expeditionen geschafft (Prozent, aus allen Läufen mit den endgültigen Werten durchgerechnet):**

| Stufe | beste Packer | gut gepackt | schlecht gepackt |
|---|---|---|---|
| 1 | 90 | 82 | 59 |
| 2 | 87 | 79 | 64 |
| 3 | 83 | 68 | 34 |
| 4 | 86 | 40 | 8 |
| 5 | 88 | 53 | 6 |
| 6 | 90 | 39 | 4 |
| 7 | 87 | 39 | 9 |
| 8 | 93 | 43 | 20 (wenige Läufe) |
| 9 | 92 | 33 | nicht gemessen |
| 10 | 86 | 38 | nicht gemessen |

**Kontrolle im echten Ablauf auf neuen Karten, Stufen 3 bis 10:** beste Packer 44 von 48 geschafft, gut gepackt 40 von 86 (mit viel Beute 15 von 30, mit zwei Anläufen je Stufe 25 von 56), schlecht gepackt auf den Stufen 4, 6 und 8 2 von 21. Ziel des Nutzers: perfekt praktisch immer, gut 5 von 9.

**Laufende Expeditionen** (`AG.Pack.staerkeFix`): Wer noch im ersten Abschnitt ist, bekommt die neuen Gegner für alles, was noch kommt. Wer weiter ist, spielt mit denen aus 0.9.155 zu Ende.

**Danach:** Erst wenn der Nutzer sagt, dass der Wald passt, kommen die Kristallgrotte und die Gebiete ab Stufe 21 dran, mit denselben drei Spielern (beste Packer, gut mit wenig und gut mit viel Beute).

## Kampfkraft immer sichtbar und das gewählte Stück in Gold (Wunsch vom 31.12.2026, Version 0.9.157, Skizze 84)

Wörtlich: „Können wir die Kampfkraft des Rucksacks irgendwo hinpacken dass man es immer sieht? Ich würd halt gerne items umpacken wollen und gleich sehen können was es an Kampfkraft geändert hat. Und kann man es irgendwie noch schöner machen dass man sieht welches item man aktuell angewählt hat?“

**Schild (js/screens/shop.js, css/gross.css):** Der obere Balken des Rucksack-Rahmens trägt Zeichen, „Kampfkraft“ und die Zahl: `AG.statPower` aller aufgestellten Helden zusammengezählt, also dieselben Zahlen wie auf den Helden-Bildschirmen.

- **Nach einem Handgriff** (umlegen, kaufen, drehen, verschmelzen, vereinen, zurückgeben, Seitentasche) steht daneben grün oder rot die Änderung (`kraftStand`, `ui.kd`). Sie bleibt, bis man wieder etwas antippt oder zieht.
- **Beim Ziehen** zeigt es, was herauskäme, ließe man hier los (`schildLive`), auch über „Zurückgeben“, über der Seitentasche und auf einem passenden Stück (`kraftAuf`). In der Vorschau mit dem Knopf „Verschmelzen“ oder „Vereinen“ steht dieselbe Zahl.
- **Unbekannte Rezepte bleiben geheim:** Dort ändert sich die Zahl vorher nicht.
- Schmale Rucksäcke (kleine Handys) und Zahlen ab 100.000: nur das Zeichen statt des Worts, sonst ist kein Platz.
- `E.packAfter` behält jetzt die Reihenfolge der Stücke wie nach dem echten Ablegen, damit die Vorschau aufs Haar stimmt.

**Gewähltes Stück:** Nur es hat eine goldene Fläche, einen weißen Rand und ist leicht angehoben (`--hoch`: rundum 1,5 px, damit kein Nachbar verdeckt wird). Was dazu passt, trägt nur noch einen dünnen goldenen Rand ohne Schein. Vorher leuchteten bis zu acht Stücke fast gleich. Karten im Angebot sehen gewählt genauso aus.

**Wie ehrlich ist die Zahl?** Verglichen mit echten Kämpfen: Bei deutlich verschiedenen Rucksäcken zeigt sie in rund neun von zehn Fällen auf den stärkeren (2.538 Paare gemischt: 93 %, 10.205 Paare aus je einer Familie: 90 %). Sind beide schon gut gepackt, sind es rund acht von zehn. Die Familien liegen im Mittel höchstens 6 % daneben. Den nächsten Gegner und die Aufstellung kennt sie nicht. Die Formel blieb deshalb, wie sie ist.

**Zu beachten:** Packen wird etwas leichter, weil man Fehler sofort sieht. An den Gegnern ist nichts geändert, weil der Nutzer den Flüsterwald gerade prüft. Sagt er, dass es zu einfach ist, kommt das hier als Ursache mit in Frage.

## Kristallgrotte wieder schwerer (Wunsch vom 31.12.2026, Version 0.9.158)

Der Flüsterwald passt: „Okay, mach mit der Kristallgrotte weiter“. Darum sind jetzt die Stufen 11 bis 20 nachgezogen, mit denselben drei Spielern wie im Wald (beste Packer, gut gepackt mit wenig Beute, gut gepackt mit viel Beute) und dazu schlecht gepackten. Flüsterwald und alles ab Stufe 21 bleiben, wie sie waren.

**Woran es lag:** Die besten Packer hatten im zweiten und dritten Abschnitt doppelt bis dreimal so viel Kraft wie nötig, gut gepackte schafften 65 bis 80 % der Expeditionen und schlecht gepackte auf den Stufen 17 und 20 noch jede dritte.

**Was sich geändert hat (Gegnerstärke gegen 0.9.157):** Auftakt und Schlusskampf +3 bis +22 %, erster Abschnitt +7 bis +33 %, zweiter und dritter Abschnitt +9 bis +37 %. Am meisten auf den Stufen 16, 18 und 19, die vorher am leichtesten waren. Werte: `AG.PLAN_K.tune`, die alten liegen in `tune155`.

**Expeditionen geschafft (Prozent, aus allen Läufen mit den endgültigen Werten durchgerechnet, in Klammern bis 0.9.157):**

| Stufe | beste Packer | gut gepackt | schlecht gepackt |
|---|---|---|---|
| 11 | 86 (95) | 44 (70) | 8 (14) |
| 12 | 89 (98) | 38 (65) | nicht gemessen |
| 13 | 81 (87) | 34 (52) | 1 (4) |
| 14 | 96 (100) | 37 (64) | 1 (12) |
| 15 | 88 (98) | 44 (72) | 0 (1) |
| 16 | 97 (100) | 48 (81) | nicht gemessen |
| 17 | 87 (92) | 47 (66) | 14 (27) |
| 18 | 87 (99) | 60 (84) | nicht gemessen |
| 19 | 93 (100) | 54 (83) | nicht gemessen |
| 20 | 80 (95) | 47 (70) | 18 (34) |

**Kontrolle im echten Ablauf auf neuen Karten:** beste Packer 54 von 60 geschafft, gut gepackt 67 von 160 (wenig Beute 13 von 40, viele Anläufe in der Grotte 22 von 60, sehr viel Beute aus dem Wald 32 von 60), schlecht gepackt 1 von 24. Das liegt genau da, wo der Wald seit 0.9.156 ist.

**Laufende Expeditionen:** wie in 0.9.156. Wer noch im ersten Abschnitt ist, bekommt die neuen Gegner für alles, was noch kommt. Wer weiter ist, spielt mit den alten zu Ende.

**Dazu ein falscher Satz berichtigt (Frage des Nutzers vom 31.12.2026: „Warum wirkt der golem (scheinbar) nur für einen?“):** Stehen mehrere gleiche Helden auf dem Feld, trägt nur einer die Ausrüstung (der mit den meisten Sternen, bei Gleichstand der zuerst angeheuerte), und Fundstücke wirken nur für ihn. Der Laden sagte beim zweiten „Steht nicht auf dem Feld“, obwohl er dort stand. Jetzt heißt es „Die Ausrüstung trägt schon der andere Borin.“, auf dem Heldenbild „Wirkt beim anderen Borin“. Die Regel selbst bleibt: Würde der Rucksack für jeden zählen, wäre es immer am besten, nur einen Helden mehrfach aufzustellen.

**Danach:** Die Gebiete ab Stufe 21, wenn dem Nutzer die Grotte passt.
