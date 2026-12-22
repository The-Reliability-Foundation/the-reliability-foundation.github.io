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
    description: "Explain the normal, lognormal, exponential and Weibull distributions, their parameters, what happens when the parameters vary, and all the special cases.",
    pubDate: "2026-12-23",
    authors: ["ansh-sarkar"],
    format: "technical",
    difficulty: "intermediate",
    domains: ["software", "electronics", "civil"],
    tags: ["Probability distributions", "Weibull", "Reliability functions", "Hazard rate"]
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
  }
];
