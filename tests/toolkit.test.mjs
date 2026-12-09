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

test("readiness has 20 questions in 5 areas and the outline's bands", () => {
  assert.equal(TOTAL, 20);
  assert.equal(AREAS.length, 5);
  const yes = (n) => Array.from({ length: 20 }, (_, i) => i < n);
  assert.equal(readiness(yes(16)).result.id, "ready");
  assert.equal(readiness(yes(15)).result.id, "cleanup");
  assert.equal(readiness(yes(9)).result.id, "cleanup");
  assert.equal(readiness(yes(8)).result.id, "audit");
  assert.equal(readiness(yes(4)).weakest.yes, 0);
  assert.equal(readiness(yes(4)).areas[0].yes, 4);
});
