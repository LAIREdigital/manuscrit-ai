// Is Your HubSpot Ready for AI? 20 yes or no questions in five areas.
// Scoring from the 2027 guide outline: 16 to 20 ready to pilot, 9 to 15 clean up first, 0 to 8 audit first.

export const AREAS = [
  { id: "data", name: "Contact and company data", questions: [
    "Duplicate contacts and companies are merged or cleaned at least once a quarter.",
    "Every contact has a lifecycle stage, and the stages match how you actually sell.",
    "Every contact and company has an owner.",
    "Contacts are associated with the right company records.",
  ] },
  { id: "pipeline", name: "Pipeline and deals", questions: [
    "Each deal stage has a written definition the team agrees on.",
    "Required properties (amount, close date, owner) are set on every open deal.",
    "Deals with no activity in 30 days get reviewed or closed.",
    "Your pipeline report is trusted in leadership meetings.",
  ] },
  { id: "automation", name: "Workflows and automation", questions: [
    "You know what every active workflow does and who owns it.",
    "Old, empty or duplicate workflows have been turned off.",
    "Forms, lists and workflows follow a naming convention.",
    "You check what a property feeds before you change it.",
  ] },
  { id: "governance", name: "Governance and permissions", questions: [
    "Only a few people can create workflows, properties and lists.",
    "User roles and seats were reviewed in the last six months.",
    "There is a written rule for what goes into AI prompts and what stays out.",
    "Someone reviews AI output before it writes to the CRM or goes to customers.",
  ] },
  { id: "team", name: "Team and adoption", questions: [
    "Sales logs calls, meetings and emails in HubSpot, not somewhere else.",
    "There is one named HubSpot owner or admin.",
    "New hires get HubSpot training in their first month.",
    "The team already uses an AI tool for at least one repeat task.",
  ] },
];

export const TOTAL = AREAS.reduce((n, a) => n + a.questions.length, 0);

// answers: array of booleans in question order (true = yes).
export function score(answers) {
  const yes = answers.filter(Boolean).length;
  let i = 0;
  const areas = AREAS.map((a) => {
    const got = a.questions.filter(() => answers[i++] === true).length;
    return { id: a.id, name: a.name, yes: got, of: a.questions.length };
  });
  const weakest = [...areas].sort((x, y) => x.yes - y.yes)[0];
  return { yes, of: TOTAL, areas, weakest, result: result(yes) };
}

export function result(yes) {
  if (yes >= 16) return { id: "ready", title: "Ready to pilot an agent", body: "Your data and process can carry an AI agent. Pick one repeat task, turn on one agent, and measure it for 30 days." };
  if (yes >= 9) return { id: "cleanup", title: "Clean up first", body: "You have a base to build on. Fix the weakest area below before you turn on an agent, or the agent will repeat the mess faster." };
  return { id: "audit", title: "Audit before AI", body: "Start with a portal audit. Agents read what is in your CRM, so clean data and clear ownership come first." };
}
