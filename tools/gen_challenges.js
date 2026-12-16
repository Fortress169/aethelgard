/* Tagesprüfungen erzeugen: node tools/gen_challenges.js <anzahl je Art> [parallel]
   Braucht den lokalen Server (python3 -m http.server 8123) und Playwright. Schreibt js/challenges.js. */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const N = +(process.argv[2] || 10), PAR = +(process.argv[3] || 4), ONLY = process.argv[4] || 'nh';
const ROOT = path.join(__dirname, '..'), GEN = fs.readFileSync(path.join(__dirname, 'challenge-gen.inpage.js'), 'utf8');
(async () => {
  const b = await chromium.launch();
  const pages = await Promise.all(Array.from({ length: PAR }, async () => {
    const p = await (await b.newContext({ viewport: { width: 393, height: 852 } })).newPage();
    p.on('pageerror', e => console.error('ERR', e.message));
    await p.goto('http://localhost:8123/'); await p.waitForTimeout(1200);
    await p.evaluate(() => { AG.Save.newGame(); AG.Save.write = () => {}; });
    await p.evaluate(GEN);
    return p;
  }));
  const out = { n: [], h: [] };
  for (const mode of ONLY.split('')) {
    let s = mode === 'n' ? 1000 : 5000;
    const work = async p => {
      while (out[mode].length < N) {
        const seed = s++, t0 = Date.now();
        const c = await p.evaluate(([m, sd]) => GEN[m === 'n' ? 'normal' : 'hard'](sd), [mode, seed]);
        if (out[mode].length >= N) return;
        console.log(mode, seed, c ? JSON.stringify(c._q) : 'verworfen', ((Date.now() - t0) / 1000).toFixed(1) + 's');
        if (c) { delete c._q; c.seed = seed; out[mode].push(c); }
      }
    };
    await Promise.all(pages.map(work));
  }
  const file = path.join(ROOT, 'js/challenges.js');
  const old = (() => { try { const AG = {}; eval(fs.readFileSync(file, 'utf8')); return AG.CHALLENGES; } catch (e) { return { n: [], h: [] }; } })();
  for (const m of 'nh') if (!out[m].length) out[m] = old[m] || [];
  fs.writeFileSync(file, '/* Vorab erzeugte und vom Löser geprüfte Tagesprüfungen (tools/gen_challenges.js) */\nAG.CHALLENGES = ' + JSON.stringify(out) + ';\n');
  console.log('geschrieben', out.n.length, out.h.length);
  await b.close();
})();
