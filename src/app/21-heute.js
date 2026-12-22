/* ----- Heute ----- */
function viewToday() {
  autoAdjust();
  // ausgewählter Tag (Wochenleiste wie in Ringzeit); Standard ist heute
  const T0 = iso(today()), t = ui.dayT || T0, isT = t === T0, fut = t > T0, dayLbl = isT ? "heute" : `am ${fmtD(t)}`;
  const p = P(), lw = lastW(), tr = trendAt(t), sl = slope(21), e = showNums() ? energy(P(), t) : null, cp = classPath();
  const todayW = S.weights.find((w) => w.date === t);
  let h = weekStrip(t);
  // Figur-Karte wie in Ringzeit (nur für heute), darunter die Tachonadel
  if (isT) h += figCard() + adjNoteToday() + rzStaleNote() + backupNote() + seasonNote();
  // Essen & Energie – oben, weil Kalorienzählen der Kern ist: Waagen-Skala mit Zielbereich
  const slots = P().ramadan ? ["b", "d", "s"] : ["b", "l", "d", "s"];
  const quick = `<div class="quick ${slots.length === 3 ? "q3" : ""}">${slots.map((s) => `<button type="button" data-act="quickAdd" data-v="${s}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${SLOT_ICO[s]}</svg>${P().ramadan ? slotName(s) : { b: "Frühstück", l: "Mittag", d: "Abend", s: "Snack" }[s]}</button>`).join("")}</div>`;
  if (e) {
    const mc = macrosOf(t), k = mc.k, rest = [e.tgt[0] - k, e.tgt[1] - k];
    h += `<section class="hero">${dialSvg(k, e.tgt[0], e.tgt[1])}
      <div class="dial-read"><div class="big">${n0(k)}</div><div class="sub">kcal ${dayLbl} gegessen</div></div>
      <div class="stats3"><div><b>${n0(e.tgt[0])}–${n0(e.tgt[1])}</b><span>Ziel</span></div>
        <div><b>${rest[1] <= 0 ? "erreicht" : rest[0] <= 0 ? `bis ${n0(rest[1])}` : `${n0(rest[0])}–${n0(rest[1])}`}</b><span>${rest[1] <= 0 ? "Zielspanne" : "noch offen"}</span></div>
        <div data-act="help" data-v="trainkcal" style="cursor:pointer"><b>${e.actual ? (e.train ? `ca. +${n0(r50(e.trainLo * e.share))}–${n0(r50(e.trainHi * e.share))}` : "–") : `ca. +${n0(r50(e.train * e.share))}`}</b><span>${e.share < 1 ? "Training, halb gezählt" : e.actual ? "Training geschätzt" : e.pending ? "Training noch nicht abgeglichen (Ø)" : "Training geschätzt (Ø)"} ⓘ</span></div></div>
      ${[["Eiweiß", mc.p, e.prot, "var(--sea)"], ["Kohlenhydrate", mc.kh, e.carb, "var(--ice)"], ["Fett", mc.fe, e.fat, "var(--ember)"]].map(([l, v, g, c]) => { if (!g) return ""; const max = g[1] * 1.15; return `<div class="mac"><div class="row sp small"><span class="sub">${l}</span><span class="mono">${n0(v)} / ${n0(g[0])}–${n0(g[1])} g</span></div><div class="mbar"><span class="zone" style="left:${((g[0] / max) * 100).toFixed(1)}%;width:${(((g[1] - g[0]) / max) * 100).toFixed(1)}%"></span><i style="width:${Math.min(100, (v / max) * 100).toFixed(1)}%;background:${c}"></i></div></div>`; }).join("")}
      ${quick}<div class="row sp" style="margin-top:10px">${wLink("bedarf", "Warum diese Zahl? ›")}${wLink("rund", "Essen rund ums Training ›")}</div></section>`;
  } else h += `<section class="hero"><div class="row sp"><h2>Essen ${dayLbl}</h2><button class="btn sm sec" data-tab="food">Tagebuch</button></div><div class="sub">${foodOf(t).length ? `${foodOf(t).length} Einträge` : "Noch nichts eingetragen."}</div>${quick}</section>`;
  // Gewicht
  const tgt = num(p.target);
  let goalBar = "";
  if (tgt && tr && S.weights.length && !under15()) {
    const start = S.weights[0].kg, total = start - tgt, done = start - tr;
    const frac = total ? Math.max(0, Math.min(1, done / total)) : 1;
    goalBar = `<div class="row sp small sub" style="margin-top:12px"><span>Start ${nf(start)} kg</span><span>Ziel ${nf(tgt)} kg</span></div><div class="bar"><i style="width:${(frac * 100).toFixed(0)}%"></i></div>`;
  }
  const spark = sparkSvg(Array.from({ length: 28 }, (_, i) => { const d = iso(addDays(today(), i - 27)); return S.weights.some((w) => w.date === d) ? trendAt(d) : null; }));
  h += `<div class="panel"><div class="row sp"><h2 class="h2i">${H2_ICO.scale}Gewicht</h2>${todayW ? `<span class="tag green">${isT ? "Heute gewogen" : `${nf(todayW.kg)} kg gewogen`}</span>` : ""}</div>
    <div class="row sp"><div><div class="big">${tr ? nf(tr) : lw ? nf(lw.kg) : "–"}<span class="unit">kg</span></div><div class="sub small">${tr ? "Schnitt der letzten 7 Tage" : "noch kein Wert"}${sl != null ? `, ${sl <= 0 ? "−" : "+"}${nf(Math.abs(sl), 2)} kg pro Woche` : ""}</div></div>${spark}</div>
    <div class="row" style="margin-top:12px"><input id="wIn" type="text" inputmode="decimal" placeholder="${todayW ? nf(todayW.kg) : lw ? nf(lw.kg) : "z. B. 72,4"}" aria-label="Gewicht ${dayLbl} in kg" ${fut ? "disabled" : ""}><button type="button" class="btn" data-act="saveW" ${fut ? "disabled" : ""}>Eintragen</button></div>
    ${goalBar}${weighTip()}<div class="note">Am besten morgens nach dem Aufstehen wiegen. Einzelne Tage schwanken um 1–2 kg – zählen tut der Schnitt.</div></div>`;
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
    const m = rzMin(t), wk = Array.from({ length: 7 }, (_, i) => rzMin(iso(addDays(monday(parse(t)), i)))).reduce((a, b) => a + b, 0);
    h += `<div class="panel"><div class="row sp"><h2 class="h2i">${H2_ICO.glove}Training aus Ringzeit</h2><span class="tag">Stand ${fmtD(S.rz.at)}</span></div><div class="kv"><span>${isT ? "Heute" : fmtD(t)}</span><span>${m ? m + " Min." : "–"}</span><span>Diese Woche</span><span>${wk} Min.</span></div><div class="note">Neue Einheiten kommen über einen frischen Ringzeit-Export (Profil → Ringzeit).</div></div>`;
  }
  // Plan heute
  ensurePlan();
  const di = daysBetween(parse(S.plan.start), parse(t));
  if (di >= 0 && di < 7 && S.plan.days[di].some((x) => slotInfo(x))) h += `<div class="panel"><div class="row sp"><h2>Plan ${isT ? "für heute" : fmtD(t)}</h2><button class="btn sm sec" data-act="toPlan" data-v="${di}">Woche</button></div>${S.plan.days[di].map((x, j) => planMealRow(x, di, j, true)).join("")}</div>`;
  return h;
}
function classCard(cp) {
  const cls = cp.diff <= 0 ? "ok" : cp.steep ? "warn" : "gold";
  let txt;
  if (cp.diff <= 0) txt = `Du liegst ${nf(-cp.diff)} kg unter dem Limit. Bleib bei deinem normalen Essen – mehr braucht es nicht.`;
  else if (cp.steep) txt = `Bis zum Limit fehlen ${nf(cp.diff)} kg in ${cp.days} Tagen – das wären mehr als 1 % deines Gewichts pro Woche. Sprich mit deinem Trainer, ob die Klasse passt.`;
  else txt = `Bis zum Limit fehlen ${nf(cp.diff)} kg in ${cp.days} Tagen (rund ${nf(cp.perWeek, 2)} kg pro Woche). Plane das früh mit deinem Trainer.`;
  return `<div class="panel ${cls}" id="clsCard"><div class="row sp"><h2>Gewichtsklasse</h2><span class="tag ${cp.diff <= 0 ? "green" : cp.steep ? "red" : "gold"}">−${nf(cp.wc)} kg</span></div>
    <div class="sub">${esc(cp.nc.name || "Turnier")} am ${fmtD(cp.nc.date)}${cp.nc.src === "rz" ? " · aus Ringzeit" : ""}</div>
    <div class="row" style="gap:18px;margin:10px 0"><div><div class="sub small">Aktuell (Schnitt)</div><div class="mid">${nf(cp.kg)} kg</div></div><div><div class="sub small">Abstand</div><div class="mid">${cp.diff > 0 ? "+" : ""}${nf(cp.diff)} kg</div></div><div><div class="sub small">Tage</div><div class="mid">${cp.days}</div></div></div>
    <div class="sub">${txt}</div><div class="note red">Kein Abkochen, keine Sauna, kein Hungern oder Entwässern vor dem Wiegen – das macht langsamer, schwächer und anfälliger für Treffer.</div>${cp.days <= 56 && wVisible(wArt("turnier")) ? `<div style="margin-top:10px">${wLink("turnier", "Gewichtsklasse und Turnier: was sicher ist ›")}</div>` : ""}</div>`;
}

/* Wochenleiste: sieben Tage mit Punkt bei Einträgen, Pfeile für die Woche davor/danach, „Heute“ zum Zurückspringen */
/* Wochenleiste wie in Ringzeit: Kopfzeile mit runden Pfeilen, darunter 7 Tageskarten (Kürzel, Datum, Monat, eingetragene kcal) */
const MON_DE = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
function kw(d) { const t = new Date(d); t.setHours(0, 0, 0, 0); t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7)); const w1 = new Date(t.getFullYear(), 0, 4); return 1 + Math.round(((t - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7); }
function weekStrip(t) {
  const m = monday(parse(t)), T0 = iso(today()), m0 = monday(today());
  const days = Array.from({ length: 7 }, (_, i) => iso(addDays(m, i)));
  const off = Math.round((m - m0) / (7 * 864e5)), mon = (d) => (LANG === "en" ? MON_EN : MON_DE)[parse(d).getMonth()];
  const head = off === 0 ? "Diese Woche" : off === -1 ? "Letzte Woche" : off === 1 ? "Nächste Woche" : `KW ${kw(m)}`;
  const nums = showNums();
  return `<div class="wknav"><button class="x" data-act="weekNav" data-v="-7" aria-label="Woche davor">‹</button><div class="wkt"><b>${head}</b><small>KW ${kw(m)} · ${fmtDM(days[0])} – ${fmtDM(days[6])}</small></div>${t !== T0 ? `<button class="btn sec wktoday" data-act="pickDay" data-v="${T0}">Heute</button>` : ""}<button class="x" data-act="weekNav" data-v="7" aria-label="Woche danach">›</button></div>
    <div class="week">${days.map((d, i) => { const k = kcalOf(d), has = foodOf(d).length, first = i === 0 || parse(d).getDate() === 1;
      return `<button type="button" class="day ${d === T0 ? "today" : ""} ${d === t ? "sel" : ""} ${has ? "done" : ""}" data-act="pickDay" data-v="${d}" aria-pressed="${d === t}" aria-label="${fmtDL(d)}"><span class="d">${WD[i]}</span><span class="n">${parse(d).getDate()}</span><span class="m ${first ? "first" : ""}">${first ? mon(d) : ""}</span><span class="k">${has ? (nums ? (k >= 1000 ? nf(k / 1000, 1) + "k" : n0(k)) : "✓") : d === T0 ? "·" : ""}</span></button>`; }).join("")}</div>`;
}
const selDay = () => ui.dayT || iso(today());
const notFuture = () => (selDay() > iso(today()) ? (toast("Dieser Tag liegt in der Zukunft."), false) : true);

/* Aktionen */
A.pickDay = (v) => { ui.dayT = v === iso(today()) ? null : v; ui.day = ui.dayT; render(); };
A.weekNav = (v) => { A.pickDay(iso(addDays(parse(selDay()), +v))); };
A.saveW = () => {
  const el = document.getElementById("wIn"); if (el && el.value && notFuture()) saveWeight(el.value, selDay());
};
A.water = (v) => {
  if (!notFuture()) return; const d = selDay(); S.water[d] = Math.max(0, Math.min(40, (S.water[d] || 0) + +v)); save(); render();
};
A.sleep = (v) => {
  if (!notFuture()) return; const d = selDay(), cur = S.sleep[d] ?? +P().sleepGoal; S.sleep[d] = Math.max(0, Math.min(14, S.sleep[d] == null ? cur : cur + +v)); save(); render();
};
A.quickAdd = (v) => { if (!notFuture()) return; ui.day = ui.dayT; openPicker({ kind: "food", slot: v }); };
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

/* Sicherungs-Erinnerung: alle Daten liegen nur auf dem Handy. Alle 14 Tage dezent fragen – erst wenn es etwas zu sichern
   gibt (eine Woche eingetragen), „Später“ schiebt 7 Tage. Export setzt S.backupAt. */
function backupDue(now = Date.now()) {
  const D = 864e5, days = new Set([...S.weights.map((w) => w.date), ...Object.keys(S.food).filter((d) => S.food[d].length)]);
  if (days.size < 7) return false;
  if (S.backupSnooze && now < S.backupSnooze) return false;
  const first = [...days].sort()[0];
  return S.backupAt ? now - S.backupAt > 14 * D : now - parse(first).getTime() > 14 * D;
}
function backupNote() {
  if (!backupDue()) return "";
  const ago = S.backupAt ? Math.floor((Date.now() - S.backupAt) / 864e5) : null;
  return `<div class="note act backupnote"><span><b>${ago != null ? `Deine letzte Sicherung ist ${ago} Tage her.` : "Du hast noch keine Sicherung."}</b> <span>Deine Daten liegen nur auf diesem Handy – kurz sichern, z. B. in iCloud Drive?</span></span><span class="row" style="gap:6px"><button type="button" class="btn sm" data-act="export">Jetzt sichern</button><button type="button" class="btn sm ghost" data-act="backupLater">Später</button></span></div>`;
}
A.backupLater = () => { S.backupSnooze = Date.now() + 7 * 864e5; save(); render(); };

/* veralteter Ringzeit-Stand: ab 3 Tagen ohne Abgleich auf „Heute“ sagen, dass Trainingsverbrauch fehlen kann */
function rzStaleNote() {
  const a = rzAge(); if (a == null || a < 3) return "";
  return `<div class="note act backupnote"><span><b>Trainingsdaten von Ringzeit sind ${a} Tage alt.</b> <span>Einheiten seit dem ${fmtDM(rzRange().to)} fehlen noch – bis zum Abgleich rechnet Ringwaage mit deinem Wochenschnitt.</span></span><span class="row" style="gap:6px"><button type="button" class="btn sm" data-act="rzGo">Abgleichen</button></span></div>`;
}
A.rzGo = () => { ui.tab = "me"; ui.meSec = "rz"; render(); window.scrollTo(0, 0); };
