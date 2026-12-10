// Toolkit homepage: PIN gate, then the tool grid.
//
// The PIN is a light gate to keep casual visitors out, not real security: this is a static
// site, so anyone who reads the code can get past it. Never put client data behind it.
// It asks again for every new tab or browser session (sessionStorage).
//
// This page never reads or writes any tool's own storage (for example the manuscrit.* keys).
// Everything here lives under the "laire.toolkit." prefix.

import { TOOLS, forAudience } from "./tools.js?v=202612091400";
import { card } from "./cards.js?v=202612091400";

const PIN_HASH = "422fe0e6128a73a02469c4c804464aaa003b23bbfb87e5f797399105b1c9f613";
const UNLOCK_KEY = "laire.toolkit.unlocked";

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const session = {
  get: () => { try { return sessionStorage.getItem(UNLOCK_KEY) === "1"; } catch { return false; } },
  set: (on) => { try { on ? sessionStorage.setItem(UNLOCK_KEY, "1") : sessionStorage.removeItem(UNLOCK_KEY); } catch { /* private mode */ } },
};

function unlock() {
  document.body.classList.remove("locked");
  $("#pin-screen").hidden = true;
  $("#app").hidden = false;
  render("all");
}

function lock() {
  session.set(false);
  document.body.classList.add("locked");
  $("#app").hidden = true;
  $("#pin-screen").hidden = false;
  $("#pin").value = "";
  $("#pin").focus();
}

let audience = "team";
let filter = "all";

function render(next = filter) {
  filter = next;
  const mine = forAudience(TOOLS, audience);
  const list = filter === "all" ? mine : mine.filter((t) => t.status === filter);
  const live = mine.filter((t) => t.status !== "soon").length;
  $("#count").textContent = `${live} tools so far, and more on the way.`;
  $("#grid").innerHTML = list.length ? list.map((t, i) => card(t, i)).join("") : `<p class="empty">Nothing here yet.</p>`;
  document.querySelectorAll(".tab[data-filter]").forEach((c) => c.classList.toggle("on", c.dataset.filter === filter));
  document.querySelectorAll(".tab[data-audience]").forEach((c) => c.classList.toggle("on", c.dataset.audience === audience));
}

$("#pin-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const err = $("#pin-error");
  err.textContent = "";
  if ((await sha256("laire-toolkit:" + $("#pin").value.trim())) === PIN_HASH) {
    session.set(true);
    unlock();
  } else {
    err.textContent = "That PIN is not right.";
    $("#pin").select();
  }
});

$("#lock").addEventListener("click", lock);
document.querySelector(".tabs.filters").addEventListener("click", (e) => {
  const b = e.target.closest(".tab");
  if (b) render(b.dataset.filter);
});
document.querySelector(".tabs.audience").addEventListener("click", (e) => {
  const b = e.target.closest(".tab");
  if (!b) return;
  audience = b.dataset.audience;
  render("all");
});

if (session.get()) unlock();
