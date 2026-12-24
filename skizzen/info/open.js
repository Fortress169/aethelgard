// Info-Fenster: drei Stellen wie auf den Bildern des Nutzers öffnen (Laden, Aufstellung, Bilanz). WO = shop|prep|bilanz
const T = require('../v/t.js');
exports.go = async (wo, dpr = 2) => { const { b, p, errs } = await T.open('?probe=10', { dpr });
  await p.evaluate(() => { const E = AG.Expedition, S = AG.Save.state; E.calSoon = () => {}; S.ex = 99; AG.UNLOCKS.forEach(u => { S.unl[u.id] = 1; }); S.buildings.sattlerei = 3; S.tut.done = 1; S.tut.seen = new Proxy(S.tut.seen, { get: (t, k) => k in t || typeof k === 'symbol' || k === 'toJSON' ? t[k] : 1 }); S.run = null;
    E.start(+S.path.reached, ['bram', 'kael', 'borin', 'lyra', 'tilda'].filter(h => AG.HEROES[h])); const r = E.run(); r.army = [['bram', [4, 1]], ['kael', [4, 3]], ['borin', [5, 2]]].map(([id, at], i) => ({ u: i + 1, id, st: 2, at })); window._r = r;
    r.gear = []; r.pack.it = []; const put = (id, h, x, y, s, rot) => { const g = { k: E.nextK(r), h: h || null, id, p: 0 }; if (s) g.s = s; if (id === 'f_keimling') g.gr = 12; r.gear.push(g); r.pack.it.push({ k: g.k, x, y, r: rot || 0 }); return g.k; };
    window._k = { wams: put('waldlaeufer', 'bram', 0, 1), wachs: put('f_wachssiegel', null, 2, 0, 1), loew: put('f_loewenzahn', null, 2, 1, 2), klinge: put('heldenklinge', 'kael', 3, 0), tropf: put('f_bernsteintropfen', null, 2, 2, 1), keim: put('f_keimling', null, 3, 2, 1), stiefel: put('windlaeufer', 'borin', 0, 3) };
    r.coins = 7; r.recruit = false; const mk = (id, h, s) => { const g = { k: E.nextK(r), h: h || null, id, p: 0 }; if (s) g.s = s; r.gear.push(g); return g.k; }; r.gshop = [mk('f_schlehenzweig', null, 1), mk('f_honigwabe', null, 1), mk('turmschild', 'bram'), mk('runenring', 'borin')]; AG.UI.view('expedition'); });
  await p.waitForTimeout(500);
  if (wo === 'shop') { await p.evaluate(() => AG.Screens.expedition.recruit(null, 'p')); await p.waitForTimeout(700); return { b, p, errs }; }
  await p.evaluate(() => { document.querySelectorAll('.sheet-wrap').forEach(e => e.remove()); const E = AG.Expedition, r = E.run(), n = r.floors.flat().find(n => n.fight); r.at = null; E.reachable = () => [n.id]; E.enter(n.id); });
  await p.waitForTimeout(700); if (await p.$('.np [data-a=go]')) await p.tap('.np [data-a=go]'); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelectorAll('.sheet-wrap [data-a=ok]').forEach(x => x.click()));
  if (wo === 'prep') return { b, p, errs };
  await p.evaluate(() => AG.Battle.start()); for (let j = 0; j < 400; j++) { if (await p.$('[data-r=next],[data-r=again]')) break; if (j === 60) await p.evaluate(() => AG.Battle.foes.forEach(f => { f.hp *= 0.2; })); await p.waitForTimeout(100); }
  await p.waitForTimeout(1200); await p.evaluate(() => { const t = [...document.querySelectorAll('.bs-tabs button')].find(b => b.textContent === 'Rucksack'); t && t.click(); }); await p.waitForTimeout(700); return { b, p, errs }; };
if (require.main === module) (async () => { const wo = process.argv[2], { b, p, errs } = await exports.go(wo, 1);
  if (wo === 'shop') { const g = await p.evaluate(() => { const o = []; for (const s of ['.sheet.shop', '.sp-page', '.sp-offers', '.sp-table', '.sp-bag', '.sp-info', '.rc-btns']) { const e = document.querySelector(s); if (e) { const r = e.getBoundingClientRect(); o.push([s, r.left, r.top, r.width, r.height, r.bottom].map(v => typeof v === 'number' ? Math.round(v * 10) / 10 : v).join(' ')); } } return o; }); console.log(g.join('\n')); }
  await p.screenshot({ path: `alt_${wo}.png` }); console.log(wo, 'ERR', errs.slice(0, 3)); await b.close(); })();
