// Tool card markup, shared by the team homepage and the public client page.
// base: path prefix to the site root ("" on the homepage, "../" on clients/).

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const STATUS = { live: "Live", slack: "In Slack", soon: "Coming soon" };

function owner(t, base) {
  if (!t.owner) return "";
  const img = t.photo
    ? `<img class="avatar" src="${base}toolkit/img/team/${esc(t.photo)}.jpg" alt="" loading="lazy">`
    : `<img class="avatar mark" src="${base}toolkit/img/a-mark.png" alt="">`;
  return `<div class="owner">${img}<div><div class="owner-name">${esc(t.owner)}</div><div class="owner-role">Tool owner</div></div></div>`;
}

export function card(t, i, base = "") {
  const tags = t.tags.map((x) => `<span class="tag">${esc(x)}</span>`).join("");
  const external = /^https?:/.test(t.url);
  const href = external || !t.url ? t.url : base + t.url;
  let action;
  if (t.status === "soon" && t.url) action = `<a class="btn sm ghost-dark" href="${esc(href)}" aria-label="Preview ${esc(t.name)}">Preview</a>`;
  else if (t.status === "soon") action = `<span class="pending">Coming soon</span>`;
  else if (!t.url) action = `<span class="pending">Link coming</span>`;
  else action = `<a class="btn sm" href="${esc(href)}"${external ? ' target="_blank" rel="noopener"' : ""} aria-label="Open ${esc(t.name)}">Open</a>`;
  const n = String(i + 1).padStart(2, "0");
  const badge = t.status === "slack" ? `<span class="pill">In Slack</span>` : `<span class="status">${STATUS[t.status]}</span>`;
  return `<article class="tool ${t.status}">
    <div class="tool-top"><span class="num">${n}</span>${badge}</div>
    <h3>${esc(t.name)}</h3>${t.partner ? `<p class="partner">Powered by ${esc(t.partner)}</p>` : ""}
    <p class="blurb">${esc(t.blurb)}</p>
    <div class="tags">${tags}</div>
    <div class="tool-foot">${owner(t, base)}${action}</div>
  </article>`;
}

