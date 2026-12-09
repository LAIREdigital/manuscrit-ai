// Is Your HubSpot Ready for AI? Self-check.
// Source: "DRAFT | Is Your HubSpot Ready for AI? Self-Check" v1 (LAIRE shared Drive, Nov 16 2026),
// https://docs.google.com/document/d/1dXyaqpWX3Yhp9vLjEkfLdoSj8MNFlrDS9m-ORharcBw
// Questions, area intros, bands, band copy and CTAs are taken from that doc as written.
// Scoring follows its "Scoring logic" section: yes = 1, unanswered = 0, weakest area is the
// lowest yes count with ties going to the earlier area, bands 16-20 / 9-15 / 0-8.

export const OFFICE_HOURS_URL = "https://www.lairedigital.com/en/claude-hubspot-office-hours";
export const LIFELINE_URL = "https://www.lairedigital.com/hubspot-lifeline";
// The doc leaves the guide landing page as "[LINK: guide LP]". Fill this in once it is live.
export const GUIDE_LP_URL = "";

export const AREAS = [
  { id: "contact_data", name: "Contact and company data", intro: "An agent can only act on what it finds in your records.", questions: [
    "Do you merge duplicate contacts at least monthly?",
    "Is each contact associated with the right company record?",
    "Does every contact have a lifecycle stage that's kept current?",
    "Do you remove or archive contacts who have stopped engaging?",
  ] },
  { id: "pipeline_deals", name: "Pipeline and deals", intro: "Written stage rules tell an agent when a deal should move.", questions: [
    "Does each deal stage have a written rule for when a deal enters it?",
    "Does every open deal have an owner and a close date?",
    "Do reps get a reminder when a deal goes untouched for a set number of days?",
    "Could you pull your lead-to-close rate from HubSpot today without a spreadsheet?",
  ] },
  { id: "workflows", name: "Workflows and automation", intro: "An agent runs alongside the automation you already have, so each workflow needs a known purpose.", questions: [
    "Can you say what every active workflow does?",
    "Does someone review new workflows at least monthly?",
    "Have you turned off workflows tied to retired forms, campaigns or events?",
    "Do lead rotation and lifecycle stage changes run automatically?",
  ] },
  { id: "governance", name: "Governance and permissions", intro: "Permissions decide what an agent, and the people using it, can see and change.", questions: [
    "Do user permissions match each person's role?",
    "Is two-factor authentication turned on for every user?",
    "Does someone approve new properties, workflows and lists before they're created?",
    "Does your team follow a written naming convention for HubSpot assets?",
  ] },
  { id: "team_adoption", name: "Team and adoption", intro: "Agents save time for teams that already do their daily work in HubSpot.", questions: [
    "Has everyone who uses HubSpot completed HubSpot Academy training for their hub?",
    "Does your team log calls, emails and meetings in HubSpot?",
    "Does each rep review and archive their own outdated sequences?",
    "Have you set up the AI settings in your HubSpot account?",
  ] },
];

export const TOTAL = AREAS.reduce((n, a) => n + a.questions.length, 0);

export const BANDS = [
  { min: 16, max: 20, id: "ready_to_pilot", title: "Ready to pilot an agent.", body: "Your data and processes can support a first AI use case.", cta: "Join the free live Claude + HubSpot office hours to pick one.", ctaText: "Save my seat", ctaUrl: OFFICE_HOURS_URL },
  { min: 9, max: 15, id: "clean_up_first", title: "Clean up first.", body: "A few areas would give an agent unreliable inputs. Start with the area where you had the most no answers.", cta: "Get The Ultimate Guide to HubSpot and AI for 2027.", ctaText: "Get the guide", ctaUrl: GUIDE_LP_URL },
  { min: 0, max: 8, id: "audit_first", title: "Audit before AI.", body: "Your portal needs a full audit before an agent works in it.", cta: "A Lifeline Pro month starts with a full portal audit. Pro is $2,000 a month and includes 10 Delivery Points (DPs).", ctaText: "See Lifeline Pro", ctaUrl: LIFELINE_URL },
];

export function band(yes) {
  return BANDS.find((b) => yes >= b.min && yes <= b.max);
}

// answers: array of TOTAL entries, true = yes, false = no, null = not answered (counts as 0).
export function score(answers) {
  const yes = answers.filter((a) => a === true).length;
  const answered = answers.filter((a) => a === true || a === false).length;
  let i = 0;
  const areas = AREAS.map((a) => {
    const got = a.questions.filter(() => answers[i++] === true).length;
    return { id: a.id, name: a.name, yes: got, of: a.questions.length };
  });
  // Lowest score wins, ties go to the earlier area.
  const weakest = areas.reduce((w, a) => (a.yes < w.yes ? a : w), areas[0]);
  // 20 digits, 1 for yes, q1 first: the doc's ai_readiness_answers format.
  const digits = answers.map((a) => (a === true ? "1" : "0")).join("");
  return { yes, answered, of: TOTAL, areas, weakest, result: band(yes), digits };
}
