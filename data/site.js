// ─────────────────────────────────────────────────────────────
//  SITE CONFIGURATION — change these first.
//  Navigation, taxonomies and site-wide links live here so no page
//  has to be edited by hand when something changes.
// ─────────────────────────────────────────────────────────────
window.TRF = window.TRF || {};

TRF.site = {
  name: 'The Reliability Foundation',
  tagline: 'Institutional in presentation. Open in knowledge. Collaborative in spirit.',
  description: 'An independent, open-source research and knowledge initiative advancing reliability engineering and the science of reliable systems.',
  founded: 2026,
  // TODO: replace with the real GitHub organisation, repository and email
  github: 'https://github.com/reliability-foundation',
  repo: 'https://github.com/reliability-foundation/website',
  email: 'hello@reliability.foundation',
  license: {
    content: 'CC BY 4.0', contentUrl: 'https://creativecommons.org/licenses/by/4.0/',
    code: 'MIT', codeUrl: 'https://opensource.org/license/mit',
  },
};

// Primary navigation. "menu" items get a mega-menu generated from data.
TRF.nav = [   // rank: lower hides first when the bar runs out of room (it moves into "More")
  { label: 'Team & Network', href: 'team.html', rank: 1 },
  { label: 'Projects & Collaborations', href: 'projects.html', rank: 2 },
  { label: 'Blogs', href: 'blog.html', rank: 3 },
  { label: 'Learning Paths', href: 'learn.html', menu: 'domains', rank: 6 },
  { label: 'Resource Hub', href: 'resources.html', menu: 'resources', rank: 5 },
  { label: 'Playground', href: 'playground.html', rank: 4 },
];
TRF.generalNav = [
  { label: 'Home', href: 'index.html' },
  { label: 'About', href: 'about.html' },
  { label: 'Contact', href: 'contact.html' },
];
TRF.footerNav = [
  { title: 'Foundation', links: [['About', 'about.html'], ['Team & Network', 'team.html'], ['Contact', 'contact.html']] },
  { title: 'Our Work', links: [['Projects & Collaborations', 'projects.html'], ['Blogs & Publications', 'blog.html']] },
  { title: 'Knowledge', links: [['Learning Paths', 'learn.html'], ['Interview prep', 'interview.html'], ['Resource Hub', 'resources.html'], ['Playground', 'playground.html'], ['Search', 'search.html']] },
  { title: 'Contribute', links: [['Contribution guide', 'contribute.html']] },
];

// Resource types: add one here and it appears in filters and menus.
TRF.resourceTypes = {
  paper: { label: 'Research papers', single: 'Paper' },
  book: { label: 'Books & textbooks', single: 'Book' },
  notes: { label: 'Lecture notes', single: 'Lecture notes' },
  docs: { label: 'Technical documentation', single: 'Documentation' },
  tool: { label: 'Software & tools', single: 'Tool' },
  dataset: { label: 'Datasets', single: 'Dataset' },
  video: { label: 'Video lectures', single: 'Video' },
  tutorial: { label: 'Tutorials', single: 'Tutorial' },
  math: { label: 'Mathematical references', single: 'Math reference' },
  template: { label: 'Templates', single: 'Template' },
  repo: { label: 'Open-source repositories', single: 'Repository' },
  interview: { label: 'Interview preparation', single: 'Interview prep' },
};
TRF.levels = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' };
TRF.projectStatus = { proposed: 'Proposed', active: 'Active', completed: 'Completed', paused: 'Paused' };
TRF.projectKind = { research: 'Research', opensource: 'Open-source tool', advisory: 'Advisory engagement', collaboration: 'Collaboration' };
TRF.postKind = { article: 'Article', 'research-summary': 'Research summary', tutorial: 'Tutorial', note: 'Note' };
TRF.teamGroups = [
  { id: 'founding', title: 'Founding team', text: 'Set the direction and keep the standards.' },
  { id: 'researchers', title: 'Researchers', text: 'Lead projects and publish findings.' },
  { id: 'reviewers', title: 'Technical reviewers', text: 'Check every learning path and article for accuracy.' },
  { id: 'advisors', title: 'Advisors', text: 'Connect the Foundation to practice and policy.' },
  { id: 'contributors', title: 'Contributors', text: 'Anyone whose pull request has been merged.' },
  { id: 'students', title: 'Student contributors', text: 'Learning in public, with review.' },
  { id: 'alumni', title: 'Alumni network', text: 'Former contributors now in industry and research.' },
  { id: 'collaborators', title: 'Collaborators', text: 'Teams and organisations we work alongside.' },
];

// Homepage "Areas of focus": every domain above is listed automatically;
// these broader fields are added around them.
TRF.focusExtra = {
  before: [{ title: 'Reliability Engineering', glyph: 'reliability', text: 'The core discipline: failure data, life distributions, maintainability and availability.', href: 'resources.html' }],
  after: [
    { title: 'Systems Engineering', glyph: 'systems', text: 'Architecture, interfaces and the emergent failures that live between components.', href: 'resources.html' },
    { title: 'Cybersecurity', glyph: 'security', text: 'Dependability under attack: integrity, availability and resilience against adversaries.', href: 'resources.html' },
    { title: 'Infrastructure Reliability', glyph: 'infrastructure', text: 'Power, water, transport and communication networks as interdependent systems.', href: 'resources.html' },
  ],
};
