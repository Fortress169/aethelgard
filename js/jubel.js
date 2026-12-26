/* Die großen Momente, bildschirmfüllend im selben gemalten Rahmen:
   sieg()  – kurzer Jubel nach jedem gewonnenen Kampf: Banner, die Gruppe mit dem Stärksten vorn, der Lohn. Geht von selbst weiter, ein Tipp sofort.
   truhe() – Ende einer Expedition oder Tagesprüfung: Die Truhe springt auf, jedes Beutestück fliegt an seinen Platz. Ein Tipp zeigt sofort alles.
   held()  – ein neuer Held schließt sich an.
   Bewegt werden nur Verschieben, Drehen und Durchsichtigkeit. Die Maße der Mitte rechnet JS aus, damit alles auf jeden Bildschirm passt. */
(function () {
  const U = n => `assets/ui/${n}.webp`, C = { common: '196,200,208', rare: '95,165,255', epic: '190,110,255', legendary: '255,180,50' }, RANG = ['legendary', 'epic', 'rare', 'common'];
  const warte = ms => new Promise(ok => setTimeout(ok, ms));
  const bild = src => new Promise(ok => { const i = new Image(); i.onerror = () => ok(i); i.onload = () => i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i); i.src = src; });
  const bilder = (list, ms = 900) => Promise.race([Promise.all(list.map(bild)), warte(ms).then(() => null)]);
  const stueck = id => { const i = AG.ITEMS[id].icon; return i.startsWith('itm-') ? `assets/items/${i.slice(4)}.webp` : ''; };
  const gross = k => `assets/units/${k}_big.webp`;

  /* Grundgerüst: Hintergrund des Gebiets, oben Banner, in der Mitte die Bühne, unten Lohn und Knopf */
  const rahmen = (cls, bg, oben, unten) => {
    const el = document.createElement('div');
    el.className = 'jb ' + cls;
    el.innerHTML = `<div class="jb-bg" style="background-image:url(${bg})"></div><div class="jb-dim"></div>
      <div class="jb-in"><div class="jb-top">${oben}</div><div class="jb-mid"></div><div class="jb-bot">${unten}</div></div>`;
    document.querySelector('#app').appendChild(el); AG.Jubel.offen = (AG.Jubel.offen || 0) + 1;
    const b = el.querySelector('.jb-band b'), max = b.parentNode.clientWidth * 0.68;
    for (let s = parseFloat(getComputedStyle(b).fontSize); b.offsetWidth > max && s > 15; s -= 0.5) b.style.fontSize = s + 'px';
    return el;
  };
  const band = (kicker, titel) => `<div class="jb-kick">${kicker}</div><div class="jb-band"><b>${titel}</b></div>`;
  const lohn = w => { const L = w.filter(x => x[1]); return L.length ? `<div class="jb-lohn n${L.length}">${L.map(([ic, n]) => `<span><img src="${U(ic)}" alt=""><b data-n="${n}">+${n}</b></span>`).join('')}</div>` : ''; };
  const strahl = (x, y) => `<i class="jb-ray" style="left:${x}px;top:${y}px"><i></i></i>`;
  const weg = el => { AG.Jubel.offen--; el.classList.add('weg'); el._zu = null; setTimeout(() => el.remove(), 300); };
  /* Zahlen zählen hoch, sobald ihre Tafel erscheint */
  const zaehle = (el, ab) => el.querySelectorAll('[data-n]').forEach(b => {
    const n = +b.dataset.n, t0 = performance.now() + ab, soll = '+' + AG.fmt(n);
    b.textContent = soll; b.style.minWidth = Math.ceil(b.getBoundingClientRect().width) + 'px'; b.textContent = '+0';
    const step = now => { const k = el._jetzt ? 1 : Math.max(0, Math.min(1, (now - t0) / 550)); b.textContent = k < 1 ? '+' + AG.fmt(Math.round(n * (1 - (1 - k) ** 3))) : soll; if (k < 1 && b.isConnected) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });

  /* Die Gruppe: list = Figuren (Name der Bilddatei), die erste steht groß vorn in der Mitte. Je Platz [Mitte, Füße über dem Boden, Höhe, hinten?],
     gerechnet für 393 × 372 Punkte. Wer weit reicht, steht hinten. */
  const PLATZ = [0, [[196.5, 0, 296]], [[142, 0, 268], [266, 8, 224]], [[196.5, 0, 268], [82, 14, 218], [311, 14, 218]],
    [[142, 0, 258], [262, 6, 222], [70, 116, 196, 1], [322, 116, 196, 1]],
    [[196.5, 0, 268], [84, 16, 206], [309, 16, 206], [76, 92, 206, 1], [317, 92, 206, 1]],
    [[196.5, 0, 258], [84, 16, 200], [309, 16, 200], [72, 98, 196, 1], [321, 98, 196, 1], [196.5, 148, 196, 1]]];
  const gruppe = (mid, imgs, keys) => {
    const n = Math.min(6, keys.length), W = mid.clientWidth, H = mid.clientHeight, k = Math.min(W / 393, H / 372, 1.15), P = PLATZ[n], x0 = (W - 393 * k) / 2;
    let hoch = 0;
    const out = P.map(([cx, b, h, back], i) => {
      const im = imgs[i], v = im && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 0.75;
      let hh = h * k, ww = hh * v; const max = (i ? 186 : 262) * k; if (ww > max) { ww = max; hh = ww / v; }
      const x = Math.max(4, Math.min(W - 4 - ww, x0 + cx * k - ww / 2)); hoch = Math.max(hoch, b * k + 8 + hh);
      return `<span class="jb-fig${i ? back ? ' hinten' : '' : ' vorn'}" style="left:${x.toFixed(1)}px;bottom:${(b * k + 8).toFixed(1)}px;width:${ww.toFixed(1)}px;height:${hh.toFixed(1)}px;--d:${(0.12 + (i ? n - i : n) * 0.07).toFixed(2)}s;--h:${(i * 0.17 % 0.5).toFixed(2)}s"><img src="${gross(keys[i])}" alt=""></span>`;
    }).join('') + `<i class="jb-boden" style="width:${(420 * k).toFixed(0)}px"></i>`;
    mid.style.flex = `0 0 ${Math.min(H, Math.ceil(hoch + 18))}px`;   // kleine Gruppen: die Bühne wird niedriger, alles rückt zur Mitte zusammen
    return out;
  };
  const regen = (W, H) => Array.from({ length: 16 }, (_, i) => { const s = 12 + Math.random() * 13;
    return `<i class="jb-st" style="left:${((i + Math.random()) / 16 * (W - s)).toFixed(0)}px;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;--f:${(H + 60).toFixed(0)}px;--r:${(Math.random() * 360 - 180).toFixed(0)}deg;--t:${(2.2 + Math.random() * 1.6).toFixed(2)}s;--d:${(Math.random() * 1.1).toFixed(2)}s"></i>`; }).join('');

  const J = AG.Jubel = {
    /* Bilder der Gruppe schon während des Kampfes laden, damit der Jubel sofort steht */
    vorladen(keys) { (window.requestIdleCallback || (f => setTimeout(f, 400)))(() => [...new Set(keys)].forEach(k => { new Image().src = gross(k); })); },
    da: () => !!document.querySelector('.jb:not(.weg)'),

    /* o: { bg, kicker, keys: Bilder der Gruppe (der Stärkste zuerst), wer, dmg, gold, coins, amber, dauer } */
    async sieg(o, done) {
      const el = rahmen('sieg', o.bg, band(o.kicker, 'Sieg!'),
        `${o.dmg ? `<div class="jb-tafel"><b>Am stärksten: ${o.wer}</b><span>${AG.fmt(o.dmg)} Schaden</span></div>` : ''}${lohn([['ic_gold', o.gold], ['ic_star', o.coins], ['ic_amber', o.amber]])}<p class="jb-tipp">Tippen geht sofort weiter</p>`);
      let t = 0, zu = false; const seit = performance.now();
      const weiter = () => { if (zu) return; zu = true; clearTimeout(t); weg(el); done(); };
      el.onclick = () => { if (performance.now() - seit > 350) weiter(); };   // ein Tipp, der noch dem Kampf galt, überspringt nichts
      el._zu = weiter;
      const imgs = await bilder([...o.keys.map(gross), o.bg]) || [];
      if (zu) return;
      const mid = el.querySelector('.jb-mid');
      mid.innerHTML = gruppe(mid, imgs, o.keys); mid.insertAdjacentHTML('afterbegin', strahl(mid.clientWidth / 2, mid.clientHeight * 0.55));
      el.insertAdjacentHTML('beforeend', `<div class="jb-regen">${regen(el.clientWidth, el.clientHeight)}</div>`);
      el.classList.add('los'); zaehle(el, 750);
      t = setTimeout(weiter, o.dauer || 2800);
    },

    /* o: { bg, kicker, titel, sterne, text, items, werte: [[Bild, Zahl]], keys: Gruppe statt Truhe, ruhig, knoepfe: [[Text, fn, leise]] } */
    async truhe(o) {
      const items = (o.items || []).slice().sort((a, b) => RANG.indexOf(AG.ITEMS[a].rarity) - RANG.indexOf(AG.ITEMS[b].rarity)), leer = !!o.keys;
      const st = o.sterne ? `<div class="jb-sterne">${[0, 1, 2].map(k => `<img class="${k < o.sterne ? 'an' : 'aus'}" src="${U('ic_star')}" alt="" style="--d:${(0.45 + k * 0.2).toFixed(2)}s">`).join('')}</div>` : '';
      const el = rahmen(`truhe${o.ruhig ? ' ruhig' : ''}${leer ? ' leer' : ''}`, o.bg, band(o.kicker, o.titel) + st + `<p class="jb-text">${o.text}</p>`,
        `${lohn(o.werte || [])}<div class="jb-kn">${o.knoepfe.map(([t, , leise], i) => `<button class="btn ${leise ? 'ghost' : 'primary'} big" data-k="${i}">${t}</button>`).join('')}</div>`);
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (el.classList.contains('weg')) return; weg(el); o.knoepfe[+b.dataset.k][1](); });
      el._zu = () => { if (!el._fertig) jetzt(); };
      const imgs = await bilder([...(leer ? o.keys.map(gross) : [U('ic_chest_closed'), U('truhe_offen'), ...items.map(stueck)]), o.bg]) || [];
      if (!el.isConnected) return;
      const mid = el.querySelector('.jb-mid'), W = mid.clientWidth, H = mid.clientHeight, T = o.sterne ? 1.05 : 0.6, auf = T + 0.62;   // T: die Truhe landet, auf: sie springt auf
      let ende = 1.5;
      if (leer) { mid.innerHTML = gruppe(mid, imgs, o.keys); if (!o.ruhig) mid.insertAdjacentHTML('afterbegin', strahl(W / 2, mid.clientHeight * 0.55)); }
      else { mid.innerHTML = this.beute(items, W, H, auf, o.ruhig); ende = auf + 0.55 + items.length * 0.13; }
      el.style.setProperty('--auf', auf + 's'); el.style.setProperty('--ende', (leer ? 0.9 : auf + 0.25 + items.length * 0.13).toFixed(2) + 's');
      const jetzt = () => { if (el._fertig) return; el._fertig = el._jetzt = true; el.classList.add('offen');
        el.getAnimations({ subtree: true }).forEach(a => { if (a.effect.getComputedTiming().iterations !== Infinity) a.finish(); }); };
      el.addEventListener('click', e => { if (!el._fertig) { e.stopPropagation(); jetzt(); } }, true);
      // lange Namen: Schrift kleiner, bis sie auf die Karte passen
      mid.querySelectorAll('.jb-kt b').forEach(b => { for (let s = parseFloat(getComputedStyle(b).fontSize); (b.scrollWidth > b.clientWidth || b.scrollHeight > b.clientHeight) && s > 9; s -= 0.5) b.style.fontSize = s + 'px'; });
      mid.querySelectorAll('.jb-kt').forEach(b => { b.onclick = () => AG.UI.itemTip(b, { id: b.dataset.id }); });
      el.classList.add('los'); zaehle(el, leer ? 1000 : (auf + 0.3 + items.length * 0.13) * 1000);
      setTimeout(() => el.classList.add('offen'), auf * 1000);
      setTimeout(() => { el._fertig = true; }, (ende + 0.4) * 1000);
    },

    /* Truhe und Beute auf W × H Punkten: bis fünf Stücke als Karten mit Namen im Bogen über der Truhe, mehr als Kacheln in Reihen */
    beute(items, W, H, auf, ruhig) {
      const n = items.length, karten = n && n <= 5, K = [], cx = W / 2;
      let c, k = Math.min(1.1, H / 372, W / 393);
      if (karten) {
        const kc = Math.max(k, Math.min(0.86, H / (n > 3 ? 308 : 195))), z = (n > 3 ? 92 / 96 : 1) * kc, w = 96 * z, h = 140 * z, b = [0, [[0, 0]], [[-1, 8], [1, 8]], [[0, 0], [-1, 50], [1, 50]], [[-0.5, 0], [0.5, 0], [-1, 144], [1, 144]], [[0, 0], [-1, 22], [1, 22], [-1.212, 168], [1.212, 168]]][n], wx = Math.min([0, 0, 92, 126, 143, 118][n] * kc, (cx - 6 - w / 2) / (n === 5 ? 1.212 : 1));   // auf kleinen Bildschirmen schrumpft eher die Truhe als die Karten
        b.forEach(([x, y]) => K.push({ x: cx + x * wx, y: y * kc, w, h }));
        c = Math.min((n > 3 ? 184 : 201) * k, n % 2 ? H - h + 2 : 999);
      } else if (n) {
        const m = n <= 6 ? 3 : n <= 8 ? 4 : n <= 10 ? 5 : 6, r = Math.ceil(n / m), t = Math.min({ 3: 84, 4: 78, 5: 66, 6: 56 }[m] * k, (H - 150 * k) / r - 8), g = 9;
        for (let i = 0, z = 0; z < r; z++) { const q = Math.floor(n / r) + (z >= r - n % r && n % r ? 1 : 0); for (let j = 0; j < q; j++, i++) K.push({ x: cx + (j - (q - 1) / 2) * (t + g), y: z * (t + g), w: t, h: t }); }
        c = Math.min(201 * k, H - r * (t + g) - 4);
      } else c = Math.min(250, H - 20);
      const top = n ? H - c + 4 : (H - c) / 2, mx = cx, my = top + c * 0.4;
      const licht = K.map((q, i) => { const f = C[AG.ITEMS[items[i]].rarity], ox = mx + (q.x - cx) * 0.28, y = q.y + q.h * 0.3, b = q.w * 0.6, a = karten ? 1 : 0.6;
        return `<defs><linearGradient id="jbg${i}" gradientUnits="userSpaceOnUse" x1="${ox}" y1="${my}" x2="${q.x}" y2="${y}"><stop offset="0" stop-color="rgb(${f})" stop-opacity="${0.95 * a}"/><stop offset=".45" stop-color="rgb(${f})" stop-opacity="${0.6 * a}"/><stop offset="1" stop-color="rgb(${f})" stop-opacity="0"/></linearGradient></defs><path d="M${ox - 9} ${my + 12}L${q.x - b} ${y}L${q.x + b} ${y}L${ox + 9} ${my + 12}Z" fill="url(#jbg${i})"/>`; }).join('');
      return `${ruhig ? '' : strahl(cx, my)}<svg class="jb-licht" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${licht}</svg>
        <span class="jb-box" style="left:${(cx - c / 2).toFixed(1)}px;top:${top.toFixed(1)}px;width:${c.toFixed(1)}px;height:${c.toFixed(1)}px;--d:${(auf - 0.62).toFixed(2)}s"><i class="blitz"></i><img class="zu" src="${U('ic_chest_closed')}" alt=""><img class="auf" src="${U('truhe_offen')}" alt=""></span>`
        + K.map((q, i) => { const id = items[i], I = AG.ITEMS[id];
          return `<button class="jb-kt ${karten ? 'karte' : 'kachel'} r-${I.rarity}" data-id="${id}" aria-label="${I.name}" style="left:${(q.x - q.w / 2).toFixed(1)}px;top:${q.y.toFixed(1)}px;width:${q.w.toFixed(1)}px;height:${q.h.toFixed(1)}px;--k:${(q.w / 96).toFixed(3)};--c:${C[I.rarity]};--fx:${(mx - q.x).toFixed(0)}px;--fy:${(my - q.y - q.h / 2).toFixed(0)}px;--d:${(auf + 0.1 + (n - 1 - i) * 0.13).toFixed(2)}s">${karten ? `<img src="${stueck(id)}" alt=""><b>${I.name}</b>` : `<span class="slot mini r-${I.rarity}">${AG.icon(I.icon, 'item')}</span>`}</button>`; }).join('');
    },

    /* Neuer Held: seine Figur groß in seiner Farbe */
    async held(id, bg, knopf, done) {
      const H = AG.HEROES[id];
      const el = rahmen('neu', bg, band('Neuer Held in deiner Sammlung', H.name), `<div class="jb-tafel"><b>${H.title}</b><span>${AG.ROLES[H.role]}</span></div><div class="jb-kn"><button class="btn primary big">${knopf}</button></div>`);
      el.style.setProperty('--hf', H.color);
      el.querySelector('.btn').onclick = () => { if (el.classList.contains('weg')) return; weg(el); done(); };
      const imgs = await bilder([gross(id), bg]) || [], mid = el.querySelector('.jb-mid');
      mid.innerHTML = gruppe(mid, imgs, [id]); mid.insertAdjacentHTML('afterbegin', strahl(mid.clientWidth / 2, mid.clientHeight * 0.55));
      el.insertAdjacentHTML('beforeend', `<div class="jb-regen">${regen(el.clientWidth, el.clientHeight)}</div>`);
      el.classList.add('los');
    }
  };
})();
