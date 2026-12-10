import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { TOOLS, forAudience } from "../toolkit/tools.js";
import { vidyardEmbed, safeLink } from "../toolkit/partners.js";

test("every tool has a known status and audience", () => {
  for (const t of TOOLS) {
    assert.ok(["live", "slack", "soon"].includes(t.status), t.name);
    assert.ok(["team", "clients", "both"].includes(t.for), t.name);
  }
});

test("local tool links point at pages that exist", () => {
  for (const t of TOOLS) {
    if (t.url && !/^https?:/.test(t.url)) assert.ok(existsSync(new URL(`../${t.url.split("#")[0]}index.html`, import.meta.url)), t.url);
  }
});

test("team and client views split the list", () => {
  const team = forAudience(TOOLS, "team").map((t) => t.name);
  const clients = forAudience(TOOLS, "clients").map((t) => t.name);
  assert.ok(team.includes("Manuscrit.AI") && !clients.includes("Manuscrit.AI"));
  for (const n of ["LAIRE Video", "LAIRE Workflow Audit"]) assert.ok(team.includes(n) && clients.includes(n), n);
  assert.deepEqual(forAudience([{ name: "x" }], "team").length, 1, "no audience counts as team");
});

test("vidyard embed only takes a clean uuid", () => {
  assert.equal(vidyardEmbed({ uuid: "" }), "");
  const html = vidyardEmbed({ uuid: 'ab"c<1' });
  assert.match(html, /data-uuid="abc1"/);
  assert.doesNotMatch(html, /[<"]c/);
});

test("links must be https or mailto", () => {
  assert.equal(safeLink("javascript:alert(1)"), "");
  assert.equal(safeLink("http://x.com"), "");
  assert.equal(safeLink("https://x.com"), "https://x.com");
  assert.equal(safeLink("mailto:a@b.co"), "mailto:a@b.co");
});

test("cards link relative tools from a subfolder", async () => {
  const { card } = await import("../toolkit/cards.js");
  const t = TOOLS.find((x) => x.name === "LAIRE Video");
  assert.match(card(t, 0, "../"), /href="\.\.\/video\/"/);
  assert.match(card(t, 0), /href="video\/"/);
  assert.match(card(t, 0), /Powered by Vidyard/);
});

import { analyze, overall, voiceScore, DIMENSIONS } from "../toolkit/content-score.js";
import { AREAS, TOTAL, score as readiness } from "../toolkit/ai-readiness.js";

test("content score weights add to 100", () => {
  assert.equal(DIMENSIONS.reduce((n, d) => n + d.weight, 0), 100);
});

test("content scan flags AI tells, dashes and placeholders", () => {
  const a = analyze("In today's fast-paced world, our robust solution really helps — a lot. [INSERT STAT] But it works.");
  const labels = a.issues.map((i) => i.label);
  assert.ok(labels.includes("Canned opener"));
  assert.ok(labels.includes("Generic modifier"));
  assert.ok(labels.includes("Filler intensifier"));
  assert.ok(labels.includes("Em or en dash"));
  assert.ok(labels.includes("Sentence opens with But or And"));
  assert.equal(a.dealbreakers.length, 1);
  assert.ok(a.voiceScore <= 59);
});

test("clean copy scores well on voice", () => {
  const a = analyze("You can cut onboarding time by a week. We'll show you the three steps our clients use, with the numbers from each.");
  assert.equal(a.instant.length, 0);
  assert.equal(a.dealbreakers.length, 0);
  assert.ok(a.voiceScore >= 80);
});

test("voice bands follow the skill", () => {
  assert.equal(voiceScore(2, 0), 20);
  assert.equal(voiceScore(1, 5), 20);
  assert.ok(voiceScore(1, 0) <= 59 && voiceScore(1, 0) >= 40);
  assert.equal(voiceScore(0, 0, 0), null);
});

test("overall renormalizes, holds under 60 and on dealbreakers", () => {
  const all80 = Object.fromEntries(DIMENSIONS.map((d) => [d.id, 80]));
  assert.deepEqual([overall(all80).score, overall(all80).verdict], [80, "PUBLISH"]);
  assert.equal(overall(all80, 1).verdict, "HOLD");
  const partial = { ...all80, objective: null, accuracy: null };
  assert.equal(overall(partial).score, 80);
  assert.equal(overall(partial).coverage, 70);
  assert.equal(overall({ ...all80, asset: 0 }).verdict, "PUBLISH");
  assert.equal(overall(Object.fromEntries(DIMENSIONS.map((d) => [d.id, 59.6]))).verdict, "HOLD");
  assert.equal(overall({}).score, null);
});

test("readiness follows the team's self-check doc", () => {
  assert.equal(TOTAL, 20);
  assert.deepEqual(AREAS.map((a) => a.id), ["contact_data", "pipeline_deals", "workflows", "governance", "team_adoption"]);
  assert.equal(AREAS[0].questions[0], "Do you merge duplicate contacts at least monthly?");
  assert.equal(AREAS[4].questions[3], "Have you set up the AI settings in your HubSpot account?");
  const yes = (n) => Array.from({ length: 20 }, (_, i) => i < n);
  assert.equal(readiness(yes(16)).result.id, "ready_to_pilot");
  assert.equal(readiness(yes(15)).result.id, "clean_up_first");
  assert.equal(readiness(yes(9)).result.id, "clean_up_first");
  assert.equal(readiness(yes(8)).result.id, "audit_first");
  assert.equal(readiness(yes(4)).weakest.id, "pipeline_deals");
  assert.equal(readiness(new Array(20).fill(false)).weakest.id, "contact_data", "ties go to the earlier area");
  const partial = new Array(20).fill(null); partial[0] = true; partial[1] = false;
  assert.deepEqual([readiness(partial).yes, readiness(partial).answered], [1, 2], "unanswered counts as 0");
  assert.equal(readiness(yes(3)).digits, "11100000000000000000");
});

test("vendored SEO validator matches the content-score plugin", async () => {
  const { seoValidate } = await import("../toolkit/vendor/seo-validator.js");
  const input = { article_markdown: "# Walkie talkie guide\n\nA nationwide walkie talkie works. [x](https://a.com/p) TBD\n\n### Skip", primary_keyword: "walkie talkie", meta_title: "Short", slug: "walkie-talkie-guide", internal_domains: ["a.com"] };
  const out = seoValidate(input);
  assert.equal(out.status, "fail");
  assert.ok(out.checks.some((c) => c.id === "heading_hierarchy" && c.status === "fail"));
  assert.ok(out.checks.some((c) => c.id === "placeholders" && c.status === "fail"));
  const { readdirSync, existsSync: ex } = await import("node:fs");
  const { execFileSync } = await import("node:child_process");
  const base = "/root/.claude/plugins/synced";
  if (!ex(base)) return;
  for (const d of readdirSync(base)) {
    const script = `${base}/${d}/laire-content-score/skills/content-score/scripts/seo-validator.mjs`;
    if (!ex(script)) continue;
    const plugin = JSON.parse(execFileSync("node", [script], { input: JSON.stringify(input) }).toString());
    assert.deepEqual(out, plugin);
  }
});

import { readFileSync, readdirSync, statSync } from "node:fs";
import { SKILLS, GROUPS, claudeLink, CLAUDE_NEW } from "../toolkit/skills.js";
import { skillCard } from "../toolkit/skills-page.js";

test("skills have unique ids, known groups and a prompt", () => {
  const ids = SKILLS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  const groups = new Set(GROUPS.map((g) => g.id));
  for (const s of SKILLS) {
    assert.ok(groups.has(s.group), s.id);
    assert.ok(["skill", "agent"].includes(s.kind), s.id);
    assert.ok(s.prompt.length > 40, s.id);
    if (s.kind === "agent") assert.ok(s.owner && s.source, `${s.id} needs owner and source`);
  }
});

test("prompts follow the house rules and fit in a link", () => {
  for (const s of SKILLS) {
    assert.ok(!/[–—]/.test(s.prompt + s.blurb + (s.source || "")), `${s.id} has a dash`);
    assert.ok(!/LAIRE's/.test(s.prompt + s.blurb + (s.source || "")), `${s.id} uses LAIRE's`);
    assert.ok(claudeLink(s.prompt).length < 8000, `${s.id} link too long`);
  }
});

test("Run in Claude opens a new chat with the exact prompt", () => {
  const s = SKILLS[0];
  const href = claudeLink(s.prompt);
  assert.ok(href.startsWith(CLAUDE_NEW));
  assert.equal(decodeURIComponent(href.slice(CLAUDE_NEW.length)), s.prompt);
  const html = skillCard(s);
  assert.match(html, /Run in Claude/);
  const got = html.match(/href="([^"]+)"/)[1].replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  assert.equal(got, href);
});

test("plugin skills named on the page exist in the LAIRE plugins", (t) => {
  const root = "/root/.claude/plugins/synced";
  if (!existsSync(root)) return t.skip("plugins not synced here");
  const found = new Set();
  for (const org of readdirSync(root)) {
    if (!statSync(`${root}/${org}`).isDirectory()) continue;
    for (const plugin of readdirSync(`${root}/${org}`)) {
      const dir = `${root}/${org}/${plugin}/skills`;
      if (existsSync(dir)) for (const sk of readdirSync(dir)) found.add(`${plugin}:${sk}`);
    }
  }
  if (!found.size) return t.skip("no plugin skills found");
  for (const s of SKILLS.filter((x) => x.kind === "skill" && x.skill.includes(":"))) assert.ok(found.has(s.skill), s.skill);
});

test("agent pages link to skills that exist", () => {
  const ids = new Set(SKILLS.map((s) => s.id));
  for (const f of ["agents/index.html", "slack-agents/index.html"]) {
    const links = [...readFileSync(f, "utf8").matchAll(/skills\/#([a-z-]+)/g)].map((m) => m[1]);
    assert.ok(links.length >= 3, f);
    for (const id of links) assert.ok(ids.has(id), `${f} -> ${id}`);
  }
});
