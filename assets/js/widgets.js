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

  // ── reliability basics ────────────────────────────────────────
  W.mission = {
    title: 'Try it: reliability over a mission',
    controls: [range('m', 'MTBF of one part (hours)', 1000, 50000, 500, 10000), range('t', 'Mission time (hours)', 0, 20000, 100, 1000), range('n', 'Parts in series', 1, 20, 1, 1), check('par', 'Duplicate the whole chain in parallel', false)],
    draw: (v) => {
      const R = (t) => { const one = exp((-v.n * t) / v.m); return v.par ? 1 - (1 - one) ** 2 : one; };
      return chart([{ f: R, name: 'R(t)' }], { x1: 20000, y1: 1.02, xlabel: 'hours', label: 'Reliability against time', mark: [v.t, R(v.t)] })
        + stats([['Reliability for this mission', pct(R(v.t), 2)], ['Chance of failure', pct(1 - R(v.t), 2)]]);
    },
  };
  W.availability = {
    title: 'Try it: MTBF, MTTR and availability',
    controls: [range('f', 'MTBF (hours)', 10, 10000, 10, 2500), range('r', 'MTTR (hours)', 0.1, 100, 0.1, 5)],
    draw: (v) => {
      const a = v.f / (v.f + v.r), down = (1 - a) * 8760;
      return stats([['Availability', pct(a, 3)], ['Downtime per year', down >= 48 ? fix(down / 24, 1) + ' days' : down >= 1 ? fix(down, 1) + ' hours' : fix(down * 60, 1) + ' minutes'], ['Failures per year', fix(8760 / (v.f + v.r), 1)], ['Chance of running one MTBF without failure', '36.8%']])
        + bars([['Up', a, pct(a, 2)], ['Down', 1 - a, pct(1 - a, 2), true]], 1);
    },
  };
  W.km = {
    title: 'Try it: tick the units that failed (unticked = censored)',
    controls: [150, 200, 320, 410, 500, 610, 700, 820, 900, 1000].map((t, i) => check('u' + i, `${t} h failed`, [0, 2, 3, 5, 7].includes(i))),
    draw: (v) => {
      const times = [150, 200, 320, 410, 500, 610, 700, 820, 900, 1000];
      const curve = (rows) => {
        let s = 1, n = rows.length;
        const steps = [];
        for (const [t, failed] of rows) { if (failed) { s *= 1 - 1 / n; steps.push([t, s]); } n--; }
        return { at: (x) => steps.reduce((acc, [t, val]) => (x >= t ? val : acc), 1), median: steps.find(([, val]) => val <= 0.5 + 1e-9)?.[0] };
      };
      const all = times.map((t, i) => [t, v['u' + i]]), km = curve(all), naive = curve(all.filter((r) => r[1]));
      const med = (c) => (c.median ? c.median + ' h' : 'not reached');
      return chart([{ f: km.at, name: 'Kaplan–Meier' }, { f: naive.at, name: 'censored dropped' }], { x1: 1100, y1: 1.02, xlabel: 'hours', label: 'Survival curves with and without censored units' })
        + stats([['Median life (Kaplan–Meier)', med(km)], ['Median if censored are dropped', med(naive)], ['Survival at 1,000 h', fix(km.at(1000), 3)]]);
    },
  };
  W.criticality = {
    title: 'Try it: rank the same failure modes three ways',
    controls: [select('by', 'Rank by', [['rpn', 'RPN'], ['sev', 'Severity first, then RPN'], ['cm', 'Criticality Cm (1,000 h)']]), range('s', 'Brake leak: severity', 1, 10, 1, 10), range('o', 'Brake leak: occurrence', 1, 10, 1, 2), range('d', 'Brake leak: detection', 1, 10, 1, 4)],
    draw: (v) => {
      // [name, S, O, D, failure rate per hour, mode ratio alpha, effect probability beta]
      const modes = [['Brake hydraulic leak', v.s, v.o, v.d, v.o * 1e-6, 0.4, 1], ['Screen freeze', 5, 8, 6, 2e-5, 0.6, 0.5], ['Sensor drift', 8, 6, 6, 8e-6, 0.5, 0.5], ['Connector corrosion', 6, 5, 7, 6e-6, 0.3, 0.3], ['Fan bearing wear', 4, 7, 3, 1.5e-5, 0.7, 0.2]]
        .map(([name, s, o, d, l, al, be]) => ({ name, s, rpn: s * o * d, cm: be * al * l * 1000 }));
      const key = { rpn: (m) => m.rpn, sev: (m) => m.s * 10000 + m.rpn, cm: (m) => m.cm }[v.by];
      const ranked = [...modes].sort((a, b) => key(b) - key(a));
      const value = (m) => (v.by === 'cm' ? m.cm : v.by === 'sev' ? m.s : m.rpn);
      const label = (m) => (v.by === 'cm' ? m.cm.toExponential(1) : v.by === 'sev' ? `S ${m.s}, RPN ${m.rpn}` : String(m.rpn));
      return stats([['Most critical', ranked[0].name]]) + bars(ranked.map((m) => [m.name, value(m), label(m), m.name.startsWith('Brake')]), max(...modes.map(value)))
        + '<p>Ratings and rates are invented for illustration. For Cm, the brake leak rate is taken as occurrence × 10⁻⁶ per hour.</p>';
    },
  };
  W.fitcompare = {
    title: 'Try it: same B10 and B50, different tails',
    controls: [range('b', 'Weibull shape β', 0.8, 5, 0.1, 2), range('e', 'Weibull scale η (hours)', 200, 3000, 100, 1000), range('p', 'Zoom: show failures up to (%)', 1, 100, 1, 10)],
    draw: (v) => {
      const q = (F) => v.e * (-log(1 - F)) ** (1 / v.b), mu = log(q(0.5)), s = (mu - log(q(0.1))) / 1.2815516;
      const wb = (t) => 100 * (1 - exp(-((t / v.e) ** v.b))), ln = (t) => (t > 0 ? 100 * Phi((log(t) - mu) / s) : 0);
      const h = (x) => Math.round(x).toLocaleString('en') + ' h';
      return chart([{ f: wb, name: 'Weibull % failed' }, { f: ln, name: 'lognormal % failed' }], { x1: q(Math.min(v.p / 100, 0.99)), y1: v.p, xlabel: 'hours', label: 'Percentage failed against time for both distributions' })
        + stats([['B1: Weibull', h(q(0.01))], ['B1: lognormal', h(exp(mu - 2.3263479 * s))], ['B0.1: Weibull', h(q(0.001))], ['B0.1: lognormal', h(exp(mu - 3.0902323 * s))]]);
    },
  };

  // ── LED bulb studies ──────────────────────────────────────────
  W.alt = {
    title: 'Try it: acceleration factor for the LED test',
    controls: [range('u', 'Use temperature (°C)', 25, 85, 1, 65), range('t', 'Test temperature (°C)', 60, 125, 1, 100), range('ea', 'Activation energy (eV)', 0.3, 1.2, 0.05, 0.7), range('h', 'Test duration (hours)', 500, 6000, 100, 2000)],
    draw: (v) => {
      const af = (t) => exp((v.ea / 8.617e-5) * (1 / (v.u + 273.15) - 1 / (t + 273.15))), a = af(v.t);
      const warn = v.t <= v.u ? 'Test is not hotter than use: no acceleration' : v.t > 105 ? 'Above the 105 °C capacitor rating: new failure mechanisms likely' : 'Within the capacitor rating';
      return chart([{ f: af, name: 'acceleration factor' }], { x0: 60, x1: 125, xlabel: 'test temperature (°C)', label: 'Acceleration factor against test temperature', mark: [max(60, v.t), af(max(60, v.t))] })
        + stats([['Acceleration factor', fix(a, 1)], ['Equivalent use hours', Math.round(a * v.h).toLocaleString('en')], ['Check', warn]]);
    },
  };
  W.predict = {
    title: 'Try it: a series prediction for the bulb',
    controls: [range('led', 'LEDs: failures per million hours', 0, 20, 0.5, 2), range('cap', 'Driver capacitor', 0, 20, 0.5, 5), range('el', 'Other driver electronics', 0, 20, 0.5, 2), range('sj', 'Solder joints', 0, 20, 0.5, 1), range('t', 'Required life (hours)', 1000, 50000, 1000, 15000)],
    draw: (v) => {
      const parts = [['LEDs', v.led], ['Driver capacitor', v.cap], ['Other electronics', v.el], ['Solder joints', v.sj]];
      const l = parts.reduce((a, p) => a + p[1], 0), top = max(...parts.map((p) => p[1]), 1e-9);
      return bars(parts.map(([n, x]) => [n, x, l ? pct(x / l, 0) : '0%', x === top && l > 0]), top)
        + stats([['Total failure rate', `${fix(l, 1)} per million h`], ['MTBF', l ? Math.round(1e6 / l).toLocaleString('en') + ' h' : 'no failures assumed'], ['Reliability at required life', pct(exp((-l * v.t) / 1e6))]])
        + '<p>Constant failure rates are assumed, so wear-out is not captured. The default rates are invented.</p>';
    },
  };
  W.improve = {
    title: 'Try it: apply design fixes to the capacitor',
    controls: [range('t', 'Starting hot spot temperature (°C)', 60, 100, 1, 85), check('hs', 'Better heatsink (−10 °C)', false), check('mv', 'Move capacitor from heat source (−5 °C)', false), check('hr', 'Long-life capacitor (10,000 h rating instead of 5,000 h)', false), range('d', 'Use per day (hours)', 1, 24, 1, 6)],
    draw: (v) => {
      const life = (temp, base) => base * 2 ** ((105 - temp) / 10);
      const before = life(v.t, 5000), temp = v.t - (v.hs ? 10 : 0) - (v.mv ? 5 : 0), after = life(temp, v.hr ? 10000 : 5000);
      const row = (name, h) => [name, h, `${Math.round(h).toLocaleString('en')} h`];
      return bars([row('Before', before), row('After', after)], max(before, after))
        + stats([['Hot spot', `${temp} °C`], ['Life multiplier', '×' + fix(after / before, 1)], ['Years at your daily use', fix(after / (v.d * 365), 1)]])
        + '<p>Rule-of-thumb estimate for capacitor wear-out only. Very long projections are not reliable.</p>';
    },
  };

  // ── Python ────────────────────────────────────────────────────
  const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  W.containers = {
    title: 'Try it: the same items in four containers',
    controls: [{ k: 't', l: 'Items (commas)', text: true, max: 60, v: '3,1,3,2' }, range('n', 'Container size for a lookup', 10, 1000000, 10, 1000)],
    draw: (v) => {
      const items = v.t.split(',').map((x) => x.trim()).filter(Boolean);
      const uniq = [...new Set(items)], counts = uniq.map((u) => `${escHtml(u)}: ${items.filter((x) => x === u).length}`);
      const row = (name, text) => `<tr><th scope="row">${name}</th><td><code>${text}</code></td></tr>`;
      const list = items.map(escHtml).join(', ');
      return `<table><tbody>${row('list', `[${list}]`)}${row('tuple', `(${list}${items.length === 1 ? ',' : ''})`)}${row('set', uniq.length ? `{${uniq.map(escHtml).join(', ')}}` : 'set()')}${row('dict (counts)', `{${counts.join(', ')}}`)}</tbody></table>`
        + stats([['Worst-case comparisons: list or tuple', v.n.toLocaleString('en')], ['Typical comparisons: set or dict', 'about 1']])
        + '<p>Sets have no order; the order shown is only for reading.</p>';
    },
  };
  W.lambdasort = {
    title: 'Try it: change the lambda',
    controls: [select('k', 'sorted(parts, key=…)', [['name', 'lambda p: p[0]'], ['hours', 'lambda p: p[1]'], ['desc', 'lambda p: -p[1]'], ['len', 'lambda p: len(p[0])']], 'hours')],
    draw: (v) => {
      const parts = [['pump', 4200], ['fan', 1500], ['seal', 2600], ['bearing', 3100]];
      const key = { name: (p) => p[0], hours: (p) => p[1], desc: (p) => -p[1], len: (p) => p[0].length }[v.k];
      const sorted = [...parts].sort((a, b) => (key(a) > key(b) ? 1 : key(a) < key(b) ? -1 : 0));
      return `<table><thead><tr><th>Part</th><th>Hours</th><th>Key returned</th></tr></thead><tbody>${sorted.map((p) => `<tr><td>${p[0]}</td><td>${p[1]}</td><td><code>${key(p)}</code></td></tr>`).join('')}</tbody></table>`;
    },
  };
  const SHAPES = ['()', '(3,)', '(4,)', '(1, 3)', '(3, 1)', '(4, 1)', '(4, 3)', '(2, 1, 3)', '(2, 4, 1)'].map((s) => [s, s === '()' ? 'scalar ()' : s]);
  W.broadcast = {
    title: 'Try it: will these shapes broadcast?',
    controls: [select('a', 'Shape of A', SHAPES, '(4, 3)'), select('b', 'Shape of B', SHAPES, '(3,)')],
    draw: (v) => {
      const dims = (s) => s.match(/\d+/g)?.map(Number) || [];
      const a = dims(v.a), b = dims(v.b), n = max(a.length, b.length);
      const pad = (x) => Array(n - x.length).fill(null).concat(x);
      const pa = pad(a), pb = pad(b);
      const out = pa.map((x, i) => { const p = x ?? 1, q = pb[i] ?? 1; return p === q || q === 1 ? p : p === 1 ? q : null; });
      const ok = out.every((x) => x !== null);
      const cells = (list) => list.map((x) => `<td>${x ?? '–'}</td>`).join('');
      return (n ? `<table><tbody><tr><th scope="row">A</th>${cells(pa)}</tr><tr><th scope="row">B</th>${cells(pb)}</tr><tr><th scope="row">Result</th>${out.map((x) => `<td>${x ?? '✗'}</td>`).join('')}</tr></tbody></table>` : '')
        + stats([['A + B', ok ? `shape (${out.join(', ')}${out.length === 1 ? ',' : ''})` : 'ValueError: cannot broadcast']]);
    },
  };
  W.outliers = {
    title: 'Try it: move the suspect value',
    controls: [range('x', 'Suspect value', 0, 100, 1, 95), range('n', 'Copies of the suspect', 1, 4, 1, 1), select('m', 'Rule', [['z', 'z-score > 3'], ['iqr', 'IQR fences (1.5)'], ['mod', 'Modified z > 3.5']])],
    draw: (v) => {
      const data = [10, 12, 11, 13, 12, 11, 10, 12, 13, ...Array(v.n).fill(v.x)];
      const q = (arr, p) => { const s = [...arr].sort((a, b) => a - b), h = (s.length - 1) * p, l = Math.floor(h); return s[l] + (h - l) * (s[Math.ceil(h)] - s[l]); };
      const mean = data.reduce((a, x) => a + x, 0) / data.length, sd = sqrt(data.reduce((a, x) => a + (x - mean) ** 2, 0) / (data.length - 1));
      const med = q(data, 0.5), mad = q(data.map((x) => Math.abs(x - med)), 0.5), q1 = q(data, 0.25), q3 = q(data, 0.75), iqr = q3 - q1;
      const bad = { z: (x) => Math.abs(x - mean) / sd > 3, iqr: (x) => x < q1 - 1.5 * iqr || x > q3 + 1.5 * iqr, mod: (x) => mad > 0 && (0.6745 * Math.abs(x - med)) / mad > 3.5 }[v.m];
      const seen = {};
      const dots = data.map((x) => { seen[x] = (seen[x] || 0) + 1; return `<circle cx="${20 + x * 6.2}" cy="${70 - (seen[x] - 1) * 11}" r="5" fill="${bad(x) ? '#b4532a' : '#1d5b74'}"/>`; }).join('');
      return `<svg viewBox="0 0 660 100" role="img" aria-label="Dot plot of the data; flagged points in orange"><path class="axis" d="M20 80H640"/>${[0, 25, 50, 75, 100].map((t) => `<text x="${20 + t * 6.2}" y="95" text-anchor="middle">${t}</text>`).join('')}${dots}</svg>`
        + stats([['Flagged', data.filter(bad).length], ['z of the suspect', fix((v.x - mean) / sd, 2)], ['Mean / median', `${fix(mean, 1)} / ${fix(med, 1)}`]]);
    },
  };
  W.correlation = {
    title: 'Try it: shape, noise and units',
    controls: [select('s', 'Relationship', [['lin', 'linear'], ['sq', 'U-shaped'], ['exp', 'curved but rising']]), range('m', 'Slope or strength', -3, 3, 0.1, 1.5), range('e', 'Noise', 0, 10, 0.5, 2), select('u', 'Units of x', [['1', 'hours'], ['60', 'minutes']])],
    draw: (v) => {
      let seed = 11;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const pts = Array.from({ length: 80 }, (_, i) => {
        const x = -4 + (8 * i) / 79, noise = sqrt(-2 * log(rnd())) * Math.cos(2 * PI * rnd()) * v.e;
        const base = v.s === 'lin' ? x : v.s === 'sq' ? (x * x) / 2 - 2.7 : exp(x / 1.5) - 2;
        return [(x + 4) * +v.u, v.m * base + noise];
      });
      const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
      const cov = (a, b) => { const ma = mean(a), mb = mean(b); return a.reduce((s, x, i) => s + (x - ma) * (b[i] - mb), 0) / (a.length - 1); };
      const corr = (a, b) => cov(a, b) / sqrt(cov(a, a) * cov(b, b) || 1);
      const rank = (a) => { const s = [...a].sort((p, q) => p - q); return a.map((x) => (s.indexOf(x) + s.lastIndexOf(x)) / 2); };
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), lo = min(...ys), span = max(...ys) - lo || 1;
      const dots = pts.map((p) => `<circle cx="${20 + (p[0] / (8 * +v.u)) * 620}" cy="${200 - ((p[1] - lo) / span) * 180}" r="3.5" fill="#1d5b74"/>`).join('');
      return `<svg viewBox="0 0 660 215" role="img" aria-label="Scatter plot of y against x"><path class="axis" d="M20 10V205H645"/>${dots}</svg>`
        + stats([['Covariance', fix(cov(xs, ys), 2)], ['Pearson r', fix(corr(xs, ys), 3)], ['Spearman rank', fix(corr(rank(xs), rank(ys)), 3)]]);
    },
  };
  W.applymap = {
    title: 'Try it: how the cost grows with rows',
    controls: [range('p', 'Rows = 10^p', 1, 7, 1, 6)],
    draw: (v) => {
      const n = 10 ** v.p, t = (ms) => (ms >= 1000 ? fix(ms / 1000, 1) + ' s' : ms >= 1 ? fix(ms, 0) + ' ms' : 'under 1 ms');
      const map = (n * 210) / 1e6, vec = (n * 5) / 1e6;
      return bars([['map / apply', map, t(map), true], ['vectorised', vec, t(vec)]], map)
        + stats([['Rows', n.toLocaleString('en')], ['Python calls with map or apply', n.toLocaleString('en')]])
        + '<p>Estimated by scaling the one-million-row measurement in a straight line. Small inputs carry a fixed overhead that this ignores.</p>';
    },
  };

  // ── projects, allocation, software, C and hardware ────────────
  W.pitch = {
    title: 'Try it: check your two-minute answer',
    controls: [['context', 'Context', 20], ['role', 'Your role', 15], ['problem', 'The problem', 20], ['method', 'Method and why', 40], ['result', 'A measured result', 15], ['reflect', 'Limits and lessons', 10]].map(([k, l]) => check(k, l, k === 'context' || k === 'method')),
    draw: (v) => {
      const parts = [['context', 'Context', 20], ['role', 'Your role', 15], ['problem', 'The problem', 20], ['method', 'Method and why', 40], ['result', 'A measured result', 15], ['reflect', 'Limits and lessons', 10]];
      const secs = parts.reduce((a, [k, , s]) => a + (v[k] ? s : 0), 0), missing = parts.filter(([k]) => !v[k]).map((p) => p[1]);
      return bars([['Time covered', secs, `${secs} of 120 s`]], 120) + stats([['Still missing', missing.join(', ') || 'nothing: now practise it aloud']]);
    },
  };
  W.allocation = {
    title: 'Try it: allocate a system target',
    controls: [range('R', 'System reliability target', 0.8, 0.999, 0.001, 0.95), range('a', 'Drive: difficulty', 1, 10, 1, 8), range('b', 'Sensing: difficulty', 1, 10, 1, 5), range('c', 'Power: difficulty', 1, 10, 1, 3), select('m', 'Method', [['w', 'Weighted by difficulty'], ['e', 'Equal']])],
    draw: (v) => {
      const d = [['Drive', v.a], ['Sensing', v.b], ['Power', v.c]], total = d.reduce((s, x) => s + x[1], 0);
      const alloc = d.map(([n, x]) => [n, v.R ** (v.m === 'e' ? 1 / 3 : x / total)]);
      return `<table><thead><tr><th>Subsystem</th><th>Allocated reliability</th><th>Allowed unreliability</th></tr></thead><tbody>${alloc.map(([n, r]) => `<tr><th scope="row">${n}</th><td>${fix(r, 4)}</td><td>${pct(1 - r, 2)}</td></tr>`).join('')}</tbody></table>`
        + stats([['Product of allocations', fix(alloc.reduce((s, x) => s * x[1], 1), 4)]]);
    },
  };
  W.gammaupdate = {
    title: 'Try it: update a failure rate',
    controls: [range('a', 'Prior failures a', 1, 10, 1, 2), range('b', 'Prior hours b', 1000, 100000, 1000, 10000), range('r', 'Test failures r', 0, 10, 1, 1), range('T', 'Test hours T', 0, 100000, 1000, 20000)],
    draw: (v) => {
      const dens = (a, b) => (x) => { const u = x * 1e-4; let f = 1; for (let i = 1; i < a; i++) f *= i; return u >= 0 ? (b ** a * u ** (a - 1) * exp(-b * u)) / f * 1e-4 : 0; };
      const pa = v.a + v.r, pb = v.b + v.T;
      const x1 = max((v.a + 3 * sqrt(v.a)) / v.b, (pa + 3 * sqrt(pa)) / pb) / 1e-4;
      return chart([{ f: dens(v.a, v.b), name: 'prior' }, { f: dens(pa, pb), name: 'posterior' }], { x1, xlabel: 'failure rate (× 0.0001 per hour)', label: 'Prior and posterior density of the failure rate' })
        + stats([['Prior mean (per hour)', (v.a / v.b).toExponential(2)], ['Posterior mean', (pa / pb).toExponential(2)], ['Survive 1,000 h', pct((pb / (pb + 1000)) ** pa)]]);
    },
  };
  W.coolant = {
    title: 'Try it: the coolant system block diagram',
    controls: [range('ps', 'Power supply', 0.8, 0.999, 0.001, 0.98), range('pu', 'Each pump', 0.5, 0.999, 0.001, 0.9), select('n', 'Pumps fitted (one needed)', [['1', '1'], ['2', '2'], ['3', '3']], '2'), range('se', 'Each sensor (2 of 3)', 0.5, 0.999, 0.001, 0.95), range('co', 'Controller', 0.8, 0.999, 0.001, 0.99), range('hx', 'Heat exchanger', 0.8, 0.999, 0.001, 0.97)],
    draw: (v) => {
      const blocks = [['Power supply', v.ps], ['Pumps', 1 - (1 - v.pu) ** +v.n], ['Sensors', 3 * v.se ** 2 - 2 * v.se ** 3], ['Controller', v.co], ['Heat exchanger', v.hx]];
      const worst = max(...blocks.map((b) => 1 - b[1]));
      return bars(blocks.map(([n, r]) => [n, 1 - r, `R = ${fix(r, 4)}`, 1 - r === worst]), worst)
        + stats([['System reliability', fix(blocks.reduce((s, b) => s * b[1], 1), 4)], ['Weakest block', blocks.find((b) => 1 - b[1] === worst)[0]]]);
    },
  };
  W.growth = {
    title: 'Try it: software reliability growth',
    controls: [range('a', 'Total expected faults a', 10, 300, 5, 100), range('b', 'Detection rate b (per hour)', 0.001, 0.05, 0.001, 0.01), range('t', 'Test time so far (hours)', 0, 600, 10, 300), range('x', 'Mission length (hours)', 1, 50, 1, 10)],
    draw: (v) => {
      const mu = (t) => v.a * (1 - exp(-v.b * t)), rest = v.a - mu(v.t);
      return chart([{ f: mu, name: 'failures found' }, { f: () => v.a, name: 'total a' }], { x1: 600, y1: v.a * 1.1, xlabel: 'test hours', label: 'Cumulative failures against test time', mark: [v.t, mu(v.t)] })
        + stats([['Faults remaining (expected)', fix(rest, 1)], ['Failure intensity now', `${fix(v.b * rest, 3)} per hour`], ['No failure in the mission', pct(exp(-(mu(v.t + v.x) - mu(v.t))))]]);
    },
  };
  W.padding = {
    title: 'Try it: member order and padding',
    controls: [['m1', 'First member', '1'], ['m2', 'Second member', '4'], ['m3', 'Third member', '1'], ['m4', 'Fourth member', '2']].map(([k, l, v]) => select(k, l, [['1', 'char (1 byte)'], ['2', 'short (2)'], ['4', 'int (4)'], ['8', 'double (8)']], v)),
    draw: (v) => {
      const sizes = [v.m1, v.m2, v.m3, v.m4].map(Number), cells = [];
      sizes.forEach((s, i) => { while (cells.length % s) cells.push('·'); for (let j = 0; j < s; j++) cells.push(i + 1); });
      while (cells.length % max(...sizes)) cells.push('·');
      const used = sizes.reduce((a, b) => a + b, 0);
      return `<div class="qw-bits">${cells.map((c, i) => `<span class="${c === '·' ? '' : 'on'}"><small>${i}</small>${c}</span>`).join('')}</div>`
        + stats([['sizeof', `${cells.length} bytes`], ['Padding', `${cells.length - used} bytes`]]) + '<p>Numbers show which member owns each byte; dots are padding. Assumes each type is aligned to its own size, as on common 64-bit machines.</p>';
    },
  };
  W.uart = {
    title: 'Try it: build a UART frame',
    controls: [range('d', 'Data byte', 0, 255, 1, 65), select('p', 'Parity', [['N', 'none'], ['E', 'even'], ['O', 'odd']]), select('s', 'Stop bits', [['1', '1'], ['2', '2']]), select('b', 'Baud', [['9600', '9600'], ['115200', '115200'], ['921600', '921600']], '115200')],
    draw: (v) => {
      const data = Array.from({ length: 8 }, (_, i) => (v.d >> i) & 1), ones = data.reduce((a, x) => a + x, 0);
      const bits = [['idle', 1], ['start', 0], ...data.map((x, i) => ['D' + i, x])];
      if (v.p !== 'N') bits.push(['par', v.p === 'E' ? ones % 2 : 1 - (ones % 2)]);
      for (let i = 0; i < +v.s; i++) bits.push(['stop', 1]);
      const w = 640 / bits.length, y = (x) => (x ? 20 : 70);
      let d = `M10 ${y(1)}`;
      bits.forEach(([, x], i) => { d += `V${y(x)}H${10 + (i + 1) * w}`; });
      const n = bits.length - 1, us = (n / +v.b) * 1e6;
      return `<svg viewBox="0 0 660 112" role="img" aria-label="UART signal level for each bit of the frame"><path d="${d}" fill="none" stroke="#1d5b74" stroke-width="2.5"/>${bits.map(([l, x], i) => `<text x="${10 + (i + 0.5) * w}" y="90" text-anchor="middle">${l}</text><text x="${10 + (i + 0.5) * w}" y="106" text-anchor="middle">${x}</text>`).join('')}</svg>`
        + stats([['Byte', `0x${v.d.toString(16).padStart(2, '0').toUpperCase()}`], ['Bits per frame', n], ['Time per frame', fix(us, 1) + ' µs'], ['Bytes per second', Math.floor(+v.b / n).toLocaleString('en')]]);
    },
  };
  W.gates = {
    title: 'Try it: a gate as logic and as failure probability',
    controls: [select('g', 'Gate', [['AND', 'AND'], ['OR', 'OR'], ['NAND', 'NAND'], ['NOR', 'NOR'], ['XOR', 'XOR']]), check('a', 'Input A is true', true), check('b', 'Input B is true', false), range('p', 'P(failure A)', 0, 1, 0.01, 0.1), range('q', 'P(failure B)', 0, 1, 0.01, 0.2)],
    draw: (v) => {
      const logic = { AND: (a, b) => a && b, OR: (a, b) => a || b, NAND: (a, b) => !(a && b), NOR: (a, b) => !(a || b), XOR: (a, b) => a !== b }[v.g];
      // probability the gate output is true: add up the four input combinations
      const P = [[true, true], [true, false], [false, true], [false, false]].reduce((s, [a, b]) => s + (logic(a, b) ? (a ? v.p : 1 - v.p) * (b ? v.q : 1 - v.q) : 0), 0);
      return stats([['Logic output', logic(v.a, v.b) ? '1 (true)' : '0 (false)'], ['P(output event), independent inputs', fix(P, 4)], ['Fault tree use', v.g === 'AND' ? 'All inputs must fail' : v.g === 'OR' ? 'Any input failing is enough' : v.g === 'XOR' ? 'Exactly one (rare in practice)' : 'Unusual: inverting gates are avoided']]);
    },
  };

  // ── flight system case studies ────────────────────────────────
  W.droop = {
    title: 'Try it: will the servo current reset the computer?',
    controls: [range('i', 'Servo current step (A)', 0.5, 6, 0.5, 3), range('r', 'Shared supply resistance (Ω)', 0.02, 0.5, 0.02, 0.2), range('c', 'Hold-up capacitance (µF)', 100, 20000, 100, 500), range('t', 'Current pulse length (ms)', 0.5, 20, 0.5, 5), check('sep', 'Servo on its own supply', false)],
    draw: (v) => {
      const drop = v.sep ? 0 : v.i * v.r, rc = v.r * v.c * 1e-3; // ms
      const volt = (t) => { const s = t - 2; if (s < 0) return 5; return s <= v.t ? 5 - drop * (1 - exp(-s / rc)) : 5 - drop * (1 - exp(-v.t / rc)) * exp(-(s - v.t) / rc); };
      const low = volt(2 + v.t);
      return chart([{ f: volt, name: 'computer rail (V)' }, { f: () => 4.5, name: 'reset threshold' }], { x1: 30, y1: 5.5, xlabel: 'milliseconds', label: 'Supply voltage during a servo current pulse' })
        + stats([['Lowest voltage', fix(low, 2) + ' V'], ['Result', low < 4.5 ? 'Computer resets' : 'Stays up']]) + '<p>A simple resistance and capacitance model. Wiring inductance and regulator behaviour are left out.</p>';
    },
  };
  W.stale = {
    title: 'Try it: load the processor and watch data age',
    controls: [range('e', 'Estimator run time, typical (ms)', 1, 9, 0.5, 4), range('j', 'Extra run time under load, up to (ms)', 0, 6, 0.5, 3), range('s', 'Control task reads at (ms into a 10 ms period)', 2, 9.5, 0.5, 6), check('chk', 'Reject data older than the current cycle', false)],
    draw: (v) => {
      let seed = 5, stale = 0;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const cells = Array.from({ length: 200 }, () => { const late = v.e + v.j * rnd() > v.s; stale += late; return late; });
      const color = (late) => (!late ? '#1d5b74' : v.chk ? '#d9b44a' : '#b4532a');
      return `<svg viewBox="0 0 600 100" role="img" aria-label="200 control cycles coloured by data freshness">${cells.map((late, i) => `<rect x="${(i % 40) * 15}" y="${Math.floor(i / 40) * 20}" width="13" height="17" fill="${color(late)}"/>`).join('')}</svg>`
        + '<p class="qw-key"><span style="--k:#1d5b74">fresh data used</span><span style="--k:#d9b44a">stale, rejected</span><span style="--k:#b4532a">stale, sent to servo</span></p>'
        + stats([['Late cycles', `${stale} of 200`], ['Stale commands reaching the servo', v.chk ? 0 : stale], ['What the check does', v.chk ? 'Holds the last command and counts the event' : 'Nothing: the check is off']]);
    },
  };
  W.avchain = {
    title: 'Try it: meet the flight requirement',
    controls: [range('a', 'Inertial unit (FIT)', 0, 400, 10, 180), range('b', 'Sensor interface (FIT)', 0, 400, 10, 90), range('c', 'Flight computer (FIT)', 0, 400, 10, 220), range('d', 'Servo drive (FIT)', 0, 400, 10, 260), range('p', 'Power supply (FIT)', 0, 400, 10, 120), range('h', 'Flight time (hours)', 0.5, 10, 0.5, 2), check('dc', 'Second flight computer', false), check('dp', 'Second power supply', false), range('beta', 'Common cause share β', 0, 0.2, 0.01, 0)],
    draw: (v) => {
      const F = (fit) => -Math.expm1(-fit * 1e-9 * v.h);
      const pair = (fit, on) => (on ? F(fit * (1 - v.beta)) ** 2 + F(fit * v.beta) : F(fit));
      const blocks = [['Inertial unit', F(v.a)], ['Sensor interface', F(v.b)], ['Flight computer', pair(v.c, v.dc)], ['Servo drive', F(v.d)], ['Power supply', pair(v.p, v.dp)]];
      const q = 1 - blocks.reduce((s, b) => s * (1 - b[1]), 1), top = max(...blocks.map((b) => b[1]), 1e-30);
      return bars(blocks.map(([n, x]) => [n, x, x.toExponential(1), x === top]), top)
        + stats([['Failure probability', q.toExponential(3)], ['Reliability', (1 - q).toFixed(8)], ['Requirement R ≥ 0.999999', q <= 1e-6 ? 'Met' : 'Not met']]);
    },
  };
  W.hil = {
    title: 'Try it: inject a fault and see which monitor notices',
    controls: [select('f', 'Injected fault', [['none', 'none'], ['bias', 'sensor reads 10 m high'], ['late', 'sensor data 1.5 s late'], ['gain', 'servo delivers 40% of command'], ['model', 'vehicle model has an extra 1.5 m/s² sink']])],
    draw: (v) => {
      const dt = 0.05, hs = [], hist = [];
      let h = 0, w = 0, sensor = 0, actuator = 0, model = 0;
      for (let k = 0; k <= 800; k++) {
        hist.push([h, w]);
        const [hm0, wm] = v.f === 'late' ? hist[Math.max(0, k - 30)] : [h, w];
        const hm = hm0 + (v.f === 'bias' ? 10 : 0);
        const cmd = max(-5, min(5, 0.4 * (100 - hm) - 1.2 * wm));
        const applied = v.f === 'gain' ? 0.4 * cmd : cmd;
        const extra = v.f === 'model' ? -1.5 : 0;
        hs.push(h);
        // each monitor compares the two sides of one boundary
        sensor = max(sensor, Math.abs(hm - h)); actuator = max(actuator, Math.abs(applied - cmd)); model = max(model, Math.abs(extra));
        w += dt * (applied - 0.2 * w + extra); h += dt * w;
      }
      const flag = (x, limit) => (x > limit ? '⚠ differs' : 'agrees');
      return chart([{ f: (t) => hs[Math.round(t / dt)], name: 'height (m)' }, { f: () => 100, name: 'target' }], { x1: 40, y1: 160, xlabel: 'seconds', label: 'Height against time with the injected fault' })
        + stats([['Messages delivered', 'yes'], ['Command within ±5', 'yes'], ['Sensor vs true state', flag(sensor, 2)], ['Command vs servo output', flag(actuator, 0.5)], ['Vehicle model vs reference', flag(model, 0.5)]])
        + '<p>The first two checks pass for every fault. The last three need an independent reference at each boundary.</p>';
    },
  };
  W.evidence = {
    title: 'Try it: how much does a test prove?',
    controls: [range('l', 'Predicted rate, the prior (FIT)', 100, 3000, 100, 800), range('n', 'Units tested', 1, 200, 1, 20), range('t', 'Hours each', 100, 5000, 100, 1000), range('af', 'Acceleration factor', 1, 50, 1, 10), range('r', 'Relevant failures', 0, 5, 1, 0)],
    draw: (v) => {
      // Gamma prior worth one failure; posterior shape 1 + r
      const shape = 1 + v.r, hours = 1e9 / v.l + v.n * v.t * v.af;
      const cdf = (x) => { let term = 1, sum = 1; for (let k = 1; k < shape; k++) { term *= x / k; sum += term; } return 1 - exp(-x) * sum; };
      let lo = 0, hi = 60;
      for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (cdf(mid) < 0.9) lo = mid; else hi = mid; }
      const fit = (x) => Math.round((x / hours) * 1e9).toLocaleString('en') + ' FIT';
      return stats([['Equivalent test hours', (v.n * v.t * v.af).toLocaleString('en')], ['Posterior mean rate', fit(shape)], ['90% upper bound', fit(lo)]]);
    },
  };

  // ── project-based questions ───────────────────────────────────
  const rng = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = (r) => sqrt(-2 * log(r())) * Math.cos(2 * PI * r());
  const tbl = (head, rows) => `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const grid = (flags, hot, label) => `<svg viewBox="0 0 600 ${Math.ceil(flags.length / 40) * 17}" role="img" aria-label="${label}">${flags.map((f, i) => `<rect x="${(i % 40) * 15}" y="${Math.floor(i / 40) * 17}" width="13" height="15" fill="${f ? hot : '#1d5b74'}"/>`).join('')}</svg>`;

  W.pfmea = {
    title: 'Try it: rate a failure and rank it',
    controls: [range('s', 'Severity', 1, 10, 1, 9), range('o', 'Occurrence', 1, 10, 1, 3), range('d', 'Detection (10 = cannot detect)', 1, 10, 1, 4)],
    draw: (v) => stats([['RPN = S × O × D', v.s * v.o * v.d], ['What to do', v.s >= 9 ? 'Act on severity, whatever the RPN' : v.s * v.o >= 40 ? 'Reduce cause or effect' : v.d >= 7 ? 'Improve detection' : 'Monitor']])
      + '<p>A teaching rule. The AIAG &amp; VDA Action Priority uses its own published table.</p>',
  };
  W.riskmatrix = {
    title: 'Try it: place a hazard on the risk matrix',
    controls: [select('s', 'Severity', [['0', 'Catastrophic'], ['1', 'Critical'], ['2', 'Marginal'], ['3', 'Negligible']]), select('p', 'Probability', [['0', 'A Frequent'], ['1', 'B Probable'], ['2', 'C Occasional'], ['3', 'D Remote'], ['4', 'E Improbable']], '2')],
    draw: (v) => {
      const m = ['HHSM', 'HHSM', 'HSML', 'SMML', 'MMML'], name = { H: 'High', S: 'Serious', M: 'Medium', L: 'Low' };
      return tbl(['Probability', 'Catastrophic', 'Critical', 'Marginal', 'Negligible'], m.map((row, i) => ['ABCDE'[i], ...[...row].map((c, j) => (+v.p === i && +v.s === j ? `<mark>${name[c]}</mark>` : name[c]))]))
        + stats([['Risk level', name[m[+v.p][+v.s]]]]);
    },
  };
  W.hazop = {
    title: 'Try it: apply a guideword',
    controls: [select('n', 'Node', [['flow', 'coolant line: flow'], ['msg', 'order feed: messages']]), select('g', 'Guideword', [['No', 'No'], ['More', 'More'], ['Less', 'Less'], ['Reverse', 'Reverse'], ['Late', 'Late']])],
    draw: (v) => {
      const d = {
        flow: { No: ['Pump stopped or valve shut', 'Overheating', 'Low flow alarm'], More: ['Control valve stuck open', 'Erosion, overcooling', 'Flow limiter'], Less: ['Blocked filter or leak', 'Slow temperature rise', 'Temperature trip'], Reverse: ['Check valve failed', 'Contamination upstream', 'Non-return valve'], Late: ['Slow pump start', 'Short overheat at start', 'Start interlock'] },
        msg: { No: ['Link or publisher down', 'Decisions on old data', 'Heartbeat timeout'], More: ['Burst or retry storm', 'Queue overflow', 'Rate limit'], Less: ['Dropped packets', 'Wrong view of the book', 'Sequence gap check'], Reverse: ['Acknowledged before stored', 'Loss after confirmation', 'Commit then acknowledge'], Late: ['Congestion or long pause', 'Stale prices used', 'Age check'] },
      }[v.n][v.g];
      return stats([['Deviation', `${v.g} ${v.n === 'flow' ? 'flow' : 'messages'}`], ['Possible cause', d[0]], ['Consequence', d[1]], ['Safeguard', d[2]]]);
    },
  };
  W.eventtree = {
    title: 'Try it: change the barriers',
    controls: [range('f', 'Cooling losses per year', 0.01, 1, 0.01, 0.02), range('a', 'Standby starts (probability)', 0, 1, 0.01, 0.95), range('b', 'Load shed works (probability)', 0, 1, 0.01, 0.9)],
    draw: (v) => {
      const rows = [['No damage', v.f * v.a], ['Controlled outage', v.f * (1 - v.a) * v.b], ['Equipment damage', v.f * (1 - v.a) * (1 - v.b)]];
      return bars(rows.map(([n, x], i) => [n, x, fix(x, 5) + ' /yr', i === 2]), v.f) + stats([['Damage once in', rows[2][1] > 0 ? Math.round(1 / rows[2][1]).toLocaleString('en') + ' years' : 'never, in this model']]);
    },
  };
  W.montecarlo = {
    title: 'Try it: stress against strength',
    controls: [range('s', 'Mean strength', 40, 90, 1, 60), range('ss', 'Strength spread σ', 1, 15, 1, 5), range('l', 'Mean stress', 20, 70, 1, 40), range('sl', 'Stress spread σ', 1, 15, 1, 6), select('n', 'Samples', [['100', '100'], ['1000', '1,000'], ['20000', '20,000']], '1000')],
    draw: (v) => {
      const r = rng(11), n = +v.n;
      let fail = 0;
      for (let i = 0; i < n; i++) if (v.l + v.sl * gauss(r) > v.s + v.ss * gauss(r)) fail++;
      return chart([{ f: (x) => npdf(x, v.l, v.sl), name: 'stress' }, { f: (x) => npdf(x, v.s, v.ss), name: 'strength' }], { x0: 0, x1: 120, xlabel: 'load units', label: 'Stress and strength densities' })
        + stats([['Simulated reliability', pct(1 - fail / n, 2)], ['Exact reliability', pct(Phi((v.s - v.l) / sqrt(v.ss ** 2 + v.sl ** 2)), 2)], ['Failures sampled', fail]]);
    },
  };
  W.spc = {
    title: 'Try it: shift the process and watch the chart',
    controls: [range('shift', 'Mean shift after sample 15 (σ of a part)', 0, 3, 0.25, 1), range('seed', 'New set of samples', 1, 30, 1, 3)],
    draw: (v) => {
      const r = rng(v.seed * 97), mu = 10.002, s = 0.0086, se = s / sqrt(5), pts = [];
      for (let i = 0; i < 30; i++) pts.push(mu + (i >= 15 ? v.shift * s : 0) + se * gauss(r));
      const X = (i) => 15 + i * 19.6, Y = (y) => 90 - ((y - mu) / se) * 12;
      const out = pts.map((p) => Math.abs(p - mu) > 3 * se);
      let run = 0, side = 0, runAt = 0;
      pts.forEach((p, i) => { const k = Math.sign(p - mu); run = k === side ? run + 1 : 1; side = k; if (run >= 8 && !runAt) runAt = i + 1; });
      const line = (y, dash) => `<path d="M10 ${Y(y)}H590" stroke="#b4532a" stroke-dasharray="${dash}" fill="none"/>`;
      return `<svg viewBox="0 0 600 180" role="img" aria-label="X bar control chart">${line(mu + 3 * se, '6 4')}${line(mu - 3 * se, '6 4')}${line(mu, '')}<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${X(i)} ${max(4, min(176, Y(p))).toFixed(1)}`).join('')}" fill="none" stroke="#1d5b74" stroke-width="2"/>${pts.map((p, i) => `<circle cx="${X(i)}" cy="${max(4, min(176, Y(p))).toFixed(1)}" r="4" fill="${out[i] ? '#b4532a' : '#1d5b74'}"/>`).join('')}</svg>`
        + stats([['Points outside limits', out.filter(Boolean).length], ['First outside at sample', out.indexOf(true) < 0 ? 'none' : out.indexOf(true) + 1], ['8 in a row on one side by', runAt || 'not seen']]);
    },
  };
  W.capability = {
    title: 'Try it: centre and tighten the process',
    controls: [range('m', 'Process mean (mm)', 9.95, 10.05, 0.005, 10.01), range('s', 'Process σ (mm)', 0.005, 0.04, 0.001, 0.015), range('t', 'Tolerance ± (mm)', 0.02, 0.1, 0.005, 0.06)],
    draw: (v) => {
      const hi = 10 + v.t, lo = 10 - v.t, ppm = 1e6 * (1 - Phi((hi - v.m) / v.s) + Phi((lo - v.m) / v.s));
      const cpk = min(hi - v.m, v.m - lo) / (3 * v.s);
      return chart([{ f: (x) => npdf(x, v.m, v.s), name: 'process' }, { f: (x) => (Math.abs(x - 10) > v.t ? npdf(x, v.m, v.s) : 0), name: 'out of tolerance' }], { x0: 9.88, x1: 10.12, xlabel: 'diameter (mm)', label: 'Process distribution against tolerance' })
        + stats([['Cp', fix((2 * v.t) / (6 * v.s), 2)], ['Cpk', fix(cpk, 2)], ['Out of tolerance', Math.round(ppm).toLocaleString('en') + ' ppm'], ['Verdict', cpk >= 1.33 ? 'Capable' : cpk >= 1 ? 'Marginal' : 'Not capable']]);
    },
  };
  W.hypothesis = {
    title: 'Try it: when is a difference significant?',
    controls: [range('d', 'Observed difference from 50', 0, 2, 0.05, 0.6), range('s', 'Sample std. dev.', 0.2, 3, 0.1, 1), range('n', 'Sample size', 4, 100, 1, 16)],
    draw: (v) => {
      const df = v.n - 1, t = v.d / (v.s / sqrt(v.n));
      const f = (x) => (1 + (x * x) / df) ** (-(df + 1) / 2);
      const area = (a, b) => { let sum = 0; const h = (b - a) / 2000; for (let i = 0; i < 2000; i++) sum += f(a + (i + 0.5) * h) * h; return sum; };
      const whole = 2 * area(0, 60), p = max(0, 1 - (2 * area(0, min(t, 60))) / whole);
      return stats([['t statistic', fix(t, 2)], ['Degrees of freedom', df], ['Two-sided p-value', p < 0.001 ? '< 0.001' : fix(p, 3)], ['At 5% level', p < 0.05 ? 'Reject the null' : 'Not enough evidence']]);
    },
  };
  W.snratio = {
    title: 'Try it: which setting is more robust?',
    controls: [range('ma', 'Setting A mean', 5, 20, 0.5, 10), range('sa', 'Setting A spread', 0.2, 4, 0.1, 2), range('mb', 'Setting B mean', 5, 20, 0.5, 9), range('sb', 'Setting B spread', 0.2, 4, 0.1, 0.8)],
    draw: (v) => {
      const a = 10 * log((v.ma / v.sa) ** 2) / log(10), b = 10 * log((v.mb / v.sb) ** 2) / log(10);
      return bars([['A', max(0, a), fix(a, 1) + ' dB', a >= b], ['B', max(0, b), fix(b, 1) + ' dB', b > a]], max(a, b, 1))
        + stats([['More robust (nominal is best)', a >= b ? 'Setting A' : 'Setting B']]) + '<p>Pick the higher S/N first, then move the mean to target with another factor.</p>';
    },
  };
  W.crow = {
    title: 'Try it: fit the growth model to failure times',
    controls: [{ k: 'times', l: 'Failure times (hours, comma separated)', text: true, v: '15,40,90,170,300,520,800,1250', max: 80 }, range('T', 'Test stopped at (hours)', 500, 5000, 100, 2000)],
    draw: (v) => {
      const t = v.times.split(',').map(Number).filter((x) => x > 0 && x < v.T);
      if (t.length < 2) return '<p>Enter at least two failure times, each before the end of the test.</p>';
      const n = t.length, beta = n / t.reduce((s, x) => s + log(v.T / x), 0), lam = n / v.T ** beta;
      const sorted = [...t].sort((a, b) => a - b);
      return chart([{ f: (x) => sorted.filter((y) => y <= x).length, name: 'observed failures' }, { f: (x) => lam * x ** beta, name: 'fitted model' }], { x1: v.T, xlabel: 'test hours', label: 'Cumulative failures against time' })
        + stats([['Shape β', fix(beta, 2)], ['Trend', beta < 0.95 ? 'Improving' : beta > 1.05 ? 'Getting worse' : 'No clear change'], ['Cumulative MTBF', Math.round(v.T / n) + ' h'], ['Current MTBF', Math.round(v.T / (n * beta)) + ' h']]);
    },
  };
  W.microgrid = {
    title: 'Try it: size the solar panels and battery',
    controls: [range('pv', 'Panel capacity (kWp)', 500, 4000, 100, 2000), range('b', 'Usable battery (kWh)', 0, 20000, 500, 5000), range('d', 'Daily demand (kWh)', 3000, 10000, 100, 7100), range('c', 'Cloudy day chance', 0, 0.8, 0.05, 0.3)],
    draw: (v) => {
      const r = rng(23), days = 3650;
      let soc = v.b, short = 0, unmet = 0, gen = 0, cloudy = false;
      for (let i = 0; i < days; i++) {
        cloudy = r() < (cloudy ? min(0.9, v.c + 0.25) : v.c * 0.8); // cloudy days cluster
        const sun = v.pv * (cloudy ? 1.8 : 5) * (0.9 + 0.2 * r());
        gen += sun;
        soc = min(v.b, soc + sun - v.d);
        if (soc < 0) { short++; unmet -= soc; soc = 0; }
      }
      return stats([['Average generation per day', Math.round(gen / days).toLocaleString('en') + ' kWh'], ['Loss of load probability', pct(short / days, 2)], ['Short days per year', fix(short / 10, 1)], ['Energy not served per year', Math.round(unmet / 10).toLocaleString('en') + ' kWh']])
        + '<p>Ten simulated years with a made-up weather model and daily time steps.</p>';
    },
  };
  W.distfit = {
    title: 'Try it: fit a normal and a lognormal',
    controls: [select('src', 'Data actually comes from', [['logn', 'a skewed source (lognormal)'], ['norm', 'a symmetric source (normal)']]), range('n', 'Data points', 10, 500, 10, 50), range('seed', 'New sample', 1, 30, 1, 4)],
    draw: (v) => {
      const r = rng(v.seed * 131), xs = Array.from({ length: v.n }, () => (v.src === 'norm' ? max(0.1, 10 + 2 * gauss(r)) : exp(2.2 + 0.5 * gauss(r))));
      const fit = (ys) => { const m = ys.reduce((a, b) => a + b, 0) / ys.length; return [m, sqrt(ys.reduce((a, b) => a + (b - m) ** 2, 0) / ys.length)]; };
      const [m, s] = fit(xs), [lm, ls] = fit(xs.map(log));
      const ll = (pdf) => xs.reduce((a, x) => a + log(max(pdf(x), 1e-300)), 0);
      const nPdf = (x) => npdf(x, m, s), lPdf = (x) => (x > 0 ? npdf(log(x), lm, ls) / x : 0);
      const a = 4 - 2 * ll(nPdf), b = 4 - 2 * ll(lPdf);
      return chart([{ f: nPdf, name: 'normal fit' }, { f: lPdf, name: 'lognormal fit' }], { x1: 30, xlabel: 'value', label: 'Two fitted densities' })
        + stats([['AIC normal', fix(a, 1)], ['AIC lognormal', fix(b, 1)], ['Preferred', a < b ? 'Normal' : 'Lognormal']]);
    },
  };
  W.race = {
    title: 'Try it: two threads add to one counter',
    controls: [range('o', 'Chance the other thread interrupts mid-update', 0, 1, 0.05, 0.3), check('lock', 'Protect the update with a mutex', false)],
    draw: (v) => {
      const r = rng(7);
      let lost = 0;
      for (let i = 0; i < 1000; i++) if (r() < v.o && !v.lock) lost++;
      return stats([['Increments requested', '2,000'], ['Counter shows', (2000 - lost).toLocaleString('en')], ['Lost updates', lost]]) + '<p>Each update is read, add, write. Another thread reading between those steps overwrites one result. This is a simulation, not real threads.</p>';
    },
  };
  W.jitter = {
    title: 'Try it: mean against worst case',
    controls: [range('dis', 'Longest interrupts-off section (µs)', 0, 100, 5, 20), range('p', 'Chance of hitting it', 0, 0.2, 0.01, 0.02), range('base', 'Normal latency (µs)', 2, 20, 1, 5), range('lim', 'Requirement (µs)', 10, 100, 5, 25)],
    draw: (v) => {
      const r = rng(31), xs = Array.from({ length: 2000 }, () => v.base + r() * 2 + (r() < v.p ? r() * v.dis : 0)).sort((a, b) => a - b);
      const bins = Array.from({ length: 8 }, (_, i) => [i * 16, xs.filter((x) => (i === 7 ? x >= 112 : x >= i * 16 && x < (i + 1) * 16)).length]);
      const worst = xs[xs.length - 1];
      return bars(bins.map(([lo, n]) => [lo === 112 ? '112+ µs' : `${lo} to ${lo + 16} µs`, n, n, lo + 16 > v.lim && n > 0]), 2000)
        + stats([['Mean', fix(xs.reduce((a, b) => a + b, 0) / 2000, 1) + ' µs'], ['99th percentile', fix(xs[1979], 1) + ' µs'], ['Worst seen', fix(worst, 1) + ' µs'], ['Requirement', worst <= v.lim ? 'Met in this run' : 'Missed']]);
    },
  };
  W.quorum = {
    title: 'Try it: choose a quorum',
    controls: [range('n', 'Replicas N', 1, 9, 1, 3), range('w', 'Write quorum W', 1, 9, 1, 2), range('r', 'Read quorum R', 1, 9, 1, 2)],
    draw: (v) => {
      const w = min(v.w, v.n), r = min(v.r, v.n);
      return stats([['W and R used', `${w} and ${r}`], ['Reads see the latest write', w + r > v.n ? 'Yes, quorums overlap' : 'Not guaranteed'], ['Writes survive node losses', v.n - w], ['Reads survive node losses', v.n - r]]);
    },
  };
  W.errorbudget = {
    title: 'Try it: spend the error budget',
    controls: [select('slo', 'Objective', [['99', '99%'], ['99.5', '99.5%'], ['99.9', '99.9%'], ['99.99', '99.99%']], '99.9'), range('d', 'Outage so far this month (minutes)', 0, 120, 1, 15), range('day', 'Day of a 30 day window', 1, 30, 1, 10)],
    draw: (v) => {
      const budget = 30 * 24 * 60 * (1 - +v.slo / 100), used = v.d / budget, burn = used / (v.day / 30);
      return bars([['Budget used', used, pct(used, 0), used > 1], ['Month elapsed', v.day / 30, pct(v.day / 30, 0)]], 1)
        + stats([['Budget', fix(budget, 1) + ' min'], ['Burn rate', fix(burn, 1) + '×'], ['Decision', used > 1 ? 'Freeze risky releases' : burn > 1 ? 'Slow down and investigate' : 'Keep shipping']]);
    },
  };
  W.transit = {
    title: 'Try it: trade transfers for time',
    controls: [range('k', 'Transfers allowed', 0, 2, 1, 0), range('walk', 'Time to change vehicle (min)', 0, 15, 1, 3)],
    draw: (v) => {
      // vehicles leave every 10 min; [from, to, ride time, first departure]
      const lines = [['A', 'D', 45, 0], ['A', 'B', 10, 0], ['B', 'D', 22, 2], ['B', 'C', 6, 5], ['C', 'D', 7, 4]];
      let best = { A: 0 };
      for (let round = 0; round <= v.k; round++) {
        const next = { ...best };
        for (const [a, b, ride, first] of lines) {
          if (best[a] === undefined) continue;
          const ready = best[a] + (a === 'A' ? 0 : v.walk), dep = first + 10 * max(0, Math.ceil((ready - first) / 10));
          if (next[b] === undefined || dep + ride < next[b]) next[b] = dep + ride;
        }
        best = next;
      }
      return tbl(['Line', 'Ride (min)', 'Departs'], lines.map(([a, b, ride, f]) => [`${a} to ${b}`, ride, `every 10 min from ${f}`]))
        + stats([['Earliest arrival at D', best.D === undefined ? 'not reachable' : `minute ${best.D}`], ['Rounds run', v.k + 1]]);
    },
  };
  W.indexing = {
    title: 'Try it: scan against index',
    controls: [range('e', 'Table rows (power of ten)', 3, 9, 1, 6), range('per', 'Rows per page', 10, 500, 10, 100)],
    draw: (v) => {
      const rows = 10 ** v.e, scan = Math.ceil(rows / v.per), tree = max(1, Math.ceil(log(rows) / log(200))) + 1;
      return stats([['Rows', rows.toLocaleString('en')], ['Pages read by full scan', scan.toLocaleString('en')], ['Pages read with a B-tree', tree], ['Saving for one row', Math.round(scan / tree).toLocaleString('en') + '×']]) + '<p>Assumes about 200 keys per index page and one matching row.</p>';
    },
  };
  W.rollout = {
    title: 'Try it: how far does a bad release spread?',
    controls: [select('s', 'Strategy', [['canary', 'canary'], ['rolling', 'rolling'], ['bg', 'blue-green']]), range('pc', 'Canary traffic (%)', 1, 50, 1, 5), range('det', 'Minutes to detect', 1, 60, 1, 10), range('rps', 'Requests per second', 100, 5000, 100, 1000), range('err', 'Share of requests failing (%)', 1, 100, 1, 20)],
    draw: (v) => {
      const share = v.s === 'canary' ? v.pc / 100 : v.s === 'rolling' ? min(1, v.det / 30) / 2 : 1;
      return stats([['Average traffic exposed', pct(share, 1)], ['Failed requests before rollback', Math.round(v.rps * v.det * 60 * share * (v.err / 100)).toLocaleString('en')]]) + '<p>Rolling assumes a steady 30 minute rollout. Blue-green switches all traffic at once but can switch back fast.</p>';
    },
  };
  W.llmreview = {
    title: 'Try it: what the reviewer still has to catch',
    controls: [range('n', 'Real defects in the code', 1, 200, 1, 40), range('rec', 'Model recall', 0, 1, 0.05, 0.6), range('fp', 'False alarms per real finding', 0, 10, 0.5, 2), range('h', 'Independent human review recall', 0, 1, 0.05, 0.7)],
    draw: (v) => stats([['Found by the model', fix(v.n * v.rec, 0)], ['False alarms to triage', fix(v.n * v.rec * v.fp, 0)], ['Missed by the model alone', fix(v.n * (1 - v.rec), 0)], ['Missed with independent review', fix(v.n * (1 - v.rec) * (1 - v.h), 0)]]) + '<p>Assumes the two miss independently, which is optimistic.</p>',
  };
  W.rsa = {
    title: 'Try it: RSA with tiny primes',
    controls: [select('p', 'Prime p', [['61', '61'], ['89', '89'], ['101', '101']]), select('q', 'Prime q', [['53', '53'], ['67', '67'], ['97', '97']]), range('m', 'Message (a number)', 2, 500, 1, 65)],
    draw: (v) => {
      const p = +v.p, q = +v.q, n = p * q, phi = (p - 1) * (q - 1);
      const gcd = (a, b) => (b ? gcd(b, a % b) : a);
      let e = 17; while (gcd(e, phi) !== 1) e += 2;
      let d = 1; while ((d * e) % phi !== 1) d++;
      const pow = (b, k) => { let r = 1; b %= n; while (k) { if (k & 1) r = (r * b) % n; b = (b * b) % n; k >>= 1; } return r; };
      const c = pow(v.m, e);
      return stats([['Public key (n, e)', `${n}, ${e}`], ['Private exponent d', d], ['Ciphertext', c], ['Decrypted', pow(c, d)]]) + '<p>Primes this small are factored instantly. Real keys use primes of over 1,000 bits and padding.</p>';
    },
  };
  W.nash = {
    title: 'Try it: find the equilibria',
    controls: [range('l', 'Payoff for running locally', 0, 6, 1, 3), range('a', 'Payoff when one offloads', 0, 6, 1, 5), range('b', 'Payoff when both offload', 0, 6, 1, 2)],
    draw: (v) => {
      const names = ['local', 'offload'], pay = (me, other) => (me === 0 ? v.l : other === 0 ? v.a : v.b);
      const eq = [];
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) if (pay(i, j) >= pay(1 - i, j) && pay(j, i) >= pay(1 - j, i)) eq.push(`A ${names[i]}, B ${names[j]}`);
      return tbl(['(A, B)', 'B local', 'B offload'], [0, 1].map((i) => [`A ${names[i]}`, `${pay(i, 0)}, ${pay(0, i)}`, `${pay(i, 1)}, ${pay(1, i)}`]))
        + stats([['Pure Nash equilibria', eq.join('; ') || 'none']]);
    },
  };
  W.sharpe = {
    title: 'Try it: return against volatility',
    controls: [range('m', 'Mean daily excess return (%)', -0.1, 0.3, 0.01, 0.06), range('s', 'Daily volatility (%)', 0.2, 4, 0.1, 1), range('t', 'Daily turnover (%)', 0, 100, 5, 20), range('c', 'Cost per unit traded (bps)', 0, 30, 1, 5)],
    draw: (v) => {
      const net = v.m - (v.t / 100) * v.c / 100, f = (m) => fix((m / v.s) * sqrt(252), 2);
      return stats([['Sharpe before costs', f(v.m)], ['Sharpe after costs', f(net)], ['Yearly return after costs', fix(net * 252, 1) + '%']]);
    },
  };
  const walk = (seed, n, step) => { const r = rng(seed), out = [100]; for (let i = 1; i < n; i++) out.push(step(out[i - 1], gauss(r), i)); return out; };
  W.backtest = {
    title: 'Try it: tune a moving average rule on random prices',
    controls: [range('f', 'Fast average (days)', 2, 30, 1, 10), range('s', 'Slow average (days)', 20, 100, 5, 40), range('c', 'Cost per trade (%)', 0, 1, 0.05, 0.1), range('seed', 'Price history', 1, 30, 1, 8)],
    draw: (v) => {
      const p = walk(v.seed * 53, 600, (x, z) => x * exp(0.012 * z));
      const avg = (i, k) => p.slice(i - k + 1, i + 1).reduce((a, b) => a + b, 0) / k;
      const run = (from, to) => { let eq = 1, pos = 0; for (let i = from; i < to; i++) { const want = avg(i, v.f) > avg(i, v.s) ? 1 : 0; if (want !== pos) eq *= 1 - v.c / 100; pos = want; if (pos) eq *= p[i + 1] / p[i]; } return pct(eq - 1); };
      return chart([{ f: (x) => p[Math.round(x)], name: 'price (pure noise)' }], { x1: 599, xlabel: 'day', label: 'Random price path' })
        + stats([['Return, first half', run(100, 350)], ['Return, unseen half', run(350, 599)]]) + '<p>The prices are random, so any profitable setting you find is luck.</p>';
    },
  };
  W.var = {
    title: 'Try it: VaR and expected shortfall',
    controls: [range('v', 'Portfolio (thousands)', 100, 5000, 100, 1000), range('s', 'Daily volatility (%)', 0.2, 5, 0.1, 1.2), select('c', 'Confidence', [['0.95', '95%'], ['0.975', '97.5%'], ['0.99', '99%']]), range('h', 'Horizon (days)', 1, 20, 1, 1)],
    draw: (v) => {
      const z = { 0.95: 1.6449, 0.975: 1.96, 0.99: 2.3263 }[v.c], unit = v.v * 1000 * (v.s / 100) * sqrt(v.h);
      const money = (x) => Math.round(x).toLocaleString('en');
      return stats([['Value at Risk', money(z * unit)], ['Expected shortfall', money((unit * npdf(z, 0, 1)) / (1 - +v.c))]]) + '<p>Normal, independent returns with zero mean: real tails are usually fatter.</p>';
    },
  };
  W.frontier = {
    title: 'Try it: mix two assets',
    controls: [range('w', 'Weight in asset 1', 0, 1, 0.01, 0.5), range('s1', 'Volatility 1 (%)', 5, 40, 1, 20), range('s2', 'Volatility 2 (%)', 5, 40, 1, 10), range('r', 'Correlation', -1, 1, 0.05, 0.2)],
    draw: (v) => {
      const vol = (w) => sqrt(max(0, (w * v.s1) ** 2 + ((1 - w) * v.s2) ** 2 + 2 * w * (1 - w) * v.r * v.s1 * v.s2));
      const den = v.s1 ** 2 + v.s2 ** 2 - 2 * v.r * v.s1 * v.s2, best = den > 1e-9 ? max(0, min(1, (v.s2 ** 2 - v.r * v.s1 * v.s2) / den)) : 0;
      return chart([{ f: vol, name: 'portfolio volatility %' }], { x1: 1, xlabel: 'weight in asset 1', label: 'Volatility against weight', mark: [v.w, vol(v.w)] })
        + stats([['Your volatility', fix(vol(v.w), 2) + '%'], ['Lowest-risk weight', pct(best, 0)], ['Lowest volatility', fix(vol(best), 2) + '%']]);
    },
  };
  W.option = {
    title: 'Try it: Black-Scholes call and put',
    controls: [range('S', 'Price now', 50, 150, 1, 100), range('K', 'Strike', 50, 150, 1, 100), range('s', 'Volatility', 0.05, 0.8, 0.01, 0.2), range('r', 'Interest rate', 0, 0.15, 0.005, 0.05), range('T', 'Years to expiry', 0.05, 3, 0.05, 1)],
    draw: (v) => {
      const call = (S) => { const d1 = (log(S / v.K) + (v.r + v.s ** 2 / 2) * v.T) / (v.s * sqrt(v.T)); return S * Phi(d1) - v.K * exp(-v.r * v.T) * Phi(d1 - v.s * sqrt(v.T)); };
      const c = max(0, call(v.S));
      return chart([{ f: (S) => max(0, call(max(S, 1))), name: 'value today' }, { f: (S) => max(0, S - v.K), name: 'payoff at expiry' }], { x0: 50, x1: 150, xlabel: 'price', label: 'Call value against price', mark: [v.S, c] })
        + stats([['Call', fix(c, 2)], ['Put (parity)', fix(max(0, c - v.S + v.K * exp(-v.r * v.T)), 2)], ['Delta of call', fix(Phi((log(v.S / v.K) + (v.r + v.s ** 2 / 2) * v.T) / (v.s * sqrt(v.T))), 2)]]);
    },
  };
  W.ar1 = {
    title: 'Try it: from noise to random walk',
    controls: [range('phi', 'φ', -0.9, 1.05, 0.05, 0.7), range('seed', 'New noise', 1, 30, 1, 2)],
    draw: (v) => {
      const phi = +v.phi.toFixed(2), x = walk(v.seed * 71, 200, (prev, z) => 100 + phi * (prev - 100) + z);
      const lo = min(...x), span = max(...x) - lo || 1;
      return `<svg viewBox="0 0 600 160" role="img" aria-label="Simulated AR(1) series"><path d="${x.map((y, i) => `${i ? 'L' : 'M'}${i * 3} ${(150 - ((y - lo) / span) * 140).toFixed(1)}`).join('')}" fill="none" stroke="#1d5b74" stroke-width="1.6"/></svg>`
        + stats([['Type', Math.abs(phi) < 1 ? 'Stationary' : phi === 1 ? 'Random walk (unit root)' : 'Explosive'], ['Long-run variance', Math.abs(phi) < 1 ? fix(1 / (1 - phi * phi), 2) : 'none']]);
    },
  };
  W.pairs = {
    title: 'Try it: trade a mean-reverting spread',
    controls: [range('phi', 'Persistence φ (1 = relationship broken)', 0.5, 1, 0.01, 0.9), range('in', 'Enter at |z|', 0.5, 3, 0.1, 2), range('out', 'Exit at |z|', 0, 1, 0.1, 0.2), range('seed', 'New history', 1, 30, 1, 5)],
    draw: (v) => {
      const s = walk(v.seed * 89, 500, (prev, z) => 100 + v.phi * (prev - 100) + z).map((x) => x - 100);
      const sd = v.phi < 1 ? 1 / sqrt(1 - v.phi ** 2) : 1 / sqrt(1 - 0.99 ** 2);
      let pos = 0, at = 0, pnl = 0, trades = 0;
      for (const x of s) {
        const z = x / sd;
        if (!pos && Math.abs(z) > v.in) { pos = -Math.sign(z); at = x; trades++; } else if (pos && -pos * z < v.out) { pnl += pos * (x - at); pos = 0; }
      }
      if (pos) pnl += pos * (s[s.length - 1] - at);
      const top = max(...s.map(Math.abs), v.in * sd);
      const Y = (y) => 80 - (y / top) * 75;
      return `<svg viewBox="0 0 600 160" role="img" aria-label="Spread with entry bands"><path d="M0 80H600M0 ${Y(v.in * sd)}H600M0 ${Y(-v.in * sd)}H600" stroke="#b4532a" stroke-dasharray="5 4" fill="none"/><path d="${s.map((y, i) => `${i ? 'L' : 'M'}${(i * 1.2).toFixed(1)} ${Y(y).toFixed(1)}`).join('')}" stroke="#1d5b74" fill="none"/></svg>`
        + stats([['Trades', trades], ['Profit in spread units', fix(pnl, 1)], ['Half-life', v.phi < 1 ? fix(-log(2) / log(v.phi), 1) + ' periods' : 'never reverts']]) + '<p>Costs are ignored and the true mean is assumed known.</p>';
    },
  };

  // ── rendering ─────────────────────────────────────────────────
  const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  let ids = 0;
  function control(c) {
    const id = 'qw-' + ++ids;
    if (c.check) return `<label class="qw-check" for="${id}"><input id="${id}" type="checkbox" data-k="${c.k}"${c.v ? ' checked' : ''}> ${c.l}</label>`;
    if (c.options) return `<label for="${id}"><span>${c.l}</span><select id="${id}" data-k="${c.k}">${c.options.map(([val, text]) => `<option value="${escAttr(val)}"${val === c.v ? ' selected' : ''}>${escAttr(text)}</option>`).join('')}</select></label>`;
    if (c.text) return `<label for="${id}"><span>${c.l}</span><input id="${id}" type="text" data-k="${c.k}" value="${escAttr(c.v)}" maxlength="${c.max || 10}" spellcheck="false"></label>`;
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
