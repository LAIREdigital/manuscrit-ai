# Toolkit tools: where each one comes from

Every tool page should run on files the team made: skills, docs, prompts, sheets.
This lists the source for each tool and what we do not have yet. Update it when a
gap closes. Checked Dec 9, 2026.

Master list of everything the team runs with Claude: the
[AI Operations Inventory](https://claude.ai/artifact/P7QL9G3tJ9ppkL7UE9h7T5) (Kelsey).

| Tool | Page | Team source used | Not shared yet / missing |
| --- | --- | --- | --- |
| Manuscrit.AI | `manuscrit/` | This repo | None |
| ICP Qualifier | laire-agents site | `LAIREdigital/laire-agents`: `icp-qualifier/prompts/system.md`, `docs/scorer.js`, `docs/hubspot/icp-qualifier-agent.md` | None |
| LAIRE Workspace | none yet | `LAIREdigital/laire-workspace` (Apps Script app, `dist/Code.gs`) | **Deployed web app URL.** The app has never been deployed, so the card shows "Link coming" |
| Content Scoring Tool | `content-score/` | laire-content-score plugin: `skills/content-score/SKILL.md` (dimensions, weights, bands, dealbreakers, HOLD under 60, Voice bands); `scripts/seo-validator.mjs` (vendored as `toolkit/vendor/seo-validator.js`, unchanged logic); laire-content `shared/house-style.md` (AI tells) | The skill's visual scorecard (`assets/scorecard-template.html`) needs Claude to fill it, so the page links to the skill instead. Inventory owner is TBD (Paola built it per Slack) |
| AI Readiness Self Check | `ai-readiness/` | Drive: "DRAFT \| Is Your HubSpot Ready for AI? Self-Check" v1. Questions, area intros, bands, band copy, CTAs and scoring rules word for word | **Guide landing page URL** for the 9 to 15 band (doc says `[LINK: guide LP]`). The HubSpot form, the four `ai_readiness_*` properties, workflow and emails in the doc's build spec are not built |
| Agents | `agents/` | laire-agents repo; AM Sync recap Nov 30; April's Dec 3 post; inventory row "Time tracking summary" | **Chris's client call prep and debrief prompt. Kelsey's weekly client wrap-up prompt.** April's full time tracking prompt. None are in the inventory |
| Morning Briefing and Slack Assistant | `slack-agents/#sylvie` | Inventory row "Morning briefing"; Sylvie's personal Slack assistant prompt (#coca-cola, Nov 23), copied word for word | **Morning briefing prompt and its sources** (inventory: ask Sylvie) |
| Huddle Recap | `slack-agents/#karla` | Inventory row "Huddle recap" | **Huddle recap prompt and its sources** (inventory: ask Karla) |
| Friday Wrap | `slack-agents/#kelsey` | Inventory row "LAIRE weekly team update" | **The Friday wrap prompt** (not on the Prompt library tab) |
| LAIRE Video | `video/` | Vidyard docs only | Vidyard Partner App clientId, LAIRE video list |
| LAIRE Workflow Audit | `workflow-audit/` | Howly site only | Request link (HubSpot form or email), sample LAIRE branded report |

## Who to ask

- Sylvie: morning briefing prompt and sources
- Karla: huddle recap prompt and sources
- Kelsey: Friday wrap prompt, weekly client wrap-up prompt
- Chris: client call prep and debrief prompt
- April: full time tracking prompt, where it lands, time zone
- Sam or Maarten: 2027 guide landing page URL, LAIRE Workspace deployment
