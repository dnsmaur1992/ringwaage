/* ---------- Ansichten ---------- */
const ICONS = {
  today: '<path d="M4 20V10l8-6 8 6v10"/><path d="M9 20v-6h6v6"/>',
  food: '<path d="M7 3v8a3 3 0 0 0 3 3v7"/><path d="M10 3v6M4 3v6a3 3 0 0 0 3 3"/><path d="M17 21V3c2 1 3 4 3 8h-3"/>',
  plan: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
  stats: '<path d="M4 20h16"/><path d="M6 16l4-5 4 3 5-7"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
};
const TABS = [["today", "Heute"], ["food", "Essen"], ["plan", "Plan"], ["stats", "Verlauf"], ["me", "Profil"]];

function render() {
  const app = document.getElementById("app");
  if (!P().done || ui.onb) { app.innerHTML = viewOnb(); document.getElementById("nav").innerHTML = ""; renderSheet(); return; }
  ensurePlan();
  const v = { today: viewToday, food: viewFood, plan: viewPlan, stats: viewStats, me: viewMe }[ui.tab] || viewToday;
  app.innerHTML = `<header class="top"><div class="brand">Ring<i>waage</i></div><div class="date">${fmtD(iso(today()))}</div></header>` + v();
  document.getElementById("nav").innerHTML = `<div class="in">${TABS.map(([k, l]) => `<button type="button" data-tab="${k}" ${ui.tab === k ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>${l}</button>`).join("")}</div>`;
  renderSheet();
}

/* Rückfrage im eigenen Dialog (die Browser-Rückfrage ist in manchen Ansichten gesperrt) */
let askCb = null;
function ask(text, yes, cb) { askCb = cb; ui.sheet = { kind: "html", title: "Sicher?", html: `<div class="sub">${esc(text)}</div><div class="acts"><button class="btn sec" data-act="closeSheet">Abbrechen</button><button class="btn" style="background:var(--ember);color:#fff" data-act="askYes">${esc(yes)}</button></div>` }; render(); }

/* ---------- Sheet ---------- */
function renderSheet() {
  let el = document.getElementById("sheet");
  if (!ui.sheet) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "sheet"; document.body.appendChild(el); }
  const s = ui.sheet;
  const body = s.kind === "text" ? `<div class="sub small">Kopieren und z. B. in Notizen sichern:</div><textarea readonly style="min-height:200px;margin-top:8px">${esc(s.text)}</textarea>` : s.html;
  el.innerHTML = `<div class="sheet-bg" data-act="closeSheet"><div class="sheet" role="dialog" aria-modal="true"><div class="row sp" style="margin-bottom:8px"><h2 style="margin:0">${esc(s.title)}</h2><button class="x" data-act="closeSheet" aria-label="Schließen">×</button></div>${body}</div></div>`;
}

/* Aktionen */
A.askYes = (v, t, a) => {
  const cb = askCb; askCb = null; ui.sheet = null; if (cb) cb(); render();
};
A.closeSheet = (v, t, a) => {
  ui.sheet = null; render();
};
