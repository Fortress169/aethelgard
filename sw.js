/* Offline-Cache. Bei jeder Veröffentlichung CACHE-Version erhöhen. */
const CACHE = 'aethelgard-v0.4.0';
const ASSETS = [
  'assets/units/aschegeist_attack.webp',
  'assets/units/aschegeist_hit.webp',
  'assets/units/aschegeist_idle.webp',
  'assets/units/aschegeist_ko.webp',
  'assets/units/bernsteinwaechter_attack.webp',
  'assets/units/bernsteinwaechter_hit.webp',
  'assets/units/bernsteinwaechter_idle.webp',
  'assets/units/bernsteinwaechter_ko.webp',
  'assets/units/bernsteinwaechter_run.webp',
  'assets/units/bernsteinwaechter_skill.webp',
  'assets/units/bram_attack.webp',
  'assets/units/bram_hit.webp',
  'assets/units/bram_idle.webp',
  'assets/units/bram_ko.webp',
  'assets/units/bram_run.webp',
  'assets/units/bram_skill.webp',
  'assets/units/eiskobold_attack.webp',
  'assets/units/eiskobold_hit.webp',
  'assets/units/eiskobold_idle.webp',
  'assets/units/eiskobold_ko.webp',
  'assets/units/feuerkobold_attack.webp',
  'assets/units/feuerkobold_hit.webp',
  'assets/units/feuerkobold_idle.webp',
  'assets/units/feuerkobold_ko.webp',
  'assets/units/frostgeist_attack.webp',
  'assets/units/frostgeist_hit.webp',
  'assets/units/frostgeist_idle.webp',
  'assets/units/frostgeist_ko.webp',
  'assets/units/frostwolf_attack.webp',
  'assets/units/frostwolf_hit.webp',
  'assets/units/frostwolf_idle.webp',
  'assets/units/frostwolf_ko.webp',
  'assets/units/funkenkobold_attack.webp',
  'assets/units/funkenkobold_hit.webp',
  'assets/units/funkenkobold_idle.webp',
  'assets/units/funkenkobold_ko.webp',
  'assets/units/funkenkobold_run.webp',
  'assets/units/glitzerkralle_attack.webp',
  'assets/units/glitzerkralle_hit.webp',
  'assets/units/glitzerkralle_idle.webp',
  'assets/units/glitzerkralle_ko.webp',
  'assets/units/hortdrache_attack.webp',
  'assets/units/hortdrache_hit.webp',
  'assets/units/hortdrache_idle.webp',
  'assets/units/hortdrache_ko.webp',
  'assets/units/kael_attack.webp',
  'assets/units/kael_hit.webp',
  'assets/units/kael_idle.webp',
  'assets/units/kael_ko.webp',
  'assets/units/kael_run.webp',
  'assets/units/kael_skill.webp',
  'assets/units/lavagolem_attack.webp',
  'assets/units/lavagolem_hit.webp',
  'assets/units/lavagolem_idle.webp',
  'assets/units/lavagolem_ko.webp',
  'assets/units/lyra_attack.webp',
  'assets/units/lyra_hit.webp',
  'assets/units/lyra_idle.webp',
  'assets/units/lyra_ko.webp',
  'assets/units/lyra_run.webp',
  'assets/units/lyra_skill.webp',
  'assets/units/pippa_attack.webp',
  'assets/units/pippa_hit.webp',
  'assets/units/pippa_idle.webp',
  'assets/units/pippa_ko.webp',
  'assets/units/pippa_run.webp',
  'assets/units/pippa_skill.webp',
  'assets/units/yeti_attack.webp',
  'assets/units/yeti_hit.webp',
  'assets/units/yeti_idle.webp',
  'assets/units/yeti_ko.webp',
  'assets/fx/bolt.webp',
  'assets/fx/flask.webp',
  'assets/fx/heal.webp',
  'assets/fx/impact.webp',
  'assets/fx/leaves.webp',
  'assets/fx/levelup.webp',
  'assets/fx/rune.webp',
  'assets/fx/shard.webp',
  'assets/fx/slash.webp'
];
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/main.css',
  'js/data.js', 'js/save.js', 'js/sprites.js', 'js/fx.js', 'js/ui.js', 'js/main.js',
  'js/screens/title.js', 'js/screens/village.js', 'js/screens/map.js',
  'js/screens/building.js', 'js/screens/region.js', 'js/screens/heroes.js', 'js/screens/loot.js',
  'js/combat-data.js', 'js/battle-sim.js', 'js/battle.js',
  'assets/backgrounds/title.webp', 'assets/backgrounds/village.webp', 'assets/backgrounds/worldmap.webp', 'assets/backgrounds/arena_fluesterwald.webp',
  'assets/fonts/cinzel-decorative-latin-700-normal.woff2', 'assets/fonts/cinzel-latin-400-normal.woff2',
  'assets/fonts/cinzel-latin-700-normal.woff2', 'assets/fonts/alegreya-sans-latin-400-normal.woff2',
  'assets/fonts/alegreya-sans-latin-700-normal.woff2', 'assets/ui/icon-192.png',
  ...['bram', 'lyra', 'pippa', 'kael'].flatMap(h => [`assets/heroes/${h}_portrait.webp`, `assets/heroes/${h}_face.webp`]),
  /* Kampf-Figuren und Effekte */
  ...ASSETS
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Netz zuerst (immer aktuell), Cache als Rückfall offline; Bilder werden beim ersten Laden mitgespeichert */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok && new URL(e.request.url).origin === location.origin) {
        const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
