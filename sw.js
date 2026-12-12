/* Offline-Cache. Bei jeder Veröffentlichung CACHE-Version erhöhen. */
const CACHE = 'aethelgard-v0.2.0';
const CORE = [
  './', 'index.html', 'manifest.webmanifest', 'css/main.css',
  'js/data.js', 'js/save.js', 'js/fx.js', 'js/ui.js', 'js/main.js',
  'js/screens/title.js', 'js/screens/village.js', 'js/screens/map.js',
  'js/screens/adventure.js', 'js/screens/heroes.js', 'js/screens/bag.js',
  'assets/backgrounds/title.webp', 'assets/backgrounds/village.webp', 'assets/backgrounds/worldmap.webp', 'assets/backgrounds/arena_forest.webp',
  'assets/fonts/cinzel-decorative-latin-700-normal.woff2', 'assets/fonts/cinzel-latin-400-normal.woff2',
  'assets/fonts/cinzel-latin-700-normal.woff2', 'assets/fonts/alegreya-sans-latin-400-normal.woff2',
  'assets/fonts/alegreya-sans-latin-700-normal.woff2', 'assets/ui/icon-192.png',
  ...['bram', 'lyra', 'pippa', 'kael'].flatMap(h => [`assets/heroes/${h}_portrait.webp`, `assets/heroes/${h}_face.webp`])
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
