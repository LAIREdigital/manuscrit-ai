// LAIRE Content Score, browser version. Pure functions, no network.
// Sources, all from the team (laire-content-score and laire-content plugins):
// - skills/content-score/SKILL.md: the 7 dimensions, weights, bands, dealbreakers, HOLD under 60,
//   renormalizing when a dimension is Not Scoreable, and the Voice instant-tell bands.
// - laire-content/shared/house-style.md: the AI-tell patterns and the pre-delivery checklist.
// - skills/content-score/scripts/seo-validator.mjs: vendored as toolkit/vendor/seo-validator.js for blogs.
// The automatic checks cover what a script can test. The reviewer scores the rest.

export const DIMENSIONS = [
  { id: "objective", name: "Objective and task fulfillment", weight: 15, ask: "Did it do the job in the brief: topic, angle, keyword, sections, CTA?" },
  { id: "accuracy", name: "Client accuracy and alignment", weight: 15, ask: "Are products, claims, stats and terms right for this client and sourced?" },
  { id: "audience", name: "Audience and strategic fit", weight: 10, ask: "Right level, problem and funnel stage for the ICP?" },
  { id: "substance", name: "Substance, evidence and usefulness", weight: 15, ask: "Specific, firsthand, adds something the top results do not?" },
  { id: "voice", name: "Voice, language and human quality", weight: 15, ask: "Sounds human and on brand. Pre-filled from the AI tell scan.", auto: true },
  { id: "clarity", name: "Clarity, structure and craft", weight: 10, ask: "Logical flow, takeaway headings, one idea per paragraph, clean grammar?" },
  { id: "asset", name: "Asset-specific effectiveness", weight: 20, ask: "Does it work as this content type (SEO for blogs, one CTA for email, hook for social)?" },
];

// Instant tells: one caps Voice at Needs Work, two or more make it Critical.
const INSTANT = [
  [/\bin today'?s (fast[- ]paced|digital|ever[- ]changing)\b/gi, "Canned opener"],
  [/\bpicture this\b/gi, "Canned opener"],
  [/\bhere'?s what nobody talks about\b/gi, "Canned opener"],
  [/\bin conclusion\b/gi, "Canned closer"],
  [/\b(it'?s|this is|that'?s) not (just )?(about )?[^.,;!?]{1,40}[,;:]\s*(it'?s|this is|that'?s)\b/gi, "\"It's not X, it's Y\""],
];

const TELLS = [
  [/\b(actually|really|simply|literally)\b/gi, "Filler intensifier"],
  [/\bjust\b/gi, "Filler intensifier"],
  [/\b(the catch\?|here'?s the thing:?|plot twist:?|here'?s where it gets [a-z]+:?)/gi, "Cliffhanger fragment"],
  [/\b(robust|seamless(ly)?|cutting[- ]edge|unlock(s|ing)?|harness(es|ing)?|dive into|deep dive|landscape|leverag(e|es|ing)|game[- ]changer|elevate)\b/gi, "Generic modifier"],
  [/\bsolutions?\b/gi, "Empty buzzword \"solution\""],
  [/\b(firstly|additionally|furthermore|moreover)\b/gi, "Transition stacking"],
  [/\bis quietly\b|\bare quietly\b/gi, "\"X is quietly Y\""],
  [/\b(the gap|these are \w+ gaps|the problem isn'?t|that'?s exactly|they'?re exactly what|built to (do|fix))\b/gi, "Formula phrase"],
  [/\b(move the needle|out of left field|low[- ]hanging fruit|at the end of the day|game plan)\b/gi, "Tired metaphor"],
];

const DEALBREAKERS = [
  [/\[(insert|add|tk|todo|placeholder)[^\]]*\]/gi, "Placeholder text"],
  [/\bTK\b/g, "Placeholder text (TK)"],
  [/lorem ipsum/gi, "Placeholder text (lorem ipsum)"],
  [/\b(TBD|TODO|REPLACE ME)\b/g, "Placeholder text"],
  [/\{\{[^}]+\}\}/g, "Placeholder text"],
];

function hits(text, rules) {
  const out = [];
  for (const [re, label] of rules) {
    for (const m of text.matchAll(re)) out.push({ label, text: m[0], index: m.index });
  }
  return out.sort((a, b) => a.index - b.index);
}

function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const groups = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "").match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function analyze(raw) {
  const text = String(raw || "");
  const words = text.match(/[A-Za-z0-9'’]+/g) || [];
  const sentences = text.split(/(?<=[.!?])\s+|\n{2,}/).map((s) => s.trim()).filter((s) => /[A-Za-z]/.test(s));
  const syl = words.reduce((n, w) => n + syllables(w), 0);
  const wc = words.length;
  const sc = Math.max(1, sentences.length);
  const grade = wc ? Math.round((0.39 * (wc / sc) + 11.8 * (syl / wc) - 15.59) * 10) / 10 : 0;

  const instant = hits(text, INSTANT);
  const tells = hits(text, TELLS);
  const dashes = [...text.matchAll(/[—–]|\s--\s/g)].map((m) => ({ label: "Em or en dash", text: m[0], index: m.index }));
  const butAnd = sentences.filter((s) => /^[^A-Za-z]*(But|And)\b/.test(s.replace(/^\[[^\]]*\]\s*/, ""))).map((s) => ({ label: "Sentence opens with But or And", text: s.slice(0, 60) }));
  const fragments = sentences.filter((s) => s.split(/\s+/).length <= 3 && /\.$/.test(s));
  const fragmentRun = fragments.length >= 3 ? [{ label: "Run of dramatic fragments", text: fragments.slice(0, 3).join(" ") }] : [];
  const contractions = (text.match(/\b\w+['’](s|re|ve|ll|d|t|m)\b/gi) || []).length;
  const you = (text.match(/\b(you|your|you're|yours)\b/gi) || []).length;
  const dealbreakers = hits(text, DEALBREAKERS);

  const issues = [...instant, ...tells, ...dashes, ...butAnd, ...fragmentRun];
  const minor = tells.length + butAnd.length + fragmentRun.length + (dashes.length > 2 ? 1 : 0);

  return {
    words: wc,
    sentences: sentences.length,
    avgSentence: wc ? Math.round((wc / sc) * 10) / 10 : 0,
    grade,
    contractions,
    secondPerson: you,
    dashes: dashes.length,
    instant,
    tells,
    issues,
    dealbreakers,
    voiceScore: voiceScore(instant.length, minor, wc),
  };
}

// Voice band per the skill: instant tells cap it, otherwise count checklist failures.
export function voiceScore(instantCount, minorCount, words = 1) {
  if (!words) return null;
  if (instantCount >= 2 || (instantCount === 1 && minorCount >= 5)) return 20;
  if (instantCount === 1) return Math.max(40, 59 - minorCount * 3);
  if (minorCount <= 1) return 88;
  if (minorCount <= 3) return 80;
  if (minorCount <= 6) return 68;
  return 50;
}

// scores: { id: number | null }. null means Not Scoreable and is left out, then renormalized.
export function overall(scores, dealbreakerCount = 0) {
  let sum = 0, weights = 0;
  for (const d of DIMENSIONS) {
    const v = scores[d.id];
    if (v === null || v === undefined || Number.isNaN(v)) continue;
    sum += Math.max(0, Math.min(100, v)) * (d.weight / 100);
    weights += d.weight;
  }
  if (!weights) return { score: null, coverage: 0, verdict: "Not enough scored", band: "" };
  const raw = sum * (100 / weights);
  const score = Math.round(raw * 10) / 10;
  const verdict = dealbreakerCount > 0 || raw < 60 ? "HOLD" : "PUBLISH";
  return { score, coverage: weights, verdict, band: band(raw) };
}

export function band(s) {
  if (s >= 90) return "Exceptional";
  if (s >= 75) return "Strong";
  if (s >= 60) return "Acceptable";
  if (s >= 40) return "Needs Work";
  return "Critical";
}
