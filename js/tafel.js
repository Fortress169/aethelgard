/* Die Tafel „Welches Stück wozu?“: alle Fundstücke mit Zeichen auf einen Blick, je Gebietsschatz fünf Familien. Links steht, wann ein Stück loslegt, oben, was dann passiert.
   Stücke mit zwei Zeichen sitzen im Kreuzungspunkt, die mit einem auf der Schräge. Noch nicht Entdecktes (S.pk.fs) bleibt ein Schattenriss.
   Antippen zeigt unten, was es macht, und hebt die Reihe hervor, zu der es passt.
     AG.Tafel.open({ id: gleich markiertes Stück, onClose })   aus dem Laden (js/screens/shop.js) */
(function () {
  let FAM = ['jagd', 'dorn', 'bluete', 'mond', 'pilz'];
  const ts = () => { const r = AG.Expedition.run(); return r && r.ts ? 1 : 0; };
  const WENN = { jagd: 'trifft kritisch', dorn: 'wird getroffen', mond: 'nutzt Fähigkeit', bluete: 'wird geheilt', pilz: 'vergiftet', kristall: 'bekommt Schild', erz: 'trifft' };
  const DANN = { jagd: 'Angriff', dorn: 'Schild', mond: 'Mana', bluete: 'Heilung', pilz: 'Gift', kristall: 'Schild', erz: 'Wucht' };
  /* Was das Ergebnis in der nächsten Reihe bewirkt (Regel: js/chain.js) */
  const PASST = { jagd: 'Mehr Angriff macht Krits stärker', dorn: 'Mit Schild hält er mehr Treffer aus', mond: 'Mana bringt die Fähigkeit schneller', bluete: 'Heilung löst diese Reihe aus', pilz: 'Gift löst diese Reihe aus', kristall: 'Schild löst diese Reihe aus', erz: 'Wucht bricht die Rüstung der Gegner' };
  const plain = s => String(s).replace(/\u00ad/g, '');
  AG.Tafel = {
    /* → { rein: { Familie: [Stücke] }, zwei: { 'a>c': Stück } } */
    ordnung() {
      const F = AG.FINDS, rein = {}, zwei = {}; FAM = ts() ? ['jagd', 'mond', 'pilz', 'kristall', 'erz'] : ['jagd', 'dorn', 'bluete', 'mond', 'pilz']; FAM.forEach(f => { rein[f] = []; });
      Object.keys(F).forEach(id => { const D = F[id]; if (D.mix || D.glanz || D.ei || !D.fam || !AG.inTreasure(id, ts())) return; if (D.fam.length > 1) zwei[D.fam[0] + '>' + D.fam[1]] = id; else rein[D.fam[0]].push(id); });
      FAM.forEach(f => rein[f].sort((a, b) => (F[a].gx == null ? 0 : 1 + F[a].gx) - (F[b].gx == null ? 0 : 1 + F[b].gx) || F[a].ex - F[b].ex));
      return { rein, zwei };
    },
    open({ id, onClose } = {}) {
      if (document.querySelector('.sheet.tf')) return;
      const F = AG.FINDS, O = this.ordnung(), seen = () => (AG.Save.state.pk || {}).fs || {}, neu = k => !seen()[k], pic = k => `<img src="${AG.iconSrc(F[k].icon)}" alt="" draggable="false"${neu(k) ? ' class="un"' : ''}>`;
      const sg = f => `<i style="--c:${AG.FAMS[f].col}">${AG.famSvg(f)}</i>`, D = k => F[k] && F[k].fam && !F[k].mix && !F[k].glanz && !F[k].ei;
      // sel = angetipptes Stück, eck = aufgeschlagenes Feld auf der Schräge
      let sel = D(id) ? id : null, eck = sel && F[sel].fam.length < 2 ? F[sel].fam[0] : null;
      const s = AG.UI.sheet('', { center: true, bare: true, wrap: 'tf-wrap', cls: 'tf', onClose });
      const kennt = L => L.filter(k => !neu(k)).length;
      const unten = () => {
        if (sel) { const [a, c = a] = F[sel].fam, zu = neu(sel);
          return `<div class="gr">${pic(sel)}</div><div class="tx"><h4>${zu ? 'Noch unentdeckt' : plain(F[sel].name)}</h4><p>${zu ? (a === c ? `Ein Stück der Familie ${AG.FAMS[a].name}.` : `Ein Held ${WENN[a]}: Dann gibt es ${DANN[c]}.`) : AG.kurzText(sel)}</p>${a === c ? '' : `<span class="we">${sg(c)}<em>${PASST[c]}</em></span>`}</div>${eck ? '<button class="zu" data-zu aria-label="Zurück">‹</button>' : ''}`; }
        if (eck) return `<div class="tx al"><h4>${sg(eck)}<span>Familie ${AG.FAMS[eck].name}</span><small>${kennt(O.rein[eck])} von ${O.rein[eck].length}<s> gefunden</s></small></h4><div class="al-g">${O.rein[eck].map(k => `<button data-t="${k}" aria-label="${neu(k) ? 'Noch nicht gefunden' : plain(F[k].name)}">${pic(k)}</button>`).join('')}</div></div>`;
        return '<div class="tx mi"><h4>So liest du die Tafel</h4><p>Such links, was dein Held oft macht. Seine Reihe zeigt, was daraus werden kann.</p></div>'; };
      const draw = () => {
        const [a, c] = sel ? [F[sel].fam[0], F[sel].fam[1] || F[sel].fam[0]] : [eck, eck], an = f => a ? f ? 'an' : 'aus' : '';
        s.el.innerHTML = `<h3>Welches Stück wozu?</h3><p class="wie">Links: wann es losgeht. Oben: was dann passiert.</p>
          <div class="g"><div class="ec"><b>Dann</b><b>Wenn er</b></div>${FAM.map(f => `<div class="ko sp ${an(f === c)}">${sg(f)}<span>${DANN[f]}</span></div>`).join('')}
          ${FAM.map(z => `<div class="ko ze ${an(z === a || z === c)}">${sg(z)}<span>${WENN[z]}</span></div>${FAM.map(x => { const ort = z === a && x === c, zu = z === c && a !== c;
            if (z === x) { const L = O.rein[z]; return `<button class="fe di ${ort ? 'go' : zu ? 'zu' : an(0)}" style="--c:${AG.FAMS[z].col};--b:${AG.FAMS[z].bg}" data-e="${z}" aria-label="Familie ${AG.FAMS[z].name}">${[...L.filter(k => !neu(k)), ...L.filter(neu)].slice(0, 3).map(pic).join('')}<u>${L.length}</u></button>`; }
            const k = O.zwei[z + '>' + x]; return `<button class="fe ${ort ? 'go' : zu ? 'zu' : an(0)}" data-t="${k}" aria-label="${neu(k) ? 'Noch nicht gefunden' : plain(F[k].name)}">${pic(k)}</button>`; }).join('')}`).join('')}</div>
          <div class="in"><i class="hi"></i><i class="ra"></i>${unten()}</div>
          <div class="mx-row"><button class="mx-btn wood" data-a="alle">Alle Funde</button><button class="mx-btn gold" data-a="zu">Schließen</button></div>`;
        const h = s.el.querySelector('.tx h4 > span') || s.el.querySelector('.tx h4'), e = s.el.querySelector('.we em');
        if (h && !h.children.length) for (let f = 17; h.scrollWidth > h.clientWidth && f > 13;) h.style.fontSize = `${f -= 0.4}px`;
        if (e) for (let f = 13; e.scrollWidth > e.clientWidth && f > 11;) e.style.fontSize = `${f -= 0.3}px`;
        s.el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t; if (!b.closest('.in')) eck = null; sel = sel === k ? null : k; draw(); });
        s.el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const f = b.dataset.e; eck = eck === f && !sel ? null : f; sel = null; draw(); });
        const z = s.el.querySelector('[data-zu]'); if (z) z.onclick = () => { sel = null; draw(); };
        s.el.querySelector('[data-a=zu]').onclick = s.close; s.el.querySelector('[data-a=alle]').onclick = () => { s.close(); setTimeout(() => AG.UI.codex('finds'), 60); };
      };
      draw();
    }
  };
})();
