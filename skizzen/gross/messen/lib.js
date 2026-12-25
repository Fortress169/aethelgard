// Gemeinsamer Start für Laden-Tests: frischer Spielstand, Zustand per cfg, Laden öffnen
const { chromium, devices } = require('playwright');
const { execSync } = require('child_process');
// AGPORT/AGDIR: Prüfungen gegen einen eingefrorenen Stand laufen lassen, während am Spiel weitergearbeitet wird
const PORT = process.env.AGPORT || 8123, DIR = process.env.AGDIR || '/home/user/aethelgard';
exports.PORT = PORT;
try { execSync(`curl -s -o /dev/null localhost:${PORT} || (setsid nohup python3 -m http.server ${PORT} --directory ${DIR} >/dev/null 2>&1 < /dev/null &); sleep 0.6`); } catch (e) {}
exports.open = async (cfg = {}) => {
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ ...devices['iPhone 16'], viewport: { width: 393, height: 852 }, deviceScaleFactor: cfg.dpr || 2, hasTouch: cfg.touch !== false, isMobile: cfg.touch !== false });
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  // cfg.patch: { 'js/battle.js': [suchen, ersetzen] } – Quelltext nur für diesen Test verändern (z. B. eine innere Funktion sichtbar machen)
  for (const f in (cfg.patch || {})) await ctx.route('**/' + f + '*', async route => { const r = await route.fetch(); const t = await r.text(); if (!t.includes(cfg.patch[f][0])) errs.push('patch passt nicht: ' + f); await route.fulfill({ response: r, body: t.replace(cfg.patch[f][0], cfg.patch[f][1]) }); });
  await p.goto(`http://localhost:${PORT}/`); await p.waitForTimeout(1200);
  await (cfg.touch !== false ? p.tap('[data-a=new]') : p.click('[data-a=new]')); await p.waitForTimeout(700);
  await p.evaluate(cfg => {
    const S = AG.Save.state;
    S.tut = { done: 1, seen: { heroes: 1, loot: 1, map: 1, hero: 1, pos: 1, forge: 1, village: 1, prep: 1, shop: 1, big: 1, guild: 1, brew: 1 } }; if (cfg.rk !== 0) S.tut.seen.rk = 1;
    Object.keys(AG.BIG).forEach(k => S.tut.seen['big_' + k] = 1); Object.keys(AG.PLANS || {}).forEach(k => S.tut.seen['plan_' + k] = 1); Object.keys(AG.FOE_ROLES).forEach(k => S.tut.seen['role_' + k] = 1);
    S.unl = Object.fromEntries(AG.UNLOCKS.filter(u => !(cfg.nounl || []).includes(u.id)).map(u => [u.id, 1]));
    Object.values(S.heroes).forEach(h => { h.unlocked = true; h.level = cfg.level || 5; });
    S.path.reached = cfg.reached || 3; S.buildings.sattlerei = cfg.sat || 0; S.buildings.gildenhalle = cfg.gilde || 0;
    S.pk = cfg.pk === undefined ? { open: 1, seen: 1 } : cfg.pk;
    // Ausrüstung anlegen: { held: [itemId | [itemId, plus], …] }
    let uid = 9000;
    for (const h in (cfg.gear || {})) cfg.gear[h].forEach(e => { const [id, plus] = Array.isArray(e) ? e : [e, 0]; const u = uid++; S.bag.push({ uid: u, id, plus, qty: 1 });
      const sl = AG.slotsFor(h, id).find(s => S.heroes[h].gear[s] == null); if (sl) S.heroes[h].gear[sl] = u; else console.error('kein Platz', h, id); });
    if (cfg.trupp) S.trupp = cfg.trupp;
    AG.Save.write();
    if (cfg.norun) return;
    AG.Expedition.start(cfg.stage || 2); const r = AG.Expedition.run();
    if (cfg.army) { r.army = cfg.army.map(([id, st, at], i) => ({ u: 100 + i, id, st: st || 1, at: at || null })); r.nextU = 200; r.free = 0; }
    if (cfg.coins != null) r.coins = cfg.coins;
    if (cfg.shop) r.shop = cfg.shop;
    AG.Expedition.packFill(r, true);
    const E = AG.Expedition, mkFind = (id, s, gr) => { const g = { k: E.nextK(r), h: null, id, p: 0 }; if (s > 1) g.s = s; if (gr) g.gr = gr; r.gear.push(g); return g; };
    // Fundstücke: [null, id, x, y, rot, Sterne, Wachstum]
    if (cfg.pack) cfg.pack.forEach(([h, id, x, y, rot, s, gr]) => { const g = h ? r.gear.find(g => g.h === h && g.id === id && !r.pack.it.some(i => i.k === g.k)) : mkFind(id, s, gr); if (!g) return console.error('fehlt', h, id);
      r.gshop = r.gshop.map(k => k === g.k ? 0 : k); r.pack.it.push({ k: g.k, x, y, r: rot ? 1 : 0 }); });
    if (cfg.gshop) { r.gshop = r.gshop.map(() => 0); r.gshop = cfg.gshop.map(e => e === 0 || e === -1 ? e : e[0] ? (r.gear.find(g => g.h === e[0] && g.id === e[1]) || {}).k || 0 : mkFind(e[1], e[2], e[3]).k); E.packFill(r); }
    else if (cfg.pack) AG.Expedition.packFill(r, true);
    if (cfg.frozen) r.frozen = true; if (cfg.gfrozen) r.gfrozen = true;
    AG.Save.write(); AG.UI.view('expedition');
    if (cfg.battle) { const n = AG.Expedition.reachable()[0]; AG.Expedition.enter(n); }
    else if (cfg.open !== false) AG.Screens.expedition.recruit();
  }, cfg);
  await p.waitForTimeout(cfg.wait || 900);
  if (cfg.tab === 'p') { await p.evaluate(() => { const s = AG.Screens.expedition._shop; s.ui.tab = 'p'; s.redraw(); }); await p.waitForTimeout(250); }
  return { b, p, errs };
};
exports.rect = (p, sel) => p.evaluate(sel => [...document.querySelectorAll(sel)].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10); }), sel);
