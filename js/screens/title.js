AG.Screens.title = {
  render(root) {
    const has = AG.Save.exists();
    root.innerHTML = `
      <div class="title-screen">
        <div class="title-bg"><img src="assets/backgrounds/worldmap.webp" alt=""></div>
        <div class="grade grade-dusk"></div>
        <div class="fog fog-a"></div><div class="fog fog-b"></div>
        <div class="title-vignette"></div>
        <div class="title-inner">
          <div class="logo">
            <div class="logo-rune">ᚨ ᛖ ᚦ</div>
            <h1 class="logo-text">Aeth&zwnj;elgard</h1>
            <div class="logo-sub"><span></span>Ein Märchen im Zwielicht<span></span></div>
          </div>
          <div class="title-menu">
            ${has ? `<button class="btn primary big" data-a="continue">Weiterspielen</button>` : ''}
            <button class="btn ${has ? 'ghost' : 'primary big'}" data-a="new">Neues Abenteuer</button>
            <button class="btn ghost" data-a="settings">Einstellungen</button>
          </div>
          <div class="title-foot">v${AG.VERSION}</div>
        </div>
      </div>`;
    AG.FX.motes(root.querySelector('.title-screen'), { count: 34 });
    const go = () => { root.querySelector('.title-screen').classList.add('leaving'); setTimeout(() => AG.UI.enterGame('village'), 420); };
    const q = a => root.querySelector(`[data-a=${a}]`);
    if (has) q('continue').onclick = () => { AG.Save.load(); go(); };
    q('new').onclick = () => {
      if (has) AG.UI.confirm('Neues Abenteuer?', 'Dein bisheriger Spielstand wird überschrieben.', 'Neu beginnen', () => { AG.Save.newGame(); go(); });
      else { AG.Save.newGame(); go(); }
    };
    q('settings').onclick = () => { if (has) AG.Save.load(); AG.UI.settings(); };
  }
};
