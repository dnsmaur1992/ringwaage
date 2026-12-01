/* ----- Verlauf ----- */
function viewStats() {
  const p = P(), N = ui.range, t0 = addDays(today(), -(N - 1)), days = Array.from({ length: N }, (_, i) => iso(addDays(t0, i)));
  const nums = showNums(), e = nums ? energy() : null, cp = classPath();
  let h = `<div class="row" style="justify-content:flex-end;margin:-6px 0 10px"><button type="button" class="pill" data-act="report" data-v="7">Bericht teilen</button></div><div class="seg" style="margin-bottom:12px">${[[30, "30 Tage"], [90, "90 Tage"], [365, "1 Jahr"]].map(([v, l]) => `<button data-act="range" data-v="${v}" aria-pressed="${N === v}">${l}</button>`).join("")}</div>`;
  // Gewicht
  const dots = [], trend = [];
  days.forEach((d, i) => { const w = S.weights.find((x) => x.date === d); if (w) dots.push([i, w.kg]); const tr = S.weights.some((x) => x.date <= d && x.date >= iso(addDays(parse(d), -6))) ? trendAt(d) : null; if (tr != null && (w || i === N - 1 || i % 2 === 0)) trend.push([i, tr]); });
  const lbl = [[0, fmtDM(days[0])], [Math.floor((N - 1) / 2), fmtDM(days[Math.floor((N - 1) / 2)])], [N - 1, fmtDM(days[N - 1])]];
  const hl = [];
  if (num(p.target) && !under15()) hl.push({ y: num(p.target), color: "var(--done)" });
  if (cp) hl.push({ y: cp.wc, color: "var(--ember)" });
  h += `<div class="panel"><h2>Gewicht</h2>${lineChart({ xs: N, series: [{ pts: dots, color: "var(--mist)", dots: true, line: false, op: 0.7 }, { pts: trend, color: "#c9a86a", area: true }], hlines: hl, labels: lbl })}
    <div class="legend"><span><i style="background:var(--mist)"></i>Wiegung</span><span><i style="background:var(--ice)"></i>7-Tage-Schnitt</span>${num(p.target) && !under15() ? '<span><i style="background:var(--done)"></i>Ziel</span>' : ""}${cp ? '<span><i style="background:var(--ember)"></i>Gewichtsklasse</span>' : ""}</div></div>`;
  // Erkenntnisse
  h += needPanel();
  const ins = insights();
  if (ins.length) h += `<div class="panel gold"><h2>Was deine Daten zeigen</h2>${ins.map((x) => `<div class="note gold">${x}</div>`).join("")}</div>`;
  // 14-Tage-Balken
  const d14 = Array.from({ length: 14 }, (_, i) => iso(addDays(today(), i - 13))), l14 = [[0, fmtD(d14[0]).slice(0, 2)], [6, fmtD(d14[6]).slice(0, 2)], [13, "heute"]];
  if (nums) h += `<div class="panel"><h2>Kalorien · 14 Tage</h2>${barChart({ vals: d14.map(kcalOf), band: e ? e.tgt : null, labels: l14, colorFn: (v, i) => { const ed = energy(P(), d14[i]) || e; return ed && v > ed.tgt[1] * 1.15 ? "var(--ember)" : ed && v < ed.bmr ? "var(--mist)" : "var(--ice)"; } })}<div class="legend">${e ? '<span><i style="background:var(--done);opacity:.5"></i>Zielspanne</span>' : ""}<span>Tage ohne Einträge bleiben leer</span></div></div>`;
  h += `<div class="panel"><h2>Trinken · 14 Tage</h2>${barChart({ vals: d14.map((d) => (S.water[d] || 0) * 0.25), line: waterGoal(), labels: l14, color: "var(--blue)", fmt: (v) => nf(v, 1) })}</div>`;
  h += `<div class="panel"><h2>Schlaf · 14 Tage</h2>${barChart({ vals: d14.map((d) => S.sleep[d] || 0), line: +p.sleepGoal, labels: l14, color: "var(--sea)", fmt: (v) => nf(v, 0), colorFn: (v) => (v < p.sleepGoal - 1 ? "#3e6f68" : "var(--sea)") })}</div>`;
  // Wochen
  const weeks = Array.from({ length: 8 }, (_, k) => monday(addDays(today(), -7 * (7 - k))));
  const rows = weeks.map((m) => {
    const ds = Array.from({ length: 7 }, (_, i) => iso(addDays(m, i))), ws = S.weights.filter((w) => ds.includes(w.date));
    const kd = ds.filter((d) => kcalOf(d) > 0), sd = ds.filter((d) => S.sleep[d] != null);
    return { m, w: ws.length ? ws.reduce((a, x) => a + x.kg, 0) / ws.length : null, k: kd.length ? kd.reduce((a, d) => a + kcalOf(d), 0) / kd.length : null, s: sd.length ? sd.reduce((a, d) => a + S.sleep[d], 0) / sd.length : null, tr: ds.reduce((a, d) => a + rzMin(d), 0) };
  });
  if (S.rz) {
    h += `<div class="panel"><h2>Training & Gewicht · 8 Wochen</h2>${barChart({ vals: rows.map((r) => r.tr), labels: rows.map((r, i) => [i, `${r.m.getDate()}.${r.m.getMonth() + 1}`]).filter((_, i) => i % 2 === 0), color: "var(--ember)" })}
    ${lineChart({ xs: 8, h: 120, series: [{ pts: rows.map((r, i) => [i, r.w]).filter((x) => x[1] != null), color: "var(--ice)", dots: true }] })}
    <div class="legend"><span><i style="background:var(--ember)"></i>Trainingsminuten (Ringzeit)</span><span><i style="background:var(--ice)"></i>Ø Gewicht</span></div></div>`;
  }
  h += `<div class="panel"><h2>Wochen im Überblick</h2><table class="wk"><thead><tr><th>Woche ab</th><th>Ø kg</th><th>±</th>${nums ? "<th>Ø kcal</th>" : ""}<th>Ø Schlaf</th>${S.rz ? "<th>Training</th>" : ""}</tr></thead><tbody>${rows.slice().reverse().map((r, i, a) => { const prev = a[i + 1]; const d = r.w != null && prev && prev.w != null ? r.w - prev.w : null; return `<tr><td>${r.m.getDate()}.${r.m.getMonth() + 1}.</td><td>${nf(r.w)}</td><td>${d == null ? "–" : (d > 0 ? "+" : "") + nf(d)}</td>${nums ? `<td>${r.k ? n0(r.k) : "–"}</td>` : ""}<td>${r.s ? nf(r.s) : "–"}</td>${S.rz ? `<td>${r.tr ? r.tr + "′" : "–"}</td>` : ""}</tr>`; }).join("")}</tbody></table></div>`;
  // Körper
  h += bodySection();
  return h;
}
function insights() {
  const out = [], sl = slope(21), lw = lastW(), p = P();
  if (sl != null && lw) {
    const a = Math.abs(sl);
    out.push(a < 0.1 ? "Dein Gewicht ist in den letzten drei Wochen stabil." : `In den letzten drei Wochen hast du ca. ${nf(a, 2)} kg pro Woche ${sl < 0 ? "abgenommen" : "zugenommen"}.`);
    if (num(p.target) && !under15() && Math.abs(sl) >= 0.05) {
      const rest = curKg() - num(p.target);
      if (rest * sl < 0) out.push(`Bleibt es so, erreichst du dein Ziel in etwa ${Math.ceil(Math.abs(rest / sl))} Wochen.`);
    }
  }
  const s7 = Array.from({ length: 7 }, (_, i) => S.sleep[iso(addDays(today(), -i))]).filter((v) => v != null);
  if (s7.length >= 4) { const a = s7.reduce((x, y) => x + y, 0) / s7.length; if (a < p.sleepGoal - 0.75) out.push(`Du schläfst im Schnitt ${nf(a)} h – weniger als dein Ziel. Wenig Schlaf macht hungriger und bremst die Erholung.`); }
  if (S.rz) {
    const days = Array.from({ length: 28 }, (_, i) => iso(addDays(today(), -i)));
    const nx = (d) => S.sleep[iso(addDays(parse(d), 1))];
    const tr = days.filter((d) => rzMin(d) > 0 && nx(d) != null), rs = days.filter((d) => rzMin(d) === 0 && nx(d) != null);
    if (tr.length >= 3 && rs.length >= 3) { const a = tr.reduce((x, d) => x + nx(d), 0) / tr.length, b = rs.reduce((x, d) => x + nx(d), 0) / rs.length; out.push(`Nach Trainingstagen schläfst du Ø ${nf(a)} h Schlaf, sonst Ø ${nf(b)} h.`); }
  }
  return out;
}
const BODY = [["waist", "Bauch (Nabelhöhe)", "cm"], ["hip", "Hüfte", "cm"], ["chest", "Brust", "cm"], ["arm", "Oberarm", "cm"], ["thigh", "Oberschenkel", "cm"], ["bf", "Körperfett (Waage)", "%"]];
function bodySection() {
  const last = S.body[S.body.length - 1], cm = num(P().height);
  let h = `<div class="panel"><div class="row sp"><h2>Körpermaße</h2><button class="btn sm" data-act="addBody">+ Messen</button></div>`;
  if (!S.body.length) return h + `<div class="sub">Maßband reicht: alle 2–4 Wochen morgens messen. Maße zeigen oft Fortschritt, wenn die Waage stillsteht.</div></div>`;
  h += `<div class="sub small">Zuletzt ${fmtD(last.date)}</div><div class="kv" style="margin-top:8px">`;
  for (const [k, l, u] of BODY) {
    const ser = S.body.filter((b) => b[k] != null);
    if (!ser.length) continue;
    const v = ser[ser.length - 1][k], first = ser[0][k];
    h += `<span>${l}</span><span class="mono">${nf(v)} ${u}${ser.length > 1 ? ` <span class="sub">(${v - first > 0 ? "+" : ""}${nf(v - first)})</span>` : ""}</span>`;
  }
  h += `</div>`;
  const waist = S.body.filter((b) => b.waist != null);
  if (waist.length && cm) {
    const r = waist[waist.length - 1].waist / cm;
    h += `<div class="note ${r < 0.5 ? "" : "gold"}">Taille-zu-Größe: ${nf(r, 2)}${r < 0.5 ? " – im günstigen Bereich (unter 0,5)." : " – über 0,5. Das ist ein besserer Gesundheitshinweis als der BMI, besonders mit viel Muskeln."}</div>`;
  }
  if (waist.length > 1) h += `<div style="margin-top:10px">${lineChart({ xs: waist.length, h: 120, series: [{ pts: waist.map((b, i) => [i, b.waist]), color: "var(--sea)", dots: true }] })}<div class="legend"><span><i style="background:var(--sea)"></i>Bauchumfang</span></div></div>`;
  return h + `<details style="margin-top:8px"><summary>Alle Messungen ▾</summary><ul class="list">${S.body.slice().reverse().map((b) => `<li><div class="grow small">${fmtD(b.date)}: ${BODY.filter(([k]) => b[k] != null).map(([k, l, u]) => `${l.split(" ")[0]} ${nf(b[k])} ${u}`).join(" · ")}</div><button class="x" data-act="delBody" data-v="${b.date}">×</button></li>`).join("")}</ul></details></div>`;
}

/* Aktionen */
A.range = (v, t, a) => {
  ui.range = +v; render();
};
A.addBody = (v, t, a) => {
  ui.sheet = { kind: "html", title: "Körpermaße", html: `<div class="sub small">Morgens, entspannt, Maßband waagerecht. Nur ausfüllen, was du messen willst.</div><div class="two">${BODY.map(([k, l, u]) => `<div><label class="lab" for="b_${k}">${l} (${u})</label><input id="b_${k}" type="text" inputmode="decimal"></div>`).join("")}</div><button class="btn full" style="margin-top:14px" data-act="saveBody">Speichern</button>` };
  render();
};
A.saveBody = (v, t, a) => {
  const e = { date: t }; let any = false;
  for (const [k, , u] of BODY) { const x = num(document.getElementById("b_" + k).value); if (x != null && x > 0 && (u === "%" ? x < 70 : x < 250)) { e[k] = Math.round(x * 10) / 10; any = true; } }
  if (!any) return toast("Bitte mindestens ein Maß eintragen.");
  S.body = S.body.filter((b) => b.date !== t); S.body.push(e); S.body.sort((a, b) => a.date.localeCompare(b.date)); save(); ui.sheet = null; render(); toast("Maße gespeichert");
};
A.delBody = (v, t, a) => {
  ask("Diese Messung löschen?", "Löschen", () => { S.body = S.body.filter((b) => b.date !== v); save(); });
};

/* Bedarf: Formel-Schätzung und – wenn die Daten reichen – die Schätzung aus den eigenen vollständigen Tagen. Zielwerte bleiben bei der Formel. */
function needPanel() {
  const e = showNums() ? energy() : null;
  if (!e) return "";
  const ad = adaptive();
  let own;
  if (ad && ad.ok) own = `<div class="kv" style="margin-top:8px"><span>Aus deinen Daten geschätzt</span><span class="mono">rund ${n0(ad.tdee)} kcal</span></div>
    <div class="sub small">Aus 14 vollständig erfassten Tagen (${fmtDM(ad.from)} – ${fmtDM(ad.to)}): Ø ${n0(ad.avg)} kcal gegessen, ${ad.nW} Wiegungen, Gewicht ${ad.slope <= 0 ? "−" : "+"}${nf(Math.abs(ad.slope), 2)} kg pro Woche.</div>
    <div class="note">Grobe Schätzung, keine Messung. Vergessene Einträge und kurzfristige Gewichtsschwankungen (Wasser, Salz, Verdauung) können sie deutlich verzerren; umgerechnet wird vereinfacht mit 7.700 kcal pro kg. Deine Zielwerte ändert Ringwaage dadurch nicht.</div>`;
  else {
    const miss = !ad ? "" : ad.why === "days" ? `Dafür fehlen noch vollständig erfasste Tage am Stück: ${ad.run} von 14. Hake im Tagebuch vergangene Tage ab, an denen du alles eingetragen hast.`
      : ad.why === "weights" ? `14 vollständige Tage sind da (${fmtDM(ad.from)} – ${fmtDM(ad.to)}), aber zu wenige Wiegungen: ${ad.nW} von mindestens 6, davon je 2 in den ersten und letzten 4 Tagen.`
      : `Aus ${fmtDM(ad.from)} – ${fmtDM(ad.to)} ergibt sich kein plausibler Wert (rund ${n0(ad.tdee)} kcal). Wahrscheinlich fehlen Einträge oder das Gewicht schwankte stark – darum zeigt Ringwaage keine Zahl.`;
    own = `<div class="sub small" style="margin-top:8px">Eine Schätzung aus deinen eigenen Daten gibt es, sobald 14 Tage am Stück vollständig erfasst sind und du in dieser Zeit mindestens 6-mal gewogen hast.</div>${miss ? `<div class="note">${miss}</div>` : ""}`;
  }
  return `<div class="panel" id="needPanel"><h2>Dein Bedarf</h2><div class="kv"><span>Formel-Schätzung (Grundumsatz × Alltag + Training)</span><span class="mono">${n0(e.need[0])}–${n0(e.need[1])} kcal</span></div>${own}</div>`;
}
