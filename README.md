# The Reliability Foundation — website

Website for The Reliability Foundation, an independent, open-source research and knowledge initiative on reliability engineering.

**Plain HTML, CSS and vanilla JavaScript.** No framework, no build step, no `npm install`, no database, no login. The repository *is* the website.

## See it locally

Double-click `index.html`. Everything works straight from your disk.

Or, to mimic the live server:

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

## How it works

```
index.html, about.html, …      one HTML file per page
blog/<slug>.html               one HTML file per article (Markdown inside)
questions/<id>.html            one HTML file per interview question (Markdown inside)
path.html#<domain>             one template for every learning path
project.html#<id>              one template for every project
resource.html#<id>             one template for every resource

data/                          ← THE CONTENT. Most changes happen here.
  site.js                      site name, GitHub links, email, navigation, taxonomies
  domains.js                   learning-path domains (navbar, homepage, paths update themselves)
  resources.js                 Resource Hub entries
  blog.js                      article list (title, date, authors, tags)
  projects.js                  projects & collaborations
  interviews.js                interview prep: the anonymised question bank
  team.js                      people and open seats

assets/css/style.css           the whole design system (tokens at the top)
assets/js/site.js              header, mega-menus, footer, search, animations, Markdown/maths rendering
assets/js/pages.js             fills each page from the data files
assets/js/visuals.js           the two animated homepage figures
assets/vendor/                 marked, KaTeX, Prism, Mermaid — stored locally, no CDN needed
assets/fonts/                  Instrument Sans, IBM Plex Mono — self-hosted

scripts/check.mjs              content checker (needs only Node, nothing to install)
docs/MAINTAINING.md            step-by-step: add a domain, article, resource, project, person
```

The header, menus and footer are written once in `assets/js/site.js` and drawn on every page from `data/site.js`, so you never edit navigation in twenty files.

## Deploying to GitHub Pages

1. Push this folder to a GitHub repository.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. Push to `main`. `.github/workflows/deploy.yml` checks the content, writes `sitemap.xml` and `robots.txt` for the live address, and publishes.

For a custom domain, set it under Settings → Pages.

## Before launch — replace placeholders

| What | Where |
|---|---|
| GitHub organisation, repository, email | `data/site.js` (top of file) and `.github/ISSUE_TEMPLATE/config.yml` |
| Sample content | every entry with `sample: true` — edit or delete |
| Team | `data/team.js` |

## Trade-off to know about

Pages built from data (learning paths, projects, resources) are filled in by JavaScript in the browser. Google indexes these, but less reliably than plain HTML. The static pages (home, about, articles) carry their full text and metadata in the HTML. If search ranking becomes important later, a static site generator can pre-render the same data files without changing them.

## Licence

Code: MIT. Content in `data/` and `blog/`: CC BY 4.0. See `LICENSE`.
