/* Griffe: was überall im Spiel gleich funktioniert, egal auf welchem Bildschirm.
   1. Gesperrter Knopf (AG.UI.no / AG.UI.lock): wackelt kurz und sagt in einer Blase, was fehlt.
   2. Gedrückt halten: zeigt die Info, ohne etwas auszulösen. AG.UI.hold(Knopf, fn) gibt einem Knopf eine eigene Info;
      wo schon das Antippen nur etwas zeigt (NUR_INFO), erscheint sie beim Halten sofort.
   3. Zurück-Taste (Android): schließt erst Blase und Fenster, dann die Ansicht. Auf dem iPhone gibt es sie nicht; dort bleibt der Verlauf leer,
      sonst würde ein Wischen vom Rand beim Ziehen im Rucksack das Spiel verlassen.
   4. Meldungen stehen unter der Überschrift statt darauf. */
(function () {
  const HALTEN = 380, WEG = 9;
  const NUR_INFO = '.topbar [data-res], .mx-hero [data-st], .mx-skill, .mx-x, .np-foe, .np-line[data-a], .exp-node, .pp-foes > span, .cb-i, .cb-f button, .cb-v button, .al-rec, .rk, .jb-kt';

  /* ---------- 1. Gesperrte Knöpfe ---------- */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[aria-disabled="true"][data-why]');
    if (!b) return;
    e.preventDefault(); e.stopImmediatePropagation();
    b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
    AG.UI.tip(b, `<p>${b.dataset.why}</p>`, 'why-t');
  }, true);

  /* ---------- 2. Gedrückt halten ---------- */
  let h = null;
  AG.UI.hold = (el, fn) => { el._hold = fn; el.classList.add('hat-info'); };
  const los = () => { if (h) { clearTimeout(h.t); h = null; } };
  const iss = oben => {   // das Loslassen danach ist kein Antippen
    const eat = c => { c.stopImmediatePropagation(); c.preventDefault(); document.removeEventListener('click', eat, true); };
    document.addEventListener('click', eat, true);
    const end = () => { ['pointerup', 'pointercancel'].forEach(k => document.removeEventListener(k, end, true)); setTimeout(() => document.removeEventListener('click', eat, true), 80); };
    if (oben) return setTimeout(() => document.removeEventListener('click', eat, true), 250);   // der Finger ist schon weg: nur der Klick kommt noch
    ['pointerup', 'pointercancel'].forEach(k => document.addEventListener(k, end, true));
  };
  AG.UI.keinKlick = () => iss(true);
  AG.UI.gehalten = () => iss();   // ein Fenster ging beim Halten auf: Das Loslassen darf darin nichts antippen
  document.addEventListener('pointerdown', e => {
    los();
    if (!e.isPrimary || !e.target.closest) return;
    const a = e.target.closest('.hat-info'), b = a || e.target.closest(NUR_INFO);
    if (!b || b.disabled) return;
    h = { x: e.clientX, y: e.clientY, t: setTimeout(() => {
      h = null; if (!b.isConnected) return;
      if (a) a._hold(a); else b.click();
      iss();
    }, HALTEN) };
  }, true);
  document.addEventListener('pointermove', e => { if (h && Math.hypot(e.clientX - h.x, e.clientY - h.y) > WEG) los(); }, true);
  ['pointerup', 'pointercancel', 'scroll'].forEach(k => document.addEventListener(k, los, true));
  document.addEventListener('contextmenu', e => { if (!e.target.closest('input, textarea')) e.preventDefault(); });

  /* ---------- 3. Zurück-Taste ---------- */
  const zurueck = () => {
    const U = AG.UI, B = AG.Battle;
    if (U._tip) { U.untip(); return true; }
    const W = document.querySelectorAll('.sheet-wrap.open, .intro, .story, .jb:not(.weg)'), w = W[W.length - 1];
    if (w) { const x = w._zu ? null : w.querySelector('[data-a=x], .sheet-x'); if (w._zu) w._zu(); else if (x) x.click(); return true; }
    if (!U.inGame) return false;
    if (B && B.active()) { if (B.phase === 'prep') B.back(); else if (B.phase === 'fight' && !B.userPaused) B.q('pause').click(); return true; }
    const k = document.querySelector('#content [data-a=back]');
    if (U.viewName && k) { k.click(); return true; }
    if (U.tab !== 'village' || U.viewName) { U.go('village', true); return true; }
    return false;
  };
  AG.UI.zurueck = zurueck;
  if (/Android/.test(navigator.userAgent)) {
    let da = false;
    // Einen Eintrag im Verlauf darf man nur nach einer Berührung anlegen – sonst überspringt ihn der Browser
    const an = () => { if (!da) { da = true; history.pushState({ ag: 1 }, ''); } };
    document.addEventListener('pointerup', an, true);
    window.addEventListener('popstate', () => { da = false; if (!zurueck()) history.back(); });
  }

  /* ---------- 4. Meldungen unter der Überschrift ---------- */
  const KOPF = '.view-head, .exp-status, .kt-bar, .mx-head';
  AG.UI.toastTop = () => {
    // Über einem Fenster bleibt sie am oberen Rand. Reicht das Fenster bis dorthin (Laden), liegt sie auf seiner Kopfzeile statt auf dem Inhalt
    const W = [...document.querySelectorAll('.sheet-wrap.open .sheet')].pop();
    AG.UI.toastR = AG.UI.toastMax = 0;
    if (W) {
      const k = W.querySelector('.sp-tab, .mx-head'), q = k && k.getBoundingClientRect(); if (!q || !q.height || W.getBoundingClientRect().top > innerHeight * 0.2) return null;
      const c = W.querySelector('.sp-coins'); if (c) AG.UI.toastR = Math.round(innerWidth - c.getBoundingClientRect().left - 14);   // die Sternfunken daneben bleiben lesbar
      return Math.round(q.top + q.height / 2) - 29;
    }
    const dorf = document.querySelector('.scene-top .place'); if (dorf) return Math.round(dorf.getBoundingClientRect().top) - 5;   // im Dorf anstelle der Überschrift, damit kein Haus verdeckt ist
    const fuss = !AG.Battle.active() && document.querySelector('.lr-fuss');   // in der Beute auf der Leiste unter dem Brett
    if (fuss) { const r = fuss.getBoundingClientRect(); return Math.round(r.top + r.height / 2) - 29; }
    const schild = AG.Battle.active() && document.querySelector('.bx-title');   // im Kampf im freien Streifen zwischen Schild und Brett, neben dem Laden
    if (schild) { const l = document.querySelector('.bx-shop'), r = l && l.getBoundingClientRect(); AG.UI.toastMax = r && r.width ? r.left - 8 : 0; return Math.round(schild.getBoundingClientRect().bottom) + 8; }
    let y = 0;
    document.querySelectorAll(KOPF).forEach(k => { const r = k.getBoundingClientRect(); if (r.height && r.top < innerHeight * 0.35) y = Math.max(y, r.bottom - (k.matches('.view-head') ? 22 : 0)); });
    return y ? Math.round(Math.min(y + 8, innerHeight * 0.4)) : null;
  };

  /* ---------- Blasen, die beim Halten erscheinen ---------- */
  Object.assign(AG.UI, {
    /* Held: Werte mit seiner Ausrüstung und was seine Fähigkeit tut */
    heroTip(el, id) {
      const H = AG.HEROES[id], s = AG.heroStats(id), k = AG.SKILLS[AG.COMBAT[id].skill], z = (n, v) => `<span>${n}<q>${v}</q></span>`;
      this.tip(el, `<b>${H.name}</b>${z('Leben', Math.round(s.hp))}${z('Angriff', Math.round(s.atk))}${z('Rüstung', Math.round(s.def))}${z('Tempo', Math.round(s.spd * 100))}<p class="ab"><strong>${k.name}</strong>${k.desc}</p>`, 'cb-t held-t');
    },
    /* Ausrüstungsstück aus der Beute: dieselben Sätze wie im Kampf und im Laden (hero: wer es trägt, sonst niemand) */
    itemTip(el, b, hero) {
      const F = AG.Info;
      F.open(el, F.head({ id: b.id, p: b.plus || 0, who: hero ? [hero] : [], line: AG.Regel.art(b.id, hero) }) + F.body(F.regel(AG.Regel.zeug(b.id, b.plus || 0, hero, AG.Expedition.starsOn()))));
    },
    /* Haus im Dorf: was es gerade bringt und was der nächste Ausbau kostet */
    hausTip(el, id) {
      const b = AG.BUILDINGS[id], lv = AG.Save.state.buildings[id], c = lv >= b.maxLevel ? null : b.cost(lv);
      this.tip(el, `<b>${b.name}</b><span>Stufe<q>${lv} von ${b.maxLevel}</q></span><p class="ab">${b.bonus(lv).split(' · ').join('<br>')}</p>${!c ? '' : AG.buildOpen(id) ? `<span>Nächster Ausbau<q>${this.cost(c, 1)}</q></span>` : `<span>Nächster Ausbau<q>ab Stufe ${b.minStage(lv)}</q></span>`}`, 'cb-t haus-t');
    },
    /* Gegner, von dem es nur die Art gibt (Kasten der Stufenkarte) */
    foeTip(el, kind, aff = []) {
      const C = AG.COMBAT[kind], a = C.ab && AG.FOE_ABIL[C.ab], s = C.skill && AG.SKILLS[C.skill];
      this.tip(el, `<b>${AG.ENEMIES[kind].name}</b>${a ? `<p class="ab"><strong>${a.name}</strong>${a.text}</p>` : ''}${s ? `<p class="ab"><strong>${s.name}</strong>${s.desc}</p>` : ''}${aff.map(k => `<p class="ab"><strong>${AG.AFFIX[k].name}</strong>${AG.AFFIX[k].text}</p>`).join('')}${a || s || aff.length ? '' : '<p>Greift an, was ihm am nächsten steht.</p>'}`, 'cb-t held-t');
    }
  });
})();
