// ─────────────────────────────────────────────────────────────
//  LEARNING-PATH DOMAINS
//  One object per domain. Adding an object here adds the domain to
//  the navbar, mobile menu, footer, homepage and learning-path index.
//  Its page is  path.html#<id>
//
//  `body` is Markdown inside String.raw`...` so LaTeX backslashes work.
//  Inside body: don't use the backtick character ` or the sequence ${
//  Maths: $inline$ and $$display$$.  See docs/MAINTAINING.md.
// ─────────────────────────────────────────────────────────────
window.TRF = window.TRF || {};
TRF.domains = [
  {
    id: "software",
    title: "Software Reliability",
    short: "Software",
    order: 1,
    summary: "How software fails, how to measure it, and how to build services that keep working when parts of them don't.",
    glyph: "software",
    topics: [
      "Software testing",
      "Fault tolerance",
      "Failure analysis",
      "Dependability",
      "Software metrics",
      "Reliability modelling",
      "SLOs & error budgets",
      "Chaos engineering"
    ],
    prerequisites: [
      {
        title: "Programming in one language",
        detail: "Comfortable reading and writing Python, Go, Java or similar."
      },
      { title: "Basic probability", detail: "Random variables, expectation, the exponential distribution." },
      {
        title: "How a web service runs",
        detail: "Processes, networks, load balancers, databases — at a diagram level."
      }
    ],
    levels: {
      beginner: [
        {
          title: "Faults, errors, failures",
          detail: "The dependability vocabulary and why the distinction matters when you debug."
        },
        {
          title: "Testing that finds failures",
          detail: "Unit, integration and property-based tests; what coverage does and doesn't tell you."
        },
        { title: "Availability arithmetic", detail: "Nines, downtime budgets, series and parallel components." }
      ],
      intermediate: [
        {
          title: "SLIs, SLOs and error budgets",
          detail: "Choosing indicators users feel, setting objectives, alerting on burn rate."
        },
        {
          title: "Fault-tolerance patterns",
          detail: "Timeouts, retries with jitter, circuit breakers, bulkheads, graceful degradation."
        },
        {
          title: "Incident analysis",
          detail: "Blameless postmortems, contributing factors, and turning findings into fixes."
        }
      ],
      advanced: [
        {
          title: "Reliability growth models",
          detail: "Goel–Okumoto, Musa–Okumoto; when the models help and when they mislead."
        },
        {
          title: "Chaos and fault injection",
          detail: "Designing experiments with a hypothesis, steady state and a bounded blast radius."
        },
        {
          title: "Distributed-systems failure modes",
          detail: "Partial failure, metastable states, retry storms and correlated outages."
        }
      ]
    },
    applications: [
      { sector: "Cloud & SaaS", text: "SLO-driven release policies and on-call practice." },
      { sector: "Payments", text: "Idempotency and exactly-once effects under retries." },
      { sector: "Embedded & automotive", text: "Static analysis and coding standards for safety-relevant code." }
    ],
    caseStudies: [
      {
        title: "Ariane 5 Flight 501",
        year: "1996",
        summary: "Reused inertial-reference software raised an unhandled overflow converting a 64-bit float to a 16-bit integer. Both redundant units failed identically, and the rocket broke up about 40 seconds after launch.",
        lesson: "Redundancy does not protect against a common-mode software fault. Reused code must be re-validated against the new operating envelope."
      },
      {
        title: "Therac-25 radiation overdoses",
        year: "1985–87",
        summary: "A race condition in a radiotherapy machine's control software, combined with removed hardware interlocks, delivered massive overdoses to patients.",
        lesson: "Software cannot be the only safety barrier, and user-reported anomalies are evidence, not noise."
      }
    ],
    interview: [
      {
        level: "beginner",
        q: "What is the difference between a fault, an error and a failure?",
        a: "A fault is the cause (for example a bug). An error is the incorrect internal state the fault produces when activated. A failure is when the delivered service deviates from what users should get. Not every fault causes an error, and not every error reaches the user."
      },
      {
        level: "beginner",
        q: "Two services in series are each 99.9% available. What is the end-to-end availability?",
        a: "About 99.8%: 0.999 × 0.999 = 0.998. Series components multiply, so availability falls as dependencies are added."
      },
      {
        level: "intermediate",
        q: "Why add jitter to retries?",
        a: "Without jitter, many clients that failed at the same moment retry at the same moment, creating synchronised load spikes that can keep a recovering service down. Randomised backoff spreads the retries out."
      },
      {
        level: "advanced",
        q: "What is a metastable failure?",
        a: "A state where a system stays degraded after the original trigger is gone, because the recovery work itself (retries, cache refills, queue backlogs) sustains the overload. Fixes target the sustaining loop, not the trigger."
      }
    ],
    sample: true,
    body: String.raw`
## Overview

Software does not wear out, but it does fail — when an input, timing or environment reaches a path that was never exercised. Software reliability is the probability that a program runs without failure for a stated period under a stated **operational profile**: the real mix of inputs and conditions it meets in use.

This path starts with vocabulary and testing, moves through the practice of running reliable services, and ends with the models and experiments used to reason about large distributed systems.

## Fundamental concepts

- **Dependability** is the umbrella: availability, reliability, safety, integrity and maintainability.
- **Fault tolerance** keeps delivering service despite faults, through redundancy, isolation and recovery.
- **Service level objectives** turn "reliable enough" into a number users would recognise, and an **error budget** turns that number into a release policy.

## Mathematical foundations

With a constant failure rate $\lambda$, reliability over time $t$ is

$$
R(t) = e^{-\lambda t}, \qquad \text{MTTF} = \frac{1}{\lambda}.
$$

Steady-state availability depends on both failure and repair:

$$
A = \frac{\text{MTTF}}{\text{MTTF} + \text{MTTR}}.
$$

For $n$ independent components in series, $A_{\text{sys}} = \prod_i A_i$; for redundant components in parallel, $A_{\text{sys}} = 1 - \prod_i (1 - A_i)$.
`
  },
  {
    id: "ai",
    title: "AI Reliability",
    short: "AI",
    order: 2,
    summary: "Making learned systems dependable — robust to shift, honest about uncertainty, tested like software and monitored like infrastructure.",
    glyph: "ai",
    topics: [
      "Model robustness",
      "Evaluation",
      "Uncertainty",
      "Calibration",
      "Interpretability",
      "Testing ML systems",
      "Safety",
      "Monitoring & drift"
    ],
    prerequisites: [
      {
        title: "Machine-learning basics",
        detail: "Training, validation, overfitting; one framework such as PyTorch or scikit-learn."
      },
      { title: "Probability & statistics", detail: "Conditional probability, likelihood, confidence intervals." },
      { title: "Software engineering habits", detail: "Version control, tests, reproducible environments." }
    ],
    levels: {
      beginner: [
        {
          title: "Evaluation beyond accuracy",
          detail: "Held-out splits, slices, confusion matrices and why one number hides failures."
        },
        {
          title: "Calibration",
          detail: "Reliability diagrams, expected calibration error and temperature scaling."
        },
        { title: "Documenting models", detail: "Model cards and datasheets: intended use and known limits." }
      ],
      intermediate: [
        {
          title: "Distribution shift",
          detail: "Covariate, label and concept shift; detecting it and deciding what to do."
        },
        {
          title: "Behavioural testing",
          detail: "Invariance, directional and minimum-functionality tests for models."
        },
        {
          title: "Uncertainty estimation",
          detail: "Ensembles, MC dropout, conformal prediction and selective prediction."
        }
      ],
      advanced: [
        { title: "Robustness", detail: "Corruption and adversarial robustness; certified bounds and their cost." },
        {
          title: "Evaluating LLM systems",
          detail: "Benchmark contamination, judge reliability, variance across seeds and prompts."
        },
        {
          title: "Monitoring in production",
          detail: "Proxy metrics without labels, drift alarms and safe rollback."
        }
      ]
    },
    applications: [
      { sector: "Healthcare", text: "Abstaining when uncertain and deferring to a clinician." },
      { sector: "Finance", text: "Credit models that stay valid as populations shift." },
      { sector: "Autonomy", text: "Perception that degrades predictably in fog, glare and rain." }
    ],
    caseStudies: [
      {
        title: "Over-confident deep networks",
        year: "2017",
        summary: "Guo et al. showed that modern, highly accurate networks were systematically over-confident compared to older, less accurate ones, and that a single learned temperature restored much of the calibration.",
        lesson: "Accuracy and trustworthy confidence are different properties and must be measured separately.",
        url: "https://arxiv.org/abs/1706.04599"
      }
    ],
    interview: [
      {
        level: "beginner",
        q: "What does it mean for a classifier to be calibrated?",
        a: "Among all predictions made with confidence p, about a fraction p are correct. A model that says 90% should be right about 90% of the time it says so."
      },
      {
        level: "intermediate",
        q: "Your model's offline accuracy is high but production complaints are rising. Where do you look first?",
        a: "Check whether production inputs differ from the evaluation data (distribution shift), whether the label definition has drifted, and whether specific slices are failing. Then check the pipeline itself — feature skew between training and serving is a common cause."
      },
      {
        level: "advanced",
        q: "When is conformal prediction preferable to ensembles for uncertainty?",
        a: "When you need a distribution-free coverage guarantee under exchangeability, for example prediction sets that contain the true label 95% of the time. Ensembles give useful but uncalibrated uncertainty and no formal guarantee."
      }
    ],
    sample: true,
    body: String.raw`
## Overview

A model can score well on a benchmark and still be unreliable: confident when it is wrong, brittle to small changes in input, silent when the world shifts beneath it. AI reliability treats a model as a component in a system and asks the same questions reliability engineering asks of any component — how does it fail, how often, how would we know, and what happens next.

This path covers **robustness, evaluation, uncertainty, interpretability, testing, safety and monitoring**, and connects each to practices that already exist in software and systems engineering.

## Fundamental concepts

- **Calibration**: stated confidence matches observed accuracy.
- **Distribution shift**: the data a model meets in use differs from the data it learned from.
- **Selective prediction**: a reliable system knows when to abstain and hand over.

## Mathematical foundations

Expected calibration error compares accuracy and confidence across $M$ confidence bins $B_m$:

$$
\mathrm{ECE} = \sum_{m=1}^{M} \frac{|B_m|}{n} \,\bigl|\operatorname{acc}(B_m) - \operatorname{conf}(B_m)\bigr|.
$$

Split conformal prediction gives a set $C(x)$ with guaranteed coverage $\Pr\{y \in C(x)\} \ge 1-\alpha$, using the $\lceil (n+1)(1-\alpha) \rceil / n$ quantile of calibration scores.
`
  },
  {
    id: "financial",
    title: "Financial Reliability",
    short: "Financial",
    order: 3,
    summary: "Reliability ideas applied to money — models that hold under stress, systems that settle correctly, and institutions that recover from disruption.",
    glyph: "financial",
    topics: [
      "Model risk",
      "Operational resilience",
      "Tail risk",
      "Backtesting",
      "Survival analysis",
      "Trading-system safeguards"
    ],
    prerequisites: [
      { title: "Probability & statistics", detail: "Distributions, variance, correlation, regression." },
      { title: "Financial basics", detail: "Returns, portfolios, how a trade is executed and settled." }
    ],
    levels: {
      beginner: [
        {
          title: "What can fail in finance",
          detail: "Model, market, operational and technology failures — and how they interact."
        },
        {
          title: "Measuring risk",
          detail: "Volatility, Value-at-Risk and Expected Shortfall, with their blind spots."
        }
      ],
      intermediate: [
        { title: "Backtesting honestly", detail: "Look-ahead bias, overfitting and multiple testing." },
        {
          title: "Operational resilience",
          detail: "Important business services, impact tolerances and severe-but-plausible scenarios."
        }
      ],
      advanced: [
        {
          title: "Tail dependence",
          detail: "Copulas, correlation breakdown and why diversification fails when it matters."
        },
        {
          title: "Kill switches and controls",
          detail: "Pre-trade limits and automated safeguards for algorithmic trading."
        }
      ]
    },
    applications: [
      { sector: "Banking", text: "Impact tolerances for critical services under regulatory resilience regimes." },
      { sector: "Trading", text: "Deployment controls and pre-trade risk checks." }
    ],
    caseStudies: [
      {
        title: "Knight Capital",
        year: "2012",
        summary: "An incomplete deployment left obsolete order-routing code active on one server. In about 45 minutes the firm sent millions of unintended orders and lost roughly $440 million.",
        lesson: "Deployment is a reliability event. Dead code, manual rollouts and missing kill switches combine into failures no single control would allow."
      }
    ],
    interview: [
      {
        level: "beginner",
        q: "Why is Expected Shortfall often preferred to Value-at-Risk?",
        a: "VaR gives a loss threshold but says nothing about how bad losses beyond it are. Expected Shortfall averages the losses in the tail, and it is a coherent risk measure, so it rewards diversification consistently."
      },
      {
        level: "intermediate",
        q: "What is look-ahead bias in a backtest?",
        a: "Using information in the simulation that would not have been available at the time of the decision, such as revised data or future index membership. It makes strategies look better than they could have been."
      }
    ],
    sample: true,
    body: String.raw`
## Overview

Financial systems fail in ways reliability engineers would recognise: hidden common causes, components that are reliable alone but fragile together, and rare events that dominate outcomes. This path borrows the tools of reliability — failure modes, redundancy, survival analysis, stress testing — and applies them to models, markets and the infrastructure that moves money.

## Mathematical foundations

At confidence level $\alpha$, Expected Shortfall averages losses beyond VaR:

$$
\mathrm{ES}_\alpha = \frac{1}{1-\alpha}\int_\alpha^1 \mathrm{VaR}_u \, du.
$$
`
  },
  {
    id: "electronics",
    title: "Electronics Reliability",
    short: "Electronics",
    order: 4,
    summary: "Why components wear out, how to test them faster than real time, and how to predict field life from the lab.",
    glyph: "electronics",
    topics: [
      "Physics of failure",
      "Accelerated life testing",
      "Weibull analysis",
      "Derating",
      "Thermal design",
      "Qualification"
    ],
    prerequisites: [
      {
        title: "Circuits basics",
        detail: "Ohm's law, passive components, semiconductor devices at an intuitive level."
      },
      { title: "Basic statistics", detail: "Histograms, distributions, fitting a line." }
    ],
    levels: {
      beginner: [
        {
          title: "The bathtub curve",
          detail: "Infant mortality, useful life and wear-out — and what each says about a population."
        },
        { title: "Weibull analysis", detail: "Fitting life data with censoring and reading shape and scale." }
      ],
      intermediate: [
        {
          title: "Accelerated testing",
          detail: "Arrhenius, Eyring and Coffin–Manson models; HTOL and thermal cycling."
        },
        {
          title: "Derating and thermal design",
          detail: "Margins that turn datasheet limits into long field life."
        }
      ],
      advanced: [
        { title: "Physics of failure", detail: "Electromigration, solder fatigue, TDDB and their models." },
        { title: "Qualification strategy", detail: "Sample sizes, acceptance criteria and standards." }
      ]
    },
    applications: [
      { sector: "Automotive", text: "Mission profiles and qualification for under-hood electronics." },
      { sector: "Power electronics", text: "Thermal cycling life of modules in inverters and drives." }
    ],
    interview: [
      {
        level: "beginner",
        q: "What does a Weibull shape parameter above 1 tell you?",
        a: "The failure rate increases with age: the population is in wear-out. Below 1 means decreasing failure rate (early failures); equal to 1 means a constant rate."
      },
      {
        level: "intermediate",
        q: "How does the Arrhenius model accelerate a life test?",
        a: "It assumes the failure rate of a thermally activated mechanism scales with exp(−Ea/kT). Testing at higher temperature multiplies the rate by a predictable acceleration factor, so test hours translate into field hours."
      }
    ],
    sample: true,
    body: String.raw`
## Overview

Electronic components fail through physical mechanisms — diffusion, fatigue, corrosion, dielectric breakdown — that depend on temperature, voltage, humidity and cycling. Electronics reliability links those mechanisms to statistics, so a few thousand hours in a chamber can say something credible about ten years in the field.

## Mathematical foundations

The two-parameter Weibull reliability function with shape $\beta$ and scale $\eta$:

$$
R(t) = \exp\!\left[-\left(\frac{t}{\eta}\right)^{\beta}\right], \qquad h(t) = \frac{\beta}{\eta}\left(\frac{t}{\eta}\right)^{\beta-1}.
$$

The Arrhenius acceleration factor between use and stress temperatures:

$$
\mathrm{AF} = \exp\!\left[\frac{E_a}{k}\left(\frac{1}{T_{\text{use}}} - \frac{1}{T_{\text{stress}}}\right)\right].
$$
`
  },
  {
    id: "civil",
    title: "Civil Reliability",
    short: "Civil",
    order: 5,
    summary: "Structures and infrastructure as reliability problems — loads, resistances, and the probability that one exceeds the other.",
    glyph: "civil",
    topics: [
      "Structural reliability",
      "Limit states",
      "FORM/SORM",
      "Load & resistance factors",
      "Deterioration",
      "Infrastructure resilience"
    ],
    prerequisites: [
      { title: "Structural mechanics", detail: "Stress, strain, beams and frames." },
      { title: "Probability", detail: "Normal and lognormal distributions, joint distributions." }
    ],
    levels: {
      beginner: [
        { title: "Load versus resistance", detail: "The limit-state idea and the probability of failure." },
        {
          title: "Safety factors explained",
          detail: "How partial factors in design codes encode reliability targets."
        }
      ],
      intermediate: [
        { title: "Reliability index", detail: "FORM, the design point and the meaning of β." },
        {
          title: "Monte Carlo for structures",
          detail: "Crude and importance sampling for small failure probabilities."
        }
      ],
      advanced: [
        { title: "Time-dependent reliability", detail: "Corrosion, fatigue and inspection-updated reliability." },
        { title: "System-level resilience", detail: "Networks of bridges, pipes and grids under hazards." }
      ]
    },
    applications: [
      { sector: "Bridges", text: "Inspection planning from updated reliability estimates." },
      { sector: "Codes & standards", text: "Calibrating partial factors to target reliability levels." }
    ],
    caseStudies: [
      {
        title: "Tacoma Narrows Bridge",
        year: "1940",
        summary: "Four months after opening, the suspension bridge's deck twisted itself apart in a moderate wind through aeroelastic flutter.",
        lesson: "A failure mode outside the design model cannot be covered by a safety factor. Model completeness is part of reliability."
      }
    ],
    interview: [
      {
        level: "beginner",
        q: "What is a limit state?",
        a: "A condition beyond which a structure no longer meets a design requirement — for example collapse (ultimate) or excessive deflection (serviceability). Written as g(X) = R − S, failure is g < 0."
      }
    ],
    sample: true,
    body: String.raw`
## Overview

Every structure is a bet that resistance will exceed load for its whole life. Civil reliability makes the bet explicit: model the uncertainty in loads, materials and geometry, and compute the probability the limit state is crossed. Design codes quietly embed these calculations; this path brings them into view.

## Mathematical foundations

With independent normal resistance $R$ and load $S$, the reliability index and failure probability are

$$
\beta = \frac{\mu_R - \mu_S}{\sqrt{\sigma_R^2 + \sigma_S^2}}, \qquad P_f = \Phi(-\beta).
$$
`
  },
  {
    id: "mining",
    title: "Mining Reliability",
    short: "Mining",
    order: 6,
    summary: "Keeping heavy equipment, conveyors and processing plants running in harsh, remote conditions where downtime is costly and safety is paramount.",
    glyph: "mining",
    topics: [
      "Reliability-centred maintenance",
      "Condition monitoring",
      "Availability & OEE",
      "Spares optimisation",
      "Equipment failure data"
    ],
    prerequisites: [
      { title: "Mechanical basics", detail: "Bearings, gearboxes, hydraulics and drive trains." },
      { title: "Spreadsheet & basic statistics", detail: "Averages, distributions and simple fitting." }
    ],
    levels: {
      beginner: [
        {
          title: "Availability and OEE",
          detail: "How mines measure equipment performance — and the common miscounts."
        },
        {
          title: "Maintenance strategies",
          detail: "Run-to-failure, preventive, condition-based and their trade-offs."
        }
      ],
      intermediate: [
        {
          title: "Reliability-centred maintenance",
          detail: "Functions, failure modes and consequences to choose tasks."
        },
        {
          title: "Condition monitoring",
          detail: "Vibration, oil analysis and thermography on fixed and mobile plant."
        }
      ],
      advanced: [
        { title: "Spares and repair optimisation", detail: "Inventory levels for long-lead critical components." }
      ]
    },
    applications: [
      { sector: "Haulage", text: "Haul-truck component life and change-out planning." },
      { sector: "Processing", text: "Conveyor and crusher availability across the plant." }
    ],
    interview: [
      {
        level: "beginner",
        q: "Why can a fleet have high availability but low utilisation?",
        a: "Availability counts time the equipment could work; utilisation counts time it actually did. Queuing, operator shortages or blocked haul roads keep available trucks idle."
      }
    ],
    sample: true,
    body: String.raw`
## Overview

Mining puts machines in dust, vibration, heat and remoteness, often running around the clock. A single failed conveyor drive can stop a whole plant. Mining reliability combines failure data, maintenance strategy and condition monitoring to keep production flowing safely.

## Mathematical foundations

For a component with Weibull life $(\beta, \eta)$ replaced preventively at age $T$, the long-run cost rate is

$$
C(T) = \frac{c_p R(T) + c_f\,[1 - R(T)]}{\int_0^T R(t)\,dt},
$$

where $c_p$ and $c_f$ are planned and failure replacement costs. When $\beta > 1$ and $c_f > c_p$, an optimal $T^*$ exists.
`
  }
];
