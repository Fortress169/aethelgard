/* Aethelgard – Spieldaten. Neue Helden/Monster/Gebäude sind nur Einträge hier. */
window.AG = window.AG || {};

AG.VERSION = '0.9.119';

AG.TRAITS = {
  sylvaner:     { name: 'Sylvaner',    color: '#8fd16a', desc: 'Regenerieren im Kampf langsam Leben.' },
  eisenklan:    { name: 'Eisenklan',   color: '#e0a868', desc: 'Mehr Leben.' },
  lunari:       { name: 'Lunari',      color: '#9fb4ff', desc: 'Starten mit Mana.' },
  grenzlaeufer: { name: 'Grenzläufer', color: '#f0a35a', desc: 'Erhöhtes Angriffstempo.' },
  waechter:     { name: 'Wächter',     color: '#c8b48a', desc: 'Schützt die hintere Reihe mit Rüstung.' },
  arkan:        { name: 'Arkan',       color: '#a58cff', desc: 'Fähigkeiten treffen härter.' },
  alchemie:     { name: 'Alchemie',    color: '#6fe0b8', desc: 'Heilungen wirken stärker.' },
  klinge:       { name: 'Klinge',      color: '#ff8f8f', desc: 'Chance auf kritische Treffer.' },
  schuetze:     { name: 'Schütze',     color: '#e8d36a', desc: 'Mehr Angriff.' }
};

AG.ROLES = { tank: 'Verteidiger', mage: 'Zauberwirker', support: 'Unterstützer', assassin: 'Klingentänzer', ranger: 'Fernkämpfer' };

/* cost = Preis im Expeditions-Laden (Sternfunken) · unlock = Bernstein in der Gildenhalle
   ph = Platzhalter-Sprites, solange die eigenen Bilder fehlen */
AG.HEROES = {
  bram:   { name: 'Bram',   title: 'Borkenwächter',      role: 'tank',     traits: ['sylvaner', 'waechter'],   color: '#9bc46a', rune: 'ᛒ', cost: 2,
            stats: { hp: 820, atk: 38, def: 30, spd: 0.7 },
            desc: 'Ein stämmiger Rindenhüne mit Eichenschild. Seine Moos-Laterne hat noch nie den Weg aus dem Wald verloren.' },
  pippa:  { name: 'Pippa',  title: 'Pilz-Alchemistin',   role: 'support',  traits: ['sylvaner', 'alchemie'],   color: '#ff7a6b', rune: 'ᛈ', cost: 2,
            stats: { hp: 520, atk: 34, def: 14, spd: 0.9 },
            desc: 'Ihr Sporentrank leuchtet im Dunkeln – und riecht angeblich nach Erdbeeren. Meistens.' },
  lyra:   { name: 'Lyra',   title: 'Hexen-Arkanistin',   role: 'mage',     traits: ['grenzlaeufer', 'arkan'],  color: '#3f6fd8', rune: 'ᛚ', cost: 3,
            stats: { hp: 460, atk: 64, def: 10, spd: 0.8 },
            desc: 'Unter ihrem Sternenhut liest sie aus einem schwebenden Runenbuch, das manchmal von selbst umblättert.' },
  kael:   { name: 'Kael',   title: 'Klingentänzer',      role: 'assassin', traits: ['grenzlaeufer', 'klinge'], color: '#ffa24d', rune: 'ᚲ', cost: 3,
            stats: { hp: 540, atk: 58, def: 12, spd: 1.2 },
            desc: 'Zwei Säbel, ein grüner Schal und ein Grinsen, das schon so manchen Wachposten verwirrt hat.' },
  borin:  { name: 'Borin',  title: 'Zwergen-Wächter',    role: 'tank',     traits: ['eisenklan', 'waechter'],  color: '#d98b5a', rune: 'ᛁ', cost: 2, unlock: 5,
            stats: { hp: 880, atk: 34, def: 34, spd: 0.65 },
            desc: 'Sein Turmschild hat mehr Kerben als sein Bart Zöpfe. Und das will etwas heißen.' },
  elowen: { name: 'Elowen', title: 'Elfen-Schützin',     role: 'ranger',   traits: ['sylvaner', 'schuetze'],   color: '#7fd08a', rune: 'ᛖ', cost: 2, unlock: 5, ph: 'lyra',
            stats: { hp: 470, atk: 52, def: 10, spd: 0.9 },
            desc: 'Trifft ein Blatt im Herbstwind – sagt sie. Gesehen hat es noch niemand.' },
  tilda:  { name: 'Tilda',  title: 'Gnom-Tüftlerin',     role: 'ranger',   traits: ['eisenklan', 'schuetze'],  color: '#f2c14e', rune: 'ᛏ', cost: 3, unlock: 6, ph: 'pippa',
            stats: { hp: 480, atk: 40, def: 12, spd: 1.15 },
            desc: 'Ihre Armbrust hat sieben Zahnräder. Wofür das siebte ist, weiß nicht einmal sie.' },
  lumi:   { name: 'Lumi',   title: 'Lichtfee',           role: 'support',  traits: ['lunari', 'alchemie'],     color: '#ffe48a', rune: 'ᛃ', cost: 3, unlock: 6,
            stats: { hp: 470, atk: 32, def: 12, spd: 0.9 },
            desc: 'Klein wie ein Glühwürmchen, aber wo sie fliegt, schließen sich Wunden.' },
  selene: { name: 'Selene', title: 'Mondelfen-Zauberin', role: 'mage',     traits: ['lunari', 'arkan'],        color: '#9fb4ff', rune: 'ᛊ', cost: 4, unlock: 8, ph: 'lyra',
            stats: { hp: 470, atk: 70, def: 10, spd: 0.75 },
            desc: 'Sie spricht nur bei Mondlicht. Dann allerdings sehr deutlich.' },
  rhen:   { name: 'Rhen',   title: 'Schattenklinge',     role: 'assassin', traits: ['lunari', 'klinge'],       color: '#b07bff', rune: 'ᚱ', cost: 4, unlock: 8, ph: 'kael',
            stats: { hp: 520, atk: 62, def: 12, spd: 1.15 },
            desc: 'Man hört ihn nie kommen. Nur den leisen Seufzer, wenn er wieder verschwindet.' }
};

AG.ENEMIES = {
  funkenkobold:  { name: 'Schattengoblin' },
  bernsteinwaechter: { name: 'Bernsteinwächter', boss: true },
  eiskobold:     { name: 'Eiskobold' },
  frostwolf:     { name: 'Frostwolf' },
  yeti:          { name: 'Yeti' },
  frostgeist:    { name: 'Frostgeist' },
  feuerkobold:   { name: 'Feuerkobold' },
  lavagolem:     { name: 'Lavagolem' },
  aschegeist:    { name: 'Aschegeist' },
  kristallkoloss: { name: 'Kristallkoloss', boss: true },
  turmwaechter:  { name: 'Turmwächter', boss: true },
  mondheuler:    { name: 'Mondheuler', boss: true },
  glitzerkralle: { name: 'Glitzerkralle', boss: true },
  hortdrache:    { name: 'Hortdrache', boss: true },
  dornenschleicher: { name: 'Dornenschleicher' },
  pilzschamane:  { name: 'Pilzschamane' },
  kristallspinne: { name: 'Kristallspinne' },
  spiegelkristall: { name: 'Spiegelkristall' },
  glutschlange:  { name: 'Glutschlange' },
  aschenritter:  { name: 'Aschenritter' },
  geisterritter: { name: 'Geisterritter' },
  irrlicht:      { name: 'Irrlicht' },
  eisgolem:      { name: 'Eisgolem' },
  schneeharpyie: { name: 'Schneeharpyie' },
  harzwaechter:  { name: 'Harzwächter' },
  goldmimik:     { name: 'Goldmimik' },
  sturmfalke:    { name: 'Sturmfalke' },
  windgeist:     { name: 'Windgeist' },
  wolkenwidder:  { name: 'Wolkenwidder' },
  donnerkobold:  { name: 'Donnerkobold' },
  krabbenritter: { name: 'Krabbenritter' },
  quallengeist:  { name: 'Quallengeist' },
  anglerfisch:   { name: 'Anglerfisch' },
  muraenenhexe:  { name: 'Muränenhexe' },
  moorschlick:   { name: 'Moorschlick' },
  sumpfhexe:     { name: 'Sumpfhexe' },
  schnappwurz:   { name: 'Schnappwurz' },
  moorleiche:    { name: 'Moorleiche' },
  gewitterroc:   { name: 'Gewitterroc', boss: true },
  tiefenkraken:  { name: 'Tiefenkraken', boss: true },
  moorhydra:     { name: 'Moorhydra', boss: true },
  daemmerritter: { name: 'Dämmerritter' },
  schattenweberin: { name: 'Schattenweberin' },
  gargyl:        { name: 'Zwielichtgargyl' },
  uhrwerkhueter: { name: 'Uhrwerkhüter' },
  daemmerfuerst: { name: 'Dämmerfürst', boss: true },
  daemmerfuerst2: { name: 'Dämmerfürst', boss: true }
};

AG.BUILDINGS = {
  gildenhalle: { name: 'Gildenhalle', icon: 'b-guild', maxLevel: 10,
                 desc: 'Hier werben die Helden von Mooswinkel neue Gefährten an.',
                 // Trupp und Feld wachsen nur bis Stufe 5, danach: mehr und bessere Aufträge
                 bonus: l => { const m = Math.min(5, l);
                   return `Trupp ${4 + m} Helden · ${3 + Math.ceil(m / 2)} aufs Feld · ${AG.GUILD.count(l)} Aufträge täglich` + (l > 1 ? ` · Belohnung +${Math.round((AG.GUILD.mult(l) - 1) * 100)} %` : ''); },
                 cost: l => ({ gold: 120 * l * l, amber: l > 5 ? 3 * (l - 1) : l > 1 ? 2 * (l - 1) : 0 }),
                 spot: { x: 77, y: 41 }, area: [58, 28, 98, 53] },
  schmiede:    { name: 'Schmiede', icon: 'b-forge', maxLevel: 10,
                 desc: 'Der Amboss glüht die ganze Nacht. Bessere Klingen, festere Schilde.',
                 // Angriff wächst bis Stufe 5, danach bringt jede Stufe vor allem bessere Schmiedekunst
                 bonus: l => `+${Math.min(5, l) * 6}% Angriff · Schmieden bis +${AG.SMITH.cap(l)}`,
                 cost: l => ({ gold: 90 * l * l, amber: l > 5 ? 2 * (l - 1) : l > 1 ? l - 1 : 0 }),
                 spot: { x: 24, y: 45 }, area: [3, 36, 42, 59] },
  alchemie:    { name: 'Alchemiehütte', icon: 'b-alch', maxLevel: 10,
                 desc: 'Blubbernde Kessel, leuchtende Sporen, gelegentliche Explosionen.',
                 // Leben wächst bis Stufe 5, danach: größeres Regal, mehr Tränke pro Expedition, schnelleres Brauen
                 bonus: l => `+${Math.min(5, l) * 8}% Leben` + (l < 6 ? ` · Rezepte ${Math.min(5, l)} von 5` : ` · Regal 5 · 2 Tränke mitnehmen${l > 6 ? ` · Brauzeit −${(l - 6) * 10} %` : ''}`),
                 cost: l => ({ gold: 90 * l * l, amber: l > 5 ? 2 * (l - 1) : l > 1 ? l - 1 : 0 }),
                 spot: { x: 66, y: 70 }, area: [44, 57, 93, 85] },
  /* Sattlerei: beginnt ungebaut (Stufe 0). Jede Stufe macht den Expeditionsrucksack größer; minStage = ab welcher erreichten Stufe sie gebaut werden darf. */
  sattlerei:   { name: 'Sattlerei', maxLevel: 4,
                 desc: 'Hier näht der alte Sattler Taschen, Riemen und Rucksäcke. Mehr Leder, mehr Platz.',
                 bonus: l => { const [w, h] = AG.PACK.size(l); return `Rucksack ${w}×${h} · ${w * h} Felder`; },
                 cost: l => ({ gold: [200, 500, 1100, 2000][l] || 0, amber: [0, 2, 4, 6][l] || 0 }),
                 minStage: l => AG.PACK.MIN_STAGE[l + 1],
                 spot: { x: 24, y: 64.9 }, area: [10, 62, 43, 84] }
};

/* Positionen in % der Weltkarte (assets/backgrounds/worldmap.webp) */
AG.REGIONS = [
  { id: 'mooswinkel', name: 'Mooswinkel', kind: 'home', x: 45, y: 89,
    desc: 'Dein Dorf am Bach. Hier kehren alle Wege heim.' },
  { id: 'fluesterwald', name: 'Flüsterwald', act: 1, x: 75, y: 62, danger: 1, tiers: [1, 3],
    names: { fight: ['Kobold-Späher', 'Das Glutnest', 'Funkenflug', 'Hinterhalt im Farn', 'Aschewolke', 'Unruhige Lichtung', 'Pilzkreis'], elite: ['Die Glutwache', 'Der Ascheschwarm', 'Funkenrudel'] },
    desc: 'Leuchtpilze säumen die Pfade. Wer genau hinhört, hört die Bäume tuscheln.',
    enemies: ['feuerkobold', 'aschegeist', 'frostgeist'], extra: ['dornenschleicher', 'pilzschamane'],
    // Kampfpläne: ab welcher Stufe im Gebiet; der neueste kommt am häufigsten, Elite und Boss nehmen die schweren
    plans: { 3: 'sturm', 4: 'fallen', 5: 'treibjagd', 6: 'meuchel', 7: 'zange', 8: 'kriegsbanner', 9: 'hinterhalt' },
    elitePlans: { 4: 'doppelsturm', 5: 'treibjagd', 7: 'zange', 8: 'kriegsbanner', 9: 'hinterhalt' }, bossPlan: 'zange',
    // Großangriffe: ab welcher Stufe im Gebiet; bis bigMix nie zusammen mit einem Kampfplan
    bigs: { 4: 'funkenregen', 6: 'aschenmal', 8: 'kriegsgeheul' }, bigMix: 8, bossBig: 'bernsteinflut' },
  { id: 'kristallgrotte', name: 'Kristallgrotte', act: 2, x: 80, y: 44, danger: 2, tiers: [3.5, 5.8],
    names: { fight: ['Glitzernde Schatten', 'Stollenwache', 'Funkelnde Falle', 'Hinterhalt im Spalt', 'Klirrende Stille', 'Edelsteindiebe', 'Tropfende Dunkelheit'], elite: ['Die Grubenwache', 'Der Kristallschwarm', 'Koboldbande'] },
    desc: 'Edelsteine glimmen in den Wänden. Die Kobolde hier teilen nicht gern.',
    enemies: ['eiskobold', 'feuerkobold', 'lavagolem'], extra: ['kristallspinne', 'spiegelkristall'], boss: 'kristallkoloss',
    // Die Taktiken aus dem Flüsterwald sind bekannt (oldPlans, oldElite, oldBigs) und kommen gemischt; neu ist je Stufe höchstens eine Regel
    oldPlans: ['treibjagd', 'meuchel', 'zange', 'kriegsbanner', 'hinterhalt'], plans: { 7: 'beschuss', 9: 'kristallwall' },
    oldElite: ['doppelsturm', 'treibjagd', 'zange', 'kriegsbanner', 'hinterhalt'], elitePlans: { 7: 'beschuss', 9: 'kristallwall' }, bossPlan: 'beschuss',
    oldBigs: ['funkenregen'], bigs: { 1: 'eiszapfen', 3: 'fangnetz' }, bigMix: 1, bossBig: 'kristallsturm',
    arena: 'arena_kristallgrotte', motes: ['170,220,255', '210,180,255', '255,220,150'] },
  { id: 'aschewacht', name: 'Aschewacht', act: 3, x: 20, y: 36, danger: 3, tiers: [6.4, 9.2],
    names: { fight: ['Glühende Asche', 'Brandwache', 'Rußschwaden', 'Flackernde Mauern', 'Funkenregen', 'Verkohlter Pfad', 'Glimmende Ruinen'], elite: ['Die Turmgarde', 'Der Glutsturm', 'Aschebrut'] },
    desc: 'Ein verlassener Wachturm. Nachts flackert oben noch immer ein Licht.',
    enemies: ['aschegeist', 'lavagolem', 'feuerkobold'], extra: ['glutschlange', 'aschenritter'], boss: 'turmwaechter',
    arena: 'arena_aschewacht', motes: ['255,170,90', '255,120,60', '255,220,160'] },
  { id: 'mondruinen', name: 'Mondruinen', act: 4, x: 80, y: 24, danger: 4, tiers: [8, 9.2],
    names: { fight: ['Silberne Schatten', 'Stille Säulen', 'Mondlichtspuk', 'Hinterhalt im Bogengang', 'Nebelgeister', 'Heulen in der Nacht', 'Verlassener Hof'], elite: ['Die Mondwache', 'Der Geisterzug', 'Schattenrudel'] },
    desc: 'Die Bögen werfen bei Vollmond Schatten, die nicht zu ihnen passen.',
    enemies: ['frostgeist', 'aschegeist', 'eiskobold', 'frostwolf'], extra: ['geisterritter', 'irrlicht'], boss: 'mondheuler',
    arena: 'arena_mondruinen', motes: ['220,225,255', '200,180,255', '170,210,255'] },
  { id: 'frostpass', name: 'Frostpass', act: 5, x: 20, y: 15, danger: 4, tiers: [9.4, 10.2],
    names: { fight: ['Eisiger Wind', 'Wolfsspur im Schnee', 'Schneeblind', 'Hinterhalt am Grat', 'Frostbiss', 'Klirrende Kälte', 'Lawinenhang'], elite: ['Die Frostwache', 'Das Winterrudel', 'Eisige Horde'] },
    desc: 'Hinter dem Runentor beginnt der ewige Winter.',
    enemies: ['eiskobold', 'frostwolf', 'yeti'], extra: ['eisgolem', 'schneeharpyie'], boss: 'glitzerkralle',
    arena: 'arena_frostpass', motes: ['255,255,255', '210,235,255', '180,220,255'] },
  { id: 'bernsteinfeste', name: 'Bernsteinfeste', act: 6, x: 74, y: 9, danger: 5, tiers: [9.8, 10.4], bossTier: 9.6,
    names: { fight: ['Glühende Wacht', 'Goldgierige Hände', 'Harzfalle', 'Hinterhalt im Säulengang', 'Funkelnde Beute', 'Hitze im Gemäuer', 'Wächter des Horts'], elite: ['Die Hortwache', 'Der Glutschwarm', 'Drachengarde'] },
    desc: 'Die alte Festung über den Wolken. Etwas Großes schläft auf ihrem Gold.',
    enemies: ['lavagolem', 'feuerkobold'], extra: ['harzwaechter', 'goldmimik'], boss: 'hortdrache',
    arena: 'arena_bernsteinfeste', motes: ['255,215,120', '255,190,90', '255,240,190'] },
  { id: 'wolkengipfel', name: 'Wolkengipfel', act: 7, x: 50, y: 6, danger: 6, tiers: [15, 17], bossTier: 13.6,
    names: { fight: ['Sturmböe', 'Wolkenbruch', 'Hinterhalt am Abgrund', 'Flatternde Wimpel', 'Donnergrollen', 'Brückenwacht', 'Wind von vorn'], elite: ['Die Sturmwache', 'Der Falkenschwarm', 'Donnerbande'] },
    desc: 'Inseln, die über den Wolken treiben. Ganz oben nistet etwas, das Gewitter mitbringt.',
    enemies: ['sturmfalke', 'windgeist', 'wolkenwidder', 'donnerkobold'], boss: 'gewitterroc',
    arena: 'arena_wolkengipfel', motes: ['255,255,255', '200,230,255', '255,230,160'] },
  { id: 'tiefe', name: 'Versunkene Tiefe', act: 8, x: 50, y: 6, danger: 7, tiers: [15, 18.5], bossTier: 15,
    names: { fight: ['Blubbernde Stille', 'Korallenfalle', 'Hinterhalt im Seetang', 'Scherenklappern', 'Leuchtende Tiefe', 'Strudel', 'Muschelwacht'], elite: ['Die Palastwache', 'Der Quallenschwarm', 'Tiefseebande'] },
    desc: 'Eine Stadt am Meeresgrund unter einer schimmernden Luftkuppel. Im Graben regt sich etwas mit vielen Armen.',
    enemies: ['krabbenritter', 'quallengeist', 'anglerfisch', 'muraenenhexe'], boss: 'tiefenkraken',
    arena: 'arena_tiefe', motes: ['170,240,255', '140,220,230', '255,190,170'] },
  { id: 'nebelmoor', name: 'Nebelmoor', act: 9, x: 50, y: 6, danger: 8, tiers: [18, 19.5], bossTier: 13.5,
    names: { fight: ['Blubbernder Sumpf', 'Nebelschwaden', 'Hinterhalt im Schilf', 'Glucksende Tiefe', 'Irrlichtpfad', 'Fauler Atem', 'Knarrende Bohlen'], elite: ['Die Moorwache', 'Der Hexenzirkel', 'Sumpfbrut'] },
    desc: 'Ein Sumpf voller grüner Lichter. Wer dem Nebel folgt, kommt selten zurück.',
    enemies: ['moorschlick', 'sumpfhexe', 'schnappwurz', 'moorleiche'], boss: 'moorhydra',
    arena: 'arena_nebelmoor', motes: ['190,255,120', '200,160,255', '230,255,170'] },
  { id: 'zwielichtburg', name: 'Zwielichtburg', act: 10, x: 50, y: 6, danger: 9, tiers: [26, 28], bossTier: 17.5,
    names: { fight: ['Kalte Flammen', 'Klirrende Rüstungen', 'Hinterhalt im Säulengang', 'Tickende Stille', 'Spiegelscherben', 'Schattenfäden', 'Ewiges Abendrot'], elite: ['Die Burgwache', 'Der Spiegelzirkel', 'Schatten der Vergangenheit'] },
    desc: 'Die schwebende Burg im ewigen Abendlicht. Hier wartet der Dämmerfürst – und alles, was du je besiegt hast.',
    enemies: ['daemmerritter', 'schattenweberin', 'gargyl', 'uhrwerkhueter'], boss: 'daemmerfuerst',
    // Spiegelbilder deiner Helden ab Stufe 2, Echos alter Bosse in Elite-Kämpfen, zwei Echos an der harten Stelle
    mirrors: 2, echoes: ['echo_kristallkoloss', 'echo_turmwaechter', 'echo_mondheuler', 'echo_glitzerkralle', 'echo_hortdrache', 'echo_gewitterroc', 'echo_tiefenkraken', 'echo_moorhydra'],
    arena: 'arena_zwielichtburg', motes: ['200,170,255', '140,240,230', '255,220,170'] }
];

/* Pfad-Karte: je Gebiet 10 Stufen, jede eine volle Expedition.
   Stufe 5 ist eine harte Stelle (Wächter am Ende), Stufe 10 der Boss. tiers = Gegnerstärke bei Stufe 1 und Stufe 10 */
AG.PATH_PER = 10;
AG.STAGE_NAMES = {
  fluesterwald:   ['Moosweg', 'Farnsenke', 'Pilzkreis', 'Glühwurmlichtung', 'Brückenwacht', 'Runensteine', 'Funkenlichtung', 'Alte Bögen', 'Schreintreppe'],
  kristallgrotte: ['Glitzerspalt', 'Tropfsteinhalle', 'Koboldstollen', 'Funkelsee', 'Kristallwacht', 'Echogang', 'Lavakluft', 'Edelsteinader', 'Tiefe Kammer'],
  aschewacht:     ['Rußfeld', 'Verkohlte Mühle', 'Glutgraben', 'Aschesturm', 'Torwacht', 'Brandmauer', 'Funkenhof', 'Wendeltreppe', 'Zinnenweg'],
  mondruinen:     ['Silbersteg', 'Stille Säulen', 'Mondbrunnen', 'Schattenhof', 'Bogenwacht', 'Sternenkreis', 'Zerfallene Halle', 'Heulender Pfad', 'Mondaltar'],
  frostpass:      ['Schneefeld', 'Eiszapfenschlucht', 'Wolfsspur', 'Frostbrücke', 'Runentor', 'Gletscherspalte', 'Yetihöhle', 'Sturmgrat', 'Kristallgipfel'],
  bernsteinfeste: ['Wolkentreppe', 'Äußerer Wall', 'Goldene Halle', 'Harzgang', 'Festungstor', 'Schatzkammer', 'Glutbalkon', 'Drachenstiege', 'Thronsaal'],
  wolkengipfel:   ['Himmelssteg', 'Windmühlenhang', 'Wimpelbrücke', 'Wolkenweide', 'Sturmtor', 'Hängende Gärten', 'Donnerkamm', 'Adlerfels', 'Gewitterhorst'],
  tiefe:          ['Wrackgrund', 'Taucherglocke', 'Korallengarten', 'Muschelhof', 'Säulentor', 'Algenwald', 'Statuenplatz', 'Grabenrand', 'Versunkener Palast'],
  nebelmoor:      ['Bohlensteg', 'Schilfgürtel', 'Laternenpfad', 'Weidenhain', 'Hexenkate', 'Faulgrund', 'Totenmoor', 'Nebelsenke', 'Moorschrein'],
  zwielichtburg:  ['Zugbrücke', 'Rosengarten', 'Rittersaal', 'Wehrgang', 'Echohalle', 'Uhrturm', 'Spiegelgalerie', 'Sternenbrücke', 'Thronstiege']
};
AG.pathRegions = () => AG.REGIONS.filter(r => r.kind !== 'home');
AG.stageCount = () => AG.pathRegions().length * AG.PATH_PER;
AG.stage = n => {
  const rs = AG.pathRegions(), i = Math.floor((n - 1) / AG.PATH_PER), region = rs[i], k = (n - 1) % AG.PATH_PER + 1;
  const kind = k === AG.PATH_PER ? 'boss' : k === 5 ? 'guard' : 'normal';
  const [a, b] = region.tiers;
  // bossTier: eigene Stärke für den Boss, wenn er schon für sich deutlich stärker ist als die anderen
  const tier = kind === 'boss' && region.bossTier ? region.bossTier : a + (b - a) * (k - 1) / (AG.PATH_PER - 1) + (kind === 'guard' ? 0.4 : 0);
  const boss = AG.Expedition ? AG.Expedition.pool(region.id).boss : region.boss;
  const name = kind === 'boss' ? (boss ? AG.ENEMIES[boss].name : 'Der Anführer') : AG.STAGE_NAMES[region.id][k - 1];
  return { n, k, idx: i, region, kind, tier, name };
};

/* Gegner-Eigenschaften: Elite-Gegner, harte Stellen und Bosse ab dem 2. Gebiet. Jede hat Farbe und Zeichen (24er-Raster) */
AG.AFFIX = {
  dornen:     { name: 'Dornen',     color: '#4fae3a', text: 'Wer ihn im Nahkampf trifft, bekommt 20 % des Schadens zurück.', tip: 'Fernkämpfer meiden die Dornen.',
    d: 'M12 1.5l2.6 7.9 7.9 2.6-7.9 2.6L12 22.5l-2.6-7.9L1.5 12l7.9-2.6z' },
  eisenhaut:  { name: 'Eisenhaut',  color: '#8d9bb0', text: 'Startet mit einem Schild von 30 % seines Lebens.', tip: 'Viel Schaden bricht den Schild schnell.',
    d: 'M12 2l8.5 3.2v6.3c0 5.2-3.6 9.2-8.5 10.9-4.9-1.7-8.5-5.7-8.5-10.9V5.2z' },
  raserei:    { name: 'Raserei',    color: '#f07a1a', text: 'Unter halbem Leben greift er 50 % schneller an.', tip: 'Schnell zu Ende bringen.',
    d: 'M12.5 1.5c.8 4.4 6.5 6.6 6.5 13a7 7 0 0 1-14 0c0-3.4 2-5.6 3.3-6.8.1 2.3 1 3.6 2.3 3.8-.4-3.6-.4-6.9 1.9-10z' },
  lebensraub: { name: 'Lebensraub', color: '#c4213f', text: 'Heilt sich um 25 % des Schadens, den er austeilt.', tip: 'Gut schützen, damit er wenig trifft.',
    d: 'M12 1.8c4.4 6.3 7.4 9.8 7.4 13.6a7.4 7.4 0 0 1-14.8 0c0-3.8 3-7.3 7.4-13.6z' },
  flink:      { name: 'Flink',      color: '#d9489f', text: 'Läuft und greift 30 % schneller an.', tip: 'Er erreicht die hintere Reihe schnell.',
    d: 'M14 1.5L4 13.6h6.6L9 22.5l11-13h-6.8z' },
  rufer:      { name: 'Rufer',      color: '#8a52d6', text: 'Ruft bei halbem Leben zwei Schergen herbei.', tip: 'Flächenschaden hilft gegen die Schergen.',
    d: 'M2.5 9.2h3.6L18.5 3v18L6.1 14.8H2.5zM7 15.5h3.2l1.4 5.5H8.4z' },
  frost:      { name: 'Frost',      color: '#3fa9ec', text: 'Seine Treffer verlangsamen das Ziel kurz.', tip: 'Ein Beschützer vorne fängt das ab.',
    d: 'M10.6 1.5h2.8v6.1l4.4-3.4 1.7 2.2-5 3.9 6.2.9-.4 2.8-6.3-.9 3.8 5-2.2 1.7-3.6-4.7-3.6 4.7-2.2-1.7 3.8-5-6.3.9-.4-2.8 6.2-.9-5-3.9 1.7-2.2 4.4 3.4z' },
  anfuehrer:  { name: 'Anführer',   color: '#e9b320', text: 'Gegner direkt neben ihm machen 20 % mehr Schaden.', tip: 'Ihn zuerst ausschalten.',
    d: 'M2.5 18.5L1.5 6.5l6 4.8L12 3l4.5 8.3 6-4.8-1 12zM3 20h18v2.2H3z' }
};
/* Angeborene Fähigkeiten der Gebietsbewohner: gleiche Form wie die Eigenschaften, damit Anzeige und Symbole gleich funktionieren */
AG.FOE_ABIL = {
  root:    { name: 'Dornengriff',  color: '#5f9e3a', text: 'Jeder dritte Treffer hält das Ziel kurz fest.', tip: 'Ein zäher Beschützer vorne hält das gut aus.',
    d: 'M12 1.5l2 6.5 6.5-2-4.5 5 6.5 3.5h-7l-1 8-2.5-7.5-2.5 7.5-1-8h-7L8 11 3.5 6l6.5 2z' },
  mend:    { name: 'Heilsporen',   color: '#4fbf6a', text: 'Heilt alle paar Sekunden den schwächsten Verbündeten in seiner Nähe.', tip: 'Ihn zuerst ausschalten.',
    d: 'M9.5 2.5h5v7h7v5h-7v7h-5v-7h-7v-5h7z' },
  leap:    { name: 'Sprung',       color: '#c46be0', text: 'Springt gezielt die hinteren Helden an.', tip: 'Hinten nicht nur zerbrechliche Helden aufstellen.',
    d: 'M3 20c3-9 8-14 15-15l-1.5-2.5L22 4l-2 5.5-2-2.4C12 8.5 8 12.5 6 20z' },
  mirror:  { name: 'Spiegelglanz', color: '#4a9fd4', text: 'Wirft 30 % des erlittenen Schadens zum Angreifer zurück.', tip: 'Mit Fähigkeiten statt vieler kleiner Treffer angreifen.',
    d: 'M12 1.5l7.5 10.5L12 22.5 4.5 12zM12 5.5 7.5 12 12 18.5z' },
  burn:    { name: 'Glutbiss',     color: '#f0662a', text: 'Treffer setzen das Ziel in Brand: Schaden über drei Sekunden.', tip: 'Heiler halten den Brand gut aus.',
    d: 'M12.5 1.5c.8 4.4 6.5 6.6 6.5 13a7 7 0 0 1-14 0c0-3.4 2-5.6 3.3-6.8.1 2.3 1 3.6 2.3 3.8-.4-3.6-.4-6.9 1.9-10z' },
  bulwark: { name: 'Aschenwall',   color: '#b0845a', text: 'Gibt seinen Nachbarn alle paar Sekunden einen Schild.', tip: 'Ihn zuerst ausschalten oder die Gruppe von hinten angreifen.',
    d: 'M12 2l8.5 3.2v6.3c0 5.2-3.6 9.2-8.5 10.9-4.9-1.7-8.5-5.7-8.5-10.9V5.2zM12 6v12' },
  phase:   { name: 'Geistgestalt', color: '#8571e2', text: 'Bei halbem Leben ist er drei Sekunden lang unverwundbar.', tip: 'Abwarten und den Schaden danach bündeln.',
    d: 'M12 2a7.5 7.5 0 0 0-7.5 7.5V22l2.5-2 2.5 2 2.5-2 2.5 2 2.5-2 2.5 2V9.5A7.5 7.5 0 0 0 12 2zM9 8.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z' },
  blink:   { name: 'Irrweg',       color: '#3a86dc', text: 'Taucht zu Kampfbeginn hinter den Helden auf.', tip: 'Hinten jemanden aufstellen, der sich wehren kann.',
    d: 'M12 2c5.5 0 10 4.5 10 10h-3a7 7 0 1 0-7 7v3C6.5 22 2 17.5 2 12S6.5 2 12 2zm0 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8z' },
  chill:   { name: 'Eiskörper',    color: '#36a3d9', text: 'Wer ihn im Nahkampf trifft, wird verlangsamt.', tip: 'Fernkämpfer haben es leichter.',
    d: 'M10.6 1.5h2.8v6.1l4.4-3.4 1.7 2.2-5 3.9 6.2.9-.4 2.8-6.3-.9 3.8 5-2.2 1.7-3.6-4.7-3.6 4.7-2.2-1.7 3.8-5-6.3.9-.4-2.8 6.2-.9-5-3.9 1.7-2.2 4.4 3.4z' },
  swoop:   { name: 'Sturzflug',    color: '#6b8ed6', text: 'Fliegt über die vordere Reihe hinweg zu den hinteren Helden.', tip: 'Hinten jemanden aufstellen, der sich wehren kann.',
    d: 'M2 14c4-1 7-4 9-9 1 4 0 7-2 9 4-1 8-4 13-5-2 5-7 9-13 10l1 3-4-2-3 2 1-4z' },
  sticky:  { name: 'Harzklumpen',  color: '#e8a030', text: 'Seine Treffer verkleben das Ziel: es greift kurz langsamer an.', tip: 'Ein Beschützer vorne fängt das ab.',
    d: 'M12 1.8c4.4 6.3 7.4 9.8 7.4 13.6a7.4 7.4 0 0 1-14.8 0c0-3.8 3-7.3 7.4-13.6z' },
  mimic:   { name: 'Getarnt',      color: '#d39a16', text: 'Schläft als Truhe, bis ihn jemand trifft oder ihm zu nahe kommt. Sein erster Biss trifft doppelt.', tip: 'Erst die anderen besiegen und ihn zuletzt wecken.',
    d: 'M2.5 11h19v9.5h-19zM4 9.5C4 5.5 7 3.5 12 3.5s8 2 8 6zM10 9.5h4v5h-4z', fill: 'evenodd' },
  gust:    { name: 'Böenstoß',     color: '#2fa898', text: 'Jeder zweite Treffer weht das Ziel ein Feld zurück.', tip: 'Fernkämpfer stört das kaum.',
    d: 'M2 6.5h11.5a2.75 2.75 0 1 0-2.75-2.75h2a.75.75 0 1 1 .75.75H2zM2 10.5h16a3 3 0 1 1-3 3h2a1 1 0 1 0 1-1H2zM2 15.5h8v2H2z' },
  charge:  { name: 'Rammstoß',     color: '#4f84d4', text: 'Nach jedem Anlauf betäubt sein erster Stoß das Ziel kurz.', tip: 'Ein zäher Beschützer vorne fängt den Stoß ab.',
    d: 'M2 9.5h10V5l7.5 7-7.5 7v-4.5H2zM20.5 3h2.5v18h-2.5z' },
  chain:   { name: 'Kettenblitz',  color: '#c89400', text: 'Seine Blitze springen auf bis zu zwei Helden neben dem Ziel über.', tip: 'Helden nicht zu dicht aneinander stellen.',
    d: 'M13.5 1.5 4 13.5h6.5L9 22.5l10-12.5h-6.5z' },
  shell:   { name: 'Krabbenpanzer', color: '#cf4f36', text: 'Nimmt 40 % weniger Schaden, bis er unter halbes Leben fällt. Dann bricht der Panzer.', tip: 'Viel Schaden auf einmal knackt ihn schneller.',
    d: 'M12 2l9 4v6c0 5-4 9-9 10.5C7 21 3 17 3 12V6zM6 9h12v2H6zm0 4h12v2H6z', fill: 'evenodd' },
  nettle:  { name: 'Nesselgift',   color: '#b54fcf', text: 'Wer ihn im Nahkampf trifft, wird kurz gelähmt.', tip: 'Fernkämpfer haben es leichter.',
    d: 'M12 3a8 8 0 0 1 8 8H4a8 8 0 0 1 8-8zM6 12h2v8l-1 2-1-2zm5 0h2v9l-1 2-1-2zm5 0h2v8l-1 2-1-2z' },
  lure:    { name: 'Köderlicht',   color: '#e07d12', text: 'Zieht alle paar Sekunden einen hinteren Helden zu sich nach vorn.', tip: 'Ihn zuerst ausschalten.',
    d: 'M4 22V9a7 7 0 0 1 7-7h2.5v2.4H11A4.6 4.6 0 0 0 6.4 9v13zM16.5 6.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8z' },
  drain:   { name: 'Lebenssog',    color: '#c23a66', text: 'Mit jedem Treffer heilt sie den schwächsten Verbündeten.', tip: 'Sie zuerst ausschalten.',
    d: 'M12 21.5 3.6 13.2A5 5 0 0 1 12 6.4a5 5 0 0 1 8.4 6.8z' },
  split:   { name: 'Teilung',      color: '#8c9a1e', text: 'Zerfällt beim Besiegen in zwei kleine Schlicke.', tip: 'Flächenschaden räumt die Kleinen schnell weg.',
    d: 'M7 9.5a5 5 0 0 1 5 5V20H2v-5.5a5 5 0 0 1 5-5zM17 3a5 5 0 0 1 5 5v5.5H12V8a5 5 0 0 1 5-5z' },
  curse:   { name: 'Sumpffluch',   color: '#8a3fc2', text: 'Verfluchte Helden bekommen kurz nur halbe Heilung und halbe Schilde.', tip: 'Sie zuerst ausschalten, wenn du auf Heilung setzt.',
    d: 'M12 5c5 0 9 5 9 7s-4 7-9 7-9-5-9-7 4-7 9-7zm0 3.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z', fill: 'evenodd' },
  puddle:  { name: 'Giftpfütze',   color: '#4fa526', text: 'Wo seine Spucke landet, bleibt kurz eine Giftpfütze, die Helden darauf schadet.', tip: 'Heiler halten das Gift gut aus.',
    d: 'M12 2c3 4.5 5 7 5 9.5a5 5 0 0 1-10 0C7 9 9 6.5 12 2zM2 19.5c0-1.7 4.5-3 10-3s10 1.3 10 3-4.5 3-10 3-10-1.3-10-3z' },
  undying: { name: 'Ruhelos',      color: '#5f8a4a', text: 'Steht nach dem ersten Fall noch einmal mit halbem Leben auf.', tip: 'Er muss zweimal fallen.',
    d: 'M5 22v-9a7 7 0 0 1 14 0v9zm6-14v3H8v2h3v5h2v-5h3v-2h-3V8z', fill: 'evenodd' },
  oath:    { name: 'Schwurbund',   color: '#6f7fd8', text: 'Nimmt 35 % weniger Schaden, solange ein Verbündeter direkt neben ihm steht.', tip: 'Erst seine Nachbarn besiegen oder ihn von ihnen trennen.',
    d: 'M12 2l8.5 3.2v6.3c0 5.2-3.6 9.2-8.5 10.9-4.9-1.7-8.5-5.7-8.5-10.9V5.2zM12 5.5a4.5 4.5 0 1 0 0 9 3.6 3.6 0 1 1 0-9z', fill: 'evenodd' },
  weave:   { name: 'Schattenfaden', color: '#a24fe0', text: 'Verbindet alle paar Sekunden zwei Verbündete: Schaden auf einen trifft zur Hälfte den anderen.', tip: 'Flächenschaden trifft beide voll – oder sie zuerst ausschalten.',
    d: 'M5.5 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm13 12a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM7.6 8.3c2.4 1.6 3.4 3.4 4 5.4.6 1.9 1.6 2.6 4.6 2.6v2.4c-4 0-5.9-1.5-6.9-4.2-.5-1.6-1.2-2.8-3-4.1z' },
  stone:   { name: 'Steinhaut',    color: '#8c8aa0', text: 'Unter halbem Leben erstarrt er kurz zu Stein: unverwundbar, dabei heilt er sich.', tip: 'Abwarten und danach den Schaden bündeln.',
    d: 'M4 8.5 8.5 3h7L20 8.5 18 20H6zM8 9.5l4 3 4-3M12 12.5V19' },
  clock:   { name: 'Uhrwerk',      color: '#c99a2e', text: 'Sein Uhrwerk schlägt alle paar Sekunden und raubt allen Helden Mana.', tip: 'Ihn zuerst ausschalten, wenn deine Helden von Fähigkeiten leben.',
    d: 'M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm0 2.6a7.4 7.4 0 1 0 0 14.8 7.4 7.4 0 0 0 0-14.8zM10.8 6.5h2.4v5l3.6 2.4-1.3 2-4.7-3.1z', fill: 'evenodd' },
  ascend:  { name: 'Verwandlung',  color: '#b06cff', text: 'Bei halbem Leben bricht seine Rüstung auf: Er wird zur Schattengestalt und ruft zwei Boss-Echos herbei.', tip: 'Heb dir Heilung und Schilde für die zweite Hälfte auf.',
    d: 'M12 1.5 14.6 9H22l-6 4.6 2.3 7.4L12 16.5 5.7 21 8 13.6 2 9h7.4z' },
  spiegel: { name: 'Spiegelbild',  color: '#7d5cff', text: 'Eine dunkle Kopie deines Helden – mit seiner Fähigkeit.', tip: 'Du kennst seine Schwächen am besten.',
    d: 'M12 1.5l7.5 10.5L12 22.5 4.5 12zM12 5.5 7.5 12 12 18.5z', fill: 'evenodd' },
  echo:    { name: 'Echo',         color: '#9a6cf0', text: 'Ein Zwielicht-Echo eines besiegten Bosses: schwächer als das Original, aber mit seiner Fähigkeit.', tip: 'Seine Fähigkeit kennst du schon.',
    d: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm0 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zm0 3a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z', fill: 'evenodd' },
  regrow:  { name: 'Nachwachsen',  color: '#3a8f45', text: 'Bei zwei Dritteln und einem Drittel Leben wächst ein Kopf nach: etwas Heilung und mehr Angriff.', tip: 'Den Schaden bündeln.',
    d: 'M11 22v-8C6 14 3 11 3 5c5 0 8 3 8 7 0-6 3-9 9-9 0 6-3 9-7 9v10z' }
};
AG.abilIcon = (id, cls = '') => `<span class="afx ${cls}" style="--a:${AG.FOE_ABIL[id].color}" title="${AG.FOE_ABIL[id].name}"><svg viewBox="0 0 24 24"><path d="${AG.FOE_ABIL[id].d}"${AG.FOE_ABIL[id].fill ? ` fill-rule="${AG.FOE_ABIL[id].fill}"` : ''}/></svg></span>`;
/* Gegnerrollen: feste Regeln, die man beim Aufstellen auf dem Brett sieht (Knobeln statt Glück) */
AG.FOE_ROLES = {
  rammbock:  { name: 'Rammbock',     color: '#d8642a', from: 3,
    short: 'Stürmt seine Spalte hinunter und rennt den ersten Helden um – die Wucht trifft auch alle dahinter. Ein Verteidiger hält ihn auf.',
    text: 'Stürmt zu Kampfbeginn seine Spalte hinunter und rennt den ersten Helden um. Die Wucht trifft auch alle dahinter in der Spalte. Ein Verteidiger hält ihn auf. Ist die Spalte leer, prallt er gegen die Wand.',
    tip: 'Lass seine Spalte frei oder stell einen Verteidiger hinein.',
    d: 'M3 2.5l9 6.5 9-6.5v5L12 14 3 7.5zM3 10.5l9 6.5 9-6.5v5L12 22 3 15.5z' },
  meuchler:  { name: 'Meuchler',     color: '#d63d55', from: 6,
    short: 'Springt auf den hintersten Helden seiner Spalte. Ein Verteidiger in der Spalte fängt ihn ab.',
    text: 'Springt zu Kampfbeginn auf den hintersten Helden seiner Spalte. Ein Verteidiger in derselben Spalte fängt ihn ab.',
    tip: 'Achte auf den Pfeil: Stell einen Verteidiger in seine Spalte oder einen zähen Helden nach hinten.',
    d: 'M20 2h2v2L11.7 14.3l-2-2zM8.3 12.9l2.8 2.8-1.4 1.4-.7-.7-4.2 4.2a1.5 1.5 0 0 1-2.1-2.1L6.9 14.3l-.7-.7z' },
  banner:    { name: 'Bannerträger', color: '#d2a11f', from: 12,
    short: 'Gegner direkt neben ihm schlagen 50 % härter zu.',
    text: 'Gegner direkt neben ihm schlagen 50 % härter zu.',
    tip: 'Schalte ihn zuerst aus – stell deine Angreifer in seine Spalte.',
    d: 'M5 2h2.2v20H5zM8.5 3H21l-3.2 4.5L21 12H8.5z' },
  belagerer: { name: 'Belagerer',    color: '#e08a1e', from: 17,
    short: 'Beschießt die Reihe mit den meisten Helden – je voller, desto härter.',
    text: 'Beschießt alle paar Sekunden die Reihe, in der die meisten deiner Helden stehen – je voller die Reihe, desto härter. Sie leuchtet vorher rot auf.',
    tip: 'Verteile deine Helden auf mehrere Reihen.',
    d: 'M3 20h18v2H3zM5.5 18.5l9.8-11.2 1.6 1.4-9.8 11.2zM17.5 1.5a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4z' },
  schild:    { name: 'Schildträger', color: '#4c86d8', from: 22,
    short: 'Schützt die Gegner hinter sich vor Angriffen aus der Ferne.',
    text: 'Gegner hinter ihm in seiner Spalte nehmen 75 % weniger Schaden aus der Ferne.',
    tip: 'Schalte ihn zuerst aus oder greif die Gegner dahinter im Nahkampf an.',
    d: 'M12 2l8.5 3.2v6.3c0 5.2-3.6 9.2-8.5 10.9-4.9-1.7-8.5-5.7-8.5-10.9V5.2z' },
  brandstifter: { name: 'Brandstifter', color: '#e8452c', from: 26,
    short: 'Setzt drei Felder auf deiner Seite in Brand. Wer dort steht, brennt, bis er fällt.',
    text: 'Setzt vor dem Kampf drei Felder auf deiner Seite in Brand. Wer darauf steht oder hindurchläuft, verliert jede Sekunde 10 % Leben – bis der Brandstifter fällt.',
    tip: 'Stell niemanden auf die glühenden Felder – oder schalte ihn schnell aus.',
    d: 'M12.6 1.5c.7 3 4.6 4.4 4.6 8.4a5.2 5.2 0 0 1-10.4 0c0-2.4 1.4-3.8 2.3-4.6.1 1.6.7 2.5 1.6 2.6-.3-2.4-.2-4.6 1.9-6.4zM7.5 16.5h9l-1.8 2.2H9.3zM10.2 19.6h3.6l-.6 2.9h-2.4z' },
  priester:  { name: 'Priester',     color: '#a46be0', from: 32,
    short: 'Heilt alle 4 Sekunden sich und alle Gegner in seinem Kreis.',
    text: 'Heilt alle 4 Sekunden sich und alle Gegner direkt um ihn herum um 10 % ihres Lebens. Sein Kreis leuchtet auf dem Brett.',
    tip: 'Schalte ihn zuerst aus – oder lass Magier auf ihn zielen, das unterbricht sein Gebet.',
    d: 'M10 2h4v6h6v4h-6v10h-4V12H4V8h6z' },
  spiegler:  { name: 'Spiegler',     color: '#35b5cf', from: 36, fill: 'evenodd',
    short: 'Wirft Zauber zurück: Magier verletzen vor allem sich selbst.',
    text: 'Nimmt von Zaubern nur 30 % Schaden und wirft den Rest auf den Zaubernden zurück. Auf dem Brett siehst du, welcher Magier ihn ins Visier nehmen würde.',
    tip: 'Stell deine Magier so, dass ein anderer Gegner näher steht.',
    d: 'M12 1.5a6.2 7.2 0 1 1 0 14.4 6.2 7.2 0 0 1 0-14.4zm0 2.6a3.6 4.6 0 1 0 0 9.2 3.6 4.6 0 0 0 0-9.2zM10.7 16.2h2.6v6.3h-2.6z' },
  frostweber: { name: 'Frostweber',  color: '#6fc3ef', from: 42,
    short: 'Friert seine Spalte auf deiner Seite ein: Helden dort werden langsam.',
    text: 'Friert seine Spalte vom Niemandsland bis ganz hinten ein. Helden darin greifen und laufen deutlich langsamer – solange er lebt.',
    tip: 'Lass seine Spalte frei oder schalte ihn schnell aus.',
    d: 'M11 1.5h2v21h-2zM2.4 6.2l1-1.7 18.2 10.5-1 1.7zM3.4 19.5l-1-1.7L20.6 7.3l1 1.7z' },
  fallensteller: { name: 'Fallensteller', color: '#9a7440', from: 46,
    short: 'Legt sichtbare Fallen auf deiner Seite. Wer hineintritt, sitzt fest und wird zur Beute.',
    text: 'Legt vor dem Kampf Fallen auf deiner Seite. Wer darauf steht oder hineinläuft, nimmt Schaden, sitzt fest und wird zur Beute: Die Gegner stürzen sich auf ihn. Verteidiger treten die Fallen einfach los.',
    tip: 'Stell niemanden auf die Fallen – oder schick einen Verteidiger darüber.',
    d: 'M2 12.5l2.5-7 2.5 7zM7 12.5l2.5-7 2.5 7zM12 12.5l2.5-7 2.5 7zM17 12.5l2.5-7 2.5 7zM2 12.5h20V15H2zM10.8 15h2.4v7h-2.4z' },
  dieb:      { name: 'Dieb',         color: '#6c7a89', from: 52,
    short: 'Lebt er nach 15 Sekunden noch, flieht er mit 3 Sternfunken.',
    text: 'Lebt er nach 15 Sekunden noch, flieht er aus dem Kampf und nimmt 3 deiner Sternfunken mit. Über ihm läuft die Zeit ab.',
    tip: 'Schalte ihn schnell aus – Fernkämpfer und Klingentänzer jagen ihn.',
    d: 'M9 2h6l-1.6 3.2h-2.8zM12 6.2c5 0 8.5 4.6 8.5 9.3 0 4-3 6.5-8.5 6.5s-8.5-2.5-8.5-6.5C3.5 10.8 7 6.2 12 6.2z' },
  zwilling:  { name: 'Zwillinge',    color: '#e06bb8', from: 56, fill: 'evenodd',
    short: 'Zwei Gegner, die zusammen fallen müssen – sonst steht der erste wieder auf.',
    text: 'Zwei Gegner sind verbunden. Fällt einer, steht er nach 4 Sekunden wieder auf – außer sein Zwilling fällt in dieser Zeit auch.',
    tip: 'Bring beide gleichmäßig runter und erledige den zweiten schnell.',
    d: 'M8.5 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM15.5 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12z' },
  sturmrufer: { name: 'Sturmrufer',  color: '#2fa58a', from: 62,
    short: 'Weht alle 7 Sekunden die vollste Heldenreihe ein Feld zur Seite.',
    text: 'Weht alle 7 Sekunden die Reihe mit den meisten Helden ein Feld zur Seite. Wer gegen die Wand oder einen Nachbarn prallt, nimmt Schaden und taumelt.',
    tip: 'Lass in Windrichtung ein Feld frei – die Pfeile zeigen, wohin es weht.',
    d: 'M2 7.5h11.5a2.6 2.6 0 1 0-2.6-2.6H8.6a4.9 4.9 0 1 1 4.9 4.9H2zM2 11h17a3 3 0 1 1-3 3h2.3a.7.7 0 1 0 .7-.7H2zM2 16.5h8.5a3 3 0 1 1-3 3h2.3a.7.7 0 1 0 .7-.7H2z' },
  sturzflieger: { name: 'Sturzflieger', color: '#3a5fb0', from: 66,
    short: 'Stürzt sich auf den Helden, der am einsamsten steht. Ein Nachbar fängt ihn ab.',
    text: 'Stürzt sich zu Kampfbeginn auf den Helden mit den wenigsten Nachbarn. Hat dieser einen Nachbarn, fängt der den Sturz ab.',
    tip: 'Lass keinen Helden allein stehen.',
    d: 'M12 22L2.5 8.5l4.2-1.2L12 14.6l5.3-7.3 4.2 1.2zM12 2l3.4 5.2H8.6z' },
  tintenwerfer: { name: 'Tintenwerfer', color: '#5b4592', from: 72,
    short: 'Hüllt sich und seine Nachbarn in Tinte: Schützen und Magier sehen nicht hinein.',
    text: 'Hüllt sich und alle Gegner direkt um ihn herum in eine Tintenwolke. Helden mit Fernangriff wählen dort kein Ziel, solange es andere gibt – nur Fernkämpfer sehen hindurch.',
    tip: 'Nahkämpfer und Fernkämpfer räumen die Wolke frei.',
    d: 'M8 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM16.5 6.5a3.2 3.2 0 1 1 0 6.4 3.2 3.2 0 0 1 0-6.4zM12 12a5 5 0 1 1 0 10 5 5 0 0 1 0-10z' },
  strudel:   { name: 'Strudel',      color: '#1f8fb3', from: 76,
    short: 'Zieht alle 8 Sekunden Helden im Umkreis von zwei Feldern zu sich.',
    text: 'Zieht alle 8 Sekunden alle Helden im Umkreis von zwei Feldern ein Feld zu sich heran. Verteidiger halten stand.',
    tip: 'Halte Abstand zu seinem Kreis oder stell einen Verteidiger davor.',
    d: 'M12 2a10 10 0 1 1-10 10h2.6A7.4 7.4 0 1 0 12 4.6zM12 7a5 5 0 1 1-5 5h2.4A2.6 2.6 0 1 0 12 9.4z' },
  seelenbinder: { name: 'Seelenbinder', color: '#9b4596', from: 82,
    short: 'Bindet zwei benachbarte Helden: Trifft es einen, leidet der andere mit.',
    text: 'Bindet zu Kampfbeginn zwei Helden, die direkt nebeneinander stehen. Trifft es einen, bekommt der andere die Hälfte davon zusätzlich ab – solange der Seelenbinder lebt.',
    tip: 'Stell deine vordersten Helden nicht direkt nebeneinander – die Kette zeigt das Paar.',
    d: 'M3 9.5A4.5 4.5 0 0 1 7.5 5h4a4.5 4.5 0 0 1 0 9h-1v-2.4h1a2.1 2.1 0 0 0 0-4.2h-4a2.1 2.1 0 0 0 0 4.2V14A4.5 4.5 0 0 1 3 9.5zM21 14.5a4.5 4.5 0 0 1-4.5 4.5h-4a4.5 4.5 0 0 1 0-9h1v2.4h-1a2.1 2.1 0 0 0 0 4.2h4a2.1 2.1 0 0 0 0-4.2V10a4.5 4.5 0 0 1 4.5 4.5z' },
  totenrufer: { name: 'Totenrufer',  color: '#7f9a3a', from: 86, fill: 'evenodd',
    short: 'Holt den ersten gefallenen Gegner zurück ins Leben.',
    text: 'Fällt ein Gegner, solange der Totenrufer lebt, steht dieser nach 2,5 Sekunden mit 60 % Leben wieder auf – aber nur einmal.',
    tip: 'Schalte ihn zuerst aus – Klingentänzer und Fernkämpfer jagen ihn.',
    d: 'M12 2.5c5 0 8.5 3.5 8.5 8 0 2.6-1.3 4.4-3 5.4V19h-3v-2h-1.3v2h-2.4v-2H9.5v2h-3v-3.1c-1.7-1-3-2.8-3-5.4 0-4.5 3.5-8 8.5-8zM8.5 9.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4z' }
};
/* Antworten der Heldenklassen auf Gegnerrollen: so zählt auch, wen man kauft */
/* Kampfpläne: benannte Taktiken aus mehreren Rollen. Ein Gebiet führt sie Stufe für Stufe ein (region.plans: Stufe im Gebiet → Plan).
   cols: Wunschspalten der Rollenträger (gleiche Reihenfolge wie roles), traps: Zahl der Fallen */
AG.PLANS = {
  sturm:      { name: 'Sturmangriff', roles: ['rammbock'], cols: [[1, 2, 3]],
    text: 'Ein Rammbock eröffnet den Kampf und rennt den ersten Helden seiner Spalte um.',
    tip: 'Lass seine Spalte frei oder stell einen Verteidiger an ihre Spitze.' },
  doppelsturm: { name: 'Doppelsturm', roles: ['rammbock', 'rammbock'], cols: [1, 3],
    text: 'Zwei Rammböcke stürmen gleichzeitig los, jeder in seiner Spalte.',
    tip: 'Ein Verteidiger hält nur einen auf – die andere Spalte bleibt besser leer.' },
  fallen:     { name: 'Fallengrund', roles: ['fallensteller'], traps: 3, cols: [[1, 2, 3]],
    text: 'Ein Fallensteller hat drei Fallen genau dort gelegt, wo du gern stehst.',
    tip: 'Stell niemanden auf die Fallen. Nur ein Verteidiger tritt sie gefahrlos los.' },
  treibjagd:  { name: 'Treibjagd', roles: ['rammbock', 'fallensteller'], traps: 3, cols: [[1, 2, 3], [1, 2, 3]],
    text: 'Ein Rammbock stürmt los, und die Fallen versperren dir die freien Felder.',
    tip: 'Erst die Fallen meiden, dann die Spalte des Rammbocks freihalten – oder einen Verteidiger hineinstellen.' },
  meuchel:    { name: 'Meuchelmord', roles: ['meuchler'],
    text: 'Ein Meuchler springt zu Kampfbeginn auf den hintersten Helden seiner Spalte und bleibt danach kurz im Schatten.',
    tip: 'Stell einen Verteidiger in seine Spalte – dann fängt er ihn ab.' },
  zange:      { name: 'Zange', roles: ['meuchler', 'meuchler'], cols: [0, 4],
    text: 'Zwei Meuchler springen von beiden Seiten in deine hintere Reihe und bleiben danach kurz im Schatten.',
    tip: 'Ein Verteidiger fängt nur ab, wer in seine Spalte springt. Folge den Pfeilen – sie ändern sich, während du ziehst.' },
  kriegsbanner: { name: 'Kriegsbanner', roles: ['banner', 'rammbock'], cols: [null, [1, 2, 3]],
    text: 'Ein Bannerträger feuert seine Nachbarn an (+50 % Schaden), ein Rammbock eröffnet den Kampf.',
    tip: 'Schalte den Bannerträger zuerst aus und halte die Spalte des Rammbocks frei.' },
  hinterhalt: { name: 'Hinterhalt', roles: ['meuchler', 'rammbock', 'fallensteller'], traps: 2, cols: [[0, 4], [1, 2, 3]],
    text: 'Meuchler, Rammbock und Fallen zugleich: Vorne, hinten und dazwischen wird es eng.',
    tip: 'Es gibt keinen Platz, der überall sicher ist. Entscheide, was dein Verteidiger aufhält.' },
  beschuss:   { name: 'Beschuss', roles: ['belagerer', 'rammbock'], cols: [null, [1, 2, 3]],
    text: 'Ein Belagerer nimmt die Reihe mit den meisten Helden unter Feuer, ein Rammbock eröffnet den Kampf.',
    tip: 'Verteil deine Helden auf mehrere Reihen – aber nicht hintereinander in die Spalte des Rammbocks.' },
  kristallwall: { name: 'Kristallwall', roles: ['schild', 'belagerer'],
    text: 'Ein Belagerer nimmt die Reihe mit den meisten Helden unter Feuer. Vor ihm steht ein Schildträger und deckt ihn gegen Angriffe aus der Ferne.',
    tip: 'Brich den Schildträger zuerst oder schick jemanden an ihm vorbei. Und verteil deine Helden auf mehrere Reihen.' }
};
/* Eichung (AG.Expedition.calibrate): Jeder Kampf mit Kampfplan oder Großangriff wird einmal an forms sinnvollen Aufstellungen der
   Mustergruppe seiner Stufe geeicht (AG.MUSTER) – so stark, dass davon nur der Anteil share gewinnt (normaler Kampf die Hälfte bis ein
   Drittel je nach Abschnitt, Elite ein Viertel bis ein Sechstel, der Wächter der harten Stelle ein Sechstel, der Boss ein Achtel).
   In beide Richtungen, höchstens um cal. Das Ergebnis hängt nur am Kampf, nicht am Spieler: Die Gegner sind für alle gleich stark. slope: wie steil die Siegchance mit der Gegnerstärke kippt
   (Annahme des Messverfahrens). tune: So viel stärker als die Mustergruppe sind die Gegner einer Stufe – im Auftaktkampf
   (vor ihm konnte man noch nichts aufbauen), im ersten, zweiten und dritten Abschnitt und zum Schluss (letzter Kampf vor dem Ende und das
   Ende selbst). An ganzen Expeditionen auf echten Karten gemessen, mit Rast, Segen, Training, Begegnungen und eins von drei nach jedem
   Sieg, und zwar an Spielern, die pro Stufe etwa drei Anläufe brauchen und dadurch stärker sind als die Mustergruppe. Das Spiel soll schwer
   sein (CLAUDE.md): Wer gut packt, schafft ab Stufe 5 höchstens etwa jede dritte Expedition, einen Gebiets-Boss höchstens jede vierte, ohne
   Plan höchstens halb so oft. Zum Schluss hin wird es viel schwerer, weil Funde, Segen und Begegnungen den eigenen Trupp der Mustergruppe
   davonwachsen lassen. Keine Stufe liegt unter der Tabelle der 0.9.118.
   tough: Mit den Funden wächst der Schaden der Helden viel stärker als ihr Leben. Damit Kämpfe gegen starke Gegner nicht in Sekunden
   entschieden sind, halten sie mehr aus und schlagen sanfter zu: Leben × z, Angriff ÷ z, z = tune hoch tough (Wald, Grotte; AG.Battle.foeMul). */
AG.PLAN_K = { role: { hp: 1.6, atk: 1.35 }, rest: { hp: 0.85, atk: 0.85 }, total: 1.12, bossTotal: 0.8,
  forms: 64, slope: 0.08, share: { fight: [0.5, 0.4, 0.333], elite: [0.25, 0.2, 0.167], guard: 0.167, boss: 0.125 }, cal: [0.5, 15], tough: [0.5, 0.2],
  // Zuschlag bis 0.9.117: gilt weiter für Karten, die damals begonnen wurden (ohne Figuren, mit den alten Segen)
  before: {
    5: [0.99, 1.03, 1.23, 1.25, 1.27], 6: [0.94, 0.93, 1.1, 1.13, 1.16], 7: [0.94, 0.98, 1.08, 1.1, 1.14], 8: [0.99, 1.02, 1.15, 1.18, 1.21],
    9: [1.02, 1.09, 1.28, 1.29, 1.35], 10: [1.09, 1.16, 1.31, 1.35, 1.39],
    11: [0.97, 1.08, 1.26, 1.32, 1.41], 12: [1.03, 1.1, 1.29, 1.31, 1.41], 13: [1.02, 1.12, 1.3, 1.32, 1.43], 14: [1, 1.1, 1.24, 1.25, 1.42], 15: [1.01, 1.13, 1.16, 1.2, 1.32],
    16: [0.97, 1.1, 1.19, 1.21, 1.35], 17: [0.92, 1.06, 1.16, 1.25, 1.32], 18: [0.91, 1.05, 1.25, 1.45, 1.55], 19: [0.95, 1.09, 1.32, 1.34, 1.34], 20: [0.92, 1.08, 1.34, 1.36, 1.36] },
  // Zuschlag der 0.9.118: gilt weiter für Karten, die damals begonnen wurden (noch ohne eins von drei nach jedem Sieg)
  tune118: {
    5: [1.02, 1.14, 1.56, 1.74, 1.85], 6: [0.97, 1.03, 1.42, 1.62, 1.74], 7: [0.98, 1.12, 1.49, 1.73, 1.9], 8: [1.02, 1.14, 1.49, 1.71, 1.83],
    9: [1.07, 1.26, 1.82, 2.13, 2.38], 10: [1.14, 1.36, 1.93, 2.34, 2.58],
    11: [1.02, 1.29, 1.93, 2.41, 2.77], 12: [1.08, 1.31, 1.97, 2.39, 2.77], 13: [1.08, 1.35, 2.04, 2.5, 2.93], 14: [1.05, 1.33, 1.96, 2.38, 2.93],
    15: [1.06, 1.34, 1.77, 2.17, 2.57], 16: [1.02, 1.32, 1.85, 2.26, 2.72], 17: [0.97, 1.27, 1.8, 2.33, 2.66],
    18: [0.98, 1.34, 2.27, 3.36, 3.98], 19: [1.02, 1.38, 2.33, 2.99, 3.3], 20: [0.98, 1.34, 2.27, 2.86, 3.14] },
  tune: {
    3: [1.05, 1.29, 1.91, 2.44, 2.86], 4: [1.06, 1.35, 2.28, 3.49, 4.59], 5: [1.04, 1.37, 2.48, 3.93, 4.68], 6: [0.98, 1.17, 2.02, 3.02, 3.96], 7: [1, 1.3, 2.42, 3.66, 5.3],
    8: [1.05, 1.48, 2.58, 3.4, 4.47], 9: [1.09, 1.51, 2.82, 3.78, 4.57], 10: [1.18, 1.69, 3.27, 5.01, 5.91],
    11: [1.03, 1.46, 2.67, 3.43, 4.09], 12: [1.1, 1.47, 2.53, 3.48, 3.98], 13: [1.11, 1.44, 2.51, 3.29, 3.9], 14: [1.06, 1.5, 2.65, 3.49, 4.65], 15: [1.09, 1.51, 2.4, 3.13, 3.99],
    16: [1.04, 1.48, 2.42, 3.16, 3.88], 17: [1, 1.46, 2.64, 3.49, 4.26], 18: [0.98, 1.37, 2.41, 3.7, 4.48], 19: [1.03, 1.48, 2.71, 3.73, 4.55], 20: [0.99, 1.5, 3.07, 3.78, 4.41] } };
/* der Wert daraus für den i-ten Kampf (0 bis 8, E.packIndex) im Abschnitt sec */
AG.planTune = (stage, sec, i, tab = 'tune') => { const t = AG.PLAN_K[tab][stage]; return t ? t[!i ? 0 : i > 7 ? 4 : sec + 1] : 1; };
/* Mustergruppe: ein typischer Spieler beim ersten Durchspielen, durchgerechnet mit allem, was dazugehört – Kämpfe, Niederlagen und
   neue Anläufe, Beute, Verkauf, Training, Gebäude, Tagesaufgaben, Dorfkasse (KONZEPT.md, „Mustergruppe mit echter Beute“).
   An ihr werden die Kämpfe im Flüsterwald und in der Kristallgrotte geeicht (bis Stufe LAST), und an ihr misst sich die Einschätzung auf der Karte: Wer
   stärker ist oder besser packt, hat es leichter, wer schwächer ist, schwerer. Auch der Probe-Spielstand (AG.Save.probe) ist sie.
   AT: Stufe → [Heldenstufen in der Reihenfolge von ids, Gildenhalle, Schmiede, Alchemiehütte, Sattlerei, Ränge (fehlt: alle I)].
   GEAR: Stufe → was sie trägt (Held.Stück+Schmiedestufe; g_… ist die graue Grundausrüstung), geordnet danach, was im Rucksack je Feld am meisten
   bringt. Auf Stufe 13 und 14 (die Werkstatt ist neu) höchstens +1 und +2, so weit ist der Durchschnitt dort.
   FREE: was unbenutzt im Beutel liegt (nur für den Probe-Spielstand).
   fifth: Die Sternfunken vom Start reichen üblicherweise für vier Helden – der fünfte steht erst ab dem Kampf mit dieser Nummer
   (ab 0) auf dem Feld (gemessen: im Mittel 4,0 / 4,3 / 4,7 Helden vor den ersten drei Kämpfen).
   Je Abschnitt ist ein Held mehr ★★ (in der Reihenfolge von ids).
   finds / cave: Fundstück und wessen Stücke es berührt. Gepackt wird in AG.Expedition.musterTeam.
   findN: So viele Fundstücke trägt die Mustergruppe höchstens. Sie fangen sanft an: in Stufe 5, wo man sie kennenlernt, noch
   keins (jedes eigene ist dort ein Vorsprung), dann je Stufe eins mehr, ab Stufe 8 drei. */
AG.MUSTER = {
  ids: ['bram', 'kael', 'lyra', 'pippa', 'elowen'], LAST: 20,
  AT: { 1: [[2, 2, 2, 2], 1, 1, 1, 0], 2: [[3, 3, 3, 2], 2, 1, 1, 0], 3: [[3, 3, 3, 2, 2], 3, 3, 1, 0], 4: [[3, 3, 3, 3, 3], 3, 4, 1, 1], 5: [[4, 4, 3, 3, 3], 3, 4, 1, 1],
    6: [[4, 4, 4, 3, 3], 3, 4, 3, 1], 7: [[4, 4, 4, 3, 3], 3, 4, 3, 1], 8: [[4, 4, 4, 3, 3], 3, 4, 3, 2], 9: [[4, 5, 4, 4, 4], 3, 5, 4, 2], 10: [[5, 5, 4, 4, 4], 3, 5, 4, 2],
    11: [[6, 6, 5, 4, 5], 3, 5, 5, 2, [1, 2, 1, 1, 1]], 12: [[6, 6, 5, 4, 5], 3, 5, 5, 3, [1, 2, 1, 1, 1]], 13: [[6, 6, 5, 4, 5], 3, 5, 5, 3, [1, 2, 1, 1, 1]], 14: [[6, 6, 5, 4, 5], 3, 5, 5, 3, [1, 2, 1, 1, 1]], 15: [[6, 6, 5, 5, 5], 3, 5, 5, 3, [1, 2, 1, 1, 1]],
    16: [[7, 7, 5, 5, 5], 3, 5, 5, 3, [1, 2, 1, 1, 1]], 17: [[7, 7, 5, 5, 6], 3, 5, 5, 3, [1, 2, 1, 1, 1]], 18: [[7, 7, 6, 5, 6], 3, 5, 5, 4, [1, 2, 1, 1, 1]], 19: [[7, 7, 6, 5, 6], 3, 5, 5, 4, [1, 2, 1, 1, 1]], 20: [[7, 8, 6, 6, 6], 3, 5, 5, 4, [2, 2, 1, 1, 1]] },
  GEAR: {
    1: 'kael.runenring kael.eichenklinge bram.rindenschild pippa.g_rezeptheft kael.g_wurfdolch lyra.g_lehrstab',
    2: 'kael.windlaeufer kael.blutstein lyra.runenring bram.lederkappe kael.eichenklinge lyra.laterne pippa.lederkappe bram.rindenschild pippa.g_rezeptheft kael.g_wurfdolch lyra.g_lehrstab',
    3: 'kael.windlaeufer kael.blutstein bram.klanhelm kael.rostzahn pippa.kraeuterfibel lyra.runenring kael.eichenklinge elowen.eschenbogen lyra.laterne pippa.lederkappe kael.lederkappe bram.kriegshammer pippa.leinenrobe lyra.g_lehrstab',
    4: 'kael.windlaeufer lyra.eulenmaske kael.blutstein bram.windlaeufer bram.klanhelm kael.mondsichel kael.rostzahn lyra.pilzstab lyra.runenring elowen.eschenbogen pippa.birkenstab pippa.laterne pippa.lederkappe kael.lederkappe bram.kriegshammer lyra.sternenrobe elowen.gluecksmuenze pippa.leinenrobe',
    5: 'kael.windlaeufer lyra.eulenmaske kael.blutstein bram.windlaeufer bram.klanhelm pippa.mondtropfen lyra.sternenstab kael.mondsichel kael.rostzahn lyra.runenring lyra.reisestiefel elowen.eschenbogen pippa.birkenstab pippa.laterne pippa.lederkappe kael.lederkappe bram.kriegshammer lyra.sternenrobe elowen.gluecksmuenze pippa.leinenrobe kael.wildlederjacke bram.gluecksmuenze',
    6: 'bram.dornenkranz kael.windlaeufer lyra.eulenmaske bram.windlaeufer kael.blutstein bram.klanhelm pippa.mondtropfen lyra.sternenstab pippa.silberreif kael.mondsichel kael.mondsichel lyra.runenring lyra.reisestiefel elowen.schattensohlen elowen.eschenbogen pippa.laterne pippa.birkenstab kael.lederkappe elowen.lederkappe bram.kriegshammer bram.waldlaeufer lyra.sternenrobe elowen.gluecksmuenze pippa.leinenrobe kael.wildlederjacke',
    7: 'bram.dornenkranz kael.schattenbiss kael.windlaeufer lyra.eulenmaske bram.windlaeufer kael.blutstein bram.klanhelm pippa.mondtropfen lyra.sternenstab pippa.silberreif kael.mondsichel lyra.runenring lyra.reisestiefel elowen.schattensohlen elowen.eschenbogen pippa.laterne pippa.birkenstab kael.lederkappe elowen.lederkappe bram.kriegshammer bram.waldlaeufer lyra.sternenrobe elowen.waldlaeufer elowen.gluecksmuenze pippa.leinenrobe kael.wildlederjacke',
    8: 'bram.dornenkranz kael.schattenbiss bram.hornhelm kael.windlaeufer lyra.eulenmaske bram.windlaeufer kael.blutstein pippa.mondtropfen lyra.sternenstab pippa.silberreif kael.mondsichel lyra.runenring lyra.reisestiefel elowen.schattensohlen elowen.eschenbogen pippa.laterne pippa.birkenstab kael.lederkappe elowen.lederkappe bram.kriegshammer bram.waldlaeufer lyra.sternenrobe elowen.waldlaeufer elowen.gluecksmuenze pippa.leinenrobe kael.wildlederjacke',
    9: 'bram.dornenkranz kael.schattenbiss kael.windlaeufer bram.hornhelm bram.windlaeufer kael.blutstein lyra.eulenmaske pippa.mondtropfen lyra.sternenstab pippa.windlaeufer pippa.sternenstab pippa.silberreif kael.mondsichel elowen.sturmbogen lyra.runenring lyra.reisestiefel elowen.schattensohlen kael.federhut elowen.lederkappe bram.kriegshammer bram.waldlaeufer pippa.sternenrobe elowen.waldlaeufer lyra.sternenrobe elowen.gluecksmuenze kael.wildlederjacke',
    10: 'bram.dornenkranz kael.schattenbiss kael.windlaeufer bram.hornhelm bram.windlaeufer kael.blutstein lyra.eulenmaske pippa.mondtropfen lyra.sternenstab pippa.windlaeufer pippa.sternenstab elowen.mooskapuze pippa.silberreif kael.mondsichel elowen.sturmbogen lyra.runenring lyra.reisestiefel elowen.schattensohlen kael.federhut elowen.kraeuterbeutel bram.kriegshammer bram.waldlaeufer pippa.sternenrobe elowen.waldlaeufer lyra.sternenrobe kael.wildlederjacke',
    11: 'lyra.foliant bram.mooskapuze kael.glutklinge kael.schattenbiss kael.blutstein kael.wolfskopf lyra.eulenmaske bram.kraeuterbeutel pippa.eulenmaske lyra.mondtropfen pippa.mondtropfen elowen.wolfskopf bram.turmschild pippa.sternenstab kael.schattensohlen bram.eisenstiefel elowen.sturmbogen lyra.gluehstab pippa.eisenstiefel elowen.runenring elowen.eisenstiefel bram.klanhammer lyra.wanderschuhe pippa.sternenrobe lyra.sternenrobe kael.wildlederjacke elowen.wildlederjacke bram.lederwams',
    12: 'lyra.foliant bram.mooskapuze kael.glutklinge kael.schattenbiss kael.blutstein kael.wolfskopf lyra.eulenmaske bram.kraeuterbeutel pippa.eulenmaske lyra.mondtropfen pippa.mondtropfen elowen.wolfskopf bram.turmschild pippa.sternenstab kael.schattensohlen bram.eisenstiefel elowen.sturmbogen lyra.gluehstab pippa.eisenstiefel elowen.runenring elowen.eisenstiefel bram.klanhammer lyra.wanderschuhe pippa.sternenrobe lyra.sternenrobe kael.wildlederjacke elowen.wildlederjacke bram.lederwams',
    13: 'bram.mooskapuze+1 lyra.foliant+1 kael.glutklinge+1 kael.schattenbiss+1 kael.blutstein+1 kael.wolfskopf+1 lyra.eulenmaske+1 bram.kraeuterbeutel+1 pippa.eulenmaske+1 lyra.mondtropfen+1 pippa.mondtropfen+1 elowen.wolfskopf+1 bram.turmschild+1 kael.schattensohlen+1 pippa.sternenstab+1 bram.eisenstiefel+1 elowen.sturmbogen+1 lyra.gluehstab+1 pippa.eisenstiefel+1 elowen.runenring+1 elowen.eisenstiefel+1 bram.klanhammer+1 lyra.eisenstiefel+1 pippa.sternenrobe+1 lyra.sternenrobe+1 kael.wildlederjacke+1 elowen.wildlederjacke+1 bram.lederwams+1',
    14: 'bram.mooskapuze+2 kael.schattenbiss+2 kael.glutklinge+2 lyra.foliant+1 kael.blutstein+2 kael.wolfskopf+2 lyra.eulenmaske+1 bram.kraeuterbeutel+2 pippa.eulenmaske+1 lyra.mondtropfen+1 pippa.mondtropfen+1 elowen.wolfskopf+1 kael.schattensohlen+2 pippa.sternenstab+2 bram.turmschild+2 elowen.sturmbogen+2 bram.eisenstiefel+1 lyra.gluehstab+2 pippa.eisenstiefel+1 elowen.runenring+1 elowen.eisenstiefel+1 bram.klanhammer+1 lyra.eisenstiefel+1 pippa.sternenrobe+1 lyra.sternenrobe+1 kael.wildlederjacke+2 elowen.wildlederjacke+1 bram.lederwams+1',
    15: 'bram.mooskapuze+3 kael.schattenbiss+3 kael.glutklinge+3 lyra.foliant+1 kael.blutstein+3 kael.wolfskopf+2 lyra.eulenmaske+1 bram.kraeuterbeutel+2 pippa.eulenmaske+1 kael.schattensohlen+3 pippa.mondtropfen+1 lyra.mondtropfen+1 elowen.wolfskopf+1 pippa.sternenstab+2 bram.turmschild+2 elowen.sturmbogen+2 bram.eisenstiefel+1 lyra.gluehstab+2 pippa.eisenstiefel+1 elowen.runenring+1 elowen.eisenstiefel+1 bram.klanhammer+1 lyra.eisenstiefel+1 pippa.sternenrobe+1 lyra.sternenrobe+1 kael.wildlederjacke+2 elowen.wildlederjacke+1 bram.lederwams+1',
    16: 'bram.mooskapuze+3 kael.schattenbiss+3 kael.glutklinge+3 lyra.foliant+2 kael.blutstein+3 kael.wolfskopf+2 bram.kraeuterbeutel+3 lyra.eulenmaske+1 elowen.windlaeufer+1 pippa.eulenmaske+1 kael.schattensohlen+3 bram.wurzelpanzer+2 pippa.mondtropfen+1 lyra.mondtropfen+1 elowen.wolfskopf+1 bram.turmschild+2 pippa.sternenstab+2 elowen.sturmbogen+3 lyra.gluehstab+2 bram.eisenstiefel+1 pippa.eisenstiefel+1 elowen.runenring+1 lyra.eisenstiefel+1 bram.klanhammer+1 pippa.sternenrobe+1 lyra.sternenrobe+1 kael.wildlederjacke+2 elowen.wildlederjacke+1',
    17: 'bram.mooskapuze+3 kael.schattenbiss+3 kael.glutklinge+3 lyra.foliant+2 kael.blutstein+3 kael.wolfskopf+2 elowen.windlaeufer+2 bram.kraeuterbeutel+3 lyra.eulenmaske+1 pippa.eulenmaske+1 kael.schattensohlen+3 elowen.blutstein+2 bram.wurzelpanzer+2 pippa.mondtropfen+1 lyra.mondtropfen+1 elowen.wolfskopf+1 bram.turmschild+2 pippa.sternenstab+2 elowen.sturmbogen+3 lyra.gluehstab+2 bram.eisenstiefel+1 pippa.eisenstiefel+1 lyra.eisenstiefel+1 bram.klanhammer+1 pippa.sternenrobe+1 lyra.sternenrobe+1 kael.wildlederjacke+2 elowen.wildlederjacke+1',
    18: 'bram.mooskapuze+3 kael.schattenbiss+3 kael.glutklinge+3 lyra.foliant+2 kael.blutstein+3 kael.wolfskopf+3 elowen.windlaeufer+2 bram.kraeuterbeutel+3 lyra.eulenmaske+1 pippa.eulenmaske+1 elowen.wolfskopf+2 kael.schattensohlen+3 elowen.blutstein+2 bram.wurzelpanzer+2 pippa.mondtropfen+1 lyra.mondtropfen+1 bram.turmschild+2 pippa.sternenstab+2 elowen.sturmbogen+3 lyra.gluehstab+2 bram.eisenstiefel+1 pippa.eisenstiefel+1 bram.klanhammer+1 lyra.eisenstiefel+1 pippa.sternenrobe+1 lyra.sternenrobe+1 kael.wildlederjacke+2 elowen.wildlederjacke+1',
    19: 'bram.mooskapuze+3 kael.schattenbiss+3 kael.glutklinge+3 lyra.foliant+2 kael.blutstein+3 kael.wolfskopf+3 elowen.windlaeufer+2 bram.kraeuterbeutel+3 lyra.eulenmaske+1 pippa.eulenmaske+1 pippa.mondtropfen+2 lyra.mondtropfen+2 elowen.wolfskopf+2 kael.schattensohlen+3 elowen.blutstein+2 bram.wurzelpanzer+2 bram.turmschild+2 pippa.sternenstab+2 elowen.sturmbogen+3 bram.eisenstiefel+2 lyra.gluehstab+2 pippa.eisenstiefel+1 bram.klanhammer+1 lyra.eisenstiefel+1 pippa.sternenrobe+1 lyra.sternenrobe+1 kael.wildlederjacke+2 elowen.wildlederjacke+1',
    20: 'bram.mooskapuze+3 kael.schattenbiss+3 kael.glutklinge+3 lyra.foliant+2 kael.blutstein+3 kael.wolfskopf+3 bram.kraeuterbeutel+3 elowen.windlaeufer+2 lyra.eulenmaske+1 kael.schattensohlen+3 elowen.blutstein+3 pippa.eulenmaske+1 pippa.mondtropfen+2 lyra.mondtropfen+2 elowen.wolfskopf+2 bram.wurzelpanzer+2 bram.turmschild+2 pippa.sternenstab+2 elowen.sturmbogen+3 bram.eisenstiefel+2 lyra.gluehstab+2 pippa.eisenstiefel+1 bram.klanhammer+2 lyra.eisenstiefel+1 pippa.sternenrobe+2 lyra.sternenrobe+2 kael.wildlederjacke+2 elowen.wildlederjacke+2' },
  FREE: { 3: 'rindenschild', 4: 'eichenklinge kraeuterfibel rostzahn rostzahn', 5: 'pilzstab', 6: 'gluecksmuenze', 7: 'mondsichel', 8: 'klanhelm', 9: 'lederkappe eschenbogen', 10: 'lederkappe gluecksmuenze',
    11: 'runenring',
    12: 'runenring wolfszahn',
    13: 'runenring wanderschuhe wolfszahn wolfszahn eichenklinge',
    14: 'runenring wanderschuhe wolfszahn wolfszahn eichenklinge lederkappe federhut',
    15: 'runenring wanderschuhe wolfszahn wolfszahn eichenklinge lederkappe federhut lederwams handaxt jagdmesser handaxt',
    16: 'wolfszahn wolfszahn eichenklinge lederkappe federhut lederwams handaxt jagdmesser handaxt handaxt mondtropfen rostzahn lederkappe wanderschuhe mondtropfen eisenstiefel',
    17: 'eichenklinge lederkappe federhut lederwams handaxt jagdmesser handaxt handaxt mondtropfen rostzahn lederkappe wanderschuhe mondtropfen eisenstiefel wolfszahn lederkappe',
    18: 'lederkappe federhut lederwams handaxt jagdmesser handaxt handaxt mondtropfen rostzahn lederkappe wanderschuhe mondtropfen eisenstiefel wolfszahn lederkappe mondtropfen',
    19: 'lederkappe federhut lederwams handaxt jagdmesser handaxt handaxt mondtropfen rostzahn lederkappe wanderschuhe mondtropfen eisenstiefel wolfszahn lederkappe mondtropfen',
    20: 'jagdmesser handaxt handaxt mondtropfen rostzahn lederkappe wanderschuhe mondtropfen eisenstiefel wolfszahn lederkappe mondtropfen eichenklinge mooskapuze eichenklinge sternenrobe' },
  finds: [['f_wetzstein', ['kael', 'bram']], ['f_runenstein', ['bram', 'elowen']], ['f_gluehglas', ['lyra', 'kael', 'elowen']]],
  // in der Kristallgrotte aus deren Schatz: bis Stufe 13 nur Fundstücke, ab dem Aufladen zwei davon Kristalle mit einem goldenen Stern
  cave: { 11: [['f_grubenhacke', ['kael', 'elowen']], ['f_tropfstein', ['bram', 'kael']], ['f_quarzsplitter', ['lyra', 'pippa']]],
    14: [['f_blitzkristall', ['kael', 'lyra']], ['f_bergkristall', ['bram', 'kael']], ['f_quarzsplitter', ['lyra', 'pippa']]] },
  findsAt(stage) { return AG.treasureAt(stage) ? this.cave[stage >= AG.PACK.KRI_AT ? 14 : 11] : this.finds; },
  fifth: 2,
  /* So viele gewertete Expeditionen hat ein typischer Spieler hinter sich, wenn er die Stufe erreicht (für den Probe-Spielstand) */
  EX: { 1: 0, 2: 1, 3: 2, 4: 3, 5: 5, 6: 8, 7: 11 },
  ex(stage) { return this.EX[stage] == null ? 11 + 3 * (stage - 7) : this.EX[stage]; },
  count(stage, i) { const n = this.at(stage)[0].length; return n > 4 && i < this.fifth ? 4 : n; },
  findN: { 5: 0, 6: 1, 7: 2 },
  maxFinds(stage) { const n = this.findN[stage]; return n == null ? this.findsAt(stage).length : n; },
  at(stage) { return this.AT[Math.max(1, Math.min(this.LAST, stage || 1))]; },
  gear(stage) { const n = Math.max(1, Math.min(this.LAST, stage || 1)), G = this._g = this._g || {};
    return G[n] = G[n] || this.GEAR[n].split(' ').map(x => { const [h, id, plus] = x.split(/[.+]/); return { h, id, plus: +plus || 0 }; }); },
  on(stage) { return (stage || 1) <= this.LAST; }
};
/* Wirkung der Rollen in einem Kampfplan (sonst: Meuchler 40 %, Rammbock 45 % + 2,5 s, Falle 12 % + 3 s) */
AG.PLAN_FX = { ambush: 0.65, ambushStun: 1.5, ram: 0.6, ramStun: 3.5, trap: 0.2, trapStun: 4, shade: 2.5 };
/* Ab welcher Stufe eine Rolle zuerst auftaucht: allein oder in einem Kampfplan */
AG.roleFirst = id => {
  let n = AG.FOE_ROLES[id].from;
  AG.pathRegions().forEach((r, i) => [r.plans, r.elitePlans].forEach(m => Object.keys(m || {}).forEach(k => {
    if (AG.PLANS[m[k]].roles.includes(id)) n = Math.min(n, i * AG.PATH_PER + +k);
  })));
  return n;
};

/* Großangriffe: Gegner mit Uhr. Schon beim Aufstellen sieht man, was kommt; Fähigkeiten und Betäubungen werfen die Uhr zurück.
   Feld-Angriffe treffen, wer beim Einschlag auf den markierten Feldern steht (seit 0.9.109, vorher zählte die Aufstellung).
   first/every: Sekunden bis zum ersten Angriff und danach; back: so weit springt die Uhr beim Stören zurück (höchstens einmal je lock Sekunden);
   gap: der zweite Großangriff eines Kampfes kommt um so viel später; pulse: so lange vorher pulsiert die Markierung;
   trace: so deutlich bleiben die Felder eines Feld-Angriffs im Kampf liegen, bis sie aufglühen */
AG.BIG_K = { first: 7, every: 9, back: 2, lock: 1, gap: 3, pulse: 1.5, cast: 0.35, hp: 1.4, trace: 0.34 };
/* Die drei Arten: eigene Farbe und eigenes Zeichen (24er-Raster) */
AG.BIG_KIND = {
  feld: { name: 'Feld-Angriff', color: '#f0762a', rgb: '240,118,42', how: 'Trifft alle, die beim Einschlag auf seinen Feldern stehen.',
    d: 'M12.2 1.4c.5 2.8 4 4.1 4 8a4.2 4.2 0 0 1-8.4 0c0-2 1.2-3.4 2-4.1.1 1.4.6 2.2 1.4 2.3-.3-2.2-.2-4.3 1-6.2zM12 15.2l9.6 3.5-9.6 3.5-9.6-3.5z' },
  ziel: { name: 'Ziel-Angriff', color: '#9a6cf0', rgb: '154,108,240', how: 'Trifft den Helden, auf den seine Regel zeigt.', fill: 'evenodd',
    d: 'M12 4.8C6.4 4.8 2.5 9.1 1.1 12c1.4 2.9 5.3 7.2 10.9 7.2S21.5 14.9 22.9 12C21.5 9.1 17.6 4.8 12 4.8zm0 2.7a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2.4a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2z' },
  ruf:  { name: 'Ruf-Angriff', color: '#e2a51f', rgb: '226,165,31', how: 'Stärkt alle Gegner.',
    d: 'M3 17.2c2.6 3.6 10.2 2.6 13.4-4.4l-4.4-3.6C10.6 13 7.6 16 3 17.2zM12.6 6.6l6 5-1.3 1.6-6-5zM18.4 3.2c2 1.5 3.3 3.7 3.6 6.4l-2 .3c-.2-2.1-1.2-3.8-2.8-5zM16.2 6.1c1.2.9 2 2.2 2.2 3.8l-1.9.3c-.1-1-.7-1.9-1.5-2.5z' },
  panzer: { name: 'Panzer-Angriff', color: '#3f9fe6', rgb: '63,159,230', how: 'Fällt aus, wenn du seinen Panzer rechtzeitig zerbrichst.', fill: 'evenodd',
    d: 'M12 1.6l8.8 3.2v6.6c0 5.3-3.7 9.3-8.8 11-5.1-1.7-8.8-5.7-8.8-11V4.8zM12 5.3L6.7 7.2v4.4c0 3.5 2 6.1 5.3 7.5z' }
};
AG.BIG = {
  funkenregen:    { name: 'Funkenregen', kind: 'feld', by: 'feuerkobold', dmg: 0.35, rain: true,
    text: 'Lässt Funken auf fünf markierte Felder regnen. Wer dann dort steht, verliert 35 % seines Lebens.',
    short: 'Lässt Funken auf fünf markierte Felder regnen. Wer dort steht, verliert 35 % seines Lebens.' },
  aschenmal:      { name: 'Aschenmal', kind: 'ziel', by: 'aschegeist', mark: 4,
    text: 'Zeichnet den hintersten Helden seiner Spalte: 4 Sekunden lang greifen alle Gegner nur ihn an. Steht dort keiner, zählt die nächste Spalte.',
    short: 'Zeichnet den hintersten Helden seiner Spalte. 4 Sekunden lang greifen alle Gegner nur ihn an.',
    tip: 'Die Zielmarke wandert mit, während du ziehst. Stell ihm jemanden gegenüber, der das aushält.' },
  kriegsgeheul:   { name: 'Kriegsgeheul', kind: 'ruf', by: 'funkenkobold', elite: true, hold: true, atk: 0.4, dur: 5,
    text: 'Feuert alle Gegner an: 5 Sekunden lang schlagen sie 40 % härter zu.',
    short: 'Nur in Elitekämpfen. Alle Gegner schlagen 5 Sekunden lang 40 % härter zu.',
    tip: 'Schalte ihn früh aus oder wirf seine Uhr zurück.' },
  bernsteinflut:  { name: 'Bernsteinflut', kind: 'feld', by: 'bernsteinwaechter', boss: true, stun: 2.5, dmg: 0.1, haste: 1.5, rows: true,
    text: 'Versiegelt die markierte Reihe in Bernstein. Wer dann dort steht, verliert 10 % seines Lebens und ist 2,5 Sekunden betäubt. Danach ist die Reihe dran, in der die meisten Helden stehen. Unter halbem Leben läuft seine Uhr schneller.',
    short: 'Nur beim Boss. Wer in der markierten Reihe steht, verliert 10 % Leben und ist 2,5 Sekunden betäubt.' },
  eiszapfen:      { name: 'Eiszapfen', kind: 'feld', by: 'eiskobold', column: true, ice: true, dmg: 0.3, stun: 1.5, word: 'Eingefroren',
    text: 'Lässt Eiszapfen auf die markierte Spalte stürzen. Wer dann dort steht, verliert 30 % seines Lebens und ist 1,5 Sekunden eingefroren.',
    short: 'Lässt Eiszapfen auf eine ganze Spalte stürzen. Wer dort steht, verliert 30 % seines Lebens und ist 1,5 Sekunden eingefroren.' },
  fangnetz:       { name: 'Fangnetz', kind: 'ziel', by: 'kristallspinne', front: true, net: 3, word: 'Gefangen',
    text: 'Wirft ein Netz über den vordersten Helden seiner Spalte: 3 Sekunden lang kann er nichts tun. Steht dort keiner, zählt die nächste Spalte.',
    short: 'Wirft ein Netz über den vordersten Helden seiner Spalte. 3 Sekunden lang kann er nichts tun.',
    tip: 'Die Zielmarke wandert mit, während du ziehst.' },
  /* arm: So viel hält sein Panzer aus (Anteil an seinem Leben). Bricht er, taumelt der Boss daze Sekunden und ruht sich broken Sekunden aus;
     entlädt sich der Sturm, sind es rest Sekunden. Dann wächst ein neuer Panzer, und mit ihm läuft die Uhr wieder. */
  kristallsturm:  { name: 'Kristallsturm', kind: 'panzer', by: 'kristallkoloss', boss: true, arm: 0.12, dmg: 0.35, daze: 1.5, broken: 5, rest: 3,
    text: 'Hüllt sich in einen Kristallpanzer und sammelt Kraft. Zerbricht der Panzer vorher, fällt der Sturm aus und der Koloss taumelt. Sonst verlieren alle Helden 35 % ihres Lebens.',
    short: 'Nur beim Boss. Zerbricht sein Kristallpanzer nicht rechtzeitig, verlieren alle Helden 35 % ihres Lebens.' }
};
// Zahl und Einheit bleiben in einer Zeile
Object.values(AG.BIG).forEach(B => ['text', 'short', 'tip'].forEach(k => { if (B[k]) B[k] = B[k].replace(/(\d) (%|Sekunden)/g, '$1\u00a0$2'); }));
/* Ab welcher Stufe ein Großangriff zuerst auftaucht */
AG.bigFirst = id => {
  let n = 0;
  AG.pathRegions().forEach((r, i) => {
    Object.keys(r.bigs || {}).forEach(k => { if (r.bigs[k] === id && !n) n = i * AG.PATH_PER + +k; });
    if (r.bossBig === id && !n) n = (i + 1) * AG.PATH_PER;
  });
  return n;
};
AG.bigIcon = (id, cls = '') => { const K = AG.BIG_KIND[AG.BIG[id] ? AG.BIG[id].kind : id];
  return `<span class="afx big ${cls}" style="--a:${K.color}" title="${AG.BIG[id] ? AG.BIG[id].name : K.name}"><svg viewBox="0 0 24 24"><path d="${K.d}"${K.fill ? ` fill-rule="${K.fill}"` : ''}/></svg></span>`; };

AG.HERO_ANSWER = {
  tank:     { name: 'Bollwerk',        roles: ['rammbock', 'meuchler', 'fallensteller', 'strudel'], text: 'Hält Rammbock, Meuchler und Strudel stand und tritt Fallen einfach los.' },
  assassin: { name: 'Kopfgeldjagd',    roles: Object.keys(AG.FOE_ROLES), bigs: ['funkenregen', 'aschenmal', 'kriegsgeheul', 'eiszapfen', 'fangnetz'], text: 'Jagt zuerst Gegner mit Rolle oder Großangriff.' },
  ranger:   { name: 'Scharfes Auge',   roles: ['belagerer', 'brandstifter', 'priester', 'frostweber', 'dieb', 'tintenwerfer', 'sturmrufer', 'totenrufer'], bigs: ['funkenregen', 'aschenmal', 'eiszapfen', 'fangnetz'], text: 'Schießt zuerst auf Gegner, die aus der Ferne wirken, und sieht durch Tinte.' },
  mage:     { name: 'Durchschlag',     roles: ['schild', 'priester'], text: 'Durchdringt den Schutz des Schildträgers und unterbricht den Priester.' },
  support:  { name: 'Schützende Hand', roles: ['meuchler', 'rammbock', 'belagerer', 'brandstifter', 'fallensteller', 'sturmrufer', 'sturzflieger', 'seelenbinder'], text: 'Helden direkt daneben erleiden von Rollen-Angriffen nur halben Schaden.' }
};
AG.roleIcon = (id, cls = '') => `<span class="afx ${cls}" style="--a:${AG.FOE_ROLES[id].color}" title="${AG.FOE_ROLES[id].name}"><svg viewBox="0 0 24 24"><path d="${AG.FOE_ROLES[id].d}"${AG.FOE_ROLES[id].fill ? ` fill-rule="${AG.FOE_ROLES[id].fill}"` : ''}/></svg></span>`;
AG.affixIcon = (id, cls = '') => `<span class="afx ${cls}" style="--a:${AG.AFFIX[id].color}" title="${AG.AFFIX[id].name}"><svg viewBox="0 0 24 24"><path d="${AG.AFFIX[id].d}"/></svg></span>`;

/* Schmieden: jedes Ausrüstungsteil bis +5, jede Stufe +12 % auf seine guten Werte (Nachteile bleiben, Kniffe auch) */
AG.SMITH = {
  K: 0.12, MAX: 5,
  cap: l => Math.min(5, Math.ceil(l / 2)),                 // wie weit die Schmiede auf ihrer Stufe kommt
  RK: { common: 1, rare: 1.6, epic: 2.6, legendary: 4 },
  cost(b) { const r = this.RK[AG.ITEMS[b.id].rarity], n = (b.plus || 0) + 1;
    return { gold: Math.round(30 * r * n * n / 5) * 5, amber: n >= 3 ? Math.ceil((n - 2) * r) : 0 }; }
};
/* Alchemiehütte: Tränke für die nächste Expedition. hue färbt das Fläschchen, bis es eigene Bilder gibt */
AG.POTIONS = {
  lebenstrank:    { name: 'Lebenstrank',    text: '+1 Herz',                   lv: 1, min: 15, gold: 80,  color: '#ff6b6b', hue: 225 },
  kraftbruehe:    { name: 'Kraftbrühe',     text: '+15 % Angriff',             lv: 2, min: 20, gold: 120, color: '#ff9a3c', hue: 250 },
  rindensud:      { name: 'Rindensud',      text: '+20 % Leben',               lv: 3, min: 30, gold: 120, color: '#7fd36b', hue: 0 },
  funkenelixier:  { name: 'Funkenelixier',  text: '+5 Sternfunken zum Start',  lv: 4, min: 45, gold: 150, color: '#7aa8ff', hue: 95 },
  glueckstropfen: { name: 'Glückstropfen',  text: '+40 % Gold aus Kämpfen',    lv: 5, min: 60, gold: 100, color: '#c98cff', hue: 150 }
};
/* Schrittweise Freischaltung. Beim ersten Öffnen erscheint eine Karte (js/unlock.js), höchstens eine je Expedition.
   ex: nach so vielen gewerteten Expeditionen (S.ex; gewertet wird jede mit mindestens einem gewonnenen Kampf, auch eine verlorene oder
     abgebrochene, Expedition.end). So kommen die Rucksack-Regeln und Waldfunde: nach jeder Expedition etwas Neues, auch wenn man an einer Stufe hängt.
   at: ab dieser erreichten Stufe auf dem Pfad. So kommen Dorf, Grotte und alles, was zu den Gegnern gehört.
   was: früher schon ab dieser Stufe offen – wer es dort schon kennt (Karte gesehen), behält es.
   shop: Die Karte zeigt nur der Laden, sobald sie dort gebraucht wird. */
AG.UNLOCKS = [
  { id: 'rucksack',   ex: 1,  name: 'Der Rucksack',    kicker: 'Neu auf Expeditionen', pack: 1,
    text: 'Deine Helden haben ihre Ausrüstung dabei. Im Kampf wirkt nur, was du im Laden in den Rucksack packst.' },
  { id: 'fundstuecke', ex: 2, name: 'Fundstücke',      kicker: 'Neu auf Expeditionen', scene: 'find',
    text: 'Nach jedem Sieg wählst du eins von drei Fundstücken. Es\u00a0stärkt die Träger aller Stücke, die es berührt.' },
  { id: 'familien',   ex: 2,  name: 'Familien',        kicker: 'Neu im Rucksack', scene: 'kin', shop: 1,   // sobald zwei Verwandte beisammen sind
    text: 'Fundstücke mit dem gleichen Zeichen sind verwandt. Berühren sie sich, verbindet sie eine goldene Lasche, und jedes wirkt 25\u00a0% stärker.' },
  { id: 'verschmelzen', ex: 3, name: 'Verschmelzen',   kicker: 'Neu im Rucksack', scene: 'merge',
    text: 'Liegen zwei gleiche Fundstücke nebeneinander, zeigt eine goldene Marke: Sie lassen sich zu einem stärkeren verschmelzen.' },
  { id: 'seitentasche', ex: 3, name: 'Die Seitentasche', kicker: 'Neu am Rucksack', scene: 'side', shop: 1,   // beim ersten Blick auf die Tasche
    text: 'Hier hebst du zwei Stücke auf. Gleiche Fundstücke verschmelzen, wenn du eins auf das andere ziehst. Was hier liegt, wirkt nicht im Kampf.' },
  { id: 'bluete',     ex: 4,  name: 'Familie Blüte',   kicker: 'Neue Fundstücke', scene: 'fam:bluete',
    text: 'Blüten heilen, und Heilung kann angreifen. Du findest sie ab jetzt im Laden und nach einem Sieg.' },
  { id: 'rezepte',    ex: 5, was: 14, name: 'Rezepte', kicker: 'Neu im Rucksack', scene: 'mix',
    text: 'Auch verschiedene Fundstücke können verschmelzen: zu\u00a0einem neuen, das beides kann. Welche\u00a0zusammenpassen, findest du selbst heraus.' },
  { id: 'mond',       ex: 6,  name: 'Familie Mond',    kicker: 'Neue Fundstücke', scene: 'fam:mond',
    text: 'Mondfunde machen Fähigkeiten stärker und schneller. Du findest sie ab jetzt im Laden und nach einem Sieg.' },
  { id: 'glanzwahl',  ex: 7, name: 'Glanzstück-Wahl', kicker: 'Neu auf Expeditionen', scene: 'pick',
    text: 'Nach dem ersten gewonnenen Elitekampf einer Expedition wählst du eines von drei Glanzstücken. Es\u00a0gehört dir bis zum Ende.' },
  { id: 'pilz',       ex: 8,  name: 'Familie Pilz',    kicker: 'Neue Fundstücke', scene: 'fam:pilz',
    text: 'Pilze vergiften. Gift wirkt bis zum Ende des Kampfes, und mehrere Vergiftungen zählen zusammen.' },
  { id: 'sternfelder', ex: 9, name: 'Sternfelder',    kicker: 'Neu im Rucksack', scene: 'star',
    text: 'Seltene Stücke tragen jetzt eine Sternmarke. Liegt dort der gesuchte Nachbar, wird sie golden und das Stück bekommt im Kampf eine zweite Wirkung.' },
  { id: 'vereinen',   ex: 10,  name: 'Vereinen',        kicker: 'Neu im Rucksack', scene: 'fuse',
    text: 'Zeigt ein Fundstück eine goldene Marke, tippe sie an: Das Stück daneben wird für diese Expedition besser und behält die Wirkung des Fundstücks.' },
  { id: 'schmiede',   at: 3,  name: 'Schmiede',        kicker: 'Neues Gebäude',  img: 'int_schmiede', go: 'schmiede',
    text: 'Baue die Schmiede aus – jede Stufe gibt allen Helden mehr Angriff.' },
  { id: 'sattlerei',  at: 4,  name: 'Sattlerei',       kicker: 'Neues Gebäude',  img: 'int_sattlerei', go: 'sattlerei',
    text: 'Baue die Sattlerei aus – jede Stufe macht deinen Rucksack größer. So passt auf Expeditionen mehr Ausrüstung hinein.' },
  { id: 'alchemie',   at: 6,  name: 'Alchemiehütte',   kicker: 'Neues Gebäude',  img: 'int_alchemie', go: 'alchemie',
    text: 'Baue die Alchemiehütte aus – jede Stufe gibt allen Helden mehr Leben.' },
  { id: 'kasse',      at: 8,  name: 'Dorfkasse',       kicker: 'Neu in Mooswinkel', img: 'village', go: 'village',
    text: 'Mooswinkel zahlt dir Gold, auch wenn du nicht spielst. Dazu gibt es jeden Tag drei Aufgaben mit Belohnung.' },
  { id: 'sternwarte', at: 11, name: 'Sternwarte',      kicker: 'Neues Gebäude',  img: 'int_sternwarte', go: 'sternwarte',
    text: 'Mit Sternsplittern steigen Helden im Rang auf – für immer. Der Boss hat dir deine ersten geschenkt.' },
  { id: 'werkstatt',  at: 13, was: 11, name: 'Schmiede-Werkstatt', kicker: 'Neu in der Schmiede', img: 'int_schmiede', go: 'schmiede',
    text: 'Verbessere einzelne Ausrüstungsteile. Jede Stufe gibt +12\u00a0% auf ihre Werte.' },
  { id: 'aufladen',   at: 14, name: 'Aufladen',        kicker: 'Neu im Rucksack', scene: 'charge',
    text: 'Kristalle laden sich im Kampf auf und entladen sich für die Träger berührter Stücke. Je\u00a0mehr goldene Sterne sie berühren, desto schneller.' },
  { id: 'pruefung',   at: 17, was: 16, name: 'Tagesprüfung',    kicker: 'Neu auf der Karte', img: 'trial', go: 'pruefung',
    text: 'Jeden Tag zwei Prüfungen mit vorgegebenen Helden. Wer besteht, bekommt Sternsplitter.' },
  { id: 'brauen',     at: 21, name: 'Braukessel',      kicker: 'Neu in der Alchemiehütte', img: 'int_alchemie', go: 'alchemie',
    text: 'Braue Tränke. Beim Aufbruch nimmst du einen mit – er wirkt die ganze Expedition.' },
  { id: 'auftraege',  at: 31, name: 'Gildenaufträge',  kicker: 'Neu in der Gildenhalle', img: 'int_gildenhalle', go: 'gildenhalle',
    text: 'Schick Helden auf Aufträge. Sie bringen Gold, Bernstein oder Ausrüstung.' }
];
/* Darf die nächste Ausbaustufe schon gebaut werden? (Sattlerei: jede Stufe hat eine Mindeststufe auf dem Pfad) */
AG.buildOpen = id => { const S = AG.Save.state, b = AG.BUILDINGS[id]; return !b.minStage || S.path.reached >= b.minStage(S.buildings[id]); };
AG.unlockDef = id => AG.UNLOCKS.find(u => u.id === id);
AG.unl = id => { const S = AG.Save.state, u = AG.unlockDef(id), at = (S && S.path && S.path.reached) || 0; return !u || (u.ex ? ((S && S.ex) || 0) >= u.ex : at >= u.at) || !!(u.was && at >= u.was && S.unl && S.unl[id]); };
/* So viele Expeditionen braucht es, bis alles aus dem Wald offen ist */
AG.EX_ALL = Math.max(...AG.UNLOCKS.map(u => u.ex || 0));

AG.ALCH = {
  shelf: l => l >= 6 ? 5 : 3,
  take: l => l >= 6 ? 2 : 1,
  ms(id, l) { return AG.POTIONS[id].min * 60000 * (1 - Math.max(0, l - 6) * 0.1); },
  open() { return AG.unl('brauen'); },
  /* Zustand holen; ein fertiger Trank wandert von selbst ins Regal (Platz ist beim Ansetzen reserviert) */
  st() {
    const S = AG.Save.state, A = S.alch || (S.alch = { brew: null, shelf: [] });
    if (A.brew && Date.now() >= A.brew.end) { A.shelf.push(A.brew.id); A.brew = null; A.seen = 0; AG.Save.write(); }
    return A;
  },
  left() { const A = this.st(); return A.brew ? Math.max(0, A.brew.end - Date.now()) : 0; },
  room() { const A = this.st(); return this.shelf(AG.Save.state.buildings.alchemie) - A.shelf.length - (A.brew ? 1 : 0); },
  /* warum gerade nicht gebraut werden kann (oder '' wenn es geht) */
  why(id) {
    const l = AG.Save.state.buildings.alchemie, P = AG.POTIONS[id], A = this.st();
    if (l < P.lv) return `Ab Stufe ${P.lv}`;
    if (A.brew) return 'Kessel belegt';
    if (this.room() <= 0) return 'Regal voll';
    if (!AG.UI.canPay({ gold: P.gold })) return 'Zu wenig Gold';
    return '';
  },
  brew(id) {
    if (this.why(id)) return false;
    const S = AG.Save.state, P = AG.POTIONS[id];
    AG.UI.pay({ gold: P.gold }); this.st().brew = { id, end: Date.now() + this.ms(id, S.buildings.alchemie) };
    AG.Save.write(); AG.UI.refreshTop(); return true;
  },
  /* fertig, aber noch nicht gesehen -> Hinweis-Punkt im Dorf */
  ready() { return this.open() && this.st().shelf.length > 0 && !AG.Save.state.alch.seen; }
};
/* Gildenhalle: tägliche Aufträge für Helden, die gerade im Dorf sind */
AG.GUILD = {
  T: [
    ['Wolfsspuren am Moorrand', 'Etwas schleicht nachts um die Weiden der Bauern.'],
    ['Der verlorene Wagen', 'Ein Händler vermisst seinen Wagen samt Ladung.'],
    ['Pilzernte im Nebel', 'Seltene Leuchtpilze – bevor die Kobolde sie finden.'],
    ['Wache an der alten Brücke', 'Die Brücke braucht ein paar wachsame Augen.'],
    ['Eilige Botschaft', 'Ein Brief muss vor Morgengrauen ins Nachbardorf.'],
    ['Spuk im Kornspeicher', 'Nachts klappert es dort. Vermutlich nur Mäuse …'],
    ['Die Bernsteinader', 'Ein Bergmann hat Bernstein im Hang entdeckt.', 'amber'],
    ['Geleit für die Kräuterfrau', 'Sie will tief in den Wald und fürchtet sich.'],
    ['Fallen im Dickicht', 'Jemand hat Fallen gelegt. Wer – und wofür?'],
    ['Turnier im Nachbardorf', 'Zeigt, was die Helden von Mooswinkel können!'],
    ['Die vergessene Gruft', 'Unter der Kapelle soll ein alter Schatz liegen.', 'item'],
    ['Kobold-Zoll', 'Kobolde verlangen Wegzoll von den Reisenden.']
  ],
  H: [1, 2, 4, 8],
  count: l => l >= 6 ? 4 : 3,
  mult: l => 1 + (l - 1) * 0.08,
  open() { return AG.unl('auftraege'); },
  day() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; },
  /* fester Zufall pro Tag, damit ein Neuladen nichts neu würfelt */
  rng(seed) { let x = 0; for (const c of seed) x = (x * 31 + c.charCodeAt(0)) >>> 0; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); },
  make(r) {
    const t = Math.floor(r() * this.T.length), T = this.T[t], hi = Math.floor(r() * 4), h = this.H[hi];
    const n = h === 1 ? 1 : h === 8 ? 2 + Math.floor(r() * 2) : 1 + Math.floor(r() * 2);
    const roles = Object.keys(AG.ROLES), traits = Object.keys(AG.TRAITS);
    const wish = r() < 0.55 ? { k: 'role', v: roles[Math.floor(r() * roles.length)] } : { k: 'trait', v: traits[Math.floor(r() * traits.length)] };
    const q = r(), rw = T[2] || (q < 0.5 ? 'gold' : q < 0.75 ? 'amber' : 'item');
    return { t, h, n, wish, rw, heroes: [], end: 0 };
  },
  st() {
    const S = AG.Save.state, G = S.guild || (S.guild = { day: '', list: [] }), d = this.day();
    if (G.day !== d) {
      // Laufende und noch nicht abgeholte Aufträge bleiben, der Rest wird neu ausgewürfelt
      const keep = G.list.filter(m => m.heroes.length && !m.got), r = this.rng(d), used = new Set(keep.map(m => m.t));
      G.list = keep;
      for (let i = 0; G.list.length < this.count(S.buildings.gildenhalle) && i < 50; i++) { const m = this.make(r); if (!used.has(m.t)) { used.add(m.t); G.list.push(m); } }
      G.day = d; AG.Save.write();
    }
    // nach dem Ausbau auf Stufe 6 gleich einen Auftrag mehr
    if (G.list.length < this.count(S.buildings.gildenhalle)) { const r = this.rng(d + G.list.length), used = new Set(G.list.map(m => m.t));
      for (let i = 0; G.list.length < this.count(S.buildings.gildenhalle) && i < 50; i++) { const m = this.make(r); if (!used.has(m.t)) { used.add(m.t); G.list.push(m); } } AG.Save.write(); }
    return G;
  },
  away() { return [].concat(...this.st().list.filter(m => m.heroes.length && !m.got).map(m => m.heroes)); },
  busy(id) { return this.away().includes(id); },
  done(m) { return m.heroes.length && Date.now() >= m.end; },
  match(m, id) { const H = AG.HEROES[id]; return m.wish.k === 'role' ? H.role === m.wish.v : H.traits.includes(m.wish.v); },
  wishName(m) { return m.wish.k === 'role' ? AG.ROLES[m.wish.v] : AG.TRAITS[m.wish.v].name; },
  /* Belohnung; mit erfülltem Wunsch +50 % (bei Gegenständen +1 Bernstein dazu) */
  reward(m, bonus) {
    const k = this.mult(AG.Save.state.buildings.gildenhalle) * (bonus ? 1.5 : 1);
    if (m.rw === 'gold') return { gold: Math.round(45 * m.h * (0.6 + 0.4 * m.n) * k / 5) * 5 };
    if (m.rw === 'amber') return { amber: Math.max(1, Math.round(m.h * m.n / 5 * k)) };
    return { item: m.h >= 8 ? 'epic' : m.h >= 4 ? 'rare' : 'common', amber: bonus ? 1 : 0 };
  },
  /* Helden, die losziehen können: freigeschaltet, nicht unterwegs, nicht auf einer laufenden Expedition */
  free() {
    const S = AG.Save.state, run = S.run && S.run.trupp || [], away = this.away();
    return AG.Expedition.collection().filter(k => !away.includes(k) && !run.includes(k));
  },
  send(i, ids) {
    const S = AG.Save.state, m = this.st().list[i], E = AG.Expedition;
    if (!m || m.heroes.length || ids.length !== m.n) return false;
    if (E.home().filter(k => !ids.includes(k)).length < 3) return false;
    m.heroes = ids.slice(); m.bonus = ids.some(id => this.match(m, id)); m.end = Date.now() + m.h * 3600000;
    if (S.trupp) S.trupp = S.trupp.filter(k => !ids.includes(k));
    AG.Save.write(); return true;
  },
  claim(i) {
    const S = AG.Save.state, m = this.st().list[i];
    if (!m || !this.done(m) || m.got) return null;
    const w = this.reward(m, m.bonus), out = { gold: w.gold || 0, amber: w.amber || 0, item: null };
    S.gold += out.gold; S.amber += out.amber;
    if (w.item) { const ids = AG.lootPool(w.item, true); out.item = ids[Math.floor(Math.random() * ids.length)]; AG.addItem(out.item); }
    m.got = 1; const back = m.heroes;
    back.forEach(id => AG.Expedition.addToTrupp(id));   // wer zurück ist, darf wieder mit
    AG.Save.write(); return out;
  },
  ready() { return this.open() && this.st().list.some(m => this.done(m) && !m.got); }
};
AG.fmtTime = ms => { const s = Math.ceil(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60);
  return h ? `${h} h ${String(m % 60).padStart(2, '0')} min` : m ? `${m}:${String(s % 60).padStart(2, '0')} min` : `${s} s`; };
AG.potionIcon = (id, cls = '') => { const P = AG.POTIONS[id];
  return `<span class="pot ${cls}" style="--h:${P.hue}deg;--pc:${P.color}"><img src="assets/items/tr_${id}.webp" alt="" onerror="this.onerror=null;this.src='assets/ui/it_potion.webp';this.parentNode.classList.add('tint')"></span>`; };
AG.itemStats = b => { const I = AG.ITEMS[b.id], m = 1 + (b.plus || 0) * AG.SMITH.K, o = {};
  for (const k in I.stats) o[k] = I.stats[k] > 0 ? I.stats[k] * m : I.stats[k];
  return o; };
AG.itemName = b => AG.ITEMS[b.id].name + (b.plus ? ` +${b.plus}` : '');
AG.plusTag = b => b && b.plus ? `<span class="mx-plus">+${b.plus}</span>` : '';

AG.RARITY = {
  base:      { name: 'Grundausrüstung', color: '#a9aba8' },
  common:    { name: 'Gewöhnlich', color: '#b9b2a4' },
  rare:      { name: 'Selten',     color: '#5fb6ff' },
  epic:      { name: 'Episch',     color: '#b07bff' },
  legendary: { name: 'Legendär',   color: '#ffb340' }
};

AG.ITEM_TYPES = { weapon: 'Waffe', offhand: 'Nebenhand', helm: 'Helm', armor: 'Rüstung', boots: 'Schuhe', trinket: 'Talisman', material: 'Material' };
/* Ausrüstungsplätze eines Helden (Reihenfolge = Anzeige) */
AG.GEAR_SLOTS = ['weapon', 'offhand', 'helm', 'armor', 'boots', 'trinket'];

/* Waffenarten (h: 1 = Einhand, 2 = Zweihand, 0 = Nebenhand) und Rüstungsarten */
AG.KINDS = {
  schwert: { name: 'Schwert', h: 1 }, dolch: { name: 'Dolch', h: 1 }, axt: { name: 'Axt', h: 1 }, hammer: { name: 'Hammer', h: 1 },
  zauberstab: { name: 'Zauberstab', h: 1 },
  bogen: { name: 'Bogen', h: 2 }, schleuder: { name: 'Schleuder', h: 2 }, stab: { name: 'Kampfstab', h: 2 },
  zweihammer: { name: 'Kriegshammer', h: 2 }, zweiaxt: { name: 'Streitaxt', h: 2 },
  schild: { name: 'Schild', h: 0 }, buch: { name: 'Foliant', h: 0 }, leuchte: { name: 'Leuchte', h: 0 },
  stoff: { name: 'Stoff' }, leder: { name: 'Leder' }, platte: { name: 'Platte' }
};
/* Was jede Klasse tragen kann: Haupthand, Nebenhand (auch Einhandwaffen = zwei Waffen), Rüstungsarten für Helm und Brust.
   Schuhe und Talismane passen allen. */
AG.CLASS = {
  tank:     { main: ['schwert', 'axt', 'hammer', 'zweihammer', 'zweiaxt'], off: ['schild'], mat: ['platte', 'leder'] },
  assassin: { main: ['dolch', 'schwert', 'axt'], off: ['dolch', 'schwert', 'axt'], mat: ['leder'] },
  ranger:   { main: ['bogen', 'schleuder'], off: [], mat: ['leder'] },
  mage:     { main: ['zauberstab', 'stab'], off: ['buch', 'leuchte'], mat: ['stoff'] },
  support:  { main: ['zauberstab', 'stab'], off: ['buch', 'leuchte'], mat: ['stoff', 'leder'] }
};
/* Plätze, auf die Held h das Stück legen darf (leer = passt nicht) */
AG.slotsFor = (h, itemId) => {
  const I = AG.ITEMS[itemId], C = AG.CLASS[AG.HEROES[h].role], k = I.kind;
  if (I.type === 'boots' || I.type === 'trinket') return [I.type];
  if (I.type === 'helm' || I.type === 'armor') return C.mat.includes(k) ? [I.type] : [];
  if (I.type === 'offhand') return C.off.includes(k) ? ['offhand'] : [];
  if (I.type === 'weapon') return [...(C.main.includes(k) ? ['weapon'] : []), ...(AG.KINDS[k].h === 1 && C.off.includes(k) ? ['offhand'] : [])];
  return [];
};
AG.canWear = (h, itemId) => AG.slotsFor(h, itemId).length > 0;
AG.twoHand = itemId => { const I = itemId && AG.ITEMS[itemId]; return !!(I && I.kind && AG.KINDS[I.kind].h === 2); };
/* Art in einem Wort für die Karte: „Bogen (Zweihand)“, „Helm (Platte)“ */
AG.kindLine = I => {
  const K = I.kind && AG.KINDS[I.kind];
  if (!K) return AG.ITEM_TYPES[I.type];
  if (I.type === 'weapon') return `${K.name} (${K.h === 2 ? 'Zweihand' : 'Einhand'})`;
  if (I.type === 'offhand') return `${K.name} (Nebenhand)`;
  return `${AG.ITEM_TYPES[I.type]} (${K.name})`;
};
/* Belegung, wenn Held h das Stück uid auf slot legt: Zweihänder räumen die Nebenhand, Nebenhand räumt einen Zweihänder */
AG.gearWith = (h, uid, slot) => {
  const S = AG.Save.state, g = Object.assign({}, S.heroes[h].gear), b = S.bag.find(x => x.uid === uid);
  for (const k in g) if (g[k] === uid) delete g[k];
  g[slot] = uid;
  if (slot === 'weapon' && AG.twoHand(b.id)) delete g.offhand;
  if (slot === 'offhand') { const w = g.weapon != null && S.bag.find(x => x.uid === g.weapon); if (w && AG.twoHand(w.id)) delete g.weapon; }
  return g;
};

/* Ausrüstung: feste, benannte Stücke. Werte: hp, atk, def, spd (Anteil), crit (Anteil), ls = Lebensraub (Anteil),
   mana = Startmana, regen = Leben pro Sekunde (Anteil). perk = besonderer Kniff, boss = nur von diesem Boss. */
const mkItem = (name, type, rarity, icon, stats, desc, perk, boss) => ({ name, type, rarity, icon, stats, desc, perk, boss });
AG.ITEMS = {
  // Waffen
  eichenklinge:    mkItem('Eichenklinge', 'weapon', 'common', 'it-sword', { atk: 8 }, 'Holzgriff, Stahlherz.'),
  rostzahn:        mkItem('Rostzahn', 'weapon', 'common', 'itm-rostzahn', { atk: 13, def: -4 }, 'Stumpf ist er nicht. Nur etwas rostig.'),
  weidenbogen:     mkItem('Weidenbogen', 'weapon', 'common', 'itm-weidenbogen', { atk: 10, spd: 0.05 }, 'Biegt sich, bricht aber nie.'),
  mondsichel:      mkItem('Mondsichel-Dolch', 'weapon', 'rare', 'itm-mondsichel', { atk: 10, crit: 0.08 }, 'Schneidet am besten bei Neumond.'),
  klanhammer:      mkItem('Klanhammer', 'weapon', 'rare', 'itm-klanhammer', { atk: 14, def: 6, spd: -0.08 }, 'Jeder Schlag klingt wie ein Schwur.'),
  funkenschleuder: mkItem('Funken\u00ADschleuder', 'weapon', 'rare', 'itm-funkenschleuder', { atk: 14, mana: 15 }, 'Der Stein im Beutel wird nie kalt.'),
  jagdmesser:      mkItem('Jagdmesser', 'weapon', 'common', 'itm-jagdmesser', { atk: 6, crit: 0.06 }, 'Hat schon mehr Brot als Beute geschnitten.'),
  heldenklinge:    mkItem('Heldenklinge', 'weapon', 'rare', 'itm-heldenklinge', { atk: 13, crit: 0.05 }, 'Erst der Schliff macht die Klinge. Den Rest macht der Mut.'),
  gluehstab:       mkItem('Glühwurmstab', 'weapon', 'rare', 'itm-gluehstab', { atk: 9, spd: 0.06, mana: 10 }, 'Die Glühwürmchen bleiben freiwillig. Sagt Lyra.'),
  sternenstab:     mkItem('Sternenstab', 'weapon', 'epic', 'it-staff', { atk: 30 }, 'Summt leise, wenn Sternschnuppen fallen.', { manaOnCast: 15 }),
  glutklinge:      mkItem('Glutklinge', 'weapon', 'epic', 'itm-glutklinge', { atk: 18, crit: 0.06 }, 'Die Glut im Stahl erlischt nie ganz.', { critHeal: 0.3 }),
  schattenbiss:    mkItem('Schattenbiss', 'weapon', 'epic', 'itm-schattenbiss', { atk: 14, crit: 0.15, hp: -60 }, 'Er findet die Lücke in jeder Rüstung.', { critDmg: 0.4 }),
  weltenast:       mkItem('Weltenast', 'weapon', 'legendary', 'itm-weltenast', { atk: 34, hp: 120 }, 'Ein Zweig vom ältesten Baum des Waldes.', { amp: 0.25 }),
  // Rüstung
  lederwams:       mkItem('Lederwams', 'armor', 'common', 'itm-lederwams', { hp: 60 }, 'Riecht nach Regen und Abenteuer.'),
  reisestiefel:    mkItem('Reisestiefel', 'boots', 'common', 'itm-reisestiefel', { hp: 20, spd: 0.08 }, 'Schon tausend Meilen gelaufen.'),
  kettenhemd:      mkItem('Kettenhemd', 'armor', 'common', 'itm-kettenhemd', { def: 8, spd: -0.04 }, 'Klirrt bei jedem Schritt.'),
  rindenschild:    mkItem('Rindenschild', 'offhand', 'rare', 'itm-rindenschild', { def: 10, hp: 60 }, 'Wächst langsam nach, wenn man es gießt.'),
  mooskapuze:      mkItem('Mooskapuze', 'helm', 'rare', 'itm-mooskapuze', { hp: 50, regen: 0.01 }, 'Das Moos wächst über jede Wunde.'),
  klanhelm:        mkItem('Eisenhelm des Klans', 'helm', 'rare', 'itm-klanhelm', { hp: 40, def: 12 }, 'Die Rune vorn hat schon viele Hiebe gesehen.'),
  sternenrobe:     mkItem('Sternenrobe', 'armor', 'rare', 'itm-sternenrobe', { hp: 40, mana: 20 }, 'Die Sterne darauf wandern nachts.'),
  wurzelpanzer:    mkItem('Panzer des Wurzel\u00ADwächters', 'armor', 'epic', 'itm-wurzelpanzer', { hp: 140, def: 12, spd: -0.1 }, 'Wer zuschlägt, spürt die Dornen.', { thorns: 0.15 }),
  windlaeufer:     mkItem('Windläufer-Stiefel', 'boots', 'epic', 'itm-windlaeufer', { spd: 0.15, crit: 0.05 }, 'Die Flügel flattern, bevor du losläufst.', { startShield: 0.1 }),
  drachenschuppen: mkItem('Drachen\u00ADschuppen\u00ADpanzer', 'armor', 'legendary', 'itm-drachenschuppen', { hp: 200, def: 18 }, 'Jede Schuppe hat einen Helden überlebt.', { lowShield: 0.25 }, 'hortdrache'),
  // Helme
  lederkappe:      mkItem('Lederkappe', 'helm', 'common', 'itm-lederkappe', { hp: 35, def: 3 }, 'Hält Regen ab. Und manchmal einen Ast.'),
  federhut:        mkItem('Federhut', 'helm', 'common', 'itm-federhut', { mana: 12, spd: 0.03 }, 'Die Feder zeigt immer zum Abenteuer.'),
  eulenmaske:      mkItem('Eulenmaske', 'helm', 'epic', 'itm-eulenmaske', { mana: 25, crit: 0.06 }, 'Sieht im Dunkeln, was andere übersehen.', { amp: 0.1 }),
  mondkrone:       mkItem('Mondsilber\u00ADkrone', 'helm', 'legendary', 'itm-mondkrone', { hp: 90, mana: 30 }, 'Sie leuchtet nur für den, der sie verdient.', { manaOnCast: 12 }),
  // Schuhe
  wanderschuhe:    mkItem('Wanderschuhe', 'boots', 'common', 'itm-wanderschuhe', { hp: 30, def: 3 }, 'Ausgetreten, aber treu.'),
  eisenstiefel:    mkItem('Eisenbeschlagene Stiefel', 'boots', 'rare', 'itm-eisenstiefel', { hp: 30, def: 9, spd: -0.03 }, 'Man hört dich kommen. Man hält dich nicht auf.'),
  schattensohlen:  mkItem('Schattensohlen', 'boots', 'rare', 'itm-schattensohlen', { spd: 0.08, crit: 0.05 }, 'Kein Laut, kein Abdruck.'),
  siebenmeilen:    mkItem('Siebenmeilen\u00ADstiefel', 'boots', 'legendary', 'itm-siebenmeilen', { hp: 80, def: 6, spd: 0.18 }, 'Ein Schritt, und der Wald liegt hinter dir.', { startShield: 0.2 }),
  // Talismane
  gluecksmuenze:   mkItem('Glücksmünze', 'trinket', 'common', 'itm-gluecksmuenze', { crit: 0.05 }, 'Kopf: Glück. Zahl: auch Glück.'),
  wolfszahn:       mkItem('Wolfszahn-Kette', 'trinket', 'common', 'itm-wolfszahn', { atk: 6, hp: 30 }, 'Der Wolf wollte ihn nicht hergeben.'),
  kraeuterbeutel:  mkItem('Kräuter\u00ADbeutel', 'trinket', 'common', 'itm-kraeuterbeutel', { hp: 30, regen: 0.005 }, 'Duftet nach Salbei und Sommer.'),
  runenring:       mkItem('Runenring', 'trinket', 'rare', 'it-ring', { spd: 0.1 }, 'Die Rune pulsiert im Takt deines Herzens.'),
  mondtropfen:     mkItem('Mondtropfen', 'trinket', 'rare', 'itm-mondtropfen', { mana: 30 }, 'Ein Schluck Mondlicht, gut verkorkt.'),
  blutstein:       mkItem('Blutstein-Ring', 'trinket', 'rare', 'itm-blutstein', { atk: 6, ls: 0.1 }, 'Er wird wärmer, je länger du kämpfst.'),
  foliant:         mkItem('Foliant des Lehrlings', 'offhand', 'epic', 'itm-foliant', { atk: 12, mana: 25 }, 'Die Hälfte der Seiten schreibt sich selbst.', { amp: 0.15 }),
  dornenkranz:     mkItem('Dornenkranz', 'trinket', 'epic', 'itm-dornenkranz', { hp: 60, def: 8 }, 'Schön anzusehen. Schmerzhaft anzufassen.', { thorns: 0.2 }),
  bernsteinamulett:mkItem('Bernstein\u00ADamulett', 'trinket', 'legendary', 'it-amulet', { hp: 120, atk: 10 }, 'Darin eingeschlossen: ein Glühwürmchen, das nie erlischt.', { revive: 0.3 }),
  glutherz:        mkItem('Glutherz des Hortdrachen', 'trinket', 'legendary', 'itm-glutherz', { hp: 80, atk: 15 }, 'Es schlägt noch.', { fullMana: 1 }, 'hortdrache'),
  // Material
  /* Neu: Nebenhand, Stäbe, Bögen, Rüstungsarten */
  eisenschild:     mkItem('Eisenschild', 'offhand', 'common', 'itm-eisenschild', { def: 6, hp: 40 }, 'Verbeult, aber noch nie durchschlagen.'),
  turmschild:      mkItem('Turmschild', 'offhand', 'epic', 'itm-turmschild', { def: 16, hp: 100, spd: -0.05 }, 'Dahinter passt ein ganzer Zwerg. Fast.', { startShield: 0.15 }),
  drachenwall:     mkItem('Drachenwall', 'offhand', 'legendary', 'itm-drachenwall', { def: 22, hp: 160 }, 'Feuer prallt daran ab wie Regen.', { startShield: 0.2 }),
  kraeuterfibel:   mkItem('Kräuterfibel', 'offhand', 'common', 'itm-kraeuterfibel', { mana: 12, hp: 20 }, 'Jede Seite riecht nach einer anderen Wiese.'),
  laterne:         mkItem('Feenlaterne', 'offhand', 'rare', 'itm-laterne', { hp: 40, mana: 15 }, 'Ihr Licht vertreibt Schatten und schlechte Laune.'),
  sternenbuch:     mkItem('Buch der Sterne', 'offhand', 'legendary', 'itm-sternenbuch', { atk: 14, mana: 30 }, 'Wer darin liest, hört die Sterne flüstern.', { amp: 0.25 }),
  birkenstab:      mkItem('Birkenstab', 'weapon', 'common', 'itm-birkenstab', { atk: 6, mana: 10 }, 'Weiß wie Schnee, leicht wie eine Feder.'),
  kristallstab:    mkItem('Kristallstab', 'weapon', 'rare', 'itm-kristallstab', { atk: 9, mana: 18 }, 'Im Kristall tanzt ein gefangener Funke.'),
  glutzweig:       mkItem('Glutzweig', 'weapon', 'epic', 'itm-glutzweig', { atk: 15, mana: 22 }, 'Ein Zweig, der brennt, ohne zu verbrennen.', { manaOnCast: 10 }),
  eichenstab:      mkItem('Eichenstab', 'weapon', 'common', 'itm-eichenstab', { atk: 11, mana: 12 }, 'Schwer genug zum Zaubern und zum Zuhauen.'),
  pilzstab:        mkItem('Pilzstab', 'weapon', 'rare', 'itm-pilzstab', { atk: 14, hp: 60 }, 'Wo er den Boden berührt, sprießen Pilze.', { amp: 0.1 }),
  eschenbogen:     mkItem('Eschenbogen', 'weapon', 'rare', 'itm-eschenbogen', { atk: 15, spd: 0.06 }, 'Leise Sehne, sicherer Schuss.'),
  sturmbogen:      mkItem('Sturmbogen', 'weapon', 'epic', 'itm-sturmbogen', { atk: 24, spd: 0.08, crit: 0.05 }, 'Jeder Pfeil reitet auf einem Windstoß.', { critDmg: 0.3 }),
  sonnenbogen:     mkItem('Sonnenbogen', 'weapon', 'legendary', 'itm-sonnenbogen', { atk: 32, spd: 0.1, crit: 0.08 }, 'Seine Pfeile treffen wie der erste Sonnenstrahl.', { critDmg: 0.4 }),
  handaxt:         mkItem('Handaxt', 'weapon', 'common', 'itm-handaxt', { atk: 9, crit: 0.03 }, 'Hackt Holz und Ärger klein.'),
  zwergenaxt:      mkItem('Zwergen\u00ADstreitaxt', 'weapon', 'rare', 'itm-zwergenaxt', { atk: 20, crit: 0.05, spd: -0.06 }, 'Mit Runen, die nur Zwerge lesen können.'),
  kriegshammer:    mkItem('Kriegshammer', 'weapon', 'epic', 'itm-kriegshammer', { atk: 28, def: 8, spd: -0.1 }, 'Zwei Hände, ein Schlag, kein Widerspruch.'),
  morgenrot:       mkItem('Morgenrot', 'weapon', 'legendary', 'itm-morgenrot', { atk: 24, crit: 0.08, hp: 40 }, 'Die Klinge glüht, bevor der Tag beginnt.', { critDmg: 0.3 }),
  leinenrobe:      mkItem('Leinenrobe', 'armor', 'common', 'itm-leinenrobe', { hp: 40, mana: 10 }, 'Schlicht, bequem und voller Taschen.'),
  mondrobe:        mkItem('Mondrobe', 'armor', 'epic', 'itm-mondrobe', { hp: 80, mana: 25 }, 'Schimmert silbern, sobald es dunkel wird.', { amp: 0.1 }),
  himmelsrobe:     mkItem('Himmelsrobe', 'armor', 'legendary', 'itm-himmelsrobe', { hp: 140, mana: 35 }, 'Genäht aus einem Stück Nachthimmel.', { manaOnCast: 12 }),
  wildlederjacke:  mkItem('Wildleder\u00ADjacke', 'armor', 'rare', 'itm-wildlederjacke', { hp: 70, spd: 0.04 }, 'Weich, leise und zäh wie ihr Vorbesitzer.'),
  waldlaeufer:     mkItem('Waldläufer\u00ADmantel', 'armor', 'epic', 'itm-waldlaeufer', { hp: 110, spd: 0.06, crit: 0.04 }, 'Im Unterholz unsichtbar.'),
  nachtschatten:   mkItem('Nachtschatten\u00ADwams', 'armor', 'legendary', 'itm-nachtschatten', { hp: 150, spd: 0.08, crit: 0.08 }, 'Der Schatten trägt dich, nicht umgekehrt.', { critDmg: 0.3 }),
  stahlbrust:      mkItem('Stahlbrust\u00ADpanzer', 'armor', 'rare', 'itm-stahlbrust', { hp: 60, def: 10 }, 'Glänzt so sehr, dass Gegner blinzeln.'),
  spitzhut:        mkItem('Spitzhut', 'helm', 'common', 'itm-spitzhut', { mana: 12, hp: 20 }, 'Je spitzer der Hut, desto klüger der Kopf.'),
  silberreif:      mkItem('Silberreif', 'helm', 'rare', 'itm-silberreif', { mana: 20, hp: 30 }, 'Kühlt die Stirn und klärt die Gedanken.'),
  eisenhaube:      mkItem('Eisenhaube', 'helm', 'common', 'itm-eisenhaube', { hp: 30, def: 6 }, 'Einfach, schwer, zuverlässig.'),
  hornhelm:        mkItem('Hornhelm', 'helm', 'epic', 'itm-hornhelm', { hp: 90, def: 14 }, 'Die Hörner sind echt. Frag nicht, von wem.'),
  wolfskopf:       mkItem('Wolfskopf\u00ADhaube', 'helm', 'epic', 'itm-wolfskopf', { hp: 70, atk: 6, crit: 0.05 }, 'Der Wolf hat noch immer schlechte Laune.'),

  /* Grundausrüstung: ein einfaches Stück je Held (base = Held). Es gehört fest zu ihm, liegt nie im Lager
     und zeigt sich nur, solange sein Platz leer ist. */
  g_holzschild:    mkItem('Holzschild', 'offhand', 'base', 'itm-g_holzschild', { def: 3, hp: 20 }, 'Aus einem Fassdeckel. Hält mehr aus, als man denkt.'),
  g_rezeptheft:    mkItem('Rezeptheft', 'offhand', 'base', 'itm-g_rezeptheft', { mana: 6 }, 'Voller Flecken. Die besten Rezepte stehen darunter.'),
  g_lehrstab:      mkItem('Lehrstab', 'weapon', 'base', 'itm-g_lehrstab', { atk: 3 }, 'Ihr erster Stab. Ein Blatt wächst immer noch nach.'),
  g_wurfdolch:     mkItem('Wurfdolch', 'weapon', 'base', 'itm-g_wurfdolch', { atk: 3 }, 'Kommt fast immer zurück.'),
  g_schmiedehammer:mkItem('Schmiede\u00ADhammer', 'weapon', 'base', 'itm-g_schmiedehammer', { atk: 3 }, 'Eigentlich für Nägel gedacht.'),
  g_jagdbogen:     mkItem('Jagdbogen', 'weapon', 'base', 'itm-g_jagdbogen', { atk: 4, spd: 0.02 }, 'Schlicht, aber die Sehne ist neu.'),
  g_zahnrad:       mkItem('Zahnrad', 'trinket', 'base', 'itm-g_zahnrad', { spd: 0.02 }, 'Das siebte. Es passt nirgends hinein.'),
  g_gloeckchen:    mkItem('Glöckchen', 'trinket', 'base', 'itm-g_gloeckchen', { mana: 4 }, 'Klingt nur, wenn jemand Hilfe braucht.'),
  g_mondband:      mkItem('Mondband', 'helm', 'base', 'itm-g_mondband', { mana: 4 }, 'Der Knopf zeigt immer den heutigen Mond.'),
  g_leisetreter:   mkItem('Leisetreter', 'boots', 'base', 'itm-g_leisetreter', { spd: 0.03 }, 'Weiche Sohlen, kein Laut.'),

  sporentrank:     mkItem('Sporentrank', 'material', 'common', 'it-potion', {}, 'Zutat für die Alchemiehütte.'),
  mondkraut:       mkItem('Mondkraut', 'material', 'common', 'it-herb', {}, 'Blüht nur im Zwielicht.')
};

/* Art jedes Stücks (Waffenart bzw. Rüstungsart) */
{
  const K = { schwert: 'eichenklinge heldenklinge glutklinge morgenrot', axt: 'rostzahn handaxt', dolch: 'jagdmesser mondsichel schattenbiss g_wurfdolch', hammer: 'klanhammer g_schmiedehammer',
    zauberstab: 'birkenstab kristallstab gluehstab glutzweig g_lehrstab', bogen: 'weidenbogen eschenbogen sturmbogen sonnenbogen g_jagdbogen', schleuder: 'funkenschleuder',
    stab: 'sternenstab weltenast eichenstab pilzstab', zweihammer: 'kriegshammer', zweiaxt: 'zwergenaxt',
    schild: 'rindenschild eisenschild turmschild drachenwall g_holzschild', buch: 'foliant kraeuterfibel sternenbuch g_rezeptheft', leuchte: 'laterne',
    stoff: 'sternenrobe leinenrobe mondrobe himmelsrobe eulenmaske mondkrone spitzhut silberreif g_mondband',
    leder: 'lederwams wildlederjacke waldlaeufer nachtschatten lederkappe federhut mooskapuze wolfskopf',
    platte: 'kettenhemd stahlbrust wurzelpanzer drachenschuppen klanhelm eisenhaube hornhelm' };
  for (const k in K) K[k].split(' ').forEach(id => { AG.ITEMS[id].kind = k; });
}

/* ---------- Grundausrüstung ---------- */
AG.BASE_GEAR = { bram: 'g_holzschild', pippa: 'g_rezeptheft', lyra: 'g_lehrstab', kael: 'g_wurfdolch', borin: 'g_schmiedehammer',
  elowen: 'g_jagdbogen', tilda: 'g_zahnrad', lumi: 'g_gloeckchen', selene: 'g_mondband', rhen: 'g_leisetreter' };
for (const h in AG.BASE_GEAR) AG.ITEMS[AG.BASE_GEAR[h]].base = h;
/* Platz des Grundstücks. Es tritt zurück, sobald dort etwas liegt (oder ein Zweihänder die Nebenhand belegt). */
AG.baseSlot = h => { const id = AG.BASE_GEAR[h]; return id ? AG.ITEMS[id].type : null; };
AG.baseActive = (h, gear) => {
  const S = AG.Save.state, sl = AG.baseSlot(h), g = gear || (S.heroes[h] && S.heroes[h].gear) || {};
  if (!sl || g[sl] != null) return false;
  if (sl === 'offhand') { const w = g.weapon != null && S.bag.find(x => x.uid === g.weapon); if (w && AG.twoHand(w.id)) return false; }
  return true;
};
/* Alles, was Held h gerade trägt: angelegte Stücke aus dem Lager und, wo der Platz leer ist, sein Grundstück.
   → [{ slot, id, plus, uid }] (das Grundstück hat keine uid) */
AG.wornBy = (h, gear) => {
  const S = AG.Save.state, g = gear || (S.heroes[h] && S.heroes[h].gear) || {}, out = [];
  AG.GEAR_SLOTS.forEach(sl => { const b = g[sl] != null && S.bag.find(x => x.uid === g[sl]); if (b && AG.ITEMS[b.id]) out.push({ slot: sl, id: b.id, plus: b.plus || 0, uid: b.uid }); });
  if (AG.baseActive(h, g)) out.push({ slot: AG.baseSlot(h), id: AG.BASE_GEAR[h], plus: 0 });
  return out.sort((a, b) => AG.GEAR_SLOTS.indexOf(a.slot) - AG.GEAR_SLOTS.indexOf(b.slot));
};

/* Kurznamen für die schmalen Karten im Laden (der volle Name steht im Infofeld) */
Object.entries({ wurzelpanzer: 'Wurzel\u00ADpanzer', drachenschuppen: 'Drachen\u00ADpanzer', eisenstiefel: 'Eisen\u00ADstiefel', schattensohlen: 'Schatten\u00ADsohlen', nachtschatten: 'Nachtwams', gluehstab: 'Glühwurm\u00ADstab', wanderschuhe: 'Wander\u00ADschuhe', glutherz: 'Glutherz' })
  .forEach(([id, n]) => { AG.ITEMS[id].short = n; });

/* ---------- Fundstücke ---------- */
/* Kleine Teile aus dem Gebiet, die der Laden auf Expeditionen anbietet. Sie gehören keinem Helden und belegen ein Feld im Rucksack.
   Sie wirken für die Träger aller Stücke, die sie berühren. Jede Sorte zählt je Held einmal (die stärkste).
   at: ab dieser erreichten Stufe im Angebot.
   fx: Wirkung mit einem Stern – eine Zahl gilt je Stern (★★ doppelt, ★★★ dreifach), eine Liste nennt die drei Stufen einzeln.
     Werte:  atkP · hpP · spdP (Anteil auf Angriff, Leben, Tempo) · crit · def · mana · regen
     cast:   Mana, das nach jeder Fähigkeit stehen bleibt
     pack:   Angriff je Held, den das Fundstück stärkt (Wolfsfährte)
     grow:   wächst nach jedem Sieg um so viel Angriff und Leben (Keimling; der Stand steht am Stück: gr, in Prozent)
     thorns: wirft so viel des erlittenen Schadens zurück · healUp: Heilung wirkt um so viel stärker
     lowShield: unter 30 % Leben einmal je Kampf ein Schild (Anteil des Lebens) · horn: Tempo zu Kampfbeginn und nach jedem
     besiegten Gegner (HORN_T Sekunden) · ward: so viele Großangriffe verfehlen den Träger,
     jedes Mal bekommen alle Helden einen Schild (wardUp: Anteil des Lebens) · rise: steht einmal je Kampf wieder auf
     lift:   Glanzstück – die Fundstücke, die es berührt, zählen einen Stern höher
     amp: Fähigkeiten wirken stärker · critDmg: kritische Treffer richten mehr an · startShield: Schild zu Kampfbeginn (Anteil des Lebens)
     pierce: Treffer ignorieren so viel der Rüstung · slow: Treffer bremsen das Ziel um so viel (Angriff und Schritt, SLOW_T Sekunden)
     fork:   zählt für berührte Kristalle wie so viele goldene Sterne · tone: Angriff je Entladung eines Kristalls, bis zum Kampfende
     orb:    jede Fähigkeit lädt die Kristalle ihres Trägers um so viele Sekunden weiter auf
     harp:   nach jeder Fähigkeit entladen sich die Kristalle ihres Trägers zusätzlich (höchstens alle K.min Sekunden)
     hold:   Schilde ihrer Träger halten um so viel mehr aus (1 = doppelt)
     prism:  Glanzstück – Kristalle, die es berührt, entladen sich doppelt (K.again Sekunden später noch einmal)
     wish:   Glanzstück – Stücke, die es berührt, haben nur goldene Sterne
   gb: zu welchem Gebietsschatz es gehört (AG.TREASURES; fehlt = Flüsterwald). Eine Expedition bietet nur den Schatz ihres Gebiets an.
   kri: Kristall. Er lädt sich im Kampf auf und entlädt sich dann für die Träger aller Stücke, die er berührt – alle K.base Sekunden,
     jeder goldene Stern (erfülltes Sternfeld) an den berührten Stücken spart eine, schneller als alle K.min geht es nicht
     (AG.Expedition.krSecs). Seine Wirkungen, je Entladung und Träger:
     zap: trifft das Ziel und den nächsten Gegner daneben mit so viel Angriff · kshield/kheal: Schild/Heilung (Anteil des Lebens) ·
     kmana: Mana · khaste: SUN_T Sekunden Tempo · kice: friert das Ziel so lange ein (danach ist es ICE_T Sekunden geschützt, dann trifft es einen anderen) · kecho: löst die goldenen Sternfelder der
     berührten Stücke so oft aus
   fits + to: Vereinen – berührt es ein graues oder gewöhnliches Stück dieser Art, wird daraus für die Expedition das Stück `to`.
     Das Fundstück steckt danach im Stück (mit seinen Sternen): Seine Wirkung behält der Träger, die anderen Nachbarn verlieren sie.
   glanz: Glanzstück – ohne Sterne, verschmilzt nicht, je Expedition höchstens eins im Rucksack.
     pick: nicht zu kaufen – nach dem ersten gewonnenen Elitekampf wählt man eins von dreien (AG.UNLOCKS „glanzwahl“, Expedition.giftOpen).
   med: löst im Kampf aus und liegt als Medaillon in der Rucksack-Leiste.
   txt(s): die Wirkung in Worten bei s Sternen („|“ = hier darf die Zeile umbrechen) · step(s): kurz für die Sternleiter im Kodex.
   Werte gemessen mit der Mustergruppe am Boss der Stufe 10 (KONZEPT.md, Paket B). */
AG.FIND = { name: 'Fundstück', color: '#86c25c', gname: 'Glanzstück', gcolor: '#e9b23c', kname: 'Kristall', kcolor: '#8f83dc', MAX: 3, HORN_T: 5, LOW: 0.3,
  K: { base: 8, min: 3, again: 0.4 }, SUN_T: 4, SLOW_T: 3, ICE_T: 3,
  /* Wirkungen, die Fundstücke oder Stücke stärken statt Helden */
  HELP: ['lift', 'fork', 'prism', 'wish'],
  /* Kampfkraft: Entladungen je Sekunde durch die Kristallharfe · was das Diamantherz auch ohne eigenen Schild bringt (Fähigkeiten geben welche) */
  HARP_W: 0.1, HOLD_W: 0.3,
  /* Zählt nicht in Teilen: Berührte Verwandte ändern daran nichts */
  WHOLE: ['ward', 'lift', 'fork', 'prism', 'wish', 'harp', 'kecho'],
  /* Höchstens so oft je Kampf: Bärenkralle, Klettenkranz · so viel des Lebens hält das Wachssiegel höchstens
     · Bienen und Schlehen fliegen gesammelt, höchstens einmal in so vielen Sekunden · alle so viel Sekunden wirkt Gift
     · so viel seines Lebens heilt ein Träger des Hexenröhrlings je Sekunde höchstens (mal poiHeal: 3 % je Stern) · so viele trifft ein Irrlicht */
  CRIT_N: 20, HIT_N: 30, WAX: 0.3, SWARM_T: 1, POI_T: 0.5, POI_H: 0.06, WISP_N: 3 };
/* Jedes Gebiet hat seinen eigenen Schatz an Fundstücken. Gebiete, deren Schatz noch nicht gebaut ist, führen den letzten weiter. */
AG.TREASURES = ['Schatz des Flüsterwalds', 'Schatz der Kristallgrotte'];
AG.treasureAt = stage => Math.max(0, Math.min(AG.TREASURES.length - 1, Math.floor(((stage || 1) - 1) / AG.PATH_PER)));
/* Die fünf Familien des Flüsterwalds. Berühren sich im Rucksack zwei Fundstücke einer Familie, wirkt jedes davon um AG.REL stärker, je
   berührtem Verwandten (Expedition.kinOf). Ein Fundstück aus einem Brücken-Rezept gehört zu zweien.
   un = mit welcher Freischaltung ihre Fundstücke kommen (AG.UNLOCKS) · col/bg = Farbe und heller Grund · d = Zeichen (24er-Raster) */
AG.REL = 0.25;
AG.FAMS = {
  jagd: { name: 'Jagd', un: 'fundstuecke', col: '#c9522e', bg: '#ffe3d3', line: 'Kritische Treffer und Tempo: je länger der Kampf, desto wilder.',
    d: 'M12 11.2c3.1 0 5.9 3 5.9 6 0 2.4-1.6 3.6-3.4 3.6-1 0-1.6-.5-2.5-.5s-1.5.5-2.5.5c-1.8 0-3.4-1.2-3.4-3.6 0-3 2.8-6 5.9-6zM4.6 8.6c1.3 0 2.3 1.3 2.3 2.9s-1 2.8-2.3 2.8-2.3-1.2-2.3-2.8 1-2.9 2.3-2.9zM9 3.2c1.3 0 2.3 1.4 2.3 3.1S10.3 9.4 9 9.4 6.7 8 6.7 6.3 7.7 3.2 9 3.2zM15 3.2c1.3 0 2.3 1.4 2.3 3.1S16.3 9.4 15 9.4s-2.3-1.4-2.3-3.1 1-3.1 2.3-3.1zM19.4 8.6c1.3 0 2.3 1.3 2.3 2.9s-1 2.8-2.3 2.8-2.3-1.2-2.3-2.8 1-2.9 2.3-2.9z' },
  dorn: { name: 'Dorn', un: 'fundstuecke', col: '#5f8a2e', bg: '#e9f3d3', line: 'Einstecken und zurückgeben: Wer zuschlägt, sticht sich.',
    d: 'M12 1.8C13 6.2 14.6 8 17.2 8.6L22.2 7l-3.4 4.2c-.6 2.2 0 4.2 3 6.2-4 .2-6.2 1-7.4 2.6L12 22.4 9.6 20c-1.2-1.6-3.4-2.4-7.4-2.6 3-2 3.6-4 3-6.2L1.8 7l5 1.6C9.4 8 11 6.2 12 1.8z' },
  bluete: { name: 'Blüte', un: 'bluete', col: '#c08309', bg: '#fdeec4', line: 'Heilung, die auch angreift.',
    d: 'M12 1.8a4 4 0 0 1 3.7 5.5 4 4 0 0 1 4.9 5.4 4 4 0 0 1-3.3 2.5 4 4 0 0 1-2.2 6.2 4 4 0 0 1-3.1-.8 4 4 0 0 1-3.1.8 4 4 0 0 1-2.2-6.2 4 4 0 0 1-3.3-2.5 4 4 0 0 1 4.9-5.4A4 4 0 0 1 12 1.8zm0 8a2.9 2.9 0 1 0 0 5.8 2.9 2.9 0 0 0 0-5.8z' },
  mond: { name: 'Mond', un: 'mond', col: '#3f77c9', bg: '#ddeafc', line: 'Fähigkeiten: öfter, stärker und mit Begleitung.',
    d: 'M14.8 2.2a10 10 0 1 0 7 13.6A8.6 8.6 0 0 1 14.8 2.2z' },
  pilz: { name: 'Pilz', un: 'pilz', col: '#8d44b4', bg: '#f1e1fa', line: 'Gift, das bis zum Ende des Kampfes wirkt und sich sammelt.',
    d: 'M12 2.2c5.6 0 9.8 4.2 9.8 8.8 0 1.7-1.5 2.4-3.2 2.4H5.4c-1.7 0-3.2-.7-3.2-2.4 0-4.6 4.2-8.8 9.8-8.8zM8.8 15h6.4l1 4.6c.3 1.5-1.2 2.4-4.2 2.4s-4.5-.9-4.2-2.4z' }
};
/* Zeichen einer Familie als Bild */
AG.famSvg = f => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${AG.FAMS[f].d}"/></svg>`;
{
  const pct = v => `${Math.abs(v) >= 0.0995 ? Math.round(v * 100) : String(Math.round(v * 1000) / 10).replace('.', ',')}\u00a0%`, rd = Math.round, lv = (v, s) => Array.isArray(v) ? v[s - 1] : v * s;
  const zahl = v => Math.abs(v) >= 9.95 ? '' + Math.round(v) : String(Math.round(v * 10) / 10).replace('.', ',');
  const mk = (name, at, fx, o, desc) => Object.assign({ name, at, fx, desc, price: 2 }, o);
  const val = (key, word) => ({ txt(s) { return `+${pct(lv(this.fx[key], s))} ${word}`; }, step(s) { return `+${pct(lv(this.fx[key], s))}`; } });
  /* Waldfunde: fw = ein Fundstück der Familie fam, fg = ihr Glanzstück (kommt nur durch die Wahl nach dem ersten Elitekampf) */
  const fw = (fam, name, fx, o, desc) => mk(name, 1, fx, Object.assign({ fam: [fam] }, o), desc), GIFT = 'Gift wirkt bis zum Ende des Kampfes.';
  const fg = (fam, name, fx, o, desc) => mk(name, 1, fx, Object.assign({ glanz: 1, pick: 1, price: 0, note: 'Je Expedition wählst du eins.' }, fam ? { fam: [fam] } : null, o), desc);
  AG.FINDS = {
    /* Jagd */
    f_wetzstein:    fw('jagd', 'Wetzstein', { atkP: 0.5 }, Object.assign({ fits: ['schwert', 'axt'], to: 'heldenklinge' }, val('atkP', 'Angriff')), 'Drei Züge, und selbst ein Buttermesser macht Eindruck.'),
    f_eschenzweig:  fw('jagd', 'Eschenzweig', { crit: 0.7 }, { fits: ['bogen'], to: 'eschenbogen', note: `Krit über ${pct(1)} macht kritische Treffer stärker.`,
      txt(s) { return `+${pct(this.fx.crit * s)} Krit${this.fx.crit * s > 1 ? `,|über ${pct(1)} treffen Krits härter` : ''}`; }, kurz(s) { return `+${pct(this.fx.crit * s)} Krit`; }, alb(s) { return `+${pct(this.fx.crit * s)} Krit`; }, step(s) { return `+${pct(this.fx.crit * s)}`; } }, 'Biegsam und zäh. Daraus macht man die besten Bögen.'),
    f_wolfsfaehrte: fw('jagd', 'Wolfsfährte', { pack: 0.15 }, { short: 'Wolfs\u00ADfährte', note: 'Zählt jeden Helden, den sie stärkt.',
      txt(s) { return `+${pct(this.fx.pack * s)} Angriff je Held,|den sie stärkt`; }, kurz(s) { return `+${pct(this.fx.pack * s)} Angriff je Held`; }, step(s) { return `+${pct(this.fx.pack * s)}`; } }, 'Wo einer läuft, laufen bald alle.'),
    f_jagdhorn:     fw('jagd', 'Jagdhorn', { horn: 1 }, { med: 1, count: 'max', note: 'Zu Kampfbeginn und je besiegtem Gegner.',
      txt(s) { return `zu Kampfbeginn und je besiegtem Gegner:|${AG.FIND.HORN_T} Sekunden +${pct(this.fx.horn * s)} Tempo`; }, kurz(s) { return `${AG.FIND.HORN_T} Sekunden +${pct(this.fx.horn * s)} Tempo`; }, step(s) { return `+${pct(this.fx.horn * s)}`; } }, 'Ein Stoß, und alle Beine werden schneller.'),
    f_baerenkralle: fw('jagd', 'Bärenkralle', { critAtk: 0.12 }, { med: 1, count: 'max', short: 'Bären\u00ADkralle', note: `Höchstens ${AG.FIND.CRIT_N}-mal je Kampf.`,
      txt(s) { return `jeder kritische Treffer:|+${pct(this.fx.critAtk * s)} Angriff bis zum Kampfende`; }, kurz(s) { return `je Krit +${pct(this.fx.critAtk * s)} Angriff`; }, step(s) { return `+${pct(this.fx.critAtk * s)}`; } }, 'Der Bär wollte sie nicht zurück.'),
    f_natternzahn: fw('jagd', 'Natternzahn', { critPoi: 0.3 }, { med: 1, count: 'max', short: 'Nattern\u00ADzahn', note: GIFT,
      txt(s) { return `kritische Treffer vergiften:|${pct(this.fx.critPoi * s)} Angriff je Sekunde`; }, kurz(s) { return `Krits vergiften: ${pct(this.fx.critPoi * s)} je Sekunde`; }, step(s) { return pct(this.fx.critPoi * s); } }, 'Klein, hohl und sehr nachtragend.'),
    f_leitwolf: fg('jagd', 'Leitwolf', { lead: 0.2 }, { med: 1, count: 'max', wahl: 'Jeder besiegte Gegner gibt 20\u00a0% Angriff und 10\u00a0% Tempo bis zum Kampfende.',
      txt() { return `je besiegtem Gegner bis zum Kampfende:|+${pct(this.fx.lead)} Angriff, +${pct(this.fx.lead / 2)} Tempo`; }, kurz() { return `je Sieg +${pct(this.fx.lead)} Angriff, +${pct(this.fx.lead / 2)} Tempo`; }, alb() { return 'je besiegtem Gegner stärker und schneller'; } }, 'Er heult nie. Er wartet.'),
    /* Dorn */
    f_rindenstueck: fw('dorn', 'Rindenstück', { def: 15 }, { fits: ['schild'], to: 'rindenschild',
      txt(s) { return `+${rd(this.fx.def * s)} Rüstung`; }, step(s) { return `+${rd(this.fx.def * s)}`; } }, 'Von einer Eiche, die nichts dagegen hatte.'),
    f_runenstein:   fw('dorn', 'Runenstein', { hpP: 0.18 }, Object.assign({ fits: ['hammer'], to: 'klanhammer' }, val('hpP', 'Leben')), 'Die Rune bedeutet „standhaft“. Oder „Suppe“.'),
    f_dornenranke:  fw('dorn', 'Dornenranke', { thorns: 0.4 }, { short: 'Dornen\u00ADranke', note: 'Trifft jeden, der ihre Träger verletzt.',
      txt(s) { return `wirft ${pct(this.fx.thorns * s)} des|erlittenen Schadens zurück`; }, kurz(s) { return `wirft ${pct(this.fx.thorns * s)} Schaden zurück`; }, step(s) { return pct(this.fx.thorns * s); } }, 'Wer hineingreift, merkt es sich.'),
    f_moosherz:     fw('dorn', 'Moosherz', { lowShield: 0.25 }, { med: 1, word: 'Schild', note: `Einmal je Kampf, unter ${pct(0.3)} Leben.`,
      txt(s) { return `unter ${pct(AG.FIND.LOW)} Leben einmal je Kampf:|Schild von ${pct(this.fx.lowShield * s)} des Lebens`; }, kurz(s) { return `Schild von ${pct(this.fx.lowShield * s)} des Lebens`; }, step(s) { return pct(this.fx.lowShield * s); } }, 'Weich, grün und erstaunlich stur.'),
    f_klettenkranz: fw('dorn', 'Klettenkranz', { hitDef: 1 }, { med: 1, count: 'max', short: 'Kletten\u00ADkranz', note: `Höchstens ${AG.FIND.HIT_N}-mal je Kampf.`,
      txt(s) { return `jeder erlittene Treffer:|+${zahl(this.fx.hitDef * s)} Rüstung bis zum Kampfende`; }, kurz(s) { return `je erlittenem Treffer +${zahl(this.fx.hitDef * s)} Rüstung`; }, step(s) { return `+${zahl(this.fx.hitDef * s)}`; } }, 'Man wird ihn nie wieder los. Das ist der Plan.'),
    f_schlehenzweig: fw('dorn', 'Schlehenzweig', { shThorn: 0.8 }, { med: 1, count: 'max', short: 'Schlehen\u00ADzweig',
      txt(s) { return `jeder Schild trifft den nächsten Gegner|mit ${pct(this.fx.shThorn * s)} seiner Stärke`; }, kurz(s) { return `Schilde treffen mit ${pct(this.fx.shThorn * s)}`; }, step(s) { return pct(this.fx.shThorn * s); } }, 'Die Beeren sind sauer. Die Dornen auch.'),
    f_urwurzel: fg('dorn', 'Urwurzel', { root: 0.4 }, { med: 1, count: 'max', wahl: 'Zurückgeworfener Schaden trifft auch die Gegner daneben, zu 40\u00a0%.',
      txt() { return `zurückgeworfener Schaden trifft auch|die Gegner daneben, zu ${pct(this.fx.root)}`; }, kurz() { return `Dornen treffen auch daneben: ${pct(this.fx.root)}`; }, alb() { return 'Zurückgeworfenes trifft auch daneben'; } }, 'Älter als der Wald, sagt der Wald.'),
    /* Blüte */
    f_honigwabe:    fw('bluete', 'Honigwabe', { healUp: 0.25 }, { note: 'Gilt für jede Heilung, die ihre Träger erhalten.',
      txt(s) { return `Heilung wirkt ${pct(this.fx.healUp * s)} stärker`; }, step(s) { return pct(this.fx.healUp * s); } }, 'Klebt an den Fingern und heilt fast alles.'),
    f_keimling:     fw('bluete', 'Keimling', { grow: 3 }, { note: 'Behält sein Wachstum die ganze Expedition über.', alb(s) { return `+${zahl(this.fx.grow * s)}\u00a0% Angriff und Leben je Sieg`; },
      txt(s) { return `wächst: nach jedem Sieg|+${zahl(this.fx.grow * s)}\u00a0% Angriff und Leben`; }, kurz(s) { return `wächst +${zahl(this.fx.grow * s)}\u00a0% je Sieg`; }, step(s) { return `+${zahl(this.fx.grow * s)}\u00a0%`; } }, 'Braucht nur Zeit. Und ein paar Siege.'),
    f_loewenzahn: fw('bluete', 'Löwenzahn', { castHeal: 0.04 }, { med: 1, count: 'max', short: 'Löwen\u00ADzahn',
      txt(s) { return `jede Fähigkeit heilt alle Träger|um ${pct(this.fx.castHeal * s)} ihres Lebens`; }, kurz(s) { return `je Fähigkeit: Träger +${pct(this.fx.castHeal * s)} Leben`; }, step(s) { return pct(this.fx.castHeal * s); } }, 'Einmal pusten, und alles wird gut.'),
    f_bienenkorb: fw('bluete', 'Bienenkorb', { bees: 0.4 }, { med: 1, count: 'max', short: 'Bienen\u00ADkorb',
      txt(s) { return `jede Heilung schickt Bienen los:|${pct(this.fx.bees * s)} davon als Schaden`; }, kurz(s) { return `Heilung schickt Bienen: ${pct(this.fx.bees * s)}`; }, step(s) { return pct(this.fx.bees * s); } }, 'Fleißig, pünktlich und leicht reizbar.'),
    f_wachssiegel: fw('bluete', 'Wachssiegel', { over: 1 }, { med: 1, count: 'max', short: 'Wachs\u00ADsiegel', note: `Hält höchstens ${pct(AG.FIND.WAX)} des Lebens.`,
      txt(s) { return `Heilung über das volle Leben hinaus|wird zu ${pct(this.fx.over * s)} ein Schild`; }, kurz(s) { return `zu viel Heilung: ${pct(this.fx.over * s)} Schild`; }, step(s) { return pct(this.fx.over * s); } }, 'Hält Briefe zu. Und Wunden.'),
    f_bernsteintropfen: fg('bluete', 'Bernsteintropfen', { rise: 0.3 }, { med: 1, word: 'Steht wieder auf', short: 'Bernstein\u00ADtropfen', kin: 0.2, wahl: 'Wer fallen würde, steht einmal je Kampf wieder auf, besser neben Verwandten.',
      txt() { return `wer fallen würde, steht einmal auf, mit|${pct(this.fx.rise)} Leben, je Verwandtem +${pct(this.kin)}`; }, kurz() { return `steht mit ${pct(this.fx.rise)} Leben wieder auf`; }, alb() { return 'steht einmal je Kampf wieder auf'; } }, 'Darin schläft ein zweiter Atemzug.'),
    /* Mond */
    f_mondsplitter: fw('mond', 'Mondsplitter', { mana: [30, 45, 60], cast: [30, 45, 60] }, { fits: ['dolch'], to: 'mondsichel',
      txt(s) { return `+${rd(this.fx.mana[s - 1])} Mana zu Kampfbeginn|und nach jeder Fähigkeit`; }, kurz(s) { return `+${rd(this.fx.mana[s - 1])} Mana, auch je Fähigkeit`; }, alb(s) { return `+${rd(this.fx.mana[s - 1])} Mana am Start und je Fähigkeit`; }, step(s) { return `+${rd(this.fx.mana[s - 1])}`; } }, 'Fällt nur in klaren Nächten vom Himmel.'),
    f_gluehglas:    fw('mond', 'Glühwürmchen\u00ADglas', { spdP: 0.5 }, Object.assign({ fits: ['zauberstab'], to: 'gluehstab', short: 'Glühwürm\u00ADchenglas' }, val('spdP', 'Tempo')), 'Wer es schüttelt, hat es eilig.'),
    f_waechterauge: fw('mond', 'Wächterauge', { ward: 1, wardUp: [0.5, 0.5, 0.5] }, { med: 1, word: 'Abgewehrt', short: 'Wächter\u00ADauge', note: 'Zählt in jedem Kampf von vorn.',
      txt(s) { return `wehrt ${s > 1 ? (s === 2 ? 'zwei' : 'drei') + ' Großangriffe' : 'den ersten Großangriff'} auf Träger ab,|${s > 1 ? 'je ' : 'dann '}Schild für alle: ${pct(this.fx.wardUp[0])} des Lebens`; },
      kurz(s) { return `wehrt ${s} Großangriff${s > 1 ? 'e' : ''} ab, Schild für alle`; },
      step(s) { return String(s); } }, 'Es blinzelt nie. Wer hier wen bewacht, bleibt offen.'),
    f_irrlicht: fw('mond', 'Irrlicht', { wisp: 5 }, { med: 1, count: 'max', txt(s) { return `jede Fähigkeit trifft drei Gegner|zusätzlich mit ${pct(this.fx.wisp * s)} Angriff`; }, kurz(s) { return `je Fähigkeit: 3 Gegner, ${pct(this.fx.wisp * s)}`; }, step(s) { return pct(this.fx.wisp * s); } }, 'Folge ihm nicht. Lass es vorgehen.'),
    f_morgentau: fw('mond', 'Morgentau', { dew: 35 }, { med: 1, count: 'max', short: 'Morgen\u00ADtau',
      txt(s) { return `jede Fähigkeit gibt den anderen|Trägern ${rd(this.fx.dew * s)} Mana`; }, kurz(s) { return `je Fähigkeit: andere +${rd(this.fx.dew * s)} Mana`; }, step(s) { return `+${rd(this.fx.dew * s)}`; } }, 'Gesammelt, bevor die Sonne ihn fand.'),
    f_vollmond: fg('mond', 'Vollmond', { full: 1 }, { med: 1, count: 'max', wahl: 'Fähigkeiten seiner Träger wirken zweimal hintereinander.',
      txt() { return this.fx.full > 1 ? `Fähigkeiten wirken zweimal,|beim zweiten Mal ${pct(this.fx.full - 1)} stärker` : 'Fähigkeiten seiner Träger|wirken zweimal'; }, kurz() { return 'Fähigkeiten wirken zweimal'; } }, 'Alles ist heute ein bisschen mehr.'),
    /* Pilz */
    f_leuchtpilz:   fw('pilz', 'Leuchtpilz', { regen: 0.01 }, { fits: ['stab'], to: 'pilzstab',
      txt(s) { return `heilt ${pct(this.fx.regen * s)} Leben je Sekunde`; }, step(s) { return pct(this.fx.regen * s); } }, 'Sein Licht heilt kleine Kratzer. Essen sollte man ihn nicht.'),
    f_fliegenpilz: fw('pilz', 'Fliegenpilz', { poi: 0.11 }, { med: 1, count: 'max', short: 'Fliegen\u00ADpilz', note: GIFT,
      txt(s) { return `Treffer vergiften:|${pct(this.fx.poi * s)} Angriff je Sekunde`; }, kurz(s) { return `Treffer vergiften: ${pct(this.fx.poi * s)} je Sekunde`; }, step(s) { return pct(this.fx.poi * s); } }, 'Schön anzusehen. Mehr bitte nicht.'),
    f_nebelmorchel: fw('pilz', 'Nebelmorchel', { poiCast: 0.15 }, { med: 1, count: 'max', short: 'Nebel\u00ADmorchel', note: GIFT,
      txt(s) { return `jede Fähigkeit vergiftet alle Gegner:|${pct(this.fx.poiCast * s)} Angriff je Sekunde`; }, kurz(s) { return `Fähigkeiten vergiften alle: ${pct(this.fx.poiCast * s)}`; }, step(s) { return pct(this.fx.poiCast * s); } }, 'Wer sie sucht, findet nur Nebel.'),
    f_sporenbeutel: fw('pilz', 'Sporenbeutel', { spread: [0.6, 0.9, 1.2] }, { med: 1, count: 'max', short: 'Sporen\u00ADbeutel',
      txt(s) { return `fällt ein vergifteter Gegner, springt|${pct(this.fx.spread[s - 1])} seines Gifts auf zwei andere`; }, kurz(s) { return `${pct(this.fx.spread[s - 1])} Gift springt auf zwei andere`; }, step(s) { return pct(this.fx.spread[s - 1]); } }, 'Einmal drücken, dann schnell weg.'),
    f_hexenroehrling: fw('pilz', 'Hexenröhrling', { poiHeal: 0.5 }, { med: 1, count: 'max', short: 'Hexen\u00ADröhrling', note: 'Höchstens 3\u00a0% Leben je Sekunde und Stern.',
      txt(s) { return `Gift heilt seine Träger|um ${pct(this.fx.poiHeal * s)} des Schadens`; }, kurz(s) { return `Gift heilt: ${pct(this.fx.poiHeal * s)} des Schadens`; }, step(s) { return pct(this.fx.poiHeal * s); } }, 'Die Hexe schwört darauf. Sie ist dreihundert.'),
    f_kroetenkrone: fg('pilz', 'Krötenkrone', { crown: 1 }, { short: 'Kröten\u00ADkrone', med: 1, count: 'max', wahl: 'Gift ihrer Träger zählt doppelt.',
      txt() { return this.fx.crown > 1 ? `Gift ihrer Träger ist|${pct(this.fx.crown)} stärker` : 'Gift ihrer Träger|zählt doppelt'; }, kurz() { return this.fx.crown > 1 ? `Gift ist ${pct(this.fx.crown)} stärker` : 'Gift zählt doppelt'; } }, 'Geküsst wurde sie nie. Sie hat es überlebt.'),
    /* ohne Familie */
    f_feenstaub: fg('', 'Feenstaub', { lift: 1 }, { wahl: 'Fundstücke, die er berührt, zählen einen Stern höher.',
      txt() { return 'Fundstücke, die er berührt,|zählen einen Stern höher'; }, kurz() { return 'hebt Fundstücke um einen Stern'; }, alb() { return 'berührte Fundstücke zählen einen Stern höher'; } }, 'Eine Prise macht aus Gut noch Besser.')
  };
  /* Der Schatz der Kristallgrotte */
  const kg = (name, at, fx, o, desc) => mk(name, at, fx, Object.assign({ gb: 1 }, o), desc), kr = (name, at, fx, o, desc) => kg(name, at, fx, Object.assign({ kri: 1, med: 1, count: 'max' }, o), desc);
  const kp = (name, fx, o, desc) => kg(name, 14, fx, Object.assign({ glanz: 1, pick: 1, price: 0, note: 'Je Expedition wählst du eins.' }, o), desc);
  const mal = ['', 'zweimal', 'dreimal'];
  Object.assign(AG.FINDS, {
    f_quarzsplitter: kg('Quarzsplitter', 11, { amp: 0.7 }, { fits: ['zauberstab'], to: 'kristallstab', short: 'Quarz\u00ADsplitter',
      txt(s) { return `Fähigkeiten wirken ${pct(this.fx.amp * s)} stärker`; }, alb(s) { return `Fähigkeiten ${pct(this.fx.amp * s)} stärker`; }, step(s) { return pct(this.fx.amp * s); } }, 'Er summt leise mit, wenn jemand zaubert.'),
    f_grubenhacke:  kg('Grubenhacke', 11, { pierce: [0.5, 0.8, 1] }, { fits: ['schwert', 'axt'], to: 'heldenklinge', short: 'Gruben\u00ADhacke',
      txt(s) { return `Treffer ignorieren ${pct(this.fx.pierce[s - 1])} der Rüstung`; }, alb(s) { return `ignoriert ${pct(this.fx.pierce[s - 1])} der Rüstung`; }, step(s) { return pct(this.fx.pierce[s - 1]); } }, 'Was Fels spaltet, spaltet auch Rüstungen.'),
    f_tropfstein:   kg('Tropfstein', 11, { hpP: 0.2 }, Object.assign({ fits: ['hammer'], to: 'klanhammer', short: 'Tropf\u00ADstein' }, val('hpP', 'Leben')), 'Tausend Jahre Geduld in Form eines Zapfens.'),
    f_katzengold:   kg('Katzengold', 11, { crit: 0.3, critDmg: 0.5 }, { fits: ['dolch'], to: 'mondsichel', short: 'Katzen\u00ADgold',
      txt(s) { return `+${pct(this.fx.crit * s)} Krit, kritische Treffer|richten ${pct(this.fx.critDmg * s)} mehr an`; }, kurz(s) { return `+${pct(this.fx.crit * s)} Krit, Krits +${pct(this.fx.critDmg * s)}`; },
      alb(s) { return `+${pct(this.fx.crit * s)} Krit, Krits +${pct(this.fx.critDmg * s)}`; }, step(s) { return s > 2 ? 'dreifach' : 'doppelt'; } }, 'Glänzt wie Gold und kratzt wie eine Katze.'),
    f_geode:        kg('Geode', 11, { startShield: 1 }, { fits: ['schild'], to: 'rindenschild',
      txt(s) { return `zu Kampfbeginn ein Schild:|${pct(this.fx.startShield * s)} des Lebens`; }, kurz(s) { return `Startschild: ${pct(this.fx.startShield * s)} des Lebens`; }, step(s) { return pct(this.fx.startShield * s); } }, 'Außen ein Stein. Innen ein kleiner Himmel.'),
    f_spinnenseide: kg('Spinnenseide', 11, { slow: [0.3, 0.45, 0.6] }, { fits: ['bogen'], to: 'eschenbogen', short: 'Spinnen\u00ADseide',
      txt(s) { return `Treffer bremsen das Ziel um ${pct(this.fx.slow[s - 1])}`; }, step(s) { return pct(this.fx.slow[s - 1]); } }, 'Reißt nie. Fragt die Fliegen.'),
    f_blitzkristall: kr('Blitzkristall', 14, { zap: 5 }, { short: 'Blitz\u00ADkristall',
      txt(s) { return `trifft zwei Gegner mit ${pct(this.fx.zap * s)} Angriff`; }, kurz(s) { return `trifft zwei Gegner mit ${pct(this.fx.zap * s)}`; }, step(s) { return pct(this.fx.zap * s); } }, 'Wer ihn reibt, dem stehen die Haare zu Berge.'),
    f_bergkristall: kr('Bergkristall', 14, { kshield: 0.2 }, { short: 'Berg\u00ADkristall',
      txt(s) { return `gibt einen Schild: ${pct(this.fx.kshield * s)} des Lebens`; }, kurz(s) { return `Schild: ${pct(this.fx.kshield * s)} des Lebens`; }, alb(s) { return `Schild: ${pct(this.fx.kshield * s)} des Lebens`; }, step(s) { return pct(this.fx.kshield * s); } }, 'Klar wie Quellwasser und genauso stur wie der Berg.'),
    f_rosenquarz:   kr('Rosenquarz', 14, { kheal: 0.2 }, { short: 'Rosen\u00ADquarz',
      txt(s) { return `heilt ${pct(this.fx.kheal * s)} des Lebens`; }, step(s) { return pct(this.fx.kheal * s); } }, 'Warm wie eine Hand, die man lange hält.'),
    f_saphir:       kr('Saphir', 15, { kmana: 60 }, { txt(s) { return `gibt +${this.fx.kmana * s} Mana`; }, step(s) { return `+${this.fx.kmana * s}`; } }, 'Darin schläft ein ganzer Bergsee.'),
    f_sonnenstein:  kr('Sonnenstein', 15, { khaste: 2.5 }, { short: 'Sonnen\u00ADstein',
      txt(s) { return `gibt ${AG.FIND.SUN_T} Sekunden +${pct(this.fx.khaste * s)} Tempo`; }, kurz(s) { return `${AG.FIND.SUN_T} Sekunden +${pct(this.fx.khaste * s)} Tempo`; }, alb(s) { return `${AG.FIND.SUN_T} Sekunden +${pct(this.fx.khaste * s)} Tempo`; }, step(s) { return `+${pct(this.fx.khaste * s)}`; } }, 'Hat den Sommer gespeichert, für alle Fälle.'),
    f_eiskristall:  kr('Eiskristall', 16, { kice: [1.5, 2.2, 3] }, { short: 'Eis\u00ADkristall', word: 'Eingefroren', note: 'Wer auftaut, ist kurz geschützt.',
      txt(s) { return `friert einen Gegner ${zahl(this.fx.kice[s - 1])} Sekunden ein`; }, alb(s) { return `friert einen Gegner ${zahl(this.fx.kice[s - 1])} s ein`; }, step(s) { return `${zahl(this.fx.kice[s - 1])}${'\u00a0'}s`; } }, 'Schmilzt nicht einmal am Lagerfeuer.'),
    f_echokristall: kr('Echokristall', 17, { kecho: 1 }, { short: 'Echo\u00ADkristall',
      txt(s) { return `löst goldene Sternfelder ${s > 1 ? mal[s - 1] : 'sofort'} aus`; }, alb() { return 'löst Sternfelder sofort aus'; }, step(s) { return mal[s - 1]; } }, 'Sagt alles zweimal. Alles zweimal.'),
    f_stimmgabel:   kg('Stimmgabel', 16, { fork: 1 }, { short: 'Stimm\u00ADgabel', note: 'Wirkt auf Kristalle, nicht auf Helden.',
      txt(s) { return s > 1 ? `zählt für berührte Kristalle|wie ${s === 2 ? 'zwei' : 'drei'} goldene Sterne` : 'zählt für berührte Kristalle|wie ein goldener Stern'; },
      kurz(s) { return `spart Kristallen ${s > 1 ? s + ' Sekunden' : 'eine Sekunde'}`; }, alb() { return 'zählt wie ein goldener Stern'; }, step(s) { return s === 2 ? 'zwei' : 'drei'; } }, 'Trifft immer den richtigen Ton.'),
    f_klangschale:  kg('Klangschale', 17, { tone: 0.2 }, { med: 1, count: 'max', short: 'Klang\u00ADschale', note: 'Wächst bis zum Ende des Kampfes.',
      txt(s) { return `jede Entladung: +${pct(this.fx.tone * s)} Angriff|bis zum Ende des Kampfes`; }, kurz(s) { return `je Entladung +${pct(this.fx.tone * s)} Angriff`; }, step(s) { return `+${pct(this.fx.tone * s)}`; } }, 'Ein Ton, der einfach nicht aufhören will.'),
    f_kristallkugel: kg('Kristallkugel', 17, { orb: 2 }, { short: 'Kristall\u00ADkugel', note: 'Für die Kristalle ihrer Träger.',
      txt(s) { return `jede Fähigkeit lädt die Kristalle|ihres Trägers ${this.fx.orb * s} Sekunden weiter auf`; }, kurz(s) { return `je Fähigkeit: Kristalle ${this.fx.orb * s}${'\u00a0'}s weiter`; }, step(s) { return `${this.fx.orb * s}${'\u00a0'}s`; } }, 'Zeigt die Zukunft. Meistens Nebel.'),
    /* Glanzstücke zur Wahl. wahl = der Satz im Wahl-Fenster */
    f_prisma:       kp('Prisma', { prism: 1 }, { wahl: 'Kristalle, die es berührt, entladen sich doppelt.', miss: 'Es berührt keinen Kristall', idle: 'kein Kristall daneben.',
      txt() { return 'Kristalle, die es berührt,|entladen sich doppelt'; }, kurz() { return 'Kristalle entladen sich doppelt'; }, alb() { return 'berührte Kristalle entladen sich doppelt'; } }, 'Aus einem Strahl macht es sieben.'),
    f_wunschstern:  kp('Wunschstern', { wish: 1 }, { short: 'Wunsch\u00ADstern', wahl: 'Stücke, die er berührt, haben nur goldene Sterne.', miss: 'Er berührt keine Sternmarke', idle: 'keine Sternmarke daneben.',
      txt() { return 'Stücke, die er berührt,|haben nur goldene Sterne'; }, kurz() { return 'macht Sternmarken golden'; }, alb() { return 'berührte Stücke haben nur goldene Sterne'; } }, 'Wer sich etwas wünscht, sollte gut packen.'),
    f_kristallharfe: kp('Kristallharfe', { harp: 1 }, { short: 'Kristall\u00ADharfe', med: 1, count: 'max', wahl: 'Nach jeder Fähigkeit entladen sich die Kristalle ihres Trägers.', rule: 'Höchstens alle 3 Sekunden.',
      txt() { return 'nach jeder Fähigkeit entladen sich|die Kristalle ihres Trägers'; }, kurz() { return 'je Fähigkeit: Kristalle entladen'; }, alb() { return 'je Fähigkeit entladen sich die Kristalle'; } }, 'Spielt sich von allein, wenn Magie in der Luft liegt.'),
    f_diamantherz:  kp('Diamantherz', { hold: 1 }, { short: 'Diamant\u00ADherz', wahl: 'Schilde seiner Träger halten doppelt so viel aus.',
      txt() { return 'Schilde halten doppelt so viel aus'; }, alb() { return 'Schilde halten doppelt so viel aus'; } }, 'Hart im Nehmen, weich im Kern.')
  });
  /* Rezepte (AG.unl('rezepte')): Zwei verschiedene Fundstücke mit gleich vielen Sternen ergeben ein neues, das beides kann und nur
     ein Feld braucht. mix = die beiden Teile. Ein Rezept-Fundstück liegt nie im Laden aus; sein Preis ist, was die Teile gekostet haben.
     Es ist eine eigene Sorte: Ein Held kann es zusätzlich zu seinen Teilen haben. Zwei gleiche verschmelzen wie alle anderen.
     In der Kristallgrotte ist jedes Rezept-Fundstück selbst ein Kristall. */
  const fams = mix => { const f = [...new Set(mix.flatMap(id => AG.FINDS[id].fam || []))]; return f.length ? { fam: f } : null; };
  const mx = (name, mix, o, desc) => mk(name, Math.max(14, ...mix.map(id => AG.FINDS[id].at)), Object.assign({}, ...mix.map(id => AG.FINDS[id].fx)), Object.assign({ mix, price: mix.reduce((a, id) => a + AG.FINDS[id].price, 0) }, fams(mix), o), desc);
  Object.assign(AG.FINDS, {
    f_reisszahn:   mx('Reißzahn', ['f_wetzstein', 'f_wolfsfaehrte'], { note: 'Zählt jeden Helden, den er stärkt.',
      txt(s) { return `+${pct(this.fx.atkP * s)} Angriff, dazu|+${pct(this.fx.pack * s)} je Held, den er stärkt`; }, kurz(s) { return `+${pct(this.fx.atkP * s)} Angriff, +${pct(this.fx.pack * s)} je Held`; } }, 'Beißt auch ohne Wolf.'),
    f_dornenrinde: mx('Dornenrinde', ['f_rindenstueck', 'f_dornenranke'], { short: 'Dornen\u00ADrinde', note: 'Trifft jeden, der ihre Träger verletzt.',
      txt(s) { return `+${rd(this.fx.def * s)} Rüstung und wirft ${pct(this.fx.thorns * s)}|des erlittenen Schadens zurück`; }, kurz(s) { return `+${rd(this.fx.def * s)} Rüstung, wirft ${pct(this.fx.thorns * s)} zurück`; } }, 'Rüstung mit eigener Meinung.'),
    f_honigpilz:   mx('Honigpilz', ['f_leuchtpilz', 'f_honigwabe'], { note: 'Stärkt auch seine eigene Heilung.',
      txt(s) { return `heilt ${pct(this.fx.regen * s)} Leben je Sekunde,|Heilung wirkt ${pct(this.fx.healUp * s)} stärker`; }, kurz(s) { return `heilt ${pct(this.fx.regen * s)}/s, Heilung +${pct(this.fx.healUp * s)}`; } }, 'Den darf man sogar essen.'),
    f_mondlaterne: mx('Mondlaterne', ['f_mondsplitter', 'f_gluehglas'], { short: 'Mond\u00ADlaterne', note: 'Mana zu Kampfbeginn und nach jeder Fähigkeit.',
      txt(s) { return `+${rd(this.fx.mana[s - 1])} Mana am Start und je Fähigkeit,|+${pct(this.fx.spdP * s)} Tempo`; }, kurz(s) { return `+${rd(this.fx.mana[s - 1])} Mana, +${pct(this.fx.spdP * s)} Tempo`; } }, 'Leuchtet, wo der Mond nicht hinkommt.'),
    /* Brücken: Sie gehören zu zwei Familien und sind mit beiden verwandt */
    f_giftpfeil:   mx('Giftpfeil', ['f_eschenzweig', 'f_fliegenpilz'], { short: 'Gift\u00ADpfeil', med: 1, count: 'max', note: GIFT,
      txt(s) { return `+${pct(this.fx.crit * s)} Krit, Treffer vergiften:|${pct(this.fx.poi * s)} Angriff je Sekunde`; }, kurz(s) { return `+${pct(this.fx.crit * s)} Krit, Gift ${pct(this.fx.poi * s)}/s`; } }, 'Leise, spitz und nicht sehr nett.'),
    f_stachelwabe: mx('Stachelwabe', ['f_dornenranke', 'f_bienenkorb'], { short: 'Stachel\u00ADwabe', med: 1, count: 'max', note: 'Bienen fliegen bei jeder Heilung.',
      txt(s) { return `wirft ${pct(this.fx.thorns * s)} des Schadens zurück,|Heilung schickt Bienen: ${pct(this.fx.bees * s)}`; }, kurz(s) { return `wirft ${pct(this.fx.thorns * s)} zurück, Bienen ${pct(this.fx.bees * s)}`; } }, 'Süß von innen. Nur von innen.'),
    f_sternenhorn: mx('Sternenhorn', ['f_jagdhorn', 'f_morgentau'], { short: 'Sternen\u00ADhorn', med: 1, count: 'max', note: 'Tempo zu Kampfbeginn und je besiegtem Gegner.',
      txt(s) { return `${AG.FIND.HORN_T} Sekunden +${pct(this.fx.horn * s)} Tempo, jede Fähigkeit:|andere Träger +${rd(this.fx.dew * s)} Mana`; }, kurz(s) { return `+${pct(this.fx.horn * s)} Tempo, andere +${rd(this.fx.dew * s)} Mana`; } }, 'Ruft die Sterne. Manchmal antworten sie.')
  });
  const kx = (name, mix, o, desc) => mx(name, mix, Object.assign({ gb: 1, kri: 1, med: 1, count: 'max' }, o), desc);
  Object.assign(AG.FINDS, {
    f_frostblitz:   kx('Frostblitz', ['f_blitzkristall', 'f_eiskristall'], { short: 'Frost\u00ADblitz', word: 'Eingefroren', note: 'Wer auftaut, ist kurz geschützt.',
      txt(s) { return `trifft zwei Gegner mit ${pct(this.fx.zap * s)} Angriff|und friert einen ${zahl(this.fx.kice[s - 1])}\u00a0Sekunden ein`; }, kurz(s) { return `trifft zwei mit ${pct(this.fx.zap * s)}, friert ${zahl(this.fx.kice[s - 1])}\u00a0s ein`; } }, 'Erst der Knall, dann die Stille.'),
    f_lebenskristall: kx('Lebenskristall', ['f_bergkristall', 'f_rosenquarz'], { short: 'Lebens\u00ADkristall',
      txt(s) { return `Schild und Heilung:|je ${pct(this.fx.kheal * s)} des Lebens`; }, kurz(s) { return `Schild und Heilung: je ${pct(this.fx.kheal * s)}`; } }, 'Schlägt leise, wenn man ihn ans Ohr hält.'),
    f_sternsaphir:  kx('Sternsaphir', ['f_saphir', 'f_quarzsplitter'], { short: 'Stern\u00ADsaphir',
      txt(s) { return `gibt +${this.fx.kmana * s} Mana, Fähigkeiten|wirken ${pct(this.fx.amp * s)} stärker`; }, kurz(s) { return `+${this.fx.kmana * s} Mana, Fähigkeiten +${pct(this.fx.amp * s)}`; } }, 'Darin ist immer Nacht, und immer klar.'),
    f_singkristall: kx('Singkristall', ['f_echokristall', 'f_stimmgabel'], { short: 'Sing\u00ADkristall',
      txt(s) { return `löst goldene Sternfelder ${s > 1 ? mal[s - 1] : 'sofort'} aus,|lädt sich und Kristalle daneben ${s}\u00a0s schneller`; }, kurz(s) { return `löst Sternfelder ${s > 1 ? mal[s - 1] : 'sofort'} aus, Kristalle −${s}\u00a0s`; } }, 'Kennt nur ein Lied, aber das kann er.')
  });
  for (const k in AG.FINDS) AG.FINDS[k].icon = 'itm-' + k;
  /* Was die beiden Sorten a und b zusammen ergeben (egal in welcher Reihenfolge), sonst null */
  AG.MIXES = Object.keys(AG.FINDS).filter(k => AG.FINDS[k].mix);
  AG.mixOf = (a, b) => AG.MIXES.find(k => { const m = AG.FINDS[k].mix; return (m[0] === a && m[1] === b) || (m[0] === b && m[1] === a); }) || null;
  /* Sterne eines Fundstücks, wie sie zählen (Glanzstücke haben keine) */
  const stars = f => AG.FINDS[f.id].glanz ? 1 : Math.max(1, Math.min(AG.FIND.MAX, f.s || 1));
  /* Was ein Fundstück einem Helden bringt. f = { id, s, n, gr }: s = Sterne, n = wie viele Helden es stärkt (Wolfsfährte),
     gr = Wachstum in Prozent (Keimling) → { Wirkung: Wert } (Stimmgabel, Feenstaub, Prisma und Wunschstern: leer, sie stärken keinen Helden) */
  AG.findFx = f => {
    const F = AG.FINDS[f.id], fx = F.fx, s = stars(f), e = {}, m = 1 + AG.REL * (f.v || 0), add = (k, v) => { e[k] = (e[k] || 0) + v * (AG.FIND.WHOLE.includes(k) ? 1 : m); };
    for (const k in fx) {
      if (k === 'pack') add('atkP', fx.pack * s * Math.max(1, f.n || 1));
      else if (k === 'grow') { add('atkP', (f.gr || 0) / 100); add('hpP', (f.gr || 0) / 100); }
      else if (F.kin) add(k, (fx[k] + F.kin * (f.v || 0)) / m);
      else if (!AG.FIND.HELP.includes(k)) add(k, lv(fx[k], s));
    }
    return e;
  };
  /* Alle wie viel Sekunden entlädt sich ein Kristall der Sorte id mit s Sternen, wenn gold goldene Sterne an den berührten Stücken liegen?
     Der Singkristall beschleunigt sich selbst wie die Kristalle daneben. */
  AG.krSec = (id, gold, s) => Math.max(AG.FIND.K.min, AG.FIND.K.base - (gold || 0) - (AG.FINDS[id].fx.fork ? s || 1 : 0));
  /* Jede Sorte zählt je Held einmal – die stärkste: meiste Sterne, bei der Wolfsfährte der höchste Wert, beim Keimling das meiste Wachstum,
     bei Kristallen mit gleich vielen Sternen der schnellere (neben dem Prisma, x2, zählt jede Entladung doppelt) */
  AG.findRank = f => { const F = AG.FINDS[f.id], fx = F.fx, s = stars(f) * (1 + AG.REL * (f.v || 0)); if (F.kri) return s * (f.x2 ? 2 : 1) + (20 - (f.e || AG.krSec(f.id, 0, s))) / 100; return fx.pack ? s * ((fx.atkP || 0) / fx.pack + Math.max(1, f.n || 1)) : fx.grow ? (f.gr || 0) + s / 100 : s; };
  AG.findBest = list => { const by = {}; list.forEach(f => { if (!by[f.id] || AG.findRank(f) > AG.findRank(by[f.id])) by[f.id] = f; }); return list.filter(f => by[f.id] === f); };
  /* Wirkung in Worten. f = Sorte (dann mit einem Stern) oder { id, s, n, gr } mit dem Stand im Rucksack:
     Wolfsfährte und Keimling nennen dann ihren Wert von jetzt. Ohne mode: ausführlich, „|“ ist der erlaubte Zeilenumbruch.
     mode true: ausführlich in einer Zeile. mode 'kurz': die knappe Fassung für enge Zeilen (Verschmelzen, Fassung, Kampf). */
  /* Fundstück mit v berührten Verwandten: dieselbe Sorte, aber mit den Zahlen, die dann gelten */
  const withKin = (F, v) => { if (!v) return F; const m = 1 + AG.REL * v, fx = {}, up = (k, x) => AG.FIND.WHOLE.includes(k) ? x : F.kin ? x + F.kin * v : x * m;
    for (const k in F.fx) fx[k] = Array.isArray(F.fx[k]) ? F.fx[k].map(x => up(k, x)) : up(k, F.fx[k]); return Object.assign(Object.create(F), { fx }); };
  /* Fundstück f = { id, v } mit den Zahlen, die neben v Verwandten gelten (für die Info-Fenster, js/info.js) */
  AG.findAt = f => withKin(AG.FINDS[f.id], f.v);
  AG.findText = (f, mode) => {
    const o = typeof f === 'string' ? { id: f } : f, F = withKin(AG.FINDS[o.id], o.v), s = stars(o), kurz = mode === 'kurz', gr = (o.gr || 0) * (1 + AG.REL * (o.v || 0));
    if (F.fx.pack && o.n) return `+${pct(((F.fx.atkP || 0) + F.fx.pack * o.n) * s)} Angriff`;
    if (F.fx.grow && o.gr != null) return kurz ? `+${zahl(gr)}\u00a0%, wächst +${zahl(F.fx.grow * s)}\u00a0% je Sieg` : `+${zahl(gr)}\u00a0% Angriff und Leben`;
    const t = kurz && F.kurz ? F.kurz(s) : F.txt(s);
    return mode ? t.replace(/\|/g, ' ') : t;
  };
  /* Die Werte-Anteile einer Liste von Fundstücken (für Summenzeilen): [{ t }] */
  AG.findSum = finds => {
    const sum = {}; AG.findBest(finds).forEach(f => { const e = AG.findFx(f); for (const k in e) sum[k] = (sum[k] || 0) + e[k]; });
    return sum;
  };
  AG.findStars = stars;
  AG.starStr = s => '★'.repeat(s);
}
/* Werte mehrerer Stücke ([{ id, p | plus }]) und Fundstücke ([{ id, s, n, gr }]) zusammengezählt, als Teile einer Zeile: [{ t, neg }] */
AG.sumParts = (items, finds) => {
  const L = AG.Screens.loot, sum = {}, F = AG.findSum(finds || []), pc = v => `${Math.round(v * 100)}\u00a0%`;
  items.forEach(g => { const IS = AG.itemStats({ id: g.id, plus: g.p || g.plus || 0 }); for (const k in IS) sum[k] = (sum[k] || 0) + IS[k]; });
  ['def', 'crit', 'mana', 'regen'].forEach(k => { if (F[k]) sum[k] = (sum[k] || 0) + F[k]; });
  const out = L.ORDER.filter(k => sum[k]).map(k => ({ t: `${L.fmt(k, sum[k])} ${AG.STATS[k].name}`, neg: sum[k] < 0 }));
  if (F.hpP) out.push({ t: `+${pc(F.hpP)} Leben` });
  if (F.atkP) out.push({ t: `+${pc(F.atkP)} Angriff` });
  if (F.spdP) out.push({ t: `+${pc(F.spdP)} Tempo` });
  return out;
};
/* Wie heißt die Sorte von Fundstück id (Fundstück, Kristall, Glanzstück) und welche Klasse trägt sie in der Anzeige? */
AG.findKind = id => { const F = AG.FINDS[id]; return F.glanz ? AG.FIND.gname : F.kri ? AG.FIND.kname : AG.FIND.name; };
/* Ist die Sorte id schon zu haben? Waldfunde, sobald ihre Familie frei ist (ein Rezept: alle Familien seiner Teile), Glanzstücke mit der
   Glanzstück-Wahl, die Schätze der anderen Gebiete ab ihrer Stufe (at) */
AG.findOpen = id => { const F = AG.FINDS[id]; if (F.mix) return AG.unl('rezepte') && F.mix.every(AG.findOpen); if (F.pick && !AG.unl('glanzwahl')) return false;
  return F.fam ? F.fam.every(f => AG.unl(AG.FAMS[f].un)) : F.at <= AG.Save.state.path.reached; };
/* Womit ist die Sorte id verwandt? Ihre Familien; die Schätze ohne Familien kennen zwei Gruppen: alles rund um Kristalle und der Rest */
AG.kinGroup = id => { const F = AG.FINDS[id]; return F.fam || (F.gb ? [F.kri || ['fork', 'tone', 'orb', 'prism', 'harp'].some(k => F.fx[k]) ? 'kristall' : 'fels'] : []); };
/* Farbe eines Fundstücks: die seiner Familie (bei zweien die erste) */
AG.famOf = id => { const F = AG.FINDS[id]; return F && F.fam ? AG.FAMS[F.fam[0]] : null; };
/* Alle Familien von Fundstück id (leer: keine) und ihre Schilder: Zeichen und Name in der Farbe der Familie; bare: nur das Zeichen */
AG.famsOf = id => (AG.FINDS[id] && AG.FINDS[id].fam) || [];
/* Farben eines Waldfunds für die Anzeige (sonst leer): --bg/--bg2 heller Grund (bei zweien läuft er von einer Familie zur anderen), --fc Farbe der (ersten) Familie */
AG.famVars = id => { const f = AG.famsOf(id).map(x => AG.FAMS[x]); return f.length ? `--bg:${f[0].bg};--bg2:${f[f.length - 1].bg};--fc:${f[0].col}` : ''; };
/* Woher es kommt, in Worten: „Familie Jagd“, „Jagd und Pilz“, „Kristall“, „Glanzstück“ */
AG.famText = id => { const f = AG.famsOf(id).map(x => AG.FAMS[x].name); return AG.FINDS[id].glanz || !f.length ? AG.findKind(id) : f.length > 1 ? f.join(' und ') : 'Familie ' + f[0]; };
AG.famTags = (id, bare) => AG.famsOf(id).map(f => `<i class="fa${bare ? ' bare' : ''}" style="--c:${AG.FAMS[f].col}">${AG.famSvg(f)}${bare ? '' : AG.FAMS[f].name}</i>`).join('');
AG.findCls = id => { const F = AG.FINDS[id]; return F.glanz ? 'gl' : F.kri ? 'kri' : ''; };
/* Stück oder Fundstück: Name, Bild, Farbe */
AG.pdef = id => AG.ITEMS[id] || AG.FINDS[id];
AG.pcolor = id => AG.FINDS[id] ? (AG.FINDS[id].glanz ? AG.FIND.gcolor : AG.famOf(id) ? AG.famOf(id).col : AG.FINDS[id].kri ? AG.FIND.kcolor : AG.FIND.color) : AG.RARITY[AG.ITEMS[id].rarity].color;

/* ---------- Expeditionsrucksack ---------- */
/* Form eines Stücks [Breite, Höhe] – hängt nur von der Art ab */
AG.SHAPE = { trinket: [1, 1], helm: [1, 1], boots: [1, 1], armor: [2, 2],
  schwert: [1, 2], dolch: [1, 2], axt: [1, 2], hammer: [1, 2], zauberstab: [1, 2], buch: [1, 1], leuchte: [1, 2],
  stab: [1, 3], bogen: [2, 2], schleuder: [2, 2], schild: [2, 2], zweihammer: [2, 3], zweiaxt: [2, 3] };
AG.shapeOf = (itemId, rot) => { const I = AG.ITEMS[itemId], s = (I && AG.SHAPE[I.type === 'weapon' || I.type === 'offhand' ? I.kind : I.type]) || [1, 1]; return rot ? [s[1], s[0]] : s.slice(); };   // Fundstücke: ein Feld
AG.PACK = {
  /* Größe je Ausbaustufe der Sattlerei [Breite, Höhe] und ab welcher erreichten Stufe sie gebaut werden darf */
  SIZES: [[3, 3], [4, 3], [4, 4], [5, 4], [5, 5]], MIN_STAGE: [1, 4, 7, 12, 18],
  OFFER: 4,                                               // Karten im Angebot
  PRICE: { base: 1, common: 1, rare: 2, epic: 2, legendary: 3 },   // flach gehalten: Auch spät sollen 8 bis 10 Stücke je Expedition möglich sein
  size(lv) { return this.SIZES[Math.max(0, Math.min(this.SIZES.length - 1, lv || 0))]; },
  FIND_AT: 5,                                             // ab dieser Stufe trägt die Mustergruppe Fundstücke (beim Spieler: AG.UNLOCKS)
  FIT_W: 2,                                               // so viel öfter liegt ein Fundstück aus, das zu einem Stück der Gruppe passt
  SIDE: 2,                                                // Plätze der Seitentasche (kommt mit dem Verschmelzen). Gerechnet: Der erste bringt viel, der zweite noch etwas, der dritte nichts mehr.
  KRI_AT: 14,                                             // ab dieser erreichten Stufe: Kristalle (Aufladen)
  OWN_W: 2,                                               // so viel öfter liegt aus, was man schon hat (mit dem Verschmelzen) und was für ein Rezept fehlt
  CHOICE: 3, SKIP: 1,                                     // nach einem Sieg: eins von so vielen Fundstücken · Sternfunken, wenn man keins nimmt (so viel wie zurückgeben)
  /* s: Sterne eines verschmolzenen Fundstücks – darin steckt, was seine Teile gekostet haben */
  /* off: Nachlass auf Fundstücke (Tauschhändlerin); ein Rezept-Fundstück besteht aus zweien */
  price(itemId, s, off) { const F = AG.FINDS[itemId]; return F ? (F.price ? Math.max(1, F.price - (off || 0) * (F.mix ? 2 : 1)) : 0) * Math.pow(2, (s || 1) - 1) : this.PRICE[AG.ITEMS[itemId].rarity] || 1; },
  refund(itemId, s, off) { return Math.ceil(this.price(itemId, s, off) / 2); },  // die Hälfte, aufgerundet: ein Stück für 1 gibt man ohne Verlust zurück
  /* Ausgleich: Helden starten ohne Ausrüstung und packen im Lauf nur einen Teil davon ein. Die Gegner sind deshalb je Gebiet und
     Abschnitt um so viel schwächer, wie eine Gruppe mit typischer Ausrüstung und typischem Rucksack gegenüber „alles wirkt“ verliert.
     Gemessen je Gebiet (nötige Kraft mit Rucksack ÷ nötige Kraft mit voller Ausrüstung, Mittel über alle Kämpfe eines Abschnitts).
     Im Flüsterwald gleicht die Grundausrüstung den kleinen Unterschied aus. Fundstücke (2b) gleicht FIND aus; mit 2c bis 2e (mehr Kraft aus dem Rucksack) neu messen. */
  EASE: [[1, 1, 1], [0.82, 0.9, 0.93], [0.7, 0.78, 0.83], [0.68, 0.76, 0.81], [0.66, 0.71, 0.78], [0.64, 0.69, 0.76], [0.6, 0.65, 0.7]],
  ease(stage, sec) { const e = this.EASE[Math.max(0, Math.min(this.EASE.length - 1, Math.floor(((stage || 1) - 1) / AG.PATH_PER)))]; return e[Math.max(0, Math.min(2, sec || 0))]; },
  /* Zuschlag für die Gebiete, die noch nicht an der Mustergruppe geeicht sind (ab Stufe 21): Segen, Training und Begegnungen machen den
     eigenen Trupp seit 0.9.118 stärker, eins von drei nach jedem Sieg seit 0.9.119 noch einmal, und die Kämpfe dort waren ohnehin leichter als
     auf Stufe 20. Nie im Auftaktkampf, vor dem man noch nichts entscheiden konnte. Drittes Gebiet (erste Zeile): an ganzen Expeditionen der
     Stufen 21 bis 25 gemessen. Danach im selben Verhältnis mitgezogen, damit nichts leichter wird – jedes Gebiet bekommt mit seinem Paket
     eine eigene Eichung. */
  AFTER: [[1.55, 3.4, 4.5], [1.33, 1.96, 2.46]],
  /* Stufe 2 hat noch keine Kampfpläne und wird deshalb nicht geeicht. Bis 0.9.118 verlor dort niemand einen Kampf. Gemessen: Ein guter Packer
     schafft jetzt etwa zwei von drei Expeditionen, ohne Plan etwa eine von dreien. */
  EARLY: { 2: [1.3, 1.7, 2.2] },
  after(stage, sec, step) { if (this.EARLY[stage]) return sec || step ? this.EARLY[stage][sec || 0] : 1; const g = Math.floor((stage - 1) / AG.PATH_PER) - 2; return g < 0 || !(sec || step) ? 1 : this.AFTER[Math.min(g, this.AFTER.length - 1)][Math.max(0, Math.min(2, sec || 0))]; },
  /* Feste Tabelle für Fundstücke, für alle gleich: Um so viel sind die Gegner je Abschnitt stärker, weil eine ordentliche Gruppe
     Fundstücke packt. Flüsterwald: 1 – dort sind die Kämpfe an der Mustergruppe geeicht, die ihre Fundstücke schon trägt (AG.MUSTER).
     Ab der Kristallgrotte: gemessen mit echten Kämpfen an zwei Spielern – einer packt erst alle Ausrüstung und Fundstücke vom
     Rest (+0 / +1 / +2 %), einer immer das, was je Sternfunke am meisten Kampfkraft bringt (+2 / +12 / +21 %); genommen ist die
     Mitte. Wer Fundstücke klug legt, ist den Gegnern damit deutlich voraus, wer sie liegen lässt, hat es schwerer.
     Die Probe für die Einschätzung auf der Gebietskarte rechnet den Wert der Gruppe wieder zu (fight.fm). */
  FIND: [[1, 1, 1], [1.01, 1.06, 1.1]],
  finds(stage, sec) { if ((stage || 1) < this.FIND_AT) return 1;
    return this.FIND[Math.max(0, Math.min(this.FIND.length - 1, Math.floor((stage - 1) / AG.PATH_PER)))][Math.max(0, Math.min(2, sec || 0))]; },
  /* Fester Aufschlag für Sternfelder (ab Stufe AG.STAR.AT): Um so viel stärker macht sich eine ordentliche Gruppe mit ihnen, je Gebiet
     und Abschnitt (erste Zeile = Kristallgrotte). Für alle gleich – die Gegner richten sich nicht nach dem einzelnen Spieler: Wer seine
     Sternfelder erfüllt, ist spürbar stärker als vorgesehen, wer sie liegen lässt, schwächer.
     Gemessen mit der Mustergruppe je Stufe (typischer Rucksack, 70 % der erreichbaren Sternfelder erfüllt; 2 bis 5 Stufen je Gebiet,
     je zwei Ausrüstungen). Im ersten Abschnitt liegt noch zu wenig im Rucksack, als dass ein Sternfeld zustande käme. Wer alle
     erfüllt, liegt im Schlussabschnitt noch einmal 2 bis 4 % darüber. Die Werte steigen mit den Gebieten, weil die Mustergruppe
     erst seltene, später epische Stücke trägt. Frostpass und Bernsteinfeste: gemessen im Schlussabschnitt 1,14 und 1,16, aber mit
     großer Streuung (1,07 bis 1,25) – deshalb vorsichtig angesetzt, damit niemand ohne Sternfelder vor einer Wand steht.
     Ab dem Wolkengipfel steht 1: Dort kauft die Mustergruppe zuerst ihre legendären Talismane (ohne Sternfeld) – das wird mit
     dem jeweiligen Gebiets-Paket neu gemessen. */
  STARS: [[1, 1.04, 1.06], [1, 1.04, 1.1], [1, 1.06, 1.08], [1, 1.06, 1.12], [1, 1.06, 1.12], [1, 1, 1]],
  stars(stage, sec) { if ((stage || 1) < AG.STAR.AT) return 1;
    return this.STARS[Math.max(0, Math.min(this.STARS.length - 1, Math.floor((stage - 1) / AG.PATH_PER) - 1))][Math.max(0, Math.min(2, sec || 0))]; }
};

/* ---------- Sternfelder ---------- */
/* Seltene und epische Stücke haben ein Sternfeld, legendäre zwei: eine bestimmte Fuge am Rand des Stücks, hinter der ein bestimmter
   Nachbar liegen soll (Schuhe: ein freies Feld). Liegt er dort, wird eine zweite Wirkung wach (★), die im Kampf als Ereignis auslöst
   und in der Rucksack-Leiste ein Medaillon bekommt. Der Kniff (✦) eines Stücks bleibt davon unberührt.
   Zwei Sternfelder sind eine Wirkung in zwei Stufen. */
AG.pieceKind = id => { const I = AG.ITEMS[id]; return I ? (I.type === 'weapon' || I.type === 'offhand' ? I.kind : I.type) : null; };
{
  const ORD = { 2: 'zweite', 3: 'dritte', 4: 'vierte', 5: 'fünfte', 6: 'sechste', 7: 'siebte', 8: 'achte' };
  const pct = v => `${Math.round(v * 100)}\u00a0%`, sec = n => n === 1 ? '1 Sekunde' : `${n} Sekunden`;
  const TIMES = { 2: 'doppelt', 3: 'dreifach', 4: 'vierfach', 5: 'fünffach', 6: 'sechsfach' }, hit = p => p.shot ? 'Schuss' : 'Treffer';
  const tempo = v => v === 1 ? 'doppeltes Tempo' : v === 2 ? 'dreifaches Tempo' : `+${pct(v)} Tempo`;
  const grip = [[0, 1, 1, 0], [0, 1, -1, 0]], left = [[0, 0, -1, 0], [0, 0, 1, 0]], bow = [[1, 1, 1, 0], [0, 1, -1, 0]], two = [[1, 2, 1, 0], [0, 2, -1, 0]];
  const hit4 = { t: 'nthPower', n: 4, x: 3 }, shot4 = { t: 'nthPower', n: 4, x: 4, shot: 1 }, stun5 = { t: 'nthStun', n: 5, s: 2 }, mana4 = { t: 'nthMana', n: 4, v: 30 }, cast1 = { t: 'firstCast', v: 2 };
  AG.STAR = {
    AT: 12,                                                 // ab dieser Stufe erfüllt die Mustergruppe Sternfelder (beim Spieler: AG.UNLOCKS)
    /* Lage je Art: [Feld x, Feld y, dx, dy] im ungedrehten Stück – das Feld des Stücks an der Fuge und die Richtung zum gesuchten
       Nachbarfeld. Der zweite Eintrag ist das zweite Sternfeld legendärer Stücke. Gedreht wandert die Fuge im Uhrzeigersinn mit. */
    SPOT: { schwert: grip, dolch: grip, axt: grip, hammer: grip, zauberstab: left, stab: left, bogen: bow, schleuder: bow, zweihammer: two, zweiaxt: two,
      schild: [[0, 0, -1, 0], [0, 1, -1, 0]], buch: left, leuchte: left, helm: [[0, 0, 0, 1], [0, 0, -1, 0]], armor: [[0, 1, 0, 1], [1, 1, 0, 1]], boots: [[0, 0, 1, 0], [0, 0, -1, 0]] },
    /* Was hinter der Fuge liegen soll (Platz des Nachbarn; free = ein freies Feld) und wie man es nennt */
    SEEK: { schwert: 'trinket', dolch: 'trinket', axt: 'trinket', hammer: 'trinket', zauberstab: 'trinket', stab: 'trinket', bogen: 'trinket', schleuder: 'trinket',
      zweihammer: 'trinket', zweiaxt: 'trinket', schild: 'armor', buch: 'weapon', leuchte: 'weapon', helm: 'armor', armor: 'boots', boots: 'free' },
    WHERE: { schwert: 'Talisman am Griff', dolch: 'Talisman am Griff', axt: 'Talisman am Griff', hammer: 'Talisman am Griff', bogen: 'Talisman an der Sehne', schleuder: 'Talisman an der Schlinge',
      zweihammer: 'Talisman am Griff', zweiaxt: 'Talisman am Griff', zauberstab: 'Talisman an der Spitze', stab: 'Talisman an der Spitze',
      schild: 'Rüstung an der Seite', buch: 'Waffe an der Seite', leuchte: 'Waffe an der Seite', helm: 'Rüstung darunter', armor: 'Schuhe darunter', boots: 'freies Feld daneben' },
    /* Als was wird Stück id von anderen gesucht? (Helme, Schilde, Bücher und Leuchten sucht niemand) */
    SOUGHT(id) { const t = AG.ITEMS[id].type; return ['trinket', 'armor', 'weapon', 'boots'].includes(t) ? t : ''; },
    SEEK_ICON: { trinket: 'it-amulet', armor: 'it-armor', weapon: 'it-sword', boots: 'it-boots' },
    SEEK_NAME: { trinket: 'Talisman', armor: 'Rüstung', weapon: 'Waffe', boots: 'Schuhe', free: 'freies Feld' },
    /* Wirkung seltener Stücke nach ihrer Art */
    RARE: { schwert: hit4, dolch: hit4, axt: hit4, hammer: stun5, zweihammer: stun5, zweiaxt: stun5, bogen: shot4, schleuder: shot4,
      zauberstab: mana4, stab: mana4, schild: { t: 'tickShield', every: 8, v: 0.1 }, buch: cast1, leuchte: cast1,
      helm: { t: 'lowHeal', v: 0.35 }, armor: { t: 'tickHeal', every: 5, v: 0.06 }, boots: { t: 'startHaste', dur: 6, v: 0.75 } },
    /* Eigene Wirkung epischer und legendärer Stücke. [a, b]: Wert mit einem · mit beiden Sternfeldern. */
    OWN: {
      glutklinge:      { t: 'nthCrit', n: 3, x: 2 },
      schattenbiss:    { t: 'lowCrit', at: 0.5, x: 2 },
      morgenrot:       { t: 'nthBurn', n: [5, 3], v: [0.6, 1], dur: 3 },
      kriegshammer:    { t: 'nthStun', n: 5, s: 3 },
      sturmbogen:      { t: 'nthExtra', n: 1, v: 1 },
      sonnenbogen:     { t: 'nthPower', n: [3, 2], x: [5, 6], shot: 1 },
      sternenstab:     { t: 'castStun', s: 2 },
      glutzweig:       { t: 'castBurn', v: 1.5, dur: 3 },
      weltenast:       { t: 'castHealAll', v: [0.07, 0.15] },
      turmschild:      { t: 'block', every: 6, dur: 2 },
      drachenwall:     { t: 'block', every: 5, dur: [2, 3] },
      foliant:         { t: 'nthCast', n: 1, v: 0.6 },
      sternenbuch:     { t: 'castMana', v: [30, 50] },
      eulenmaske:      { t: 'castBack', v: 40 },
      hornhelm:        { t: 'riposte', every: 5, s: 3 },
      wolfskopf:       { t: 'killHeal', v: 0.4 },
      mondkrone:       { t: 'tickMana', every: 4, v: [25, 45] },
      wurzelpanzer:    { t: 'tickThorns', every: 5, v: 0.08 },
      mondrobe:        { t: 'castShield', v: 0.2 },
      waldlaeufer:     { t: 'critHaste', dur: 3, v: 1 },
      himmelsrobe:     { t: 'lowPhase', s: [8, 14] },
      nachtschatten:   { t: 'nthDodge', n: [3, 2] },
      drachenschuppen: { t: 'heavyCut', at: 0.03, v: [0.3, 0.6] },
      windlaeufer:     { t: 'startHaste', dur: 8, v: 1 },
      siebenmeilen:    { t: 'startHaste', dur: [10, 12], v: [1, 2] }
    },
    /* Die Wirkung in einer Zeile (ohne Punkt, wie die Kniffe) */
    TEXT: {
      nthCrit:      p => p.x ? `Jeder ${ORD[p.n]} ${hit(p)}: ${p.x === 2 ? 'doppelter' : 'schwerer'} Krit` : `Jeder ${ORD[p.n]} ${hit(p)} ist ein Krit`,
      nthMana:      p => `Jeder ${ORD[p.n]} Treffer gibt +${p.v} Mana`,
      nthStun:      p => `Jeder ${ORD[p.n]} Treffer betäubt ${sec(p.s)}`,
      nthBurn:      p => `Jeder ${ORD[p.n]} Treffer entzündet das Ziel`,
      nthExtra:     p => `Jeder ${p.n > 1 ? ORD[p.n] + ' ' : ''}Schuss trifft ein zweites Ziel`,
      nthPower:     p => `Jeder ${p.n > 1 ? ORD[p.n] + ' ' : ''}${hit(p)} trifft ${TIMES[p.x]}`,
      lowCrit:      p => `Ziele unter ${p.at === 0.5 ? 'halbem' : pct(p.at)} Leben: ${p.x ? (p.x === 2 ? 'doppelter' : 'schwerer') : 'immer'} Krit`,
      castStun:     p => `Nach jeder Fähigkeit: Ziel ${p.s}\u00a0s betäubt`,
      castBurn:     p => `Nach jeder Fähigkeit brennt das Ziel ${p.dur}\u00a0s`,
      castHealAll:  p => `Jede Fähigkeit heilt alle um ${pct(p.v)} Leben`,
      castMana:     p => `Jede Fähigkeit gibt Verbündeten +${p.v} Mana`,
      castShield:   p => `Jede Fähigkeit: Schild (${pct(p.v)} Leben)`,
      firstCast:    p => TIMES[p.v + 1] ? `Die erste Fähigkeit wirkt ${TIMES[p.v + 1]}` : `Die erste Fähigkeit wirkt ${pct(p.v)} stärker`,
      nthCast:      p => `Jede ${p.n > 1 ? ORD[p.n] + ' ' : ''}Fähigkeit wirkt ${pct(p.v)} stärker`,
      block:        p => `Alle ${sec(p.every)} prallt ${p.dur}\u00a0s lang alles ab`,
      riposte:      p => `Alle ${sec(p.every)}: Angreifer ${p.s}\u00a0s betäubt`,
      tickShield:   p => `Alle ${sec(p.every)} ein Schild (${pct(p.v)} Leben)`,
      tickHeal:     p => `Alle ${sec(p.every)} ${pct(p.v)} Leben heilen`,
      tickMana:     p => `Alle ${sec(p.every)} +${p.v} Mana`,
      tickThorns:   p => `Alle ${p.every}\u00a0s ein Dornenstoß auf alle daneben`,
      lowHeal:      p => `Unter halbem Leben einmal ${pct(p.v)} heilen`,
      castBack:     p => `Nach jeder Fähigkeit +${p.v} Mana`,
      lowPhase:     p => p.h ? `Halbes Leben: ${p.s}\u00a0s unverwundbar, heilt ${pct(p.h)}` : `Bei halbem Leben einmal ${p.s}\u00a0s unverwundbar`,
      killHeal:     p => `Jeder besiegte Gegner heilt ${pct(p.v)} Leben`,
      critHaste:    p => `Jeder Krit gibt ${sec(p.dur)} ${tempo(p.v)}`,
      nthDodge:     p => `Weicht jedem ${ORD[p.n]}n Treffer aus`,
      heavyCut:     p => `Treffer über ${pct(p.at)} Leben: ${pct(p.v)} schwächer`,
      startHaste:   p => `Zu Kampfbeginn ${sec(p.dur)} ${tempo(p.v)}`
    },
    /* Wie das Medaillon seine Ladung zeigt: seg = Zählwerk · time = Uhr · mana = füllt sich mit dem Mana · once = einmal je Kampf ·
       start = löst zu Kampfbeginn aus · on = immer bereit */
    RING: { nthCrit: 'seg', nthPower: 'seg', nthMana: 'seg', nthStun: 'seg', nthBurn: 'seg', nthExtra: 'seg', nthCast: 'seg', nthDodge: 'seg',
      tickShield: 'time', tickHeal: 'time', tickMana: 'time', tickThorns: 'time', block: 'time', riposte: 'time',
      castStun: 'mana', castBurn: 'mana', castHealAll: 'mana', castMana: 'mana', castShield: 'mana', castBack: 'mana',
      firstCast: 'once', lowHeal: 'once', lowPhase: 'once', startHaste: 'start', lowCrit: 'on', killHeal: 'on', critHaste: 'on', heavyCut: 'on' },
    /* Was ein erfülltes Sternfeld im Schnitt wert ist, als Anteil an der Kampfkraft seines Trägers. Gemessen (Stufe 20 und 40, alle
       Stücke, je Rolle ein Träger): In einer Gruppe aus fünf Helden bringt es rund 2,5 % · 4 % · 4 % und 7 % der Gruppenstärke –
       beim passenden Träger etwa ein Viertel mehr, beim unpassenden deutlich weniger. Legendär: [ein Sternfeld, beide]. */
    POW: { rare: 0.125, epic: 0.2, legendary: [0.2, 0.35] },
    /* Zählwerke, die bei jedem Treffer auslösen (n = 1), brauchen keinen Ring aus Stücken: Sie sind immer bereit */
    ring(f) { const r = this.RING[f.t]; return r === 'seg' && f.n === 1 ? 'on' : r; },
    pow(id, lv) { const v = this.POW[(AG.ITEMS[id] || {}).rarity]; return !v || !lv ? 0 : Array.isArray(v) ? v[lv > 1 ? 1 : 0] : v; },
    /* alle erfüllten Sternfelder eines Helden zusammen (stars aus AG.calcStats). Dasselbe Stück in beiden Händen zählt nur einmal,
       wenn seine Wirkung sich nicht stapelt (Schattenbiss). */
    powSum(stars) { const seen = {}; return (stars || []).reduce((a, x) => { if (this.fx(x.id, 1).t === 'lowCrit') { if (seen[x.id]) return a; seen[x.id] = 1; } return a + this.pow(x.id, x.lv); }, 0); },
    /* Ertrag in der Bilanz: g + Kürzel im Kampfstand → Wort */
    GAIN: { d: 'Schaden', h: 'Heilung', s: 'Schild', b: 'abgefangen', m: 'Mana', t: 's betäubt' },
    /* Wie viele Sternfelder hat das Stück? (Grundausrüstung, Gewöhnliches und Talismane: keins) */
    count(id) { const I = AG.ITEMS[id], k = AG.pieceKind(id); return !I || !this.SPOT[k] ? 0 : I.rarity === 'legendary' ? 2 : I.rarity === 'rare' || I.rarity === 'epic' ? 1 : 0; },
    /* Wirkung des Stücks auf Stufe lv (1 oder 2; 0 = wartet, gezeigt wird dann Stufe 1) → { t, … } */
    fx(id, lv) {
      const key = id + (lv > 1 ? '2' : ''), C = this._fx || (this._fx = {});
      if (C[key]) return C[key];
      const src = this.OWN[id] || this.RARE[AG.pieceKind(id)], out = {};
      for (const k in src) out[k] = Array.isArray(src[k]) ? src[k][lv > 1 ? 1 : 0] : src[k];
      return (C[key] = out);
    },
    text(id, lv) { const f = this.fx(id, lv); return this.TEXT[f.t](f); },
    /* Ertrag eines Stücks im Kampf (Zählwerk s aus dem Kampfstand) in Worten: „+429 Schaden“ – der größte Posten, leer ohne Ertrag */
    gain(s) {
      const hp = ['d', 'h', 's', 'b'].map(k => [k, Math.round(s['g' + k] || 0)]).sort((a, b) => b[1] - a[1])[0];
      const [k, v] = hp[1] > 0 ? hp : s.gm >= 0.5 ? ['m', Math.round(s.gm)] : s.gt > 0 ? ['t', Math.round(s.gt * 10) / 10] : ['', 0];
      return k ? `+${String(k === 't' ? v : AG.fmt(v)).replace('.', ',')}\u00a0${this.GAIN[k]}` : '';
    },
    /* Ursache in Worten: „Talisman am Griff“ – bei zwei Sternfeldern mit Stand */
    where(id, lv) { const k = AG.pieceKind(id), n = this.count(id); return n > 1 ? `${k === 'helm' ? 'Rüstung darunter und daneben' : this.WHERE[k]} (${lv || 0} von 2)` : this.WHERE[k]; }
  };
}

/* Werte und Kniffe: Anzeige */
AG.STATS = {
  hp:    { name: 'Leben',      short: 'Leben', icon: 'i-heart' },
  atk:   { name: 'Angriff',    short: 'Angr.', icon: 'it-sword' },
  def:   { name: 'Rüstung',    short: 'Rüst.', icon: 'it-shield' },
  spd:   { name: 'Tempo',      short: 'Tempo', icon: 'it-boots', pct: true },
  crit:  { name: 'Krit',       short: 'Krit',  icon: 'it-dagger', pct: true },
  ls:    { name: 'Lebensraub', short: 'Raub',  icon: 'itm-blutstein', pct: true },
  mana:  { name: 'Startmana',  short: 'Mana',  icon: 'it-crystal' },
  regen: { name: 'Leben/Sek.', short: 'Reg.',  icon: 'it-herb', pct: true, dec: 1 }
};
AG.PERKS = {
  manaOnCast:  v => `Nach jeder Fähigkeit +${v} Mana`,
  critHeal:    v => `Krits heilen ${Math.round(v * 100)} % des Schadens`,
  critDmg:     v => `Krits treffen ${Math.round(v * 100)} % härter`,
  amp:         v => `Fähigkeiten wirken ${Math.round(v * 100)} % stärker`,
  thorns:      v => `Dornen: ${Math.round(v * 100)} % des erlittenen Schadens zurück`,
  startShield: v => `Beginnt den Kampf mit einem Schild (${Math.round(v * 100)} % Leben)`,
  lowShield:   v => `Unter 30 % Leben einmal ein Schild (${Math.round(v * 100)} % Leben)`,
  revive:      v => `Steht nach dem ersten K.o. mit ${Math.round(v * 100)} % Leben wieder auf`,
  fullMana:    () => 'Die erste Fähigkeit ist sofort bereit'
};

/* ---------- Aufstieg: Ränge I–V mit Sternsplittern ---------- */
/* cost: Splitter für diesen Rang · cap: höchste Trainingsstufe · Werte +8 % je Rang über I */
AG.RANKS = [
  { cost: 0,  cap: 10 },
  { cost: 8,  cap: 15 },
  { cost: 15, cap: 20 },
  { cost: 25, cap: 25 },
  { cost: 40, cap: 30 }
];
AG.RANK_K = 0.08;
AG.RANK_NAMES = ['I', 'II', 'III', 'IV', 'V'];
AG.rankOf = id => (AG.Save.state.heroes[id] && AG.Save.state.heroes[id].rank) || 1;
AG.levelCap = id => AG.RANKS[AG.rankOf(id) - 1].cap;
/* Talente ab Rang III, Meisterstück auf Rang V */
AG.TALENTS = {
  bram:   { name: 'Wurzelgriff',     icon: 'tal-bram',   desc: 'Zu Kampfbeginn hält er die zwei nächsten Gegner 1,5 s fest.' },
  borin:  { name: 'Standhaft',       icon: 'tal-borin',  desc: 'Fällt er unter 30 % Leben, bekommt er einmal einen Schild (35 % Leben).' },
  kael:   { name: 'Blutrausch',      icon: 'tal-kael',   desc: 'Besiegt er einen Gegner, greift er 3 s lang 40 % schneller an.' },
  rhen:   { name: 'Schattenschritt', icon: 'tal-rhen',   desc: 'Springt zu Kampfbeginn hinter die gegnerische Reihe.' },
  elowen: { name: 'Adlerauge',       icon: 'tal-elowen', desc: '+1 Reichweite. Ihr erster Treffer ist immer kritisch.' },
  tilda:  { name: 'Streufeuer',      icon: 'tal-tilda',  desc: 'Jeder 4. Schuss trifft auch die Nachbarn des Ziels (60 %).' },
  lyra:   { name: 'Sternenstaub',    icon: 'tal-lyra',   desc: 'Startet mit 40 % mehr Mana – ihr Sternenregen kommt früher.' },
  selene: { name: 'Mondsegen',       icon: 'tal-selene', desc: 'Ihr Mondstrahl heilt den schwächsten Verbündeten um die Hälfte des Schadens.' },
  pippa:  { name: 'Notfalltrank',    icon: 'tal-pippa',  desc: 'Fällt ein Nachbar unter 30 % Leben, heilt sie ihn einmal um 35 %.' },
  lumi:   { name: 'Lichtschild',     icon: 'tal-lumi',   desc: 'Zu Kampfbeginn bekommen ihre Nachbarn einen Schild (15 % Leben).' }
};
AG.MASTER = { name: 'Meisterstück', desc: 'Die Hauptfähigkeit wirkt 40 % stärker.' };
/* Erwachte Gestalt ab Rang V: eigene Bilder (Kampf, Porträt, Gesicht) mit der Endung 5
   pic: false = Porträt/Gesicht der erwachten Form fehlen noch, bis dahin die normalen Bilder */
AG.AWAKE = {
  bram:   { name: 'Hirschgott des Hains', desc: 'Bram ist mit dem uralten Geisterhirsch des Waldes verschmolzen.' },
  elowen: { name: 'Herbstphönix', desc: 'Elowen ist mit dem Feuervogel des Herbstwaldes verschmolzen – ihre Flügel sind ihr Bogen.' },
  lyra:   { name: 'Sternenwal-Reiterin', desc: 'Lyra reitet den uralten Wal, der zwischen den Sternbildern schwimmt.' },
  kael:   { name: 'Neunschweif', desc: 'Kaels Maske hat den Fuchsgeist geweckt – neun Flammenschweife tanzen mit ihm.' },
  borin:  { name: 'Bergkönig', desc: 'Borin ist mit dem Herz des Berges verschmolzen – Fels, Kristall und Schmiedefeuer.' },
  tilda:  { name: 'Messingdrache', desc: 'Tildas größte Erfindung lebt: ein Drache aus Messing, Zahnrädern und Dampf.' },
  selene: { name: 'Mondmotte', desc: 'Selene ist zur Mondmotte geworden – auf ihren Flügeln wandern die Mondphasen.' },
  rhen:   { name: 'Schattenpanther', desc: 'Rhen ist eins mit dem Panther der Schatten – vier Klingen, ein lautloser Sprung.' },
  lumi:   { name: 'Glasseraphin', desc: 'Lumi leuchtet durch sechs Flügel aus buntem Glas – ihr Licht bricht sich in allen Farben.' },
  pippa:  { name: 'Krötenkönigin', desc: 'Pippa reitet die uralte Pilzkröte des Moores – auf ihrem Rücken wächst ein ganzer Pilzwald.' }
};
AG.titleOf = id => AG.skin(id) !== id ? AG.AWAKE[id].name : AG.HEROES[id].title;
AG.skin = id => AG.AWAKE[id] && AG.rankOf(id) >= 5 ? id + '5' : id;
AG.picSkin = id => AG.AWAKE[id] && AG.AWAKE[id].pic === false ? id : AG.skin(id);   // für Porträt und Gesicht
AG.SW_BG = 'int_sternwarte.webp';   // Innenbild der Sternwarte
