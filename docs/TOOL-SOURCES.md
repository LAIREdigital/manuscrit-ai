# Toolkit tools: where each one comes from

Every tool page should run on files the team made: skills, docs, prompts, sheets.
This lists the source for each tool and what we do not have yet. Update it when a
gap closes. Checked Dec 10, 2026.

Master list of everything the team runs with Claude: the
[AI Operations Inventory](https://claude.ai/artifact/P7QL9G3tJ9ppkL7UE9h7T5) (Kelsey).

| Tool | Page | Team source used | Not shared yet / missing |
| --- | --- | --- | --- |
| Manuscrit.AI | `manuscrit/` | This repo | None |
| ICP Qualifier | laire-agents site | `LAIREdigital/laire-agents`: `icp-qualifier/prompts/system.md`, `docs/scorer.js`, `docs/hubspot/icp-qualifier-agent.md` | None |
| LAIRE Workspace | `workspace/` | `LAIREdigital/laire-workspace`: README (what we set out to build) and its demo build (`scripts/build-demo.mjs`), copied as `workspace/demo.html` | **Deployed web app URL.** The real app is not deployed, so the page runs the demo on sample data |
| Skills and Prompts | `skills/` | laire-content, laire-sales, laire-reporting and laire-content-score plugin skills. Team routine prompts rebuilt from their real Slack posts (see below) | Owners' own routine prompts, to swap in for the rebuilt ones |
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

## Rebuilt routine prompts

Sam asked to assume we know these and rebuild each prompt from what the agent
posts. They live in `toolkit/skills.js` with a `source` line each. When the owner
shares the real prompt, replace the rebuilt one.

| Routine | Rebuilt from |
| --- | --- |
| Morning Briefing (Sylvie) | Inventory row and #good-morning feed |
| Huddle Recap (Karla) | Karla's recaps in #good-morning, for example Nov 10 |
| Friday Wrap (Kelsey) | #friday-wrap posts, Nov 25 and Dec 4 |
| Weekly Client Wrap-up (Kelsey) | AM sync recap Nov 30 |
| Client Call Prep and Debrief (Chris) | AM sync recap Nov 30 |
| End of Day Time Tracking (April) | April's Dec 3 post, Friday wrap Dec 4 |
| Client Agenda Invite (Karla) | AM check-in Dec 4, Friday wrap Dec 4 |
| Client Risk and Opportunity Check (April) | AM check-in Dec 4 signals list |

Updating the Workspace demo: in laire-workspace run `npm ci && node scripts/build-demo.mjs`,
then copy `build/demo/demo.html` to `workspace/demo.html` here.
