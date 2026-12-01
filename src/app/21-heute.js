/* ----- Heute ----- */
function viewToday() {
  const p = P(), t = iso(today()), lw = lastW(), tr = trendAt(t), sl = slope(21), e = showNums() ? energy() : null, cp = classPath();
  const todayW = S.weights.find((w) => w.date === t);
  let h = "";
  // Essen & Energie – oben, weil Kalorienzählen der Kern ist: Waagen-Skala mit Zielbereich
  const slots = P().ramadan ? ["b", "d", "s"] : ["b", "l", "d", "s"];
  const quick = `<div class="quick ${slots.length === 3 ? "q3" : ""}">${slots.map((s) => `<button type="button" data-act="quickAdd" data-v="${s}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${SLOT_ICO[s]}</svg>${P().ramadan ? slotName(s) : { b: "Frühstück", l: "Mittag", d: "Abend", s: "Snack" }[s]}</button>`).join("")}</div>`;
  if (e) {
    const k = kcalOf(t), pr = protOf(t), rest = [e.tgt[0] - k, e.tgt[1] - k];
    h += `<section class="hero">${dialSvg(k, e.tgt[0], e.tgt[1])}
      <div class="dial-read"><div class="big">${n0(k)}</div><div class="sub">kcal heute gegessen</div></div>
      <div class="stats3"><div><b>${n0(e.tgt[0])}–${n0(e.tgt[1])}</b><span>Ziel</span></div>
        <div><b>${rest[1] <= 0 ? "erreicht" : rest[0] <= 0 ? `bis ${n0(rest[1])}` : `${n0(rest[0])}–${n0(rest[1])}`}</b><span>${rest[1] <= 0 ? "Zielspanne" : "noch offen"}</span></div>
        <div><b>${e.actual ? (e.train ? `+${n0(e.trainLo)}–${n0(e.trainHi)}` : "–") : `+${n0(e.train)}`}</b><span>${e.actual ? "Training heute" : "Training (Schnitt)"}</span></div></div>
      ${e.prot ? `<div class="row sp small"><span class="sub">Eiweiß</span><span class="mono">${n0(pr)} / ${e.prot[0]}–${e.prot[1]} g</span></div><div class="bar"><i style="width:${Math.min(100, (pr / e.prot[0]) * 100).toFixed(0)}%;background:var(--sea)"></i></div>` : ""}
      ${quick}</section>`;
  } else h += `<section class="hero"><div class="row sp"><h2>Essen heute</h2><button class="btn sm sec" data-tab="food">Tagebuch</button></div><div class="sub">${foodOf(t).length ? `${foodOf(t).length} Einträge heute` : "Noch nichts eingetragen."}</div>${quick}</section>`;
  // Gewicht
  const tgt = num(p.target);
  let goalBar = "";
  if (tgt && tr && S.weights.length && !under15()) {
    const start = S.weights[0].kg, total = start - tgt, done = start - tr;
    const frac = total ? Math.max(0, Math.min(1, done / total)) : 1;
    goalBar = `<div class="row sp small sub" style="margin-top:12px"><span>Start ${nf(start)} kg</span><span>Ziel ${nf(tgt)} kg</span></div><div class="bar"><i style="width:${(frac * 100).toFixed(0)}%"></i></div>`;
  }
  const spark = sparkSvg(Array.from({ length: 28 }, (_, i) => { const d = iso(addDays(today(), i - 27)); return S.weights.some((w) => w.date === d) ? trendAt(d) : null; }));
  h += `<div class="panel"><div class="row sp"><h2 class="h2i">${H2_ICO.scale}Gewicht</h2>${todayW ? '<span class="tag green">Heute gewogen</span>' : ""}</div>
    <div class="row sp"><div><div class="big">${tr ? nf(tr) : lw ? nf(lw.kg) : "–"}<span class="unit">kg</span></div><div class="sub small">${tr ? "Schnitt der letzten 7 Tage" : "noch kein Wert"}${sl != null ? `, ${sl <= 0 ? "−" : "+"}${nf(Math.abs(sl), 2)} kg pro Woche` : ""}</div></div>${spark}</div>
    <div class="row" style="margin-top:12px"><input id="wIn" type="text" inputmode="decimal" placeholder="${todayW ? nf(todayW.kg) : lw ? nf(lw.kg) : "z. B. 72,4"}" aria-label="Gewicht heute in kg"><button type="button" class="btn" data-act="saveW">Eintragen</button></div>
    ${goalBar}<div class="note">Am besten morgens nach dem Aufstehen wiegen. Einzelne Tage schwanken um 1–2 kg – zählen tut der Schnitt.</div></div>`;
  if (sl != null && lw && sl < -lw.kg * 0.01 && !under15()) h += `<div class="panel warn"><h3>Du nimmst gerade schnell ab</h3><div class="sub">Über drei Wochen mehr als 1 % deines Gewichts pro Woche. Das kostet auf Dauer Kraft und Erholung. Iss an Trainingstagen eher mehr und sprich mit deinem Trainer${adult() ? " oder deiner Ärztin bzw. deinem Arzt" : " und deinen Eltern"}.</div></div>`;
  // Gewichtsklasse
  if (cp) h += classCard(cp);
  // Wasser & Schlaf
  const wg = waterGoal(), gl = Math.round(wg / 0.25), wn = S.water[t] || 0;
  h += `<div class="panel"><div class="row sp"><h2 class="h2i">${H2_ICO.drop}Trinken</h2><span class="mono sub">${nf(wn * 0.25, 2)} / ${nf(wg, 2)} l</span></div>
    <div class="glasses">${Array.from({ length: Math.max(gl, wn) }, (_, i) => `<span class="glass ${i < wn ? "on" : ""}"></span>`).join("")}</div>
    <div class="acts"><button class="btn sec" data-act="water" data-v="-1">− Glas</button><button class="btn" data-act="water" data-v="1">+ Glas (250 ml)</button></div></div>`;
  const sh = S.sleep[t];
  h += `<div class="panel"><div class="row sp"><h2 class="h2i">${H2_ICO.moon}Schlaf</h2><span class="sub small">Ziel ${nf(p.sleepGoal, 1)} h</span></div>
    <div class="stepper"><button data-act="sleep" data-v="-0.5" aria-label="weniger">−</button><div class="grow" style="text-align:center"><span class="big">${sh != null ? nf(sh, 1) : "–"}</span><span class="unit">h</span></div><button data-act="sleep" data-v="0.5" aria-label="mehr">+</button></div></div>`;
  // Ringzeit
  if (S.rz) {
    const m = rzMin(t), wk = Array.from({ length: 7 }, (_, i) => rzMin(iso(addDays(monday(today()), i)))).reduce((a, b) => a + b, 0);
    h += `<div class="panel"><div class="row sp"><h2 class="h2i">${H2_ICO.glove}Training aus Ringzeit</h2><span class="tag">Stand ${fmtD(S.rz.at)}</span></div><div class="kv"><span>Heute</span><span>${m ? m + " Min." : "–"}</span><span>Diese Woche</span><span>${wk} Min.</span></div><div class="note">Neue Einheiten kommen über einen frischen Ringzeit-Export (Profil → Ringzeit).</div></div>`;
  }
  // Plan heute
  ensurePlan();
  const di = daysBetween(parse(S.plan.start), today());
  if (di >= 0 && di < 7 && S.plan.days[di].some((x) => slotInfo(x))) h += `<div class="panel"><div class="row sp"><h2>Plan für heute</h2><button class="btn sm sec" data-act="toPlan" data-v="${di}">Woche</button></div>${S.plan.days[di].map((x, j) => planMealRow(x, di, j, true)).join("")}</div>`;
  return h;
}
function classCard(cp) {
  const cls = cp.diff <= 0 ? "ok" : cp.steep ? "warn" : "gold";
  let txt;
  if (cp.diff <= 0) txt = `Du liegst ${nf(-cp.diff)} kg unter dem Limit. Bleib bei deinem normalen Essen – mehr braucht es nicht.`;
  else if (cp.steep) txt = `Bis zum Limit fehlen ${nf(cp.diff)} kg in ${cp.days} Tagen – das wären mehr als 1 % deines Gewichts pro Woche. Sprich mit deinem Trainer, ob die Klasse passt.`;
  else txt = `Bis zum Limit fehlen ${nf(cp.diff)} kg in ${cp.days} Tagen (rund ${nf(cp.perWeek, 2)} kg pro Woche). Plane das früh mit deinem Trainer.`;
  return `<div class="panel ${cls}"><div class="row sp"><h2>Gewichtsklasse</h2><span class="tag ${cp.diff <= 0 ? "green" : cp.steep ? "red" : "gold"}">−${nf(cp.wc)} kg</span></div>
    <div class="sub">${esc(cp.nc.name || "Turnier")} am ${fmtD(cp.nc.date)}${cp.nc.src === "rz" ? " · aus Ringzeit" : ""}</div>
    <div class="row" style="gap:18px;margin:10px 0"><div><div class="sub small">Aktuell (Schnitt)</div><div class="mid">${nf(cp.kg)} kg</div></div><div><div class="sub small">Abstand</div><div class="mid">${cp.diff > 0 ? "+" : ""}${nf(cp.diff)} kg</div></div><div><div class="sub small">Tage</div><div class="mid">${cp.days}</div></div></div>
    <div class="sub">${txt}</div><div class="note red">Kein Abkochen, keine Sauna, kein Hungern oder Entwässern vor dem Wiegen – das macht langsamer, schwächer und anfälliger für Treffer.</div></div>`;
}

/* Aktionen */
A.saveW = (v, t, a) => {
  const el = document.getElementById("wIn"); if (el && el.value) saveWeight(el.value);
};
A.water = (v, t, a) => {
  S.water[t] = Math.max(0, Math.min(40, (S.water[t] || 0) + +v)); save(); render();
};
A.sleep = (v, t, a) => {
  const cur = S.sleep[t] ?? +P().sleepGoal; S.sleep[t] = Math.max(0, Math.min(14, (S.sleep[t] == null ? cur : cur + +v))); save(); render();
};
A.quickAdd = (v) => { ui.day = null; openPicker({ kind: "food", slot: v }); };
/* Symbole für Mahlzeiten und Überschriften */
const SLOT_ICO = {
  b: '<path d="M4 18h16M7 14a5 5 0 0 1 10 0M12 4v3M5.6 7.6l1.6 1.6M18.4 7.6l-1.6 1.6"/>',
  l: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  d: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  s: '<path d="M12 7c-3-2-7-.5-7 4 0 4 3 8 5 8 1 0 1.4-.6 2-.6s1 .6 2 .6c2 0 5-4 5-8 0-4.5-4-6-7-4z"/><path d="M12 7c0-2 1-3 3-4"/>',
};
const H2_ICO = Object.fromEntries(Object.entries({
  scale: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8 9a5 5 0 0 1 8 0M12 9l1.5-2"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  glove: '<path d="M7 11V7a4 4 0 0 1 4-4h2a5 5 0 0 1 5 5v5a6 6 0 0 1-6 6H9a2 2 0 0 1-2-2v-3"/><path d="M7 11h5a2 2 0 0 0 0-4H9"/><path d="M8 21h8"/>',
}).map(([k, v]) => [k, `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${v}</svg>`]));
