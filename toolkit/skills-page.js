// Skills page: one card per skill or team routine. "Run in Claude" opens a new
// Claude chat with the prompt typed in; "Copy prompt" is the fallback.
import { GROUPS, SKILLS, claudeLink } from "./skills.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function skillCard(s) {
  const who = s.owner ? `<p class="meta">Built by ${esc(s.owner)}</p>` : `<p class="meta">${esc(s.skill)}</p>`;
  const src = s.source ? `<p class="small src"><b>Prompt:</b> ${esc(s.source)}</p>` : "";
  return `<article class="tool skill${s.kind === "agent" ? " agent" : ""}" id="${esc(s.id)}">
    <div class="tool-top"><span class="status">${s.kind === "agent" ? "Team routine" : "Skill"}</span></div>
    <h3>${esc(s.name)}</h3>${who}
    <p class="blurb">${esc(s.blurb)}</p>${src}
    <details><summary>See the prompt</summary><pre class="prompt">${esc(s.prompt)}</pre></details>
    <div class="row">
      <a class="btn sm" href="${esc(claudeLink(s.prompt))}" target="_blank" rel="noopener" aria-label="Run ${esc(s.name)} in Claude">Run in Claude</a>
      <button class="btn sm ghost-dark copy" type="button" data-id="${esc(s.id)}">Copy prompt</button>
    </div>
  </article>`;
}

if (typeof document !== "undefined") {
  const tabs = document.getElementById("groups");
  const list = document.getElementById("skills");
  const find = document.getElementById("find");
  let group = "all";

  tabs.innerHTML = [{ id: "all", name: "All" }, ...GROUPS]
    .map((g) => `<button class="tab${g.id === "all" ? " on" : ""}" type="button" data-group="${g.id}">${esc(g.name)}</button>`)
    .join("");

  function render() {
    const q = find.value.trim().toLowerCase();
    const shown = GROUPS.filter((g) => group === "all" || g.id === group)
      .map((g) => {
        const items = SKILLS.filter((s) => s.group === g.id && (!q || `${s.name} ${s.blurb} ${s.owner || ""}`.toLowerCase().includes(q)));
        if (!items.length) return "";
        return `<h2 class="group-head">${esc(g.name)}</h2><div class="grid">${items.map(skillCard).join("")}</div>`;
      })
      .join("");
    list.innerHTML = shown || `<p class="empty">Nothing matches that search.</p>`;
  }

  tabs.addEventListener("click", (e) => {
    const b = e.target.closest("[data-group]");
    if (!b) return;
    group = b.dataset.group;
    tabs.querySelectorAll(".tab").forEach((t) => t.classList.toggle("on", t === b));
    render();
  });
  find.addEventListener("input", render);
  list.addEventListener("click", async (e) => {
    const b = e.target.closest(".copy");
    if (!b) return;
    const s = SKILLS.find((x) => x.id === b.dataset.id);
    try {
      await navigator.clipboard.writeText(s.prompt);
      b.textContent = "Copied";
    } catch {
      b.textContent = "Copy failed";
    }
    setTimeout(() => (b.textContent = "Copy prompt"), 1600);
  });
  render();
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}
