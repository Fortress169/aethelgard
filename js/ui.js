/* UI-Grundgerüst: Shell, Tabs, Sheets, Toasts, Pause */
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  /* Gemalte Symbole ersetzen die alten Linien-Icons, wo es eins gibt */
  const PAINTED = { 'i-coin': 'ic_gold', 'i-amber': 'ic_amber', 'i-power': 'ic_power', 'i-gear': 'ic_gear', 'i-star': 'ic_star',
    'i-lock': 'ic_lock', 'i-village': 'ic_village', 'i-map': 'ic_map', 'i-heroes': 'ic_heroes', 'i-bag': 'ic_loot', 'i-chest': 'ic_chest_closed',
    'i-swords': 'ic_power', 'i-skull': 'ic_elite', 'i-boss': 'ic_boss', 'i-rest': 'ic_rest', 'i-event': 'ic_event',
    'i-shop': 'ic_shop', 'i-heart': 'ic_heart', 'i-shard': 'ic_shard', 'i-rank': 'ic_rank', 'i-pack': 'ic_pack',
    'it-sword': 'it_sword', 'it-shield': 'it_shield', 'it-staff': 'it_staff', 'it-ring': 'it_ring',
    'it-potion': 'it_potion', 'it-amulet': 'it_amulet', 'it-herb': 'it_herb', 'it-bow': 'it_bow', 'it-dagger': 'it_dagger',
    'it-axe': 'it_axe', 'it-helmet': 'it_helmet', 'it-armor': 'it_armor', 'it-boots': 'it_boots', 'it-book': 'it_book',
    'it-mushroom': 'it_mushroom', 'it-crystal': 'it_crystal' };
  const icon = (id, cls = '') => id.startsWith('itm-')
    ? `<img class="ic pic ${cls}" src="assets/items/${id.slice(4)}.webp" alt="" draggable="false">`
    : id.startsWith('tal-') ? `<img class="ic pic ${cls}" src="assets/ui/tal_${id.slice(4)}.webp" alt="" draggable="false">`
    : PAINTED[id]
    ? `<img class="ic pic ${cls}" src="assets/ui/${PAINTED[id]}.webp" alt="" draggable="false">`
    : `<svg class="ic ${cls}"><use href="#${id}"/></svg>`;
  const fmt = n => n >= 10000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1) + 'k' : String(Math.round(n));

  AG.Screens = {};
  /* Rundes Heldengesicht; fällt auf die Rune zurück, falls das Bild fehlt */
  AG.face = id => `<img class="face" src="assets/heroes/${AG.picSkin(id)}_face.webp" alt="" onerror="this.outerHTML='<b>${AG.HEROES[id].rune}</b>'">`;
  /* Großes Porträt */
  AG.portrait = (id, cls = '') => `<img class="${cls}" src="assets/heroes/${AG.picSkin(id)}_portrait.webp" alt="">`;
  AG.$ = $; AG.icon = icon; AG.fmt = fmt;
  /* Bildquelle eines gemalten Symbols (für Zeichnungen auf der Kampffläche) */
  AG.iconSrc = id => id.startsWith('itm-') ? `assets/items/${id.slice(4)}.webp` : id.startsWith('tal-') ? `assets/ui/tal_${id.slice(4)}.webp` : PAINTED[id] ? `assets/ui/${PAINTED[id]}.webp` : '';
  /* Medaillon eines Stücks mit erfülltem Sternfeld (Rucksack-Leiste im Kampf, Bilanz): das Bild des Stücks in einem Ring in der Farbe
     seines Trägers. o = { id, h, D, n, p, cls, k } – D = Durchmesser, n = Zählwerk mit n Stücken (ohne n ein Bogen),
     p = Stand (gefüllte Stücke bzw. Anteil 0…1), cls = Zustand (ready · spent · fire · flat). Das Motiv liegt mit seinem kleinsten
     Umkreis (AG.FITC) mittig in der Scheibe, damit kein Bild über den Rand ragt.
     Ein Fundstück (o.hs = die Helden, für die es wirkt) hat eine Scheibe in der Farbe seiner Familie, als Glanzstück eine goldene, als Kristall eine blauviolette, und sein Ring ist in die
     Farben dieser Helden geteilt: je Held ein Ringstück, p = [Anteil 0…1 je Ringstück] (ohne p alle voll). */
  AG.medal = o => {
    const D = o.D || 40, k = D / 40, rw = 3.4 * k, r = D / 2 - rw / 2 - 0.2 * k, C = 2 * Math.PI * r, c = D / 2, I = AG.pdef(o.id), FD = AG.FINDS[o.id];
    const circ = (cls, extra = '') => `<circle class="${cls}" cx="${c}" cy="${c}" r="${r.toFixed(2)}" fill="none" stroke-width="${rw.toFixed(2)}" ${extra}/>`;
    let ring = circ('r0');
    if (o.hs) { const n = o.hs.length, gap = n > 1 ? 3.2 * k : 0, seg = C / n - gap;
      o.hs.forEach((h, i) => { const at = `stroke-dashoffset="${(-(i * (seg + gap) + gap / 2)).toFixed(2)}" transform="rotate(-90 ${c} ${c})"`, q = Math.max(0, Math.min(1, o.p ? o.p[i] : 1));
        ring += circ('tr', `stroke-dasharray="${seg.toFixed(2)} ${(C - seg).toFixed(2)}" ${at}`)
          + circ('lt', `style="stroke:${AG.HEROES[h].color}" data-s="${seg.toFixed(2)}" stroke-dasharray="${(seg * q).toFixed(2)} ${C.toFixed(2)}" ${at}`); });
    } else if (o.n) { const gap = 3.2 * k, seg = C / o.n - gap;
      for (let i = 0; i < o.n; i++) ring += circ(i < o.p ? 'sg on' : 'sg', `stroke-dasharray="${seg.toFixed(2)} ${(C - seg).toFixed(2)}" stroke-dashoffset="${(-(i * (seg + gap) + gap / 2)).toFixed(2)}" transform="rotate(-90 ${c} ${c})"`);
    } else ring += circ('tr') + circ('ar', `stroke-dasharray="${(C * Math.max(0, Math.min(1, o.p || 0))).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 ${c} ${c})"`);
    // Scheibe und Bild auf ganzen Pixeln
    const dd = 2 * Math.round((D - 2 * (rw + 1.1 * k)) / 2), off = (D - dd) / 2, F = (AG.FITC && AG.FITC[I.icon]) || [0, 0, 0.5], S = (dd / 2 - 1.5 - 1.5 * k) / F[2];
    return `<span class="rk-m ${FD ? (FD.glanz ? 'gl ' : FD.kri ? 'fd kri ' : FD.fam ? 'fd fam ' : 'fd ') : ''}${o.cls || ''}"${o.k != null ? ` data-k="${o.k}"` : ''} style="--D:${D}px;${FD ? AG.famVars(o.id) + ';' : ''}--hc:${(AG.HEROES[o.hs ? o.hs[0] : o.h] || { color: '#a08a68' }).color}" data-c="${C.toFixed(2)}"><svg viewBox="0 0 ${D} ${D}">${ring}</svg>`
      + `<i class="rk-d" style="left:${off}px;top:${off}px;width:${dd}px;height:${dd}px"></i>`
      + `<img src="${AG.iconSrc(I.icon)}" alt="" draggable="false" style="width:${S.toFixed(2)}px;height:${S.toFixed(2)}px;left:${(c - (0.5 + F[0]) * S).toFixed(2)}px;top:${(c - (0.5 + F[1]) * S).toFixed(2)}px"><b class="rk-n" hidden></b></span>`;
  };
  /* Stand eines Medaillons nachführen (nur was sich geändert hat): p = Stücke bzw. Anteil (beim geteilten Ring eines Fundstücks
     je Ringstück ein Anteil), cls = Zustand, n = wie oft ausgelöst */
  AG.medalSet = (el, p, cls, n) => {
    const m = el._m || (el._m = { p: null, cls: '', n: 0, sg: el.querySelectorAll('.sg'), lt: el.querySelectorAll('.lt'), ar: el.querySelector('.ar'), nb: el.querySelector('.rk-n'), C: +el.dataset.c });
    if (m.lt.length) { m.p = m.p || [];
      m.lt.forEach((a, i) => { const q = Math.round(Math.max(0, Math.min(1, p[i])) * 45); if (q !== m.p[i]) { a.setAttribute('stroke-dasharray', `${(+a.dataset.s * q / 45).toFixed(2)} ${m.C.toFixed(2)}`); m.p[i] = q; } }); }
    else if (m.sg.length) { if (p !== m.p) { m.sg.forEach((s, i) => s.classList.toggle('on', i < p)); m.p = p; } }
    else { const q = Math.round(Math.max(0, Math.min(1, p)) * 90); if (q !== m.p) { m.ar.setAttribute('stroke-dasharray', `${(m.C * q / 90).toFixed(2)} ${m.C.toFixed(2)}`); m.p = q; } }
    if (cls !== m.cls) { if (m.cls) el.classList.remove(...m.cls.split(' ')); if (cls) el.classList.add(...cls.split(' ')); m.cls = cls; }
    if (n !== m.n) { m.nb.hidden = !n; m.nb.textContent = n > 99 ? '99' : n || ''; m.n = n; }
  };
  /* Alle Bildquellen der Symbole (zum Vorladen) */
  AG.iconSources = () => [...new Set([...Object.values(PAINTED).map(n => `assets/ui/${n}.webp`),
    ...[...Object.values(AG.ITEMS), ...Object.values(AG.FINDS)].filter(I => I.icon.startsWith('itm-')).map(I => `assets/items/${I.icon.slice(4)}.webp`)])];

  const TABS = [
    { id: 'village', label: 'Dorf', icon: 'i-village' },
    { id: 'map', label: 'Karte', icon: 'i-map' },
    { id: 'heroes', label: 'Helden', icon: 'i-heroes' },
    { id: 'loot', label: 'Beute', icon: 'i-bag' }
  ];
  /* Unteransichten gehören zu einem Tab (für die Markierung unten) */
  const VIEW_TAB = { building: 'village', region: 'map', hero: 'heroes', expedition: 'map', sternwarte: 'heroes' };

  /* ---------- Werte ---------- */
  /* Stufe und Ausrüstung bleiben dauerhaft, Sterne gibt es nur in der Expedition (durch Verschmelzen) */
  const STAR_K = 0.4;
  /* Wirkungen von Fundstücken, die dasselbe tun wie ein Kniff der Ausrüstung */
  const FIND_PERK = { cast: 'manaOnCast', amp: 'amp', critDmg: 'critDmg', startShield: 'startShield' };
  /* Werte aus Stufe, Sternen und Ausrüstung (Gegenstände wie in der Tasche: { id, plus }) – ohne Dorf-Boni */
  AG.calcStats = function (id, level, stars, items) {
    const base = AG.HEROES[id].stats, lv = 1 + (level - 1) * 0.08, sm = 1 + (stars - 1) * STAR_K;   // Sterne: mehr Leben und Angriff, Rüstung bleibt
    const st = { hp: base.hp * lv * sm, atk: base.atk * lv * sm, def: base.def * lv, spd: base.spd,
      crit: base.crit || 0, ls: 0, mana: base.mana || 0, regen: base.regen || 0, perks: {} };
    let atkP = 0, hpP = 0, spdP = 0;
    items.forEach(it => {
      if (AG.FINDS[it.id]) return;
      const I = AG.ITEMS[it.id]; if (!I) return;
      const IS = AG.itemStats(it); for (const k in IS) st[k] += IS[k];
      for (const k in I.perk || {}) st.perks[k] = (st.perks[k] || 0) + I.perk[k];
      // erfülltes Sternfeld (nur im Rucksack): die Wirkung weckt der Kampf (u.sf)
      if (it.star) (st.stars = st.stars || []).push({ k: it.k, id: it.id, lv: it.star });
    });
    // Fundstücke aus dem Rucksack ({ id, s, n, gr, k }): jede Sorte einmal, die stärkste. Anteilige Werte zählen am Ende auf alles;
    // was im Kampf geschieht (zurückwerfen, Schild, Tempo, Wiederaufstehen …), weckt der Kampf (u.fd)
    AG.findBest(items.filter(it => AG.FINDS[it.id])).forEach(f => {
      const e = AG.findFx(f), w = st.fw = st.fw || { hp: 0, cd: 0, cr: 0, at: 0, def: 0 }; let live = null;
      w.hp += e.hpP || 0; w.cd += e.critDmg || 0; w.cr += e.critDmg ? 0 : e.crit || 0; w.at += (e.atkP || 0) + (e.spdP || 0); w.def += e.def || 0;   // für die Kampfkraft
      for (const k in e) {
        if (k === 'atkP') atkP += e[k]; else if (k === 'hpP') hpP += e[k]; else if (k === 'spdP') spdP += e[k];
        else if (FIND_PERK[k]) st.perks[FIND_PERK[k]] = (st.perks[FIND_PERK[k]] || 0) + e[k];
        else if (k in st) st[k] += e[k];
        else (live = live || { id: f.id, k: f.k || 0, s: AG.findStars(f) })[k] = e[k];
      }
      if (AG.FINDS[f.id].kri) Object.assign(live, { every: f.e || AG.krSec(f.id, 0, f.s), ek: f.ek || [] }, f.x2 ? { x2: 1 } : null);   // Kristall: Sekunden bis zur Entladung, Stücke für den Echokristall, doppelt neben dem Prisma
      // Waldstück mit einem Wann: was der Kampf davon braucht (js/chain.js)
      if (AG.FINDS[f.id].wald && AG.waldDef(f).w.length) live = Object.assign(live || { id: f.id, k: f.k || 0, s: AG.findStars(f) }, { m: AG.waldM(f), p: AG.waldP(f), nb: f.nb || [], rt: f.rt || 0 }, f.as ? { as: f.as } : null, f.eq ? { eq: f.eq } : null);
      if (live) (st.finds = st.finds || []).push(live);
    });
    st.atk *= 1 + atkP; st.hp *= 1 + hpP; st.spd *= 1 + spdP;
    st.hp = Math.max(1, st.hp); st.atk = Math.max(1, st.atk); st.spd = Math.max(0.2, st.spd);
    return st;
  };
  /* gear: wahlweise eine andere Belegung { weapon: uid, … } – für Vergleiche „was wäre, wenn“.
     Wo der Platz leer ist, zählt das Grundstück des Helden mit.
     items: stattdessen eine feste Liste [{ id, plus }] – in der Expedition das, was im Rucksack liegt (auch Fundstücke, die für ihn wirken;
     star = Stufe eines erfüllten Sternfelds, k = Nummer des Stücks). */
  AG.heroStats = function (id, stars = 1, gear, items) {
    const S = AG.Save.state, h = S.heroes[id];
    return AG.villageStats(AG.calcStats(id, h.level, stars, items || AG.wornBy(id, gear || h.gear)), S.buildings.schmiede, S.buildings.alchemie, h.rank);
  };
  /* Was das Dorf auf die Werte eines Helden legt: Schmiede (Angriff), Alchemiehütte (Leben) und sein Rang */
  AG.villageStats = function (st, schmiede, alchemie, rank) {
    st.atk *= 1 + Math.min(5, schmiede) * 0.06;
    st.hp *= 1 + Math.min(5, alchemie) * 0.08;
    // Aufstieg: +8 % Leben und Angriff je Rang über I
    st.rank = rank || 1;
    const rk = 1 + (st.rank - 1) * AG.RANK_K; st.hp *= rk; st.atk *= rk;
    st.hp = Math.max(1, st.hp); st.atk = Math.max(1, st.atk); st.spd = Math.max(0.2, st.spd);
    return st;
  };
  /* Kampfkraft: alle Werte in einer Zahl, gewichtet nach Rolle (Verteidigern bringen Leben und Rüstung mehr usw.).
     items: statt der angelegten Ausrüstung genau diese Stücke rechnen ([{ id, plus }]) · stars: Sterne in der Expedition */
  const ROLE_W = {
    tank:     { a: 0.8,  d: 1.25, m: 1.5 },
    mage:     { a: 1.15, d: 0.85, m: 3 },
    support:  { a: 0.9,  d: 1,    m: 3 },
    assassin: { a: 1.2,  d: 0.85, m: 2 },
    ranger:   { a: 1.15, d: 0.85, m: 2 }
  };
  AG.heroPower = (id, gear, items, stars = 1) => AG.statPower(id, AG.heroStats(id, stars, gear, items));
  /* dieselbe Zahl aus fertigen Kampfwerten (z. B. mit Segen und Rucksack einer laufenden Expedition) */
  AG.statPower = (id, s) => {
    const W = ROLE_W[AG.HEROES[id].role] || ROLE_W.ranger, P = s.perks || {}, FW = s.fw || { hp: 0, cd: 0, cr: 0, at: 0, def: 0 };
    const kt = (s.crit || 0) + ((AG.COMBAT[id] || {}).crit || 0), crit = Math.min(1, kt);   // Krit über 100 % macht kritische Treffer stärker
    const dps = s.atk * 4 * (s.spd + 0.3) * (1 + crit * (0.6 + (P.critDmg || 0) + Math.max(0, kt - 1) - 0.8 * FW.cd));
    const tough = s.hp * 0.35 + s.def * 5;
    let p = dps * W.a + tough * W.d;
    p += (s.ls || 0) * dps * 0.8 + (s.regen || 0) * s.hp * 8 * W.d + (s.mana || 0) * W.m;
    p += (P.critHeal || 0) * dps * crit * 1.5 + (P.amp || 0) * dps * 0.6 + (P.manaOnCast || 0) * W.m * 1.5;
    p += ((P.thorns || 0) * 0.6 + (P.lowShield || 0) * 0.5 + (P.revive || 0) * 0.8 + (P.startShield || 0) * 0.25) * s.hp * 0.35 * W.d * 3;
    p += (P.fullMana ? 60 : 0) * W.m;
    // Fundstücke aus dem Rucksack. Die Gewichte sind an echten Kämpfen gemessen (KONZEPT.md, Paket C2): Leben zählt dort mehr, Krit weniger als oben
    p += s.hp * 0.35 * FW.hp / (1 + FW.hp) * W.d + FW.def * 12 * W.d;
    // … Angriff, Tempo und reiner Krit etwa halb so viel, Rüstung deutlich mehr (KONZEPT.md, Waldfunde 0.9.115)
    p -= dps * W.a * 0.45 * (1 - 1 / ((1 + FW.at) * (1 + FW.cr * 0.6)));
    let kr = 0, rate = 0, tone = 0, orb = 0, sh = (P.startShield || 0) * 0.25 * s.hp * 0.35 * W.d * 3;   // kr = was die Kristalle bringen, rate = Entladungen je Sekunde, sh = was davon Schilde sind
    const harp = (s.finds || []).some(f => f.harp) ? AG.FIND.HARP_W : 0, hold = (s.finds || []).reduce((a, f) => a + (f.hold || 0), 0);
    let po = 0, th = 0;   // was davon Gift und Stiche sind (Krötenkrone, Urwurzel)
    (s.finds || []).forEach(f => {
      p += ((f.rise || 0) * 0.45 + (f.healUp || 0) * 0.2 + (f.ward || 0) * 0.1 + (f.wardUp || 0) * 0.08) * s.hp * 0.35 * W.d * 3;
      p += ((f.pierce || 0) * 0.75) * dps * W.a + (f.slow || 0) * 1.3 * tough * W.d;
      // Waldstücke: wie oft sie auslösen (geschätzt, Expedition.waldRate) mal dem, was es bringt – über einen halben Kampf gerechnet
      if (f.m && f.rt) { const a = AG.waldDef(f).a, q = b => AG.chainPower(b, f.m * f.rt, s, dps * W.a, tough * W.d, W.m); p += q(a); if (a.gift || a.nebel) po += q({ gift: a.gift, nebel: a.nebel }); if (a.stich || a.stachel) th += q({ stich: a.stich, stachel: a.stachel }); }
      p += (f.full || 0) * 0.3 * dps * W.a + (f.rost || 0) * 8 * dps * W.a;
      tone += f.tone || 0; orb += f.orb || 0;
      if (f.every) {
        // Kristallharfe: Entladungen nach jeder Fähigkeit dazu, zusammen höchstens eine alle K.min Sekunden · Prisma: jede doppelt
        const q = Math.min(1 / AG.FIND.K.min, 1 / f.every + harp) * (f.x2 ? 1.7 : 1), ks = (f.kshield || 0) * s.hp * 8 * W.d * q;
        rate += q; sh += ks;
        kr += ks + ((f.zap || 0) * 1.1 * s.atk * 4 * W.a + (f.kheal || 0) * s.hp * 6 * W.d + (f.kmana || 0) * 20 * W.m
          + (f.khaste || 0) * AG.FIND.SUN_T * 0.27 * dps * W.a + (f.kice || 0) * 1.3 * tough * W.d) * q
          + (f.kecho || 0) * 5 * q * p * AG.STAR.powSum((s.stars || []).filter(x => (f.ek || []).includes(x.k)));
      }
    });
    (s.finds || []).forEach(f => { p += (f.crown || 0) * po + (f.root || 0) * th; });
    // Klangschale und Kristallkugel leben von den Kristallen ihres Trägers: ohne sie bringen sie nichts
    p += kr * (1 + orb * 0.15) + tone * 8 * rate * dps * W.a + hold * (sh + AG.FIND.HOLD_W * tough * W.d);
    // erfüllte Sternfelder aus dem Rucksack
    if (s.stars) p *= 1 + AG.STAR.powSum(s.stars);
    // Talent (Rang III) und Meisterstück (Rang V) machen den Helden spürbar stärker
    return p * (1 + (s.rank >= 3 ? 0.06 : 0) + (s.rank >= 5 ? 0.08 : 0));
  };
  /* Kampfkraft einer Wirkung a (js/worte.js, WAS), die r-mal je Sekunde kommt: D = Schaden, T = Zähigkeit, M = Wert eines Punkts Mana des Trägers.
     Was bis zum Kampfende bleibt, zählt mit dem, was sich in etwa 10 Sekunden ansammelt. */
  AG.chainPower = (a, r, s, D, T, M) => {
    const A = s.atk * 3.2, V = k => (a[k] || 0) * r;
    return D * (V('atk') * 7 + V('krit') * 8 + V('tempo') * 1.4 + V('amp') * 2 + V('wolf') * 20) + A * (V('gift') * 6 + V('nebel') * 24 + V('biene') * 0.8 + V('hieb') * 0.8 + V('irr') * 1.2 + V('knall') * 0.6)
      + s.hp * 1.6 * V('prall') + D * (V('bruch') * 5 + V('beben') * 20 + V('dumpf') * 1.2) + s.hp * 3.2 * V('stich') + s.def * 2.2 * V('stachel') + T * (15 * V('heil') + 44 * V('schild')) + V('def') * 60 + V('mana') * M * 8;
  };
  AG.teamPower = () => Object.keys(AG.Save.state.heroes).filter(k => AG.Save.state.heroes[k].unlocked)
    .reduce((a, k) => a + AG.heroPower(k), 0);

  /* ---------- Hinweis-Punkte: wo gibt es gerade etwas zu tun? ---------- */
  AG.hints = {
    building(id) { const S = AG.Save.state, b = AG.BUILDINGS[id], lv = S.buildings[id]; return AG.unl(id) && lv < b.maxLevel && AG.buildOpen(id) && AG.UI.canPay(b.cost(lv)); },
    /* 'gear' = freies Teil für leeren Platz · 'unlock' = Anwerben möglich · 'train' = Training bezahlbar */
    hero(id) {
      const S = AG.Save.state, st = S.heroes[id], L = AG.Screens.loot;
      if (!st.unlocked) return S.amber >= (AG.HEROES[id].unlock || 5) ? 'unlock' : null;
      // Training ist immer möglich und kein Grund für einen Punkt – nur ein leerer Platz mit passendem Teil
      // und nur, wenn dieser Held für das Teil die beste Wahl ist – sonst leuchtet bei jedem Helden alles
      const w = st.gear.weapon != null && S.bag.find(x => x.uid === st.gear.weapon), two = w && AG.twoHand(w.id);
      return AG.GEAR_SLOTS.some(sl => !st.gear[sl] && !(sl === 'offhand' && two) && S.bag.some(x => AG.slotsFor(id, x.id).includes(sl) && !L.owner(x.uid)
        && (r => r[0] && r[0].h === id && r[0].slot === sl && r[0].d > 0)(L.ranking(x.uid)))) ? 'gear' : null;
    },
    village() { const D = AG.Daily; return AG.Unlock.places().length || AG.ALCH.ready() || AG.GUILD.ready() || Object.keys(AG.BUILDINGS).some(id => this.building(id)) || this.ascend() || (AG.unl('kasse') && (D.claimable() || D.stash() >= D.cap())); },
    /* Ein Held kann in der Sternwarte aufsteigen */
    ascendHero(id) { const S = AG.Save.state, st = S.heroes[id], n = AG.RANKS[AG.rankOf(id)]; return !!(AG.unl('sternwarte') && st && st.unlocked && n && (S.shards || 0) >= n.cost); },
    ascend() { return Object.keys(AG.HEROES).some(id => this.ascendHero(id)); },
    heroes() { return Object.keys(AG.HEROES).some(id => this.hero(id)); },
    map() { return !!AG.Challenge && AG.Challenge.ready(); },
    loot() { return AG.Screens.loot.free().some(b => b.isNew); }
  };
  /* Was ein Wert im Kampf bewirkt – mit den echten Zahlen des Helden */
  AG.statTip = (k, s, id) => {
    const pct = v => `${String(Math.round(v * 1000) / 10).replace('.', ',')} %`, n = AG.HEROES[id].name, P = s.perks || {}, kt = (s.crit || 0) + ((AG.COMBAT[id] || {}).crit || 0);
    const red = m => 1 - 100 / (100 + s.def * 3 * m);
    return ({
      power: `<b>Kampfkraft</b><br>Alle Werte, Ausrüstung und Kniffe in einer Zahl. Je höher, desto stärker ist ${n} im Kampf.`,
      hp: `<b>Leben ${Math.round(s.hp)}</b><br>So viel Schaden hält ${n} aus, bevor die Figur fällt.`,
      atk: `<b>Angriff ${Math.round(s.atk)}</b><br>Schaden pro Treffer, bevor die Rüstung des Gegners ihn mindert. Auch die Fähigkeit wird damit stärker.`,
      def: `<b>Rüstung ${Math.round(s.def)}</b><br>Hält <span class="tip-v">${pct(red(1))}</span> des Schadens ab, bei Magie <span class="tip-v">${pct(red(0.5))}</span>.`,
      spd: `<b>Tempo ${Math.round(s.spd * 100)}</b><br><span class="tip-v">${String(Math.round(s.spd * 100) / 100).replace('.', ',')}</span> Angriffe pro Sekunde.`,
      crit: `<b>Krit ${pct(s.crit)}</b><br>Chance auf einen kritischen Treffer mit <span class="tip-v">${Math.round((1.6 + (P.critDmg || 0) + Math.max(0, kt - 1)) * 100)} %</span> Schaden.${kt > 1 ? ' Was über 100 % hinausgeht, macht jeden Treffer stärker.' : ''}`,
      ls: `<b>Lebensraub ${pct(s.ls)}</b><br>${n} heilt sich um diesen Anteil des verursachten Schadens.`,
      mana: `<b>Startmana +${Math.round(s.mana)}</b><br>Jeder Kampf beginnt mit mehr Mana – die Fähigkeit kommt früher.`,
      regen: `<b>Regeneration ${pct(s.regen)}</b><br>Heilt pro Sekunde diesen Anteil des Lebens.`
    })[k] || '';
  };
  AG.trainCost = id => ({ gold: 60 * AG.Save.state.heroes[id].level ** 2 });

  /* ---------- Shell ---------- */
  AG.UI = {
    tab: 'village',
    screen: null,

    showTitle() {
      if (AG.Battle && AG.Battle.active()) AG.Battle.destroy();
      this.teardown();
      AG.FX.clear();
      $('#stage').innerHTML = '';
      AG.Screens.title.render($('#stage'));
      this.inGame = false;
    },

    /* Spiel öffnen – standardmäßig genau dort, wo man zuletzt war */
    enterGame(tab) {
      if (AG.Tut) AG.Tut.start();
      const S = AG.Save.state;
      const ui = tab ? { tab } : (S.ui || { tab: 'village' });
      if (!AG.Screens[ui.view || ui.tab]) { ui.tab = 'village'; ui.view = null; }
      this.teardown();
      AG.FX.clear();
      this.inGame = true;
      $('#stage').innerHTML = `
        <div class="shell">
          <header class="topbar">
            <button class="res" data-res="gold" aria-label="Gold">${icon('i-coin')}<b data-val="gold"></b></button>
            <button class="res" data-res="amber" aria-label="Bernstein">${icon('i-amber')}<b data-val="amber"></b></button>
            <button class="res power" data-res="power" aria-label="Kampfkraft">${icon('i-power')}<b data-val="power"></b></button>
            <button class="icon-btn" data-act="menu" aria-label="Einstellungen">${icon('i-gear')}</button>
          </header>
          <main class="content" id="content"></main>
          <nav class="tabbar">
            ${TABS.map(t => `
              <button class="tab ${t.center ? 'tab-center' : ''}" data-tab="${t.id}">
                <span class="tab-ic">${icon(t.icon)}</span><span class="tab-lb">${t.label}</span>
              </button>`).join('')}
          </nav>
        </div>`;
      $('.topbar [data-act=menu]').onclick = () => this.settings();
      document.querySelectorAll('.topbar [data-res]').forEach(b => b.onclick = () => this.tip(b, this.resTip(b.dataset.res), 'res-t'));
      document.querySelectorAll('.tab').forEach(b => b.onclick = () => this.go(b.dataset.tab, this.viewName));
      this.refreshTop();
      if (ui.view) this.view(ui.view, ui.param, true); else this.go(ui.tab, true);
      if (!tab && S.run && AG.Battle) AG.Battle.resume();
    },

    teardown() {
      if (this.screen && this.screen.destroy) this.screen.destroy();
      if (this.screen && this.screen.leave) this.screen.leave();
      this.screen = null;
    },

    go(tab, force) {
      if (tab === this.tab && !force && this.screen && !this.viewName) return;
      this.show(tab, null, tab);
    },

    /* Vollbild-Unteransicht (Gebäude betreten, Held, Gebiet) */
    view(name, param) { this.show(name, param, name === 'sternwarte' && AG.Screens.sternwarte.from === 'village' ? 'village' : VIEW_TAB[name]); },   // die Sternwarte gehört zum Dorf, außer man kommt vom Helden

    show(name, param, tab, quiet) {
      // eine Tagesprüfung endet, sobald man sie verlässt (beliebig oft neu startbar)
      const R = AG.Save.state && AG.Save.state.run;
      if (R && R.daily && name !== 'expedition') AG.Challenge.leave();
      this.teardown();
      AG.FX.clear();
      this.tab = tab; this.viewName = name === tab ? null : name; this.param = param;
      const S = AG.Save.state;
      if (S) { S.ui = { tab, view: this.viewName, param }; AG.Save.write(); }
      document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      const c = $('#content'), scr = AG.Screens[name];
      const stay = !!(scr.stays && scr.stays(c));   // dieselbe Ansicht steht schon da und erneuert sich selbst
      if (!stay) c.innerHTML = '';
      c.className = 'content screen-' + name;
      this.screen = scr;
      scr.render(c, param);
      this.badges();
      if (!quiet && !stay) c.classList.add('enter');
    },

    back() { this.go(this.tab, true); },

    rerender() { this.show(this.viewName || this.tab, this.param, this.tab, true); },

    /* Antippen von Gold, Bernstein und Kampfkraft: wofür es gut ist und woher es kommt */
    resTip(k) {
      const S = AG.Save.state, D = AG.Daily, row = (ic, t) => `<span>${icon(ic)}<q>${t}</q></span>`;
      if (k === 'gold') return `<b>Gold</b>${row('i-heroes', 'Trainiert Helden und baut das Dorf aus.')}${row('i-map', `Gibt es für jeden Sieg${AG.unl('kasse') ? `, aus der Dorfkasse (${D.rate()} je Stunde)` : ''} und für verkaufte Beute.`)}`;
      if (k === 'amber') return `<b>Bernstein</b>${row('i-heroes', 'Wirbt neue Helden an und wird für höhere Ausbauten gebraucht.')}${row('i-map', `Selten: von Bossen${AG.unl('kasse') ? ', aus Tagesaufgaben' : ''} und aus Sternentruhen.`)}`;
      const n = Object.keys(S.heroes).filter(h => S.heroes[h].unlocked).length;
      return `<b>Kampfkraft</b>${row('i-power', `So stark sind deine ${n} Helden zusammen, noch ohne Rucksack.`)}${row('i-heroes', 'Steigt durch Training und Ausrüstung.')}`;
    },

    refreshTop() {
      const S = AG.Save.state; if (!S) return;
      const set = (k, v) => { const el = $(`[data-val=${k}]`); if (el) el.textContent = v; };
      const H = this.held || {};
      set('gold', fmt(H.gold ?? S.gold)); set('amber', fmt(H.amber ?? S.amber)); set('power', fmt(AG.teamPower()));
      this.badges();
    },
    badges() {
      if (!AG.Save.state) return;
      document.querySelectorAll('.tab').forEach(b => {
        const f = AG.hints[b.dataset.tab], on = !!(f && f.call(AG.hints));
        let d = b.querySelector('.tab-dot');
        if (on && !d) { d = document.createElement('i'); d.className = 'tab-dot'; b.querySelector('.tab-ic').appendChild(d); }
        if (!on && d) d.remove();
      });
    },

    /* Gold/Bernstein nach einem Sieg: erst in die Leiste fliegen lassen, dann zählen */
    payout(item) {
      const H = this.held; if (!H) return;
      const S = AG.Save.state, from = { x: innerWidth / 2, y: innerHeight * 0.45 };
      const K = this.screen && this.screen.kasse && this.screen.kasse(['gold', 'amber'].filter(k => H[k] != null && H[k] !== S[k])), Q = q => (K || document).querySelector(q);   // auf der Expeditionskarte ist die Leiste oben ausgeblendet
      const go = (res, ic, n) => {
        const box = Q(`[data-res=${res}]`), num = Q(`[data-val=${res}]`), start = H[res], end = S[res];
        if (start == null || start === end || !box) { delete H[res]; return; }
        let got = 0; num.textContent = fmt(start);
        AG.FX.fly(from, box, ic, n, () => {
          got++; this.bump(res, box);
          const v = Math.round(start + (end - start) * got / n); num.textContent = fmt(v);
        }, () => { delete H[res]; num.textContent = fmt(S[res]); });
      };
      go('gold', 'i-coin', 7);
      setTimeout(() => go('amber', 'i-amber', Math.min(5, Math.max(1, S.amber - (H.amber ?? S.amber)))), 180);
      if (item) setTimeout(() => {
        const tab = $('.tab[data-tab=loot] .tab-ic'); if (!tab) return;
        AG.FX.fly(from, tab, AG.ITEMS[item].icon, 1, () => { tab.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 350 }); });
      }, 380);
      setTimeout(() => { this.held = null; this.refreshTop(); }, 2600);
    },

    bump(res, el = $(`[data-res=${res}]`)) {
      if (!el) return;
      el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    },

    /* ---------- Toast ---------- */
    /* Meldung auf Pergament. pic = Bild im Medaillon: Symbol (i-…, itm-…) oder fertiges HTML (z. B. ein Gesicht) */
    toast(msg, kind = '', pic = kind === 'good' ? 'i-star' : 'i-lock') {
      // dieselbe Meldung noch einmal: Sie bleibt einfach länger stehen, statt sich zu stapeln
      let t = [...$('#toast-layer').children].find(n => n._msg === msg && !n.classList.contains('out'));
      if (t) t._t.forEach(clearTimeout);
      else {
        t = document.createElement('div'); t.className = 'toast ' + kind; t.innerHTML = `<span class="ts-m">${pic[0] === '<' ? pic : icon(pic)}</span><span class="ts-t">${msg.replace(/\u00ad/g, '').replace(/(Stufe|Rang) (?=[\dIV])/g, '$1\u00a0').replace(/ (?=[+−]\d)/g, '\u00a0').replace(/(\d) (?=Gold\b)/g, '$1\u00a0')}</span>`; t._msg = msg;
        const L = $('#toast-layer'), y = this.toastTop();
        if (!L.children.length) { L.style.top = y == null ? '' : y + 'px'; L.style.right = this.toastR ? this.toastR + 'px' : ''; }
        L.appendChild(t); document.body.classList.add('meldet');
        // Pergament genau so breit wie seine (gleichmäßig umbrochenen) Zeilen
        const x = t.lastChild, q = document.createRange(); q.selectNodeContents(x); x.style.width = Math.ceil(q.getBoundingClientRect().width / (t.getBoundingClientRect().width / t.offsetWidth || 1)) + 1 + 'px';
        const zuviel = this.toastMax ? t.offsetLeft + t.offsetWidth - this.toastMax : 0; if (zuviel > 0) t.style.marginRight = 2 * zuviel + 'px';   // rückt nur so weit nach links, dass der Knopf daneben frei bleibt
      }
      const zeit = Math.min(4500, Math.max(2200, 900 + t.textContent.length * 34));   // lange Meldungen bleiben zum Lesen länger stehen
      t._t = [setTimeout(() => t.classList.add('out'), zeit), setTimeout(() => { t.remove(); if (!$('#toast-layer').children.length) document.body.classList.remove('meldet'); }, zeit + 500)];
    },

    /* ---------- Erklär-Blase: kurz antippen, erscheint direkt am Element, nächster Tipp schließt sie ---------- */
    tip(el, html, cls) {
      this.untip();
      const t = document.createElement('div'); t.className = 'tipbox' + (cls ? ' ' + cls : ''); t.innerHTML = html;
      document.body.appendChild(t);
      const r = el.getBoundingClientRect(), W = t.offsetWidth, H = t.offsetHeight, m = 10;
      const x = Math.min(innerWidth - W - m, Math.max(m, r.left + r.width / 2 - W / 2));
      const above = r.top - H - 12 > 60, y = above ? r.top - H - 10 : r.bottom + 10;
      t.style.left = x + 'px'; t.style.top = y + 'px'; t.classList.add(above ? 'up' : 'down');
      t.style.setProperty('--ax', `${Math.min(W - 18, Math.max(18, r.left + r.width / 2 - x))}px`);
      requestAnimationFrame(() => t.classList.add('on'));
      const off = () => this.untip();
      setTimeout(() => document.addEventListener('pointerdown', off, { capture: true, once: true }), 0);
      el.classList.add('tip-on');   // solange die Blase offen ist, trägt ihr Element den goldenen Rand der Auswahl
      this._tip = { t, el, off, timer: setTimeout(() => this.untip(), 7000) };
    },
    untip() {
      const T = this._tip; if (!T) return;
      this._tip = null; this._tipT = performance.now(); clearTimeout(T.timer); document.removeEventListener('pointerdown', T.off, { capture: true });
      T.el.classList.remove('tip-on'); T.t.classList.remove('on'); setTimeout(() => T.t.remove(), 160);
    },

    /* ---------- Bottom-Sheet ---------- */
    sheet(html, opts = {}) {
      const layer = $('#sheet-layer');
      const wrap = document.createElement('div');
      wrap.className = 'sheet-wrap' + (opts.center ? ' center' : '') + (opts.wrap ? ' ' + opts.wrap : '');
      wrap.innerHTML = `<div class="sheet-backdrop"></div>
        <div class="sheet ${opts.bare ? '' : 'panel '}${opts.cls || ''}">
          ${opts.noClose || opts.center ? '' : `<button class="icon-btn sheet-x" aria-label="Schließen">${icon('i-close')}</button>`}
          ${html}
        </div>`;
      layer.appendChild(wrap);
      requestAnimationFrame(() => wrap.classList.add('open'));
      const close = () => {
        this.blurIn(wrap);
        wrap.classList.remove('open'); if (AG.Tut) AG.Tut.hide();
        setTimeout(() => wrap.remove(), 260);
        opts.onClose && opts.onClose();
      };
      if (!opts.noClose) {
        // ein Tipp daneben schließt erst eine offene Blase, dann das Fenster
        wrap.querySelector('.sheet-backdrop').onclick = () => { if (performance.now() - (this._tipT || -1e4) > 450) close(); };
        const x = wrap.querySelector('.sheet-x'); if (x) x.onclick = close;
      }
      wrap._zu = opts.noClose ? null : close;   // Zurück-Taste (js/griff.js)
      return { el: wrap.querySelector('.sheet'), close };
    },

    closeSheets() { document.querySelectorAll('.sheet-wrap').forEach(w => { this.blurIn(w); w.remove(); }); },
    /* Textfeld erst verlassen, dann verschwindet das Fenster: So schließt iOS die Tastatur sauber */
    blurIn(w) { const a = document.activeElement; if (a && a !== document.body && w.contains(a)) a.blur(); },

    confirm(title, text, okLabel, onOk) {
      const s = this.sheet(`
        <h2 class="sheet-title">${title}</h2>
        <p class="muted center">${text}</p>
        <div class="btn-row"><button class="btn ghost" data-a="no">Abbrechen</button>
        <button class="btn danger" data-a="ok">${okLabel}</button></div>`, { center: true, cls: 'narrow' });
      s.el.querySelector('[data-a=no]').onclick = s.close;
      s.el.querySelector('[data-a=ok]').onclick = () => { s.close(); onOk(); };
    },

    /* ---------- Kodex: die Regeln auf festen Seiten, ohne Scrollen ---------- */
    codex(tab = 'run') {
      const pg = { run: 0, perks: 0, foes: 0, roles: 0, finds: -1 };   // Blätterstand je Reiter
      let alb = null, grp = null, stf = 1;                  // im Sammelalbum angetipptes Fundstück, im Wald dazu die aufgeschlagene Gruppe, und mit wie vielen Sternen es gezeigt wird
      const pager = (np, cur) => np > 1 ? `<div class="cx-pager"><button class="mx-f" data-pg="-1" ${cur ? '' : 'disabled'}>‹</button><span>${Array.from({ length: np }, (_, i) => `<i class="${i === cur ? 'on' : ''}"></i>`).join('')}</span><button class="mx-f" data-pg="1" ${cur < np - 1 ? '' : 'disabled'}>›</button></div>` : '';
      const L = AG.Screens.loot;
      const row = (ic, t, d) => `<div class="cx-row">${ic}<div><b>${t}</b><p>${d}</p></div></div>`;
      const pages = {
        // Ablauf: mit dem Rucksack sind es acht Zeilen – dann auf zwei Seiten zu je vier.
        // Mit den Sternfeldern zwei Seiten zu je fünf: erst der große Kreislauf, dann alles, was den Kampf entscheidet.
        run: () => { const E = AG.Expedition, pack = E.packKnown(), stars = pack && E.starsOn(), R = {
          exp: row(icon('i-map'), 'Expedition', 'Jede Stufe der Karte ist eine Expedition. In jedem Gebiet ist Stufe 5 eine harte Stelle, Stufe 10 der Boss.'),
          coin: row(icon('i-star'), 'Sternfunken', 'Damit heuerst du Helden an. Was du sparst, bringt nach jedem Kampf Zinsen.'),
          merge: row('<span class="cx-stars">★★</span>', 'Verschmelzen', 'Drei gleiche Helden werden zu einem stärkeren ★★-Helden.'),
          pos: row(icon('i-swords'), 'Aufstellung', 'Zieh Helden aufs Feld. Verteidiger nach vorn, Fernkämpfer nach hinten.'),
          // der Rucksack steht hier erst, wenn der Spielstand ihn kennt
          bag: row('<span class="cx-bag"><svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M9 2h6a2 2 0 0 1 2 2v1.2A6 6 0 0 1 21 11v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3v-8a6 6 0 0 1 4-5.8V4a2 2 0 0 1 2-2zm0 2v1h6V4zM7 13v2h10v-2zm1 4v3h8v-3z"/></svg></span>',
            'Rucksack', E.sideOn() ? 'Im Kampf wirkt nur, was im Rucksack liegt. Die Seitentasche ist nur zum Aufheben da.'
              : 'Im Laden packst du die Ausrüstung deiner Helden ein. Im Kampf wirkt nur, was im Rucksack liegt.'),
          who: row(icon('i-heroes'), 'Träger', 'Jedes Stück wirkt für den Helden, der es im Dorf trägt. Steht er nicht auf dem Feld, ruht es.'),
          star: row('<span class="cx-sm"><svg viewBox="0 0 24 24"><path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.8 5.9 21.1l1.2-6.9-5-4.8 6.9-.9z"/></svg></span>',
            'Sternfelder', 'Seltene Stücke haben ein Sternfeld. Liegt dort der gesuchte Nachbar, erwacht eine zweite Wirkung (★).'),
          med: stars ? row(`<span class="cx-md">${AG.medal({ id: 'glutklinge', h: 'kael', D: 30, p: 1, cls: 'flat' })}</span>`,
            'Medaillons', 'Jedes erfüllte Sternfeld liegt im Kampf als Medaillon unter dem Brett. Antippen erklärt es.') : '',
          life: row(icon('i-heart'), 'Herzen und Sterne', 'Eine Niederlage kostet ein Herz. Ohne verlorenes Herz gibt es 3 Sterne – sie öffnen die Sternentruhen.'),
          town: row(icon('i-village'), 'Dorf', 'Baue Gebäude aus, trainiere Helden und lege Ausrüstung an.') };
          const rows = (stars ? ['exp', 'coin', 'merge', 'life', 'town', 'pos', 'bag', 'who', 'star', 'med'] : pack ? ['exp', 'coin', 'merge', 'pos', 'bag', 'who', 'life', 'town'] : ['exp', 'coin', 'merge', 'pos', 'life', 'town']).map(k => R[k]);
          const N = stars ? 5 : rows.length > 6 ? 4 : 6, np = Math.ceil(rows.length / N); pg.run = Math.min(pg.run, np - 1);
          return rows.slice(pg.run * N, pg.run * N + N).join('') + pager(np, pg.run); },
        stats: () => [
          ['hp', 'Wie viel Schaden ein Held aushält.'], ['atk', 'Schaden pro Treffer – stärkt auch die Fähigkeit.'],
          ['def', 'Mindert erlittenen Schaden, bei Magie nur halb so stark.'], ['spd', 'Angriffe pro Sekunde (100 = einer pro Sekunde).'],
          ['crit', 'Chance auf einen Treffer mit 160 % Schaden.'], ['ls', 'Heilt um einen Teil des verursachten Schadens.'],
          ['mana', 'Mehr Mana zu Beginn – die Fähigkeit kommt früher.'], ['regen', 'Heilt jede Sekunde einen Teil des Lebens.']
        ].map(([k, d]) => row(icon(AG.STATS[k].icon), k === 'regen' ? 'Regeneration' : AG.STATS[k].name, d)).join('')
          + '<p class="cx-note">Tipp: Auf der Heldenseite jeden Wert antippen.</p>',
        // Kniffe nach Wirkung gebündelt (sonst passen sie nicht auf eine Seite)
        perks: () => { const pc = v => `${Math.round(v * 100)}\u00a0%`, G = {
            amp: ['Fähigkeiten wirken stärker', v => '+' + pc(v)], manaOnCast: ['Mana nach jeder Fähigkeit', v => '+' + v],
            fullMana: ['Startet mit voller Mana', () => ''], critDmg: ['Krits treffen härter', v => '+' + pc(v)],
            critHeal: ['Krits heilen', v => pc(v) + ' des Schadens'], thorns: ['Dornen: Schaden zurück', v => pc(v)],
            startShield: ['Schild zu Kampfbeginn', v => pc(v) + ' Leben'], lowShield: ['Notschild unter 30 % Leben', v => pc(v) + ' Leben'],
            revive: ['Steht einmal wieder auf', v => 'mit ' + pc(v) + ' Leben'] }, by = {};
          Object.keys(AG.ITEMS).filter(k => AG.ITEMS[k].perk).forEach(k => { const t = Object.keys(AG.ITEMS[k].perk)[0]; (by[t] = by[t] || []).push(k); });
          // zwei Seiten; die Bilder je Kniff stehen in höchstens zwei gleich langen Reihen (bis zu drei nebeneinander)
          const all = Object.keys(G).filter(t => by[t]), N = 5, np = Math.ceil(all.length / N); pg.perks = Math.min(pg.perks, np - 1);
          return all.slice(pg.perks * N, pg.perks * N + N).map(t => { const ks = by[t].sort((a, b) => AG.ITEMS[a].perk[t] - AG.ITEMS[b].perk[t]);
            const per = Math.ceil(ks.length / Math.ceil(ks.length / 3)), ic = k => `<span class="cx-ic" style="--r:${AG.RARITY[AG.ITEMS[k].rarity].color}">${icon(AG.ITEMS[k].icon, 'item')}</span>`;
            return `<div class="cx-row sm cx-pk"><span class="cx-ics">${Array.from({ length: Math.ceil(ks.length / per) }, (_, i) => `<span>${ks.slice(i * per, i * per + per).map(ic).join('')}</span>`).join('')}</span>`
              + `<div><b>${G[t][0]}</b><p>${ks.map(k => `${AG.ITEMS[k].name.replace(/\u00ad/g, '')}${G[t][1](AG.ITEMS[k].perk[t]) ? '\u00a0' + G[t][1](AG.ITEMS[k].perk[t]).replace(/ /g, '\u00a0') : ''}`).join(' · ')}</p></div></div>`; }).join('')
            + pager(np, pg.perks); },
        // Gegner: Großangriffe (ab Stufe 4), je vier auf einer Seite, und danach die Eigenschaften (ab der Kristallgrotte)
        foes: () => { const N = 4, BA = Object.keys(AG.BIG).sort((a, b) => AG.bigFirst(a) - AG.bigFirst(b)), nb = Math.ceil(BA.length / N), np = nb + 1; pg.foes = Math.min(pg.foes, np - 1);
          return (pg.foes < nb
            ? '<h4 class="cx-sub">Großangriffe</h4>' + BA.slice(pg.foes * N, pg.foes * N + N).map(k => { const B = AG.BIG[k], K = AG.BIG_KIND[B.kind];
                return `<div class="cx-row sm cx-afx">${AG.bigIcon(k)}<div><span class="cx-rh"><b style="color:${K.color}">${B.name}</b><small class="cx-from">ab Stufe ${AG.bigFirst(k)}</small></span><p>${B.short}</p></div></div>`; }).join('')
              + `<p class="cx-note">Der Ring am Gegner ist seine Uhr: Fähigkeiten und Betäubungen werfen sie um ${AG.BIG_K.back}\u00a0Sekunden zurück. Fällt der Gegner, bleibt der Angriff aus.</p>`
            : '<h4 class="cx-sub">Eigenschaften</h4>' + Object.keys(AG.AFFIX).map(k => { const A = AG.AFFIX[k];
                return `<div class="cx-row sm cx-afx">${AG.affixIcon(k)}<div><b style="color:${A.color}">${A.name}</b><p>${A.text}</p></div></div>`; }).join('')
              + '<p class="cx-note">Ab der Kristallgrotte. Einen Gegner antippen zeigt seine Eigenschaften.</p>')
            + pager(np, pg.foes); },
        // Fundstücke: die Sammelalben, je Gebietsschatz (AG.TREASURES) eine Seite. Entdeckt ist, was der Laden oder eine Wahl schon einmal gezeigt
        // hat (S.pk.fs), alles andere bleibt ein Schattenriss. Der Waldschatz hat seine eigene Seite (waldAlbum). In der Grotte kommt mit den
        // Rezepten eine Seite dazu: Zeilen „? + ? = ?“, bis man sie findet. Sternstufen stehen erst da, wenn das Verschmelzen offen ist.
        finds: () => { const E = AG.Expedition, K = AG.Save.state.pk || {}, seen = K.fs || {}, known = K.fuse || {}, nt = AG.treasureAt(AG.Save.state.path.reached) + 1, np = nt > 1 && E.mixOn() ? 3 : nt;   // Wald (mit seinen Rezepten), Grotte, Rezepte der Grotte
          // aufgeschlagen ist zuerst der Schatz, um den es gerade geht: der dieser Expedition, sonst der des neuesten Gebiets
          if (pg.finds < 0) pg.finds = E.run() ? E.run().ts || 0 : nt - 1;
          pg.finds = Math.min(pg.finds, np - 1);
          if (!pg.finds) return this.waldAlbum({ alb, grp, stf, set: (a, g) => { alb = a; grp = g; } }) + pager(np, 0);
          const ids = Object.keys(AG.FINDS).filter(k => !AG.FINDS[k].mix && (AG.FINDS[k].gb || 0) === pg.finds && (!AG.FINDS[k].pick || AG.unl('glanzwahl')));
          const IF = AG.Info, nm = I => IF.clean(I.name), rec = pg.finds > 1, merge = E.mergeOn(), ab = 1;
          const list = rec ? AG.MIXES.filter(k => (AG.FINDS[k].gb || 0) === ab) : ids;
          if (!list.includes(alb)) alb = list.find(k => seen[k]) || list[0];
          const cell = k => `<button class="${seen[k] ? AG.findCls(k) + (AG.famsOf(k).length ? ' fam' : '') : 'un'}${k === alb ? ' on' : ''}" style="${AG.famVars(k)}" data-f="${k}" aria-label="${seen[k] ? nm(AG.FINDS[k]) : 'Noch nicht entdeckt'}"><img src="${AG.iconSrc(AG.FINDS[k].icon)}" alt="" draggable="false"></button>`;
          const tile = (id, on, cls = '') => `<span class="mxr ${cls} ${on ? AG.FINDS[id].kri ? 'kri' : AG.famsOf(id).length ? 'fam' : '' : 'q'}" style="${on ? AG.famVars(id) : ''}">${on ? `<img src="${AG.iconSrc(AG.FINDS[id].icon)}" alt="" draggable="false">` : '?'}</span>`;
          // oben: das Album oder die Rezepte als „a + b = c“
          const top = () => {
            if (rec) { const few = list.length < 5; return `<div class="cx-mix${few ? ' few' : ''}">${list.map(k => { const F = AG.FINDS[k], on = !!seen[k];
              return `<button class="cx-mr${on ? '' : ' un'}${k === alb ? ' on' : ''}" data-f="${k}" aria-label="${on ? nm(F) : 'Noch nicht entdeckt'}"><span class="mxr-row">${tile(F.mix[0], on)}<b>+</b>${tile(F.mix[1], on)}<b>=</b>${tile(k, on, 'to')}</span>${few ? `<b class="n">${on ? nm(F) : '?'}</b>` : ''}</button>`; }).join('')}</div>`
              + '<p class="cx-note">Zieh zwei verschiedene Fundstücke mit gleich vielen Sternen aufeinander und sieh, was daraus wird.</p>'; }
            return `<div class="cx-alb${ids.length > 16 ? ' five' : ''}">${ids.map(cell).join('')}</div>`; };
          // unten: das angetippte Fundstück mit denselben Bausteinen wie im Laden, dazu die Sternleiter und das Kleingedruckte
          const det = () => {
            const F = AG.FINDS[alb], T = AG.ITEMS[F.to], fuse = F.fits && E.fuseOn();
            if (!seen[alb]) return [IF.head({ id: alb, q: 1, name: 'Noch nicht entdeckt', line: rec ? 'Rezept' : AG.findOpen(alb) ? 'Schon zu finden' : `Ab Stufe ${F.at}` })
                + (rec ? IF.say('Zwei verschiedene', 'mit gleich vielen Sternen aufeinander ziehen', 'big') : F.pick ? IF.say('Eins von drei', 'nach dem ersten Elitekampf', 'big') : IF.say('Im Laden', 'oder nach einem Sieg', 'big')), 'aus'];
            if (!merge || F.glanz) stf = 1;
            return [IF.head({ id: alb, line: rec ? `Aus ${F.mix.map(k => IF.name(k)).join(' und ')}` : AG.famText(alb) })
              + IF.regel(AG.Regel.fund({ id: alb, s: stf }))
              + (fuse ? `<p>Vereinen mit <b>${F.fits.map(x => AG.KINDS[x].name).join(' oder ')}</b> ergibt ${known[alb] ? `<span class="cx-ic" style="--r:${AG.RARITY[T.rarity].color}">${icon(T.icon, 'item')}</span><b>${nm(T)}</b>` : '<span class="cx-ic q">?</span>'}</p>` : F.pick ? '<p>Je Expedition wählst du eins von dreien.</p>' : F.note ? `<p>${F.note}</p>` : '') + `<p class="fl">„${F.desc}“</p>` + (merge && !F.glanz ? IF.stufen(stf) : ''), '']; };
          const [html, cls] = det();
          return `<h4 class="cx-sub alb">${rec ? AG.TREASURES[ab].replace('Schatz', 'Rezepte') : AG.TREASURES[ab]}<small class="cx-from">${list.filter(k => seen[k]).length} von ${list.length} entdeckt</small></h4>`
            + `<div class="cx-top gr">${top()}</div><div class="cx-det gr if ${cls}">${html}</div>` + pager(np, pg.finds); },
        roles: () => { const all = Object.keys(AG.FOE_ROLES).sort((a, b) => AG.roleFirst(a) - AG.roleFirst(b)), N = 4, np = Math.ceil(all.length / N); pg.roles = Math.min(pg.roles, np - 1);
          return all.slice(pg.roles * N, pg.roles * N + N).map(k => { const R = AG.FOE_ROLES[k];
          return `<div class="cx-row sm cx-afx">${AG.roleIcon(k)}<div><span class="cx-rh"><b style="color:${R.color}">${R.name}</b><small class="cx-from">ab Stufe ${AG.roleFirst(k)}</small></span><p>${R.short}</p>`
            + `</div></div>`; }).join('')
          + '<p class="cx-note">Was eine Rolle vorhat, zeigt das Brett schon beim Aufstellen.</p>'
          + pager(np, pg.roles); }
      };
      const s = this.sheet('<div class="mx-pop-in fixed cx"></div>', { center: true, cls: 'mx-pop' });
      const box = s.el.querySelector('.mx-pop-in');
      // der Reiter „Funde“ kommt mit den Fundstücken dazu
      const tabs = [['run', 'Ablauf'], ['stats', 'Werte'], ['perks', 'Kniffe'], ...(AG.Expedition.findsOn() ? [['finds', 'Funde']] : []), ['foes', 'Gegner'], ['roles', 'Rollen']];
      if (!tabs.some(t => t[0] === tab)) tab = 'run';
      const draw = () => {
        box.innerHTML = `<h3>Kodex</h3>
          <div class="cx-tabs n${tabs.length}">${tabs.map(([k, n]) => `<button class="mx-f ${k === tab ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
          <div class="cx-page">${pages[tab]()}</div>
          <div class="mx-row"><button class="mx-btn gold" data-a="x">Schließen</button></div>`;
        const D = box.querySelector('.cx-det'), fl = D && D.querySelector('.fl');
        if (AG.Info.passt(D, 15, 12) < 13.5 && fl) { fl.remove(); AG.Info.passt(D, 15, 12); }   // ein langer Text geht vor: Dann weicht der Spruch
        box.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
        box.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { pg[tab] += +b.dataset.pg; draw(); });
        box.querySelectorAll('.cx-top [data-g]').forEach(b => b.onclick = () => { grp = b.dataset.g; alb = null; stf = 1; draw(); });
        box.querySelectorAll('.cx-top [data-f]').forEach(b => b.onclick = () => { alb = b.dataset.f; stf = 1; draw(); });
        box.querySelectorAll('.cx-det [data-st]').forEach(b => b.onclick = () => { stf = +b.dataset.st; draw(); });
        box.querySelector('[data-a=x]').onclick = s.close;
      };
      draw();
    },

    /* Kodex, Schatz des Flüsterwalds: oben die Gruppen (fünf Familien, ohne Familie, Leitstücke, Rezepte), darunter ihre Stücke mit ihrer Form,
       unten das angetippte mit seinem Text. o = { alb, grp: was aufgeschlagen ist, stf: mit wie vielen Sternen, set: merken } */
    waldAlbum(o) {
      const E = AG.Expedition, IF = AG.Info, F = AG.FINDS, S = AG.Save.state, K = S.pk || {}, seen = K.fs || {}, known = K.fuse || {}, merge = E.mergeOn(), nm = k => IF.name(k, 99);
      const GL = { frei: 'M12 2.500l2.600 6.900 6.900 2.600-6.900 2.600L12 21.500l-2.600-6.900L2.500 12l6.900-2.600z', leit: 'M3 7.500l4.700 3.700L12 4l4.300 7.200L21 7.500 19.300 18H4.700zM4.900 19.500h14.200V21H4.900z', mix: 'M10.300 4h3.400v6.300H20v3.400h-6.300V20h-3.400v-6.300H4v-3.400h6.300z' };
      const all = Object.keys(F).filter(k => F[k].wald), of = { leit: all.filter(k => F[k].glanz), mix: AG.MIXES.filter(k => F[k].wald) }, rest = all.filter(k => !F[k].glanz && !F[k].mix);
      Object.keys(AG.FAMS).forEach(f => { of[f] = rest.filter(k => AG.famsOf(k)[0] === f); }); of.frei = rest.filter(k => !AG.famsOf(k).length);
      const G = [...Object.keys(AG.FAMS), 'frei', 'leit', ...(E.mixOn() ? ['mix'] : [])], NAME = { frei: 'Ohne Familie', leit: 'Leitstücke', mix: 'Rezepte' };
      const stern = k => merge && !F[k].glanz; let { alb, grp } = o; if (!G.includes(grp)) grp = G.find(g => of[g].some(k => seen[k])) || G[0];
      const L = of[grp]; if (!L.includes(alb)) alb = L.find(k => seen[k]) || L[0];
      o.set(alb, grp);
      const chip = g => { const A = AG.FAMS[g]; return `<button class="cx-sg${g === grp ? ' on' : ''}" style="--c:${A ? A.col : { frei: '#7c8b58', leit: '#d39a1f', mix: '#8a5a1a' }[g]}" data-g="${g}" aria-label="${A ? `Familie ${A.name}` : NAME[g]}">${A ? AG.famSvg(g) : `<svg viewBox="0 0 24 24"><path d="${GL[g]}"/></svg>`}</button>`; };
      const pic = k => `<img src="${AG.iconSrc(F[k].icon)}" alt="" draggable="false">`;
      const cell = k => `<button class="${seen[k] ? AG.findCls(k) + (AG.famsOf(k).length ? ' fam' : '') : 'un'}${k === alb ? ' on' : ''}" style="${AG.famVars(k)}" data-f="${k}" aria-label="${seen[k] ? nm(k) : 'Noch nicht entdeckt'}">${pic(k)}${grp === 'mix' ? '' : `<span>${seen[k] ? AG.shapeGlyph(k, 0, 5) : ''}</span>`}</button>`;
      const tile = (k, cls = '') => k ? `<span class="mxr ${cls} ${AG.famsOf(k).length ? 'fam' : ''}" style="${AG.famVars(k)}">${pic(k)}</span>` : `<span class="mxr q ${cls}">?</span>`;
      const D = F[alb], T = AG.ITEMS[D.to], sum = on => `<div class="mxr-row">${tile(on && D.mix[0])}<b>+</b>${tile(on && D.mix[1])}<b>=</b>${tile(on && alb, 'to')}</div>`;
      let html;
      if (!seen[alb]) html = IF.head({ id: alb, q: 1, name: 'Noch nicht entdeckt', line: D.mix ? 'Rezept' : AG.findOpen(alb) ? 'Schon zu finden' : `Nach ${D.ex} Expeditionen (${Math.min(S.ex || 0, D.ex)} von ${D.ex})` })
        + (D.mix ? IF.say('Zwei verschiedene', 'mit gleich vielen Sternen aufeinander ziehen', 'big') + sum(false) : D.glanz ? IF.say('Eins von drei', 'vor dem ersten Kampf', 'big') : IF.say('Im Laden', 'oder nach einem Sieg', 'big'));
      else html = IF.head({ id: alb, line: D.mix ? 'Rezept' : AG.famText(alb), end: `<span class="gf-sh">${AG.shapeGlyph(alb, 0, 9)}</span>` }) + IF.regel(AG.Regel.fund({ id: alb, s: stern(alb) ? o.stf : 1 }))
        + (D.mix ? `<div class="cx-ms">${sum(true)}${stern(alb) ? IF.stufen(o.stf) : ''}</div>`   // Rezepte haben die längsten Texte; ihr Spruch steht auf der Karte „Rezept entdeckt“
          : (D.glanz ? '<p>Je Expedition wählst du eins von dreien.</p>' : D.fits && E.fuseOn() ? `<p>Vereinen mit <b>${D.fits.map(x => AG.KINDS[x].name).join(' oder ')}</b> ergibt ${known[alb] ? `<span class="cx-ic" style="--r:${AG.RARITY[T.rarity].color}">${AG.icon(T.icon, 'item')}</span><b>${IF.clean(T.name)}</b>` : '<span class="cx-ic q">?</span>'}</p>` : '') + `<p class="fl">„${D.desc}“</p>` + (stern(alb) ? IF.stufen(o.stf) : ''));
      const got = g => of[g].filter(k => seen[k]).length;
      return `<h4 class="cx-sub alb">${AG.FAMS[grp] ? `Familie ${AG.FAMS[grp].name}` : NAME[grp]}<small class="cx-from">${got(grp)} von ${L.length} entdeckt</small></h4>`
        + `<div class="cx-top wd"><div class="cx-gr" style="--n:${G.length}">${G.map(chip).join('')}</div><div class="cx-wd ${grp}">${L.map(cell).join('')}</div></div><div class="cx-det if wd${seen[alb] ? '' : ' aus'}${D.mix ? ' mix' : ''}">${html}</div>`;
    },

    /* ---------- Einstellungen & Spielstand ---------- */
    settings() {
      const S = AG.Save.state;
      const s = this.sheet(`
        <h2 class="sheet-title">Einstellungen</h2>
        <button class="btn ghost" data-a="codex">Kodex – so funktioniert’s</button>
        ${AG.Save.hasOwn() ? `<h3 class="sub">Probe-Spielstand${S && S.probe ? ` · Stufe ${S.probe}` : ''}</h3>
        <button class="btn primary" data-a="unprobe">Zurück zu meinem Spielstand</button>` : ''}
        <h3 class="sub">Spielstand</h3>
        <div class="group">
          <button class="btn ghost" data-a="export" ${S ? '' : 'disabled'}>Als Datei sichern</button>
          <button class="btn ghost" data-a="copy" ${S ? '' : 'disabled'}>Code kopieren</button>
          <button class="btn ghost" data-a="import">Spielstand laden …</button>
          <input type="file" accept=".json,.txt,application/json" hidden data-a="file">
        </div>
        ${this.inGame ? '<button class="btn ghost" data-a="title">Zum Hauptmenü</button>' : ''}
        <button class="btn danger small" data-a="reset" ${S ? '' : 'disabled'}>Spielstand löschen</button>
        <p class="tiny muted center">Aethelgard v${AG.VERSION} · Automatisch gespeichert</p>`, { cls: 'settings-sheet' });
      const el = s.el;
      el.querySelector('[data-a=codex]').onclick = () => { s.close(); setTimeout(() => this.codex(), 200); };
      const up = el.querySelector('[data-a=unprobe]');
      if (up) up.onclick = () => this.probe('aus');
      const tt = el.querySelector('[data-a=title]');
      if (tt) tt.onclick = () => { s.close(); if (AG.Battle && AG.Battle.active()) AG.Battle.persist(); AG.Save.write(); this.showTitle(); };
      el.querySelector('[data-a=export]').onclick = () => {
        const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `aethelgard-spielstand-${new Date().toISOString().slice(0, 10)}.json`;
        a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        this.toast('Spielstand gesichert', '', 'i-gear');
      };
      el.querySelector('[data-a=copy]').onclick = async () => {
        try { await navigator.clipboard.writeText(AG.Save.exportCode()); this.toast('Code in die Zwischenablage kopiert', '', 'i-gear'); }
        catch (e) { this.promptCode(AG.Save.exportCode()); }
      };
      const file = el.querySelector('[data-a=file]');
      el.querySelector('[data-a=import]').onclick = () => this.importDialog(file);
      file.onchange = () => {
        const f = file.files[0]; if (!f) return;
        f.text().then(t => this.doImport(t));
      };
      el.querySelector('[data-a=reset]').onclick = () => this.confirm('Spielstand löschen?',
        'Dein gesamter Fortschritt geht verloren. Sichere ihn vorher, wenn du unsicher bist.', 'Löschen',
        () => { AG.Save.reset(); this.closeSheets(); this.showTitle(); });
    },

    importDialog(file) {
      const s = this.sheet(`
        <h2 class="sheet-title">Spielstand laden</h2>
        <p class="muted center">Füge einen Spielstand-Code ein oder wähle eine gesicherte Datei.</p>
        <textarea class="code-box type" placeholder="Code hier einfügen …" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>
        <div class="btn-row"><button class="btn ghost" data-a="file">Aus Datei</button>
        <button class="btn primary" data-a="ok">Laden</button></div>`, { center: true, cls: 'narrow' });
      s.el.parentNode.classList.add('typing');   // sitzt oben, damit die Tastatur weder Feld noch Knöpfe verdeckt
      s.el.querySelector('[data-a=file]').onclick = () => { s.close(); file.click(); };
      s.el.querySelector('[data-a=ok]').onclick = () => { const v = s.el.querySelector('textarea').value; if (v.trim()) { s.close(); this.doImport(v); } };
    },

    promptCode(code) {
      const s = this.sheet(`<h2 class="sheet-title">Spielstand-Code</h2>
        <p class="muted center">Markiere und kopiere den Code.</p>
        <textarea class="code-box" readonly>${code}</textarea>`, { center: true, cls: 'narrow' });
      const ta = s.el.querySelector('textarea'); ta.focus(); ta.select();
    },

    /* Probe-Spielstand (zum Ausprobieren einer Stufe des Flüsterwalds, AG.Save.probe): laden oder mit 'aus' zurück zum eigenen */
    probe(arg) {
      const back = /^(aus|zur(ü|ue)ck|0)$/i.test(String(arg || '').trim());
      if (!(back ? AG.Save.unprobe() : AG.Save.probe(+arg || 10))) return this.toast(back ? 'Es ist kein Probe-Spielstand geladen' : 'Der Probe-Spielstand lässt sich hier nicht laden', 'bad', 'i-gear');
      this.closeSheets();
      this.toast(back ? 'Dein Spielstand ist zurück' : `Probe-Spielstand geladen · Stufe ${AG.Save.state.probe}`, 'good', 'i-gear');
      if (AG.Save.state) this.enterGame('village'); else this.showTitle();
    },
    doImport(text) {
      const pm = /^\s*probe[\s:=]*(\d+|aus|zurück|zurueck)?\s*$/i.exec(text);
      if (pm) return this.probe(pm[1]);
      try {
        AG.Save.importCode(text);
        this.closeSheets();
        this.toast('Spielstand geladen', 'good', 'i-gear');
        this.enterGame();
      } catch (e) { this.toast('Das ist kein gültiger Spielstand', 'bad', 'i-gear'); }
    },

    /* ---------- Kleinteile ---------- */
    stars(n, max = 3) {
      return `<span class="stars">${Array.from({ length: max }, (_, i) => icon('i-star', 'star' + (i < n ? ' on' : ''))).join('')}</span>`;
    },
    /* buy: Preis, den man zahlen soll – was dafür fehlt, wird rot */
    cost(c, buy) {
      const S = AG.Save.state, low = k => buy && S[k] < c[k] ? ' low' : '';
      return [c.gold ? `<span class="cost${low('gold')}">${icon('i-coin')}${fmt(c.gold)}</span>` : '',
              c.amber ? `<span class="cost${low('amber')}">${icon('i-amber')}${c.amber}</span>` : ''].join('');
    },
    /* Was für diesen Preis noch fehlt, als Satz ('' = alles da) */
    lack(c) {
      const S = AG.Save.state, L = [['gold', 'Gold'], ['amber', 'Bernstein']].filter(([k]) => S[k] < (c[k] || 0)).map(([k, n]) => `<b>${fmt(c[k] - S[k])}\u00a0${n}</b>`);
      return L.length ? `Dir fehlen noch ${L.join(' und ')}.` : '';
    },
    /* ---------- Gesperrte Knöpfe: sehen gesperrt aus, sagen beim Antippen aber, woran es liegt ----------
       no(Grund) → Attribute für den Knopf ('' = frei) · lock(Knopf, Grund) dasselbe für einen Knopf, der schon da ist */
    no(why) { return why ? `aria-disabled="true" data-why="${String(why).replace(/"/g, '&quot;')}"` : ''; },
    lock(el, why) { if (why) { el.setAttribute('aria-disabled', 'true'); el.dataset.why = why; } else { el.removeAttribute('aria-disabled'); delete el.dataset.why; } },
    canPay(c) { const S = AG.Save.state; return S.gold >= (c.gold || 0) && S.amber >= (c.amber || 0); },
    pay(c) {
      const S = AG.Save.state; S.gold -= c.gold || 0; S.amber -= c.amber || 0;
      if (c.gold) this.bump('gold'); if (c.amber) this.bump('amber');
    }
  };

  /* Bildschirm sperren / App verlassen → automatische Pause */
  const persist = () => { if (AG.Battle && AG.Battle.active()) AG.Battle.persist(); else AG.Save.write(); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { persist(); AG.FX.paused = true; }
    else AG.FX.paused = false;
  });
  window.addEventListener('pagehide', persist);
})();
