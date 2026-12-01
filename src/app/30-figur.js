/* ----- Figur-Karte oben auf „Heute“ – im Stil von Ringzeit -----
   Die Figur ist das Piktogramm aus Ringzeit (runder Körper, runder Kopf, dicke runde Glieder, rote Handschuhe;
   dort mit Erlaubnis des Vereinstrainers nach seinem Piktogramm gezeichnet). Haltung je nach Lage des Tages:
   auf der Waage (Wiegen), mit Schüssel (essen), Jubel (Zielspanne), ruhig (über der Spanne), Kampfpaar (Turnier/Training).
   Himmel nach Tageszeit, im Dezember Mütze, im Winter Schnee – wie in Ringzeit. Darunter bleibt die Tachonadel. */
const FG = { W: "#F2EEE7", G: "#C8404A", BG: "#111318" };
const fgLimb = (pts, w) => `<polyline points="${pts.map((q) => q.join(",")).join(" ")}" fill="none" stroke="${FG.W}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fgGlove = (x, y) => `<circle cx="${x}" cy="${y}" r="11" fill="${FG.G}" stroke="${FG.BG}" stroke-width="3"/>`;
const STAND = { legs: [[[90, 136], [86, 166], [84, 194]], [[110, 136], [114, 166], [116, 194]]], body: { cx: 100, cy: 104, rx: 38, ry: 44, rot: 0 }, belly: "M68 120 Q100 146 132 120", head: { x: 100, y: 48 } };
const FPOSE = {
  // von vorn: Arme vor dem Körper, damit sie zu sehen sind
  stand: { ...STAND, outline: 1, back: [], front: [[[72, 84], [56, 108], [52, 134]], [[128, 84], [144, 108], [148, 134]]] },
  cheer: { ...STAND, outline: 1, back: [], front: [[[72, 80], [56, 56], [52, 30]], [[128, 80], [144, 56], [148, 30]]] },
  eat: { ...STAND, outline: 1, back: [], front: [[[72, 86], [58, 108], [70, 124]], [[128, 86], [142, 108], [130, 124]]],
    prop: `<path d="M70 120 h60 a30 21 0 0 1 -60 0z" fill="#C9A86A" stroke="${FG.BG}" stroke-width="3.5" stroke-linejoin="round"/><path d="M86 112 q-4 -8 0 -14 M100 110 q-4 -8 0 -16 M114 112 q-4 -8 0 -14" stroke="#ECE8E1" stroke-width="2.4" fill="none" stroke-linecap="round" class="steam"/>` },
  scale: { ...STAND, outline: 1, back: [], front: [[[72, 84], [56, 108], [52, 134]], [[128, 84], [144, 108], [148, 134]]],
    under: `<rect x="46" y="186" width="108" height="16" rx="7" fill="#3a3f48" stroke="${FG.BG}" stroke-width="3"/><rect x="84" y="190" width="32" height="8" rx="2.5" fill="#C9A86A"/>` },
  // aus Ringzeit: Kick und Deckung
  kick: { back: [[[92, 82], [70, 70], [64, 52]]], legs: [[[96, 128], [88, 160], [78, 192]], [[112, 118], [156, 92], [200, 62]]], body: { cx: 96, cy: 102, rx: 36, ry: 44, rot: -28 }, belly: "M70 118 Q92 140 122 120", front: [[[104, 78], [118, 66], [112, 50]]], head: { x: 80, y: 52 } },
  guard: { back: [[[86, 84], [104, 74], [110, 54]]], legs: [[[88, 132], [74, 162], [62, 192]], [[110, 132], [120, 162], [132, 192]]], body: { cx: 98, cy: 104, rx: 38, ry: 44, rot: 6 }, belly: "M66 120 Q98 146 130 120", front: [[[108, 86], [128, 74], [124, 56]]], head: { x: 104, y: 48 } },
};
function fgHat(x, y) {
  return `<path d="M${x - 19} ${y - 13} L${x + 19} ${y - 13} Q${x + 21} ${y - 40} ${x + 2} ${y - 49} Q${x - 15} ${y - 51} ${x - 29} ${y - 31} Q${x - 21} ${y - 27} ${x - 19} ${y - 13} Z" fill="#D42F3A" stroke="${FG.BG}" stroke-width="3.5" stroke-linejoin="round"/><rect x="${x - 23}" y="${y - 20}" width="46" height="11" rx="5.5" fill="#F7F4EE" stroke="${FG.BG}" stroke-width="3"/><circle cx="${x - 29}" cy="${y - 31}" r="6.5" fill="#F7F4EE" stroke="${FG.BG}" stroke-width="3"/>`;
}
const fgSantaTime = (d = today()) => d.getMonth() === 11 && d.getDate() <= 26;
function fgFigure(o) {
  let s = o.under || "";
  // Arme vor dem Körper bekommen eine dunkle Kontur, sonst verschmelzen sie mit dem Bauch
  const arm = (a, line) => { const e = a[a.length - 1], pl = a.map((q) => q.join(",")).join(" ");
    if (line) s += `<polyline points="${pl}" fill="none" stroke="${FG.BG}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += fgLimb(a, 17) + fgGlove(e[0], e[1]); };
  o.back.forEach((a) => arm(a));
  o.legs.forEach((l) => (s += fgLimb(l, 23)));
  const b = o.body;
  s += `<ellipse cx="${b.cx}" cy="${b.cy}" rx="${b.rx}" ry="${b.ry}" transform="rotate(${b.rot} ${b.cx} ${b.cy})" fill="${FG.W}" stroke="${FG.BG}" stroke-width="4"/>`;
  s += `<path d="${o.belly}" fill="none" stroke="${FG.BG}" stroke-width="3.5" stroke-linecap="round"/>`;
  s += o.prop || "";
  o.front.forEach((a) => arm(a, !!o.outline));
  s += `<circle cx="${o.head.x}" cy="${o.head.y}" r="21" fill="${FG.W}" stroke="${FG.BG}" stroke-width="4"/>`;
  if (fgSantaTime()) s += fgHat(o.head.x, o.head.y);
  return s;
}
/* Himmel nach Tageszeit wie in Ringzeit */
function fgSky() {
  const h = new Date().getHours();
  if (h >= 5 && h < 10) return { top: "#2b1d15", glow: "#E0914A", stars: 0 };
  if (h >= 10 && h < 17) return { top: "#19212c", glow: "#C9A86A", stars: 0 };
  if (h >= 17 && h < 21) return { top: "#2a1626", glow: "#D9705C", stars: 10 };
  return { top: "#14161B", glow: "#C9A86A", stars: 28, moon: 1 };
}
function figScene(pose, floorC = "#C9A86A") {
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sky = fgSky(), m = today().getMonth(), winter = m === 11 || m <= 1;
  let stars = "", snow = "";
  for (let i = 0; i < 28; i++) { const x = rnd() * 400, y = rnd() * 120, r = 0.4 + rnd() * 0.9, dl = rnd() * 3, op = 0.2 + rnd() * 0.5; if (i < sky.stars) stars += `<circle class="${i % 3 ? "" : "tw"}" style="animation-delay:${dl.toFixed(2)}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#ECE8E1" opacity="${op.toFixed(2)}"/>`; }
  if (winter) for (let i = 0; i < 30; i++) { const x = rnd() * 420 - 10, dur = 7 + rnd() * 6, dl = rnd() * dur, dx = (rnd() - 0.5) * 60, r = 0.8 + rnd() * 1.6, op = 0.5 + rnd() * 0.5;
    snow += `<g transform="translate(${x.toFixed(1)} -8)"><circle class="fall" style="animation-duration:${dur.toFixed(1)}s;animation-delay:-${dl.toFixed(1)}s;--dx:${dx.toFixed(0)}px" r="${r.toFixed(2)}" fill="#fff" opacity="${op.toFixed(2)}"/></g>`; }
  const fig = pose === "fight"
    ? `<g transform="translate(362 14) scale(-1 1)"><g class="bob" style="animation-delay:.4s">${fgFigure(FPOSE.guard)}</g></g><g transform="translate(34 14)"><g class="bob">${fgFigure(FPOSE.kick)}</g></g>`
    : `<g transform="translate(100 14)"><g class="${pose === "scale" ? "" : "bob"}">${fgFigure(FPOSE[pose] || FPOSE.stand)}</g></g>`;
  const moon = sky.moon ? `<circle cx="338" cy="38" r="11" fill="#ECE8E1" opacity=".75"/><circle cx="343" cy="34" r="10" fill="url(#fgsky)"/>` : "";
  return `<svg viewBox="0 0 400 220" aria-hidden="true"><defs><linearGradient id="fgsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky.top}"/><stop offset="1" stop-color="#0A0B0D"/></linearGradient>
    <radialGradient id="fgglow" cx="200" cy="120" r="170" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${sky.glow}" stop-opacity=".26"/><stop offset=".5" stop-color="${sky.glow}" stop-opacity=".07"/><stop offset="1" stop-color="${sky.glow}" stop-opacity="0"/></radialGradient>
    <linearGradient id="fgbeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3EEE4" stop-opacity=".16"/><stop offset="1" stop-color="#F3EEE4" stop-opacity="0"/></linearGradient>
    <radialGradient id="fgfloor" cx="200" cy="208" r="150" gradientTransform="matrix(1 0 0 .16 0 174.7)" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${floorC}" stop-opacity=".4"/><stop offset="1" stop-color="${floorC}" stop-opacity="0"/></radialGradient></defs>
    <rect width="400" height="220" fill="url(#fgsky)"/>${winter ? `<rect width="400" height="220" fill="#9FB8D9" opacity=".07"/>` : ""}${moon}${stars}<rect class="glow" width="400" height="220" fill="url(#fgglow)"/>
    <polygon points="170,0 230,0 330,220 70,220" fill="url(#fgbeam)"/>${snow}<ellipse cx="200" cy="208" rx="150" ry="24" fill="url(#fgfloor)"/>${fig}</svg>`;
}
/* Mahlzeit nach Uhrzeit */
function slotNow() {
  const h = new Date().getHours();
  if (P().ramadan) return h < 12 ? "b" : h < 21 ? "d" : "s";
  return h < 10 ? "b" : h < 15 ? "l" : h < 21 ? "d" : "s";
}
/* Was die Karte heute sagt – die erste passende Lage gewinnt */
function figState() {
  const t = iso(today()), h = new Date().getHours(), e = showNums() ? energy(P(), t) : null, list = foodOf(t);
  const weighed = S.weights.some((w) => w.date === t), cp = classPath(), nc = nextComp();
  const dd = nc ? Math.round((parse(nc.date) - parse(t)) / 864e5) : null, sl = slotNow();
  const add = { act: "quickAdd", v: sl, lbl: "Eintragen" };
  if (!showNums()) return { pose: list.length ? "stand" : "eat", small: "Heute", title: list.length ? "Trinken & Schlaf im Blick" : `${slotName(sl)} eintragen`, sub: "Regelmäßig und genug essen ist das Ziel.", btn: list.length ? { act: "water", v: 1, lbl: "+1 Glas" } : add };
  if (nc && dd <= 14 && !under15()) return { pose: "fight", col: "#C8404A", small: `${nc.name || "Turnier"} ${dd === 0 ? "heute" : dd === 1 ? "morgen" : `in ${dd} Tagen`}`,
    title: num(nc.wc) ? `Klasse bis ${nf(num(nc.wc), num(nc.wc) % 1 ? 1 : 0)} kg` : "Bald ist Turnier", sub: cp ? (cp.diff <= 0 ? "Du liegst unter dem Limit." : `Abstand ${nf(cp.diff)} kg`) : "Normal essen, gut schlafen.", btn: cp ? { act: "goto", v: "clsCard", lbl: "Ansehen" } : add };
  if (!weighed && h < 12 && !under15()) return { pose: "scale", small: "Guten Morgen", title: "Zeit fürs Wiegen", sub: "Am besten direkt nach dem Aufstehen.", btn: { act: "goto", v: "wIn", lbl: "Wiegen" } };
  if (!list.length) return { pose: "eat", small: "Noch nichts eingetragen", title: `${slotName(sl)} eintragen`, sub: e ? `Dein Ziel heute: ${n0(e.tgt[0])}–${n0(e.tgt[1])} kcal` : "", btn: add };
  if (e && e.actual && e.train && h < 20) return { pose: "fight", col: "#d9545c", small: "Training heute – geschätzt", title: `ca. +${n0(e.trainLo)}–${n0(e.trainHi)} kcal`, sub: "Geschätzter zusätzlicher Verbrauch aus Ringzeit – schon in deinem Ziel eingerechnet.", btn: add };
  if (e) {
    const k = kcalOf(t);
    if (k > e.tgt[1]) return { pose: "stand", small: "Etwas über der Zielspanne", title: "Kein Problem", sub: "Ein Tag ändert wenig – zählen tut der Schnitt.", btn: { tab: "food", lbl: "Tagebuch" } };
    if (k >= e.tgt[0]) return { pose: "cheer", col: "#8ec9a4", small: "Zielspanne erreicht", title: "Stark gemacht", sub: `${n0(k)} kcal heute eingetragen.`, btn: { tab: "food", lbl: "Tagebuch" } };
    return { pose: "eat", small: "Heute", title: `Noch ${n0(e.tgt[0] - k)}–${n0(e.tgt[1] - k)} kcal`, sub: "bis zu deiner Zielspanne", btn: add };
  }
  return { pose: "stand", small: "Heute", title: `${list.length} Einträge`, sub: "", btn: add };
}
function figCard() {
  const s = figState(), b = s.btn;
  const btn = !b ? "" : b.tab ? `<button type="button" class="go small" data-tab="${b.tab}">${b.lbl}</button>` : `<button type="button" class="go small" data-act="${b.act}" data-v="${esc(String(b.v))}">${b.lbl}</button>`;
  return `<section class="figcard" style="--tc:${s.col || "var(--ice)"}">${figScene(s.pose, s.col)}<div class="tbody"><div style="min-width:0"><small>${esc(s.small)}</small><b>${esc(s.title)}</b>${s.sub ? `<div class="sub">${esc(s.sub)}</div>` : ""}</div>${btn}</div></section>`;
}
A.goto = (v) => { const el = document.getElementById(v); if (!el) return; el.scrollIntoView({ behavior: "smooth", block: "center" }); if (el.tagName === "INPUT") setTimeout(() => el.focus(), 350); };
