/* Start */
(function () {
  /* Mit Spielstand direkt dorthin, wo man aufgehört hat – Titelbild nur beim ersten Start */
  if (AG.Save.load()) AG.UI.enterGame();
  else AG.UI.showTitle();

  // Offline-Fähigkeit (nur über http/https, nicht bei file://)
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  // Doppeltipp-Zoom & Kontextmenü auf Mobilgeräten unterdrücken
  document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
  document.addEventListener('contextmenu', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });
})();
