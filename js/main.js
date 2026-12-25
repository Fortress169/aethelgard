/* Start */
(function () {
  /* Test-Adresse: …/?probe=10 lädt den Probe-Spielstand für diese Stufe (der eigene wird beiseitegelegt), …/?probe=aus holt den
     eigenen zurück. Die Angabe verschwindet danach aus der Adresse, damit ein Neuladen den Probe-Spielstand nicht zurücksetzt. */
  const pm = /[?&]probe(?:=([^&#]*))?/.exec(location.search);
  if (pm) {
    const arg = decodeURIComponent(pm[1] || '');
    AG.Save.load();
    if (/^(aus|zur(ü|ue)ck|0)$/i.test(arg)) AG.Save.unprobe(); else AG.Save.probe(+arg || 10);
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
  }
  /* Mit Spielstand direkt dorthin, wo man aufgehört hat – Titelbild nur beim ersten Start */
  if (AG.Save.load()) AG.UI.enterGame();
  else AG.UI.showTitle();

  // Heldengesichter & Symbole vorab dekodieren – sonst erscheinen sie in Fenstern (z. B. Sieg) verzögert
  AG._keep = [];
  const warm = src => { const i = new Image(); i.src = src; AG._keep.push(i); if (i.decode) i.decode().catch(() => {}); };
  Object.keys(AG.HEROES).forEach(h => warm(`assets/heroes/${h}_face.webp`));
  // alle gemalten Symbole und Gegenstände – klein, aber überall zu sehen
  (AG.iconSources ? AG.iconSources() : []).forEach(warm);
  ['btn_gold', 'btn_wood', 'btn_round'].forEach(k => warm(`assets/ui/${k}.webp`));   // sonst steht ein Knopf im ersten Fenster kurz ohne Rahmen da
  // Porträts etwas später, damit der Start nicht wartet
  setTimeout(() => { Object.keys(AG.HEROES).forEach(h => warm(`assets/heroes/${h}_portrait.webp`));
    // „Wähle ein Fundstück“ kommt gleich nach dem Kampf: Rahmen, Spruchband und Pergament liegen dann schon bereit
    ['banner', 'parchment', ...Object.keys(AG.FAMS).map(f => 'fund_' + f), 'fund_silber', 'fund_kristall'].forEach(k => warm(`assets/ui/${k}.webp`)); }, 1500);

  // Offline-Fähigkeit (nur über http/https, nicht bei file://)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(reg => {
      // beim Zurückholen der App nach einer neuen Fassung schauen
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
    }).catch(() => {});
    // neue Fassung aktiv: einmal neu laden, aber nie mitten im Kampf (Spielstand wird vorher gesichert)
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!had || AG._reload) return; AG._reload = 1;
      const go = () => { if (AG.Battle && AG.Battle.active && AG.Battle.active() && AG.Battle.phase === 'fight') return setTimeout(go, 3000);
        if (AG.Battle && AG.Battle.active && AG.Battle.active()) AG.Battle.persist(); AG.Save.write(); location.reload(); };
      go();
    });
  }
  // Doppeltipp-Zoom & Kontextmenü auf Mobilgeräten unterdrücken
  document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
  document.addEventListener('contextmenu', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });
})();
