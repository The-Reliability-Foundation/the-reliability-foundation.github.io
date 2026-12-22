/* ═══════════════════════════════════════════════════════════════
   Page renderers. Each function fills containers in one page from
   data/*.js. The page is chosen by <body data-page="…">.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const T = window.TRF, { u, esc, fmtDate, pad2, glyph, GH, enhance, renderMarkdown, finishProse, sortedDomains, domainById } = T.ui;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const set = (sel, html) => { const el = $(sel); if (el) el.innerHTML = html; return el; };
  const words = (s) => String(s || '').split(/\s+/).length;
  const readMins = (n) => Math.max(1, Math.round(n / 220));
  const byDate = (a, b) => b.pubDate.localeCompare(a.pubDate);
  const author = (id) => T.team.find((t) => t.id === id);
  const year = (d) => d.slice(0, 4);
  const levelsCount = (d) => ['beginner', 'intermediate', 'advanced'].reduce((s, l) => s + (d.levels[l] || []).length, 0);
  const statusTag = (s) => `<span class="status status-${s}">${T.projectStatus[s]}</span>`;
  const notFound = (what, back, label) => `<section class="section"><div class="wrap"><p class="label">Not found</p><h1 class="display h1">This ${what} does not exist.</h1><p class="lede" style="margin:1.5rem 0">It may have been renamed or removed.</p><a class="btn" href="${u(back)}">${label}</a></div></section>`;
  const hashParts = () => decodeURIComponent(location.hash.slice(1)).split('/');

  // Resource row (Resource Hub, learning paths, related lists)
  function resourceRow(r, compact) {
    const t = T.resourceTypes[r.type];
    const text = `${r.title} ${r.description} ${r.author} ${r.topics.join(' ')}`.toLowerCase();
    return `<article class="rr${compact ? ' compact' : ''}" data-res data-type="${r.type}" data-domains="${r.domains.join(' ')}" data-level="${r.difficulty}" data-year="${r.year || ''}" data-origin="${r.origin}" data-text="${esc(text)}">
      <div class="rr-type label">${esc(t.single)}${r.origin === 'foundation' ? '<span class="orig">TRF original</span>' : ''}</div>
      <div class="rr-main"><h3><a href="${u('resource.html#' + r.id)}">${esc(r.title)}</a></h3>${compact ? '' : `<p class="muted">${esc(r.description)}</p>`}<p class="rr-by">${esc(r.author)}${r.year ? ' · ' + r.year : ''}</p></div>
      <div class="rr-meta"><span class="lvl lvl-${r.difficulty}"><i></i><i></i><i></i>${T.levels[r.difficulty]}</span>${compact ? '' : `<span class="tags">${r.domains.map((x) => `<span class="tag">${esc(domainById(x)?.short || x)}</span>`).join('')}</span>`}</div>
    </article>`;
  }

  // ═══ HOME ═══
  function home() {
    const ds = sortedDomains(), posts = [...T.posts].sort(byDate).slice(0, 3);
    $$('[data-stat]').forEach((el) => { el.dataset.count = { domains: T.domains.length, resources: T.resources.length, projects: T.projects.length }[el.dataset.stat]; });
    const focus = [...T.focusExtra.before, ...ds.map((d) => ({ title: d.title, glyph: d.glyph, text: d.summary, href: 'path.html#' + d.id, path: true })), ...T.focusExtra.after];
    set('[data-focus-count]', focus.length + ' fields.');
    set('[data-focus]', focus.map((f, i) => `<li data-reveal style="--d:${i % 4}"><a href="${u(f.href)}">${glyph(f.glyph, 40)}<span class="ft"><span class="fname">${esc(f.title)}${f.path ? '<span class="dotp" title="Learning path available"></span>' : ''}</span><span class="ftext">${esc(f.text)}</span></span><span class="farr" aria-hidden="true">→</span></a></li>`).join(''));
    const order = { active: 0, proposed: 1, completed: 2, paused: 3 };
    const fp = [...T.projects].sort((a, b) => order[a.status] - order[b.status])[0];
    if (fp) {
      const a = $('[data-featured]');
      a.href = u('project.html#' + fp.id);
      a.innerHTML = `<div class="bf-top"><span class="label">Featured project · ${T.projectKind[fp.kind]}</span>${statusTag(fp.status)}</div>
        <h3 class="h3">${esc(fp.title)}</h3><p class="muted">${esc(fp.summary)}</p>
        <div class="tags">${fp.technologies.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <span class="link-arrow">Read the case</span>
        <svg class="bf-art" viewBox="0 0 400 160" aria-hidden="true"><path pathLength="1" d="M0 150C60 148 90 140 130 120S200 40 250 20 340 8 400 6"/><path pathLength="1" d="M0 150C70 149 120 145 170 130S260 70 310 48 370 30 400 26"/></svg>`;
    }
    set('[data-n-domains]', ds.length + ' structured journeys');
    set('[data-n-resources]', T.resources.length + ' curated resources');
    set('[data-rail-track]', ds.map((d) => `<li><a href="${u('path.html#' + d.id)}">${glyph(d.glyph, 44)}<strong class="h3">${esc(d.title)}</strong><span class="muted">${esc(d.summary)}</span><span class="rail-meta label"><span>${levelsCount(d)} modules</span><span>${d.topics.length} topics</span></span></a></li>`).join(''));
    set('[data-pubs]', posts.map((p, i) => `<a class="pub${i === 0 ? ' lead' : ''}" href="${u('blog/' + p.id + '.html')}" data-reveal style="--d:${i}">
      <span class="pub-meta label"><span class="tag tag-accent">${T.postKind[p.kind]}</span><time datetime="${p.pubDate}">${fmtDate(p.pubDate)}</time><span>${p.readingTime || ''}</span></span>
      <strong class="pub-t ${i === 0 ? 'display' : 'h3'}">${esc(p.title)}</strong><span class="muted">${esc(p.description)}</span></a>`).join(''));
    const mq = $('[data-marquee-track]');   // duplicate the logos once so the loop is seamless
    if (mq) [...mq.children].forEach((n) => { const c = n.cloneNode(true); c.alt = ''; c.setAttribute('aria-hidden', 'true'); mq.append(c); });
    const track = $('[data-rail-track]'), wrap = $('[data-rail-wrap]'), bar = $('[data-rail-bar]');
    // no scrollbar, no arrow buttons: drag, swipe, trackpad or keyboard; a hairline shows progress
    const sync = () => {
      const max = track.scrollWidth - track.clientWidth;
      const w = Math.min(1, track.clientWidth / track.scrollWidth) * 100;
      bar.style.setProperty('--w', w + '%'); bar.style.setProperty('--x', (max > 0 ? (track.scrollLeft / max) * (100 / w * 100 - 100) : 0) + '%');
      wrap.classList.toggle('end', max <= 2 || track.scrollLeft >= max - 4);
    };
    track.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync(); setTimeout(sync, 400);
    let down = null, moved = 0;
    track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button) return; down = { x: e.clientX, l: track.scrollLeft }; moved = 0; });
    addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - down.x; moved = Math.max(moved, Math.abs(dx)); if (moved > 4) { track.classList.add('drag'); track.scrollLeft = down.l - dx; } });
    addEventListener('pointerup', () => { down = null; setTimeout(() => track.classList.remove('drag'), 0); });
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') track.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 300, behavior: 'smooth' }); });
  }

  // ═══ LEARNING PATHS INDEX ═══
  function learn() {
    const rows = sortedDomains().map((d) => ({ d, b: (d.levels.beginner || []).length, i: (d.levels.intermediate || []).length, a: (d.levels.advanced || []).length, r: T.resources.filter((x) => x.domains.includes(d.id)).length, p: T.projects.filter((x) => x.domains.includes(d.id)).length }));
    const max = Math.max(...rows.map((x) => x.b + x.i + x.a));
    set('[data-paths]', rows.map(({ d, b, i, a, r, p }, k) => `<li data-reveal style="--d:${k}"><a href="${u('path.html#' + d.id)}">
      <span class="pd">${glyph(d.glyph, 44)}<span><strong class="h3">${esc(d.title)}</strong><span class="muted">${esc(d.summary)}</span></span></span>
      <span class="bars" aria-label="${b} beginner, ${i} intermediate, ${a} advanced modules"><span class="bar b" style="--w:${(b / max) * 100}%"></span><span class="bar i" style="--w:${(i / max) * 100}%"></span><span class="bar a" style="--w:${(a / max) * 100}%"></span><span class="label">${b + i + a} modules</span></span>
      <span class="n num"><span class="lbl label">Resources</span>${pad2(r)}</span><span class="n num"><span class="lbl label">Projects</span>${pad2(p)}</span></a></li>`).join(''));
    set('[data-n-domains-text]', sortedDomains().length === 6 ? 'six fields' : sortedDomains().length + ' fields');
  }

  // ═══ ONE LEARNING PATH (path.html#<domain>[/<section>]) ═══
  let pathShown = null;
  function path() {
    const [id, sec] = hashParts();
    const ds = sortedDomains();
    const d = domainById(id) || (!id ? ds[0] : null);
    if (d && pathShown === d.id) { if (sec) document.getElementById(sec)?.scrollIntoView({ behavior: 'smooth' }); return; }
    const main = $('#main');
    if (!d) { main.innerHTML = notFound('learning path', 'learn.html', 'All learning paths'); document.title = 'Not found — ' + T.site.name; return; }
    pathShown = d.id;
    document.title = `${d.title} — ${T.site.name}`;
    $('meta[name="description"]')?.setAttribute('content', d.summary);
    const idx = ds.indexOf(d), prev = ds[idx - 1], next = ds[idx + 1];
    const res = T.resources.filter((r) => r.domains.includes(d.id));
    const byType = Object.keys(T.resourceTypes).map((t) => ({ t, items: res.filter((r) => r.type === t) })).filter((g) => g.items.length);
    const projects = T.projects.filter((p) => p.domains.includes(d.id));
    const posts = T.posts.filter((p) => p.domains.includes(d.id)).sort(byDate);
    const L = ['beginner', 'intermediate', 'advanced'];
    const secs = [['overview', 'Overview & foundations'], d.prerequisites?.length && ['prerequisites', 'Prerequisites'], ['curriculum', 'Curriculum'], ['resources', 'Resources'], d.applications?.length && ['applications', 'Industry applications'], d.caseStudies?.length && ['case-studies', 'Case studies'], ['projects', 'Projects'], d.interview?.length && ['interview', 'Interview questions'], ['reading', 'Further reading']].filter(Boolean);
    const link = (s) => '#' + d.id + '/' + s;
    main.innerHTML = `
<section class="dh dark">
  <div class="hairline-grid wrap" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <div class="wrap dh-in">
    <nav class="crumbs label" aria-label="Breadcrumb"><a href="${u('index.html')}">Home</a><span>/</span><a href="${u('learn.html')}">Learning Paths</a><span>/</span><span aria-current="page">${esc(d.title)}</span></nav>
    <div class="dh-grid">
      <div class="dh-copy">
        <p class="label label-dot" data-reveal>Learning path${d.status === 'developing' ? ' · in development' : ''}</p>
        <h1 class="display dh-title" data-split>${esc(d.title)}</h1>
        <p class="lede" data-reveal style="--d:3">${esc(d.summary)}</p>
        <div class="tags" data-reveal style="--d:4">${d.topics.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>
      </div>
      <div class="dh-sim" data-dsim></div>
    </div>
    <dl class="dh-facts">
      <div><dt class="label">Modules</dt><dd class="num"><span data-count="${levelsCount(d)}" data-pad="2">0</span></dd></div>
      <div><dt class="label">Levels</dt><dd class="num">03</dd></div>
      <div><dt class="label">Resources</dt><dd class="num"><span data-count="${res.length}" data-pad="2">0</span></dd></div>
      <div><dt class="label">Projects</dt><dd class="num"><span data-count="${projects.length}" data-pad="2">0</span></dd></div>
    </dl>
  </div>
</section>
<div class="wrap body">
  <nav class="sidx" aria-label="On this page" data-sidx><p class="label">On this page</p><ol>${secs.map(([s, l]) => `<li><a href="${link(s)}" data-sidx-link="${s}">${l}</a></li>`).join('')}</ol></nav>
  <div class="content">
    ${d.sample ? '<p class="sample-note">Path content is an initial draft — review and expand it on GitHub.</p>' : ''}
    <section id="overview" class="blk prose" data-md></section>
    ${d.prerequisites?.length ? `<section id="prerequisites" class="blk"><h2 class="h2s">Prerequisites</h2><ul class="prereq">${d.prerequisites.map((p) => `<li data-reveal><span class="tick" aria-hidden="true"></span><div><strong>${esc(p.title)}</strong><p class="muted">${esc(p.detail)}</p></div></li>`).join('')}</ul></section>` : ''}
    <section id="curriculum" class="blk"><h2 class="h2s">Curriculum</h2><div class="levels" data-observe>
      ${L.map((l, li) => `<div class="lv lv-${l}" style="--li:${li}"><div class="lv-head"><span class="label">Level ${li + 1}</span><h3 class="h3">${T.levels[l]}</h3></div><ol>${(d.levels[l] || []).length ? d.levels[l].map((m, mi) => `<li><span class="mi num">${li + 1}.${mi + 1}</span><div><strong>${esc(m.title)}</strong><p class="muted">${esc(m.detail)}</p></div></li>`).join('') : `<li class="empty muted">Modules for this level are being written. <a href="${u('contribute.html')}">Help write them</a>.</li>`}</ol></div>`).join('')}
    </div></section>
    <section id="resources" class="blk"><div class="h2row"><h2 class="h2s">Resources</h2><a class="link-arrow" href="${u('resources.html#domain=' + d.id)}">Open in Resource Hub</a></div>
      ${byType.length ? byType.map((g) => `<div class="rgroup"><p class="label rg-h">${T.resourceTypes[g.t].label} <span>${g.items.length}</span></p>${g.items.map((r) => resourceRow(r, true)).join('')}</div>`).join('') : `<p class="muted">No resources yet. <a href="${GH.issue('suggest-resource.yml')}">Suggest one</a>.</p>`}
    </section>
    ${d.applications?.length ? `<section id="applications" class="blk"><h2 class="h2s">Industry applications</h2><div class="apps">${d.applications.map((a, i) => `<div data-reveal style="--d:${i}"><p class="label">${esc(a.sector)}</p><p>${esc(a.text)}</p></div>`).join('')}</div></section>` : ''}
    ${d.caseStudies?.length ? `<section id="case-studies" class="blk"><h2 class="h2s">Case studies</h2>${d.caseStudies.map((c) => `<article class="case" data-reveal><p class="case-yr num">${esc(c.year || '')}</p><div><h3 class="h3">${esc(c.title)}</h3><p class="muted">${esc(c.summary)}</p><p class="lesson"><span class="label">Lesson</span>${esc(c.lesson)}</p>${c.url ? `<a class="link-arrow" href="${c.url}" rel="noopener">Source</a>` : ''}</div></article>`).join('')}</section>` : ''}
    <section id="projects" class="blk"><h2 class="h2s">Projects</h2>${projects.length ? `<div class="projs">${projects.map((p) => `<a href="${u('project.html#' + p.id)}" class="proj" data-reveal><span class="pj-top"><span class="label">${T.projectKind[p.kind]}</span>${statusTag(p.status)}</span><strong class="h3">${esc(p.title)}</strong><span class="muted">${esc(p.summary)}</span></a>`).join('')}</div>` : `<p class="muted">No projects in this domain yet. <a href="${GH.issue('propose-project.yml')}">Propose one</a>.</p>`}</section>
    ${d.interview?.length ? `<section id="interview" class="blk"><h2 class="h2s">Interview questions</h2><div class="qa">${d.interview.map((q) => `<details><summary><span class="tag lvq-${q.level || 'beginner'}">${T.levels[q.level || 'beginner']}</span><span class="qq">${esc(q.q)}</span><span class="pm" aria-hidden="true"></span></summary><div class="ans"><p>${esc(q.a)}</p></div></details>`).join('')}</div><a class="link-arrow" href="${u('interview.html')}">Open the question bank</a></section>` : ''}
    <section id="reading" class="blk"><h2 class="h2s">Further reading</h2>
      ${posts.length ? `<ul class="posts">${posts.map((p) => `<li><a href="${u('blog/' + p.id + '.html')}"><span class="label">${fmtDate(p.pubDate)}</span><span>${esc(p.title)}</span></a></li>`).join('')}</ul>` : ''}
      <div class="improve"><p><strong>Improve this path.</strong> <span class="muted">Every module, question and reference on this page lives in one entry of data/domains.js. Fix an error or add a module with a pull request.</span></p>
        <div class="imp-l"><a class="btn btn-ghost" href="${GH.edit('data/domains.js')}" rel="noopener">Edit on GitHub</a><a class="link-arrow" href="${GH.issue('report-error.yml')}" rel="noopener">Report an error</a></div></div>
    </section>
    <nav class="pn" aria-label="Other learning paths">${prev ? `<a href="#${prev.id}"><span class="label">Previous path</span><span class="h3">${esc(prev.title)}</span></a>` : '<span></span>'}${next ? `<a class="nx" href="#${next.id}"><span class="label">Next path</span><span class="h3">${esc(next.title)}</span></a>` : ''}</nav>
  </div>
</div>`;
    window.TRF_DSIM?.(d.id, document.querySelector('[data-dsim]'));
    const ov = $('#overview'); ov.innerHTML = renderMarkdown(d.body || ''); finishProse(ov);
    // section index highlighting
    const links = $$('[data-sidx-link]');
    const secEls = links.map((l) => document.getElementById(l.dataset.sidxLink)).filter(Boolean);
    const mark = () => { const y = scrollY + innerHeight * 0.3; let cur = secEls[0]; for (const s of secEls) if (s.offsetTop <= y) cur = s; links.forEach((l) => l.classList.toggle('on', l.dataset.sidxLink === cur?.id)); };
    mark(); addEventListener('scroll', mark, { passive: true });
    links.forEach((l) => l.addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', l.getAttribute('href')); document.getElementById(l.dataset.sidxLink).scrollIntoView({ behavior: T.ui.reduce ? 'auto' : 'smooth' }); }));
    enhance(main);
    if (sec) setTimeout(() => document.getElementById(sec)?.scrollIntoView(), 50); else scrollTo(0, 0);
  }

  // ═══ BLOG INDEX ═══
  function blog() {
    const posts = [...T.posts].sort(byDate);
    const names = (p) => p.authors.map((a) => author(a)?.name || a).join(', ');
    const lead = posts[0];
    if (lead) set('[data-lead]', `<a class="lead" href="${u('blog/' + lead.id + '.html')}" data-reveal>
      <div class="lead-l"><span class="meta label"><span class="tag tag-accent">${T.postKind[lead.kind]}</span>Latest</span><h2 class="display lead-t">${esc(lead.title)}</h2></div>
      <div class="lead-r"><p class="lede">${esc(lead.description)}</p><p class="label">${esc(names(lead))} · ${fmtDate(lead.pubDate)}${lead.readingTime ? ' · ' + lead.readingTime : ''}</p><span class="link-arrow">Read</span></div></a>`);
    const kinds = [...new Set(posts.map((p) => p.kind))];
    const doms = sortedDomains().filter((d) => posts.some((p) => p.domains.includes(d.id)));
    set('[data-filters]', `<button class="chip on" data-f="all" aria-pressed="true">All</button>${kinds.map((k) => `<button class="chip" data-f="k:${k}" aria-pressed="false">${T.postKind[k]}</button>`).join('')}<span class="sep" aria-hidden="true"></span>${doms.map((d) => `<button class="chip" data-f="d:${d.id}" aria-pressed="false">${esc(d.short)}</button>`).join('')}`);
    set('[data-list]', posts.map((p) => `<li data-post data-k="${p.kind}" data-d="${p.domains.join(' ')}"><a href="${u('blog/' + p.id + '.html')}">
      <time class="label" datetime="${p.pubDate}">${fmtDate(p.pubDate)}</time>
      <span class="lt"><strong class="h3">${esc(p.title)}</strong><span class="muted">${esc(p.description)}</span></span>
      <span class="lm"><span class="tag tag-accent">${T.postKind[p.kind]}</span>${p.domains.map((x) => `<span class="tag">${esc(domainById(x)?.short || x)}</span>`).join('')}<span class="label">${p.readingTime ? p.readingTime + ' · ' : ''}${esc(names(p))}</span></span></a></li>`).join(''));
    const chips = $$('.chip'), items = $$('[data-post]'), empty = $('[data-empty]');
    chips.forEach((c) => c.addEventListener('click', () => {
      chips.forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', String(x === c)); });
      const f = c.dataset.f; let n = 0;
      items.forEach((li) => { const ok = f === 'all' || (f.startsWith('k:') ? li.dataset.k === f.slice(2) : li.dataset.d.split(' ').includes(f.slice(2))); li.classList.toggle('hide', !ok); if (ok) n++; });
      empty.hidden = n > 0;
    }));
  }

  // ═══ BLOG POST (blog/<id>.html) ═══
  function post() {
    const id = document.body.dataset.id, p = T.posts.find((x) => x.id === id);
    const src = $('script[type="text/markdown"]');
    const body = $('[data-body]');
    const md = src ? src.textContent.replace(/^\n/, '') : '';
    body.innerHTML = renderMarkdown(md); finishProse(body);
    if (!p) { console.warn('Add this post to data/blog.js:', id); return; }
    const mins = readMins(words(md));
    const authors = p.authors.map(author).filter(Boolean);
    const doms = p.domains.map(domainById).filter(Boolean);
    document.title = `${p.title} — ${T.site.name}`;
    set('[data-kind]', `${T.postKind[p.kind]}${doms.map((d) => ' · ' + esc(d.title)).join('')}`);
    set('[data-crumb]', T.postKind[p.kind]);
    set('[data-title]', esc(p.title));
    set('[data-desc]', esc(p.description));
    set('[data-meta]', `<div><dt class="label">By</dt><dd>${authors.map((a) => esc(a.name)).join(', ')}</dd></div>
      <div><dt class="label">Published</dt><dd><time datetime="${p.pubDate}">${fmtDate(p.pubDate)}</time></dd></div>
      ${p.updated ? `<div><dt class="label">Updated</dt><dd><time datetime="${p.updated}">${fmtDate(p.updated)}</time></dd></div>` : ''}
      <div><dt class="label">Reading time</dt><dd>${mins} minute${mins > 1 ? 's' : ''}</dd></div>`);
    if (p.sample) body.insertAdjacentHTML('beforebegin', '<p class="sample-note">Sample article for the launch build.</p>');
    const heads = $$('h2', body);
    set('[data-toc]', heads.map((h) => `<li><a href="#${h.id}" data-toc="${h.id}">${esc(h.textContent)}</a></li>`).join(''));
    set('[data-tags]', p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join(''));
    set('[data-authors]', authors.map((a) => `<div class="author"><span class="av" aria-hidden="true">${esc(a.name.split(' ').map((w) => w[0]).join('').slice(0, 2))}</span><div><p class="label">Written by</p><p class="an">${esc(a.name)}</p><p class="muted">${esc(a.bio || '')}</p></div></div>`).join(''));
    $('[data-edit]').href = GH.edit('blog/' + p.id + '.html');
    const related = T.posts.filter((x) => x.id !== p.id).map((x) => ({ x, s: x.domains.filter((d) => p.domains.includes(d)).length + x.tags.filter((t) => p.tags.includes(t)).length })).sort((a, b) => b.s - a.s || b.x.pubDate.localeCompare(a.x.pubDate)).slice(0, 2).map((r) => r.x);
    set('[data-related]', related.map((r) => `<a href="${u('blog/' + r.id + '.html')}" data-reveal><span class="label">${T.postKind[r.kind]} · ${fmtDate(r.pubDate)}</span><strong class="h3">${esc(r.title)}</strong><span class="muted">${esc(r.description)}</span></a>`).join(''));
    if (!related.length) $('[data-related-wrap]')?.remove();
    // progress bar + toc highlighting
    const bar = $('[data-progress]'), art = $('article'), links = $$('[data-toc]');
    const onScroll = () => {
      const r = art.getBoundingClientRect(); bar.style.transform = `scaleX(${Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)))})`;
      let cur = heads[0]; for (const h of heads) if (h.getBoundingClientRect().top < innerHeight * 0.3) cur = h;
      links.forEach((l) => l.classList.toggle('on', l.dataset.toc === cur?.id));
    };
    onScroll(); addEventListener('scroll', onScroll, { passive: true });
  }

  // ═══ PROJECTS INDEX ═══
  function projects() {
    const order = { active: 0, proposed: 1, completed: 2, paused: 3 };
    const ps = [...T.projects].sort((a, b) => order[a.status] - order[b.status] || b.start.localeCompare(a.start));
    set('[data-counts]', Object.keys(T.projectStatus).map((s) => ({ s, n: ps.filter((p) => p.status === s).length })).filter((x) => x.n).map((c) => `<div><dt class="status status-${c.s}">${T.projectStatus[c.s]}</dt><dd class="num">${pad2(c.n)}</dd></div>`).join(''));
    set('[data-filters]', `<button class="chip on" data-f="all" aria-pressed="true">All</button>` + Object.entries(T.projectKind).filter(([k]) => ps.some((p) => p.kind === k)).map(([k, v]) => `<button class="chip" data-f="${k}" aria-pressed="false">${v}</button>`).join(''));
    set('[data-list]', ps.map((p, i) => {
      const y1 = year(p.start), y2 = p.end ? year(p.end) : null;
      return `<li data-kind="${p.kind}" data-reveal style="--d:${i % 3}"><a href="${u('project.html#' + p.id)}">
        <span class="pl-yr num">${y1}${y2 && y2 !== y1 ? '–' + y2 : ''}</span>
        <span class="pl-main"><span class="pl-top"><span class="label">${T.projectKind[p.kind]}</span>${statusTag(p.status)}</span><strong class="pl-t">${esc(p.title)}</strong><span class="muted">${esc(p.summary)}</span></span>
        <span class="pl-side"><span class="tags">${p.domains.map((x) => `<span class="tag">${esc(domainById(x)?.short || x)}</span>`).join('')}</span><span class="label">${esc(p.technologies.slice(0, 3).join(' · '))}</span></span></a></li>`;
    }).join(''));
    const chips = $$('.chip');
    chips.forEach((c) => c.addEventListener('click', () => {
      chips.forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', String(x === c)); });
      $$('[data-kind]').forEach((li) => li.classList.toggle('hide', c.dataset.f !== 'all' && li.dataset.kind !== c.dataset.f));
    }));
  }

  // ═══ ONE PROJECT (project.html#<id>) ═══
  function project() {
    const [id] = hashParts();
    const p = T.projects.find((x) => x.id === id);
    const main = $('#main');
    if (!p) { main.innerHTML = notFound('project', 'projects.html', 'All projects'); return; }
    document.title = `${p.title} — ${T.site.name}`;
    const isCase = p.status === 'completed';
    const ds = p.domains.map(domainById).filter(Boolean);
    const others = T.projects.filter((x) => x.id !== p.id).slice(0, 3);
    main.innerHTML = `
<section class="ph${isCase ? ' dark' : ''}"><div class="wrap">
  <nav class="crumbs label" aria-label="Breadcrumb"><a href="${u('index.html')}">Home</a><span>/</span><a href="${u('projects.html')}">Projects</a><span>/</span><span aria-current="page">${isCase ? 'Case study' : 'Project'}</span></nav>
  <div class="ph-top" data-reveal><span class="label">${T.projectKind[p.kind]}${isCase ? ' · Case study' : ''}</span>${statusTag(p.status)}</div>
  <h1 class="display title" data-split>${esc(p.title)}</h1>
  <p class="lede" data-reveal style="--d:3">${esc(p.summary)}</p>
  ${p.outcomes?.length ? `<dl class="outs">${p.outcomes.map((o, i) => `<div data-reveal style="--d:${i + 3}"><dd class="num">${esc(o.value)}</dd><dt class="label">${esc(o.label)}</dt></div>`).join('')}</dl>` : ''}
</div></section>
<div class="wrap pb">
  <aside class="facts"><dl>
    <div><dt class="label">Status</dt><dd>${statusTag(p.status)}</dd></div>
    <div><dt class="label">Started</dt><dd>${fmtDate(p.start)}</dd></div>
    ${p.end ? `<div><dt class="label">Completed</dt><dd>${fmtDate(p.end)}</dd></div>` : ''}
    <div><dt class="label">Domains</dt><dd class="tags">${ds.map((d) => `<a class="tag" href="${u('path.html#' + d.id)}">${esc(d.short)}</a>`).join('')}</dd></div>
    <div><dt class="label">Contributors</dt><dd>${esc((p.contributors || []).join(', '))}</dd></div>
    <div><dt class="label">Technologies</dt><dd class="tags">${p.technologies.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</dd></div>
    <div><dt class="label">Repository</dt><dd>${p.repo ? `<a href="${p.repo}" rel="noopener">GitHub</a>` : '<span class="muted">Not yet public</span>'}</dd></div>
  </dl></aside>
  <div class="main">
    ${p.sample ? '<p class="sample-note">Sample project for the launch build.</p>' : ''}
    <section class="problem" data-reveal><p class="label">Problem statement</p><p class="pq">${esc(p.problem)}</p></section>
    <div class="prose" data-md></div>
    ${p.publications?.length ? `<section class="pubs"><p class="label">Publications & related material</p><ul>${p.publications.map((x) => `<li><a href="${x.url}">${esc(x.title)}</a></li>`).join('')}</ul></section>` : ''}
    ${p.collaborate ? `<section class="collab"><p class="label">Collaboration opportunities</p><p>${esc(p.collaborate)}</p><div class="cb"><a class="btn" href="${p.repo || GH.discussions}" rel="noopener">Get involved</a><a class="link-arrow" href="${u('contact.html')}">Contact the team</a></div></section>` : ''}
  </div>
</div>
${others.length ? `<section class="section-sm wash more"><div class="wrap"><p class="label mh">Other projects</p><div class="mg">${others.map((o) => `<a href="#${o.id}" data-reveal>${statusTag(o.status)}<strong class="h3">${esc(o.title)}</strong><span class="muted">${esc(o.summary)}</span></a>`).join('')}</div></div></section>` : ''}`;
    const md = $('[data-md]', main); md.innerHTML = renderMarkdown(p.body || ''); finishProse(md);
    enhance(main); scrollTo(0, 0);
  }

  // ═══ RESOURCE HUB ═══
  function resources() {
    const rs = [...T.resources].sort((a, b) => a.title.localeCompare(b.title));
    const ds = sortedDomains();
    const years = [...new Set(rs.map((r) => r.year).filter(Boolean))].sort();
    const authors = [...new Set(rs.map((r) => r.author))].sort();
    set('[data-total]', rs.length); set('[data-ntypes]', Object.keys(T.resourceTypes).filter((t) => rs.some((r) => r.type === t)).length); set('[data-ndomains]', ds.length);
    set('#f-domain', '<option value="">All domains</option>' + ds.map((d) => `<option value="${d.id}">${esc(d.title)}</option>`).join(''));
    set('[data-tlist]', `<li><button data-type="" class="on" aria-pressed="true"><span>All types</span><span class="n">${rs.length}</span></button></li>` + Object.entries(T.resourceTypes).map(([k, v]) => { const n = rs.filter((r) => r.type === k).length; return `<li><button data-type="${k}" ${n ? '' : 'disabled'} aria-pressed="false"><span>${v.label}</span><span class="n">${n}</span></button></li>`; }).join(''));
    set('[data-seg]', `<button data-level="" class="on" aria-pressed="true">Any</button>` + Object.entries(T.levels).map(([k, v]) => `<button data-level="${k}" aria-pressed="false">${v}</button>`).join(''));
    set('#f-year', '<option value="">Any year</option>' + years.map((y) => `<option value="${y}">${y}</option>`).join(''));
    set('#f-author', '<option value="">Any author</option>' + authors.map((a) => `<option value="${esc(a.toLowerCase())}">${esc(a)}</option>`).join(''));
    set('[data-of]', rs.length);
    const list = $('[data-list]');
    list.innerHTML = rs.map((r) => resourceRow(r)).join('');
    const rows = $$('[data-res]', list);
    const st = { q: '', domain: '', type: '', level: '', year: '', origin: '', author: '', sort: 'title' };
    const readHash = () => new URLSearchParams(location.hash.slice(1)).forEach((v, k) => { if (k in st) st[k] = v; });
    readHash();
    if (matchMedia('(max-width: 960px)').matches) $('[data-facets]').removeAttribute('open');
    const qEl = $('#q');
    const sel = { domain: $('#f-domain'), year: $('#f-year'), origin: $('#f-origin'), author: $('#f-author'), sort: $('#f-sort') };
    const lvl = { beginner: 0, intermediate: 1, advanced: 2 };
    const syncUI = () => {
      qEl.value = st.q; Object.keys(sel).forEach((k) => (sel[k].value = st[k]));
      $$('button[data-type]').forEach((b) => { const on = b.dataset.type === st.type; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      $$('button[data-level]').forEach((b) => { const on = b.dataset.level === st.level; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    };
    const apply = (animate = true) => {
      const terms = st.q.toLowerCase().split(/\s+/).filter(Boolean); let shown = 0, k = 0;
      rows.forEach((r) => {
        const d = r.dataset;
        const ok = terms.every((t) => d.text.includes(t)) && (!st.domain || d.domains.split(' ').includes(st.domain)) && (!st.type || d.type === st.type) && (!st.level || d.level === st.level) && (!st.year || (d.year && +d.year >= +st.year)) && (!st.origin || d.origin === st.origin) && (!st.author || d.text.includes(st.author));
        r.classList.toggle('hide', !ok);
        if (ok) { shown++; if (animate && !T.ui.reduce) { r.classList.remove('enter'); void r.offsetWidth; r.classList.add('enter'); r.style.animationDelay = Math.min(k++, 10) * 25 + 'ms'; } }
      });
      const sorted = [...rows].sort((a, b) => st.sort === 'year' ? (+b.dataset.year || 0) - (+a.dataset.year || 0) : st.sort === 'level' ? lvl[a.dataset.level] - lvl[b.dataset.level] : 0);
      sorted.forEach((r) => list.append(r));
      $('[data-shown]').textContent = shown;
      $('[data-none]').hidden = shown > 0;
      const pills = $('[data-pills]'); pills.innerHTML = '';
      const labels = { q: `“${st.q}”`, domain: sel.domain.selectedOptions[0]?.text, type: T.resourceTypes[st.type]?.label, level: T.levels[st.level], year: 'from ' + st.year, origin: sel.origin.selectedOptions[0]?.text, author: sel.author.selectedOptions[0]?.text };
      ['q', 'domain', 'type', 'level', 'year', 'origin', 'author'].forEach((key) => {
        if (!st[key]) return;
        const b = document.createElement('button'); b.type = 'button'; b.textContent = labels[key] + ' ×'; b.setAttribute('aria-label', 'Remove filter ' + labels[key]);
        b.addEventListener('click', () => { st[key] = ''; syncUI(); apply(); push(); });
        pills.append(b);
      });
    };
    const push = () => {
      const p = new URLSearchParams(); Object.entries(st).forEach(([k, v]) => { if (v && !(k === 'sort' && v === 'title')) p.set(k, v); });
      try { history.replaceState(null, '', p.toString() ? '#' + p.toString() : location.pathname); } catch (e) { /* sandboxed viewers */ }
    };
    let t;
    qEl.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { st.q = qEl.value.trim(); apply(); push(); }, 140); });
    Object.keys(sel).forEach((k) => sel[k].addEventListener('change', () => { st[k] = sel[k].value; apply(); push(); }));
    $$('button[data-type]').forEach((b) => b.addEventListener('click', () => { st.type = b.dataset.type; syncUI(); apply(); push(); }));
    $$('button[data-level]').forEach((b) => b.addEventListener('click', () => { st.level = b.dataset.level; syncUI(); apply(); push(); }));
    $('[data-reset]').addEventListener('click', () => { Object.assign(st, { q: '', domain: '', type: '', level: '', year: '', origin: '', author: '' }); syncUI(); apply(); push(); });
    addEventListener('hashchange', () => { Object.assign(st, { q: '', domain: '', type: '', level: '', year: '', origin: '', author: '', sort: 'title' }); readHash(); syncUI(); apply(); });
    syncUI(); apply(false);
  }

  // ═══ ONE RESOURCE (resource.html#<id>) ═══
  function resource() {
    const [id] = hashParts(), r = T.resources.find((x) => x.id === id), main = $('#main');
    if (!r) { main.innerHTML = notFound('resource', 'resources.html', 'Resource Hub'); return; }
    document.title = `${r.title} — ${T.site.name}`;
    const t = T.resourceTypes[r.type];
    const href = r.url || (r.internal ? u(r.internal) : null);
    const related = T.resources.filter((x) => x.id !== r.id).map((x) => ({ x, s: x.domains.filter((d) => r.domains.includes(d)).length * 2 + (x.type === r.type ? 1 : 0) + x.topics.filter((tp) => r.topics.includes(tp)).length * 2 })).filter((o) => o.s > 0).sort((a, b) => b.s - a.s).slice(0, 4).map((o) => o.x);
    main.innerHTML = `
<section class="rh"><div class="wrap">
  <nav class="crumbs label" aria-label="Breadcrumb"><a href="${u('index.html')}">Home</a><span>/</span><a href="${u('resources.html')}">Resource Hub</a><span>/</span><a href="${u('resources.html#type=' + r.type)}">${t.label}</a></nav>
  <div class="rh-grid">
    <div class="rh-copy">
      <p class="label label-dot" data-reveal>${t.single}${r.origin === 'foundation' ? ' · Foundation original' : ' · Third-party resource'}</p>
      <h1 class="display t" data-split>${esc(r.title)}</h1>
      <p class="lede" data-reveal style="--d:3">${esc(r.description)}</p>
      <div class="acts" data-reveal style="--d:4">
        ${href ? `<a class="btn" href="${href}"${r.url ? ' rel="noopener"' : ''}>${r.url ? 'Open at source' : 'Open'}</a>` : `<span class="nolink muted">${r.origin === 'foundation' ? 'In preparation — contributions welcome.' : 'No free online edition. Check your library or the publisher.'}</span>`}
        <a class="link-arrow" href="${GH.issue('report-error.yml')}" rel="noopener">Report a broken link</a>
      </div>
    </div>
    <dl class="meta" data-reveal style="--d:3">
      <div><dt class="label">Author / source</dt><dd>${esc(r.author)}</dd></div>
      <div><dt class="label">Type</dt><dd>${t.single}</dd></div>
      <div><dt class="label">Difficulty</dt><dd>${T.levels[r.difficulty]}</dd></div>
      ${r.year ? `<div><dt class="label">Published</dt><dd>${r.year}</dd></div>` : ''}
      <div><dt class="label">Domains</dt><dd class="tags">${r.domains.map((d) => `<a class="tag" href="${u('path.html#' + d)}">${esc(domainById(d)?.short || d)}</a>`).join('')}</dd></div>
      ${r.topics.length ? `<div><dt class="label">Topics</dt><dd class="tags">${r.topics.map((x) => `<span class="tag">${esc(x)}</span>`).join('')}</dd></div>` : ''}
    </dl>
  </div>
  ${r.origin === 'external' ? '<p class="note sample-note">Third-party material. The Foundation links to the legitimate source and does not host or reproduce it.</p>' : ''}
</div></section>
${related.length ? `<section class="section-sm"><div class="wrap"><p class="label rel-h">Related resources</p>${related.map((x) => resourceRow(x)).join('')}</div></section>` : ''}`;
    enhance(main); scrollTo(0, 0);
  }

  // ═══ INTERVIEW PREP: question list (interview.html) ═══
  const questionHref = (q) => u('questions/' + q.id + '.html');
  function interview() {
    set('[data-qlist]', T.questions.map((q) => `<a class="iq" href="${questionHref(q)}">
      <span class="label">${esc(T.questionFormats[q.format])}</span><span class="iq-t"><strong>${esc(q.title)}</strong><span class="muted">${esc(q.description)}</span></span><span class="tag">${T.levels[q.difficulty]}</span></a>`).join(''));
  }

  // ═══ ONE QUESTION (questions/<id>.html) ═══
  function question() {
    const id = document.body.dataset.id, i = T.questions.findIndex((x) => x.id === id), q = T.questions[i];
    const md = (name) => $(`script[data-src="${name}"]`).textContent.trim();
    const asked = $('[data-question]'), body = $('[data-body]');
    asked.innerHTML = renderMarkdown(md('question')); finishProse(asked);
    body.innerHTML = renderMarkdown(md('answer')); finishProse(body);
    T.mountWidgets?.(body);
    if (!q) { console.warn('Add this question to data/interviews.js:', id); return; }
    document.title = `${q.title} — ${T.site.name}`;
    const mins = readMins(words((md('question') + ' ' + md('answer')).replace(/<figure[\s\S]*?<\/figure>/g, '')));
    const authors = q.authors.map(author).filter(Boolean);
    set('[data-kind]', esc([T.questionFormats[q.format], T.levels[q.difficulty]].join(' · ')));
    set('[data-title]', esc(q.title));
    set('[data-meta]', `${authors.map((a) => esc(a.name)).join(', ')} · ${fmtDate(q.pubDate)} · ${mins} min read`);
    set('[data-tags]', q.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join(''));
    set('[data-authors]', `<p class="qby">Author: ${authors.map((a) => a.links?.linkedin ? `<a href="${esc(a.links.linkedin)}" rel="author noopener">${esc(a.name)}</a>` : esc(a.name)).join(', ')}</p>`);
    $('[data-edit]').href = GH.edit('questions/' + q.id + '.html');
    // sidebar: every question, with this one's sections underneath it
    const heads = $$('h2', body);
    set('[data-qnav]', T.questions.map((x) => `<li><a href="${questionHref(x)}"${x.id === id ? ' class="cur" aria-current="page"' : ''}>${esc(x.title)}</a>${x.id === id && heads.length ? `<ol>${heads.map((h) => `<li><a href="#${h.id}" data-toc="${h.id}">${esc(h.textContent)}</a></li>`).join('')}</ol>` : ''}</li>`).join(''));
    // up to three related questions: most shared tags and domains first, then the ones that follow in the bank
    const shared = (x) => 2 * x.tags.filter((t) => q.tags.includes(t)).length + x.domains.filter((d) => q.domains.includes(d)).length;
    const related = [...T.questions.slice(i + 1), ...T.questions.slice(0, i)].sort((a, b) => shared(b) - shared(a)).slice(0, 3);
    set('[data-related]', related.map((x) => `<a href="${questionHref(x)}"><span class="label">${esc(T.questionFormats[x.format])} · ${T.levels[x.difficulty]}</span><strong>${esc(x.title)}</strong></a>`).join(''));
    if (!related.length) $('[data-related-wrap]').remove();
    const links = $$('[data-toc]');
    const onScroll = () => {
      let cur = heads[0]; for (const h of heads) if (h.getBoundingClientRect().top < innerHeight * 0.3) cur = h;
      links.forEach((l) => l.classList.toggle('on', l.dataset.toc === cur?.id));
    };
    onScroll(); addEventListener('scroll', onScroll, { passive: true });
  }

  // ═══ TEAM ═══
  function team() {
    const people = T.team.filter((p) => p.listed !== false);
    const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2);
    set('[data-gidx]', T.teamGroups.map((g) => `<a href="#${g.id}"><span>${g.title}</span><span class="label">${pad2(people.filter((p) => p.group === g.id).length)}</span></a>`).join(''));
    set('[data-groups]', T.teamGroups.map((g) => {
      const list = people.filter((p) => p.group === g.id);
      return `<section class="grp" id="${g.id}"><div class="grp-h"><h2 class="h3">${g.title}</h2><p class="muted">${g.text}</p></div><div class="cards">
        ${list.map((p, i) => `<article class="card${p.open ? ' open' : ''}" data-reveal style="--d:${i % 4}">
          <div class="ph" aria-hidden="true">${p.open ? '+' : esc(initials(p.name))}</div>
          <div class="cb"><p class="label">${p.open ? 'Open seat' : esc(p.role)}</p><h3 class="nm">${esc(p.open ? p.role : p.name)}</h3>
            ${p.bio ? `<p class="muted bio">${esc(p.bio)}</p>` : ''}
            ${(p.domains || []).length ? `<div class="tags">${p.domains.map((d) => `<span class="tag">${esc(domainById(d)?.short || d)}</span>`).join('')}</div>` : ''}
            ${p.open ? `<a class="link-arrow" href="${u('contribute.html')}">How to join</a>` : `<div class="links">${Object.entries(p.links || {}).map(([k, v]) => `<a href="${v}" rel="noopener">${{ github: 'GitHub', linkedin: 'LinkedIn', site: 'Website' }[k] || k} ↗</a>`).join('')}</div>`}
          </div></article>`).join('')}
        ${list.length ? '' : `<div class="card empty"><p class="muted">No one listed yet.</p><a class="link-arrow" href="${u('contribute.html')}">Be the first</a></div>`}
      </div></section>`;
    }).join(''));
  }

  // ═══ SEARCH PAGE ═══
  function search() {
    const input = $('#page-q'), out = $('[data-results]');
    const run = () => { out.innerHTML = T.ui.searchResultsHTML(input.value); };
    const q = new URLSearchParams(location.hash.slice(1)).get('q');
    if (q) input.value = q;
    let t; input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { run(); try { history.replaceState(null, '', input.value ? '#q=' + encodeURIComponent(input.value) : location.pathname); } catch (e) {} }, 90); });
    run(); input.focus();
  }

  // founder card: any [data-founder] element, on any page; the whole card links to the team page
  function founder() {
    const fo = T.team.find((p) => p.role === 'Founder' && p.listed !== false);
    $$('[data-founder]').forEach((n) => {
      n.innerHTML = fo ? `<a class="f-cover" href="${u('team.html')}" aria-label="${esc(fo.name)}, Founder. Meet the team"></a><div class="f-ph num" aria-hidden="true">${esc(fo.name.split(' ').map((w) => w[0]).join('').slice(0, 2))}</div>
      <div><h2 class="f-name">${esc(fo.name)}</h2><span class="label f-role">Founder, The Reliability Foundation</span>
      ${fo.bio ? `<p class="f-bio">${esc(fo.bio)}</p>` : ''}
      <div class="f-links"><a class="link-arrow" href="${u('team.html')}">Meet the team</a><a class="link-arrow muted" href="${u('about.html')}">Why the Foundation exists</a></div></div>` : '';
    });
  }

  const R = { home, learn, path, blog, post, projects, project, resources, resource, team, search, interview, question };
  const pg = document.body.dataset.page;
  founder();   // every page that has a [data-founder] slot
  if (R[pg]) {
    R[pg]();
    if (['path', 'project', 'resource'].includes(pg)) addEventListener('hashchange', () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (h && !h.includes('/') && document.getElementById(h)) return; // in-page anchor (e.g. skip link)
      R[pg]();
      founder();
    });
  }
})();
