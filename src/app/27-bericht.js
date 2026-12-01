/* ----- Bericht: 7 oder 30 Tage zusammengefasst, zum Teilen als Text oder Bild (z. B. für den Trainer) ----- */
function reportData(N) {
  const days = Array.from({ length: N }, (_, i) => iso(addDays(today(), i - N + 1)));
  const fd = days.filter((d) => foodOf(d).length), md = fd.filter((d) => !macrosOf(d).miss);
  const avg = (arr, f) => (arr.length ? arr.reduce((a, d) => a + f(d), 0) / arr.length : null);
  const ws = S.weights.filter((w) => w.date >= days[0] && w.date <= days[N - 1]);
  const inRange = fd.filter((d) => { const e = energy(P(), d); return e && kcalOf(d) >= e.tgt[0] && kcalOf(d) <= e.tgt[1]; }).length;
  const log = rzLog().filter((e) => e.date >= days[0] && e.date <= days[N - 1]);
  const sl = days.filter((d) => S.sleep[d] != null), wa = days.filter((d) => S.water[d]);
  return {
    N, from: days[0], to: days[N - 1], fd: fd.length,
    kcal: avg(fd, kcalOf), p: avg(md, (d) => macrosOf(d).p), kh: avg(md, (d) => macrosOf(d).kh), fe: avg(md, (d) => macrosOf(d).fe), inRange,
    w0: ws.length ? trendAt(ws[0].date) : null, w1: ws.length ? trendAt(ws[ws.length - 1].date) : null, wn: ws.length,
    sess: log.length, min: log.reduce((a, e) => a + (+e.minutes || 0), 0), tk: days.reduce((a, d) => a + dayTrainKcal(d), 0),
    sleep: avg(sl, (d) => S.sleep[d]), water: avg(wa, (d) => S.water[d] * 0.25),
  };
}
/* Zeilen des Berichts – dieselben für Text, Bild und Ansicht; ohne Zahlenfreigabe (unter 18, Essstörung) keine kcal */
function reportRows(r) {
  const nums = showNums(), rows = [];
  rows.push(["Tage mit Essen eingetragen", `${r.fd} von ${r.N}`]);
  if (nums && r.kcal != null) rows.push(["Ø Kalorien pro Tag", `${n0(r.kcal)} kcal`], ["Tage in der Zielspanne", `${r.inRange} von ${r.fd}`]);
  if (nums && r.p != null) rows.push(["Ø Eiweiß · Kohlenhydrate · Fett", `${n0(r.p)} · ${n0(r.kh)} · ${n0(r.fe)} g`]);
  if (!under15() && r.wn) rows.push(["Gewicht (7-Tage-Schnitt)", r.wn > 1 ? `${nf(r.w0)} → ${nf(r.w1)} kg (${r.w1 - r.w0 > 0 ? "+" : ""}${nf(r.w1 - r.w0)})` : `${nf(r.w1)} kg`]);
  if (S.rz) rows.push(["Training (Ringzeit)", `${r.sess} Einheiten, ${r.min} Min.${nums && r.tk ? `, ca. ${n0(r.tk)} kcal` : ""}`]);
  if (r.sleep != null) rows.push(["Ø Schlaf", `${nf(r.sleep)} h`]);
  if (r.water != null) rows.push(["Ø Trinken", `${nf(r.water)} l`]);
  return rows;
}
const reportTitle = (r) => `Ringwaage – ${r.N === 7 ? "Woche" : "30 Tage"} ${fmtD(r.from)} bis ${fmtD(r.to)}`;
function reportText(r) {
  return `${tr(reportTitle(r))}${P().name ? ` (${P().name})` : ""}\n\n${reportRows(r).map(([l, v]) => `${tr(l)}: ${tr(v)}`).join("\n")}\n`;
}
function reportSheet(N) {
  const r = reportData(N);
  ui.sheet = { kind: "html", title: "Bericht", rep: N, html: `<div class="seg" style="margin-bottom:12px">${[[7, "7 Tage"], [30, "30 Tage"]].map(([v, l]) => `<button data-act="report" data-v="${v}" aria-pressed="${N === v}">${l}</button>`).join("")}</div>
    <div class="sub small">${fmtDL(r.from)} bis ${fmtDL(r.to)}</div><div class="kv" style="margin-top:10px">${reportRows(r).map(([l, v]) => `<span>${esc(l)}</span><span class="mono">${esc(v)}</span>`).join("")}</div>
    <div class="acts"><button class="btn sec" data-act="repText">Als Text teilen</button><button class="btn" data-act="repImg">Als Bild teilen</button></div>
    <div class="note">Es geht nur das raus, was hier steht – nichts davon wird ohne dich verschickt.</div>` };
  render();
}
/* Bild 1080 × 1350 im Stil der App */
async function reportImage(r) {
  const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  try { await document.fonts.ready; } catch (e) { /* Standardschrift */ }
  const bg = g.createRadialGradient(W * 0.6, 0, 50, W * 0.6, 0, H); bg.addColorStop(0, "#22201a"); bg.addColorStop(0.6, "#0a0b0d"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = "#c8404a"; g.fillRect(80, 110, 120, 8);
  g.font = '700 96px "Saira Condensed", sans-serif'; g.fillStyle = "#ece8e1"; g.fillText("RING", 80, 230); const w1 = g.measureText("RING").width; g.fillStyle = "#c9a86a"; g.fillText("WAAGE", 80 + w1, 230);
  g.font = '500 38px Manrope, sans-serif'; g.fillStyle = "#8c9099";
  g.fillText(`${tr(r.N === 7 ? "Woche" : "30 Tage")} · ${fmtDL(r.from)} – ${fmtDL(r.to)}`, 80, 300);
  if (P().name) g.fillText(P().name, 80, 352);
  let y = 450;
  for (const [l, v] of reportRows(r)) {
    g.fillStyle = "rgba(255,255,255,.05)"; g.beginPath(); g.roundRect ? g.roundRect(60, y - 62, W - 120, 104, 24) : g.rect(60, y - 62, W - 120, 104); g.fill();
    g.font = '500 32px Manrope, sans-serif'; g.fillStyle = "#8c9099"; g.fillText(tr(l), 96, y - 14);
    g.font = '700 44px "Saira Condensed", sans-serif'; g.fillStyle = "#ece8e1"; g.fillText(tr(v), 96, y + 30);
    y += 124;
  }
  g.font = '500 26px Manrope, sans-serif'; g.fillStyle = "#5d616a"; g.fillText(tr("Erstellt mit Ringwaage · Schätzwerte, keine ärztliche Beratung"), 80, H - 70);
  return new Promise((res) => c.toBlob(res, "image/png"));
}

/* Aktionen */
A.report = (v) => reportSheet(+v);
A.repText = async () => {
  const txt = reportText(reportData(ui.sheet.rep));
  try { if (navigator.share) { await navigator.share({ text: txt }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(txt); toast("Bericht kopiert"); } catch (e) { ui.sheet = { kind: "text", title: "Bericht", text: txt }; render(); }
};
A.repImg = async () => {
  const r = reportData(ui.sheet.rep), blob = await reportImage(r);
  if (blob) offerFile(`ringwaage-bericht-${r.to}.png`, blob, "image/png");
};
