// ─────────────────────────────────────────────────────────────
//  INTERVIEW PREP — the public question bank  (page: interview.html)
//
//  This repository is PUBLIC. Questions here are anonymised.
//   • No company names, products, internal system names or people.
//   • No interview year, location or round that could identify a source.
//   • Nothing covered by an NDA or copied from a paid source.
//
//  Each question is a page, like a blog post: questions/<id>.html holds the
//  text, and this list holds its title and tags. Order here = sidebar order.
// ─────────────────────────────────────────────────────────────
window.TRF = window.TRF || {};

TRF.questionFormats = {
  'case-study': 'Case study',
  task: 'Task / take-home',
  design: 'System design',
  technical: 'Technical',
  behavioural: 'Behavioural',
  other: 'Other',
};

TRF.questions = [
  {
    id: "autonomous-car-rbd-fmeca",
    title: "Reliability block diagram and FMECA of a driverless electric car",
    description: "Draw the reliability block diagram for an autonomous (driverless) electric car. Carry out a FMECA and list the major failure modes by RPN. Assume data wherever required.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "case-study",
    difficulty: "advanced",
    domains: ["electronics", "ai", "software"],
    tags: ["Autonomous vehicles", "Reliability block diagram", "FMECA", "RPN", "MIL-STD-1629A"]
  },
  {
    id: "autonomous-car-fault-tree",
    title: "Fault tree analysis of a driverless electric car",
    description: "For the same autonomous electric car, carry out a fault tree analysis of three failures: sensor data misinterpretation, actuator malfunction and decision-making algorithm failure. Give the minimal cut sets, estimate probabilities over a 10-year life and propose mitigations.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "case-study",
    difficulty: "advanced",
    domains: ["electronics", "ai", "software"],
    tags: ["Autonomous vehicles", "Fault tree analysis", "Minimal cut sets", "ISO 26262"]
  },
  {
    id: "accuracy-vs-precision",
    title: "Difference between accuracy and precision",
    description: "What is the difference between accuracy and precision? Give examples.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "beginner",
    domains: ["electronics", "software", "ai"],
    tags: ["Measurement", "Accuracy", "Precision", "Bias and variance"]
  },
  {
    id: "common-reliability-distributions",
    title: "Normal, lognormal, exponential and Weibull distributions",
    description: "Explain the normal, lognormal, exponential and Weibull distributions, their parameters, what happens when the parameters vary, and all the special cases. Which is used in which case, and how do you interpret the Weibull parameters?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "electronics", "civil"],
    tags: ["Probability distributions", "Weibull", "Lognormal", "Reliability functions", "Hazard rate"]
  },
  {
    id: "reliability-standards-by-domain",
    title: "Reliability and safety standards by domain",
    description: "Which reliability and safety standards do you know in each domain, including MIL standards and MISRA C? What do they cover?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "electronics", "ai"],
    tags: ["Standards", "MIL-STD", "MISRA C", "Functional safety", "FMECA"]
  },
  {
    id: "triple-modular-redundancy",
    title: "Triple modular redundancy and voting systems",
    description: "Explain triple modular redundancy and where it is applied. How do voting, M-out-of-N and other schemes reach consensus in multi-modular redundant systems?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "advanced",
    domains: ["electronics", "software", "civil"],
    tags: ["Redundancy", "TMR", "M-out-of-N", "Voting", "Reliability block diagram"]
  },
  {
    id: "oop-in-c",
    title: "Object-oriented programming in C",
    description: "Is object-oriented programming possible in C? If so, how do you implement it?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "electronics"],
    tags: ["C", "Object-oriented programming", "Function pointers", "Embedded"]
  },
  {
    id: "c-storage-classes-memory-endianness",
    title: "C storage classes, memory, latency and endianness",
    description: "What are the storage classes in C? Discuss memory layout, latencies, and big-endian and little-endian architectures.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "electronics"],
    tags: ["C", "Storage classes", "Memory", "Endianness", "Embedded"]
  },
  {
    id: "software-testing-types",
    title: "Types of software testing and how to find bugs",
    description: "What are the different types of testing? Cover white box, black box, integration testing, pair programming and how you find bugs.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "ai"],
    tags: ["Testing", "Debugging", "Code coverage", "Verification"]
  },
  {
    id: "embedded-programming-concepts",
    title: "Core concepts of embedded programming",
    description: "What do you need to know to write reliable firmware for a microcontroller? Cover the key concepts of embedded programming.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["electronics", "software"],
    tags: ["C", "Embedded", "Interrupts", "RTOS", "Firmware"]
  },
  {
    id: "closed-loop-open-loop-testing",
    title: "Closed-loop and open-loop testing",
    description: "How do closed-loop and open-loop testing work? Take an example system and explain in detail.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["electronics", "software"],
    tags: ["Testing", "Embedded", "Control systems", "HIL", "Verification"]
  },
  {
    id: "conditional-probability-bayes",
    title: "Conditional probability and Bayes' theorem",
    description: "Explain conditional probability and Bayes' theorem in detail. How are they applied?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "ai", "electronics"],
    tags: ["Probability", "Bayes theorem", "Reliability functions"]
  },
  {
    id: "probability-quality-sampling-inspection",
    title: "Conditional probability in quality sampling and inspection",
    description: "Three suppliers, one sampling plan: trace defects back with Bayes, then work out acceptance, outgoing quality and ASN.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "case-study",
    difficulty: "advanced",
    domains: ["electronics", "software"],
    tags: ["Probability", "Bayes theorem", "Quality", "Sampling", "IQC"]
  },
  {
    id: "what-is-reliability",
    title: "What is reliability?",
    description: "What do you understand by reliability?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "beginner",
    domains: ["software", "electronics", "civil"],
    tags: ["Fundamentals", "Reliability functions"]
  },
  {
    id: "mtbf-mttr-mttf",
    title: "MTBF, MTTR and MTTF",
    description: "What is the difference between MTBF, MTTR and MTTF?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "beginner",
    domains: ["software", "electronics"],
    tags: ["Fundamentals", "Metrics", "Availability"]
  },
  {
    id: "kaplan-meier-analysis",
    title: "Kaplan–Meier analysis",
    description: "What is Kaplan–Meier analysis?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "electronics", "ai"],
    tags: ["Survival analysis", "Censored data", "Reliability functions", "Probability"]
  },
  {
    id: "critical-failure-mode",
    title: "Identifying the most critical failure mode",
    description: "How do you identify the most critical failure mode?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["electronics", "software"],
    tags: ["FMECA", "RPN", "Criticality", "MIL-STD-1629A"]
  },
  {
    id: "led-bulb-accelerated-life-test",
    title: "Accelerated life test of LED bulbs",
    description: "In an accelerated life test of LED bulbs, what did you find? How did you define failure and choose the test conditions such as temperature, why did three bulbs fail, and what did a deeper analysis show?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "case-study",
    difficulty: "advanced",
    domains: ["electronics"],
    tags: ["Accelerated life testing", "Arrhenius", "LED", "Failure analysis", "Weibull"]
  },
  {
    id: "determine-product-reliability",
    title: "How to determine the reliability of a product",
    description: "Given a product, how will you determine its reliability?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "design",
    difficulty: "intermediate",
    domains: ["electronics", "software"],
    tags: ["Fundamentals", "Reliability prediction", "Testing", "LED"]
  },
  {
    id: "improve-product-reliability",
    title: "How to improve the reliability of a product",
    description: "Given the same product, how will you improve its reliability?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "design",
    difficulty: "intermediate",
    domains: ["electronics", "software"],
    tags: ["Fundamentals", "Design for reliability", "Derating", "LED"]
  },
  {
    id: "python-list-tuple-set-dict",
    title: "Python list, tuple, set and dictionary",
    description: "What is the difference between a list, a tuple, a set and a dictionary in Python?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "beginner",
    domains: ["software", "ai"],
    tags: ["Python", "Data structures"]
  },
  {
    id: "python-lambda-functions",
    title: "Lambda functions in Python",
    description: "What are lambda functions?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "beginner",
    domains: ["software", "ai"],
    tags: ["Python", "Functions"]
  },
  {
    id: "numpy-broadcasting",
    title: "NumPy broadcasting",
    description: "What is NumPy broadcasting?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "ai"],
    tags: ["Python", "NumPy", "Vectorisation"]
  },
  {
    id: "detecting-outliers",
    title: "Detecting outliers",
    description: "How would you detect outliers?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "ai"],
    tags: ["Python", "Statistics", "Data quality"]
  },
  {
    id: "correlation-vs-covariance",
    title: "Correlation and covariance",
    description: "What is the difference between correlation and covariance?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "ai"],
    tags: ["Python", "Statistics", "Probability"]
  },
  {
    id: "pandas-apply-map-vectorized",
    title: "apply(), map() and vectorised operations",
    description: "What is the difference between apply(), map() and vectorised operations?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "ai"],
    tags: ["Python", "pandas", "NumPy", "Vectorisation"]
  },
  {
    id: "reliability-project-walkthrough",
    title: "Walking through a reliability project",
    description: "Walk me through a reliability project from your CV. What did you do, which methods did you use and why?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "behavioural",
    difficulty: "intermediate",
    domains: ["electronics", "software"],
    tags: ["Project discussion", "Fundamentals"]
  },
  {
    id: "reliability-allocation",
    title: "Reliability allocation methods",
    description: "How do you allocate a system reliability target to its subsystems, and how would you justify a new allocation method?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["electronics", "software"],
    tags: ["Reliability allocation", "Design for reliability", "MIL-HDBK-338B"]
  },
  {
    id: "bayesian-updating-reliability",
    title: "Bayesian updating of reliability estimates",
    description: "How have you used, or would you use, Bayesian updating to estimate reliability?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "advanced",
    domains: ["electronics", "software"],
    tags: ["Bayes theorem", "Probability", "Reliability functions", "Testing"]
  },
  {
    id: "rbd-system-reliability-fmeca",
    title: "System reliability from a block diagram, then FMECA",
    description: "A coolant system has a power supply (R = 0.98), two pumps of which one is needed (0.90 each), three temperature sensors voting 2 of 3 (0.95 each), a controller (0.99) and a heat exchanger (0.97), otherwise in series. Find the system reliability. If an FMECA is needed, how would you carry it out?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "case-study",
    difficulty: "intermediate",
    domains: ["electronics", "software"],
    tags: ["Reliability block diagram", "FMECA", "RPN", "Redundancy"]
  },
  {
    id: "software-reliability",
    title: "Software reliability",
    description: "What is software reliability, how does it differ from hardware reliability, and how is it measured?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software"],
    tags: ["Software reliability", "Testing", "Reliability functions"]
  },
  {
    id: "c-structures",
    title: "Structures and unions in C",
    description: "What is a structure in C? Explain padding, alignment and how it differs from a union.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "beginner",
    domains: ["electronics", "software"],
    tags: ["C", "Embedded", "Memory"]
  },
  {
    id: "uart-gpio",
    title: "UART and GPIO",
    description: "What are GPIO and UART, and how do they work?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "beginner",
    domains: ["electronics", "software"],
    tags: ["Embedded", "UART", "GPIO", "Firmware"]
  },
  {
    id: "logic-gates-fault-tree-analysis",
    title: "Logic gates and fault tree analysis",
    description: "Which logic gates do you know, and how are they used in fault tree analysis?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "beginner",
    domains: ["electronics", "software"],
    tags: ["Digital logic", "Fault tree analysis", "Minimal cut sets"]
  },
  {
    id: "uav-navigation-sensor-fault-analysis",
    title: "Intermittent sensor spikes and restarts in a flight navigation unit",
    description: "Vibration spikes and servo-triggered restarts with a clean data link: find the hardware causes and prove which one it is.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "case-study",
    difficulty: "advanced",
    domains: ["electronics", "software"],
    tags: ["Avionics", "FMEA", "Power integrity", "Vibration", "Failure analysis"]
  },
  {
    id: "flight-software-stale-data",
    title: "Stale sensor data in flight control software",
    description: "A servo command is sometimes computed from old data, only under heavy load. Diagnose, contain and prove the fix.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "case-study",
    difficulty: "advanced",
    domains: ["electronics", "software"],
    tags: ["Avionics", "Real time", "RTOS", "Race conditions", "Embedded"]
  },
  {
    id: "redundant-flight-computer-reliability",
    title: "Mission reliability of a chain with a redundant flight computer",
    description: "A five-block guidance chain must reach 0.999999 for a 2 hour flight. Calculate it, add redundancy and find what defeats it.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "case-study",
    difficulty: "advanced",
    domains: ["electronics", "software"],
    tags: ["Avionics", "Reliability block diagram", "Fault tree analysis", "Redundancy", "Common cause"]
  },
  {
    id: "hardware-in-the-loop-fault-isolation",
    title: "Isolating a fault on a hardware-in-the-loop rig",
    description: "The vehicle leaves its path while every message and command looks fine. Isolate the fault and validate the rig.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "case-study",
    difficulty: "advanced",
    domains: ["electronics", "software"],
    tags: ["Avionics", "HIL", "Testing", "Fault injection", "Verification"]
  },
  {
    id: "integrated-subsystem-reliability-evidence",
    title: "Is an integrated flight subsystem reliable enough?",
    description: "Good predictions, yet wrong commands in closed loop. What evidence would let you recommend flight?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "case-study",
    difficulty: "advanced",
    domains: ["electronics", "software"],
    tags: ["Avionics", "Bayes theorem", "FMEA", "Fault tree analysis", "Software reliability"]
  },
  {
    id: "pfmea-payment-server",
    title: "PFMEA for a payment processing server",
    description: "Which standard would you use for a process FMEA of a server that authorises card payments, and how would you carry it out?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "design",
    difficulty: "intermediate",
    domains: ["software", "financial"],
    tags: ["PFMEA", "FMECA", "AIAG & VDA", "Servers"]
  },
  {
    id: "preliminary-hazard-analysis",
    title: "Preliminary hazard list and analysis",
    description: "An online trading exchange is being designed. How would you build a preliminary hazard list and carry out a preliminary hazard analysis, especially for periods of high market volatility?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "design",
    difficulty: "intermediate",
    domains: ["software", "financial"],
    tags: ["PHA", "PHL", "MIL-STD-882E", "Risk assessment"]
  },
  {
    id: "hazop-study",
    title: "HAZOP studies",
    description: "What is a HAZOP, and how would you apply it to a process or a data flow?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "mining"],
    tags: ["HAZOP", "IEC 61882", "Risk assessment", "Safety"]
  },
  {
    id: "event-tree-analysis",
    title: "Event tree analysis and probabilistic risk assessment",
    description: "What is event tree analysis, and how does it fit into a probabilistic risk assessment?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "civil"],
    tags: ["Event tree analysis", "PRA", "Probability", "Risk assessment"]
  },
  {
    id: "monte-carlo-reliability-testing",
    title: "Planning a reliability test with Monte Carlo simulation",
    description: "How would you set up a reliability test for a small handheld electronic device, such as an access token or scanner, and use Monte Carlo simulation to predict its reliability under different stresses?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "design",
    difficulty: "advanced",
    domains: ["electronics", "software"],
    tags: ["Monte Carlo", "Stress-strength", "Testing", "Reliability functions"]
  },
  {
    id: "control-charts-spc",
    title: "Control charts and statistical process control",
    description: "How do you use control charts to tell whether a manufacturing process is stable? Explain with a machined or stamped part.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["electronics", "civil"],
    tags: ["SPC", "Control charts", "Quality"]
  },
  {
    id: "process-capability",
    title: "Process capability and Six Sigma",
    description: "What do Cp and Cpk tell you, and how would you improve a process that is not capable?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["electronics", "civil"],
    tags: ["Process capability", "Six Sigma", "Quality", "SPC"]
  },
  {
    id: "hypothesis-testing",
    title: "Hypothesis testing for process decisions",
    description: "A supplier says their parts average 50 units of strength. Your sample says 50.6. How do you decide whether the process has changed?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["electronics", "software", "ai"],
    tags: ["Statistics", "Hypothesis testing", "Quality", "Probability"]
  },
  {
    id: "robust-design-taguchi",
    title: "Robust design and the Taguchi method",
    description: "What is robust design, and how do orthogonal arrays and signal-to-noise ratios help?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "advanced",
    domains: ["electronics", "civil"],
    tags: ["Robust design", "Taguchi", "Design of experiments", "Quality"]
  },
  {
    id: "reliability-growth-crow-amsaa",
    title: "Reliability growth testing and Crow-AMSAA",
    description: "During development you test, fix and retest. How do you tell whether reliability is improving?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "advanced",
    domains: ["electronics", "software"],
    tags: ["Reliability growth", "Crow-AMSAA", "Duane", "Testing"]
  },
  {
    id: "generation-adequacy-renewables",
    title: "Capacity and demand reliability of a renewable power system",
    description: "A remote settlement is to be powered by solar panels and a battery. How would you assess whether supply will meet demand reliably?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "case-study",
    difficulty: "advanced",
    domains: ["electronics", "civil", "ai"],
    tags: ["Power systems", "LOLP", "Monte Carlo", "Capacity planning"]
  },
  {
    id: "fitting-a-distribution",
    title: "Fitting a distribution to data",
    description: "You have measured data, such as demand, wind speed or times to failure. How do you choose a distribution and check that it fits?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["electronics", "software", "ai"],
    tags: ["Statistics", "Probability distributions", "Weibull", "Data quality"]
  },
  {
    id: "concurrency-threads-locks",
    title: "Concurrency, parallelism and deadlock",
    description: "How do concurrency and parallelism differ? How do race conditions and deadlocks arise, and how do you prevent them in a large simulation?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software"],
    tags: ["Concurrency", "Multithreading", "Deadlock", "C++"]
  },
  {
    id: "rtos-determinism-jitter",
    title: "Determinism and jitter in a real-time operating system",
    description: "How would you verify that a real-time operating system on an embedded board is deterministic? What would you measure and how?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "advanced",
    domains: ["electronics", "software"],
    tags: ["RTOS", "Real time", "Jitter", "Embedded", "Testing"]
  },
  {
    id: "distributed-systems-fundamentals",
    title: "Distributed systems, APIs and consistency",
    description: "You are designing a service that runs on many machines and exposes an API. How do you handle consistency, partial failure and retries, and how do you test it?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "design",
    difficulty: "advanced",
    domains: ["software"],
    tags: ["Distributed systems", "Consensus", "API design", "Testing"]
  },
  {
    id: "observability-slo",
    title: "Observability, SLOs and error budgets",
    description: "How would you monitor the health of a large fleet of servers or network devices, and decide when reliability is good enough?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software"],
    tags: ["Observability", "SRE", "Monitoring", "Availability"]
  },
  {
    id: "transit-routing-algorithms",
    title: "Journey planning on a public transport network",
    description: "How would you design a fast journey planner for a city's buses and trains? Compare graph search with timetable-based algorithms.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "design",
    difficulty: "advanced",
    domains: ["software"],
    tags: ["Algorithms", "Graphs", "Data structures", "Parallel computing"]
  },
  {
    id: "data-pipeline-design",
    title: "Designing a data pipeline and its storage",
    description: "Design a pipeline that moves large volumes of data from several sources into a store that people can query. How do you keep it correct and fast?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "design",
    difficulty: "intermediate",
    domains: ["software", "ai"],
    tags: ["Data pipelines", "Databases", "SQL", "Scalability"]
  },
  {
    id: "deployment-containers-cicd",
    title: "Containers, orchestration and safe releases",
    description: "How do you take code from a commit to production reliably? Explain containers, orchestration and release strategies.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software"],
    tags: ["DevOps", "Docker", "Kubernetes", "CI/CD"]
  },
  {
    id: "llm-in-safety-verification",
    title: "Using a language model in safety-critical verification",
    description: "You want to use a large language model to help verify safety-critical software. How can this be done responsibly under a standard such as DO-178C?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "design",
    difficulty: "advanced",
    domains: ["software", "ai"],
    tags: ["AI", "DO-178C", "Verification", "Tool qualification"]
  },
  {
    id: "rsa-key-security",
    title: "RSA, key generation and the quantum threat",
    description: "How does RSA work? What makes a key weak, does using more than two primes help, and what does quantum computing change?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "advanced",
    domains: ["software"],
    tags: ["Cryptography", "RSA", "Security", "Quantum computing"]
  },
  {
    id: "game-theory-resource-sharing",
    title: "Game theory for sharing limited resources",
    description: "Several users or devices compete for shared computing or network capacity. How can game theory model this, and what is a Nash equilibrium?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "advanced",
    domains: ["software", "ai"],
    tags: ["Game theory", "Nash equilibrium", "Optimisation"]
  },
  {
    id: "sharpe-and-performance-metrics",
    title: "Judging a trading strategy's risk-adjusted performance",
    description: "You have a trading signal with good returns. Which measures tell you whether it is any good?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["financial", "software"],
    tags: ["Quant finance", "Sharpe ratio", "Factor models", "Risk"]
  },
  {
    id: "backtesting-pitfalls",
    title: "Backtesting a trading strategy",
    description: "How would you design and backtest a momentum or mean-reversion strategy so that the result can be trusted?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["financial", "software"],
    tags: ["Quant finance", "Backtesting", "Technical indicators", "Testing"]
  },
  {
    id: "value-at-risk-expected-shortfall",
    title: "Value at Risk and expected shortfall",
    description: "What is Value at Risk, how is it calculated, and why is expected shortfall often preferred?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["financial"],
    tags: ["Quant finance", "VaR", "Risk management", "Monte Carlo"]
  },
  {
    id: "portfolio-optimisation",
    title: "Portfolio optimisation and asset allocation",
    description: "How does mean-variance portfolio optimisation work, and where does it go wrong?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["financial"],
    tags: ["Quant finance", "Portfolio optimisation", "Correlation", "Risk"]
  },
  {
    id: "derivatives-pricing-risk-neutral",
    title: "Derivatives and risk-neutral pricing",
    description: "Explain forwards, futures, swaps and options, and how risk-neutral valuation prices an option.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "advanced",
    domains: ["financial"],
    tags: ["Quant finance", "Options", "Black-Scholes", "Stochastic calculus", "Monte Carlo"]
  },
  {
    id: "time-series-stationarity",
    title: "Time series analysis and volatility",
    description: "What does stationarity mean, and how would you model and forecast a time series such as prices or demand?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["financial", "ai", "software"],
    tags: ["Time series", "Econometrics", "Statistics", "Forecasting"]
  },
  {
    id: "statistical-arbitrage-pairs",
    title: "Statistical arbitrage and pairs trading",
    description: "What is statistical arbitrage? How would you build and risk-manage a pairs trade?",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "advanced",
    domains: ["financial"],
    tags: ["Quant finance", "Statistical arbitrage", "Cointegration", "Time series"]
  }
];
