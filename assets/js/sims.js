/* Playground: tabs, a rocket launch and a jet engine. (The reactor lives in visuals.js.)
   All three are simplified on purpose: right shape, not engineering numbers. */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const el = (name, attrs = {}, parent) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); parent?.append(e); return e; };

  // ── tabs ──────────────────────────────────────────────────────
  const tabs = [...document.querySelectorAll('[data-tab]')];
  if (tabs.length) {
    const show = (id, focus) => {
      if (!document.getElementById('panel-' + id)) id = 'reactor';
      tabs.forEach((t) => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      document.querySelectorAll('.pg-panel').forEach((p) => (p.hidden = p.id !== 'panel-' + id));
      history.replaceState(null, '', '#' + id);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(t.dataset.tab));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
        e.preventDefault(); show(tabs[(i + d + tabs.length) % tabs.length].dataset.tab, true);
      });
    });
    show(location.hash.slice(1) || 'reactor');
    addEventListener('hashchange', () => show(location.hash.slice(1)));
  }

  // ── shared plumbing for a figure ──────────────────────────────
  function rig(root, { describe, tips = {}, step, render, onAct }) {
    const $ = (q) => root.querySelector(q);
    const $$ = (q) => [...root.querySelectorAll(q)];
    const logEl = $('[data-log]'), stateEl = $('[data-state]'), tipBox = $('[data-tip-box]');
    const api = { t: 0, parts: [], tipId: null };
    api.parts = $$('[data-part]').map((e) => ({ el: e, id: e.dataset.part, kind: e.dataset.kind, i: +e.dataset.i, fail: false, up: 0, flash: 0, repairAt: 0, key: '' }));
    api.log = (m) => { const li = document.createElement('li'); li.textContent = `t+${api.t.toFixed(0)}s  ${m}`; li.title = li.textContent; logEl.prepend(li); while (logEl.children.length > 4) logEl.lastElementChild.remove(); };
    api.setState = (txt, cls) => { const b = stateEl.querySelector('b'); if (b.textContent !== txt) b.textContent = txt; stateEl.classList.toggle('scram', cls === 'bad'); stateEl.classList.toggle('deg', cls === 'deg'); };
    api.$ = $; api.$$ = $$;
    // tooltip
    let tipEl = null;
    const text = () => { const p = api.parts.find((x) => x.id === api.tipId); return p ? describe(p) : tips[api.tipId]?.() || ''; };
    const place = () => {
      if (!api.tipId) return;
      tipBox.textContent = text();
      const fr = root.getBoundingClientRect(), r = tipEl.getBoundingClientRect(), w = tipBox.offsetWidth, h = tipBox.offsetHeight;
      const x = clamp(r.left + r.width / 2 - fr.left - w / 2, 0, fr.width - w);
      const y = r.top - fr.top - h - 8 < 0 ? r.bottom - fr.top + 8 : r.top - fr.top - h - 8;
      tipBox.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`; tipBox.classList.add('on');
    };
    api.refreshTip = place;
    $$('[data-part], [data-tip]').forEach((e) => {
      const id = e.dataset.part || e.dataset.tip;
      const on = () => { api.tipId = id; tipEl = e; place(); };
      const off = () => { api.tipId = null; tipBox.classList.remove('on'); };
      e.addEventListener('pointerenter', on); e.addEventListener('focus', on); e.addEventListener('pointerleave', off); e.addEventListener('blur', off);
    });
    api.parts.forEach((p) => {
      const go = () => { api.toggle(p); render(0, false); };
      p.el.addEventListener('click', go);
      p.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    root.addEventListener('click', (e) => { const a = e.target.closest('[data-act]')?.dataset.act; if (a) { onAct(a); render(0, false); } });
    api.toggle = () => {};
    api.tick = (dt, move) => { step(dt); render(dt, move); place(); };
    // loop
    let last = performance.now(), visible = false;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);
    const loop = (now) => { const dt = Math.min(0.05, (now - last) / 1000); last = now; if (visible && !document.hidden) api.tick(dt, true); requestAnimationFrame(loop); };
    api.start = () => { render(0, false); if (!reduce) requestAnimationFrame(loop); else setInterval(() => visible && api.tick(0.25, false), 250); };
    api.syncParts = () => api.parts.forEach((p) => {
      p.el.classList.toggle('fail', p.fail); p.el.classList.toggle('flash', p.flash > 0);
      const t = describe(p); if (t !== p.key) { p.key = t; p.el.setAttribute('aria-label', t); }
    });
    return api;
  }

  // ══════════════════════════ ROCKET ══════════════════════════
  const rk = document.querySelector('[data-rocket-sim]');
  if (rk) {
    const SPEED = 6, VE = 2940, F1 = 222, DRY = 20, FUEL0 = 100, TARGET_V = 3000, THROTTLE0 = 0.8;
    const R = { state: 'pad', t: 0, alt: 0, v: 0, fuel: FUEL0, theta: 0, F: 0, nextFail: 22, vote: 0, boom: 0, cmd: [0, 0, 0], result: '' };
    const NAME = { engine: (i) => `Engine ${i + 1}`, fc: (i) => `Flight computer ${'ABC'[i]}` };
    const H = (km) => 60 * Math.log(1 + (km * 1000) / 300);          // screen height of an altitude (log scale)
    const describe = (p) => {
      const n = NAME[p.kind](p.i);
      if (p.kind === 'fc') return p.fail ? `${n} — upset, sending a hard-over steering command (${p.sign > 0 ? '+' : '−'}). Activate to reboot it.` : `${n} — healthy. Activate to fail it.`;
      return p.fail ? `${n} — out. ${R.state === 'flight' ? 'Cannot be repaired in flight.' : 'Activate to restore.'}` : `${n} — firing. Activate to fail it.`;
    };
    const g = (km) => 9.81 * Math.pow(6371 / (6371 + km), 2);
    let A;
    const eng = () => A.parts.filter((p) => p.kind === 'engine'), fcs = () => A.parts.filter((p) => p.kind === 'fc');
    const hEng = () => eng().filter((p) => !p.fail);
    const throttle = () => { const n = hEng().length; return n ? Math.min(1, (THROTTLE0 * 9) / n) : 0; };
    const thrust = () => hEng().length * throttle() * F1;
    const flightEnd = (state, text) => { R.state = state; R.result = text; A.log(text); };
    const breakPart = (p) => {
      p.fail = true; p.repairAt = A.t + 5 + Math.random() * 3;
      if (p.kind === 'fc') { p.sign = Math.random() < 0.5 ? 1 : -1; A.log(`${NAME.fc(p.i).toLowerCase()} upset — voted out if the other two agree`); }
      else { const n = hEng().length; A.log(`${NAME.engine(p.i).toLowerCase()} out — ${R.state === 'pad' ? 'checked before launch' : n >= 7 ? 'remaining engines throttle up to ' + Math.round(throttle() * 100) + '%' : n > 0 ? 'only ' + n + ' engines left, climbing slowly' : 'no thrust'}`); }
    };
    const ground = rk.querySelector('[data-ground]'), rocket = rk.querySelector('[data-rocket]'), flames = rk.querySelector('[data-flames]'), boomG = rk.querySelector('[data-boom]');
    const ticks = [...rk.querySelectorAll('[data-tick]')];
    const cols = [0, 1, 2].map((c) => ({ c, g: el('g', {}, flames) }));
    cols.forEach((f) => { f.outer = el('path', { class: 'flame' }, f.g); f.inner = el('path', { class: 'flame core' }, f.g); });
    const sigs = [...rk.querySelectorAll('[data-sig]')], voter = rk.querySelector('.voter');
    const puffs = Array.from({ length: 14 }, () => { const c = el('circle', { r: 4, class: 'smoke' }, boomG); c.setAttribute('opacity', 0); return { c, a: 0, x: 0, y: 0, vx: 0, vy: 0 }; });

    const sub = (h) => {
      A.t += h;
      A.parts.forEach((p) => { if (!p.fail) p.up += h; if (p.flash > 0) p.flash -= h; });
      fcs().forEach((p) => { if (p.fail && A.t >= p.repairAt) { p.fail = false; p.flash = 1.2; A.log(`${NAME.fc(p.i).toLowerCase()} rebooted and rejoined`); } });
      R.cmd = fcs().map((p) => (p.fail ? p.sign : 0));
      R.vote = [...R.cmd].sort((a, b) => a - b)[1];
      if (R.state !== 'flight') return;
      if (A.t >= R.nextFail) {
        R.nextFail = A.t + 18 + Math.random() * 22;
        const live = A.parts.filter((p) => !p.fail && !(p.kind === 'fc' && fcs().some((x) => x.fail) && Math.random() < 0.6));
        if (live.length) breakPart(pick(live));
      }
      const nH = hEng().length;
      if (!nH) { flightEnd('done', 'All engines out — vehicle lost'); R.F = 0; return; }
      const F = thrust(), m = DRY + R.fuel, gg = g(R.alt);
      R.F = F; R.v += (F / m - gg) * h; R.alt += (R.v * h) / 1000; R.fuel -= (F / VE) * h;
      if (Math.abs(R.vote) > 0.5) R.theta += R.vote * 10 * h; else R.theta *= Math.exp(-h * 2);
      if (Math.abs(R.theta) > 22) { R.boom = 1; flightEnd('done', 'Range safety — steering vote failed, flight terminated'); R.F = 0; return; }
      if (R.fuel <= 0) {
        R.fuel = 0; R.F = 0;
        flightEnd('done', R.v >= TARGET_V ? `Burn complete at ${Math.round(R.v)} m/s — payload delivered` : `Burn complete at ${Math.round(R.v)} m/s — short of the ${TARGET_V} m/s target`);
        R.ok = R.v >= TARGET_V;
      }
    };
    const step = (dt) => { let rem = dt * (R.state === 'flight' ? SPEED : 1); while (rem > 0) { const h = Math.min(0.1, rem); sub(h); rem -= h; } if (R.boom > 0) R.boom += dt * 0.8; };

    const readout = { alt: rk.querySelector('[data-alt]'), vel: rk.querySelector('[data-vel]'), thr: rk.querySelector('[data-thr]'), fuel: rk.querySelector('[data-fuel]') };
    const render = (dt, move) => {
      A.syncParts();
      sigs.forEach((s, i) => s.classList.toggle('hi', R.cmd[i] !== 0));
      voter.classList.toggle('on', Math.abs(R.vote) > 0.5);
      const h = H(R.alt), riseY = Math.min(h, 200), baseY = 430 - riseY;
      rocket.setAttribute('transform', `translate(250 ${baseY.toFixed(1)}) rotate(${R.theta.toFixed(1)})`);
      rocket.style.opacity = R.boom > 0.3 ? 0 : 1;
      ground.setAttribute('transform', `translate(0 ${(430 + Math.max(0, h - 200)).toFixed(1)})`);
      ticks.forEach((t) => { const y = baseY + h - H(+t.dataset.tick); t.setAttribute('transform', `translate(0 ${y.toFixed(1)})`); t.style.display = y > 470 || y < 10 ? 'none' : ''; });
      // flames
      const thrFrac = R.state === 'flight' ? R.F / (9 * THROTTLE0 * F1) : 0;
      const flick = () => 0.85 + Math.random() * 0.3;
      cols.forEach((f) => {
        const ok = eng().filter((p) => p.i % 3 === f.c && !p.fail).length / 3;
        const len = R.state === 'flight' ? (14 + 70 * thrFrac * ok) * flick() * (R.alt > 60 ? 1.6 : 1) : 0, x = (f.c - 1) * 11, w = 5;
        const on = len > 3 && R.boom === 0;
        f.outer.setAttribute('d', on ? `M${x - w} 9Q${x - w} ${9 + len * 0.5} ${x} ${9 + len}Q${x + w} ${9 + len * 0.5} ${x + w} 9Z` : '');
        f.inner.setAttribute('d', on ? `M${x - 2.4} 9Q${x - 2.4} ${9 + len * 0.3} ${x} ${9 + len * 0.55}Q${x + 2.4} ${9 + len * 0.3} ${x + 2.4} 9Z` : '');
      });
      // explosion
      if (R.boom > 0 && R.boom < 1.01 + 0.0001 && !R.boomInit) {
        R.boomInit = true; const bx = 250, by = baseY - 100;
        puffs.forEach((p) => { const a = Math.random() * Math.PI * 2, s = 40 + Math.random() * 120; p.x = bx; p.y = by; p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s; p.a = 1; });
      }
      puffs.forEach((p) => { if (R.boom > 0 && p.a > 0) { if (move) { p.x += p.vx * dt; p.y += p.vy * dt + 30 * dt; p.a -= dt * 0.6; } p.c.setAttribute('cx', p.x.toFixed(1)); p.c.setAttribute('cy', p.y.toFixed(1)); p.c.setAttribute('r', (4 + (1 - p.a) * 12).toFixed(1)); p.c.setAttribute('opacity', Math.max(0, p.a).toFixed(2)); } else p.c.setAttribute('opacity', 0); });
      readout.alt.textContent = R.alt.toFixed(1); readout.vel.textContent = Math.round(Math.max(0, R.v)).toLocaleString('en-US');
      readout.thr.textContent = Math.round(thrFrac * 100); readout.fuel.textContent = Math.round((R.fuel / FUEL0) * 100);
      const nOut = 9 - hEng().length;
      if (R.state === 'pad') A.setState(nOut ? `On the pad · ${nOut} engine${nOut > 1 ? 's' : ''} out` : 'On the pad', nOut ? 'deg' : '');
      else if (R.state === 'flight') A.setState(nOut || fcs().some((p) => p.fail) ? 'Ascent · fault tolerated' : 'Ascent · nominal', nOut || fcs().some((p) => p.fail) ? 'deg' : '');
      else A.setState(R.ok ? 'Mission success' : R.boom ? 'Flight terminated' : 'Mission failed', R.ok ? '' : 'bad');
      rk.querySelector('[data-act=launch]').disabled = R.state !== 'pad';
    };
    const reset = () => {
      Object.assign(R, { state: 'pad', alt: 0, v: 0, fuel: FUEL0, theta: 0, F: 0, boom: 0, boomInit: false, result: '', ok: false, nextFail: 22 });
      A.t = 0; A.parts.forEach((p) => { p.fail = false; p.up = 0; }); rk.querySelector('[data-log]').innerHTML = '<li>t+0s  vehicle on the pad — 9/9 engines, 3/3 computers</li>';
    };
    A = rig(rk, {
      describe, step, render,
      tips: { vote: () => `Steering vote — median of three commands. ${R.cmd.filter((c) => c).length} computer(s) misbehaving; the vote is ${Math.abs(R.vote) > 0.5 ? 'WRONG' : 'correct'}.` },
      onAct: (a) => {
        if (a === 'reset') reset();
        if (a === 'launch' && R.state === 'pad') {
          const m = DRY + FUEL0;
          if (thrust() / m <= g(0)) { A.log(`launch scrubbed — thrust ${Math.round(thrust())} kN is below the vehicle's ${Math.round(m * 9.81)} kN weight`); return; }
          R.state = 'flight'; A.log('liftoff'); R.nextFail = A.t + 12 + Math.random() * 10;
        }
        if (a === 'fail') { const h = A.parts.filter((p) => !p.fail && (R.state === 'pad' || R.state === 'flight')); if (h.length) breakPart(pick(h)); }
        if (a === 'repair') A.parts.filter((p) => p.fail && (R.state === 'pad' || p.kind === 'fc')).forEach((p) => { p.fail = false; p.flash = 1.2; });
      },
    });
    A.toggle = (p) => {
      if (R.state === 'done') return;
      if (p.fail) { if (p.kind === 'fc' || R.state === 'pad') { p.fail = false; p.flash = 1.2; A.log(`${NAME[p.kind](p.i).toLowerCase()} ${p.kind === 'fc' ? 'rebooted' : 'restored'}`); } }
      else breakPart(p);
    };
    A.start();
  }

  // ══════════════════════════ JET ENGINE ══════════════════════════
  const en = document.querySelector('[data-engine-sim]');
  if (en) {
    const E = { eff: 0.7, N1: 70, egt: 800, shutdown: false, restartAt: 0, lock: null, upRun: 0, nextFail: 4, vib: 1, fanA: 0, off: 0, warn: '' };
    const N = { pump: (i) => `Fuel pump ${'AB'[i]}`, fadec: (i) => `Control channel ${'AB'[i]}`, bearing: () => 'Main bearing', blade: () => 'Turbine blades' };
    const SINGLE = { bearing: 1, blade: 1 };
    let A;
    const lever = en.querySelector('[data-lever]'), leverN = en.querySelector('[data-lever-n]');
    const P = (kind) => A.parts.filter((p) => p.kind === kind);
    const ok = (kind) => P(kind).filter((p) => !p.fail).length;
    const describe = (p) => {
      const n = N[p.kind](p.i);
      if (!p.fail) return `${n} — ${SINGLE[p.kind] ? 'no spare: if it fails, the engine pays for it' : 'one of two; the other can cover'}. Activate to fail it.`;
      return `${n} — FAULT. Activate to repair.`;
    };
    const msg = (p) => ({
      pump: () => (ok('pump') ? 'remaining pump limits fuel flow to about 60%' : 'no fuel — flameout'),
      fadec: () => (ok('fadec') ? 'other channel takes control, no change' : 'no control channel — throttle locked, no temperature limiter'),
      bearing: () => 'vibration trip — engine shut down',
      blade: () => 'blade loss — thrust down, temperature up, engine still running',
    }[p.kind]());
    const breakPart = (p, by) => { p.fail = true; p.repairAt = E_t() + (by === 'user' ? 9 : 5 + Math.random() * 4); A.log(`${N[p.kind](p.i).toLowerCase()} failed — ${msg(p)}`); };
    const E_t = () => A.t;
    const flame = en.querySelector('.flame'), fan = en.querySelector('[data-fan]'), comp = en.querySelector('[data-comp]'), turb = en.querySelector('[data-turb]'), exh = en.querySelector('[data-exhaust] .exh');
    const sigs = [...en.querySelectorAll('[data-sig]')], bladeBox = en.querySelector('.bladebox');
    const layer = en.querySelector('[data-packets]');
    const mkp = (d) => { const p = el('path', { d }); return p; };
    // air path (top and bottom lanes) and fuel path
    const lanes = [{ path: mkp('M62 130C80 112 110 106 150 104H610C670 104 715 128 760 160'), n: 12, kind: 'air' }, { path: mkp('M62 270C80 288 110 294 150 296H610C670 296 715 272 760 240'), n: 12, kind: 'air' },
      { path: mkp('M62 200H110L170 200L340 200L445 200L560 200L700 200L790 200'), n: 14, kind: 'core' },
      { path: mkp('M170 365H225V335H305V365H395V232'), n: 6, kind: 'fuel' }];
    lanes.forEach((l) => { l.len = l.path.getTotalLength(); l.pk = Array.from({ length: l.n }, (_, k) => { const c = el('circle', { r: 2.2 }, layer); return { c, u: k / l.n }; }); });

    const step = (dt) => {
      A.t += dt;
      A.parts.forEach((p) => { if (!p.fail) p.up += dt; if (p.flash > 0) p.flash -= dt; if (p.fail && A.t >= p.repairAt) { p.fail = false; p.flash = 1.4; A.log(`${N[p.kind](p.i).toLowerCase()} repaired`); } });
      if (A.t >= E.nextFail) {
        E.nextFail = A.t + 6 + Math.random() * 6;
        const down = A.parts.filter((p) => p.fail).length;
        if (down < 2) { const pool = Math.random() < 0.3 ? A.parts.filter((p) => SINGLE[p.kind] && !p.fail) : A.parts.filter((p) => !SINGLE[p.kind] && !p.fail); if (pool.length) breakPart(pick(pool), 'auto'); }
      }
      const lv = +lever.value / 100;
      if (ok('fadec') === 0) { if (E.lock === null) E.lock = lv; } else E.lock = null;
      const demand = E.lock ?? lv;
      const cap = ok('pump') === 2 ? 1 : ok('pump') === 1 ? 0.6 : 0;
      const bearingBad = P('bearing')[0].fail;
      const shouldStop = bearingBad || cap === 0;
      if (shouldStop && !E.shutdown) { E.shutdown = true; A.log(bearingBad ? 'ENGINE SHUTDOWN — vibration trip' : 'ENGINE FLAMEOUT — no fuel flow'); }
      if (!shouldStop && E.shutdown) { E.shutdown = false; A.log('engine relit'); }
      const fuel = E.shutdown ? 0 : Math.min(demand, cap);
      const bladeBad = P('blade')[0].fail;
      const noLimit = ok('fadec') === 0;
      let eff = fuel * (bladeBad ? 0.55 : 1);
      const egtT = E.shutdown ? 120 : 350 + 520 * fuel + (bladeBad ? 130 : 0) + (noLimit && fuel > 0.85 ? 170 : 0);
      E.eff += (eff - E.eff) * Math.min(1, dt / 0.8); E.egt += (egtT - E.egt) * Math.min(1, dt / 1.2);
      E.N1 = E.shutdown ? E.N1 * Math.exp(-dt * 0.8) : 18 + 82 * Math.pow(Math.max(E.eff / (bladeBad ? 0.55 : 1), 0.01), 0.8);
      E.vib = bearingBad ? 9 : bladeBad ? 4 : 1 + E.eff * 0.8;
      if (!E.shutdown) E.upRun += dt;
      if (noLimit && E.egt > 980 && !bladeBad) { breakPart(P('blade')[0], 'auto'); A.log('over-temperature with no limiter damaged the turbine'); }
    };
    const out = { thrust: en.querySelector('[data-thrust]'), egt: en.querySelector('[data-egt]'), comp: en.querySelector('[data-comp]'), sys: en.querySelector('[data-sys]') };
    let offA = 0, offB = 0, offC = 0;
    const render = (dt, move) => {
      A.syncParts();
      leverN.textContent = E.lock !== null ? `${Math.round(E.lock * 100)} (locked)` : lever.value;
      lever.disabled = false;
      bladeBox.classList.toggle('fail', P('blade')[0].fail); bladeBox.classList.toggle('flash', P('blade')[0].flash > 0);
      sigs.forEach((s, i) => { const chOk = !P('fadec')[i].fail; const active = chOk && (i === 0 || P('fadec')[0].fail); s.classList.toggle('dead', !chOk); s.classList.toggle('active', active); });
      const sp = E.N1 / 100;
      if (move) { offA -= dt * 90 * sp; offB -= dt * 60 * sp; offC -= dt * 120 * sp; }
      fan.style.strokeDashoffset = offA.toFixed(1); comp.style.strokeDashoffset = offB.toFixed(1); turb.style.strokeDashoffset = offB.toFixed(1); exh.style.strokeDashoffset = offC.toFixed(1);
      exh.style.opacity = (E.shutdown ? 0 : 0.15 + 0.85 * E.eff).toFixed(2);
      const fl = E.shutdown ? 0 : 0.35 + 0.9 * E.eff;
      flame.setAttribute('transform', `translate(${(400 - 400 * fl).toFixed(1)} ${(200 - 200 * fl).toFixed(1)}) scale(${fl.toFixed(2)}) `);
      flame.style.opacity = E.shutdown ? 0 : (0.7 + Math.random() * 0.3).toFixed(2);
      const speed = 60 + 220 * sp;
      lanes.forEach((l) => l.pk.forEach((p) => {
        if (move && !(E.shutdown && l.kind !== 'air')) { p.u += (speed * (l.kind === 'fuel' ? 0.4 : 1) * dt) / l.len; if (p.u >= 1) p.u -= 1; }
        const pt = l.path.getPointAtLength(p.u * l.len);
        const hot = l.kind === 'core' ? clamp((p.u - 0.4) / 0.2, 0, 1) * clamp((E.egt - 300) / 650, 0, 1) : 0;
        p.c.setAttribute('cx', pt.x.toFixed(1)); p.c.setAttribute('cy', pt.y.toFixed(1));
        p.c.setAttribute('fill', l.kind === 'fuel' ? '#8a8f3a' : `rgb(${Math.round(111 + 85 * hot)},${Math.round(159 - 63 * hot)},${Math.round(203 - 145 * hot)})`);
        p.c.setAttribute('opacity', l.kind === 'fuel' && E.shutdown ? 0.2 : 0.9);
      }));
      const t = Math.max(A.t, 0.001), up = A.parts.reduce((a, p) => a + p.up, 0) / (A.parts.length * t);
      out.thrust.textContent = Math.round(130 * E.eff); out.egt.textContent = Math.round(E.egt);
      out.comp.textContent = (up * 100).toFixed(2) + '%'; out.sys.textContent = ((E.upRun / t) * 100).toFixed(2) + '%';
      const f = A.parts.filter((p) => p.fail).length;
      A.setState(E.shutdown ? 'Shut down' : f ? (P('blade')[0].fail ? 'Degraded · blade loss' : `Degraded · ${f} fault${f > 1 ? 's' : ''} covered`) : 'Running', E.shutdown ? 'bad' : f ? 'deg' : '');
    };
    A = rig(en, {
      describe, step, render,
      onAct: (a) => {
        if (a === 'fail') { const h = A.parts.filter((p) => !p.fail); if (h.length) breakPart(pick(h), 'user'); }
        if (a === 'repair') A.parts.filter((p) => p.fail).forEach((p) => { p.fail = false; p.flash = 1.4; });
      },
    });
    A.toggle = (p) => { if (p.fail) { p.fail = false; p.flash = 1.4; A.log(`${N[p.kind](p.i).toLowerCase()} repaired`); } else breakPart(p, 'user'); };
    A.start();
  }
})();
