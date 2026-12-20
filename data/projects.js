// ─────────────────────────────────────────────────────────────
//  PROJECTS & COLLABORATIONS   — page: project.html#<id>
//  kind:   research | opensource | advisory | collaboration
//  status: proposed | active | completed | paused
//  Projects with status "completed" are shown as case studies.
//  domains: ids from data/domains.js.  body: Markdown (String.raw).
// ─────────────────────────────────────────────────────────────
window.TRF = window.TRF || {};
TRF.projects = [
  {
    id: "advisory-practice",
    title: "Reliability advisory — engagement model",
    summary: "How the Foundation works with organisations on reliability reviews, while keeping methods and lessons open.",
    kind: "advisory",
    status: "proposed",
    domains: ["software", "ai"],
    start: "2027-02-01",
    problem: "Organisations want independent reliability reviews. The Foundation wants every engagement to leave something reusable for the open community.",
    contributors: ["Foundation team"],
    technologies: ["SLO reviews", "FMEA", "evaluation audits"],
    collaborate: "Organisations interested in a review can start a conversation through the contact page.",
    sample: true,
    body: String.raw`
## Approach

1. **Scope** — agree the system, the failure modes that matter and the decisions the review should inform.
2. **Review** — architecture walkthrough, failure analysis and evidence gathering.
3. **Report** — findings ranked by risk, with concrete actions.
4. **Give back** — with the client's agreement, publish anonymised methods and templates.
`
  },
  {
    id: "llm-eval-variance",
    title: "How reliable are LLM evaluations?",
    summary: "Measuring how much benchmark scores move with prompt wording, sampling seed and judge model — before anyone ranks models on them.",
    kind: "research",
    status: "proposed",
    domains: ["ai"],
    start: "2027-01-15",
    problem: "Model comparisons are often reported as single scores. If those scores shift by several points with harmless changes to the prompt or the random seed, rankings built on them are not reliable.",
    contributors: ["Open to contributors"],
    technologies: ["Python", "Hugging Face Datasets", "statistics"],
    collaborate: "Seeking contributors with evaluation experience and compute to run repeated trials.",
    sample: true,
    body: String.raw`
## Technical approach

- Select a small set of open benchmarks and open-weight models.
- Re-run each evaluation across prompt paraphrases, seeds and judge models.
- Report variance components and the minimum score gap that is distinguishable from noise.

## Expected outputs

A short paper, an open dataset of runs, and a checklist for reporting evaluation results with uncertainty.
`
  },
  {
    id: "open-weibull-toolkit",
    title: "Open Weibull Toolkit",
    summary: "A small, well-documented Python package and notebook set for life-data analysis, written for students first.",
    kind: "opensource",
    status: "active",
    domains: ["electronics", "mining"],
    start: "2026-09-01",
    problem: "Students meet Weibull analysis in spreadsheets or expensive commercial tools. Open libraries exist but assume prior knowledge. There is no gentle, tested path from a column of failure times to a defensible maintenance decision.",
    contributors: ["Open to contributors"],
    technologies: ["Python", "NumPy", "SciPy", "Jupyter", "pytest"],
    collaborate: "Wanted: worked examples from real (anonymised) equipment data, and reviewers for the statistics.",
    sample: true,
    body: String.raw`
## Technical approach

- Maximum-likelihood fitting with right- and interval-censoring.
- Every function documented with the equation it implements and a citation.
- Notebooks that mirror the Electronics and Mining learning paths.
- Property-based tests against closed-form results.

## Roadmap

1. Two- and three-parameter Weibull with confidence bounds.
2. Probability plots and goodness-of-fit.
3. Optimal preventive-replacement calculator.
`
  },
  {
    id: "student-hardware-audit",
    title: "Reliability review kit for student hardware teams",
    summary: "A one-day review format — FMEA, derating check and test plan — for student satellite, robotics and racing teams.",
    kind: "collaboration",
    status: "completed",
    domains: ["electronics"],
    start: "2026-07-01",
    end: "2026-10-30",
    problem: "Student hardware teams lose months to failures that a structured review would have caught: under-rated parts, untested connectors, single points of failure in power.",
    contributors: ["TRF contributors"],
    technologies: ["FMEA", "derating guidelines", "spreadsheets"],
    outcomes: [
      { value: "1 day", label: "Review format, start to sign-off" },
      { value: "3", label: "Templates: FMEA, derating, test plan" },
      { value: "Open", label: "Licensed CC BY 4.0" }
    ],
    collaborate: "Run the kit with your team and send improvements as a pull request.",
    sample: true,
    body: String.raw`
## Technical approach

The kit walks a team through three artefacts in sequence: a functional block diagram, an FMEA scored on severity, occurrence and detection, and a derating check of every power-path component against conservative limits. The output is a prioritised test plan.

## What we learned

- Teams found the block diagram the most useful step; most single points of failure were visible there before any scoring.
- Detection scores were consistently optimistic. The kit now asks "what test would show this?" before a score is allowed.
`
  }
];
