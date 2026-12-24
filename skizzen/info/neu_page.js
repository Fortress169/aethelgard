// Seitenskript: die neue Fassung der Info-Fenster (Skizze), Daten je Stück von Hand
window.NF = (() => {
  const burst = (() => { let d = ''; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, r = i % 2 ? 5.6 : 11; d += (i ? 'L' : 'M') + (12 + r * Math.cos(a)).toFixed(2) + ' ' + (12 + r * Math.sin(a)).toFixed(2); } return d + 'z'; })();
  const G = { dmg: 'M21.6 2.4l-.5 4.6L11.4 16.700l1.500 1.500-1.700 1.700-2.500-2.500-3.300 3.300.2 1-1.500 1.500-3.300-3.300 1.500-1.500 1 .2 3.300-3.300-2.500-2.500 1.700-1.700 1.500 1.500L17 2.900z', krit: burst,
    prot: 'M12 1.800l8.500 3v6.400c0 5.300-3.600 9.100-8.500 11.100-4.900-2-8.500-5.800-8.500-11.100V4.800z', heal: 'M12 21.500C5 16 2.200 12.500 2.200 8.700c0-3.200 2.400-5.500 5.300-5.500 1.900 0 3.500.9 4.500 2.500 1-1.600 2.600-2.500 4.500-2.500 2.900 0 5.300 2.300 5.300 5.500 0 3.800-2.800 7.300-9.800 12.800zM10.800 7.600v2.700H8.100v2.400h2.700v2.700h2.400v-2.700h2.700v-2.400h-2.700V7.600z',
    tempo: 'M14 1.500 4.200 13.600h6.300L8.800 22.500 19.800 9.800h-6.600z', mana: 'M12 1.800c4 5.200 7 8.700 7 12.900a7 7 0 0 1-14 0c0-4.200 3-7.700 7-12.900z' };
  const COL = { dmg: 'nk-r', krit: 'nk-r', prot: 'nk-b', heal: 'nk-g', tempo: 'nk-v', mana: 'nk-v' }, num = v => v.replace(/ ?%/, '<u>%</u>');
  const ic = k => `<i class="nf-ic"><svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="${G[k]}"/></svg></i>`;
  const STAR = '<svg class="nf-star" viewBox="0 0 24 24"><path d="M12 2.200l3 6.300 6.900.9-5.100 4.800 1.300 6.900L12 17.700l-6.100 3.400 1.300-6.900L2.100 9.400 9 8.500z"/></svg>';
  const src = i => AG.iconSrc(i), who = hs => `<span class="nf-who">${hs.map(h => `<i style="--c:${AG.HEROES[h].color}">${AG.face(h)}</i>`).join('')}</span>`;
  const head = o => { const D = AG.pdef(o.id), f = AG.famsOf(o.id); return `<div class="nf-h" style="--c:${AG.pcolor(o.id)};${AG.famVars(o.id)}"><span class="nf-pic"><img src="${src(D.icon)}" alt="">${f.map(x => `<em style="--c:${AG.FAMS[x].col}">${AG.famSvg(x)}</em>`).join('')}</span><b>${D.name}</b>${o.s > 1 ? `<span class="nf-st">${STAR.repeat(o.s)}</span>` : ''}${who(o.who)}</div>`; };
  const big = e => `<div class="nf-e ${COL[e.k]}">${ic(e.k)}<b>${num(e.v)}</b><span><strong>${e.w}</strong><small>${e.t}</small></span></div>`;
  const chips = l => `<div class="nf-cs" style="grid-template-columns:repeat(${l.length},1fr)">${l.map(e => `<span class="${COL[e.k]}">${ic(e.k)}<b>${num(e.v)}</b><small>${e.w}</small></span>`).join('')}</div>`;
  const row = (e, star) => `<div class="nf-r ${COL[e.k]}${star ? ' nf-sf' : ''}">${star ? STAR : ic(e.k)}<b>${e.v} ${e.w}</b><small>${e.t}</small></div>`;
  const wait = (e, m) => `<div class="nf-r nf-wait">${STAR}<b>${e.v} ${e.w}</b><small>${e.t}</small></div><div class="nf-r nf-miss"><i class="nf-ic"><svg viewBox="0 0 24 24"><path d="M10.300 3.500h3.400l-.5 11h-2.400zM12 16.800a2 2 0 1 1 0 4 2 2 0 0 1 0-4z"/></svg></i><b>Fehlt:</b><small>${m}</small></div>`;
  const kin = (f, n, t) => `<div class="nf-r kin" style="--c:${AG.FAMS[f].col}"><i class="nf-ic">${AG.famSvg(f)}</i><b>${t}</b><small>durch ${n} Verwandte daneben</small></div>`;
  const gain = e => `<div class="nf-g ${COL[e.k]}"><b>${num(e.v)}</b><strong>${e.w}</strong><small>${e.t}</small></div>`;
  return { wait, head, big, chips, row, kin, gain, ic };
})();
