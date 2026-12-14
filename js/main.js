/* Start */
(function () {
  /* Mit Spielstand direkt dorthin, wo man aufgehört hat – Titelbild nur beim ersten Start */
  if (AG.Save.load()) AG.UI.enterGame();
  else AG.UI.showTitle();

  // Heldengesichter & Symbole vorab dekodieren – sonst erscheinen sie in Fenstern (z. B. Sieg) verzögert
  AG._keep = [];
  const warm = src => { const i = new Image(); i.src = src; AG._keep.push(i); if (i.decode) i.decode().catch(() => {}); };
  Object.keys(AG.HEROES).filter(h => !AG.HEROES[h].ph).forEach(h => warm(`assets/heroes/${h}_face.webp`));
  // alle gemalten Symbole und Gegenstände – klein, aber überall zu sehen
  (AG.iconSources ? AG.iconSources() : []).forEach(warm);
  // Porträts etwas später, damit der Start nicht wartet
  setTimeout(() => Object.keys(AG.HEROES).filter(h => !AG.HEROES[h].ph).forEach(h => warm(`assets/heroes/${h}_portrait.webp`)), 1500);

  // Offline-Fähigkeit (nur über http/https, nicht bei file://)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  // Doppeltipp-Zoom & Kontextmenü auf Mobilgeräten unterdrücken
  document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
  document.addEventListener('contextmenu', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });
})();
