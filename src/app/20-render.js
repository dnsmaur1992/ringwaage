/* ---------- Ansichten ---------- */
const ICONS = {
  today: '<path d="M4 20V10l8-6 8 6v10"/><path d="M9 20v-6h6v6"/>',
  food: '<path d="M7 3v8a3 3 0 0 0 3 3v7"/><path d="M10 3v6M4 3v6a3 3 0 0 0 3 3"/><path d="M17 21V3c2 1 3 4 3 8h-3"/>',
  plan: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/>',
  stats: '<path d="M4 20h16"/><path d="M6 16l4-5 4 3 5-7"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
};
/* Zeichen: Ring (Seile) mit Waagbalken */
const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="#c9a86a" stroke-width="2.6"/><circle cx="16" cy="16" r="8.5" fill="none" stroke="#c8404a" stroke-width="1.6" opacity=".9"/><path d="M9 14h14M16 14v8M12.5 22h7" stroke="#ece8e1" stroke-width="2" stroke-linecap="round"/></svg>`;
const TABS = [["today", "Heute"], ["food", "Essen"], ["plan", "Plan"], ["stats", "Verlauf"], ["me", "Profil"]];

function render() {
  const app = document.getElementById("app");
  if (!P().done || ui.onb) { app.innerHTML = viewOnb(); document.getElementById("nav").innerHTML = ""; renderSheet(); return; }
  ensurePlan();
  const v = { today: viewToday, food: viewFood, plan: viewPlan, stats: viewStats, me: viewMe }[ui.tab] || viewToday;
  app.innerHTML = topHtml() + v();
  // der Zeiger der Waage schwingt beim ersten Anzeigen von 0 aus ein
  const nd = document.querySelector(".needle[data-rot]");
  if (nd && !ui.dialDone && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    ui.dialDone = true; nd.style.transition = "none"; nd.style.transform = "rotate(-200deg)";
    requestAnimationFrame(() => requestAnimationFrame(() => { nd.style.transition = ""; nd.style.transform = `rotate(${nd.dataset.rot}deg)`; }));
  }
  document.getElementById("nav").innerHTML = `<div class="in">${TABS.map(([k, l]) => `<button type="button" data-tab="${k}" ${ui.tab === k ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>${l}</button>`).join("")}</div>`;
  renderSheet();
}

/* Kopf wie in Ringzeit: kleine Zeile (Gruß bzw. App · Ziel), rote Zeile nur bei einem nahen Turnier, große Überschrift; rechts DE/EN */
function topHtml() {
  const hr = new Date().getHours(), hi = hr < 11 ? "Guten Morgen" : hr < 18 ? "Hallo" : "Guten Abend";
  const goal = { lose: "Abnehmen", keep: "Halten", gain: "Aufbauen" }[effGoal()], T0 = iso(today()), d = selDay();
  const line1 = [ui.tab === "today" ? `${hi}${P().name ? ", " + esc(P().name) : ""}` : "Ringwaage", under15() ? "" : goal].filter(Boolean).join(" · ");
  const nc = nextComp(), dd = nc ? Math.round((parse(nc.date) - parse(T0)) / 864e5) : null;
  const line2 = nc && dd <= 120 ? `${nc.name ? `<span data-notr>${esc(nc.name)}</span>` : "<span>Turnier</span>"}<span> ${dd === 0 ? "heute" : dd === 1 ? "morgen" : `in ${dd} Tagen`}</span>` : "";
  const title = { today: d === T0 ? "Heute" : d === iso(addDays(today(), -1)) ? "Gestern" : WDL[wdi(parse(d))], food: "Essen", plan: "Wochenplan", stats: "Verlauf", me: (ui.meSec && (meSections().find((x) => x.k === ui.meSec) || {}).t) || "Profil" }[ui.tab] || "";
  const extra = "";
  return `<header class="top"><div><div class="eyebrow"><span>${line1}</span>${line2 ? `<em>${line2}</em>` : ""}</div><h1>${title}</h1></div>
    <div class="topr">${extra}<button type="button" class="helpbtn" data-act="help" aria-label="Hilfe">?</button><div class="lang" data-notr>${[["de", "DE"], ["en", "EN"]].map(([v, l]) => `<button type="button" data-act="lang" data-v="${v}" aria-pressed="${LANG === v}">${l}</button>`).join("")}</div></div></header>`;
}

/* Rückfrage im eigenen Dialog (die Browser-Rückfrage ist in manchen Ansichten gesperrt) */
let askCb = null;
function ask(text, yes, cb) { askCb = cb; ui.sheet = { kind: "html", title: "Sicher?", html: `<div class="sub">${esc(text)}</div><div class="acts"><button class="btn sec" data-act="closeSheet">Abbrechen</button><button class="btn" style="background:var(--ember);color:#fff" data-act="askYes">${esc(yes)}</button></div>` }; render(); }

/* ---------- Sheet ---------- */
function renderSheet() {
  let el = document.getElementById("sheet");
  if (!ui.sheet) { if (typeof scanEnd === "function") scanEnd(); if (el) el.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "sheet"; document.body.appendChild(el); }
  const s = ui.sheet;
  const body = s.kind === "text" ? `<div class="sub small">Kopieren und z. B. in Notizen sichern:</div><textarea readonly style="min-height:200px;margin-top:8px">${esc(s.text)}</textarea>` : s.html;
  el.innerHTML = `<div class="sheet-bg" data-act="closeSheet"><div class="sheet" role="dialog" aria-modal="true"><div class="row sp" style="margin-bottom:8px"><h2 style="margin:0"${s.notr ? " data-notr" : ""}>${esc(s.title)}</h2><button class="x" data-act="closeSheet" aria-label="Schließen">×</button></div>${body}</div></div>`;
}

/* Aktionen */
A.askYes = (v, t, a) => {
  const cb = askCb; askCb = null; ui.sheet = null; if (cb) cb(); render();
};
A.closeSheet = (v, t, a) => {
  ui.sheet = null; render();
};
