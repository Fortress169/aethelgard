AG.Screens.title = {
  render(root) {
    const has = AG.Save.exists();
    root.innerHTML = `
      <div class="title-screen">
        <div class="title-art">
          <img src="assets/backgrounds/title.webp" alt="">
          ${[
            [15.1, 15.6, 'lamp big'], [84.9, 16.2, 'lamp big'],
            [39.2, 28.2, 'torch'], [49.4, 28.2, 'torch'],
            [56.8, 52, 'lamp'], [82, 44.2, 'lamp'],
            [29.5, 69, 'shroom'], [74.5, 61, 'shroom'], [8, 70, 'shroom'],
            [14, 63, 'rune'], [87.5, 58, 'rune'], [32, 49.5, 'rune'],
            [69, 13.6, 'moon']
          ].map(([x, y, c], i) => `<i class="glow ${c}" style="left:${x}%;top:${y}%;animation-delay:${-i * 0.37}s"></i>`).join('')}
        </div>
        <div class="fog fog-a"></div><div class="fog fog-b"></div>
        <div class="title-vignette"></div>
        <div class="title-inner">
          <div class="logo">
            <div class="logo-rune">ᚨ ᛖ ᚦ</div>
            <h1 class="logo-text"><span class="cap">A</span>ethelgard</h1>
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
