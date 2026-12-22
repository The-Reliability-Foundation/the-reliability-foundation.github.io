// Content checker — no install needed, just Node 18+.
//   node scripts/check.mjs                  → validate data files
//   node scripts/check.mjs https://site.url → also write sitemap.xml and robots.txt
// Runs automatically on every pull request (see .github/workflows).
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ctx = {}; ctx.window = ctx; vm.createContext(ctx); // data files assign to window.TRF, as in the browser
for (const f of ['site', 'domains', 'resources', 'blog', 'projects', 'team', 'interviews']) {
  try { vm.runInContext(fs.readFileSync(path.join(root, 'data', f + '.js'), 'utf8'), ctx, { filename: `data/${f}.js` }); }
  catch (e) { console.error(`✗ data/${f}.js has a syntax error:\n  ${e.message}`); process.exit(1); }
}
const T = ctx.TRF;
const errors = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const need = (file, obj, fields) => fields.forEach((k) => { if (obj[k] === undefined || obj[k] === '') err(file, `"${obj.id ?? obj.title}" is missing "${k}"`); });
const unique = (file, list) => { const seen = new Set(); list.forEach((x) => { if (seen.has(x.id)) err(file, `duplicate id "${x.id}"`); seen.add(x.id); }); };
const idOk = (file, x) => { if (!/^[a-z0-9-]+$/.test(x.id || '')) err(file, `id "${x.id}" must be lowercase letters, digits and hyphens`); };
const domainIds = new Set(T.domains.map((d) => d.id));
const teamIds = new Set(T.team.map((t) => t.id));
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '');

unique('data/domains.js', T.domains);
T.domains.forEach((d) => {
  idOk('data/domains.js', d);
  need('data/domains.js', d, ['id', 'title', 'short', 'order', 'summary', 'levels', 'body']);
  for (const l of ['beginner', 'intermediate', 'advanced']) if (!Array.isArray(d.levels?.[l])) err('data/domains.js', `"${d.id}" levels.${l} must be a list`);
});
unique('data/resources.js', T.resources);
T.resources.forEach((r) => {
  idOk('data/resources.js', r);
  need('data/resources.js', r, ['id', 'title', 'description', 'author', 'type', 'domains', 'difficulty']);
  if (!T.resourceTypes[r.type]) err('data/resources.js', `"${r.id}" has unknown type "${r.type}"`);
  if (!T.levels[r.difficulty]) err('data/resources.js', `"${r.id}" has unknown difficulty "${r.difficulty}"`);
  (r.domains || []).forEach((x) => domainIds.has(x) || err('data/resources.js', `"${r.id}" refers to unknown domain "${x}"`));
  if (r.url && !/^https:\/\//.test(r.url)) err('data/resources.js', `"${r.id}" url should start with https://`);
  if (r.internal && !fs.existsSync(path.join(root, r.internal.split('#')[0]))) err('data/resources.js', `"${r.id}" internal path "${r.internal}" does not exist`);
});
unique('data/blog.js', T.posts);
T.posts.forEach((p) => {
  idOk('data/blog.js', p);
  need('data/blog.js', p, ['id', 'title', 'description', 'pubDate', 'kind', 'authors']);
  if (!isDate(p.pubDate)) err('data/blog.js', `"${p.id}" pubDate must look like 2027-01-31`);
  if (!T.postKind[p.kind]) err('data/blog.js', `"${p.id}" has unknown kind "${p.kind}"`);
  if (!fs.existsSync(path.join(root, 'blog', p.id + '.html'))) err('data/blog.js', `"${p.id}" has no file blog/${p.id}.html`);
  p.authors.forEach((a) => teamIds.has(a) || err('data/blog.js', `"${p.id}" author "${a}" is not in data/team.js`));
  p.domains.forEach((x) => domainIds.has(x) || err('data/blog.js', `"${p.id}" refers to unknown domain "${x}"`));
});
fs.readdirSync(path.join(root, 'blog')).filter((f) => f.endsWith('.html') && f !== 'post-template.html').forEach((f) => {
  if (!T.posts.some((p) => p.id + '.html' === f)) err('blog/' + f, 'has no entry in data/blog.js');
});
unique('data/projects.js', T.projects);
T.projects.forEach((p) => {
  idOk('data/projects.js', p);
  need('data/projects.js', p, ['id', 'title', 'summary', 'kind', 'status', 'start', 'problem']);
  if (!T.projectKind[p.kind]) err('data/projects.js', `"${p.id}" has unknown kind "${p.kind}"`);
  if (!T.projectStatus[p.status]) err('data/projects.js', `"${p.id}" has unknown status "${p.status}"`);
  (p.domains || []).forEach((x) => domainIds.has(x) || err('data/projects.js', `"${p.id}" refers to unknown domain "${x}"`));
});
unique('data/team.js', T.team);
T.team.forEach((t) => {
  need('data/team.js', t, ['id', 'name', 'role', 'group']);
  if (!T.teamGroups.some((g) => g.id === t.group)) err('data/team.js', `"${t.id}" has unknown group "${t.group}"`);
});

const iv = 'data/interviews.js';
unique(iv, T.questions);
T.questions.forEach((q) => {
  idOk(iv, q);
  need(iv, q, ['id', 'title', 'description', 'pubDate', 'authors', 'format', 'difficulty', 'domains', 'tags']);
  if (!fs.existsSync(path.join(root, 'questions', q.id + '.html'))) err(iv, `"${q.id}" has no file questions/${q.id}.html`);
  (q.authors || []).forEach((a) => teamIds.has(a) || err(iv, `"${q.id}" author "${a}" is not in data/team.js`));
  if ('company' in q) err(iv, `"${q.id}" has a "company" field: the public bank is anonymised`);
  if (!T.questionFormats[q.format]) err(iv, `"${q.id}" has unknown format "${q.format}"`);
  if (!T.levels[q.difficulty]) err(iv, `"${q.id}" has unknown difficulty "${q.difficulty}"`);
  (q.domains || []).forEach((x) => domainIds.has(x) || err(iv, `"${q.id}" refers to unknown domain "${x}"`));
});

fs.readdirSync(path.join(root, 'questions')).filter((f) => f.endsWith('.html') && f !== 'question-template.html').forEach((f) => {
  if (!T.questions.some((q) => q.id + '.html' === f)) err('questions/' + f, 'has no entry in data/interviews.js');
});

if (errors.length) { console.error(`✗ ${errors.length} problem(s):\n  ` + errors.join('\n  ')); process.exit(1); }
console.log(`✓ Content OK — ${T.domains.length} domains, ${T.resources.length} resources, ${T.posts.length} posts, ${T.projects.length} projects, ${T.team.length} people, ${T.questions.length} interview questions`);

const site = process.argv[2];
if (site) {
  const base = site.replace(/\/?$/, '/');
  const pages = ['', 'about.html', 'contact.html', 'contribute.html', 'team.html', 'projects.html', 'blog.html', 'learn.html', 'interview.html', 'resources.html', 'search.html', 'playground.html', ...T.posts.map((p) => `blog/${p.id}.html`), ...T.questions.map((q) => `questions/${q.id}.html`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `  <url><loc>${base}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(root, 'sitemap.xml'), xml);
  fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${base}sitemap.xml\n`);
  console.log(`✓ Wrote sitemap.xml (${pages.length} pages) and robots.txt for ${base}`);
}
