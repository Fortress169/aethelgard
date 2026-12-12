/* Atmosphäre: Glühwürmchen / Sporen / Funken als leichtes Canvas-Overlay */
(function () {
  const layers = new Set();
  let running = false, last = 0;

  function loop(t) {
    if (!running) return;
    const dt = Math.min(50, t - (last || t)); last = t;
    layers.forEach(l => l.step(dt, t));
    requestAnimationFrame(loop);
  }

  AG.FX = {
    paused: false,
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
        dpr = Math.min(2, window.devicePixelRatio || 1);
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
          if (AG.FX.paused || !W) return;
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, W, H);
          ctx.globalCompositeOperation = 'lighter';
          for (const p of ps) {
            p.y -= o.rise * p.sp * dt / 1000;
            p.x += (Math.sin(t / 1300 * p.sp + p.ph) * 0.02 + p.dx) * dt / 1000;
            if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
            if (p.x < -0.05) p.x = 1.05; if (p.x > 1.05) p.x = -0.05;
            const a = 0.35 + 0.65 * Math.max(0, Math.sin(t / 700 * p.sp + p.ph));
            const x = p.x * W, y = p.y * H, R = p.r * 5;
            const g = ctx.createRadialGradient(x, y, 0, x, y, R);
            g.addColorStop(0, `rgba(${p.c},${0.9 * a})`);
            g.addColorStop(0.25, `rgba(${p.c},${0.35 * a})`);
            g.addColorStop(1, `rgba(${p.c},0)`);
            ctx.fillStyle = g;
            ctx.beginPath(); ctx.arc(x, y, R, 0, 6.283); ctx.fill();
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
