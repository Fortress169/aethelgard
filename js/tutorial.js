/* Geführter erster Lauf: ein leuchtender Rahmen und ein kurzer Satz zeigen den nächsten Schritt.
   Nichts blockiert – man kann jederzeit etwas anderes tippen. Endet mit dem ersten gewonnenen Kampf.
   Im Laden und beim Aufstellen spricht im Flüsterwald der Igel (js/igel.js); Rahmen und Punkt zeichnet auch für ihn diese Datei.
   Danach (und für alte Spielstände) gibt es nur noch einmalige Tipps beim ersten Öffnen von Helden und Beute. */
AG.Tut = {
  start() {
    if (this.timer) return;
    this.layer = document.createElement('div');
    this.layer.className = 'coach';
    this.layer.innerHTML = '<div class="coach-ring"></div><div class="coach-dot"></div><div class="coach-tip"></div>';
    document.body.appendChild(this.layer);
    this.timer = setInterval(() => this.tick(), 200);
  },

  st() { const S = AG.Save.state; return S && (S.tut || (S.tut = { done: 1, seen: { heroes: 1, loot: 1 } })); },
  done() { const T = this.st(); if (T && !T.done) { T.done = 1; AG.Save.write(); this.hide(); } },

  /* Was ist gerade der nächste sinnvolle Schritt? → { el | rect, text, drag } */
  step() {
    const $ = s => document.querySelector(s), vis = el => el && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden';
    const E = AG.Expedition, run = E.run && E.run(), B = AG.Battle;
    const rc = $('.sheet.recruit');
    if (rc) {
      const c = rc.querySelector('.rc-card:not(.off):not(.empty)'), igel = AG.Igel && AG.Igel.an(run);   // der Igel sagt es unten im Infofeld
      if (run && !run.army.length) return c && { el: c, below: true, text: igel ? '' : 'Heuere deinen ersten Helden an – er ist gratis.' };
      // solange noch Platz auf dem Feld ist und Sternfunken reichen: weiter anheuern (allein verliert man den ersten Kampf)
      if (c && run && run.army.length < E.teamSize()) return { el: c, below: true, text: igel ? '' : 'Mehr Helden, mehr Chancen: noch einen!' };
      return { el: rc.querySelector('[data-a=done]') };
    }
    const np = $('.np-pop [data-a=go]');
    if (vis(np)) return { el: np };
    // andere offene Fenster (Einstellungen, Ergebnis …): nicht dazwischenfunken
    if ([...document.querySelectorAll('.sheet-wrap')].some(vis)) return null;
    if (B && B.active()) {
      if (B.phase !== 'prep' || !B.heroes) return null;
      if ($('.bt-result.show')) return null;
      const on = B.boardHeroes();
      if (B.benchList().length && on.length < B.teamSize()) {
        // freies Feld in der Mitte suchen
        const used = new Set(on.map(h => h.r * 5 + h.c));
        let to = null;
        for (const r of [5, 4, 6]) { for (const col of [2, 1, 3, 0, 4]) if (!used.has(r * 5 + col)) { to = B.tile(r, col); break; } if (to) break; }
        const cv = B.cv.getBoundingClientRect(), a = B.benchSlot(0);
        if (to) return { drag: [cv.left + a.x, cv.top + a.y - 14, cv.left + to.x, cv.top + to.y - 10],
          text: on.length ? 'Zieh auch die anderen aufs Feld.' : 'Zieh deinen Helden auf ein Feld.' };
      }
      if (B.boardHeroes().length) return { el: B.q('go') };
      return null;
    }
    const c = $('.content'), scr = c && (c.className.match(/screen-(\w+)/) || [])[1];
    if (scr === 'expedition') { const n = $('.exp-node.open'); return n && { el: n, text: 'Wähle deinen ersten Kampf.' }; }
    if (run) return null;
    if (scr === 'map') { const g = $('.pm-panel [data-a=go]'); return vis(g) && { el: g, text: 'Dein erstes Abenteuer.' }; }
    return { el: $('[data-tab=map]'), text: 'Hier beginnt dein Abenteuer.', frei: $('.vl-bar') };   // der Satz steht über Dorfkasse und Aufgaben
  },

  tick() {
    const T = this.st();
    if (!T || !AG.UI.inGame || document.hidden) return this.hide();
    this.once(T);
    let s = null;
    try { s = (AG.Igel && AG.Igel.zeig()) || (T.done ? this.later() : this.step()); } catch (e) { s = null; }
    if (!s || (!s.el && !s.rect && !s.drag)) return this.hide();
    // Liegt ein anderes Fenster über dem Ziel (z. B. der Gegner-Bildschirm), leuchtet nichts durch
    const oben = [...document.querySelectorAll('.sheet-wrap')].filter(w => w.getClientRects().length).pop();
    if (oben && (s.el || s.wo) && !oben.contains(s.el || s.wo)) return this.hide();
    // Gleitet das Fenster noch herein oder schließt es gerade, wartet der Rahmen, sonst säße er kurz daneben
    const fe = oben && oben.querySelector('.sheet');
    if (fe && (!oben.classList.contains('open') || +getComputedStyle(fe).opacity < .995)) return this.hide();
    const L = this.layer, ring = L.firstChild, dot = ring.nextSibling, tip = L.lastChild, neu = !L.classList.contains('on');
    L.classList.add('on');
    if (neu) ring.style.transition = 'none';   // frisch eingeblendet: gleich an der richtigen Stelle, nicht vom alten Platz herüber
    // Selbsterklärende Knöpfe bekommen nur den Rahmen, keinen zusätzlichen Satz
    tip.style.display = s.text ? 'block' : 'none';
    if (s.text && tip.textContent !== s.text) tip.textContent = s.text;
    // Rahmen um ein Ziel, wandernder Punkt für einen Griff – oder beides zusammen
    let r = null;
    if (s.el || s.rect) {
      r = s.el ? s.el.getBoundingClientRect() : s.rect;
      if (!r.width) return this.hide();
      const pad = s.pad != null ? s.pad : 6, round = !s.rund && Math.abs(r.width - r.height) < 6;
      Object.assign(ring.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px',
        borderRadius: round ? '50%' : `${s.rund || 16}px` });
    }
    ring.style.display = r ? 'block' : 'none';
    if (neu) { ring.offsetWidth; ring.style.transition = ''; }
    dot.style.display = s.drag ? 'block' : 'none';
    if (s.drag) {
      const [x1, y1, x2, y2] = s.drag;
      dot.style.setProperty('--x1', x1 + 'px'); dot.style.setProperty('--y1', y1 + 'px');
      dot.style.setProperty('--x2', x2 + 'px'); dot.style.setProperty('--y2', y2 + 'px');
      if (!r) r = { left: Math.min(x1, x2) - 30, right: Math.max(x1, x2) + 30, top: Math.min(y1, y2) - 30, bottom: Math.max(y1, y2) + 30 };
    }
    if (!s.text) return;
    // Satz über das Ziel, sonst darunter – immer ganz im Bild
    const W = tip.offsetWidth, H = tip.offsetHeight, m = 12;
    const x = Math.min(innerWidth - W - m, Math.max(m, (r.left + r.right) / 2 - W / 2));
    const above = !s.below && r.top - H - 16 > 70;
    tip.style.left = x + 'px'; tip.style.top = (above ? (s.frei ? s.frei.getBoundingClientRect().top - H - 8 : r.top - H - 14) : r.bottom + 14) + 'px';
  },

  /* Nach dem ersten Lauf führt nur noch Neues: der erste Griff in den Rucksack (der Laden weiß, was dran ist) */
  later() {
    const sh = AG.Screens.expedition._shop;
    return sh && sh.coach ? sh.coach() : null;
  },

  hide() { if (this.layer) this.layer.classList.remove('on'); },

  /* Einmalige Tipps beim ersten Besuch – nur wenn gerade nichts anderes offen ist */
  once(T) {
    T.seen = T.seen || {};
    const c = document.querySelector('.content'), scr = c && (c.className.match(/screen-(\w+)/) || [])[1];
    if (!c || document.querySelector('.sheet-wrap, .mx-pop, .tipbox') || (AG.Battle && AG.Battle.active())) { this.since = 0; return; }
    const key = scr === 'building' ? (document.querySelector('.ws-grid') ? 'forge' : document.querySelector('.al-recs') ? 'brew' : document.querySelector('.gd-list') ? 'guild' : scr) : scr;
    // Zurück von der ersten Expedition: Im Dorf liegt schon Gold bereit
    if (scr === 'village' && T.kasse && T.done && !AG.Save.state.run) {
      if ((this.since = (this.since || 0) + 1) < 3) return;
      const el = document.querySelector('.vl-kasse'); this.since = 0; if (!el) return;
      delete T.kasse; AG.Save.write();
      return AG.UI.tip(el, 'Das ist die Dorfkasse. Mooswinkel zahlt dir Gold, auch wenn du nicht spielst. Tippe darauf, um es abzuholen.');
    }
    const map = {
      heroes: ['.hx[data-h]:not(.locked), [data-h]', 'Tippe einen Helden an: Ausrüstung, Werte und Training.'],
      loot: ['.mx-grid [data-u]', 'Tippe einen Gegenstand an – du siehst sofort, wem er am meisten bringt.'],
      forge: ['.ws-grid [data-u]', 'Neu: Die Schmiede verbessert Ausrüstung. Tippe ein Teil an – jede Stufe gibt +12\u00a0% auf seine Werte.'],
      guild: ['.gd-row', 'Neu: Schick Helden auf Aufträge. Sie bringen Gold, Bernstein oder Ausrüstung – passt ein Held zum Wunsch, gibt es mehr.'],
      brew: ['.al-rec', 'Neu: Braue hier Tränke. Sie warten im Regal, und beim Aufbruch nimmst du einen mit – er wirkt die ganze Expedition.']
    }[key];
    if (!map || T.seen[key]) { this.since = 0; return; }
    // kurz warten, bis der Bildschirm ruhig steht
    if ((this.since = (this.since || 0) + 1) < 3) return;
    const el = document.querySelector(map[0]);
    if (!el) return;
    T.seen[key] = 1; AG.Save.write(); this.since = 0;
    AG.UI.tip(el, map[1]);
  }
};
