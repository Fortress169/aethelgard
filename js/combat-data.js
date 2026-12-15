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

  funkenkobold:      { hp: 360,  atk: 30, def: 8,  spd: 0.9,  range: 1, dive: true },
  feuerkobold:       { hp: 300,  atk: 34, def: 6,  spd: 0.85, range: 2, proj: 'ember', cleave: 0.3 },
  aschegeist:        { hp: 380,  atk: 30, def: 8,  spd: 0.75, range: 2, proj: 'ember', cleave: 0.3 },
  frostgeist:        { hp: 300,  atk: 34, def: 4,  spd: 0.8,  range: 3, proj: 'frost' },
  eiskobold:         { hp: 340,  atk: 30, def: 10, spd: 0.9,  range: 1 },
  frostwolf:         { hp: 420,  atk: 36, def: 8,  spd: 1.1,  range: 1, dive: true },
  yeti:              { hp: 900,  atk: 46, def: 20, spd: 0.6,  range: 1, size: 1.2, cleave: 0.4 },
  lavagolem:         { hp: 950,  atk: 44, def: 24, spd: 0.55, range: 1, size: 1.2, cleave: 0.4 },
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
                       mana: 100, startMana: 20, skill: 'eruption' }
};

AG.SKILLS = {
  barkwall: { name: 'Borkenwall',     desc: 'Schild aus Rinde für sich selbst (25 % Leben) und kleinere Schilde für Nachbarn.' },
  starfall: { name: 'Sternenregen',   desc: 'Sterne stürzen auf das Ziel und alle Gegner daneben (200 % Angriff).' },
  spores:   { name: 'Sporenwolke',    desc: 'Heilt die zwei am stärksten verletzten Verbündeten.' },
  whirl:    { name: 'Klingenwirbel',  desc: 'Trifft alle angrenzenden Gegner (150 % Angriff).' },
  runebash: { name: 'Runenwall',      desc: 'Schild für sich selbst (20 % Leben), betäubt und trifft alle angrenzenden Gegner.' },
  volley:   { name: 'Blättersalve',   desc: 'Drei Pfeile auf drei verschiedene Gegner (je 150 % Angriff).' },
  salvo:    { name: 'Zahnradhagel',   desc: 'Fünf schnelle Bolzen auf ein Ziel (je 75 % Angriff).' },
  radiance: { name: 'Lichtregen',     desc: 'Heilt alle Verbündeten ein wenig.' },
  moonbeam: { name: 'Mondstrahl',     desc: 'Starker Zauber auf ein Ziel (240 % Angriff), betäubt es kurz.' },
  shadowstrike: { name: 'Schattenstoß', desc: 'Springt zum schwächsten Gegner und trifft ihn hart (230 % Angriff).' },
  eruption: { name: 'Bernsteinbruch', desc: 'Kristalle brechen aus dem Boden, Schaden und Betäubung in der Nähe.' },
  crystalquake: { name: 'Kristallbeben', desc: 'Kristallsäulen brechen um das Ziel hervor, Schaden und Betäubung in der Nähe.' },
  lanternsweep: { name: 'Laternenschwung', desc: 'Ein weiter Hieb mit der Hellebarde trifft alle Gegner in zwei Feldern Umkreis.' },
  moonhowl: { name: 'Mondgeheul', desc: 'Ein Heulen lähmt alle Gegner kurz, der Heuler leckt dabei seine Wunden.' }
};

/* Gegner-Aufstellung: [Einheit, Reihe 0–2 (2 = vorne), Spalte 0–3] */
AG.FIGHTS = {
  fluesterwald: [
    { name: 'Kobold-Späher', reward: { gold: 60 },
      foes: [['funkenkobold', 2, 1], ['funkenkobold', 2, 2], ['feuerkobold', 0, 1]] },
    { name: 'Das Glutnest', reward: { gold: 80 },
      foes: [['funkenkobold', 2, 0], ['funkenkobold', 2, 3], ['funkenkobold', 2, 1], ['aschegeist', 1, 2], ['feuerkobold', 0, 1]] },
    { name: 'Der Bernsteinwächter', boss: true, reward: { gold: 160, amber: 2 },
      foes: [['bernsteinwaechter', 1, 1], ['funkenkobold', 2, 0], ['funkenkobold', 2, 3], ['feuerkobold', 0, 2]] }
  ]
};

/* Für Gebiete ohne eigene Liste: Kämpfe aus den Bewohnern erzeugen */
AG.fightsFor = function (regionId) {
  if (AG.FIGHTS[regionId]) return AG.FIGHTS[regionId];
  const r = AG.REGIONS.find(x => x.id === regionId);
  const e = r.enemies;
  const pick = i => e[i % e.length];
  return [
    { name: 'Vorposten', reward: { gold: 70 + r.danger * 20 }, scale: r.danger,
      foes: [[pick(0), 2, 1], [pick(1), 2, 2], [pick(2), 0, 1], [pick(0), 2, 0]] },
    { name: 'Hinterhalt', reward: { gold: 90 + r.danger * 25 }, scale: r.danger,
      foes: [[pick(1), 2, 0], [pick(0), 2, 1], [pick(0), 2, 2], [pick(2), 1, 3], [pick(2), 0, 1]] },
    { name: r.boss ? AG.ENEMIES[r.boss].name : 'Die Wächter', boss: true, scale: r.danger,
      reward: { gold: 180 + r.danger * 40, amber: 2 + r.danger },
      foes: r.boss ? [[r.boss, 1, 1], [pick(0), 2, 0], [pick(1), 2, 3]]
                   : [[pick(2), 2, 1], [pick(2), 2, 2], [pick(1), 2, 0], [pick(1), 2, 3], [pick(0), 0, 1], [pick(0), 0, 2]] }
  ];
};
