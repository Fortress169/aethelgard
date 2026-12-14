/* Aethelgard – Spieldaten. Neue Helden/Monster/Gebäude sind nur Einträge hier. */
window.AG = window.AG || {};

AG.VERSION = '0.9.11';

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
  borin:  { name: 'Borin',  title: 'Zwergen-Wächter',    role: 'tank',     traits: ['eisenklan', 'waechter'],  color: '#d98b5a', rune: 'ᛁ', cost: 2, unlock: 5, ph: 'bram',
            stats: { hp: 880, atk: 34, def: 34, spd: 0.65 },
            desc: 'Sein Turmschild hat mehr Kerben als sein Bart Zöpfe. Und das will etwas heißen.' },
  elowen: { name: 'Elowen', title: 'Elfen-Schützin',     role: 'ranger',   traits: ['sylvaner', 'schuetze'],   color: '#7fd08a', rune: 'ᛖ', cost: 2, unlock: 5, ph: 'lyra',
            stats: { hp: 470, atk: 52, def: 10, spd: 0.9 },
            desc: 'Trifft ein Blatt im Herbstwind – sagt sie. Gesehen hat es noch niemand.' },
  tilda:  { name: 'Tilda',  title: 'Gnom-Tüftlerin',     role: 'ranger',   traits: ['eisenklan', 'schuetze'],  color: '#f2c14e', rune: 'ᛏ', cost: 3, unlock: 6, ph: 'pippa',
            stats: { hp: 480, atk: 40, def: 12, spd: 1.15 },
            desc: 'Ihre Armbrust hat sieben Zahnräder. Wofür das siebte ist, weiß nicht einmal sie.' },
  lumi:   { name: 'Lumi',   title: 'Lichtfee',           role: 'support',  traits: ['lunari', 'alchemie'],     color: '#ffe48a', rune: 'ᛃ', cost: 3, unlock: 6, ph: 'pippa',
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
  glitzerkralle: { name: 'Glitzerkralle', boss: true },
  hortdrache:    { name: 'Hortdrache', boss: true }
};

AG.BUILDINGS = {
  gildenhalle: { name: 'Gildenhalle', icon: 'b-guild', maxLevel: 5,
                 desc: 'Hier werben die Helden von Mooswinkel neue Gefährten an.',
                 bonus: l => `Trupp ${4 + l} Helden · ${3 + Math.ceil(l / 2)} aufs Feld`,
                 cost: l => ({ gold: 120 * l * l, amber: l > 1 ? 2 * (l - 1) : 0 }),
                 spot: { x: 77, y: 41 } },
  schmiede:    { name: 'Schmiede', icon: 'b-forge', maxLevel: 5,
                 desc: 'Der Amboss glüht die ganze Nacht. Bessere Klingen, festere Schilde.',
                 bonus: l => `+${l * 6}% Angriff für alle Helden`,
                 cost: l => ({ gold: 90 * l * l, amber: l > 1 ? l - 1 : 0 }),
                 spot: { x: 24, y: 45 } },
  alchemie:    { name: 'Alchemiehütte', icon: 'b-alch', maxLevel: 5,
                 desc: 'Blubbernde Kessel, leuchtende Sporen, gelegentliche Explosionen.',
                 bonus: l => `+${l * 8}% Leben & Heilung`,
                 cost: l => ({ gold: 90 * l * l, amber: l > 1 ? l - 1 : 0 }),
                 spot: { x: 66, y: 70 } }
};

/* Positionen in % der Weltkarte (assets/backgrounds/worldmap.webp) */
AG.REGIONS = [
  { id: 'mooswinkel', name: 'Mooswinkel', kind: 'home', x: 45, y: 89,
    desc: 'Dein Dorf am Bach. Hier kehren alle Wege heim.' },
  { id: 'fluesterwald', name: 'Flüsterwald', act: 1, x: 75, y: 62, danger: 1,
    desc: 'Leuchtpilze säumen die Pfade. Wer genau hinhört, hört die Bäume tuscheln.',
    enemies: ['feuerkobold', 'aschegeist', 'frostgeist'] },
  { id: 'kristallgrotte', name: 'Kristallgrotte', act: 2, x: 80, y: 44, danger: 2,
    desc: 'Edelsteine glimmen in den Wänden. Die Kobolde hier teilen nicht gern.',
    enemies: ['eiskobold', 'feuerkobold', 'lavagolem'] },
  { id: 'aschewacht', name: 'Aschewacht', act: 3, x: 20, y: 36, danger: 3,
    desc: 'Ein verlassener Wachturm. Nachts flackert oben noch immer ein Licht.',
    enemies: ['aschegeist', 'lavagolem', 'feuerkobold'] },
  { id: 'mondruinen', name: 'Mondruinen', act: 4, x: 80, y: 24, danger: 3,
    desc: 'Die Bögen werfen bei Vollmond Schatten, die nicht zu ihnen passen.',
    enemies: ['frostgeist', 'aschegeist', 'eiskobold'] },
  { id: 'frostpass', name: 'Frostpass', act: 5, x: 20, y: 15, danger: 4,
    desc: 'Hinter dem Runentor beginnt der ewige Winter.',
    enemies: ['eiskobold', 'frostwolf', 'yeti'], boss: 'glitzerkralle' },
  { id: 'bernsteinfeste', name: 'Bernsteinfeste', act: 6, x: 74, y: 9, danger: 5,
    desc: 'Die alte Festung über den Wolken. Etwas Großes schläft auf ihrem Gold.',
    enemies: ['lavagolem', 'feuerkobold'], boss: 'hortdrache' }
];

AG.RARITY = {
  common:    { name: 'Gewöhnlich', color: '#b9b2a4' },
  rare:      { name: 'Selten',     color: '#5fb6ff' },
  epic:      { name: 'Episch',     color: '#b07bff' },
  legendary: { name: 'Legendär',   color: '#ffb340' }
};

AG.ITEM_TYPES = { weapon: 'Waffe', armor: 'Rüstung', trinket: 'Talisman', material: 'Material' };

AG.ITEMS = {
  eichenklinge:   { name: 'Eichenklinge',      type: 'weapon',   icon: 'it-sword',  rarity: 'common',    stats: { atk: 8 },  desc: 'Holzgriff, Stahlherz.' },
  rindenschild:   { name: 'Rindenschild',      type: 'armor',    icon: 'it-shield', rarity: 'rare',      stats: { def: 10, hp: 60 }, desc: 'Wächst langsam nach, wenn man es gießt.' },
  sternenstab:    { name: 'Sternenstab',       type: 'weapon',   icon: 'it-staff',  rarity: 'epic',      stats: { atk: 22 }, desc: 'Summt leise, wenn Sternschnuppen fallen.' },
  runenring:      { name: 'Runenring',         type: 'trinket',  icon: 'it-ring',   rarity: 'rare',      stats: { spd: 0.1 }, desc: 'Die Rune pulsiert im Takt deines Herzens.' },
  bernsteinamulett:{ name: 'Bernsteinamulett', type: 'trinket',  icon: 'it-amulet', rarity: 'legendary', stats: { hp: 120, atk: 10 }, desc: 'Darin eingeschlossen: ein Glühwürmchen, das nie erlischt.' },
  sporentrank:    { name: 'Sporentrank',       type: 'material', icon: 'it-potion', rarity: 'common',    stats: {}, desc: 'Zutat für die Alchemiehütte.' },
  mondkraut:      { name: 'Mondkraut',         type: 'material', icon: 'it-herb',   rarity: 'common',    stats: {}, desc: 'Blüht nur im Zwielicht.' }
};
