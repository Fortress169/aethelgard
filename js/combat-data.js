/* Kampfwerte aller Einheiten + Kampffolgen der Gebiete */
window.AG = window.AG || {};

/* Helden: Grundwerte kommen aus AG.HEROES (+ Stufe, Sterne, Ausrüstung, Gebäude). Hier nur das Kampfverhalten. */
AG.COMBAT = {
  bram:  { range: 1, mana: 100, startMana: 10, skill: 'barkwall', hitFx: 'leaves' },
  lyra:  { range: 3, mana: 80,  startMana: 20, skill: 'starfall', proj: 'bolt' },
  pippa: { range: 2, mana: 90,  startMana: 30, skill: 'spores',   proj: 'flask' },
  kael:  { range: 1, mana: 70,  startMana: 0,  skill: 'whirl',    hitFx: 'slash', crit: 0.25 },
  borin:  { range: 1, mana: 100, startMana: 20, skill: 'runebash' },
  elowen: { range: 4, mana: 80,  startMana: 10, skill: 'volley',   proj: 'leaf' },
  tilda:  { range: 3, mana: 70,  startMana: 0,  skill: 'salvo',    proj: 'ember' },
  lumi:   { range: 3, mana: 90,  startMana: 30, skill: 'radiance', proj: 'gold' },
  selene: { range: 3, mana: 90,  startMana: 20, skill: 'moonbeam', proj: 'moon' },
  rhen:   { range: 1, mana: 60,  startMana: 0,  skill: 'shadowstrike', hitFx: 'slash', crit: 0.2 },

  funkenkobold:      { hp: 360,  atk: 30, def: 8,  spd: 0.9,  range: 1, dive: true, ab: 'leap' },
  feuerkobold:       { hp: 300,  atk: 34, def: 6,  spd: 0.85, range: 2, proj: 'ember', cleave: 0.3 },
  aschegeist:        { hp: 380,  atk: 30, def: 8,  spd: 0.75, range: 2, proj: 'ember', cleave: 0.3 },
  frostgeist:        { hp: 300,  atk: 34, def: 4,  spd: 0.8,  range: 3, proj: 'frost' },
  eiskobold:         { hp: 340,  atk: 30, def: 10, spd: 0.9,  range: 1 },
  frostwolf:         { hp: 420,  atk: 36, def: 8,  spd: 1.1,  range: 1, dive: true, ab: 'leap' },
  yeti:              { hp: 900,  atk: 46, def: 20, spd: 0.6,  range: 1, size: 1.2, cleave: 0.4 },
  lavagolem:         { hp: 950,  atk: 44, def: 24, spd: 0.55, range: 1, size: 1.2, cleave: 0.4 },
  // Gebietsbewohner mit eigener Fähigkeit (ab = AG.FOE_ABIL)
  dornenschleicher:  { hp: 380,  atk: 32, def: 8,  spd: 0.85, range: 1, ab: 'root' },
  pilzschamane:      { hp: 300,  atk: 22, def: 5,  spd: 0.7,  range: 3, proj: 'flask', ab: 'mend' },
  kristallspinne:    { hp: 420,  atk: 36, def: 10, spd: 1.0,  range: 1, dive: true, ab: 'leap' },
  spiegelkristall:   { hp: 600,  atk: 28, def: 18, spd: 0.6,  range: 2, proj: 'bolt', ab: 'mirror' },
  glutschlange:      { hp: 340,  atk: 28, def: 6,  spd: 0.8,  range: 2, proj: 'ember', ab: 'burn' },
  aschenritter:      { hp: 900,  atk: 34, def: 26, spd: 0.6,  range: 1, size: 1.15, ab: 'bulwark' },
  geisterritter:     { hp: 520,  atk: 40, def: 10, spd: 0.8,  range: 1, hitFx: 'slash', ab: 'phase' },
  irrlicht:          { hp: 260,  atk: 34, def: 4,  spd: 1.0,  range: 2, proj: 'frost', dive: true, ab: 'blink' },
  eisgolem:          { hp: 1000, atk: 44, def: 22, spd: 0.55, range: 1, size: 1.2, cleave: 0.3, ab: 'chill' },
  schneeharpyie:     { hp: 380,  atk: 38, def: 6,  spd: 1.15, range: 1, dive: true, fly: true, ab: 'swoop' },
  harzwaechter:      { hp: 700,  atk: 30, def: 18, spd: 0.65, range: 2, proj: 'flask', ab: 'sticky' },
  goldmimik:         { hp: 800,  atk: 52, def: 20, spd: 0.7,  range: 1, size: 1.1, ab: 'mimic' },
  bernsteinwaechter: { hp: 2300, atk: 58, def: 24, spd: 0.55, range: 1, size: 1.65, boss: true, cleave: 0.5,
                       mana: 100, startMana: 30, skill: 'eruption', hitFx: 'shard' },
 kristallkoloss:    { hp: 2000, atk: 50, def: 26, spd: 0.5,  range: 1, size: 1.65, boss: true, cleave: 0.5,
                       mana: 100, startMana: 30, skill: 'crystalquake', hitFx: 'shard' },
  turmwaechter:      { hp: 1200, atk: 40, def: 15, spd: 0.6,  range: 2, size: 1.6, boss: true, cleave: 0.5,
                       mana: 100, startMana: 20, skill: 'lanternsweep', hitFx: 'slash' },
  mondheuler:        { hp: 1220, atk: 40, def: 12, spd: 0.8,  range: 1, size: 1.6, boss: true, cleave: 0.5,
                       mana: 100, startMana: 0, skill: 'moonhowl', hitFx: 'slash' },
  glitzerkralle:     { hp: 2800, atk: 70, def: 22, spd: 0.6,  range: 2, size: 1.5, boss: true, cleave: 0.5, proj: 'frost',
                       mana: 100, startMana: 20, skill: 'eruption' },
  hortdrache:        { hp: 3600, atk: 85, def: 28, spd: 0.6,  range: 2, size: 1.6, boss: true, cleave: 0.5, proj: 'ember',
                       mana: 100, startMana: 20, skill: 'eruption' },
  // Wolkengipfel, Versunkene Tiefe, Nebelmoor (Stufe 61–90)
  sturmfalke:        { hp: 400,  atk: 40, def: 8,  spd: 1.1,  range: 1, dive: true, fly: true, ab: 'swoop' },
  windgeist:         { hp: 360,  atk: 32, def: 6,  spd: 0.85, range: 2, proj: 'leaf', ab: 'gust' },
  wolkenwidder:      { hp: 800,  atk: 40, def: 20, spd: 0.6,  range: 1, size: 1.1, ab: 'charge' },
  donnerkobold:      { hp: 320,  atk: 34, def: 6,  spd: 0.8,  range: 3, proj: 'bolt', ab: 'chain' },
  krabbenritter:     { hp: 850,  atk: 36, def: 28, spd: 0.6,  range: 1, size: 1.1, ab: 'shell' },
  quallengeist:      { hp: 420,  atk: 34, def: 8,  spd: 0.85, range: 1, ab: 'nettle' },
  anglerfisch:       { hp: 700,  atk: 44, def: 14, spd: 0.7,  range: 1, size: 1.1, ab: 'lure' },
  muraenenhexe:      { hp: 380,  atk: 34, def: 8,  spd: 0.8,  range: 3, proj: 'frost', ab: 'drain' },
  moorschlick:       { hp: 600,  atk: 34, def: 10, spd: 0.7,  range: 1, ab: 'split' },
  sumpfhexe:         { hp: 380,  atk: 32, def: 6,  spd: 0.8,  range: 3, proj: 'moon', ab: 'curse' },
  schnappwurz:       { hp: 520,  atk: 36, def: 12, spd: 0.75, range: 2, proj: 'flask', ab: 'puddle' },
  moorleiche:        { hp: 650,  atk: 42, def: 14, spd: 0.7,  range: 1, ab: 'undying' },
  gewitterroc:       { hp: 2000, atk: 50, def: 22, spd: 0.8,  range: 1, size: 1.6, boss: true, cleave: 0.5, fly: true,
                       mana: 100, startMana: 30, skill: 'thunderstorm', hitFx: 'slash' },
  tiefenkraken:      { hp: 2600, atk: 55, def: 28, spd: 0.6,  range: 2, size: 1.65, boss: true, cleave: 0.5,
                       mana: 100, startMana: 20, skill: 'tentacles' },
  moorhydra:         { hp: 5600, atk: 115, def: 26, spd: 0.6,  range: 1, size: 1.65, boss: true, cleave: 0.5, ab: 'regrow',
                       mana: 100, startMana: 20, skill: 'venombreath', hitFx: 'slash' },
  // Zwielichtburg (Stufe 91–100)
  daemmerritter:     { hp: 850,  atk: 40, def: 26, spd: 0.6,  range: 1, size: 1.1, hitFx: 'slash', ab: 'oath' },
  schattenweberin:   { hp: 380,  atk: 32, def: 6,  spd: 0.8,  range: 3, proj: 'moon', ab: 'weave' },
  gargyl:            { hp: 520,  atk: 40, def: 14, spd: 1.0,  range: 1, fly: true, hitFx: 'slash', ab: 'stone' },
  uhrwerkhueter:     { hp: 750,  atk: 40, def: 20, spd: 0.6,  range: 1, size: 1.1, ab: 'clock' },
  // Dämmerfürst: Phase 1 verwandelt sich bei halbem Leben in Phase 2 (gleiche Einheit, neue Gestalt und Fähigkeit)
  daemmerfuerst:     { hp: 6000, atk: 120, def: 28, spd: 0.65, range: 1, size: 1.7, boss: true, cleave: 0.5, ab: 'ascend',
                       mana: 100, startMana: 20, skill: 'duskreap', hitFx: 'slash', next: 'daemmerfuerst2' },
  daemmerfuerst2:    { hp: 6000, atk: 120, def: 28, spd: 0.7,  range: 1, size: 1.75, boss: true, cleave: 0.5, fly: true,
                       mana: 100, startMana: 60, skill: 'duskfall', hitFx: 'slash' }
};

AG.SKILLS = {
  barkwall: { name: 'Borkenwall',     desc: 'Schild aus Rinde für sich selbst (25 % Leben) und kleinere Schilde für Nachbarn.' },
  starfall: { name: 'Sternenregen',   desc: 'Sterne stürzen auf das Ziel und alle Gegner daneben (250 % Angriff).' },
  spores:   { name: 'Sporenwolke',    desc: 'Heilt die zwei am stärksten verletzten Verbündeten.' },
  whirl:    { name: 'Klingenwirbel',  desc: 'Trifft alle angrenzenden Gegner (150 % Angriff).' },
  runebash: { name: 'Runenwall',      desc: 'Schild für sich selbst (20 % Leben), betäubt und trifft alle angrenzenden Gegner.' },
  volley:   { name: 'Blättersalve',   desc: 'Drei Pfeile auf drei verschiedene Gegner (je 150 % Angriff).' },
  salvo:    { name: 'Zahnradhagel',   desc: 'Fünf schnelle Bolzen auf ein Ziel (je 75 % Angriff).' },
  radiance: { name: 'Lichtregen',     desc: 'Heilt alle Verbündeten ein wenig.' },
  moonbeam: { name: 'Mondstrahl',     desc: 'Starker Zauber auf ein Ziel (300 % Angriff), betäubt es kurz.' },
  shadowstrike: { name: 'Schattenstoß', desc: 'Springt zum schwächsten Gegner und trifft ihn hart (230 % Angriff).' },
  eruption: { name: 'Bernsteinbruch', desc: 'Kristalle brechen aus dem Boden, Schaden und Betäubung in der Nähe.' },
  crystalquake: { name: 'Kristallbeben', desc: 'Kristallsäulen brechen um das Ziel hervor, Schaden und Betäubung in der Nähe.' },
  lanternsweep: { name: 'Laternenschwung', desc: 'Ein weiter Hieb mit der Hellebarde trifft alle Gegner in zwei Feldern Umkreis.' },
  moonhowl: { name: 'Mondgeheul', desc: 'Ein Heulen lähmt alle Gegner kurz, der Heuler leckt dabei seine Wunden.' },
  thunderstorm: { name: 'Gewittersturm', desc: 'Blitze schlagen auf vier Helden ein (130 % Angriff) und lähmen sie kurz.' },
  tentacles: { name: 'Tentakelschlag', desc: 'Tentakel brechen unter drei Helden hervor (120 % Angriff) und werfen sie um.' },
  venombreath: { name: 'Giftatem', desc: 'Alle drei Köpfe speien Gift: Schaden um das Ziel, dazu Giftpfützen.' },
  duskreap: { name: 'Dämmerschnitt', desc: 'Eine Sichel aus Zwielicht trifft alle Helden in der Reihe des Ziels (130 % Angriff).' },
  duskfall: { name: 'Ewige Dämmerung', desc: 'Dunkelheit legt sich über das Brett: Schaden an allen Helden, und vier Sekunden lang treffen sie nur noch direkt neben sich.' }
};

/* Zwielicht-Varianten: Spiegelbilder der Helden und Echos alter Bosse.
   Sie leihen sich die Bilder ihres Vorbilds (AG.VARIANT[kind].base) und werden im Spiel violett eingefärbt. */
AG.VARIANT = {};
Object.keys(AG.HEROES).forEach(id => {
  const H = AG.HEROES[id], k = 'spiegel_' + id;
  // etwas weniger Angriff als das Vorbild: Gegner bekommen ohnehin den Gebiets-Zuschlag, dazu die Fähigkeit
  AG.COMBAT[k] = Object.assign({}, AG.COMBAT[id], { hp: H.stats.hp * 0.8, atk: H.stats.atk * 0.55, def: H.stats.def, spd: H.stats.spd });
  AG.ENEMIES[k] = { name: 'Spiegel-' + H.name };
  AG.VARIANT[k] = { base: id, type: 'spiegel' };
});
['kristallkoloss', 'turmwaechter', 'mondheuler', 'glitzerkralle', 'hortdrache', 'gewitterroc', 'tiefenkraken', 'moorhydra'].forEach(b => {
  const C = AG.COMBAT[b], k = 'echo_' + b;
  // einheitliche Stärke: ein Echo ist ein harter Elite-Gegner, kein ganzer Boss
  AG.COMBAT[k] = Object.assign({}, C, { hp: 800, atk: 34, def: 18, size: 1.3, boss: false, cleave: 0.4, startMana: 0 });
  AG.ENEMIES[k] = { name: AG.ENEMIES[b].name + '-Echo' };
  AG.VARIANT[k] = { base: b, type: 'echo' };
});
/* Bild einer Einheit für Vorschauen (Varianten zeigen ihr Vorbild, eingefärbt per CSS-Klasse) */
AG.unitSrc = (k, pose = 'idle') => `assets/units/${AG.VARIANT[k] ? AG.VARIANT[k].base : k}_${pose}.webp`;
AG.unitCls = k => AG.VARIANT[k] ? ` tw-${AG.VARIANT[k].type}` : '';
