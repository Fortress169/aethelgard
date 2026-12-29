/* Schrittweise Freischaltung: Sobald ein neues System offen ist (AG.UNLOCKS in data.js), erscheint
   – in Ruhe zurück auf Karte oder im Dorf – eine Karte mit Bild, kurzer Erklärung und „Hingehen“. */
AG.Unlock = {
  start() { if (!this.timer) this.timer = setInterval(() => this.check(), 400); },

  /* Höchstens eine Karte je Expedition: Die nächste kommt erst, wenn wieder eine gewertet ist (S.ex). Was bis dahin im Laden auftaucht,
     erklärt der Laden selbst im passenden Moment (shop: immer erst dort). Der Rucksack und die Waldfunde kommen vor allem anderen.
     Neues in Mooswinkel (places) muss darauf nicht warten: Solange der Wald noch aufgeht, leuchtet am Reiter „Dorf“ der Punkt, und die
     Karte kommt beim Betreten des Dorfs.
     vet: nur für Spielstände von vor dem großen Rucksack (pk.vet). */
  open() {
    const S = AG.Save.state; if (!S || !S.unl) return [];
    return AG.UNLOCKS.filter(u => (u.vet ? S.pk && S.pk.vet : AG.unl(u.id)) && !S.unl[u.id] && !u.shop);
  },
  places() { return this.open().filter(u => u.go && u.go !== 'pruefung'); },
  pending(scr) {
    const S = AG.Save.state, P = this.places();
    if (scr === 'village' && P.length) return P;
    return !S || (S.pk && S.pk.cardEx === (S.ex || 0)) ? [] : this.open().filter(u => (S.ex || 0) >= AG.EX_ALL || !P.includes(u));
  },

  check() {
    const S = AG.Save.state;
    if (!S || !AG.UI.inGame || document.hidden || S.run || (AG.Battle && AG.Battle.active && AG.Battle.active())) { this.calm = 0; return; }
    const c = document.querySelector('.content'), scr = c && (c.className.match(/screen-(\w+)/) || [])[1];
    const busy = document.querySelector('.sheet-wrap, .tipbox, .toast') || !['map', 'village'].includes(scr);
    if (busy) { this.calm = 0; return; }
    const u = this.pending(scr)[0];
    if (!u) return;
    // erst wenn der Bildschirm einen Moment ruhig steht
    if ((this.calm = (this.calm || 0) + 1) < 3) return;
    this.calm = 0;
    this.show(u, scr);
  },

  show(u, scr) {
    const S = AG.Save.state;
    // Im Flüsterwald bringt der Igel alles für den Rucksack als Handgriff bei (js/igel.js), in der Kristallgrotte ist es bekannt: Die Karte zeigt nur, was es jetzt zu finden gibt
    if (u.gx || ((u.pack || u.ex) && !u.go && AG.Igel && AG.Igel.wald())) return this.neu(u);
    S.unl[u.id] = 1; if (scr !== 'village' || !u.go) (S.pk = S.pk || {}).cardEx = S.ex || 0;
    // die Dorfkasse startet nicht leer: zwei Stunden Gold liegen schon bereit
    if (u.id === 'kasse') S.till = Date.now() - 2 * 3600000;
    // der Rucksack ist kein Ort: seine Karte zeigt ihn selbst, gepackt wird im nächsten Laden
    if (u.pack) { const P = S.pk = S.pk || {}; if (!P.seen) P.seen = 1; }
    AG.Save.write();
    const s = this.card(u, () => { AG.UI.badges(); if (AG.UI.tab === 'village' && !AG.UI.viewName) AG.UI.rerender(); });
    const go = s.el.querySelector('[data-a=visit]');
    if (go) go.onclick = () => { s.close(); setTimeout(() => this.visit(u), 60); };
  },

  /* Nur Bilder: was mit der nächsten Expedition dazukommt */
  neu(u) {
    const S = AG.Save.state, P = S.pk = S.pk || {}, reihe = u.gx || (u.ex && !P.vet) ? AG.newFinds(u) : '';
    S.unl[u.id] = 1; if (u.pack && !P.seen) P.seen = 1;
    if (reihe) P.cardEx = S.ex || 0;
    AG.Save.write(); if (!reihe) return;
    const s = AG.UI.sheet(`<div class="mx-pop-in np ul-card ul-neu">
        <div class="np-kicker">${u.gx ? 'In der Kristallgrotte' : 'Im Flüsterwald'}</div>
        <h3>Neu zu finden</h3>
        ${reihe}
        <div class="mx-row one"><button class="mx-btn gold" data-a="later">Weiter</button></div>
      </div>`, { center: true, cls: 'mx-pop ul-pop', onClose: () => AG.UI.badges() });
    s.el.querySelector('[data-a=later]').onclick = s.close;
  },

  /* Die Karte selbst (auch der Laden zeigt sie, wenn dort zum ersten Mal ein Fundstück liegt oder sich etwas vereinen lässt) */
  card(u, onClose) {
    const pic = u.scene ? `<div class="ul-pic pk-pic">${AG.packScene(u.scene)}<i class="ul-shine"></i></div>`
      : u.pack ? `<div class="ul-pic pk-pic">${AG.packDemo(AG.Expedition.trupp().flatMap(h => AG.wornBy(h).map(w => ({ h, id: w.id }))))}<i class="ul-shine"></i></div>`
      : `<div class="ul-pic"><img src="assets/backgrounds/${u.img}.webp" alt="" draggable="false"><i class="ul-shine"></i></div>`;
    const s = AG.UI.sheet(`<div class="mx-pop-in np ul-card${u.pack || u.scene ? ' pk-card' : ''}">
        <div class="np-kicker">${u.kicker}</div>
        <h3>${u.name}</h3>
        ${pic}
        <p class="np-text">${u.text}</p>
        ${u.ex && !u.shop && !AG.Save.state.pk.vet ? AG.newFinds(u) : ''}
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
