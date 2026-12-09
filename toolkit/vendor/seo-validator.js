// Vendored from the laire-content-score plugin, skills/content-score/scripts/seo-validator.mjs (v2, Nov 2026).
// Only changes: the shebang and the Node file and stdin reading at the end is removed and seoValidate is exported,
// so the same checks run in the browser. Update by copying the plugin file again. tests/toolkit.test.mjs
// checks this copy against the plugin when the plugin is on the machine.

// LAIRE Content Score — bundled SEO validator.
//
// Deterministic on-page checks for a blog draft. Self-contained: no external
// services, no network, no local MCP server, and nothing tied to one person's
// machine. Runs wherever the Content Score skill runs, so it never goes offline.
//
// Core checks are ported from LAIRE's blog engine. v2 (Nov 2026) adds keyword
// placement, stuffing, external-link, and length-floor checks so the validator
// covers everything SKILL.md says it does.
//
// Usage:
//   node seo-validator.mjs <input.json>     # read params from a JSON file
//   cat input.json | node seo-validator.mjs # or pipe JSON on stdin
//
// Input JSON (article_markdown is the only required field):
//   {
//     "article_markdown": "# Title\n\n...",
//     "primary_keyword": "nationwide walkie talkie",
//     "meta_title": "...",
//     "meta_description": "...",
//     "slug": "what-is-a-nationwide-walkie-talkie",
//     "target_word_count": 1400,
//     "internal_domains": ["rapidradios.com"],
//     "required_internal_links": ["https://..."],
//     "required_cta_markers": ["Request a Quote"]
//   }
//
// Output JSON: { status, word_count, heading_count, link_count, checks[] }
//   status is "pass" | "warn" | "fail" (worst check wins).


function words(text) {
  return (String(text).match(/[\p{L}\p{N}'’-]+/gu) || []);
}

function markdownMeta(text) {
  const headings = [];
  for (const line of String(text).split(/\r?\n/)) {
    const m = line.match(/^(#{1,6})\s+(.+)/);
    if (m) headings.push({ level: m[1].length, text: m[2].trim() });
  }
  return headings;
}

function parseLinks(md) {
  const links = [];
  const re = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  let m;
  while ((m = re.exec(md))) links.push({ anchor: m[1], url: m[2] });
  return links;
}

function seoValidate(a) {
  const article = String(a.article_markdown || ''), primary = String(a.primary_keyword || '').trim();
  const metaTitle = String(a.meta_title || ''), metaDescription = String(a.meta_description || ''), slug = String(a.slug || '');
  const target = Number(a.target_word_count || 0), internalDomains = (a.internal_domains || []).map(x => String(x).toLowerCase());
  const requiredLinks = a.required_internal_links || [], requiredCtas = a.required_cta_markers || [];
  const headings = markdownMeta(article), wc = words(article).length;
  const first150 = words(article).slice(0, 150).join(' ').toLowerCase();
  const checks = [];
  const add = (id, status, message, fix_hint, details = {}) => checks.push({ id, status, message, fix_hint, ...details });
  const h1 = headings.filter(h => h.level === 1);
  add('h1_count', h1.length === 1 ? 'pass' : 'fail', `Found ${h1.length} H1 headings.`, 'Use exactly one H1.');
  let hierarchy = true;
  for (let i = 1; i < headings.length; i++) if (headings[i].level - headings[i - 1].level > 1) hierarchy = false;
  add('heading_hierarchy', hierarchy ? 'pass' : 'fail', hierarchy ? 'Heading hierarchy is sequential.' : 'A heading level is skipped.', 'Correct skipped heading levels without changing section meaning.');
  if (primary) {
    add('primary_first_150', first150.includes(primary.toLowerCase()) ? 'pass' : 'warn', `Primary keyword ${first150.includes(primary.toLowerCase()) ? 'appears' : 'does not appear'} in the first 150 words.`, 'Add it naturally if the approved SEO strategy requires exact placement.');
  }
  const tl = metaTitle.length, dl = metaDescription.length;
  add('meta_title_length', tl === 0 ? 'fail' : tl >= 50 && tl <= 60 ? 'pass' : 'warn', `Meta title length: ${tl} (target 50-60).`, tl > 60 ? 'Trim the meta title to 60 characters or fewer.' : 'Expand the meta title toward 50-60 characters, subject to client rules.');
  add('meta_description_length', dl === 0 ? 'fail' : dl >= 120 && dl <= 155 ? 'pass' : 'warn', `Meta description length: ${dl} (target 120-155).`, dl > 155 ? 'Trim the meta description to 155 characters or fewer.' : 'Expand the meta description toward 120-155 characters, subject to client rules.');
  if (primary) {
    const kw = primary.toLowerCase(), kwSlug = kw.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const has = t => String(t).toLowerCase().includes(kw);
    if (tl) add('keyword_meta_title', has(metaTitle) ? 'pass' : 'warn', `Primary keyword ${has(metaTitle) ? 'appears' : 'does not appear'} in the meta title.`, 'Work the keyword into the meta title naturally.');
    if (dl) add('keyword_meta_description', has(metaDescription) ? 'pass' : 'warn', `Primary keyword ${has(metaDescription) ? 'appears' : 'does not appear'} in the meta description.`, 'Work the keyword into the meta description naturally.');
    add('keyword_h1', h1.some(h => has(h.text)) ? 'pass' : 'warn', `Primary keyword ${h1.some(h => has(h.text)) ? 'appears' : 'does not appear'} in the H1.`, 'Include the keyword or a close variant in the H1.');
    const subs = headings.filter(h => h.level > 1);
    add('keyword_subheadings', subs.some(h => has(h.text)) ? 'pass' : 'warn', `Primary keyword appears in ${subs.filter(h => has(h.text)).length} of ${subs.length} H2-H6 headings.`, 'Use the keyword or a close variant in at least one subheading where it reads naturally.');
    if (slug) add('keyword_slug', slug.includes(kwSlug) ? 'pass' : 'warn', `Slug ${slug.includes(kwSlug) ? 'includes' : 'does not include'} the keyword.`, `Consider a slug containing "${kwSlug}".`);
    const body = article.toLowerCase(); let n = 0, i = -1;
    while ((i = body.indexOf(kw, i + 1)) !== -1) n++;
    const per100 = wc ? (n * words(kw).length / wc) * 100 : 0;
    add('keyword_stuffing', per100 > 2.5 ? 'warn' : 'pass', `Exact keyword used ${n} times (${per100.toFixed(1)}% of words).`, 'Above ~2.5% usually reads as stuffing. Swap some uses for variants or pronouns.');
  }
  add('slug', slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? 'pass' : 'fail', `Slug: ${slug || '(missing)'}.`, 'Use a lowercase hyphenated slug.');
  if (target) {
    const low = Math.floor(target * .85), high = Math.ceil(target * 1.15);
    add('word_count', wc >= low && wc <= high ? 'pass' : 'warn', `Word count ${wc}; target ${target}; tolerance ${low}-${high}.`, 'Cut padding or fill an approved coverage gap. Do not add words merely to reach the target.');
  }
  const links = parseLinks(article), counts = {};
  links.forEach(l => counts[l.url] = (counts[l.url] || 0) + 1);
  const dup = Object.entries(counts).filter(([, n]) => n > 1).map(([url, n]) => ({ url, count: n }));
  add('duplicate_links', dup.length ? 'warn' : 'pass', dup.length ? `${dup.length} URL(s) repeated.` : 'No repeated markdown URLs.', 'Keep one useful occurrence unless repetition is explicitly approved.', { duplicates: dup });
  const missing = requiredLinks.filter(u => !article.includes(u));
  add('required_internal_links', missing.length ? 'fail' : 'pass', missing.length ? `${missing.length} required internal link(s) missing.` : 'All required internal links are present.', 'Restore only the approved missing URLs.', { missing });
  const badDomain = links.filter(l => { try { const d = new URL(l.url).hostname.toLowerCase().replace(/^www\./, ''); return internalDomains.length && requiredLinks.includes(l.url) && !internalDomains.some(x => d === x || d.endsWith('.' + x)); } catch { return true; } });
  add('internal_domains', badDomain.length ? 'fail' : 'pass', badDomain.length ? 'Required internal links include an unapproved domain.' : 'Required internal-link domains pass.', 'Replace only with an approved client-domain URL.', { bad_links: badDomain });
  const isInternal = l => { try { const d = new URL(l.url).hostname.toLowerCase().replace(/^www\./, ''); return internalDomains.some(x => d === x || d.endsWith('.' + x)); } catch { return false; } };
  if (internalDomains.length) {
    const ext = links.filter(l => !isInternal(l)), int = links.filter(isInternal);
    add('internal_links_present', int.length ? 'pass' : 'warn', `${int.length} internal link(s) to the client site.`, 'Link to relevant client pages.');
    add('external_links_present', ext.length ? 'pass' : 'warn', `${ext.length} external link(s).`, 'Cite at least one credible external source for key claims. Prefer primary sources.');
  }
  const missingCtas = requiredCtas.filter(x => !article.includes(x));
  add('cta_preservation', missingCtas.length ? 'fail' : 'pass', missingCtas.length ? 'A required CTA marker is missing.' : 'Required CTA markers are preserved.', 'Restore the exact approved CTA block or marker.', { missing: missingCtas });
  const em = (article.match(/—/g) || []).length;
  add('em_dash', em === 0 ? 'pass' : 'warn', `Em dash count: ${em}.`, 'Replace with punctuation that fits the client style unless the client explicitly permits em dashes.');
  const placeholders = (article.match(/\b(?:TBD|TODO|TK|REPLACE ME)\b|\{\{[^}]+\}\}/gi) || []);
  add('placeholders', placeholders.length ? 'fail' : 'pass', placeholders.length ? 'Draft placeholders remain.' : 'No common draft placeholders found.', 'Resolve or remove every placeholder.', { matches: [...new Set(placeholders)].slice(0, 20) });
  const status = checks.some(c => c.status === 'fail') ? 'fail' : checks.some(c => c.status === 'warn') ? 'warn' : 'pass';
  return { status, word_count: wc, heading_count: headings.length, link_count: links.length, checks };
}

export { seoValidate };
