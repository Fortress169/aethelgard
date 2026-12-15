/* Offline-Speicher.
   Programmcode (HTML/JS/CSS): Netz zuerst, damit Updates sofort da sind; bei langsamem Netz nach kurzer Zeit aus dem Speicher.
   Bilder & Schriften: immer sofort aus dem Speicher. Jede Datei hat einen Fingerabdruck – nur Geändertes wird neu geladen.
   Bei jeder Veröffentlichung CACHE-Version erhöhen; nach Änderungen an assets/ zusätzlich: python3 tools/build_sw.py */
const CACHE = 'aethelgard-v0.9.43';
const ASSET_CACHE = 'aethelgard-assets';
const CODE = ["./", "index.html", "manifest.webmanifest", "css/main.css", "css/skins.css", "css/battle.css", "css/menus.css", "js/data.js", "js/save.js", "js/sprites.js", "js/fx.js", "js/ui.js", "js/daily.js", "js/main.js", "js/screens/title.js", "js/screens/village.js", "js/screens/map.js", "js/screens/building.js", "js/screens/heroes.js", "js/screens/loot.js", "js/combat-data.js", "js/battle-sim.js", "js/expedition.js", "js/battle.js", "js/tutorial.js", "js/screens/expedition.js"];
/* ASSETS-BEGIN */
const ASSETS = {
  "assets/backgrounds/arena_brett.webp": "f1d287fff5",
  "assets/backgrounds/arena_fluesterwald.webp": "9c007ea0e8",
  "assets/backgrounds/expedition_fluesterwald.webp": "c5f6a4e831",
  "assets/backgrounds/path_aschewacht.webp": "5be9603cd7",
  "assets/backgrounds/path_bernsteinfeste.webp": "68ba2a158e",
  "assets/backgrounds/path_fluesterwald.webp": "973e2703ce",
  "assets/backgrounds/path_frostpass.webp": "ecf02a6eb5",
  "assets/backgrounds/path_kristallgrotte.webp": "c3011e9cc6",
  "assets/backgrounds/path_mondruinen.webp": "27131ad96a",
  "assets/backgrounds/title.webp": "bd284cea95",
  "assets/backgrounds/village.webp": "521a0a423c",
  "assets/backgrounds/worldmap.webp": "e3caea099a",
  "assets/fonts/alegreya-sans-latin-400-normal.woff2": "123cd4a1e1",
  "assets/fonts/alegreya-sans-latin-700-normal.woff2": "403b09118b",
  "assets/fonts/cinzel-decorative-latin-700-normal.woff2": "1a21ed4ee2",
  "assets/fonts/cinzel-latin-400-normal.woff2": "0be240fb63",
  "assets/fonts/cinzel-latin-700-normal.woff2": "e30aae05f7",
  "assets/fx/bolt.webp": "18dee2c5b4",
  "assets/fx/flask.webp": "576447bd36",
  "assets/fx/heal.webp": "6ed988a2b2",
  "assets/fx/impact.webp": "74f9b90cd4",
  "assets/fx/leaves.webp": "0fd9250f92",
  "assets/fx/levelup.webp": "f2bcc170e7",
  "assets/fx/rune.webp": "62253fdf84",
  "assets/fx/shard.webp": "520432e762",
  "assets/fx/slash.webp": "1ff62561e1",
  "assets/heroes/borin_face.webp": "82afba7e9c",
  "assets/heroes/borin_portrait.webp": "db82d430b9",
  "assets/heroes/bram_face.webp": "2f823bb02f",
  "assets/heroes/bram_portrait.webp": "f37d7ce16c",
  "assets/heroes/elowen_face.webp": "1f9594b479",
  "assets/heroes/elowen_portrait.webp": "dda5fe7f84",
  "assets/heroes/kael_face.webp": "3a0ba2da55",
  "assets/heroes/kael_portrait.webp": "a8322ae2b4",
  "assets/heroes/lumi_face.webp": "1514e6e28c",
  "assets/heroes/lumi_portrait.webp": "40541cb3d5",
  "assets/heroes/lyra_face.webp": "ee00379918",
  "assets/heroes/lyra_portrait.webp": "0c2608e2f9",
  "assets/heroes/pippa_face.webp": "d6028a653b",
  "assets/heroes/pippa_portrait.webp": "0d2c46d078",
  "assets/heroes/rhen_face.webp": "08bf9caea4",
  "assets/heroes/rhen_portrait.webp": "2fe7e1b4fc",
  "assets/heroes/selene_face.webp": "61a1198391",
  "assets/heroes/selene_portrait.webp": "a82cdacb2c",
  "assets/heroes/tilda_face.webp": "a58d9cacf3",
  "assets/heroes/tilda_portrait.webp": "b9fd6fbd8c",
  "assets/items/blutstein.webp": "72d05f4f2d",
  "assets/items/dornenkranz.webp": "b43a35f9a8",
  "assets/items/drachenschuppen.webp": "e791c33932",
  "assets/items/eisenstiefel.webp": "3508620e79",
  "assets/items/eulenmaske.webp": "fa5f6554fb",
  "assets/items/federhut.webp": "3e86e7866e",
  "assets/items/foliant.webp": "6a695dd76c",
  "assets/items/funkenschleuder.webp": "52f3b1f697",
  "assets/items/gluecksmuenze.webp": "48fae4b5e5",
  "assets/items/glutherz.webp": "b508cf473d",
  "assets/items/glutklinge.webp": "fce21a8d14",
  "assets/items/kettenhemd.webp": "8636e62584",
  "assets/items/klanhammer.webp": "edb3f7d0c0",
  "assets/items/klanhelm.webp": "89fddfe0f9",
  "assets/items/kraeuterbeutel.webp": "ee38f87e10",
  "assets/items/lederkappe.webp": "da45709b5c",
  "assets/items/lederwams.webp": "f6a1748173",
  "assets/items/mondkrone.webp": "1fccaf2c0b",
  "assets/items/mondsichel.webp": "a4dff7ae36",
  "assets/items/mondtropfen.webp": "c347386e33",
  "assets/items/mooskapuze.webp": "4f583ee1f6",
  "assets/items/reisestiefel.webp": "30d0f10bcf",
  "assets/items/rindenschild.webp": "5f7eb4ce43",
  "assets/items/rostzahn.webp": "35c586f6e8",
  "assets/items/schattenbiss.webp": "6dd491fb51",
  "assets/items/schattensohlen.webp": "53097147c1",
  "assets/items/siebenmeilen.webp": "5450ebb543",
  "assets/items/sternenrobe.webp": "8854ab7e9d",
  "assets/items/wanderschuhe.webp": "fc03b47f48",
  "assets/items/weidenbogen.webp": "81f34c2574",
  "assets/items/weltenast.webp": "c28b2a0204",
  "assets/items/windlaeufer.webp": "0e91064fe8",
  "assets/items/wolfszahn.webp": "156018be2e",
  "assets/items/wurzelpanzer.webp": "1ba91dcbce",
  "assets/ui/apple-touch-icon.png": "8ef67001f9",
  "assets/ui/banner.webp": "f5a5c27cde",
  "assets/ui/btn_gold.webp": "53a3ed94ab",
  "assets/ui/btn_round.webp": "4a48f89555",
  "assets/ui/btn_wood.webp": "156cfbfd8f",
  "assets/ui/card_common.webp": "55e964a2b0",
  "assets/ui/card_epic.webp": "c65be32af2",
  "assets/ui/card_legendary.webp": "730ddd5d07",
  "assets/ui/card_rare.webp": "a37eff6fb2",
  "assets/ui/counter.webp": "21efd59b67",
  "assets/ui/ic_amber.webp": "f406c8a23c",
  "assets/ui/ic_boss.webp": "88638ab010",
  "assets/ui/ic_chest_closed.webp": "c2f2e0a02b",
  "assets/ui/ic_elite.webp": "f043a3f312",
  "assets/ui/ic_event.webp": "640eada599",
  "assets/ui/ic_gear.webp": "1f3f9d9382",
  "assets/ui/ic_gold.webp": "1017f90fd0",
  "assets/ui/ic_heart.webp": "72debbb748",
  "assets/ui/ic_heroes.webp": "43f4758f89",
  "assets/ui/ic_lock.webp": "2b27b13672",
  "assets/ui/ic_loot.webp": "8165ac5cc9",
  "assets/ui/ic_map.webp": "9ac675f92b",
  "assets/ui/ic_power.webp": "e5e77d7853",
  "assets/ui/ic_rest.webp": "bd4fc81125",
  "assets/ui/ic_shop.webp": "0199e35d4b",
  "assets/ui/ic_star.webp": "57b273f709",
  "assets/ui/ic_village.webp": "162241dbad",
  "assets/ui/icon-192.png": "6751fda60f",
  "assets/ui/icon-512.png": "629cf9ec35",
  "assets/ui/it_amulet.webp": "a566047ef8",
  "assets/ui/it_armor.webp": "fbd4d67b49",
  "assets/ui/it_axe.webp": "81e485feec",
  "assets/ui/it_book.webp": "200b4e8250",
  "assets/ui/it_boots.webp": "efe1f93579",
  "assets/ui/it_bow.webp": "0d16999b4d",
  "assets/ui/it_crystal.webp": "cdb2edaeb9",
  "assets/ui/it_dagger.webp": "24904b5702",
  "assets/ui/it_helmet.webp": "42df9413e8",
  "assets/ui/it_herb.webp": "ae840b4ba1",
  "assets/ui/it_mushroom.webp": "a8e47ec7c2",
  "assets/ui/it_potion.webp": "8750c459e2",
  "assets/ui/it_ring.webp": "1d64df4f65",
  "assets/ui/it_shield.webp": "b577e7928f",
  "assets/ui/it_staff.webp": "1d096ba342",
  "assets/ui/it_sword.webp": "86d41721d0",
  "assets/ui/panel.webp": "7652a42cac",
  "assets/ui/parchment.webp": "6f2f7bc375",
  "assets/ui/plank.webp": "6c2712a23a",
  "assets/ui/plaque.webp": "fb0184e457",
  "assets/ui/tab_off.webp": "10e336bb0f",
  "assets/ui/tab_on.webp": "3bf94cd724",
  "assets/units/aschegeist_attack.webp": "7718ebbba6",
  "assets/units/aschegeist_big.webp": "839de1a23d",
  "assets/units/aschegeist_hit.webp": "fc8ee3f5a9",
  "assets/units/aschegeist_idle.webp": "13be16b21b",
  "assets/units/aschegeist_ko.webp": "d4ded2a6ff",
  "assets/units/aschegeist_run.webp": "b116089813",
  "assets/units/bernsteinwaechter_attack.webp": "77b2e61d7a",
  "assets/units/bernsteinwaechter_big.webp": "a94767271c",
  "assets/units/bernsteinwaechter_hit.webp": "945fe28c7c",
  "assets/units/bernsteinwaechter_idle.webp": "ec061981f4",
  "assets/units/bernsteinwaechter_ko.webp": "50e4f686b1",
  "assets/units/bernsteinwaechter_run.webp": "82bf60d8a4",
  "assets/units/bernsteinwaechter_skill.webp": "efdfbd8065",
  "assets/units/borin_attack.webp": "9d073c1df8",
  "assets/units/borin_big.webp": "31cd7affd4",
  "assets/units/borin_hit.webp": "7cd1a358e7",
  "assets/units/borin_idle.webp": "14907b0115",
  "assets/units/borin_ko.webp": "3afe7b85ab",
  "assets/units/borin_run.webp": "b86c2c5525",
  "assets/units/borin_skill.webp": "c4df690245",
  "assets/units/bram_attack.webp": "44669e4ff7",
  "assets/units/bram_big.webp": "d4fe333534",
  "assets/units/bram_hit.webp": "74ee5de0c1",
  "assets/units/bram_idle.webp": "08a0ba58c8",
  "assets/units/bram_ko.webp": "8fe4d6293b",
  "assets/units/bram_run.webp": "a8fda1318f",
  "assets/units/bram_skill.webp": "21403f0bed",
  "assets/units/eiskobold_attack.webp": "2b2586df1d",
  "assets/units/eiskobold_big.webp": "fa159af525",
  "assets/units/eiskobold_hit.webp": "63b391e3b7",
  "assets/units/eiskobold_idle.webp": "690f6f7c76",
  "assets/units/eiskobold_ko.webp": "58474fdbf5",
  "assets/units/elowen_attack.webp": "5cae31ef65",
  "assets/units/elowen_big.webp": "a45f92dd53",
  "assets/units/elowen_hit.webp": "da8196f49a",
  "assets/units/elowen_idle.webp": "46d5dbaaad",
  "assets/units/elowen_ko.webp": "273c95af5a",
  "assets/units/elowen_run.webp": "3137e81092",
  "assets/units/elowen_skill.webp": "42ff8a39f1",
  "assets/units/feuerkobold_attack.webp": "ff15016cc7",
  "assets/units/feuerkobold_big.webp": "06a021827a",
  "assets/units/feuerkobold_hit.webp": "6f64d2d2b0",
  "assets/units/feuerkobold_idle.webp": "d2ba951198",
  "assets/units/feuerkobold_ko.webp": "b8a41e8bbd",
  "assets/units/feuerkobold_run.webp": "716022d4cb",
  "assets/units/frostgeist_attack.webp": "a2422c39fa",
  "assets/units/frostgeist_big.webp": "14d37d6a31",
  "assets/units/frostgeist_hit.webp": "1ae8d1d73e",
  "assets/units/frostgeist_idle.webp": "93c4b16be8",
  "assets/units/frostgeist_ko.webp": "7cda74eba9",
  "assets/units/frostwolf_attack.webp": "62744d0c97",
  "assets/units/frostwolf_big.webp": "382663e356",
  "assets/units/frostwolf_hit.webp": "42e6192cd4",
  "assets/units/frostwolf_idle.webp": "4cfa50b17d",
  "assets/units/frostwolf_ko.webp": "49c3cbfcc9",
  "assets/units/funkenkobold_attack.webp": "d8d66414f2",
  "assets/units/funkenkobold_big.webp": "90bfccf193",
  "assets/units/funkenkobold_hit.webp": "9f3cf8b92e",
  "assets/units/funkenkobold_idle.webp": "ebc34ce10b",
  "assets/units/funkenkobold_ko.webp": "b093d0a52d",
  "assets/units/funkenkobold_run.webp": "01a456228a",
  "assets/units/funkenkobold_skill.webp": "ffe0ee582b",
  "assets/units/glitzerkralle_attack.webp": "8e37653235",
  "assets/units/glitzerkralle_big.webp": "1f93be49db",
  "assets/units/glitzerkralle_hit.webp": "adb605eb0a",
  "assets/units/glitzerkralle_idle.webp": "08691aa602",
  "assets/units/glitzerkralle_ko.webp": "a444eb3b83",
  "assets/units/hortdrache_attack.webp": "6d563fdaf0",
  "assets/units/hortdrache_big.webp": "4037e74cef",
  "assets/units/hortdrache_hit.webp": "ee0f1f9202",
  "assets/units/hortdrache_idle.webp": "ccc66b8543",
  "assets/units/hortdrache_ko.webp": "bb6e0f6a0f",
  "assets/units/kael_attack.webp": "1415ba8b9e",
  "assets/units/kael_big.webp": "d697538563",
  "assets/units/kael_hit.webp": "f57cc1a183",
  "assets/units/kael_idle.webp": "d6ea00fc92",
  "assets/units/kael_ko.webp": "521b4fada7",
  "assets/units/kael_run.webp": "4171303158",
  "assets/units/kael_skill.webp": "360c46169b",
  "assets/units/kristallkoloss_attack.webp": "7183d96324",
  "assets/units/kristallkoloss_big.webp": "f306814b34",
  "assets/units/kristallkoloss_hit.webp": "60641acf0f",
  "assets/units/kristallkoloss_idle.webp": "05a7811f9c",
  "assets/units/kristallkoloss_ko.webp": "f35ece9329",
  "assets/units/kristallkoloss_run.webp": "65fa405ae1",
  "assets/units/kristallkoloss_skill.webp": "b029eea63f",
  "assets/units/lavagolem_attack.webp": "7efe57d3a6",
  "assets/units/lavagolem_big.webp": "d7d1a746eb",
  "assets/units/lavagolem_hit.webp": "4ec1c68047",
  "assets/units/lavagolem_idle.webp": "e79599aa82",
  "assets/units/lavagolem_ko.webp": "7c85ed2853",
  "assets/units/lumi_attack.webp": "a7a31c269a",
  "assets/units/lumi_big.webp": "703880ac7a",
  "assets/units/lumi_hit.webp": "3eee3edd13",
  "assets/units/lumi_idle.webp": "67ae541c9f",
  "assets/units/lumi_ko.webp": "f389c8d479",
  "assets/units/lumi_run.webp": "5d6a27b3f2",
  "assets/units/lumi_skill.webp": "5950ab196f",
  "assets/units/lyra_attack.webp": "b68afab4a8",
  "assets/units/lyra_big.webp": "02312ffd46",
  "assets/units/lyra_hit.webp": "f2c33e3c94",
  "assets/units/lyra_idle.webp": "1462b3cf55",
  "assets/units/lyra_ko.webp": "cdb52d42ed",
  "assets/units/lyra_run.webp": "a6b4b63448",
  "assets/units/lyra_skill.webp": "52e2682906",
  "assets/units/mondheuler_attack.webp": "9c8168b8c1",
  "assets/units/mondheuler_big.webp": "2ba9813009",
  "assets/units/mondheuler_hit.webp": "f317d1bdf0",
  "assets/units/mondheuler_idle.webp": "b307ff2b66",
  "assets/units/mondheuler_ko.webp": "475351bc2c",
  "assets/units/mondheuler_run.webp": "04ec98b140",
  "assets/units/mondheuler_skill.webp": "151cd7bd43",
  "assets/units/pippa_attack.webp": "ff11210036",
  "assets/units/pippa_big.webp": "d83bce79bd",
  "assets/units/pippa_hit.webp": "6b936f90e3",
  "assets/units/pippa_idle.webp": "0081d4a41d",
  "assets/units/pippa_ko.webp": "c2350a22cb",
  "assets/units/pippa_run.webp": "b6e602e238",
  "assets/units/pippa_skill.webp": "4e13d9a5ae",
  "assets/units/rhen_attack.webp": "6e582ec99e",
  "assets/units/rhen_big.webp": "ce3e8f9f6a",
  "assets/units/rhen_hit.webp": "1259bdcf53",
  "assets/units/rhen_idle.webp": "085c63e798",
  "assets/units/rhen_ko.webp": "a5cb4cac84",
  "assets/units/rhen_run.webp": "f78a7c4849",
  "assets/units/rhen_skill.webp": "583161fc5f",
  "assets/units/selene_attack.webp": "c6fa4a543b",
  "assets/units/selene_big.webp": "c0e6624146",
  "assets/units/selene_hit.webp": "002d7249b0",
  "assets/units/selene_idle.webp": "4eeb7711b9",
  "assets/units/selene_ko.webp": "bd55304f8e",
  "assets/units/selene_run.webp": "da5172530d",
  "assets/units/selene_skill.webp": "356f88f04e",
  "assets/units/tilda_attack.webp": "19738c7f3e",
  "assets/units/tilda_big.webp": "085283ffab",
  "assets/units/tilda_hit.webp": "86c569a913",
  "assets/units/tilda_idle.webp": "c3432e236c",
  "assets/units/tilda_ko.webp": "14b9d7cb90",
  "assets/units/tilda_run.webp": "263ffe8567",
  "assets/units/tilda_skill.webp": "34918f7b04",
  "assets/units/turmwaechter_attack.webp": "c264a21652",
  "assets/units/turmwaechter_big.webp": "fe05227741",
  "assets/units/turmwaechter_hit.webp": "80d150cd79",
  "assets/units/turmwaechter_idle.webp": "86189b8e3e",
  "assets/units/turmwaechter_ko.webp": "b905911c06",
  "assets/units/turmwaechter_run.webp": "9f7ec437d6",
  "assets/units/turmwaechter_skill.webp": "2d4089aec4",
  "assets/units/yeti_attack.webp": "1dbf5790d0",
  "assets/units/yeti_big.webp": "d5059a4c1e",
  "assets/units/yeti_hit.webp": "4dca163723",
  "assets/units/yeti_idle.webp": "7ad2d74c66",
  "assets/units/yeti_ko.webp": "77112b2bc9"
  };
/* ASSETS-END */

const BASE = new URL('./', self.location).href;
const keyOf = rel => BASE + rel + '?v=' + ASSETS[rel];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    await (await caches.open(CACHE)).addAll(CODE.map(u => new Request(u, { cache: 'no-cache' })));
    // nur fehlende oder geänderte Bilder holen
    const ac = await caches.open(ASSET_CACHE);
    await Promise.all(Object.keys(ASSETS).map(async rel => {
      if (await ac.match(keyOf(rel))) return;
      try { const r = await fetch(rel, { cache: 'no-cache' }); if (r.ok) await ac.put(keyOf(rel), r); } catch (err) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(k => k !== CACHE && k !== ASSET_CACHE).map(k => caches.delete(k)));
    // veraltete Bildfassungen aufräumen
    const ac = await caches.open(ASSET_CACHE), keep = new Set(Object.keys(ASSETS).map(keyOf));
    await Promise.all((await ac.keys()).filter(r => !keep.has(r.url)).map(r => ac.delete(r)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!url.href.startsWith(BASE)) return;
  const rel = decodeURIComponent(url.pathname.slice(new URL(BASE).pathname.length));
  if (ASSETS[rel]) {
    // Bilder & Schriften: sofort aus dem Speicher
    e.respondWith((async () => {
      const ac = await caches.open(ASSET_CACHE), key = keyOf(rel);
      const hit = await ac.match(key);
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok) ac.put(key, r.clone());
      return r;
    })());
    return;
  }
  // Programmcode: Netz zuerst; nach 2,5 s ohne Antwort oder offline aus dem Speicher
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; });
    net.catch(() => {});
    const timeout = new Promise(res => setTimeout(res, 2500));
    const first = await Promise.race([net.then(r => ({ r }), () => ({ fail: 1 })), timeout.then(() => ({ slow: 1 }))]);
    if (first.r) return first.r;
    const cached = await c.match(req, { ignoreSearch: true });
    if (cached) return cached;
    return net.catch(() => Response.error());
  })());
});
