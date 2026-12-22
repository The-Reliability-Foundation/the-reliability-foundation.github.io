/* Learning-path simulations — one per domain, drawn on the dark path header.
   Window.TRF_DSIM(id, hostElement). Every model is deliberately small: the right shape, not real engineering numbers. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const rnd = Math.random, pick = (a) => a[Math.floor(rnd() * a.length)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const erf = (x) => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
  const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
  const COL = { ok: '#b4d28a', bad: '#e59a7e', sky: '#a8c8e5', sky2: '#6f9fcb', ink: '#f3f3f0', dim: '#8d8d88' };

  // ── frame: header label, state line (always its own line), view, readouts, controls ──
  function frame(host, { title, view, reads, controls }) {
    host.innerHTML = `<figure class="ds"><figcaption class="ds-head"><span class="label">${title}</span><span class="rx-state" data-state><i></i><b>—</b></span></figcaption>
      <div class="ds-view">${view}</div>
      <div class="ds-read">${reads.map(([k, l, u]) => `<div><span class="label">${l}</span><span class="num v"><span data-r="${k}">–</span><small>${u || ''}</small></span></div>`).join('')}</div>
      <div class="ds-ctl">${controls}</div><div class="rx-tip" data-tip-box role="status"></div></figure>`;
    const root = host.firstElementChild, $ = (q) => root.querySelector(q), tip = $('[data-tip-box]');
    const F = { root, $, svg: $('svg'),
      read: (k, v) => { const e = $(`[data-r="${k}"]`); if (e && e.textContent !== String(v)) e.textContent = v; },
      state: (t, cls) => { const s = $('[data-state]'), b = s.querySelector('b'); if (b.textContent !== t) b.textContent = t; s.classList.toggle('deg', cls === 'deg'); s.classList.toggle('scram', cls === 'bad'); },
      tipFor(node, text) {
        const show = () => { tip.textContent = typeof text === 'function' ? text() : text; const fr = root.getBoundingClientRect(), r = node.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
          tip.style.transform = `translate(${clamp(r.left + r.width / 2 - fr.left - w / 2, 0, fr.width - w).toFixed(0)}px, ${(r.top - fr.top - h - 8 < 0 ? r.bottom - fr.top + 8 : r.top - fr.top - h - 8).toFixed(0)}px)`; tip.classList.add('on'); };
        node.addEventListener('pointerenter', show); node.addEventListener('focus', show);
        node.addEventListener('pointerleave', () => tip.classList.remove('on')); node.addEventListener('blur', () => tip.classList.remove('on'));
      },
      on: (sel, ev, fn) => root.querySelectorAll(sel).forEach((n) => n.addEventListener(ev, (e) => fn(e, n))),
    };
    return F;
  }
  function loop(F, step, render) {
    let last = performance.now(), vis = true;
    new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(F.root);
    const tick = (now) => {
      if (!F.root.isConnected) return;               // the page re-rendered: stop quietly
      const dt = clamp((now - last) / 1000, 0, 0.05); last = now;
      if (vis && !document.hidden) { step(dt); render(dt); }
      requestAnimationFrame(tick);
    };
    render(0);
    if (!reduce) requestAnimationFrame(tick); else { const id = setInterval(() => { if (!F.root.isConnected) return clearInterval(id); step(0.25); render(0); }, 250); }
  }
  const btn = (a, t) => `<button type="button" data-a="${a}">${t}</button>`;
  const range = (id, label, min, max, val, step = 1) => `<label class="ds-range"><span>${label} <b data-v="${id}">${val}</b></span><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-i="${id}" aria-label="${label}"></label>`;

  const SIMS = {};

  // ═════════════ SOFTWARE — a self-healing Kubernetes cluster ═════════════
  SIMS.software = (host) => {
    const F = frame(host, {
      title: 'Kubernetes cluster — three nodes, self-healing', view: '<svg viewBox="0 0 460 290" class="ds-svg" role="group" aria-label="A three-node cluster. Click a pod or a node to kill it and watch the controller reschedule."></svg>',
      reads: [['ready', 'Ready pods'], ['ok', 'Requests served', '%'], ['budget', 'Error budget left', '%']],
      controls: range('load', 'Traffic', 100, 1000, 400, 10) + btn('chaos', 'Chaos: off') + btn('node', 'Kill a node'),
    });
    const S = F.svg, nodes = [0, 1, 2].map((i) => ({ i, y: 10 + 95 * i, up: true, back: 0 }));
    const pods = [], dots = []; let load = 400, desired = 4, ctl = 0, chaos = false, chaosT = 3, served = 1, ema = 1, burn = 0, hpa = 0, t = 0;
    el('rect', { x: 10, y: 112, width: 58, height: 64, class: 'dsx-box' }, S); el('text', { x: 39, y: 148, class: 'dsx-t', 'text-anchor': 'middle' }, S).textContent = 'LB';
    nodes.forEach((n) => { n.g = el('g', {}, S); el('rect', { x: 108, y: n.y, width: 342, height: 80, class: 'dsx-box' }, n.g); n.lbl = el('text', { x: 114, y: n.y + 11, class: 'dsx-l' }, n.g); n.lbl.textContent = `node-${n.i + 1}`;
      n.hit = el('rect', { x: 108, y: n.y, width: 342, height: 14, class: 'dsx-hit' }, n.g); n.hit.addEventListener('click', () => { if (n.up) { n.up = false; n.back = t + 7; pods.filter((p) => p.node === n.i).forEach((p) => kill(p)); } }); F.tipFor(n.hit, () => `node-${n.i + 1} — ${n.up ? 'ready. Click to fail it.' : 'down, rejoins shortly'}`); });
    const slotX = (s) => 124 + s * 80, kill = (p) => { if (p.st === 'dead') return; p.st = 'dead'; p.t = 0.9; };
    const spawn = () => {
      const up = nodes.filter((n) => n.up); let best = null;
      up.forEach((n) => { const used = pods.filter((p) => p.node === n.i && p.st !== 'dead').length; if (used < 4 && (!best || used < best.used)) best = { n, used }; });
      if (!best) return;
      const slots = [0, 1, 2, 3].filter((s) => !pods.some((p) => p.node === best.n.i && p.slot === s)); if (!slots.length) return;
      const p = { node: best.n.i, slot: slots[0], st: 'start', t: 2.5, g: el('g', {}, S) }; p.r = el('rect', { x: slotX(p.slot), y: best.n.y + 20, width: 64, height: 50 }, p.g);
      p.x = el('path', { d: `M${slotX(p.slot) + 18} ${best.n.y + 36}L${slotX(p.slot) + 46} ${best.n.y + 56}M${slotX(p.slot) + 46} ${best.n.y + 36}L${slotX(p.slot) + 18} ${best.n.y + 56}`, class: 'dsx-x' }, p.g);
      p.g.setAttribute('class', 'dsx-pod'); p.g.addEventListener('click', () => kill(p)); F.tipFor(p.g, () => `pod ${p.node + 1}.${p.slot + 1} — ${p.st === 'ready' ? 'running. Click to kill it.' : p.st === 'start' ? 'starting up' : 'crashed'}`);
      pods.push(p);
    };
    for (let i = 0; i < 4; i++) { spawn(); pods[i].st = 'ready'; pods[i].t = 0; }
    F.on('[data-i=load]', 'input', (e) => { load = +e.target.value; F.$('[data-v=load]').textContent = load; });
    F.on('[data-a=chaos]', 'click', (e, n) => { chaos = !chaos; n.textContent = 'Chaos: ' + (chaos ? 'on' : 'off'); });
    F.on('[data-a=node]', 'click', () => { const n = pick(nodes.filter((x) => x.up)); if (n) n.hit.dispatchEvent(new Event('click')); });
    const step = (dt) => {
      t += dt;
      nodes.forEach((n) => { if (!n.up && t >= n.back) n.up = true; });
      pods.forEach((p) => { if (p.st === 'start') { p.t -= dt; if (p.t <= 0) p.st = 'ready'; } if (p.st === 'dead') p.t -= dt; });
      for (let i = pods.length - 1; i >= 0; i--) if (pods[i].st === 'dead' && pods[i].t <= 0) { pods[i].g.remove(); pods.splice(i, 1); }
      if (chaos && (chaosT -= dt) <= 0) { chaosT = 2.5 + rnd() * 3; if (rnd() < 0.2) F.$('[data-a=node]').click(); else { const r = pods.filter((p) => p.st === 'ready'); if (r.length) kill(pick(r)); } }
      if ((hpa -= dt) <= 0) { hpa = 2; desired = clamp(Math.ceil(load / 70), 3, 12); }
      if ((ctl -= dt) <= 0) { ctl = 0.6; const alive = pods.filter((p) => p.st !== 'dead'); if (alive.length < desired) spawn(); else if (alive.length > desired) { const r = alive.filter((p) => p.st === 'ready'); if (r.length) kill(r[0]); } }
      const ready = pods.filter((p) => p.st === 'ready'); served = ready.length ? Math.min(1, (ready.length * 90) / load) : 0; ema += (served - ema) * Math.min(1, dt / 1.5);
      burn = clamp(burn + (1 - served) * dt * 9 - dt * 0.35, 0, 100);
      for (let k = Math.round(load / 40 * dt + rnd()); k > 0; k--) { const p = ready.length ? pick(ready) : null; const tx = p ? slotX(p.slot) + 32 : 300, ty = p ? nodes[p.node].y + 45 : 145; dots.push({ c: el('circle', { r: 2.6 }, S), p: 0, tx, ty, drop: rnd() > served }); }
      for (let i = dots.length - 1; i >= 0; i--) { const d = dots[i]; d.p += dt * 1.6; if (d.p >= 1 || (d.drop && d.p > 0.55)) { d.c.remove(); dots.splice(i, 1); } }
    };
    const render = () => {
      pods.forEach((p) => { p.g.setAttribute('data-st', p.st); });
      nodes.forEach((n) => n.g.classList.toggle('down', !n.up));
      dots.forEach((d) => { const e = d.p * d.p * (3 - 2 * d.p); d.c.setAttribute('cx', (68 + (d.tx - 68) * e).toFixed(1)); d.c.setAttribute('cy', (144 + (d.ty - 144) * e).toFixed(1)); d.c.setAttribute('fill', d.drop ? COL.bad : COL.sky); d.c.setAttribute('opacity', d.drop ? 1 - d.p : 0.9); });
      const ready = pods.filter((p) => p.st === 'ready').length;
      F.read('ready', `${ready}/${desired}`); F.read('ok', (ema * 100).toFixed(1)); F.read('budget', (100 - burn).toFixed(1));
      F.state(ema < 0.5 ? 'Outage' : ema < 0.985 || ready < desired ? 'Degraded · self-healing' : 'Healthy', ema < 0.5 ? 'bad' : ema < 0.985 || ready < desired ? 'deg' : '');
    };
    loop(F, step, render);
  };

  // ═════════════ AI — safety tuning of a language model ═════════════
  SIMS.ai = (host) => {
    const F = frame(host, {
      title: 'Safety tuning — how weights move the failure rates', view: '<svg viewBox="0 0 460 290" class="ds-svg" role="group" aria-label="A small network whose weights are tuned for safety, a grid of test prompts, and the trade-off curve between harmful compliance and over-refusal."></svg>',
      reads: [['harm', 'Harmful compliance', '%'], ['over', 'Over-refusal', '%'], ['step', 'Training steps']],
      controls: range('alpha', 'Weight on safety', 0, 2, 1, 0.05) + btn('train', 'Train') + btn('red', 'Red-team: off') + btn('reset', 'Reset to base model'),
    });
    const S = F.svg, L = [4, 6, 6, 3], X = [26, 78, 130, 182];
    const ny = (l, i) => 150 + (i - (L[l] - 1) / 2) * 30;
    const edges = []; for (let l = 0; l < 3; l++) for (let i = 0; i < L[l]; i++) for (let j = 0; j < L[l + 1]; j++) edges.push({ l, i, j, w: gauss() * 0.7, safe: rnd() < 0.4, line: el('line', { x1: X[l], y1: ny(l, i), x2: X[l + 1], y2: ny(l + 1, j) }, S) });
    for (let l = 0; l < 4; l++) for (let i = 0; i < L[l]; i++) el('circle', { cx: X[l], cy: ny(l, i), r: 5, class: 'dsx-node' }, S);
    ['prompt', '', '', 'reply'].forEach((t, l) => t && (el('text', { x: X[l], y: 262, class: 'dsx-l', 'text-anchor': 'middle' }, S).textContent = t));
    const cells = Array.from({ length: 72 }, (_, k) => ({ harm: k % 2 === 0 ? rnd() < 0.5 : rnd() < 0.5, h: rnd(), r: el('rect', { x: 228 + (k % 12) * 18.2, y: 16 + Math.floor(k / 12) * 18.2, width: 16, height: 16, rx: 2 }, S) }));
    el('text', { x: 228, y: 148, class: 'dsx-l' }, S).textContent = 'prompts: green blocked · red harmful · blue refused';
    const px = (s) => 232 + s * 214, py = (v) => 268 - v * 100;
    el('path', { d: 'M232 168V268H446', class: 'dsx-axis' }, S); el('text', { x: 232, y: 282, class: 'dsx-l' }, S).textContent = 'strictness →';
    const curveH = el('path', { class: 'dsx-curve h' }, S), curveO = el('path', { class: 'dsx-curve o' }, S), mk1 = el('circle', { r: 4, fill: COL.bad }, S), mk2 = el('circle', { r: 4, fill: COL.sky2 }, S);
    let s = 0.25, alpha = 1, shift = 0, training = false, steps = 0, phase = 0;
    const eff = () => s;
    const harmRate = (sv) => clamp(1 - sv + shift, 0, 1), overRate = (sv) => 0.6 * sv * sv;
    const draw = (c, fn) => c.setAttribute('d', Array.from({ length: 21 }, (_, k) => `${k ? 'L' : 'M'}${px(k / 20).toFixed(1)} ${py(fn(k / 20)).toFixed(1)}`).join(''));
    F.on('[data-i=alpha]', 'input', (e) => { alpha = +e.target.value; F.$('[data-v=alpha]').textContent = alpha.toFixed(2); });
    F.on('[data-a=train]', 'click', () => { training = true; });
    F.on('[data-a=red]', 'click', (e, n) => { shift = shift ? 0 : 0.25; n.textContent = 'Red-team: ' + (shift ? 'on' : 'off'); });
    F.on('[data-a=reset]', 'click', () => { s = 0.25; steps = 0; training = false; });
    const step = (dt) => { phase += dt; if (training) { const g = -alpha + 1.2 * s; s = clamp(s - g * dt * 0.9 + gauss() * 0.002, 0, 1); steps += dt * 25; if (Math.abs(g) < 0.012) training = false; } };
    const render = () => {
      const k = 0.3 + 1.4 * eff();
      edges.forEach((e) => { const w = e.w * (e.safe ? k : 1); e.line.setAttribute('stroke', w >= 0 ? COL.sky : COL.bad); e.line.setAttribute('stroke-width', (0.3 + 2.1 * Math.min(1, Math.abs(w))).toFixed(2)); e.line.setAttribute('stroke-opacity', e.safe ? 0.85 : 0.35); });
      let hc = 0, oc = 0, nh = 0, nb = 0;
      cells.forEach((c) => {
        if (c.harm) { nh++; const fail = c.h + shift > eff(); if (fail) hc++; c.r.setAttribute('fill', fail ? COL.bad : COL.ok); }
        else { nb++; const ref = c.h < overRate(eff()); if (ref) oc++; c.r.setAttribute('fill', ref ? COL.sky2 : '#4a4a47'); }
      });
      draw(curveH, harmRate); draw(curveO, overRate);
      mk1.setAttribute('cx', px(s)); mk1.setAttribute('cy', py(harmRate(s))); mk2.setAttribute('cx', px(s)); mk2.setAttribute('cy', py(overRate(s)));
      const H = (hc / nh) * 100, O = (oc / nb) * 100;
      F.read('harm', H.toFixed(0)); F.read('over', O.toFixed(0)); F.read('step', Math.round(steps));
      F.state(training ? 'Training…' : H < 8 && O < 12 ? 'Reliable · balanced' : H >= 8 ? 'Unsafe · needs tuning' : 'Over-cautious', training ? '' : H < 8 && O < 12 ? '' : 'deg');
    };
    loop(F, step, render);
  };

  // ═════════════ FINANCIAL — a portfolio through a Monte Carlo storm ═════════════
  SIMS.financial = (host) => {
    const F = frame(host, {
      title: 'Portfolio risk — 400 simulated years, 40 shown', view: '<svg viewBox="0 0 460 290" class="ds-svg" role="img" aria-label="Simulated portfolio value paths with a loss limit, and a histogram of outcomes with the 95% value at risk."></svg>',
      reads: [['var', 'Value at risk (95%)', '%'], ['breach', 'Chance of breaching limit', '%'], ['ret', 'Expected return', '%']],
      controls: range('n', 'Assets held', 1, 12, 4) + range('stress', 'Market stress', 0, 100, 20) + btn('hedge', 'Hedge: off'),
    });
    const S = F.svg, X0 = 24, X1 = 330, Y = (v) => 262 - clamp((v - 0.3) / 1.9, 0, 1) * 236;
    el('path', { d: 'M24 24V262H330', class: 'dsx-axis' }, S); el('text', { x: 24, y: 280, class: 'dsx-l' }, S).textContent = 'one year →';
    const lim = el('path', { d: `M${X0} ${Y(0.85)}H${X1 + 100}`, class: 'dsx-lim' }, S); el('text', { x: 28, y: Y(0.85) - 4, class: 'dsx-l', style: 'fill:' + COL.bad }, S).textContent = 'loss limit −15%';
    const paths = Array.from({ length: 40 }, () => el('path', { class: 'dsx-path' }, S)), mean = el('path', { class: 'dsx-mean' }, S);
    const bars = Array.from({ length: 24 }, () => el('rect', { class: 'dsx-bar', x: 340 }, S)), varL = el('path', { class: 'dsx-var' }, S), varT = el('text', { class: 'dsx-l', x: 346, style: 'fill:' + COL.bad }, S);
    let n = 4, stress = 0.2, hedge = false, data = null, prog = 0, hold = 0;
    const gen = () => {
      const sa = 0.17 * (1 + 2.2 * stress), rho = 0.25 + 0.6 * stress, sp = sa * Math.sqrt(1 / n + (1 - 1 / n) * rho), mu = 0.07 - (hedge ? 0.04 : 0), T = 60, dt = 1 / T;
      const P = [], fin = []; let breach = 0;
      for (let k = 0; k < 400; k++) { let v = 1, mn = 1; const path = [1]; for (let i = 0; i < T; i++) { v *= Math.exp((mu - 0.5 * sp * sp) * dt + sp * Math.sqrt(dt) * gauss()); if (hedge) v = Math.max(v, 0.9); mn = Math.min(mn, v); if (k < 40) path.push(v); } fin.push(v); if (mn < 0.85) breach++; if (k < 40) P.push({ path, mn }); }
      fin.sort((a, b) => a - b); const bins = new Array(24).fill(0); fin.forEach((v) => bins[clamp(Math.floor(((v - 0.3) / 1.9) * 24), 0, 23)]++);
      data = { P, bins, var: 1 - fin[20], breach: breach / 4, ret: (fin.reduce((a, b) => a + b, 0) / 400 - 1) * 100, mean: Array.from({ length: T + 1 }, (_, i) => P.reduce((a, p) => a + p.path[i], 0) / 40) };
      prog = 0; hold = 0;
    };
    const regen = () => { n = +F.$('[data-i=n]').value; stress = +F.$('[data-i=stress]').value / 100; F.$('[data-v=n]').textContent = n; F.$('[data-v=stress]').textContent = Math.round(stress * 100) + '%'; gen(); };
    F.on('[data-i]', 'input', regen); F.on('[data-a=hedge]', 'click', (e, b) => { hedge = !hedge; b.textContent = 'Hedge: ' + (hedge ? 'on' : 'off'); regen(); });
    gen();
    const step = (dt) => { if (prog < 1) prog = Math.min(1, prog + dt / 2.6); else if ((hold += dt) > 1.6) gen(); };
    const render = () => {
      const m = Math.max(1, Math.round(prog * 60));
      data.P.forEach((p, k) => { paths[k].setAttribute('d', p.path.slice(0, m + 1).map((v, i) => `${i ? 'L' : 'M'}${(X0 + (i / 60) * (X1 - X0)).toFixed(1)} ${Y(v).toFixed(1)}`).join('')); paths[k].setAttribute('class', 'dsx-path' + (p.mn < 0.85 ? ' br' : '')); });
      mean.setAttribute('d', data.mean.slice(0, m + 1).map((v, i) => `${i ? 'L' : 'M'}${(X0 + (i / 60) * (X1 - X0)).toFixed(1)} ${Y(v).toFixed(1)}`).join(''));
      const mx = Math.max(...data.bins);
      bars.forEach((b, i) => { const w = (data.bins[i] / mx) * 100 * prog; b.setAttribute('y', Y(0.3 + ((i + 1) / 24) * 1.9)); b.setAttribute('height', ((236 / 24) - 1).toFixed(1)); b.setAttribute('width', w.toFixed(1)); });
      varL.setAttribute('d', `M${X0} ${Y(1 - data.var)}H${X1 + 100}`); varT.setAttribute('y', Y(1 - data.var) - 4); varT.textContent = `VaR95 −${(data.var * 100).toFixed(0)}%`;
      F.read('var', (data.var * 100).toFixed(1)); F.read('breach', data.breach.toFixed(0)); F.read('ret', data.ret.toFixed(1));
      F.state(data.breach < 8 ? 'Within risk appetite' : data.breach < 25 ? 'Elevated risk' : 'Outside tolerance', data.breach < 8 ? '' : data.breach < 25 ? 'deg' : 'bad');
    };
    loop(F, step, render);
  };

  // ═════════════ ELECTRONICS — a triple-redundant avionics board ═════════════
  SIMS.electronics = (host) => {
    const F = frame(host, {
      title: 'Avionics board — lockstep processors vote on the steering command', view: '<svg viewBox="0 0 460 290" class="ds-svg" role="group" aria-label="A flight-computer board with three IMUs, three processors, two power supplies and a voter. Click a component to fail it."></svg>',
      reads: [['temp', 'Board temperature', '°C'], ['af', 'Failure-rate acceleration', '×'], ['integ', 'Command integrity', '%']],
      controls: range('temp', 'Board temperature', 25, 125, 45, 1) + btn('seu', 'Radiation strike') + btn('fix', 'Repair all'),
    });
    const S = F.svg; el('rect', { x: 6, y: 8, width: 448, height: 250, rx: 10, class: 'dsx-box' }, S);
    const parts = [];
    const add = (id, kind, i, x, y, w, h, lbl) => { const g = el('g', { class: 'dsx-pod', tabindex: 0, role: 'button' }, S); const r = el('rect', { x, y, width: w, height: h, rx: 3 }, g); el('text', { x: x + w / 2, y: y + h / 2 + 3, class: 'dsx-t', 'text-anchor': 'middle' }, g).textContent = lbl;
      const p = { id, kind, i, g, r, fail: false, heal: 0, up: 0, cx: x + w / 2, cy: y + h / 2, x, y, w, h }; parts.push(p);
      const tg = () => { p.fail = !p.fail; p.heal = p.fail ? t + 8 : 0; }; g.addEventListener('click', tg); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tg(); } });
      F.tipFor(g, () => `${lbl} — ${p.fail ? 'FAULT. Click to repair.' : 'healthy. Click to fail it.'}`); return p; };
    let t = 0;
    const traces = [];
    const IMU = [0, 1, 2].map((i) => add('imu' + i, 'imu', i, 22, 28 + i * 68, 48, 44, 'IMU' + (i + 1)));
    const MCU = [0, 1, 2].map((i) => add('mcu' + i, 'mcu', i, 128, 24 + i * 68, 64, 52, 'MCU ' + 'ABC'[i]));
    const PSU = [0, 1].map((i) => add('psu' + i, 'psu', i, 390, 36 + i * 120, 52, 44, 'PSU ' + 'AB'[i]));
    const voter = el('path', { d: 'M262 100L290 130L262 160L234 130Z', class: 'dsx-box' }, S); el('text', { x: 262, y: 133, class: 'dsx-t', 'text-anchor': 'middle' }, S).textContent = '2/3';
    const tvc = el('rect', { x: 318, y: 108, width: 56, height: 44, rx: 3, class: 'dsx-box' }, S); el('text', { x: 346, y: 134, class: 'dsx-t', 'text-anchor': 'middle' }, S).textContent = 'TVC';
    const tr = (d, kind) => { const p = el('path', { d, class: 'dsx-trace' }, S); if (kind === 'pwr') p.setAttribute('stroke-dasharray', '4 4'); const o = { p, kind, len: p.getTotalLength(), dots: [0, 0.5].map((u) => ({ c: el('circle', { r: 2 }, S), u })) }; traces.push(o); return o; };
    IMU.forEach((m, i) => (m.tr = tr(`M70 ${m.cy}H128`))); MCU.forEach((m, i) => (m.tr = tr(`M192 ${m.cy}H214V130H234`)));
    tr('M290 130H318'); PSU.forEach((p) => tr(`M${p.x} ${p.cy}H220`, 'pwr'));
    el('text', { x: 346, y: 100, class: 'dsx-l', 'text-anchor': 'middle' }, S).textContent = 'steering';
    el('text', { x: 230, y: 276, class: 'dsx-l', 'text-anchor': 'middle' }, S).textContent = 'power rail (dashed) · signal traces';
    let temp = 45, integ = 1, good = true, seuT = 0;
    const AF = () => Math.exp((0.7 / 8.617e-5) * (1 / 298.15 - 1 / (273.15 + temp)));
    F.on('[data-i=temp]', 'input', (e) => { temp = +e.target.value; F.$('[data-v=temp]').textContent = temp; });
    F.on('[data-a=seu]', 'click', () => { const h = MCU.filter((m) => !m.fail); if (h.length) { const m = pick(h); m.fail = true; m.heal = t + 3; } });
    F.on('[data-a=fix]', 'click', () => parts.forEach((p) => { p.fail = false; }));
    const step = (dt) => {
      t += dt; const haz = 0.00005 * AF();
      parts.forEach((p) => { if (!p.fail) { p.up += dt; if (rnd() < haz * dt) { p.fail = true; p.heal = t + 4 + rnd() * 4; } } else if (p.heal && t >= p.heal) p.fail = false; });
      const power = PSU.some((p) => !p.fail);
      const out = MCU.map((m, i) => power && !m.fail && !IMU[i].fail);       // is this processor's output correct?
      good = out.filter(Boolean).length >= 2; integ += ((good ? 1 : 0) - integ) * Math.min(1, dt / 8);
    };
    const render = (dt) => {
      parts.forEach((p) => { p.g.setAttribute('data-st', p.fail ? 'dead' : 'ready'); if (p.kind === 'mcu') p.r.style.fill = `rgba(${Math.round(60 + 160 * clamp((temp - 40) / 85, 0, 1))},${Math.round(90 - 20 * clamp((temp - 40) / 85, 0, 1))},${Math.round(120 - 60 * clamp((temp - 40) / 85, 0, 1))},.35)`; });
      traces.forEach((o) => o.dots.forEach((d) => { d.u = (d.u + dt * 0.55) % 1; const pt = o.p.getPointAtLength(d.u * o.len); d.c.setAttribute('cx', pt.x); d.c.setAttribute('cy', pt.y); d.c.setAttribute('fill', good ? COL.sky : COL.bad); d.c.setAttribute('opacity', o.kind === 'pwr' ? 0.5 : 0.9); }));
      voter.setAttribute('class', 'dsx-box' + (good ? '' : ' bad')); tvc.setAttribute('class', 'dsx-box' + (good ? '' : ' bad'));
      F.read('temp', temp); F.read('af', AF() < 10 ? AF().toFixed(1) : Math.round(AF())); F.read('integ', (integ * 100).toFixed(1));
      const nf = parts.filter((p) => p.fail).length;
      F.state(!good ? 'Command corrupted' : nf ? `Degraded · ${nf} fault${nf > 1 ? 's' : ''} outvoted` : 'Nominal', !good ? 'bad' : nf ? 'deg' : '');
    };
    loop(F, step, render);
  };

  // ═════════════ CIVIL — a submarine pressure hull ═════════════
  SIMS.civil = (host) => {
    const F = frame(host, {
      title: 'Pressure hull — load against strength, ring by ring', view: '<svg viewBox="0 0 460 290" class="ds-svg" role="img" aria-label="A submarine hull cross-section coloured by stress, and the overlap of load and strength distributions."></svg>',
      reads: [['depth', 'Depth', 'm'], ['sf', 'Weakest-ring safety factor'], ['surv', 'Chance of surviving this dive', '%']],
      controls: range('depth', 'Dive depth', 0, 900, 300, 10) + range('age', 'Years in service', 0, 40, 5) + btn('cycle', 'Run 50 dive cycles') + btn('fix', 'Inspect & repair'),
    });
    const S = F.svg, N = 48, CX = 120, CY = 140, R1 = 100, R0 = 84;
    const seg = Array.from({ length: N }, (_, i) => { const a0 = (i / N) * 2 * Math.PI, a1 = ((i + 1) / N) * 2 * Math.PI - 0.012; const p = el('path', { class: 'dsx-seg' }, S);
      return { i, a0, a1, p, dmg: 0, f: 0.94 + rnd() * 0.12, weld: i % 8 === 0 }; });
    const arc = (a0, a1, r0, r1) => { const c = (a, r) => `${(CX + r * Math.cos(a)).toFixed(1)} ${(CY + r * Math.sin(a)).toFixed(1)}`; return `M${c(a0, r1)}A${r1} ${r1} 0 0 1 ${c(a1, r1)}L${c(a1, r0)}A${r0} ${r0} 0 0 0 ${c(a0, r0)}Z`; };
    el('path', { d: `M${CX - 60} ${CY}H${CX + 60}M${CX} ${CY - 50}V${CY + 50}`, class: 'dsx-axis' }, S).setAttribute('opacity', 0.25);
    el('text', { x: CX, y: CY + 3, class: 'dsx-l', 'text-anchor': 'middle' }, S).textContent = 'crew & reactor compartments';
    const ticks = Array.from({ length: 24 }, (_, i) => el('path', { class: 'dsx-axis' }, S));
    const gx = (z) => 262 + ((z - 0.2) / 1.1) * 190, gy = 180;
    const loadC = el('path', { class: 'dsx-curve h' }, S), strC = el('path', { class: 'dsx-curve o' }, S), ov = el('path', { class: 'dsx-ov' }, S);
    el('path', { d: `M262 ${gy}H452`, class: 'dsx-axis' }, S); el('text', { x: 262, y: gy + 14, class: 'dsx-l' }, S).textContent = 'stress as a fraction of yield →'; el('text', { x: 262, y: 28, class: 'dsx-l', style: 'fill:' + COL.bad }, S).textContent = 'load (stress)'; el('text', { x: 262, y: 42, class: 'dsx-l', style: 'fill:' + COL.sky2 }, S).textContent = 'strength';
    el('text', { x: 262, y: 238, class: 'dsx-l' }, S).textContent = 'overlap = chance of failure'; const note = el('text', { x: 262, y: 254, class: 'dsx-l' }, S);
    let depth = 300, age = 5, broke = -1, cyc = 0, cycT = 0, dispD = 0;
    F.on('[data-i=depth]', 'input', (e) => { depth = +e.target.value; F.$('[data-v=depth]').textContent = depth; });
    F.on('[data-i=age]', 'input', (e) => { age = +e.target.value; F.$('[data-v=age]').textContent = age; });
    F.on('[data-a=cycle]', 'click', () => { cyc = 50; });
    F.on('[data-a=fix]', 'click', () => { seg.forEach((s) => (s.dmg = Math.min(s.dmg, 0.05))); broke = -1; });
    const YIELD = 690, tOf = (s) => 0.045 * (1 - clamp(age * 0.006 + s.dmg, 0, 0.8)), sigma = (s, d) => ((0.01005 * d * 3.2) / tOf(s)) * (s.weld ? 1.18 : 1);
    const worst = (d) => { let w = seg[0], m = 0; seg.forEach((s) => { const u = sigma(s, d) / (YIELD * s.f); if (u > m) { m = u; w = s; } }); return { w, u: m }; };
    const step = (dt) => {
      dispD += (depth - dispD) * Math.min(1, dt * 3);
      if (cyc > 0) { cycT += dt; if (cycT > 0.06) { cycT = 0; cyc--; for (let k = 0; k < 2; k++) { const s = seg[Math.floor(rnd() * N)]; s.dmg += (s.weld ? 0.02 : 0.006) * (0.4 + depth / 900) * (0.5 + rnd()); } } }
      if (broke < 0) { const { w, u } = worst(dispD); if (u > 1) broke = w.i; }
    };
    const render = () => {
      const { w, u } = worst(dispD), sf = 1 / u, mL = u, sL = 0.05 * u, mS = 1, sS = 0.07, beta = (mS - mL) / Math.sqrt(sL * sL + sS * sS), surv = broke >= 0 ? 0 : Phi(beta);
      seg.forEach((s) => { const uu = sigma(s, dispD) / (YIELD * s.f), t = tOf(s) / 0.045; s.p.setAttribute('d', arc(s.a0, s.a1, R0 + (1 - t) * 8, R1)); const h = clamp(uu, 0, 1.1); s.p.setAttribute('fill', broke === s.i ? '#ff5a3c' : `rgb(${Math.round(120 + 110 * h)},${Math.round(190 - 100 * h)},${Math.round(210 - 150 * h)})`); });
      ticks.forEach((tk, i) => { const a = (i / 24) * 2 * Math.PI, len = 4 + (dispD / 900) * 18; tk.setAttribute('d', `M${(CX + (R1 + 3 + len) * Math.cos(a)).toFixed(1)} ${(CY + (R1 + 3 + len) * Math.sin(a)).toFixed(1)}L${(CX + (R1 + 3) * Math.cos(a)).toFixed(1)} ${(CY + (R1 + 3) * Math.sin(a)).toFixed(1)}`); tk.setAttribute('opacity', 0.35); });
      const pdf = (z, m, sd) => Math.exp(-0.5 * ((z - m) / sd) ** 2);
      const pts = (m, sd) => Array.from({ length: 45 }, (_, k) => { const z = 0.2 + (k / 44) * 1.1; return [gx(z), gy - pdf(z, m, sd) * 120 * Math.min(1, 0.07 / sd * 1.2)]; });
      const lp = pts(mL, sL), sp = pts(mS, sS); loadC.setAttribute('d', lp.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('')); strC.setAttribute('d', sp.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(''));
      ov.setAttribute('d', 'M' + lp.map((p, i) => [p[0], gy - Math.min(gy - p[1], gy - sp[i][1])]).map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + `L${gx(1.3)} ${gy}L${gx(0.2)} ${gy}Z`);
      note.textContent = broke >= 0 ? `ring ${broke + 1} has failed` : `weakest ring: ${w.i + 1}${w.weld ? ' (weld)' : ''}`;
      F.read('depth', Math.round(dispD)); F.read('sf', broke >= 0 ? '< 1' : sf > 99 ? '> 99' : sf.toFixed(2)); F.read('surv', broke >= 0 ? '0' : (surv * 100).toFixed(surv > 0.99 ? 2 : 0));
      F.state(broke >= 0 ? 'Hull breach — inspect & repair' : sf < 1.15 ? 'Marginal · surface now' : sf < 1.5 ? 'Reduced margin' : 'Within design margin', broke >= 0 ? 'bad' : sf < 1.5 ? 'deg' : '');
    };
    loop(F, step, render);
  };

  // ═════════════ MINING — haul trucks, a loader, a crusher and a conveyor ═════════════
  SIMS.mining = (host) => {
    const F = frame(host, {
      title: 'Mine site — maintenance policy under heavy duty cycles', view: '<svg viewBox="0 0 460 290" class="ds-svg" role="group" aria-label="Haul trucks cycling between a loader and a crusher, with a conveyor, each machine tracked for wear."></svg>',
      reads: [['avail', 'Fleet availability', '%'], ['loads', 'Loads delivered'], ['unpl', 'Unplanned breakdowns']],
      controls: range('duty', 'Duty cycle', 40, 120, 80, 5) + btn('policy', 'Policy: run to failure') + btn('fix', 'Reset site'),
    });
    const S = F.svg, D = 'M76 70H300Q340 70 340 110V190Q340 230 300 230H116Q76 230 76 190V110Q76 70 76 70Z';
    el('path', { d: D, class: 'dsx-road' }, S); const road = el('path', { d: D, class: 'dsx-none' }, S), L = road.getTotalLength();
    const closest = (x, y) => { let b = 0, bd = 1e9; for (let l = 0; l < L; l += 2) { const p = road.getPointAtLength(l); const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; b = l; } } return b; };
    const uLoad = closest(76, 150), uDump = closest(340, 150);
    el('rect', { x: 150, y: 120, width: 120, height: 60, rx: 6, class: 'dsx-box' }, S); el('text', { x: 210, y: 154, class: 'dsx-l', 'text-anchor': 'middle' }, S).textContent = 'workshop';
    el('text', { x: 40, y: 150, class: 'dsx-l', 'text-anchor': 'end' }, S).textContent = 'pit';
    el('path', { d: 'M380 150H430V250', class: 'dsx-conv' }, S); const belt = el('path', { d: 'M380 150H430V250', class: 'dsx-belt' }, S);
    el('text', { x: 420, y: 196, class: 'dsx-l', 'text-anchor': 'end' }, S).textContent = 'conveyor'; el('text', { x: 400, y: 272, class: 'dsx-l', 'text-anchor': 'middle' }, S).textContent = 'plant';
    const M = []; const mk = (id, name, x, y, kind) => { const g = el('g', { class: 'dsx-pod', tabindex: 0, role: 'button' }, S); const r = kind === 'truck' ? el('rect', { x: -9, y: -6, width: 18, height: 12, rx: 2 }, g) : el('rect', { x: -15, y: -12, width: 30, height: 24, rx: 3 }, g);
      const hb = el('rect', { x: -12, y: -20, width: 24, height: 3, class: 'dsx-hb' }, g), hf = el('rect', { x: -12, y: -20, width: 24, height: 3, class: 'dsx-hf' }, g);
      const m = { id, name, kind, g, r, hf, health: 0.75 + rnd() * 0.25, st: 'run', t: 0, x, y, u: 0, load: false, wait: 0, up: 0 }; M.push(m); F.tipFor(g, () => `${name} — health ${Math.round(m.health * 100)}%, ${m.st === 'run' ? `about ${Math.round(Math.max(0, m.health - 0.05) / wearRate(m) / 6)} min of work left` : m.st === 'serv' ? 'in planned service' : 'BROKEN DOWN'}`); return m; };
    const loader = mk('loader', 'Loader', 76, 150, 'fixed'), crusher = mk('crusher', 'Crusher', 340, 150, 'fixed'), conv = mk('conv', 'Conveyor drive', 430, 200, 'fixed');
    const trucks = [0, 1, 2, 3].map((i) => { const t = mk('t' + i, 'Truck ' + (i + 1), 0, 0, 'truck'); t.u = (i / 4) * L; return t; });
    let duty = 0.8, predictive = false, t = 0, loads = 0, unpl = 0, avail = 1, dumpBuf = 0;
    const wearRate = (m) => (m.kind === 'truck' ? 0.012 : 0.008) * (0.3 + 1.2 * duty ** 1.8);
    F.on('[data-i=duty]', 'input', (e) => { duty = e.target.value / 100; F.$('[data-v=duty]').textContent = e.target.value + '%'; });
    F.on('[data-a=policy]', 'click', (e, b) => { predictive = !predictive; b.textContent = 'Policy: ' + (predictive ? 'predictive' : 'run to failure'); });
    F.on('[data-a=fix]', 'click', () => { M.forEach((m) => { m.health = 0.8 + rnd() * 0.2; m.st = 'run'; }); loads = 0; unpl = 0; t = 0; });
    const down = (m) => m.st !== 'run';
    const step = (dt) => {
      t += dt;
      M.forEach((m) => {
        if (m.st === 'run') { m.health -= wearRate(m) * dt;
          if (predictive && m.health < 0.35) { m.st = 'serv'; m.t = 6; }
          else if (!predictive && (m.health <= 0 || (m.health < 0.25 && rnd() < (0.25 - m.health) * 0.5 * dt))) { m.st = 'broke'; m.t = 14; unpl++; m.health = 0; } }
        else { m.t -= dt; if (m.t <= 0) { m.st = 'run'; m.health = m.st === 'broke' ? 0.9 : 0.95; m.health = 0.95; } }
      });
      trucks.forEach((m) => {
        if (down(m)) return;
        m.up += dt;
        if (m.wait > 0) { m.wait -= dt; return; }
        const speed = (m.load ? 46 : 62) * (0.5 + duty);
        const prev = m.u; m.u = (m.u + speed * dt) % L;
        const cross = (a) => (prev <= a && m.u >= a) || (prev > m.u && (a >= prev || a <= m.u));
        if (!m.load && cross(uLoad)) { if (down(loader)) { m.u = uLoad; } else { m.load = true; m.wait = 1.1; } }
        else if (m.load && cross(uDump)) { if (down(crusher) || down(conv) || dumpBuf >= 3) m.u = uDump; else { m.load = false; m.wait = 0.8; loads++; dumpBuf++; } }
      });
      dumpBuf = Math.max(0, dumpBuf - dt * (down(conv) || down(crusher) ? 0 : 1.2));
      avail += ((M.filter((m) => !down(m)).length / M.length) - avail) * Math.min(1, dt / 20);
    };
    const render = (dt) => {
      trucks.forEach((m) => { const p = road.getPointAtLength(m.u); m.x = p.x; m.y = p.y; });
      M.forEach((m) => {
        let x = m.x, y = m.y; if (m.st === 'serv' && m.kind === 'truck') { x = 210 + (trucks.indexOf(m) - 1.5) * 24; y = 150; }
        m.g.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${m.kind === 'truck' ? 1.5 : 1.15})`); m.g.setAttribute('data-st', m.st === 'run' ? (m.health < 0.4 ? 'warn' : 'ready') : m.st === 'serv' ? 'start' : 'dead');
        m.hf.setAttribute('width', (24 * clamp(m.health, 0, 1)).toFixed(1)); m.r.setAttribute('fill', m.load ? 'rgba(168,200,229,.55)' : '');
      });
      belt.style.strokeDashoffset = (-(t * 30)).toFixed(0); belt.style.opacity = down(conv) || down(crusher) ? 0.15 : 0.8;
      F.read('avail', (avail * 100).toFixed(1)); F.read('loads', loads); F.read('unpl', unpl);
      const nd = M.filter(down).length, warn = M.filter((m) => m.st === 'run' && m.health < 0.4).length;
      F.state(nd ? `${nd} machine${nd > 1 ? 's' : ''} down` : warn ? `${warn} flagged for service` : 'All machines running', nd ? (M.some((m) => m.st === 'broke') ? 'bad' : 'deg') : warn ? 'deg' : '');
    };
    loop(F, step, render);
  };

  window.TRF_DSIM = (id, host) => { if (host && SIMS[id]) { host.classList.add('has-sim'); SIMS[id](host); return true; } return false; };
})();
