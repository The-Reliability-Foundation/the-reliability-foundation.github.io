/* ═══════════════════════════════════════════════════════════════
   The Reliability Foundation — shared site script (vanilla JS)
   Builds the header, mega-menus, mobile menu, footer and search
   from data/*.js, and adds scroll animations to every page.
   Pages are identified by <body data-page="…">; page-specific
   rendering lives in assets/js/pages.js.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const T = window.TRF;
  if (!T) { console.error('data/*.js must load before site.js'); return; }

  // Site root, worked out from this script's own URL. Works on GitHub
  // Pages project sites (/repo/), custom domains and file://.
  const ROOT = new URL('../../', document.currentScript.src);
  const u = (p) => (/^(https?:|mailto:|#)/.test(p) ? p : new URL(p, ROOT).href);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (d) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const pad2 = (n) => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GH = {
    issues: T.site.repo + '/issues',
    issue: (tpl) => `${T.site.repo}/issues/new?template=${tpl}`,
    discussions: T.site.repo + '/discussions',
    edit: (path) => `${T.site.repo}/edit/main/${path}`,
  };
  const sortedDomains = () => [...T.domains].sort((a, b) => a.order - b.order);
  const domainById = (id) => T.domains.find((d) => d.id === id);
  // first visit of the session: the mark animates on a loading screen until the page is ready
  (function () {
    const root = document.documentElement;
    if (!root.classList.contains('loading')) return;
    const t0 = performance.now(), min = matchMedia('(prefers-reduced-motion: reduce)').matches ? 200 : 1200;
    const fin = () => setTimeout(() => {
      root.classList.add('done');
      setTimeout(() => { root.classList.remove('loading', 'done'); try { sessionStorage.setItem('trf-seen', '1'); } catch (e) {} }, 650);
    }, Math.max(0, min - (performance.now() - t0)));
    document.readyState === 'complete' ? fin() : addEventListener('load', fin);
  })();

  const page = document.body.dataset.page || '';
  const here = location.pathname.split('/').pop() || 'index.html';

  // ── Glyphs: line-drawn icons for domains and focus areas ────────
  const G = {
    software: '<rect x="4" y="18" width="10" height="12"/><rect x="19" y="18" width="10" height="12"/><rect x="34" y="18" width="10" height="12"/><path d="M14 24h5M29 24h5"/><path d="M9 18V10h30v8" stroke-dasharray="2 3"/>',
    ai: '<circle cx="8" cy="12" r="2.5"/><circle cx="8" cy="24" r="2.5"/><circle cx="8" cy="36" r="2.5"/><circle cx="24" cy="8" r="2.5"/><circle cx="24" cy="19" r="2.5"/><circle cx="24" cy="29" r="2.5"/><circle cx="24" cy="40" r="2.5"/><circle cx="40" cy="18" r="2.5"/><circle cx="40" cy="30" r="2.5"/><path d="M10.5 12 21.5 8M10.5 12l11 7M10.5 24l11-5M10.5 24l11 5M10.5 36l11-7M10.5 36l11 4M26.5 8 37.5 18M26.5 19l11-1M26.5 29l11 1M26.5 40l11-10" opacity=".55"/>',
    financial: '<path d="M4 40h40"/><path d="M4 40c6 0 8-28 16-28s10 22 14 26c2.5 2.4 6 2 10 2"/><path d="M33 37.2V40M36 38.6V40M30 34.5V40"/><path d="M28 6v8M24 10h8" opacity=".55"/>',
    electronics: '<rect x="13" y="13" width="22" height="22"/><rect x="19" y="19" width="10" height="10" opacity=".55"/><path d="M18 13V5M24 13V5M30 13V5M18 43v-8M24 43v-8M30 43v-8M13 18H5M13 24H5M13 30H5M43 18h-8M43 24h-8M43 30h-8"/>',
    civil: '<path d="M2 34h44"/><path d="M6 34c4-14 12-22 18-22s14 8 18 22"/><path d="M12 34V24M18 34V16M24 34V12M30 34V16M36 34V24" opacity=".55"/><path d="M6 34v8M42 34v8"/>',
    mining: '<circle cx="10" cy="32" r="6"/><circle cx="38" cy="32" r="6"/><path d="M10 26h28M10 38h28"/><path d="M14 26l6-8h8l6 8" opacity=".55"/><path d="M24 18V6M18 10h12"/>',
    reliability: '<path d="M4 6v36h40"/><path d="M8 12c3 12 6 18 12 18h8c6 0 9-6 12-18"/><path d="M20 30v12M28 30v12" stroke-dasharray="2 3" opacity=".55"/>',
    systems: '<circle cx="6" cy="24" r="2.5"/><circle cx="42" cy="24" r="2.5"/><rect x="17" y="8" width="14" height="10"/><rect x="17" y="30" width="14" height="10"/><path d="M8.5 24H12v-11h5M12 24v11h5M31 13h5v11h3.5M31 35h5V24"/>',
    security: '<path d="M24 4 40 10v12c0 10-7 18-16 22C15 40 8 32 8 22V10z"/><rect x="18" y="21" width="12" height="10"/><path d="M20 21v-4a4 4 0 0 1 8 0v4" opacity=".55"/>',
    infrastructure: '<path d="M8 44 14 6l6 38M28 44l6-38 6 38"/><path d="M10 30h8M30 30h8M11 20h6M31 20h6" opacity=".55"/><path d="M14 10c8 6 12 6 20 0" stroke-dasharray="2 3"/>',
    network: '<circle cx="24" cy="24" r="4"/><circle cx="8" cy="10" r="3"/><circle cx="40" cy="10" r="3"/><circle cx="8" cy="38" r="3"/><circle cx="40" cy="38" r="3"/><path d="M10.5 12 21 21M37.5 12 27 21M10.5 36 21 27M37.5 36 27 27" opacity=".55"/>',
  };
  const glyph = (name, size = 48) => `<svg class="glyph" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" aria-hidden="true">${G[name] || G.network}</svg>`;
  const logo = (compact) => `<span class="logo"><span class="mark" aria-hidden="true"></span>${compact ? '' : '<span class="words"><span class="the">The</span> Reliability Foundation</span>'}</span>`;
  const ghIcon = '<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>';

  // ── Header ──────────────────────────────────────────────────────
  function isActive(href) {
    const map = { 'learn.html': ['learn.html', 'path.html', 'interview.html'], 'resources.html': ['resources.html', 'resource.html'], 'projects.html': ['projects.html', 'project.html'], 'blog.html': ['blog.html'] };
    if (page === 'post' && href === 'blog.html') return true;
    if (page === 'question') return href === 'learn.html';
    return (map[href] || [href]).includes(here);
  }
  function renderHeader() {
    const el = document.getElementById('site-header');
    if (!el) return;
    const domains = sortedDomains();
    const counts = Object.entries(T.resourceTypes).map(([k, v]) => ({ k, label: v.label, n: T.resources.filter((r) => r.type === k).length }));
    const cur = (h) => (isActive(h) ? ' aria-current="page"' : '');
    el.outerHTML = `
<header class="hdr" data-hdr>
  <div class="util"><div class="wrap util-in">
    <span class="util-note">An independent, open-source research &amp; knowledge initiative</span>
    <nav aria-label="General" class="util-nav">
      ${T.generalNav.map((l) => `<a href="${u(l.href)}"${cur(l.href)}>${esc(l.label)}</a>`).join('')}
      <a href="${T.site.github}" rel="noopener" class="gh">${ghIcon} GitHub</a>
    </nav>
  </div></div>
  <div class="bar">
    <div class="wrap bar-in">
      <a href="${u('index.html')}" class="brand" aria-label="The Reliability Foundation — home">${logo()}</a>
      <nav class="primary" aria-label="Main"><ul>
        ${T.nav.map((it, i) => it.menu
          ? `<li class="pi has-menu" data-menu="${it.menu}" data-id="${i}" data-rank="${it.rank || 0}"><button class="pl" aria-expanded="false" aria-controls="mega-${it.menu}"${cur(it.href)}>${esc(it.label)}</button></li>`
          : `<li class="pi" data-id="${i}" data-rank="${it.rank || 0}"><a class="pl" href="${u(it.href)}"${cur(it.href)}>${esc(it.label)}</a></li>`).join('')}
        <li class="pi more" hidden><button class="pl" aria-expanded="false" aria-haspopup="true" aria-controls="more-list">More</button>
          <ul class="more-list" id="more-list" hidden>${T.nav.map((it, i) => `<li data-id="${i}" hidden><a href="${u(it.href)}"${cur(it.href)}>${esc(it.label)}</a></li>`).join('')}</ul></li>
      </ul></nav>
      <div class="tools">
        <button class="search-btn" data-search-open aria-label="Search the site"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="7" cy="7" r="5"/><path d="m11 11 3.5 3.5"/></svg><span>Search</span><kbd>/</kbd></button>
        <button class="menu-btn" data-mobile-open aria-expanded="false" aria-controls="mobile-nav"><span class="bars" aria-hidden="true"><i></i><i></i></span><span class="sr-only">Menu</span></button>
      </div>
    </div>
    <div class="mega" id="mega-domains" data-mega="domains" hidden><div class="wrap mega-in">
      <div class="mega-intro">
        <p class="label">Learning Paths</p>
        <p class="mega-title">Structured journeys from first principles to advanced practice.</p>
        <a class="link-arrow" href="${u('learn.html')}">All learning paths</a>
        <a class="link-arrow" href="${u('interview.html')}">Interview prep</a>
        <a class="link-arrow muted" href="${u('contribute.html#propose-domain')}">Propose a new domain</a>
      </div>
      <ul class="mega-domains">${domains.map((d, i) => `<li style="--i:${i}"><a href="${u('path.html#' + d.id)}">${glyph(d.glyph, 34)}<span><strong>${esc(d.title)}</strong><small>${esc(d.summary)}</small></span></a></li>`).join('')}</ul>
    </div></div>
    <div class="mega" id="mega-resources" data-mega="resources" hidden><div class="wrap mega-in">
      <div class="mega-intro">
        <p class="label">Resource Hub</p>
        <p class="mega-title">A curated technical library — papers, books, tools and notes.</p>
        <a class="link-arrow" href="${u('resources.html')}">Browse all ${T.resources.length} resources</a>
        <a class="link-arrow muted" href="${u('contribute.html#suggest-resource')}">Suggest a resource</a>
      </div>
      <ul class="mega-types">${counts.map((t, i) => `<li style="--i:${i}"><a href="${u('resources.html#type=' + t.k)}"><span>${esc(t.label)}</span><span class="n">${pad2(t.n)}</span></a></li>`).join('')}</ul>
    </div></div>
  </div>
  <div class="mnav" id="mobile-nav" data-mnav hidden><div class="wrap mnav-in">
    <ul class="m-list">
      <li><a href="${u('index.html')}">Home</a></li>
      ${T.nav.filter((n) => !n.menu).map((n) => `<li><a href="${u(n.href)}">${esc(n.label)}</a></li>`).join('')}
      <li><details><summary>Learning Paths</summary><ul><li><a href="${u('learn.html')}">All paths</a></li><li><a href="${u('interview.html')}">Interview prep</a></li>${domains.map((d) => `<li><a href="${u('path.html#' + d.id)}">${esc(d.title)}</a></li>`).join('')}</ul></details></li>
      <li><details><summary>Resource Hub</summary><ul><li><a href="${u('resources.html')}">All resources</a></li>${counts.filter((t) => t.n).map((t) => `<li><a href="${u('resources.html#type=' + t.k)}">${esc(t.label)}</a></li>`).join('')}</ul></details></li>
    </ul>
    <div class="m-foot"><a href="${u('about.html')}">About</a><a href="${u('contact.html')}">Contact</a><a href="${u('contribute.html')}">Contribute</a><a href="${T.site.github}" rel="noopener">GitHub</a></div>
  </div></div>
</header>`;
    wireHeader(document.querySelector('[data-hdr]'));
  }

  function wireHeader(hdr) {
    // Responsive bar: first shrink Search to an icon, then move the least important links into "More".
    // Only phones and tablets (<= 860px, handled in CSS) get the full menu button.
    const barIn = hdr.querySelector('.bar-in');
    const items = [...hdr.querySelectorAll('.primary li.pi:not(.more)')];
    const more = hdr.querySelector('.pi.more'), moreList = more.querySelector('.more-list'), moreBtn = more.querySelector('button');
    const closeMore = () => { moreList.hidden = true; moreBtn.setAttribute('aria-expanded', 'false'); };
    moreBtn.addEventListener('click', (e) => { e.stopPropagation(); const o = moreList.hidden; moreList.hidden = !o; moreBtn.setAttribute('aria-expanded', String(o)); });
    document.addEventListener('click', closeMore);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMore(); });
    const fit = () => {
      hdr.classList.remove('tight', 'compact'); closeMore();
      items.forEach((li) => (li.hidden = false)); more.hidden = true; moreList.querySelectorAll('li').forEach((li) => (li.hidden = true));
      const q = (c) => barIn.querySelector(c).getBoundingClientRect();
      const over = () => { const b = q('.brand'), n = q('.primary'), t = q('.tools'); return n.width > 0 && (n.left < b.right + 20 || n.right > t.left - 20 || t.right > document.documentElement.clientWidth - 8 || barIn.scrollWidth > barIn.clientWidth + 1); };
      if (!over()) return;
      hdr.classList.add('tight'); if (!over()) return;
      more.hidden = false;
      for (const li of [...items].sort((a, b) => a.dataset.rank - b.dataset.rank)) {
        if (!over()) return;
        li.hidden = true; moreList.querySelector(`li[data-id="${li.dataset.id}"]`).hidden = false;
      }
      if (over()) hdr.classList.add('compact');
    };
    fit(); addEventListener('resize', fit); document.fonts?.ready.then(fit);
    const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 40);
    onScroll(); addEventListener('scroll', onScroll, { passive: true });
    let openKey = null, closeTimer;
    const panel = (k) => hdr.querySelector(`[data-mega="${k}"]`);
    const btn = (k) => hdr.querySelector(`li[data-menu="${k}"] button`);
    function open(k) {
      clearTimeout(closeTimer);
      if (openKey === k) return;
      if (openKey) shut(openKey, true);
      openKey = k; const p = panel(k); p.hidden = false;
      requestAnimationFrame(() => p.classList.add('open'));
      btn(k).setAttribute('aria-expanded', 'true');
    }
    function shut(k, instant) {
      const p = panel(k); p.classList.remove('open'); btn(k).setAttribute('aria-expanded', 'false');
      if (instant) p.hidden = true; else setTimeout(() => { if (openKey !== k) p.hidden = true; }, 300);
      if (openKey === k) openKey = null;
    }
    const later = () => { closeTimer = setTimeout(() => openKey && shut(openKey), 180); };
    const mouse = (e) => e.pointerType === 'mouse';
    hdr.querySelectorAll('li.has-menu').forEach((li) => {
      const k = li.dataset.menu;
      li.querySelector('button').addEventListener('click', () => (openKey === k ? shut(k) : open(k)));
      li.addEventListener('pointerenter', (e) => mouse(e) && open(k));
      li.addEventListener('pointerleave', (e) => mouse(e) && later());
      panel(k).addEventListener('pointerenter', (e) => mouse(e) && clearTimeout(closeTimer));
      panel(k).addEventListener('pointerleave', (e) => mouse(e) && later());
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openKey) { const k = openKey; shut(k); btn(k).focus(); } });
    document.addEventListener('click', (e) => { if (openKey && !hdr.contains(e.target)) shut(openKey); });
    const mBtn = hdr.querySelector('[data-mobile-open]'), mnav = hdr.querySelector('[data-mnav]');
    mBtn.addEventListener('click', () => {
      const isOpen = mBtn.getAttribute('aria-expanded') === 'true';
      mBtn.setAttribute('aria-expanded', String(!isOpen));
      document.documentElement.style.overflow = isOpen ? '' : 'hidden';
      if (isOpen) { mnav.classList.remove('open'); setTimeout(() => (mnav.hidden = true), 300); }
      else { mnav.style.top = hdr.getBoundingClientRect().bottom + 'px'; mnav.hidden = false; requestAnimationFrame(() => mnav.classList.add('open')); }
    });
  }

  // ── Footer ──────────────────────────────────────────────────────
  function renderFooter() {
    const el = document.getElementById('site-footer');
    if (!el) return;
    const S = T.site;
    el.outerHTML = `
<footer class="ftr dark">
  <div class="wrap">
    <div class="top"><div class="statement">
      <p class="big">Institutional in presentation. <span class="fade">Open in knowledge.</span> Collaborative in spirit.</p>
      <div class="ctas"><a class="btn" href="${S.github}" rel="noopener">Contribute on GitHub</a><a class="btn btn-ghost" href="${u('contact.html')}">Contact the Foundation</a></div>
    </div></div>
    <div class="cols">
      <div class="brandcol"><a href="${u('index.html')}" aria-label="Home">${logo()}</a><p class="muted small">${esc(S.description)}</p></div>
      ${T.footerNav.map((c) => `<nav aria-label="${esc(c.title)}"><p class="label">${esc(c.title)}</p><ul>${c.links.map(([l, h]) => `<li><a href="${u(h)}">${esc(l)}</a></li>`).join('')}${c.title === 'Contribute' ? `<li><a href="${S.github}" rel="noopener">GitHub organisation</a></li><li><a href="${GH.discussions}" rel="noopener">Discussions</a></li><li><a href="${GH.issue('report-error.yml')}" rel="noopener">Report an error</a></li>` : ''}</ul></nav>`).join('')}
      <nav aria-label="Learning paths"><p class="label">Learning Paths</p><ul>${sortedDomains().map((d) => `<li><a href="${u('path.html#' + d.id)}">${esc(d.title)}</a></li>`).join('')}</ul></nav>
    </div>
    <div class="legal">
      <p>© ${new Date().getFullYear()} ${esc(S.name)}. Independent; not affiliated with any university or institution.</p>
      <p>Content licensed <a href="${S.license.contentUrl}" rel="noopener">${S.license.content}</a> · Code licensed <a href="${S.license.codeUrl}" rel="noopener">${S.license.code}</a> · Third-party material belongs to its owners and is linked, not reproduced.</p>
    </div>
  </div>
  <div class="giant" aria-hidden="true">Reliability</div>
</footer>`;
  }

  // ── Site search (client-side, over the data files) ─────────────
  const stripMd = (s) => String(s || '').replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g, ' ').replace(/[#*_`>|\-]/g, ' ');
  function searchIndex() {
    const pages = [
      ['About the Foundation', 'about.html', 'Page', 'mission principles governance independence audiences'],
      ['Contribute', 'contribute.html', 'Page', 'github pull request issue fork workflow standards licensing'],
      ['Contact', 'contact.html', 'Page', 'email discussions advisory organisations'],
      ['Team & Network', 'team.html', 'Page', 'people founding reviewers advisors students alumni open seats'],
      ['Playground', 'playground.html', 'Page', 'simulation interactive nuclear reactor rocket jet engine redundancy failure voting'],
    ].map(([title, href, type, text]) => ({ title, href, type, text }));
    return [
      ...T.domains.map((d) => ({ title: d.title, href: 'path.html#' + d.id, type: 'Learning path', text: [d.summary, d.topics.join(' '), stripMd(d.body), (d.levels.beginner || []).concat(d.levels.intermediate || [], d.levels.advanced || []).map((m) => m.title + ' ' + m.detail).join(' '), (d.interview || []).map((q) => q.q).join(' ')].join(' ') })),
      ...T.posts.map((p) => ({ title: p.title, href: 'blog/' + p.id + '.html', type: T.postKind[p.kind], text: [p.description, p.tags.join(' ')].join(' ') })),
      ...T.projects.map((p) => ({ title: p.title, href: 'project.html#' + p.id, type: 'Project', text: [p.summary, p.problem, p.technologies.join(' '), stripMd(p.body)].join(' ') })),
      ...T.resources.map((r) => ({ title: r.title, href: 'resource.html#' + r.id, type: T.resourceTypes[r.type].single, text: [r.description, r.author, r.topics.join(' ')].join(' ') })),
      ...T.questions.map((q) => ({ title: q.title, href: 'questions/' + q.id + '.html', type: 'Interview question', text: [q.description, q.tags.join(' ')].join(' ') })),
      ...pages,
    ];
  }
  function runSearch(q) {
    const terms = q.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
    if (!terms.length) return [];
    return searchIndex().map((it) => {
      const t = it.title.toLowerCase(), x = it.text.toLowerCase();
      let score = 0;
      for (const term of terms) {
        const inT = t.includes(term), inX = x.includes(term);
        if (!inT && !inX) return null;
        score += (inT ? 10 : 0) + (x.split(term).length - 1);
      }
      const i = x.indexOf(terms[0]);
      const snip = i < 0 ? it.text.slice(0, 160) : (i > 60 ? '…' : '') + it.text.slice(Math.max(0, i - 60), i + 120) + '…';
      return { ...it, score, snip };
    }).filter(Boolean).sort((a, b) => b.score - a.score);
  }
  const mark = (s, q) => { let out = esc(s); q.toLowerCase().split(/\s+/).filter((t) => t.length > 1).forEach((t) => { out = out.replace(new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'), '<mark>$1</mark>'); }); return out; };
  function searchResultsHTML(q) {
    const res = runSearch(q);
    if (!q.trim()) return '';
    if (!res.length) return `<p class="sr-none muted">No results for “${esc(q)}”.</p>`;
    return `<p class="sr-count label">${res.length} result${res.length > 1 ? 's' : ''}</p><ol class="sr-list">${res.slice(0, 30).map((r) => `<li><a href="${u(r.href)}"><span class="label">${esc(r.type)}</span><strong>${mark(r.title, q)}</strong><span class="muted">${mark(r.snip, q)}</span></a></li>`).join('')}</ol>`;
  }
  function renderSearchModal() {
    const d = document.createElement('dialog');
    d.className = 'sdlg'; d.setAttribute('aria-label', 'Search');
    d.innerHTML = `<div class="sdlg-in"><div class="sdlg-head"><p class="label">Search the Foundation</p><button class="close" data-search-close aria-label="Close search">Esc</button></div>
      <div class="sbox"><svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="7" cy="7" r="5"/><path d="m11 11 3.5 3.5"/></svg><input type="search" id="sdlg-q" placeholder="Search articles, paths, projects, resources" autocomplete="off" aria-label="Search"></div>
      <div class="sres" data-sres aria-live="polite"></div></div>`;
    document.body.append(d);
    const input = d.querySelector('input'), out = d.querySelector('[data-sres]');
    let t;
    input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => (out.innerHTML = searchResultsHTML(input.value)), 90); });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const a = out.querySelector('a'); if (a) location.href = a.href; } });
    const openS = () => { d.showModal(); setTimeout(() => input.focus(), 40); };
    document.addEventListener('click', (e) => { if (e.target.closest('[data-search-open]')) openS(); });
    d.querySelector('[data-search-close]').addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    document.addEventListener('keydown', (e) => {
      const typing = e.target.matches('input, textarea, select, [contenteditable]');
      if ((e.key === '/' && !typing) || (e.key === 'k' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); openS(); }
    });
  }

  // ── Animations: split headlines, scroll reveals, counters ───────
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    reveal(e.target); io.unobserve(e.target);
  }), { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  const watched = new Set();
  function reveal(el) { if (el.classList.contains('in')) return; el.classList.add('in'); el.dispatchEvent(new CustomEvent('reveal')); watched.delete(el); }
  function splitWords(el) {
    let i = 0;
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(part);
          const w = document.createElement('span'); w.className = 'w';
          const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
          w.append(s); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
    });
    walk(el); el.classList.add('split');
  }
  function counter(el) {
    const to = Number(el.dataset.count), padN = Number(el.dataset.pad || 0);
    const fmt = (v) => String(Math.round(v)).padStart(padN, '0');
    if (reduce) { el.textContent = fmt(to); return; }
    el.textContent = fmt(0);
    el.addEventListener('reveal', () => {
      const t0 = performance.now();
      const step = (t) => { const p = Math.min(1, (t - t0) / 1400); el.textContent = fmt(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { once: true });
  }
  // Call after inserting new HTML so it animates in.
  function enhance(root = document) {
    root.querySelectorAll('[data-split]:not(.split)').forEach(splitWords);
    root.querySelectorAll('[data-count]:not([data-counted])').forEach((el) => { el.dataset.counted = ''; counter(el); });
    root.querySelectorAll('[data-reveal], [data-split], [data-count], [data-observe]').forEach((el) => { if (!el.classList.contains('in') && !watched.has(el)) { watched.add(el); io.observe(el); } });
    requestAnimationFrame(sweep);
  }
  // Fallback for fast scrolling and jump links.
  function sweep() {
    const line = innerHeight * 0.95;
    watched.forEach((el) => { if (el.getBoundingClientRect().top < line) { reveal(el); io.unobserve(el); } });
  }
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; sweep(); }); } }, { passive: true });

  // ── Markdown + maths + diagrams + code (blog, paths, projects) ──
  const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
  function renderMarkdown(md) {
    if (!window.marked) return `<pre>${esc(md)}</pre>`;
    const math = [];
    const hold = (tex, display) => { math.push({ tex, display }); return `@@MATH${math.length - 1}@@`; };
    let src = md.replace(/\\\$/g, '@@DOLLAR@@')
      .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => '\n\n' + hold(t, true) + '\n\n')
      .replace(/\$([^\s$](?:[^$\n]*?[^\s$])?)\$/g, (_, t) => hold(t, false));
    let html = marked.parse(src, { gfm: true });
    html = html.replace(/<p>@@MATH(\d+)@@<\/p>|@@MATH(\d+)@@/g, (_, a, b) => {
      const m = math[a ?? b];
      if (!window.katex) return esc(m.tex);
      return katex.renderToString(m.tex, { displayMode: m.display, throwOnError: false });
    }).replace(/@@DOLLAR@@/g, '$');
    return html;
  }
  // Post-process a rendered .prose element: heading ids, code highlighting,
  // copy buttons, Mermaid diagrams, external links.
  let diagrams = 0;
  function finishProse(el) {
    el.querySelectorAll('h2, h3').forEach((h) => { if (!h.id) h.id = slug(h.textContent); });
    el.querySelectorAll('table').forEach((t) => { if (!t.parentElement.classList.contains('tbl')) { const w = document.createElement('div'); w.className = 'tbl'; t.replaceWith(w); w.append(t); } });
    el.querySelectorAll('pre > code').forEach((code) => {
      const pre = code.parentElement;
      if (code.classList.contains('language-mermaid')) {
        const fig = document.createElement('figure'); fig.className = 'mermaid-wrap';
        const div = document.createElement('div'); div.className = 'mermaid'; div.textContent = code.textContent;
        fig.append(div); pre.replaceWith(fig); return;
      }
      if (window.Prism) Prism.highlightElement(code);
      const b = document.createElement('button'); b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy';
      b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(code.innerText); b.textContent = 'Copied'; } catch { b.textContent = 'Select & copy'; }
        setTimeout(() => (b.textContent = 'Copy'), 1600);
      });
      pre.append(b);
    });
    el.querySelectorAll('a[href^="http"]').forEach((a) => a.setAttribute('rel', 'noopener'));
    if (window.mermaid && el.querySelector('.mermaid')) {
      mermaid.initialize({ startOnLoad: false, theme: 'base', securityLevel: 'strict', htmlLabels: false, flowchart: { htmlLabels: false, rankSpacing: 34 }, themeVariables: { fontFamily: 'Instrument Sans Variable, system-ui, sans-serif', fontSize: '14px', primaryColor: '#fbfaf6', primaryBorderColor: '#0d1b2a', primaryTextColor: '#0d1b2a', lineColor: '#1d5b74', secondaryColor: '#ece7db', tertiaryColor: '#f5f2ea' } });
      // Explicit ids: mermaid.run() derives them from the clock, so diagrams drawn together can collide.
      el.querySelectorAll('.mermaid').forEach((node) => {
        mermaid.render('mmd-' + ++diagrams, node.textContent)
          .then(({ svg }) => (node.innerHTML = svg))
          .catch((e) => console.warn('Mermaid', e));
      });
    }
  }

  // [data-link] attributes in static HTML get their URLs from data/site.js
  function resolveLinks(root = document) {
    root.querySelectorAll('[data-link]').forEach((a) => {
      const v = a.dataset.link, [k, arg] = v.split(':');
      const map = { github: T.site.github, repo: T.site.repo, discussions: GH.discussions, issues: GH.issues, issue: GH.issue(arg), edit: GH.edit(arg), email: 'mailto:' + T.site.email };
      if (map[k]) a.href = map[k];
      if (k === 'email' && !a.textContent.trim()) a.textContent = T.site.email;
    });
    root.querySelectorAll('[data-text]').forEach((el) => { const v = el.dataset.text.split('.').reduce((o, k) => o?.[k], T); if (v != null) el.textContent = v; });
  }

  // Public helpers for pages.js
  T.ui = { u, esc, fmtDate, pad2, glyph, GH, enhance, renderMarkdown, finishProse, sortedDomains, domainById, searchResultsHTML, reduce, ROOT };

  renderHeader();
  renderFooter();
  renderSearchModal();
  resolveLinks();
  document.documentElement.classList.add('js');
  document.addEventListener('DOMContentLoaded', () => enhance());
  if (document.readyState !== 'loading') enhance();
})();
