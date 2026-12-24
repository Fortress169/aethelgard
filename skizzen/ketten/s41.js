const L = require('./lib.js');
(async () => { const { b, p, errs, info } = await L.open({ finds: [['f_wetzstein', 2], ['f_eschenzweig', 2], ['f_irrlicht', 2], ['f_nebelmorchel', 1]], want: [['wetzstein', 'irrlicht'], ['wetzstein', 'nebelmorchel'], ['wetzstein', 'irrlicht']], gshop: [['f_honigwabe', 1], ['f_bienenkorb', 1], ['f_natternzahn', 1], ['f_mondsplitter', 1]], tries: 40 });
  await L.shop(p); const id = n => info.it.find(q => q[1] === n)[0];
  for (const [n, f] of [['f_wetzstein', 'r41a'], ['f_irrlicht', 'r41b']]) { const k = id(n); await p.evaluate(k => document.querySelector(`.sp-bag .sp-it[data-k="${k}"]`), k); await (await p.$(`.sp-bag .sp-it[data-k="${k}"]`)).tap(); await p.waitForTimeout(900); console.log(JSON.stringify(await L.arrows(p, k)), JSON.stringify(await L.row(p, k))); await p.waitForTimeout(200); await p.screenshot({ path: f + '.png' }); }
  console.log('ERR', errs); await b.close(); })();
