/* ----- Ratgeber: Artikel lesen, Liste unter Profil → Ratgeber, Hinweise im Zusammenhang -----
   Wie in Ringzeit öffnet ein Artikel als Blatt mit „Nächstes Thema“. Artikeltexte kommen schon in der gewählten Sprache
   (data-notr), alles andere geht wie gewohnt über das Wörterbuch. */
const W_UI = {
  de: { min: (n) => `${n} Min. Lesezeit`, you: "Was heißt das für dich?", src: "Quellen", info: "Allgemeine Information, keine Ernährungs- oder ärztliche Beratung.", next: "Nächstes Thema ›", all: "Alle Themen", read: "gelesen" },
  en: { min: (n) => `${n} min read`, you: "What does this mean for you?", src: "Sources", info: "General information, not nutritional or medical advice.", next: "Next topic ›", all: "All topics", read: "read" },
};
function artHtml(w) {
  const L = wLang(), U = W_UI[L], T = w[L], p = P();
  const fd = Object.entries(w.fd || {}).filter(([c]) => fdOn(c, p)).map(([c, x]) => `<div class="note gold"><b>${esc(WFD[c][L === "en" ? 1 : 0])}</b><br>${esc(wFill(x[L === "en" ? 1 : 0], p, L))}</div>`).join("");
  const src = (w.src || []).map((s) => { const [l, u] = WSRC[s] || [s, ""]; const lab = esc(L === "en" && WSRC_EN[s] ? WSRC_EN[s] : l); return u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${lab}</a>` : lab; }).join(" · ");
  const vis = WISSEN.filter((x) => wVisible(x, p)), i = vis.indexOf(w), nx = vis[(i + 1) % vis.length];
  return `<div class="art" data-notr><p class="sub">${esc(T.sub)} · ${U.min(wMin(w))}</p>
    ${T.secs.map(([h, t]) => `<h3>${esc(h)}</h3><p>${esc(wFill(t, p, L))}</p>`).join("")}
    ${fd}<div class="art-you"><b>${U.you}</b><p>${esc(wFill(T.you, p, L))}</p></div>
    <p class="sub small">${U.src}: ${src}</p><p class="sub small">${U.info}</p>
    <div class="acts"><button type="button" class="btn sec" data-act="readAll">${U.all}</button>${nx && nx !== w ? `<button type="button" class="btn" data-act="read" data-v="${nx.k}">${U.next}</button>` : ""}</div></div>`;
}
A.read = (v) => {
  const w = wArt(v); if (!w) return;
  wMark("r-" + w.k); const s = wSeason(); if (s && s.k === w.k) wMark(s.key); save();
  ui.sheet = { kind: "html", title: w[wLang()].t, notr: true, html: artHtml(w) };
  render(); const sh = document.querySelector(".sheet"); if (sh) sh.scrollTop = 0;
};
A.readAll = () => { ui.sheet = null; ui.tab = "me"; ui.meSec = "guide"; render(); window.scrollTo(0, 0); };
A.wHide = (v) => { if (/^[a-z0-9-]{1,24}$/.test(v)) { wMark(v); save(); render(); } };
A.seasonTips = () => { P().seasonTips = !P().seasonTips; save(); render(); };

/* eine Zeile in der Liste */
function wRow(w) {
  const L = wLang(), T = w[L], done = wSeen("r-" + w.k);
  return `<button type="button" class="prow" data-act="read" data-v="${w.k}"><span class="grow" data-notr><b>${esc(T.t)}</b><small class="wrap">${esc(T.sub)} · ${W_UI[L].min(wMin(w))}</small></span><span class="chev${done ? " ok" : ""}" data-notr ${done ? ` aria-label="gelesen"` : ""}>${done ? "✓" : "›"}</span></button>`;
}
function guideSection() {
  const p = P(), vis = WISSEN.filter((w) => wVisible(w, p)), n = vis.length, r = vis.filter((w) => wSeen("r-" + w.k)).length;
  return { k: "guide", t: "Ratgeber", s: `${n} Themen zum Lesen · ${r} gelesen`, html: () => {
    const rec = wRecommend(p), L = wLang();
    let h = `<div class="sub" style="margin:0 2px 12px">Kurz erklärt, was hinter den Zahlen steckt und was du daraus machst. Beispiele passen zu deiner Ernährungsweise.</div>`;
    if (rec.length) h += `<div class="panel plist"><div class="lab" style="padding-top:10px">Passt gerade zu dir</div>${rec.map(wRow).join("")}</div>`;
    for (const [g, de, en] of WGRP) { const list = vis.filter((w) => w.g === g); if (list.length) h += `<div class="panel plist"><div class="lab" style="padding-top:10px" data-notr>${L === "en" ? en : de}</div>${list.map(wRow).join("")}</div>`; }
    h += `<div class="panel"><div class="row sp"><h2 style="margin:0">Hinweise zur Jahreszeit</h2><button class="btn sm ${p.seasonTips ? "" : "sec"}" data-act="seasonTips" aria-pressed="${!!p.seasonTips}">${p.seasonTips ? "An" : "Aus"}</button></div><div class="sub small" style="margin-top:8px">Anfang Oktober (Vitamin D) und Anfang Juni (Hitze und Trinken) zeigt Ringwaage auf „Heute“ einen kurzen Hinweis – bis du ihn gelesen oder ausgeblendet hast.</div></div>
      <div class="note">Allgemeine Information, keine Ernährungs- oder ärztliche Beratung. Inhaltlich abgestimmt mit dem Ratgeber in Ringzeit.</div>`;
    return h;
  } };
}
/* Hinweise im Zusammenhang (Heute) */
function seasonNote() {
  const s = wSeason();
  if (!s || !P().seasonTips || wSeen(s.key) || !P().done) return "";
  return `<div class="panel gold wtip"><div class="grow"><b>${s.t}</b><div class="sub small">Neue Jahreszeit – kurz lesen, was du jetzt ergänzen oder beachten kannst.</div></div><div class="acts"><button type="button" class="btn sm" data-act="read" data-v="saison">Lesen</button><button type="button" class="btn sm ghost" data-act="wHide" data-v="${s.key}">Ausblenden</button></div></div>`;
}
function weighTip() {
  const n = S.weights.length;
  if (!n || n > 3 || wSeen("r-wiegen") || wSeen("x-wiegen")) return "";
  return `<div class="note gold">Neu beim Wiegen? Kurz lesen, wie du vergleichbar wiegst und warum das Gewicht springt. <span class="row" style="gap:8px;margin-top:6px"><button type="button" class="btn sm sec" data-act="read" data-v="wiegen">Richtig wiegen ›</button><button type="button" class="btn sm ghost" data-act="wHide" data-v="x-wiegen">Ausblenden</button></span></div>`;
}
const wLink = (k, label) => `<button type="button" class="wlink" data-act="read" data-v="${k}">${label}</button>`;
