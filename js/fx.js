/* Atmosphäre: Glühwürmchen / Sporen / Funken als leichtes Canvas-Overlay */
(function () {
  const layers = new Set();
  let running = false, last = 0;

  function loop(t) {
    // nichts mehr zu zeichnen: Schleife ruht, bis wieder Pünktchen gebraucht werden
    if (!running || !layers.size) { running = false; return; }
    if (t - last >= 30 || !last) {
      const dt = Math.min(60, t - (last || t)); last = t;
      layers.forEach(l => l.step(dt, t));
    }
    requestAnimationFrame(loop);
  }

  /* Ein weiches Lichtpünktchen je Farbe, einmal gemalt */
  const dots = {};
  function dot(c) {
    if (!dots[c]) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 32;
      const g = cv.getContext('2d'), gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      gr.addColorStop(0, `rgba(${c},.9)`); gr.addColorStop(0.25, `rgba(${c},.35)`); gr.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32); dots[c] = cv;
    }
    return dots[c];
  }

  const inBattle = () => document.body.classList.contains('in-battle');

  AG.FX = {
    paused: false,

    /* Belohnung fliegt als kleine Symbole von a nach b; onHit wird bei jeder Landung gerufen */
    fly(from, to, iconId, n, onHit, onDone) {
      let layer = document.querySelector('.fly-layer');
      if (!layer) { layer = document.createElement('div'); layer.className = 'fly-layer'; document.body.appendChild(layer); }
      const tr = to.getBoundingClientRect(), tx = tr.left + tr.width / 2, ty = tr.top + tr.height / 2;
      let left = n;
      if (!n) { onDone && onDone(); return; }
      for (let i = 0; i < n; i++) {
        const el = document.createElement('div');
        el.className = 'fly';
        el.innerHTML = iconId[0] === '<' ? iconId : AG.icon(iconId);
        const sx = from.x + (Math.random() - 0.5) * 34, sy = from.y + (Math.random() - 0.5) * 24;
        el.style.left = (sx - 13) + 'px'; el.style.top = (sy - 13) + 'px';
        layer.appendChild(el);
        const dx = tx - sx, dy = ty - sy, bx = (Math.random() - 0.5) * 90, by = -40 - Math.random() * 50;
        const a = el.animate([
          { transform: 'translate(0px, 0px) scale(.4)', opacity: 0 },
          { transform: `translate(${bx}px, ${by}px) scale(1.15)`, opacity: 1, offset: 0.28 },
          { transform: `translate(${dx}px, ${dy}px) scale(.75)`, opacity: 1 }
        ], { duration: 720 + i * 45, delay: i * 70, easing: 'cubic-bezier(.45,.05,.55,1)', fill: 'both' });
        a.onfinish = () => { el.remove(); onHit && onHit(i); if (--left === 0) onDone && onDone(); };
      }
    },

    start() { if (!running) { running = true; last = 0; requestAnimationFrame(loop); } },
    stop() { running = false; },
    clear() { layers.forEach(l => l.destroy()); layers.clear(); },

    motes(host, opts = {}) {
      const o = Object.assign({ count: 26, colors: ['255,214,120', '190,255,170', '160,220,255'], rise: 0.012, size: [1.2, 2.8] }, opts);
      const cv = document.createElement('canvas');
      cv.className = 'fx-canvas';
      host.appendChild(cv);
      const ctx = cv.getContext('2d');
      let W = 0, H = 0, dpr = 1;
      const fit = () => {
        dpr = Math.min(1.5, window.devicePixelRatio || 1);
        W = cv.clientWidth; H = cv.clientHeight;
        cv.width = W * dpr; cv.height = H * dpr;
      };
      fit();
      const ro = new ResizeObserver(fit); ro.observe(cv);
      const rnd = (a, b) => a + Math.random() * (b - a);
      const ps = Array.from({ length: o.count }, () => ({
        x: Math.random(), y: Math.random(), r: rnd(o.size[0], o.size[1]),
        ph: Math.random() * 6.28, sp: rnd(0.4, 1.1), c: o.colors[(Math.random() * o.colors.length) | 0],
        dx: rnd(-0.004, 0.004)
      }));
      const layer = {
        step(dt, t) {
          // hinter dem Kampf (Expedition ruht) oder im Hintergrund: nicht zeichnen
          if (AG.FX.paused || !W || document.hidden || (inBattle() && cv.closest('.exp-scene'))) return;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, W, H);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 1;
          for (const p of ps) {
            p.y -= o.rise * p.sp * dt / 1000;
            p.x += (Math.sin(t / 1300 * p.sp + p.ph) * 0.02 + p.dx) * dt / 1000;
            if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
            if (p.x < -0.05) p.x = 1.05; if (p.x > 1.05) p.x = -0.05;
            const a = 0.35 + 0.65 * Math.max(0, Math.sin(t / 700 * p.sp + p.ph));
            const x = p.x * W, y = p.y * H, R = p.r * 5;
            ctx.globalAlpha = a;
            ctx.drawImage(dot(p.c), x - R, y - R, R * 2, R * 2);
          }
        },
        destroy() { ro.disconnect(); cv.remove(); }
      };
      layers.add(layer);
      this.start();
      return layer;
    }
  };
})();
