/* Interactive widgets for the interview-question pages.
   Put <div data-widget="name"></div> on its own line in a question's answer.
   Each widget lists its controls and returns HTML from draw(values, state, root).
   Models are deliberately simple: they show behaviour, they are not design tools. */
(function () {
  const T = (window.TRF = window.TRF || {});
  const { exp, log, sqrt, PI, min, max } = Math;

  // ── helpers ───────────────────────────────────────────────────
  const range = (k, l, lo, hi, step, v) => ({ k, l, min: lo, max: hi, step, v });
  const select = (k, l, options, v) => ({ k, l, options, v: v ?? options[0][0] });
  const check = (k, l, v) => ({ k, l, check: true, v });
  const fix = (x, d = 3) => (Number.isFinite(x) ? x.toFixed(d) : '∞');
  const pct = (x, d = 1) => fix(100 * x, d) + '%';
  const stats = (rows) => `<dl class="qw-stats" aria-live="polite">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  const bars = (rows, top) => `<div class="qw-bars">${rows.map(([name, value, label, hot]) => `<span>${name}</span><i><b class="${hot ? 'hot' : ''}" style="width:${min(100, (100 * value) / top).toFixed(1)}%"></b></i><span>${label}</span>`).join('')}</div>`;
  const erf = (x) => { const t = 1 / (1 + 0.5 * Math.abs(x)); const y = t * exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277))))))))); return x >= 0 ? 1 - y : y - 1; };
  const Phi = (z) => 0.5 * (1 + erf(z / Math.SQRT2));
  const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
  const binom = (k, n, p) => choose(n, k) * p ** k * (1 - p) ** (n - k);

  const COLORS = ['#1d5b74', '#b4532a', '#3f6b1f'];
  const DASH = ['', '7 4', '2 3'];
  // series: [{ f: x => y, name }]
  function chart(series, { x0 = 0, x1 = 1, y1, xlabel = '', label, mark }) {
    const W = 600, H = 210, L = 46, Tp = 12, N = 300;
    const data = series.map((s) => Array.from({ length: N + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / N; return [x, s.f(x)]; }));
    let top = y1 ?? 1.1 * max(...data.flat().map((p) => p[1]).filter(Number.isFinite), 1e-9);
    const X = (x) => L + ((x - x0) / (x1 - x0)) * W, Y = (y) => Tp + H - (y / top) * H;
    const num = (v) => +v.toPrecision(3);
    let out = `<svg viewBox="0 0 660 ${H + 52}" role="img" aria-label="${label}"><path class="axis" d="M${L} ${Tp}V${Tp + H}H${L + W}"/>`;
    for (let i = 0; i <= 4; i++) {
      const x = x0 + ((x1 - x0) * i) / 4, y = (top * i) / 4;
      out += `<text x="${X(x)}" y="${Tp + H + 16}" text-anchor="middle">${num(x)}</text><text x="${L - 6}" y="${Y(y) + 4}" text-anchor="end">${num(y)}</text>`;
    }
    data.forEach((pts, j) => {
      let d = '', pen = false;
      for (const [x, y] of pts) {
        if (!Number.isFinite(y) || y > top || y < 0) { pen = false; continue; }
        d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; pen = true;
      }
      out += `<path d="${d}" fill="none" stroke="${COLORS[j]}" stroke-width="2.2" stroke-dasharray="${DASH[j]}"/>`;
    });
    if (mark) out += `<circle cx="${X(mark[0])}" cy="${Y(mark[1])}" r="5" fill="#b4532a" stroke="#fff" stroke-width="2"/>`;
    out += `<text x="${L + W}" y="${H + 46}" text-anchor="end">${xlabel}</text>`;
    series.forEach((s, j) => { out += `<path d="M${L + j * 180} ${H + 42}h24" stroke="${COLORS[j]}" stroke-width="2.2" stroke-dasharray="${DASH[j]}"/><text x="${L + 30 + j * 180}" y="${H + 46}">${s.name}</text>`; });
    return out + '</svg>';
  }

  // shared by the four distribution widgets
  function distribution(v, { pdf, rel, x0 = 0, x1, params, ref, refName }) {
    const pick = (p) => (x) => (v.view === 'pdf' ? pdf(x, p) : v.view === 'rel' ? rel(x, p) : rel(x, p) > 1e-9 ? pdf(x, p) / rel(x, p) : NaN);
    const view = { pdf: 'Density f(t)', rel: 'Reliability R(t)', haz: 'Hazard h(t)' }[v.view];
    const cur = pick(params), base = pick(ref);
    let y1;
    if (v.view === 'rel') y1 = 1.05;
    else { // ignore spikes near zero when scaling the axis
      const ys = Array.from({ length: 80 }, (_, i) => x0 + ((x1 - x0) * (i + 4)) / 84).flatMap((x) => [cur(x), base(x)]).filter(Number.isFinite);
      y1 = 1.15 * max(...ys, 1e-6);
    }
    return chart([{ f: cur, name: 'your values' }, { f: base, name: refName }], { x0, x1, y1, xlabel: 't', label: view });
  }
  const viewSelect = () => select('view', 'Show', [['pdf', 'Density f(t)'], ['rel', 'Reliability R(t)'], ['haz', 'Hazard h(t)']]);
  const npdf = (x, m, s) => exp(-((x - m) ** 2) / (2 * s * s)) / (s * sqrt(2 * PI));

  // tables already on the page, used by the car widgets
  const tableRows = (root, ...need) => [...root.querySelectorAll('table')].flatMap((t) => {
    const head = [...t.querySelectorAll('th')].map((c) => c.textContent.trim());
    if (!need.every((n) => head.includes(n))) return [];
    return [[...t.querySelectorAll('tbody tr')].map((tr) => Object.fromEntries([...tr.children].map((c, i) => [head[i], c.textContent.trim()])))];
  });

  const W = {};

  // ── distributions ─────────────────────────────────────────────
  W.normal = {
    title: 'Try it: normal distribution',
    controls: [range('mu', 'Mean μ', -3, 5, 0.1, 1), range('s', 'Std. dev. σ', 0.3, 3, 0.1, 1.5), viewSelect()],
    draw: (v) => distribution(v, { pdf: (x, p) => npdf(x, p.mu, p.s), rel: (x, p) => 1 - Phi((x - p.mu) / p.s), x0: -5, x1: 8, params: v, ref: { mu: 0, s: 1 }, refName: 'standard normal' })
      + stats([['Mean = median = mode', fix(v.mu, 2)], ['Peak height', fix(npdf(0, 0, v.s))], ['68% of values within', `${fix(v.mu - v.s, 1)} to ${fix(v.mu + v.s, 1)}`], ['Case', v.mu === 0 && v.s === 1 ? 'Standard normal' : 'General normal']]),
  };
  W.lognormal = {
    title: 'Try it: lognormal distribution',
    controls: [range('mu', 'μ (of ln t)', -1, 1.5, 0.05, 0), range('s', 'σ (of ln t)', 0.1, 2.5, 0.05, 0.5), viewSelect()],
    draw: (v) => distribution(v, { pdf: (t, p) => (t > 0 ? npdf(log(t), p.mu, p.s) / t : 0), rel: (t, p) => (t > 0 ? 1 - Phi((log(t) - p.mu) / p.s) : 1), x1: 8, params: v, ref: { mu: 0, s: 1 }, refName: 'μ = 0, σ = 1' })
      + stats([['Median', fix(exp(v.mu), 2)], ['Mean', fix(exp(v.mu + v.s ** 2 / 2), 2)], ['Mode', fix(exp(v.mu - v.s ** 2), 2)], ['Shape', v.s <= 0.25 ? 'Nearly normal' : v.s < 1.5 ? 'Right-skewed' : 'Very long tail']]),
  };
  W.exponential = {
    title: 'Try it: exponential distribution',
    controls: [range('l', 'Rate λ', 0.1, 3, 0.05, 0.5), viewSelect()],
    draw: (v) => distribution(v, { pdf: (t, p) => p.l * exp(-p.l * t), rel: (t, p) => exp(-p.l * t), x1: 6, params: v, ref: { l: 1 }, refName: 'λ = 1' })
      + stats([['MTTF 1/λ', fix(1 / v.l, 2)], ['Median ln2/λ', fix(log(2) / v.l, 2)], ['Hazard', `${fix(v.l, 2)} (constant)`], ['R at t = MTTF', '36.8%']]),
  };
  W.weibull = {
    title: 'Try it: Weibull distribution',
    controls: [range('b', 'Shape β', 0.3, 8, 0.1, 2), range('e', 'Scale η', 0.5, 3, 0.1, 1), range('g', 'Location γ', 0, 1.5, 0.1, 0), viewSelect()],
    draw: (v) => {
      const pdf = (t, p) => { const x = t - (p.g || 0); return x > 0 ? (p.b / p.e) * (x / p.e) ** (p.b - 1) * exp(-((x / p.e) ** p.b)) : 0; };
      const rel = (t, p) => (t > (p.g || 0) ? exp(-(((t - (p.g || 0)) / p.e) ** p.b)) : 1);
      const b = +v.b.toFixed(1);
      const name = b < 1 ? 'Decreasing hazard: infant mortality' : b === 1 ? 'Exponential: constant hazard' : b === 2 ? 'Rayleigh: hazard rises linearly' : b >= 3.3 && b <= 3.7 ? 'Close to normal' : b === 2.5 ? 'Resembles lognormal' : b > 2 ? 'Wear-out' : 'Early wear-out';
      return distribution(v, { pdf, rel, x1: 5, params: v, ref: { b: 1, e: 1 }, refName: 'β = 1, η = 1' })
        + stats([['Behaviour', name], ['B10 life', fix(v.g + v.e * (-log(0.9)) ** (1 / v.b), 3)], ['Median life', fix(v.g + v.e * log(2) ** (1 / v.b), 3)], ['R at t = γ + η', '36.8%']]);
    },
  };

  // ── accuracy and precision ────────────────────────────────────
  W.target = {
    title: 'Try it: move the bias and the spread',
    controls: [range('bx', 'Bias (horizontal)', -3, 3, 0.1, 1.5), range('by', 'Bias (vertical)', -3, 3, 0.1, -1), range('s', 'Spread σ', 0.05, 1.5, 0.05, 0.3), range('n', 'Readings', 5, 200, 5, 40)],
    draw: (v) => {
      let seed = 7;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const gauss = () => sqrt(-2 * log(rnd())) * Math.cos(2 * PI * rnd());
      const pts = Array.from({ length: v.n }, () => [v.bx + v.s * gauss(), v.by + v.s * gauss()]);
      const mx = pts.reduce((a, p) => a + p[0], 0) / v.n, my = pts.reduce((a, p) => a + p[1], 0) / v.n;
      const bias2 = mx * mx + my * my, variance = pts.reduce((a, p) => a + (p[0] - mx) ** 2 + (p[1] - my) ** 2, 0) / v.n;
      const S = 30, C = 150, clip = (x) => max(4, min(296, x));
      const accurate = sqrt(bias2) < 0.5, precise = v.s <= 0.4;
      return `<svg class="qw-square" viewBox="0 0 300 300" role="img" aria-label="Readings scattered on a target; the centre is the true value">${[4, 3, 2, 1].map((r) => `<circle cx="${C}" cy="${C}" r="${r * S}" class="ring"/>`).join('')}`
        + pts.map((p) => `<circle cx="${clip(C + p[0] * S).toFixed(1)}" cy="${clip(C - p[1] * S).toFixed(1)}" r="3" fill="#1d5b74" opacity=".65"/>`).join('')
        + `<path d="M${C - 7} ${C}h14M${C} ${C - 7}v14" stroke="#111" stroke-width="2"/><path d="M${clip(C + mx * S) - 6} ${clip(C - my * S) - 6}l12 12m0-12l-12 12" stroke="#b4532a" stroke-width="2.5"/></svg>`
        + stats([['Verdict', `${accurate ? 'Accurate' : 'Not accurate'}, ${precise ? 'precise' : 'not precise'}`], ['Bias²', fix(bias2)], ['Variance', fix(variance)], ['MSE = bias² + variance', fix(bias2 + variance)]]);
    },
  };

  // ── standards ─────────────────────────────────────────────────
  W.asil = {
    title: 'Try it: derive an ASIL (ISO 26262)',
    controls: [select('s', 'Severity', [['1', 'S1 light to moderate injury'], ['2', 'S2 severe injury'], ['3', 'S3 life-threatening or fatal']], '3'), select('e', 'Exposure', [['1', 'E1 very low'], ['2', 'E2 low'], ['3', 'E3 medium'], ['4', 'E4 high']], '4'), select('c', 'Controllability', [['1', 'C1 simply controllable'], ['2', 'C2 normally controllable'], ['3', 'C3 difficult or uncontrollable']], '3')],
    draw: (v) => {
      const sum = +v.s + +v.e + +v.c, level = { 7: 'A', 8: 'B', 9: 'C', 10: 'D' }[sum];
      return `<div class="qw-levels">${['QM', 'ASIL A', 'ASIL B', 'ASIL C', 'ASIL D'].map((n) => `<span class="${n === (level ? 'ASIL ' + level : 'QM') ? 'on' : ''}">${n}</span>`).join('')}</div>`
        + `<p>Shortcut: S + E + C = ${sum}. A total of 10 is ASIL D, 9 is C, 8 is B, 7 is A and anything lower is QM. S0, E0 and C0 need no ASIL.</p>`;
    },
  };
  W.sil = {
    title: 'Try it: which SIL? (IEC 61508, low demand)',
    controls: [range('x', 'PFDavg = 10^x', -5, -0.5, 0.1, -2.5)],
    draw: (v) => {
      const p = 10 ** v.x, n = p >= 1e-1 ? 0 : p >= 1e-2 ? 1 : p >= 1e-3 ? 2 : p >= 1e-4 ? 3 : p >= 1e-5 ? 4 : 5;
      return `<div class="qw-levels">${['No SIL', 'SIL 1', 'SIL 2', 'SIL 3', 'SIL 4'].map((s, i) => `<span class="${i === n ? 'on' : ''}">${s}</span>`).join('')}</div>` + stats([['Average probability of failure on demand', p.toExponential(1)], ['Risk reduction factor', Math.round(1 / p).toLocaleString('en')]]);
    },
  };

  // ── redundancy ────────────────────────────────────────────────
  const nmr = (R, n) => { let s = 0; for (let i = (n + 1) / 2; i <= n; i++) s += binom(i, n, R); return s; };
  W.nmr = {
    title: 'Try it: does redundancy help?',
    controls: [range('r', 'Module reliability R', 0, 1, 0.01, 0.9), range('v', 'Voter reliability', 0.8, 1, 0.001, 0.999), select('n', 'Modules', [['3', '3 (TMR)'], ['5', '5'], ['7', '7']]), range('b', 'Common cause β', 0, 0.3, 0.01, 0)],
    draw: (v) => {
      const n = +v.n;
      // a fraction beta of each module's failures takes out every module together
      const sys = (R) => { const q = 1 - R; return v.v * (1 - v.b * q) * nmr(1 - (1 - v.b) * q, n); };
      const out = sys(v.r);
      return chart([{ f: sys, name: `${(n + 1) / 2}-out-of-${n} system` }, { f: (R) => R, name: 'single module' }], { mark: [v.r, out], y1: 1.02, xlabel: 'module reliability', label: 'System reliability against module reliability' })
        + stats([['System reliability', fix(out, 5)], ['Single module', fix(v.r, 5)], ['Redundancy', out > v.r ? 'Helps' : 'Hurts'], ['Failures tolerated', (n - 1) / 2]]);
    },
  };
  W.voter = {
    title: 'Try it: vote on three sensor readings',
    controls: [range('a', 'Sensor A', 90, 110, 0.1, 100.1), range('b', 'Sensor B', 90, 110, 0.1, 99.9), range('c', 'Sensor C', 90, 110, 0.1, 107), range('e', 'Tolerance ε', 0.1, 5, 0.1, 0.5)],
    draw: (v) => {
      const xs = [v.a, v.b, v.c], mid = [...xs].sort((p, q) => p - q)[1];
      const good = xs.filter((x) => Math.abs(x - mid) <= v.e + 1e-9);
      const bad = ['A', 'B', 'C'].filter((_, i) => Math.abs(xs[i] - mid) > v.e + 1e-9);
      const ok = good.length >= 2;
      return stats([['Median', fix(mid, 1)], ['Voted output', ok ? fix(good.reduce((a, x) => a + x, 0) / good.length, 2) : 'No majority: safe state'], ['Suspect channels', bad.join(', ') || 'none'], ['Plain average (no voting)', fix((v.a + v.b + v.c) / 3, 2)]]);
    },
  };

  // ── programming ───────────────────────────────────────────────
  W.dispatch = {
    title: 'Try it: follow a virtual call',
    controls: [select('t', 'Object', [['circle', 'Circle'], ['rect', 'Rect']]), range('a', 'Radius or width', 1, 10, 0.5, 2), range('b', 'Height (Rect only)', 1, 10, 0.5, 3)],
    draw: (v) => {
      const c = v.t === 'circle', area = c ? 3.14159265358979 * v.a * v.a : v.a * v.b;
      return `<ol class="qw-steps"><li><code>shape_area(s)</code> receives a <code>const Shape *</code>; it does not know the type.</li><li>Load <code>s-&gt;ops</code> → <code>&amp;${v.t}_ops</code></li><li>Load <code>ops-&gt;area</code> → <code>${v.t}_area</code></li><li>Call it; it casts back to <code>${c ? 'Circle' : 'Rect'} *</code> and reads ${c ? `<code>r = ${v.a}</code>` : `<code>w = ${v.a}</code>, <code>h = ${v.b}</code>`}</li></ol>` + stats([['Output', `${v.t} ${fix(area, 2)}`]]);
    },
  };
  W.endian = {
    title: 'Try it: how is a 32-bit value stored?',
    controls: [{ k: 'h', l: 'Value (hex)', text: true, v: '12345678' }, range('a', 'Start address', 0, 1000, 4, 100)],
    draw: (v) => {
      const clean = v.h.replace(/^0x/i, '');
      if (!/^[0-9a-f]{1,8}$/i.test(clean)) return '<p>Enter 1 to 8 hexadecimal digits.</p>';
      const bytes = clean.padStart(8, '0').toUpperCase().match(/../g);
      const row = (name, list) => `<tr><th scope="row">${name}</th>${list.map((b) => `<td><code>${b}</code></td>`).join('')}</tr>`;
      return `<table><thead><tr><th>Address</th>${[0, 1, 2, 3].map((i) => `<th>${v.a + i}</th>`).join('')}</tr></thead><tbody>${row('Little-endian', [...bytes].reverse())}${row('Big-endian', bytes)}</tbody></table>`;
    },
  };
  W.latency = {
    title: 'Try it: latency on a human scale',
    controls: [select('x', 'If an L1 cache hit (1 ns) took 1 second, then this takes…', [['0.3', 'CPU register'], ['1', 'L1 cache'], ['5', 'L2 cache'], ['20', 'L3 cache'], ['90', 'Main memory'], ['50000', 'NVMe SSD'], ['500000', 'Data centre round trip'], ['8000000', 'Spinning disk']], '90')],
    draw: (v) => {
      const s = +v.x;
      const human = s < 120 ? `${s} seconds` : s < 172800 ? `${fix(s / 3600, 1)} hours` : `${fix(s / 86400, 0)} days`;
      return stats([['Real latency (typical)', s < 1000 ? `${s} ns` : s < 1e6 ? `${s / 1000} µs` : `${s / 1e6} ms`], ['Human scale', human]]);
    },
  };

  // ── testing ───────────────────────────────────────────────────
  const CASES = ['TTT', 'TTF', 'TFT', 'TFF', 'FTT', 'FTF', 'FFT', 'FFF'];
  const decide = (c) => c[0] === 'T' && (c[1] === 'T' || c[2] === 'T');
  W.coverage = {
    title: 'Try it: pick test cases for A && (B || C)',
    controls: CASES.map((c) => check(c, `A=${c[0]} B=${c[1]} C=${c[2]} → ${decide(c) ? 'true' : 'false'}`, c === 'TTF')),
    draw: (v) => {
      const on = CASES.filter((c) => v[c]);
      const branch = on.some(decide) && on.some((c) => !decide(c));
      const condition = [0, 1, 2].every((i) => on.some((c) => c[i] === 'T') && on.some((c) => c[i] === 'F'));
      // unique-cause MC/DC: two tests differing only in one condition, with different outcomes
      const shown = [0, 1, 2].map((i) => on.some((a) => on.some((b) => decide(a) !== decide(b) && [0, 1, 2].every((j) => (a[j] === b[j]) === (j !== i)))));
      const yes = (x) => (x ? '✓ covered' : '✗ not yet');
      return stats([['Tests chosen', on.length], ['Branch coverage', yes(branch)], ['Condition coverage', yes(condition)], ['MC/DC', `${yes(shown.every(Boolean))} (A ${shown[0] ? '✓' : '✗'}, B ${shown[1] ? '✓' : '✗'}, C ${shown[2] ? '✓' : '✗'})`]]);
    },
  };
  W.zerofail = {
    title: 'Try it: how many failure-free trials?',
    controls: [range('r', 'Reliability to show', 0.8, 0.999, 0.001, 0.99), range('c', 'Confidence', 0.5, 0.99, 0.01, 0.95)],
    draw: (v) => stats([['Trials needed with zero failures', Math.ceil(log(1 - v.c) / log(v.r) - 1e-9).toLocaleString('en')]])
      + chart([{ f: (r) => log(1 - v.c) / log(r), name: `${pct(v.c, 0)} confidence` }], { x0: 0.8, x1: 0.99, xlabel: 'reliability', label: 'Trials needed against reliability' }),
  };

  // ── embedded ──────────────────────────────────────────────────
  W.bits = {
    title: 'Try it: change one bit of a register',
    controls: [range('p', 'Pin', 0, 7, 1, 5)],
    init: { reg: 0b00000101 },
    buttons: [['set', 'Set'], ['clear', 'Clear'], ['toggle', 'Toggle']],
    act: (a, v, s) => { const m = 1 << v.p; s.reg = a === 'set' ? s.reg | m : a === 'clear' ? s.reg & ~m : s.reg ^ m; s.last = a; },
    draw: (v, s) => {
      const code = { set: `reg |=  (1u << ${v.p});`, clear: `reg &= ~(1u << ${v.p});`, toggle: `reg ^=  (1u << ${v.p});` }[s.last] || 'press a button';
      return `<div class="qw-bits">${[7, 6, 5, 4, 3, 2, 1, 0].map((i) => `<span class="${i === v.p ? 'on' : ''}"><small>${i}</small>${(s.reg >> i) & 1}</span>`).join('')}</div>`
        + stats([['Register', '0x' + s.reg.toString(16).padStart(2, '0').toUpperCase()], ['Last statement', `<code>${code}</code>`], ['Pin ' + v.p, (s.reg >> v.p) & 1 ? 'high' : 'low']]);
    },
  };
  W.rms = {
    title: 'Try it: rate monotonic schedulability',
    controls: [range('c1', 'Task 1 run time (period 10 ms)', 0, 10, 0.5, 2), range('c2', 'Task 2 run time (period 20 ms)', 0, 20, 0.5, 4), range('c3', 'Task 3 run time (period 50 ms)', 0, 50, 1, 10)],
    draw: (v) => {
      const u = v.c1 / 10 + v.c2 / 20 + v.c3 / 50, bound = 3 * (2 ** (1 / 3) - 1);
      // exact response-time analysis for the lower-priority tasks
      const tasks = [[v.c1, 10], [v.c2, 20], [v.c3, 50]];
      const meets = tasks.every(([c, p], i) => {
        let r = c;
        for (let k = 0; k < 100; k++) {
          const next = c + tasks.slice(0, i).reduce((a, [cj, pj]) => a + Math.ceil(r / pj - 1e-9) * cj, 0);
          if (next > p) return false;
          if (next === r) return true;
          r = next;
        }
        return false;
      });
      return bars([['Utilisation', u, pct(u), u > 1], ['3-task bound', bound, pct(bound)]], 1.2)
        + stats([['Utilisation test', u <= bound ? 'Guaranteed schedulable' : u <= 1 ? 'Inconclusive' : 'Overloaded'], ['Response-time analysis', meets ? 'All deadlines met' : 'A deadline is missed']]);
    },
  };

  // ── closed loop ───────────────────────────────────────────────
  W.cruise = {
    title: 'Try it: tune the cruise controller',
    controls: [range('kp', 'Gain Kp', 0, 3000, 50, 800), range('ki', 'Gain Ki', 0, 600, 10, 100), range('h', 'Hill at 40 s (%)', 0, 12, 1, 5), check('aw', 'Anti-windup', true), check('fb', 'Feedback on (off = fixed 1,250 N)', true)],
    draw: (v) => {
      let speed = 0, I = 0, peak = 0;
      const out = [], dt = 0.02;
      for (let k = 0; k <= 90 / dt; k++) {
        const t = k * dt, e = 25 - speed, raw = v.kp * e + v.ki * I, u = v.fb ? min(4000, max(0, raw)) : 1250;
        if (v.fb && !(v.aw && raw !== u)) I += e * dt;
        out.push(speed); peak = max(peak, speed);
        speed += (dt * (u - 50 * speed - (t >= 40 ? 1200 * 9.81 * Math.sin(Math.atan(v.h / 100)) : 0))) / 1200;
      }
      return chart([{ f: (t) => out[Math.round(t / dt)], name: 'speed (m/s)' }, { f: () => 25, name: 'set point' }], { x1: 90, y1: 45, xlabel: 'seconds', label: 'Speed against time' })
        + stats([['Peak speed', fix(peak, 1) + ' m/s'], ['Overshoot', fix(max(0, peak - 25), 1) + ' m/s'], ['Speed at 90 s', fix(out[out.length - 1], 1) + ' m/s']]);
    },
  };

  // ── probability ───────────────────────────────────────────────
  W.bayes = {
    title: "Try it: Bayes' theorem in 1,000 units",
    controls: [range('p', 'Prior: fault rate (%)', 0.1, 50, 0.1, 2), range('se', 'Detection rate (%)', 50, 100, 0.5, 99), range('fa', 'False alarm rate (%)', 0, 20, 0.5, 5), select('n', 'Independent alarms in a row', [['1', '1'], ['2', '2'], ['3', '3']])],
    draw: (v) => {
      const p = v.p / 100, a = p * (v.se / 100) ** +v.n, b = (1 - p) * (v.fa / 100) ** +v.n, post = a / (a + b);
      const faulty = Math.round(1000 * p), tp = Math.round(1000 * a), fp = Math.round(1000 * b);
      let dots = '';
      for (let i = 0; i < 1000; i++) {
        const fill = i < tp ? '#b4532a' : i < faulty ? '#f0cdbb' : i < faulty + fp ? '#1d5b74' : '#ddddd8';
        dots += `<circle cx="${6 + (i % 50) * 12}" cy="${6 + Math.floor(i / 50) * 12}" r="4.2" fill="${fill}"/>`;
      }
      return `<svg viewBox="0 0 600 240" role="img" aria-label="1,000 units coloured by fault and alarm">${dots}</svg>`
        + '<p class="qw-key"><span style="--k:#b4532a">faulty, alarmed</span><span style="--k:#f0cdbb">faulty, missed</span><span style="--k:#1d5b74">healthy, alarmed</span><span style="--k:#ddddd8">healthy, quiet</span></p>'
        + stats([['Probability of a fault given the alarm', a + b ? pct(post) : 'no alarms possible'], ['Alarms that are false', a + b ? pct(1 - post) : 'none']]);
    },
  };
  W.sampling = {
    title: 'Try it: design a sampling plan',
    controls: [range('n', 'Sample size n', 5, 200, 1, 50), range('c', 'Accept if defects ≤ c', 0, 6, 1, 1), range('p', 'Lot defect rate (%)', 0, 15, 0.1, 2)],
    draw: (v) => {
      const Pa = (p) => { let s = 0; for (let d = 0; d <= min(v.c, v.n); d++) s += binom(d, v.n, p); return s; };
      const p = v.p / 100, a = Pa(p);
      const mix = [['A', 0.5, 0.01], ['B', 0.3, 0.02], ['C', 0.2, 0.05]].map(([s, share, q]) => ({ s, q, acc: Pa(q), w: share * Pa(q), rej: share * (1 - Pa(q)) }));
      const tw = mix.reduce((t, m) => t + m.w, 0), tr = mix.reduce((t, m) => t + m.rej, 0);
      return chart([{ f: (x) => Pa(x / 100), name: 'OC curve' }], { mark: [v.p, a], x1: 15, y1: 1.02, xlabel: 'lot defect rate (%)', label: 'Probability of accepting a lot against its defect rate' })
        + stats([['P(accept) at this rate', pct(a)], ['AOQ (lot of 1,000)', pct((a * p * (1000 - v.n)) / 1000, 2)], ['ATI per lot', Math.round(v.n + (1 - a) * (1000 - v.n))]])
        + `<table><thead><tr><th>Supplier</th><th>P(accept)</th><th>P(supplier | rejected lot)</th></tr></thead><tbody>${mix.map((m) => `<tr><th scope="row">${m.s} (${pct(m.q, 0)})</th><td>${pct(m.acc)}</td><td>${tr > 1e-12 ? pct(m.rej / tr) : 'none rejected'}</td></tr>`).join('')}</tbody></table>`
        + `<p>Defect rate in accepted lots: <strong>${tw ? pct(mix.reduce((t, m) => t + m.w * m.q, 0) / tw, 2) : 'none accepted'}</strong></p>`;
    },
  };

  // ── autonomous car ────────────────────────────────────────────
  W.rbd = {
    title: 'Try it: redundancy in the block diagram',
    controls: [range('s', 'Reliability of each single block', 0.95, 1, 0.001, 0.995), range('r', 'Reliability of each redundant unit', 0.5, 1, 0.01, 0.95), select('d', 'Data processors', [['1', '1'], ['2', '2'], ['3', '3']], '2'), select('p', 'Decision processors', [['1', '1'], ['2', '2'], ['3', '3']], '2'), check('bk', 'Backup power fitted', true)],
    draw: (v) => {
      const par = (R, n) => 1 - (1 - R) ** n;
      const groups = [ // as drawn: battery and BMS in series, in parallel with backup power
        ['Energy', v.bk ? 1 - (1 - v.s ** 2) * (1 - v.s) : v.s ** 2],
        ['Perception', v.s ** 4 * par(v.r, +v.d)],
        ['Decision-making', par(v.r, +v.p) * v.s],
        ['Control', v.s ** 4],
        ['Actuation', v.s ** 3],
        ['Communication', v.s ** 3],
      ];
      const sys = groups.reduce((a, g) => a * g[1], 1), worst = min(...groups.map((g) => g[1]));
      return bars(groups.map(([n, R]) => [n, 1 - R, `R = ${fix(R, 4)}`, R === worst]), max(1 - worst, 1e-6))
        + '<p>Bar length is unreliability (1 − R); the longest bar is the weakest subsystem.</p>' + stats([['Vehicle reliability', fix(sys, 4)]]);
    },
  };
  W.rpn = {
    title: 'Try it: rescore a failure mode',
    setup: (root) => {
      const rows = tableRows(root, 'Failure mode', 'RPN').flat().map((r) => ({ name: `${r.Component}: ${r['Failure mode']}`, s: +r.S, o: +r.O, d: +r.D, rpn: +r.RPN }));
      const top = rows.reduce((a, r, i) => (r.rpn > rows[a].rpn ? i : a), 0);
      return { rows, controls: [select('i', 'Failure mode', rows.map((r, i) => [String(i), r.name]), String(top)), range('s', 'Severity', 1, 10, 1, rows[top].s), range('o', 'Occurrence', 1, 10, 1, rows[top].o), range('d', 'Detection (10 = hardest)', 1, 10, 1, rows[top].d)] };
    },
    sync: (key, v, s) => (key === 'i' ? { s: s.rows[v.i].s, o: s.rows[v.i].o, d: s.rows[v.i].d } : null),
    draw: (v, s) => {
      const rpn = v.s * v.o * v.d, rank = 1 + s.rows.filter((r, i) => i !== +v.i && r.rpn > rpn).length;
      return stats([['RPN = S × O × D', rpn], ['Was', s.rows[v.i].rpn], ['Rank', `${rank} of ${s.rows.length}`], ['Note', v.s >= 9 ? 'High severity: act whatever the RPN' : 'Prioritise by RPN and severity']]);
    },
  };
  W.fta = {
    title: 'Try it: time and redundancy in the fault trees',
    setup: (root) => {
      const t = tableRows(root, 'Basic event', 'RPN').map((rows) => rows.map((r) => ({ name: r['Basic event'], rpn: +r.RPN })));
      const trees = [['Sensor data misinterpretation', t[0]], ['Actuator malfunction', t[1]], ['Decision-making algorithm failure', [...t[0], ...t[2]]]];
      const names = [...new Set(t.flat().map((e) => e.name))];
      return { trees, controls: [select('k', 'Top event', trees.map((x, i) => [String(i), x[0]])), range('y', 'Years in service', 1, 20, 1, 10), select('dup', 'Duplicate one basic event', [['', 'none'], ...names.map((n) => [n, n])])] };
    },
    draw: (v, s) => {
      const hours = 8760 * v.y;
      const events = s.trees[v.k][1].map((e) => { const p = 1 - exp((-e.rpn / 225.58) * 1e-6 * hours); return { name: e.name, p: e.name === v.dup ? p * p : p }; });
      const top = 1 - events.reduce((a, e) => a * (1 - e.p), 1), biggest = max(...events.map((e) => e.p));
      return stats([['Top event probability', pct(top)], ['Basic events', events.length]])
        + bars(events.map((e) => [e.name, e.p, pct(e.p), e.name === v.dup]), biggest)
        + '<p>Duplication assumes the two copies fail independently, with no common cause.</p>';
    },
  };

  // ── rendering ─────────────────────────────────────────────────
  const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  let ids = 0;
  function control(c) {
    const id = 'qw-' + ++ids;
    if (c.check) return `<label class="qw-check" for="${id}"><input id="${id}" type="checkbox" data-k="${c.k}"${c.v ? ' checked' : ''}> ${c.l}</label>`;
    if (c.options) return `<label for="${id}"><span>${c.l}</span><select id="${id}" data-k="${c.k}">${c.options.map(([val, text]) => `<option value="${escAttr(val)}"${val === c.v ? ' selected' : ''}>${escAttr(text)}</option>`).join('')}</select></label>`;
    if (c.text) return `<label for="${id}"><span>${c.l}</span><input id="${id}" type="text" data-k="${c.k}" value="${escAttr(c.v)}" maxlength="10" spellcheck="false"></label>`;
    return `<label for="${id}"><span>${c.l}<output>${c.v}</output></span><input id="${id}" type="range" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.v}"></label>`;
  }

  T.mountWidgets = (body) => {
    body.querySelectorAll('[data-widget]').forEach((box) => {
      const w = W[box.dataset.widget];
      if (!w) return console.warn('Unknown widget', box.dataset.widget);
      try {
        const state = { ...w.init, ...w.setup?.(body) }, controls = w.controls || state.controls;
        box.className = 'qw';
        box.innerHTML = `<p class="qw-title">${w.title}</p><div class="qw-controls">${controls.map(control).join('')}${(w.buttons || []).map(([a, l]) => `<button type="button" data-a="${a}">${l}</button>`).join('')}</div><div class="qw-out"></div>`;
        const inputs = [...box.querySelectorAll('[data-k]')], out = box.querySelector('.qw-out');
        const read = () => Object.fromEntries(inputs.map((i) => [i.dataset.k, i.type === 'checkbox' ? i.checked : i.type === 'range' ? +i.value : i.value]));
        const paint = () => {
          inputs.forEach((i) => { if (i.type === 'range') i.previousElementSibling.querySelector('output').textContent = i.value; });
          out.innerHTML = w.draw(read(), state);
        };
        box.addEventListener('input', (e) => {
          const patch = w.sync?.(e.target.dataset.k, read(), state);
          if (patch) inputs.forEach((i) => { if (i.dataset.k in patch) i.value = patch[i.dataset.k]; });
          paint();
        });
        box.addEventListener('click', (e) => { const b = e.target.closest('button[data-a]'); if (b) { w.act(b.dataset.a, read(), state); paint(); } });
        paint();
      } catch (err) { console.error('Widget failed:', box.dataset.widget, err); box.remove(); }
    });
  };
})();
