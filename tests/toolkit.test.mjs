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
    if (t.url && !/^https?:/.test(t.url)) assert.ok(existsSync(new URL(`../${t.url}index.html`, import.meta.url)), t.url);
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
