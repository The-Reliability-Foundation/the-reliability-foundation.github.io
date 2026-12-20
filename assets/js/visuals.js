/* Homepage visuals: live redundancy diagram + component failure field. */
(function () {

  const root = document.querySelector('[data-hero-diagram]');
  if (root) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const NS = 'http://www.w3.org/2000/svg';
    const ids = ['a', 'b', 'c'];
    const names = { a: 'α', b: 'β', c: 'γ' };
    const routes = Object.fromEntries(ids.map((k) => [k, root.querySelector(`[data-route="${k}"]`)]));
    const lens = Object.fromEntries(ids.map((k) => [k, routes[k].getTotalLength()]));
    const layer = root.querySelector('[data-packets]');
    const stateEl = root.querySelector('[data-state]');
    const logEl = root.querySelector('[data-log]');
    const compEl = root.querySelector('[data-comp]');
    const sysEl = root.querySelector('[data-sys]');
    const down = { a: false, b: false, c: false };
    let simT = 0, upTime = { a: 0, b: 0, c: 0 }, sysUp = 0, nextFail = 2.5, repairAt = 0, failed = null;
        const packets = [];

    const log = (msg) => {
      const li = document.createElement('li');
      li.textContent = `t+${simT.toFixed(1)}s  ${msg}`;
      logEl.prepend(li);
      while (logEl.children.length > 4) logEl.lastElementChild.remove();
    };
    const setRep = (k, cls, status) => {
      const g = root.querySelector(`[data-rep="${k}"]`);
      g.classList.remove('failed', 'recovering'); if (cls) g.classList.add(cls);
      g.querySelector('[data-rep-status]').textContent = status;
      root.querySelector(`[data-wire="${k}"]`).classList.toggle('down', cls === 'failed');
    };
    const spawn = () => {
      const healthy = ids.filter((k) => !down[k]);
      const r = healthy[Math.floor(Math.random() * healthy.length)];
      const el = document.createElementNS(NS, 'circle'); el.setAttribute('r', '3.2');
      layer.append(el);
      packets.push({ el, r, s: 0, v: 150 + Math.random() * 40 });
    };

    let last = performance.now(), acc = 0, visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (visible) {
        simT += dt;
        ids.forEach((k) => { if (!down[k]) upTime[k] += dt; });
        if (ids.filter((k) => !down[k]).length >= 2) sysUp += dt;

        if (!failed && simT > nextFail) {
          failed = ids[Math.floor(Math.random() * 3)];
          down[failed] = true; repairAt = simT + 2.8 + Math.random() * 1.6;
          setRep(failed, 'failed', 'FAULT — isolated');
          stateEl.classList.add('deg'); stateEl.querySelector('b').textContent = 'Degraded · 2/3';
          log(`replica ${names[failed]} fault detected — rerouting`);
        } else if (failed && simT > repairAt) {
          const k = failed; down[k] = false; failed = null; nextFail = simT + 4 + Math.random() * 4;
          setRep(k, 'recovering', 'restored');
          setTimeout(() => setRep(k, null, 'operational'), 1400);
          stateEl.classList.remove('deg'); stateEl.querySelector('b').textContent = 'Nominal';
          log(`replica ${names[k]} restored — service never interrupted`);
        }

        acc += dt; if (acc > 0.16) { acc = 0; spawn(); }
        for (let i = packets.length - 1; i >= 0; i--) {
          const p = packets[i]; p.s += p.v * dt;
          if (p.s >= lens[p.r]) { p.el.remove(); packets.splice(i, 1); continue; }
          // packets that have not reached the split are rerouted around a failed replica
          if (down[p.r] && p.s < 194) { const h = ids.filter((k) => !down[k]); p.r = h[Math.floor(Math.random() * h.length)]; }
          const pt = routes[p.r].getPointAtLength(p.s);
          p.el.setAttribute('cx', pt.x.toFixed(1)); p.el.setAttribute('cy', pt.y.toFixed(1));
        }
        const comp = ids.reduce((s, k) => s + upTime[k], 0) / (3 * simT);
        compEl.textContent = (comp * 100).toFixed(2) + '%';
        sysEl.textContent = ((sysUp / simT) * 100).toFixed(2) + '%';
      }
      requestAnimationFrame(tick);
    };
    if (!reduce) requestAnimationFrame(tick);
  }


  document.querySelectorAll('[data-field]').forEach((fig) => {
    const cv = fig.querySelector('canvas'); const ctx = cv.getContext('2d');
    const beta = Number(fig.dataset.beta);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cols = 0, rows = 0, cell = 0, gap = 3, W = 0, H = 0;
    
    let cells = [];
    const eta = 20; // characteristic life, seconds of animation time
    const life = () => eta * Math.pow(-Math.log(1 - Math.random()), 1 / beta);
    const build = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = W < 500 ? 9 : 12; cols = Math.floor(W / (cell + gap)); rows = Math.floor(H / (cell + gap));
      cells = Array.from({ length: cols * rows }, () => { const l = life(); return { age: Math.random() * l, life: l, down: 0, flash: 0 }; });
      fig.querySelector('[data-n]').textContent = String(cols * rows);
    };
    const ink = getComputedStyle(document.documentElement);
    const C_INK = ink.getPropertyValue('--ink').trim() || '#0d1b2a';
    let avg = 1, visible = false, last = performance.now();
    const avEl = fig.querySelector('[data-av]');
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const ox = (W - cols * (cell + gap) + gap) / 2, oy = (H - rows * (cell + gap) + gap) / 2;
      cells.forEach((c, i) => {
        const x = ox + (i % cols) * (cell + gap), y = oy + Math.floor(i / cols) * (cell + gap);
        if (c.down > 0) { ctx.fillStyle = '#b4472c'; ctx.globalAlpha = 0.9; }
        else if (c.flash > 0) { ctx.fillStyle = '#2f7f86'; ctx.globalAlpha = 0.25 + 0.75 * c.flash; }
        else { ctx.fillStyle = C_INK; ctx.globalAlpha = 0.05 + 0.42 * Math.min(1, c.age / c.life) ** 3; }
        ctx.fillRect(x, y, cell, cell);
      });
      ctx.globalAlpha = 1;
    };
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (visible) {
        let up = 0;
        for (const c of cells) {
          if (c.down > 0) { c.down -= dt; if (c.down <= 0) { c.age = 0; c.life = life(); c.flash = 1; } continue; }
          up++; c.age += dt; if (c.flash > 0) c.flash = Math.max(0, c.flash - dt * 0.8);
          if (c.age >= c.life) c.down = 0.4 + Math.random() * 0.8;
        }
        const a = up / cells.length; avg = avg * 0.98 + a * 0.02;
        avEl.textContent = (avg * 100).toFixed(1) + '%';
        draw();
      }
      requestAnimationFrame(step);
    };
    build(); draw();
    new ResizeObserver(() => { build(); draw(); }).observe(cv);
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(fig);
    if (!reduce) requestAnimationFrame(step); else avEl.textContent = '—';
  });

})();
