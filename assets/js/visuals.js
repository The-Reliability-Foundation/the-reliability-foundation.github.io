/* Homepage visuals: an interactive pressurised-water reactor (redundancy you can break) + a component failure field. */
(function () {

  const root = document.querySelector('[data-reactor]');
  if (root) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const NS = 'http://www.w3.org/2000/svg';
    const $ = (q, r = root) => r.querySelector(q);
    const $$ = (q, r = root) => [...r.querySelectorAll(q)];
    const svg = $('svg');
    const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

    // ── components that can fail: 3 pumps, 3 temperature channels, 3 rod banks ──
    const all = $$('[data-part]').map((el) => ({ el, id: el.dataset.part, kind: el.dataset.kind, i: +el.dataset.i, fail: false, mode: '', repairAt: 0, up: 0, flash: 0, key: '' }));
    const of = (kind) => all.filter((p) => p.kind === kind);
    const pumps = of('pump'), sensors = of('sensor'), banks = of('bank');
    const NAME = { pump: ['A', 'B', 'C'], sensor: ['1', '2', '3'], bank: ['1', '2', '3'] };
    const LONG = { pump: 'Coolant pump', sensor: 'Temperature channel', bank: 'Control-rod bank' };
    const label = (p) => `${LONG[p.kind]} ${NAME[p.kind][p.i]}`;

    const DEPTH0 = 0.22;            // rods hover just above the core while critical
    const S = { t: 0, P: 1, E: 1, Tn: 0.6, scram: false, restartAt: 0, depth: [DEPTH0, DEPTH0, DEPTH0], nextFail: 3.2, safeUp: 0, votes: 0, reads: [0.6, 0.6, 0.6], nP: 3, flow: 1 };

    // ── geometry of the loops, measured from the SVG itself ──
    const mk = (d) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); return p; };
    const PRIM = 'M200 425H151V285H334Q350 285 350 301V409Q350 425 334 425H290';
    const routes = [mk(PRIM + 'V395H212V425H200'), mk(PRIM + 'H200'), mk(PRIM + 'V455H212V425H200')];
    const lenOf = (d) => mk(d).getTotalLength();
    const Lr = routes.map((r) => r.getTotalLength());
    const zone = {
      split: lenOf(PRIM), heatA: lenOf('M200 425H151'), heatB: lenOf('M200 425H151V360'),
      sgIn: lenOf('M200 425H151V285H300'), sgOut: lenOf('M200 425H151V285H334Q350 285 350 301V409Q350 425 334 425H300'),
    };
    const sec = [
      { path: mk('M336 232V190H505V250H540'), n: 14, v: 95, kind: 'steam' },
      { path: mk('M590 283V336'), n: 4, v: 50, kind: 'steam' },
      { path: mk('M540 354H420V330H372'), n: 10, v: 90, kind: 'water' },
    ];
    sec.forEach((r) => (r.len = r.path.getTotalLength()));

    // ── particles ──
    const layer = $('[data-packets]'), plumeLayer = $('[data-plume]');
    const circle = (r) => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', r); return c; };
    const prim = Array.from({ length: 46 }, (_, k) => ({ el: circle(2.7), s: (k / 46) * Lr[1], r: 1 }));
    prim.forEach((p) => layer.append(p.el));
    sec.forEach((r) => { r.pk = Array.from({ length: r.n }, (_, k) => ({ el: circle(2.2), u: k / r.n })); r.pk.forEach((p) => layer.append(p.el)); });
    const plume = Array.from({ length: 7 }, (_, k) => { const c = circle(6); c.setAttribute('class', 'puff'); plumeLayer.append(c); return { el: c, u: k / 7, dx: (Math.random() - 0.5) * 22 }; });
    plume.forEach((p) => { p.el.style.cssText = 'fill:#dfe4e8;stroke:none'; });

    const COLD = [111, 159, 203], HOT = [196, 96, 58];
    const mix = (h) => `rgb(${COLD.map((c, i) => Math.round(c + (HOT[i] - c) * h)).join(',')})`;
    const heat = (s) => {
      if (s < zone.heatA) return 0;
      if (s < zone.heatB) return (s - zone.heatA) / (zone.heatB - zone.heatA);
      if (s < zone.sgIn) return 1;
      if (s < zone.sgOut) return 1 - (s - zone.sgIn) / (zone.sgOut - zone.sgIn);
      return 0;
    };

    // ── log, state ──
    const logEl = $('[data-log]');
    const log = (msg) => {
      const li = document.createElement('li'); li.textContent = `t+${S.t.toFixed(1)}s  ${msg}`; li.title = li.textContent;
      logEl.prepend(li); while (logEl.children.length > 4) logEl.lastElementChild.remove();
    };
    const healthy = () => all.filter((p) => !p.fail);
    const failCount = () => all.length - healthy().length;
    const afterFail = (p) => {
      if (p.kind === 'pump') { const n = pumps.filter((x) => !x.fail).length; return n >= 2 ? 'flow carried by the other pumps' : n === 1 ? 'one pump left — core will overheat at full power' : 'no forced flow — natural circulation only'; }
      if (p.kind === 'sensor') return `reads ${p.mode} — the 2-of-3 vote is unaffected`;
      return banks.filter((x) => !x.fail).length >= 2 ? 'shutdown margin reduced, still sufficient' : 'shutdown margin lost';
    };
    const breakPart = (p, by) => {
      p.fail = true; p.mode = Math.random() < 0.5 ? 'high' : 'low';
      p.repairAt = S.t + (by === 'user' ? 9 : 4 + Math.random() * 3);
      log(`${label(p).toLowerCase()} ${p.kind === 'bank' ? 'stuck' : p.kind === 'sensor' ? 'faulty' : 'tripped'} — ${afterFail(p)}`);
    };
    const heal = (p) => { p.fail = false; p.flash = 1.4; log(`${label(p).toLowerCase()} restored`); };
    const doScram = (why) => {
      if (S.scram) return;
      S.scram = true; S.restartAt = S.t + 5.5; S.tripFlash = 1.2;
      log(`SCRAM — ${why}; rods inserting`);
    };

    // ── physics (deliberately simple, but the right shape) ──
    const step = (dt) => {
      S.t += dt;
      all.forEach((p) => { if (p.fail && S.t >= p.repairAt) heal(p); if (!p.fail) p.up += dt; if (p.flash > 0) p.flash -= dt; });
      if (S.tripFlash > 0) S.tripFlash -= dt;

      if (S.t >= S.nextFail) {            // the plant breaks things on its own, mostly one at a time
        S.nextFail = S.t + 4.5 + Math.random() * 4;
        const n = failCount(), h = healthy();
        if (h.length && (n === 0 || (n === 1 && Math.random() < 0.3))) breakPart(h[Math.floor(Math.random() * h.length)], 'auto');
      }

      S.nP = pumps.filter((p) => !p.fail).length;
      S.flow = S.nP >= 2 ? 1 : S.nP === 1 ? 0.5 : 0.08;

      // 2-of-3 protection: a faulty channel reads high or low; two channels over the limit trip the plant
      S.reads = sensors.map((s) => (s.fail ? (s.mode === 'high' ? 1.25 : 0.12) : S.Tn + (Math.random() - 0.5) * 0.014));
      S.votes = S.reads.filter((r) => r > 0.85).length;
      if (!S.scram && S.votes >= 2) doScram(S.Tn >= 0.85 ? 'core temperature over limit on 2 of 3 channels' : 'two faulty channels voting trip (fails safe)');

      banks.forEach((b, k) => {
        if (b.fail) return;
        const target = S.scram ? 1 : DEPTH0, rate = S.scram ? 0.9 : 0.1, d = S.depth[k];
        S.depth[k] = d < target ? Math.min(target, d + rate * dt) : Math.max(target, d - rate * dt);
      });
      const ins = S.depth.reduce((a, d) => a + Math.max(0, (d - DEPTH0) / (1 - DEPTH0)), 0) / 3;
      S.P += (Math.max(0.06, 1 - 1.5 * ins) - S.P) * Math.min(1, dt / 0.7);
      S.E += (S.P - S.E) * Math.min(1, dt / 1.3);
      S.Tn += (Math.min(1.35, 0.2 + (0.4 * S.P) / S.flow) - S.Tn) * Math.min(1, dt / 2.4);

      if (S.scram && S.t >= S.restartAt && S.Tn < 0.72 && S.votes < 2 && S.nP >= 2) { S.scram = false; log('conditions clear — rods withdrawing, restarting'); }

      if (sensors.filter((s) => !s.fail).length >= 2 && banks.filter((b) => !b.fail).length >= 2) S.safeUp += dt;
    };

    // ── drawing ──
    const glow = $('[data-glow]'), fuel = $('[data-fuel]'), gen = $('[data-gen]'), gridLine = $('[data-grid]'), blades = $('.blades'), trip = $('[data-trip]');
    const voter = $('.voter'), stateEl = $('[data-state]'), sigs = $$('[data-sig]');
    const rodEls = banks.map((b) => ({ rods: $$('.rod', b.el), shafts: $$('.shaft', b.el) }));
    const rings = pumps.map((p) => ({ el: $('.ring', p.el), cy: +$('.ring', p.el).getAttribute('cy'), a: Math.random() * 360 }));
    const out = { temp: $('[data-temp]'), mwe: $('[data-mwe]'), comp: $('[data-comp]'), sys: $('[data-sys]') };
    let genA = 0, bladeOff = 0, gridOff = 0, lastText = '';

    const describe = (p) => p.fail
      ? `${label(p)} — fault${p.kind === 'sensor' ? ` (reads ${p.mode})` : p.kind === 'bank' ? ' (stuck)' : ''}. Activate to restore.`
      : `${label(p)} — ${p.kind === 'pump' ? 'running' : p.kind === 'sensor' ? `reads ${tempC(S.reads[p.i])} °C` : 'ready'}. Activate to fail it.`;
    const tempC = (tn) => Math.round(250 + tn * 108);
    const TIPS = {
      core: () => `Reactor core — ${Math.round(S.P * 100)}% thermal power, ${tempC(S.Tn)} °C. Rods that slide in between the fuel assemblies shut the chain reaction down.`,
      voter: () => `2-of-3 trip vote — ${S.votes}/3 channels voting trip. One faulty channel can neither shut the plant down by mistake nor block a real trip.`,
      turbine: () => 'Turbine — steam from the secondary loop. The reactor water never leaves the containment.',
      gen: () => `Generator — ${Math.round(S.E * 1000).toLocaleString('en-US')} MWe to the grid.`,
      sg: () => 'Steam generator — heat crosses from the radioactive primary loop to a separate secondary loop.',
      tower: () => 'Cooling tower — rejects the waste heat that the second law insists on.',
    };

    const render = (dt, move) => {
      const hotLevel = clamp((S.Tn - 0.2) / 0.7, 0.15, 1);
      // parts
      all.forEach((p) => {
        const cls = p.el.classList; cls.toggle('fail', p.fail); cls.toggle('flash', p.flash > 0);
        if (p.kind === 'sensor') cls.toggle('vote', S.reads[p.i] > 0.85);
        const text = describe(p);
        if (text !== p.key) { p.key = text; p.el.setAttribute('aria-label', text); }
      });
      sigs.forEach((w, i) => w.classList.toggle('hi', S.reads[i] > 0.85));
      trip.classList.toggle('on', S.scram);
      voter.classList.toggle('on', S.votes >= 2 || S.tripFlash > 0);

      // rods, core
      banks.forEach((b, k) => {
        const dy = S.depth[k] * 120 - 0;    // rod bottom runs from 330 (out) to 450 (fully in)
        rodEls[k].rods.forEach((r) => r.setAttribute('transform', `translate(0 ${dy.toFixed(1)})`));
        rodEls[k].shafts.forEach((l) => l.setAttribute('y2', (230 + dy).toFixed(1)));
      });
      glow.style.opacity = (0.08 + 0.92 * S.P).toFixed(2);
      fuel.style.opacity = (0.25 + 0.75 * S.P).toFixed(2);
      svg.classList.toggle('hot', S.Tn > 0.8);

      // machinery
      if (move) {
        rings.forEach((r, i) => { if (!pumps[i].fail) r.a += dt * 220 * S.flow; r.el.setAttribute('transform', `rotate(${r.a.toFixed(1)} 251 ${r.cy})`); });
        genA += dt * 420 * S.E; gen.setAttribute('transform', `rotate(${(genA % 360).toFixed(1)} 690 252)`);
        bladeOff -= dt * 30 * S.E; blades.style.strokeDashoffset = bladeOff.toFixed(1);
        gridOff -= dt * 40 * S.E; gridLine.style.strokeDashoffset = gridOff.toFixed(1);
      }
      gridLine.style.strokeOpacity = (0.12 + 0.8 * S.E).toFixed(2);
      gridLine.style.stroke = S.E > 0.5 ? 'var(--accent)' : '';

      // particles
      const v = 110 * (0.12 + 0.88 * S.flow);
      prim.forEach((p) => {
        if (move) {
          const prev = p.s; p.s += v * dt;
          if (prev < zone.split && p.s >= zone.split) {
            const ok = pumps.map((x, i) => (x.fail ? -1 : i)).filter((i) => i >= 0);
            p.r = ok.length ? ok[Math.floor(Math.random() * ok.length)] : Math.floor(Math.random() * 3);
          }
          if (p.s >= Lr[p.r]) p.s -= Lr[p.r];
        }
        const pt = routes[p.r].getPointAtLength(Math.min(p.s, Lr[p.r] - 0.01));
        p.el.setAttribute('cx', pt.x.toFixed(1)); p.el.setAttribute('cy', pt.y.toFixed(1)); p.el.setAttribute('fill', mix(heat(p.s) * hotLevel));
      });
      const live = clamp(S.E * 1.25, 0, 1);
      sec.forEach((r) => r.pk.forEach((p) => {
        if (move) { p.u += (r.v * (0.1 + 0.9 * S.E) * dt) / r.len; if (p.u >= 1) p.u -= 1; }
        const pt = r.path.getPointAtLength(p.u * r.len);
        p.el.setAttribute('cx', pt.x.toFixed(1)); p.el.setAttribute('cy', pt.y.toFixed(1));
        p.el.setAttribute('fill', r.kind === 'steam' ? '#9ab2c6' : '#6f9fcb'); p.el.setAttribute('opacity', (0.15 + 0.85 * live).toFixed(2));
      }));
      plume.forEach((p) => {
        if (move) { p.u += dt * 0.22; if (p.u >= 1) { p.u -= 1; p.dx = (Math.random() - 0.5) * 22; } }
        p.el.setAttribute('cx', (726 + p.dx * p.u + Math.sin(p.u * 5 + p.dx) * 3).toFixed(1)); p.el.setAttribute('cy', (334 - p.u * 80).toFixed(1));
        p.el.setAttribute('r', (6 + p.u * 13).toFixed(1)); p.el.setAttribute('opacity', (Math.sin(p.u * Math.PI) * 0.55 * live).toFixed(2));
      });

      // readouts
      const f = failCount(), tt = Math.max(S.t, 0.001);
      out.temp.textContent = tempC(S.Tn);
      out.mwe.textContent = Math.round(S.E * 1000).toLocaleString('en-US');
      out.comp.textContent = ((all.reduce((a, p) => a + p.up, 0) / (all.length * tt)) * 100).toFixed(2) + '%';
      out.sys.textContent = ((Math.min(S.safeUp, tt) / tt) * 100).toFixed(2) + '%';
      const txt = S.scram ? 'SCRAM · shut down' : f ? (f === 1 ? 'Degraded · 1 fault tolerated' : `Degraded · ${f} faults`) : 'Nominal';
      if (txt !== lastText) { lastText = txt; stateEl.querySelector('b').textContent = txt; stateEl.classList.toggle('scram', S.scram); stateEl.classList.toggle('deg', !S.scram && f > 0); }
      if (tipId) showTip();
    };

    // ── tooltip ──
    const tipBox = $('[data-tip-box]'); let tipId = null, tipEl = null;
    const tipText = () => { const p = all.find((x) => x.id === tipId); return p ? describe(p) : TIPS[tipId]?.() || ''; };
    function showTip() {
      tipBox.textContent = tipText();
      const fr = root.getBoundingClientRect(), r = tipEl.getBoundingClientRect(), w = tipBox.offsetWidth, h = tipBox.offsetHeight;
      const x = clamp(r.left + r.width / 2 - fr.left - w / 2, 0, fr.width - w);
      const y = r.top - fr.top - h - 8 < 0 ? r.bottom - fr.top + 8 : r.top - fr.top - h - 8;
      tipBox.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`; tipBox.classList.add('on');
    }
    const hideTip = () => { tipId = null; tipBox.classList.remove('on'); };
    $$('[data-part], [data-tip]').forEach((el) => {
      const id = el.dataset.part || el.dataset.tip;
      const on = () => { tipId = id; tipEl = el; showTip(); };
      el.addEventListener('pointerenter', on); el.addEventListener('focus', on);
      el.addEventListener('pointerleave', hideTip); el.addEventListener('blur', hideTip);
    });

    // ── interaction ──
    const toggle = (p) => { if (p.fail) heal(p); else breakPart(p, 'user'); render(0, false); };
    all.forEach((p) => {
      p.el.addEventListener('click', () => toggle(p));
      p.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(p); } });
    });
    root.addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]')?.dataset.act; if (!act) return;
      if (act === 'fail') { const h = healthy(); if (h.length) breakPart(h[Math.floor(Math.random() * h.length)], 'user'); }
      if (act === 'scram') doScram('manual trip');
      if (act === 'repair') { all.filter((p) => p.fail).forEach(heal); S.restartAt = Math.min(S.restartAt, S.t + 1.5); }
      render(0, false);
    });

    // ── loop ──
    let last = performance.now(), visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (visible && !document.hidden) { step(dt); render(dt, true); }
      requestAnimationFrame(tick);
    };
    prim.forEach((p, k) => { p.r = k % 3; });
    render(0, false);
    if (!reduce) requestAnimationFrame(tick);
    else setInterval(() => { if (visible) { step(0.25); render(0.25, false); } }, 250);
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
        else if (c.flash > 0) { ctx.fillStyle = '#6f9fcb'; ctx.globalAlpha = 0.25 + 0.75 * c.flash; }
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
