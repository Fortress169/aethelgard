window.N5 = (() => { const S = '<svg class="nf-star" viewBox="0 0 24 24"><path d="M12 2.2l3 6.3 6.9.9-5.1 4.8 1.3 6.9L12 17.7l-6.1 3.4 1.3-6.9L2.1 9.4 9 8.5z"/></svg>';
  const OK = '<svg viewBox="0 0 24 24"><path d="M4.5 12.8l5 5L19.500 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>', NO = '<svg viewBox="0 0 24 24"><path d="M12 4v9.500" stroke="#fff" stroke-width="4.200" stroke-linecap="round"/><circle cx="12" cy="19.300" r="2.500" fill="#fff"/></svg>';
  const T = '3× Schaden bei jedem vierten Treffer', am = () => AG.icon('it-amulet');
  const row = { 1: on => on ? `<div class="n5 l1"><b>${T}</b><small>${S}<b>Aktiv</b>${S}</small></div>` : `<div class="n5 l0"><b>${T}</b><small><b>Fehlt:</b> Talisman am Griff</small></div>`,
    2: on => `<div class="n5 h h${on ? 1 : 0}"><span class="m">${on ? OK : NO}</span><span class="t"><b>${T}</b><small>${on ? '<b>Aktiv:</b> Blutstein am Griff' : '<b>Fehlt:</b> Talisman am Griff'}</small></span></div>`,
    3: on => `<div class="n5 p p${on ? 1 : 0}"><span class="m">${on ? `<img src="${AG.iconSrc(AG.ITEMS.blutstein.icon)}" alt="">` : am()}<i>${on ? OK : NO}</i></span><span class="t"><b>${T}</b><small>${on ? '<b>Aktiv:</b> Blutstein am Griff' : '<b>Fehlt:</b> Talisman am Griff'}</small></span></div>` };
  const card = (n, on) => N3.head({ id: 'heldenklinge', who: ['kael'], u: 'Schwert' }) + N3.cols(n === 2 ? 'nk-on' : 'n5v', [['+13', 'Angriff'], ['+5 %', 'Krit']]) + row[n](on);
  return { card, am }; })();
