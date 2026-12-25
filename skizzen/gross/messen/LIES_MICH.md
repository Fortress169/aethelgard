# Messprogramme zum großen Rucksack (0.9.122)
Ganze Expeditionen auf echten Karten mit ganzen Spielern. Gebraucht werden sie wieder, wenn die Kristallgrotte ihre neuen Stücke bekommt.
- `v/n/kal.sh TAG TABELLE|- "STUFEN" REP "1" PLAN`: Erfolg je Stufe (PLAN 1 = gut gepackt, 0 = ohne Plan). Eine Spielkopie muss auf Port 8124 laufen, die Spielstände `v/n/sv/<Spieler>_<Stufe>.json` gehören dazu (nicht im Repo).
- `v/n/dauer.py`, `v/n/nutz.js`: Kampfdauer und wie oft jedes Stück gepackt wird. `v/n/plan9.py`: Vorschlag für die nächste Tabelle.
- `b/loi.sh`, `b/loiaus.py`: jedes Stück in fertige Rucksäcke legen und im echten Kampf messen.
- `ganz.sh STUFE ZUFALL AUSGABE STÄRKE`: ganze Expedition durch die Oberfläche. `affe.js`: Zufallstest im Laden. `alt3.js`: laufende Expedition einer alten Version fortsetzen.
Die Pfade darin zeigen auf den Arbeitsordner der Sitzung und müssen angepasst werden.
