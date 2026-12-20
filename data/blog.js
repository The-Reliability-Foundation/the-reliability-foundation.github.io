// ─────────────────────────────────────────────────────────────
//  BLOG & PUBLICATIONS — the list of articles.
//  Each article is a file blog/<id>.html (copy blog/post-template.html).
//  Add the article's metadata here so it appears in lists, search,
//  related articles and learning paths.
//  kind: article | research-summary | tutorial | note
//  authors: ids from data/team.js.  domains: ids from data/domains.js
// ─────────────────────────────────────────────────────────────
window.TRF = window.TRF || {};
TRF.posts = [
  {
    id: "weibull-in-forty-lines",
    title: "Weibull analysis in forty lines of Python",
    description: "Fit a Weibull distribution to censored failure data, read the shape parameter, and see where your population sits on the bathtub curve.",
    pubDate: "2026-12-15",
    authors: ["trf-editorial"],
    kind: "tutorial",
    domains: ["electronics", "mining"],
    tags: ["Weibull", "life data", "Python", "tutorial"],
    sample: true
  },
  {
    id: "calibration-is-reliability",
    title: "Calibration is a reliability property",
    description: "A model that is right 90% of the time when it says 90% can be safely acted on. How to measure that, and fix it with one parameter.",
    pubDate: "2026-12-08",
    authors: ["trf-editorial"],
    kind: "research-summary",
    domains: ["ai"],
    tags: ["calibration", "uncertainty", "evaluation"],
    sample: true
  },
  {
    id: "five-nines-is-a-distribution",
    title: "“Five nines” is a statement about distributions, not averages",
    description: "Availability targets hide how downtime is spread out. A short guide to what 99.999% really promises, with the arithmetic.",
    pubDate: "2026-11-28",
    updated: "2026-12-10",
    authors: ["trf-editorial"],
    kind: "article",
    domains: ["software"],
    tags: ["availability", "SLOs", "mathematics"],
    sample: true
  }
];
