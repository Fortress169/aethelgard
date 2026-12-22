/* Schrittweise Freischaltung: Sobald ein neues System offen ist (AG.UNLOCKS in data.js), erscheint
   – in Ruhe zurück auf Karte oder im Dorf – eine Karte mit Bild, kurzer Erklärung und „Hingehen“. */
AG.Unlock = {
  start() { if (!this.timer) this.timer = setInterval(() => this.check(), 400); },

  /* Karten zum Rucksack (Fundstücke, Vereinen, Verschmelzen) kommen nicht direkt hintereinander: frühestens drei Minuten nach der
     letzten. Was bis dahin im Laden auftaucht, erklärt der Laden selbst im passenden Moment (shop: immer erst dort).
     Spielstände, die beim Erscheinen von „Verschmelzen“ schon weiter waren (pk.mwait), sehen die Karte nur im Laden. */
  PACK_GAP: 180000,
  pending() {
    const S = AG.Save.state; if (!S || !S.unl) return [];
    const wait = Date.now() - ((S.pk && S.pk.card) || 0) < this.PACK_GAP;
    return AG.UNLOCKS.filter(u => AG.unl(u.id) && !S.unl[u.id] && !u.shop && !(wait && u.scene) && !(u.id === 'verschmelzen' && S.pk && S.pk.mwait));
  },

  check() {
    const S = AG.Save.state;
    if (!S || !AG.UI.inGame || document.hidden || S.run || (AG.Battle && AG.Battle.active && AG.Battle.active())) { this.calm = 0; return; }
    const c = document.querySelector('.content'), scr = c && (c.className.match(/screen-(\w+)/) || [])[1];
    const busy = document.querySelector('.sheet-wrap, .tipbox, .toast') || !['map', 'village'].includes(scr);
    if (busy) { this.calm = 0; return; }
    const u = this.pending()[0];
    if (!u) return;
    // erst wenn der Bildschirm einen Moment ruhig steht
    if ((this.calm = (this.calm || 0) + 1) < 3) return;
    this.calm = 0;
    this.show(u);
  },

  show(u) {
    const S = AG.Save.state;
    S.unl[u.id] = 1;
    // die Dorfkasse startet nicht leer: zwei Stunden Gold liegen schon bereit
    if (u.id === 'kasse') S.till = Date.now() - 2 * 3600000;
    // der Rucksack ist kein Ort: seine Karte zeigt ihn selbst, gepackt wird im nächsten Laden
    if (u.pack) { const P = S.pk = S.pk || {}; if (!P.seen) P.seen = 1; }
    AG.Save.write();
    const s = this.card(u, () => { AG.UI.badges(); if (AG.UI.tab === 'village' && !AG.UI.viewName) AG.UI.rerender(); });
    const go = s.el.querySelector('[data-a=visit]');
    if (go) go.onclick = () => { s.close(); setTimeout(() => this.visit(u), 60); };
  },

  /* Die Karte selbst (auch der Laden zeigt sie, wenn dort zum ersten Mal ein Fundstück liegt oder sich etwas vereinen lässt) */
  card(u, onClose) {
    const S = AG.Save.state;
    if (u.pack || u.scene) { (S.pk = S.pk || {}).card = Date.now(); AG.Save.write(); }
    const pic = u.scene ? `<div class="ul-pic pk-pic">${AG.packScene(u.scene)}<i class="ul-shine"></i></div>`
      : u.pack ? `<div class="ul-pic pk-pic">${AG.packDemo(AG.Expedition.trupp().flatMap(h => AG.wornBy(h).map(w => ({ h, id: w.id }))))}<i class="ul-shine"></i></div>`
      : `<div class="ul-pic"><img src="assets/backgrounds/${u.img}.webp" alt="" draggable="false"><i class="ul-shine"></i></div>`;
    const s = AG.UI.sheet(`<div class="mx-pop-in np ul-card${u.pack || u.scene ? ' pk-card' : ''}">
        <div class="np-kicker">${u.kicker}</div>
        <h3>${u.name}</h3>
        ${pic}
        <p class="np-text">${u.text}</p>
        <div class="mx-row${u.go ? '' : ' one'}">${u.go ? '<button class="mx-btn wood" data-a="later">Später</button><button class="mx-btn gold" data-a="visit">Hingehen</button>' : '<button class="mx-btn gold" data-a="later">Verstanden</button>'}</div>
      </div>`, { center: true, cls: 'mx-pop ul-pop', onClose });
    s.el.querySelector('[data-a=later]').onclick = s.close;
    return s;
  },

  visit(u) {
    const g = u.go;
    if (g === 'village') return AG.UI.go('village');
    if (g === 'pruefung') { AG.UI.go('map'); return setTimeout(() => AG.Challenge.pop(), 120); }
    if (g === 'sternwarte') { AG.Screens.sternwarte.from = 'village'; return AG.UI.view('sternwarte'); }
    // Gebäude: gleich auf dem passenden Reiter (Werkstatt-Neuheit → Werkstatt, sonst Ausbau)
    AG.Screens.building.tab[g] = ['werkstatt', 'brauen', 'auftraege'].includes(u.id) ? 'ws' : 'up';
    AG.UI.view('building', g);
  }
};
AG.Unlock.start();
