# Maintainer guide

You need: a text editor and a browser. Open `index.html` to preview any change.

Before a pull request, run the checker (needs Node 18+, nothing to install):

```bash
node scripts/check.mjs
```

It tells you, in plain words, if a field is missing, an id is duplicated, a domain id is misspelled or an article file is missing. GitHub runs it automatically on every pull request.

**Two rules for data files:**
- They are JavaScript. Keep commas between entries and quotes around text.
- Long Markdown text (`body`) sits inside `` String.raw`…` `` so LaTeX backslashes work. Inside it, don't type a backtick `` ` `` or `${`.

---

## Add a new domain (learning path)

1. Open `data/domains.js`. Copy a whole `{ … }` entry (e.g. `civil`) and paste it at the end of the list.
2. Change the fields:

   | Field | Meaning |
   |---|---|
   | `id` | lowercase, hyphens: `aerospace`. The page becomes `path.html#aerospace` |
   | `title` / `short` | `Aerospace Reliability` / `Aerospace` |
   | `order` | position in menus |
   | `summary` | one sentence |
   | `glyph` | icon name from `G` in `assets/js/site.js` (add a new SVG there if you like) |
   | `topics`, `prerequisites`, `levels`, `applications`, `caseStudies`, `interview` | lists — follow the existing entries |
   | `body` | Markdown: `## Overview`, `## Fundamental concepts`, `## Mathematical foundations` |

That's all. The domain appears in the navbar mega-menu, mobile menu, footer, homepage, learning-path index, Resource Hub filters and search.

## Add a module to a learning path

In the domain's entry, add a line under `levels.beginner`, `levels.intermediate` or `levels.advanced`:

```js
{ title: "Availability arithmetic", detail: "Nines, downtime budgets, series and parallel components." },
```

Modules are numbered automatically.

## Add a blog post

1. Copy `blog/post-template.html` to `blog/<slug>.html` (e.g. `blog/fmea-basics.html`).
2. In the new file, change `data-id="post-template"` on the `<body>` line to your slug, and the `<title>` / `description` in the `<head>`.
3. Write the article in Markdown between `<script type="text/markdown">` and `</script>`:
   - maths: `$inline$` and `$$display$$`; write a literal dollar sign as `\$`
   - code: fenced blocks with a language (```` ```python ````) — highlighted, with a Copy button
   - diagrams: ```` ```mermaid ```` fences
   - tables, images, links: normal Markdown
   - end with `## References`
4. Add an entry at the top of `data/blog.js`:

   ```js
   {
     id: "fmea-basics",                 // same as the file name
     title: "FMEA in practice",
     description: "One or two sentences.",
     pubDate: "2027-01-15",
     authors: ["trf-editorial"],        // ids from data/team.js
     kind: "tutorial",                  // article | research-summary | tutorial | note
     domains: ["electronics"],          // ids from data/domains.js
     tags: ["FMEA"]
   },
   ```

Reading time, contents list, author box and related articles are generated.

## Add a resource

Add an entry to `data/resources.js`:

```js
{
  id: "unique-kebab-id",
  title: "Resource title",
  description: "One or two sentences in your own words.",
  author: "Author or organisation",
  type: "paper",                 // paper | book | notes | docs | tool | dataset | video | tutorial | math | template | repo | interview
  domains: ["ai"],
  difficulty: "intermediate",    // beginner | intermediate | advanced
  year: 2024,
  url: "https://legitimate-source.example/",
  origin: "external",            // or "foundation" with  internal: "blog/your-post.html"
  topics: ["calibration"]
},
```

Link only to legitimate sources (publisher, author page, arXiv, DOI, official docs). Never upload copies of copyrighted material.

To add a new resource **type**, add it to `TRF.resourceTypes` in `data/site.js`.

## Add an interview question

Everything is in `data/interviews.js`. The repository is public, so the bank is **anonymised and never organised by company**.

Before adding a question:

1. Remove company, product, internal system and people names.
2. Rewrite the scenario in your own words, change the industry detail and the numbers, and keep the skill being tested.
3. Leave out the interview year, location and anything else that points to a source.
4. Do not add it if it breaks an agreement someone signed. Anonymising does not undo that.

Do not put original wording or sources in this repository, its issues, pull requests or commit messages.

Each question is a page, like a blog post:

1. Copy `questions/question-template.html` to `questions/<id>.html`. Change `data-id` on the `<body>` line, the `<title>` and the `description`.
2. Write the question and the answer in Markdown in the two `<script type="text/markdown">` blocks. `##` headings appear in the sidebar. Diagrams use ```` ```mermaid ```` fences.
3. Add an entry to `data/interviews.js`: `id` (same as the file name), `title`, `description` (the question in a sentence or two), `pubDate`, `authors`, `format`, `difficulty`, `domains`, `tags`.
4. Run `node scripts/check.mjs`.

For an interactive widget, put `<div data-widget="name"></div>` on its own line in the answer. Widgets are defined in `assets/js/widgets.js`.

New formats go in `TRF.questionFormats`.

## Add a project

Add an entry to `data/projects.js` (copy an existing one). `status: "completed"` shows it as a case study with an `outcomes` row. `body` is Markdown for the technical approach.

## Add a team member

Add an entry to `data/team.js`:

```js
{
  id: "firstname-lastname",
  name: "Firstname Lastname",
  role: "Technical reviewer — AI Reliability",
  group: "reviewers",            // founding | researchers | reviewers | advisors | contributors | students | alumni | collaborators
  bio: "One sentence.",
  domains: ["ai"],
  links: { github: "https://github.com/username" }
},
```

`open: true` lists an open seat. Only state roles and affiliations the person is entitled to claim.

## Change navigation, links or email

All in `data/site.js`. No page needs editing.

## Change the design

Colours, fonts and spacing are CSS variables at the top of `assets/css/style.css`. Page-specific styles are further down, each under a `[data-page="…"]` heading. Animations switch off automatically for visitors who ask for reduced motion.

## Add a completely new page

Copy `about.html`, rename it, change `data-page`, the `<title>` and the content inside `<main>`. Add it to `TRF.nav` or `TRF.footerNav` in `data/site.js` if it should appear in menus.
