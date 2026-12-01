/* ----- Heute ----- */
function viewToday() {
  const p = P(), t = iso(today()), lw = lastW(), tr = trendAt(t), sl = slope(21), e = showNums() ? energy() : null, cp = classPath();
  const todayW = S.weights.find((w) => w.date === t);
  let h = "";
  // Gewicht
  const tgt = num(p.target);
  let goalBar = "";
  if (tgt && tr && S.weights.length && !under15()) {
    const start = S.weights[0].kg, total = start - tgt, done = start - tr;
    const frac = total ? Math.max(0, Math.min(1, done / total)) : 1;
    goalBar = `<div class="row sp small sub" style="margin-top:12px"><span>Start ${nf(start)} kg</span><span>Ziel ${nf(tgt)} kg</span></div><div class="bar"><i style="width:${(frac * 100).toFixed(0)}%"></i></div>`;
  }
  h += `<div class="panel"><div class="row sp"><h2>Gewicht</h2>${todayW ? '<span class="tag green">heute gewogen</span>' : ""}</div>
    <div class="row sp wrap"><div><div class="big">${tr ? nf(tr) : lw ? nf(lw.kg) : "–"}<span class="unit">kg</span></div><div class="sub small">${tr ? "Schnitt der letzten 7 Tage" : "noch kein Wert"}${sl != null ? ` · ${sl <= 0 ? "−" : "+"}${nf(Math.abs(sl), 2)} kg/Woche` : ""}</div></div></div>
    <div class="row" style="margin-top:12px"><input id="wIn" type="text" inputmode="decimal" placeholder="${todayW ? nf(todayW.kg) : lw ? nf(lw.kg) : "z. B. 72,4"}" aria-label="Gewicht heute in kg"><button type="button" class="btn" data-act="saveW">Eintragen</button></div>
    ${goalBar}<div class="note">Am besten morgens nach dem Aufstehen wiegen. Einzelne Tage schwanken um 1–2 kg – zählen tut der Schnitt.</div></div>`;
  if (sl != null && lw && sl < -lw.kg * 0.01 && !under15()) h += `<div class="panel warn"><h3>Du nimmst gerade schnell ab</h3><div class="sub">Über drei Wochen mehr als 1 % deines Gewichts pro Woche. Das kostet auf Dauer Kraft und Erholung. Iss an Trainingstagen eher mehr und sprich mit deinem Trainer${adult() ? " oder deiner Ärztin bzw. deinem Arzt" : " und deinen Eltern"}.</div></div>`;
  // Gewichtsklasse
  if (cp) h += classCard(cp);
  // Energie
  if (e) {
    const k = kcalOf(t), pr = protOf(t), frac = k / e.tgt[1];
    h += `<div class="panel"><div class="row sp"><h2>Energie heute</h2><button class="btn sm sec" data-tab="food">Essen eintragen</button></div>
      <div class="row" style="gap:16px"><div class="ring">${ringSvg(frac, "var(--ice)", k > e.tgt[1] * 1.15)}<div class="c"><div class="mid">${n0(k)}</div><div class="sub small">kcal</div></div></div>
      <div class="grow"><div class="sub small">Ziel</div><div class="mid">${n0(e.tgt[0])}–${n0(e.tgt[1])}<span class="unit">kcal</span></div>
      ${e.prot ? `<div class="sub small" style="margin-top:8px">Eiweiß ${n0(pr)} / ${e.prot[0]}–${e.prot[1]} g</div><div class="bar"><i style="width:${Math.min(100, (pr / e.prot[0]) * 100).toFixed(0)}%;background:var(--sea)"></i></div>` : ""}</div></div></div>`;
  }
  // Wasser & Schlaf
  const wg = waterGoal(), gl = Math.round(wg / 0.25), wn = S.water[t] || 0;
  h += `<div class="panel"><div class="row sp"><h2>Trinken</h2><span class="mono sub">${nf(wn * 0.25, 2)} / ${nf(wg, 2)} l</span></div>
    <div class="glasses">${Array.from({ length: Math.max(gl, wn) }, (_, i) => `<span class="glass ${i < wn ? "on" : ""}"></span>`).join("")}</div>
    <div class="acts"><button class="btn sec" data-act="water" data-v="-1">− Glas</button><button class="btn" data-act="water" data-v="1">+ Glas (250 ml)</button></div></div>`;
  const sh = S.sleep[t];
  h += `<div class="panel"><div class="row sp"><h2>Schlaf letzte Nacht</h2><span class="sub small">Ziel ${nf(p.sleepGoal, 1)} h</span></div>
    <div class="stepper"><button data-act="sleep" data-v="-0.5" aria-label="weniger">−</button><div class="grow" style="text-align:center"><span class="big">${sh != null ? nf(sh, 1) : "–"}</span><span class="unit">h</span></div><button data-act="sleep" data-v="0.5" aria-label="mehr">+</button></div></div>`;
  // Ringzeit
  if (S.rz) {
    const m = rzMin(t), wk = Array.from({ length: 7 }, (_, i) => rzMin(iso(addDays(monday(today()), i)))).reduce((a, b) => a + b, 0);
    h += `<div class="panel"><div class="row sp"><h2>Training aus Ringzeit</h2><span class="tag">Stand ${fmtD(S.rz.at)}</span></div><div class="kv"><span>Heute</span><span>${m ? m + " Min." : "–"}</span><span>Diese Woche</span><span>${wk} Min.</span></div><div class="note">Neue Einheiten kommen über einen frischen Ringzeit-Export (Profil → Ringzeit).</div></div>`;
  }
  // Plan heute
  ensurePlan();
  const di = daysBetween(parse(S.plan.start), today());
  if (di >= 0 && di < 7) h += `<div class="panel"><div class="row sp"><h2>Plan für heute</h2><button class="btn sm sec" data-act="toPlan" data-v="${di}">Woche</button></div>${S.plan.days[di].map((x, j) => planMealRow(x, di, j, true)).join("")}</div>`;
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
