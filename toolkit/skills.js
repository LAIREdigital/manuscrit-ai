// Skills and prompts for the Skills page. Each card opens Claude with the prompt
// already typed in (claude.ai/new?q=...), the same way the MKT1 MCP page works.
//
// kind:   "skill"  runs a skill from a LAIRE plugin (laire-content, laire-sales,
//                  laire-reporting, laire-content-score). The plugins are on for the
//                  LAIRE org, so the prompt only has to name the skill.
//         "agent"  a team routine. The prompt was rebuilt from the agent's real
//                  Slack posts (see source), so it reproduces the same output.
//                  Swap in the owner's own prompt when they share it.
// prompt: square brackets are blanks to fill in before sending.
// source: where the card came from. Listed in docs/TOOL-SOURCES.md too.

export const GROUPS = [
  { id: "agents", name: "Team agents and routines" },
  { id: "content", name: "Content" },
  { id: "quality", name: "Review and quality" },
  { id: "sales", name: "Sales" },
  { id: "reporting", name: "Reporting and SEO" },
];

export const CLAUDE_NEW = "https://claude.ai/new?q=";

export function claudeLink(prompt) {
  return CLAUDE_NEW + encodeURIComponent(prompt);
}

const NO_DASH = "Write plain text: no em dashes, no emojis, short sentences.";

export const SKILLS = [
  // ---------- Team agents, prompts rebuilt from their outputs
  {
    id: "morning-briefing",
    group: "agents",
    kind: "agent",
    name: "Morning Briefing",
    owner: "Sylvie",
    blurb: "Today's huddle host, who is out, sprint progress and today's client calls, ready for #good-morning.",
    source: "Rebuilt from the AI Operations Inventory row and the #good-morning feed. Sylvie's own prompt not shared yet.",
    prompt: `Build today's LAIRE morning briefing for the #good-morning Slack channel.

Look up, for today:
1. Huddle host: who runs today's 9 AM ET huddle (check the huddle calendar event and the last few huddle recaps in #good-morning for the rotation).
2. Out of office: anyone on the LAIRE team out today or leaving early (calendar OOO events and Slack posts).
3. Sprint: the current Accelo sprint number, days left, and anything flagged for huddle or overdue.
4. Client connects: every client meeting on the team calendars today, with time (ET), client and who from LAIRE is on it.
5. Heads up: any deadline, launch or client event due today or tomorrow that came up in Slack this week.

Format it as one Slack post:
Good morning, LAIRE. [Weekday, Month Day]
Huddle host: [name]
Out today: [names, or "Everyone's in"]
Sprint [n]: [days left], [count] cards flagged for huddle
Client connects today:
- [time] [client]: [LAIRE people]
Heads up:
- [item]

Show me the draft first. Do not post it until I say so. ${NO_DASH}`,
  },
  {
    id: "huddle-recap",
    group: "agents",
    kind: "agent",
    name: "Huddle Recap",
    owner: "Karla",
    blurb: "Turns the daily huddle notes into key updates and next steps with owners tagged.",
    source: "Rebuilt from Karla's recaps in #good-morning (for example Nov 10). Karla's own prompt not shared yet.",
    prompt: `Write the LAIRE huddle recap for today.

Source: today's huddle notes or transcript. Use the Granola note if you can reach it, or I will paste the notes below.
[paste notes or Granola link]

Format, as one Slack post for #good-morning:
Huddle recap: [Weekday, Mon D]

Key updates
- [Topic]: one or two sentences. Who said what only when it matters. Numbers and prices exact.
(4 to 6 bullets, most important first: process decisions, tools and costs, client updates by client name, wins)

Next steps
- @[owner]: [what they will do, and by when if said]
(one bullet per owner, group several tasks for the same person in one bullet)

Notes: [Granola link]

Rules: keep each bullet to two sentences. Use first names in updates and Slack mentions in next steps. No filler like "great discussion". ${NO_DASH} Show me the draft before posting.`,
  },
  {
    id: "friday-wrap",
    group: "agents",
    kind: "agent",
    name: "Friday Wrap",
    owner: "Kelsey",
    blurb: "The weekly LAIRE Team Updates post: process changes, tools, team news and the best AI finds.",
    source: "Rebuilt from Kelsey's posts in #friday-wrap (Nov 25, Dec 4). Kelsey's own prompt not shared yet.",
    prompt: `Write this week's LAIRE Team Updates for #friday-wrap.

Read, for Monday through today:
- Every huddle recap in #good-morning and any Lunch and Learn notes.
- Team-wide announcements in Slack (#team, #ways-of-working, #ai-chatroom, AM sync recaps).
- New skills, prompts and scheduled tasks people shared, and the AI Operations Inventory.

Format:
LAIRE Team Updates: week of [Monday's date]

Organizational changes
- [Change] ([who announced it]). One or two sentences on what it means for the team.
New rules and process
- [Rule] ([who]). What to do, in plain steps.
Learning and tools
- [Session or tool] ([who]). What it is and where to find it.
Team news
- [Anniversaries, wins, time off, office closures].
Best of AI this week
- [Name] ([who]). What it does in one sentence, then a link to the Slack post.

Found a prompt, skill or routine you love? Share it in #ai-chatroom and it may make next week's wrap.

Rules: credit every item to the person who raised it. Only include what was actually said, no guesses. Client upsell and expansion items go in the client channel with April tagged, not here. ${NO_DASH} Show me the draft first.`,
  },
  {
    id: "weekly-client-wrap",
    group: "agents",
    kind: "agent",
    name: "Weekly Client Wrap-up",
    owner: "Kelsey",
    blurb: "A weekly update for one client, saved as a Gmail draft for the AM to check and send.",
    source: "Rebuilt from the Nov 30 AM sync recap (scheduled task that saves a Gmail draft). Kelsey's own prompt not shared yet.",
    prompt: `Write this week's client wrap-up email for [client name].

Pull from this week (Monday to today):
- Accelo: tasks completed, in progress and waiting on the client, plus delivery points used and left this month.
- Client Slack channel and email threads: decisions, approvals, open questions.
- Meeting notes (Granola) from any call with them.

Email format:
Subject: [Client] weekly wrap-up, week of [date]
Hi [first name],
One line on the week.
Done this week: bullets, each with a link if there is one.
In progress: bullets with expected dates.
Waiting on you: bullets, each one a clear ask.
Delivery points: [used] of [total] used, [left] left.
Next week: two or three bullets.
End with one clear next step for the client.

Save it as a Gmail draft to the client contact. Do not send. Keep it short and friendly, written as the AM. ${NO_DASH}`,
  },
  {
    id: "call-prep",
    group: "agents",
    kind: "agent",
    name: "Client Call Prep",
    owner: "Chris",
    blurb: "The day before a client call: agenda, open items, DP tracker status and questions to ask.",
    source: "Rebuilt from the Nov 30 AM sync recap (day-before prep in an internal Google Doc). Chris' own prompt not shared yet.",
    prompt: `Prep me for tomorrow's call with [client name].

Look at:
- Last call's notes and action items (Granola or the last debrief).
- Accelo: open tasks, anything overdue or waiting on the client, delivery points used and left.
- The client Slack channel and email from the last two weeks.
- Any report or scorecard due to them.

Give me an internal prep doc with:
1. Short-form agenda for the client (3 to 5 items, ready to paste into the invite).
2. Since last call: what we delivered, what slipped and why.
3. Open items: theirs and ours, with owners.
4. DP tracker: used, left, what is planned next.
5. Risk or opportunity signals: slow replies, stalled approvals, budget comments, new asks, wishlist items. Flag anything April should know.
6. Three questions I should ask.

Save it as a Google Doc in the client's folder if you can, otherwise show it here. ${NO_DASH}`,
  },
  {
    id: "call-debrief",
    group: "agents",
    kind: "agent",
    name: "Client Call Debrief",
    owner: "Chris",
    blurb: "After the call: summary, decisions and next steps from the transcript, plus the tracker updates.",
    source: "Rebuilt from the Nov 30 AM sync recap (debrief routine). Chris' own prompt not shared yet.",
    prompt: `Debrief my call with [client name] from today.

Transcript or notes: [paste, or point to the Granola note]

Give me:
1. Summary: three to five bullets on what was discussed.
2. Decisions: what was agreed.
3. Next steps: owner, task, due date. Split LAIRE and client.
4. Accelo updates: tasks to create or move, with suggested due dates, and delivery points to log.
5. Client follow-up: a short message I can send on the Accelo task (not a sign-off), ending with one clear next step.
6. Signals for April: any risk or expansion signal, with the quote that shows it.

${NO_DASH}`,
  },
  {
    id: "time-tracking",
    group: "agents",
    kind: "agent",
    name: "End of Day Time Tracking",
    owner: "April",
    blurb: "Lists today's meetings and solo work in order, marks client or internal and shows what is in Accelo.",
    source: "Rebuilt from April's routine description (Dec 3) and the Friday wrap. Full prompt not shared yet.",
    prompt: `Build my end of day time summary for today.

1. Meetings: every calendar event I attended today, with start, end and length.
2. Solo work: the Google Drive files I edited, email threads I wrote in and Slack threads I worked in, grouped into blocks of time.
3. Put everything in time order. Mark each block Client ([client name]) or Internal.
4. Accelo: show what I have already logged today, and what is still missing.
5. For each missing block, suggest the Accelo task it belongs to. Time goes on a task only, never on a company, contact, project or milestone. If no task fits, say "ask AM or PM".

Format as a table: Time | Length | What | Client or Internal | Logged? | Suggested task.
Then one line with the total logged and the total still to log. Times in my time zone ([time zone]). ${NO_DASH}`,
  },
  {
    id: "agenda-invite",
    group: "agents",
    kind: "agent",
    name: "Client Agenda Invite",
    owner: "Karla",
    blurb: "A short-form agenda for a client meeting invite, in line with the LAIRE agenda standard.",
    source: "Rebuilt from the Dec 4 AM check-in and Friday wrap (client agenda invite skill). Karla's own skill not shared yet.",
    prompt: `Draft a short-form agenda for my meeting invite with [client name] on [date].

Meeting purpose: [purpose]
Open items I know about: [optional]

Check the last call's notes and open Accelo tasks for that client. Then give me:
Title: [Client] + LAIRE | [topic]
Agenda (3 to 5 lines, each one short):
1. ...
Goal for the call: one sentence.
What we need from you: one or two items, or "nothing".

Keep it to what fits in a calendar invite. ${NO_DASH}`,
  },
  {
    id: "client-signals",
    group: "agents",
    kind: "agent",
    name: "Client Risk and Opportunity Check",
    owner: "April",
    blurb: "Scans a client's recent messages for risk and expansion signals and suggests the play.",
    source: "Rebuilt from April's retention and expansion signals in the Dec 4 AM check-in. Her own alert prompt not shared yet.",
    prompt: `Check [client name] for risk and opportunity signals over the last [30] days.

Read their Slack channel, email threads, Accelo tasks and meeting notes.

Risk signals: slow replies, stalled approvals, budget comments, missed invoices, talk of hiring in house.
Opportunity signals: new asks, wishlist items, scope creep that should be quoted, year-end budget left.

Give me:
- A one-line read: healthy, watch, or at risk.
- Each signal: what happened, when, a link, and the quote.
- The play: for risk, a retention move (for example a reduced scope). For opportunity, what to quote and who to loop in (April, Todd or Sylvie).

Do not message the client. ${NO_DASH}`,
  },

  // ---------- Content (laire-content plugin)
  {
    id: "outline-brief",
    group: "content",
    kind: "skill",
    skill: "laire-content:outline-brief",
    name: "Outline or Creative Brief",
    blurb: "The brief that comes before nearly every deliverable, one toggle per content type.",
    prompt: `Use the LAIRE outline-brief skill (laire-content:outline-brief) to build an outline brief for [client name].
Content type: [blog / webpage / ROPS / email / social / case study / press release / short offer / long offer / landing page / ads]
Topic or request: [what the client asked for]
Target keyword (if known): [keyword]`,
  },
  {
    id: "blog",
    group: "content",
    kind: "skill",
    skill: "laire-content:blog",
    name: "Blog Post",
    blurb: "A net-new blog from the brief, keyword, style guide and Content Brief.",
    prompt: `Use the LAIRE blog skill (laire-content:blog) to write a blog post for [client name].
Topic: [topic]
Target keyword: [keyword]
Blog brief: [link, or "none, build from the Content Brief"]`,
  },
  {
    id: "rops",
    group: "content",
    kind: "skill",
    skill: "laire-content:rops",
    name: "ROPS Re-optimization",
    blurb: "Re-optimize a live blog or webpage for current keyword and answer engine chances.",
    prompt: `Use the LAIRE ROPS skill (laire-content:rops) to re-optimize this page for [client name].
Live URL: [url]
Page type: [blog / informational / service / product / contact]`,
  },
  {
    id: "webpage",
    group: "content",
    kind: "skill",
    skill: "laire-content:webpage",
    name: "Webpage Copy",
    blurb: "Informational, service or product page copy from a completed webpage brief.",
    prompt: `Use the LAIRE webpage skill (laire-content:webpage) to draft webpage copy for [client name].
Page: [page name and type]
Webpage brief: [link]`,
  },
  {
    id: "landing-page",
    group: "content",
    kind: "skill",
    skill: "laire-content:landing-page",
    name: "Landing Page Kit",
    blurb: "Landing page, thank-you page, thank-you email and CTA, for a gated offer or an ads page.",
    prompt: `Use the LAIRE landing-page skill (laire-content:landing-page) for [client name].
Mode: [gating kit for a content offer / ads conversion LP]
Offer or conversion goal: [what the visitor gets or does]
Traffic source: [organic / Google Ads / Meta / LinkedIn / email]`,
  },
  {
    id: "email",
    group: "content",
    kind: "skill",
    skill: "laire-content:email",
    name: "Client Email",
    blurb: "Nurture sequences and one-off sends in the client's voice.",
    prompt: `Use the LAIRE email skill (laire-content:email) to write an email for [client name].
Email type: [nurture sequence / newsletter / promo / event / broadcast / sales outreach]
Goal and audience: [goal, who gets it]
Number of emails: [1]`,
  },
  {
    id: "social",
    group: "content",
    kind: "skill",
    skill: "laire-content:social",
    name: "Social Posts",
    blurb: "Post copy and graphic overlay copy that repurposes an asset the client owns.",
    prompt: `Use the LAIRE social skill (laire-content:social) to write social posts for [client name].
Source asset: [url or file]
Platforms: [LinkedIn / Facebook / Instagram / X]
Organic or paid: [organic]
Number of posts: [3]`,
  },
  {
    id: "ads",
    group: "content",
    kind: "skill",
    skill: "laire-content:ads",
    name: "Paid Ad Copy",
    blurb: "Google, Meta and LinkedIn ad copy to each channel's character limits.",
    prompt: `Use the LAIRE ads skill (laire-content:ads) to write ad copy for [client name].
Channels: [Google RSA / Performance Max / Display / Meta / LinkedIn]
Offer and landing page: [offer, url]
B2B or B2C: [B2B]`,
  },
  {
    id: "case-study",
    group: "content",
    kind: "skill",
    skill: "laire-content:case-study",
    name: "Case Study",
    blurb: "Challenge, solution, results, sourced from the interview, with a consent gate.",
    prompt: `Use the LAIRE case-study skill (laire-content:case-study) for [client name].
Customer featured: [customer]
Interview notes or transcript: [link or paste]
Format: [web page / one-page PDF / long form]`,
  },
  {
    id: "press-release",
    group: "content",
    kind: "skill",
    skill: "laire-content:press-release",
    name: "Press Release",
    blurb: "Announcement-driven structure, quotes and boilerplate from the Content Brief.",
    prompt: `Use the LAIRE press-release skill (laire-content:press-release) for [client name].
Announcement: [what is being announced]
Audience: [trade press / local / investors / customers]
Spokesperson: [name, title]`,
  },
  {
    id: "short-offer",
    group: "content",
    kind: "skill",
    skill: "laire-content:short-offer",
    name: "Short Content Offer",
    blurb: "Checklist, one-pager, worksheet, calculator or quiz, plus its gating kit.",
    prompt: `Use the LAIRE short-offer skill (laire-content:short-offer) for [client name].
Offer type: [checklist / one-pager / worksheet / template / quiz / calculator / short guide]
Topic and persona: [topic, who it is for]`,
  },
  {
    id: "long-offer",
    group: "content",
    kind: "skill",
    skill: "laire-content:long-offer",
    name: "Long Content Offer",
    blurb: "eBook, guide, white paper, report or playbook, plus gating kit and design handoff.",
    prompt: `Use the LAIRE long-offer skill (laire-content:long-offer) for [client name].
Offer type: [eBook / guide / white paper / report / playbook]
Topic and persona: [topic, who it is for]
Net new or blog cluster consolidation: [net new]`,
  },
  {
    id: "client-brief",
    group: "content",
    kind: "skill",
    skill: "laire-content:client-brief",
    name: "Client Content Brief",
    blurb: "Build or refresh a client's content brief from their Drive folder and guidelines.",
    prompt: `Use the LAIRE client-brief skill (laire-content:client-brief) to build or refresh the Content Brief for [client name].`,
  },

  // ---------- Review and quality
  {
    id: "content-score",
    group: "quality",
    kind: "skill",
    skill: "laire-content-score:content-score",
    name: "Content Score",
    blurb: "Score a draft on the seven LAIRE quality checks, flag dealbreakers, get the scorecard.",
    prompt: `Use the LAIRE content-score skill (laire-content-score:content-score) to score this draft.
Client: [client name]
Content type: [blog / webpage / email / social / landing page / case study]
Draft: [paste or link]`,
  },
  {
    id: "final-review",
    group: "quality",
    kind: "skill",
    skill: "laire-content:final-review",
    name: "Final Review",
    blurb: "Clean-eyes review of a draft against the brief, style guide and audience.",
    prompt: `Use the LAIRE final-review skill (laire-content:final-review) on this draft for [client name].
Original request or brief: [link]
Draft: [paste or link]`,
  },
  {
    id: "voice-check",
    group: "quality",
    kind: "skill",
    skill: "voice-check",
    name: "Voice Check",
    blurb: "Make sure a Slack post, email or doc sounds human and sounds like LAIRE or the client.",
    prompt: `Use /voice-check on this. Voice: [LAIRE / client name]
[paste the text]`,
  },

  // ---------- Sales (laire-sales plugin)
  {
    id: "connect-call-prep",
    group: "sales",
    kind: "skill",
    skill: "laire-sales:connect-call-prep",
    name: "Connect Call Prep",
    blurb: "Prep memo for a first call: link block, research signals and 3 to 5 specific questions.",
    prompt: `Use the LAIRE connect-call-prep skill (laire-sales:connect-call-prep) to prep me for my connect call with [company].
Website: [url]
Intake form or notes: [paste or link, optional]
Call date: [date]`,
  },
  {
    id: "assessment-call-prep",
    group: "sales",
    kind: "skill",
    skill: "laire-sales:assessment-call-prep",
    name: "Assessment Call Prep",
    blurb: "Prep for the second call once there is a connect call transcript.",
    prompt: `Use the LAIRE assessment-call-prep skill (laire-sales:assessment-call-prep) to prep me for the assessment call with [company].
Connect call transcript: [link]
Deck: [link, if built]`,
  },
  {
    id: "assessment-deck",
    group: "sales",
    kind: "skill",
    skill: "laire-sales:assessment-deck",
    name: "Assessment Deck",
    blurb: "Curate the Marketing Assessment and Recommendations deck for one prospect.",
    prompt: `Use the LAIRE assessment-deck skill (laire-sales:assessment-deck) to build the assessment deck for [company].
Website: [url]
Connect call transcript: [link]`,
  },
  {
    id: "sales-email",
    group: "sales",
    kind: "skill",
    skill: "laire-sales:sales-email",
    name: "Sales Email",
    blurb: "Follow-ups, recaps, nudges and proposal emails in Todd's voice.",
    prompt: `Use the LAIRE sales-email skill (laire-sales:sales-email) to draft an email to [contact] at [company].
Stage: [inquiry reply / connect call follow-up / assessment recap / proposal / nudge / team intro]
Context: [notes or link]`,
  },

  // ---------- Reporting (laire-reporting plugin)
  {
    id: "quarterly-report",
    group: "reporting",
    kind: "skill",
    skill: "laire-reporting:quarterly-report",
    name: "Quarterly Business Report",
    blurb: "The QBR: AM trend memo, chart data, numbers ledger and the deck.",
    prompt: `Use the LAIRE quarterly-report skill (laire-reporting:quarterly-report) to build the QBR for [client name].
Quarter: [Q4 2026]
Supplemental modules: [optional]`,
  },
  {
    id: "seo-report",
    group: "reporting",
    kind: "skill",
    skill: "laire-reporting:seo-report",
    name: "SEO and AEO Report",
    blurb: "The recurring SEO and AEO performance report Google Sheet.",
    prompt: `Use the LAIRE seo-report skill (laire-reporting:seo-report) for [client name].
Variant: [Full / Simple]
Period: [month or quarter]`,
  },
  {
    id: "seo-aeo",
    group: "reporting",
    kind: "skill",
    skill: "laire-reporting:seo-aeo",
    name: "SEO and AEO Strategy",
    blurb: "Competitor gaps, next-cycle keyword focus, or content strategy and ideation.",
    prompt: `Use the LAIRE seo-aeo skill (laire-reporting:seo-aeo) for [client name].
Mode: [Performance Report / Competitor Gaps / Focus / Content Strategy and Ideation]
Competitors: [optional]`,
  },
];
