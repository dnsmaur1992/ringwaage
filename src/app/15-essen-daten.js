/* ---------- Essen ---------- */
const foodOf = (d) => S.food[d] || [];
const kcalOf = (d) => foodOf(d).reduce((a, f) => a + (+f.k || 0), 0);
const protOf = (d) => foodOf(d).reduce((a, f) => a + (+f.p || 0), 0);
/* Nährstoffe eines Tages: kcal, Eiweiß, Kohlenhydrate, Fett; miss = Einträge ohne Kohlenhydrat-/Fettangabe (ältere Einträge) */
function macrosOf(d) {
  const L = foodOf(d);
  return { k: kcalOf(d), p: protOf(d), kh: L.reduce((a, f) => a + (+f.kh || 0), 0), fe: L.reduce((a, f) => a + (+f.fe || 0), 0), miss: L.filter((f) => f.k > 0 && f.kh == null && f.fe == null).length };
}
/* kurze Nährstoffzeile, z. B. „24 g E · 6 g KH · 4 g F“ */
const macroTxt = (o) => [o.p != null ? `${nf(o.p, o.p < 10 && o.p % 1 ? 1 : 0)} g E` : "", o.kh != null ? `${nf(o.kh, o.kh < 10 && o.kh % 1 ? 1 : 0)} g KH` : "", o.fe != null ? `${nf(o.fe, o.fe < 10 && o.fe % 1 ? 1 : 0)} g F` : ""].filter(Boolean).join(" · ");
const r1 = (v) => Math.round(v * 10) / 10;
function addFood(d, item) { (S.food[d] = S.food[d] || []).push({ id: uid(), ...item }); foodChanged(d); save(); }

/* ----- Vollständig erfasste Tage (Review 01.12.2026) -----
   „Etwas eingetragen“ heißt nicht „alles eingetragen“. Nur wer einen vergangenen Tag selbst als vollständig markiert
   (Häkchen im Tagebuch), liefert Daten für die Schätzung des Erhaltungsbedarfs. Keine Pflicht, keine Rückfragen.
   S.done[Datum] = { at } – wird der Tag danach geändert, bleibt die Markierung mit mod (Hinweis „nach Bestätigung geändert“).
   Ein Tag ohne Einträge kann nicht vollständig sein; alte Sicherungen haben keine Markierungen und gelten nicht als vollständig. */
const isDone = (d) => !!(S.done && S.done[d]) && foodOf(d).length > 0;
function foodChanged(d) {
  if (!S.done || !S.done[d]) return;
  if (!foodOf(d).length) delete S.done[d];
  else S.done[d].mod = Date.now();
}
function setDone(d, on) {
  if (!(d < iso(today())) || !foodOf(d).length) return false; // nur vergangene Tage mit Einträgen
  S.done = S.done || {};
  if (on) S.done[d] = { at: Date.now() }; else delete S.done[d];
  save(); return true;
}
/* Erhaltungsbedarf aus den eigenen Daten: Ø gegessene kcal + Gewichtsänderung × 7700 kcal/kg */
/* Erhaltungsbedarf aus den eigenen Daten – nur aus 14 zusammenhängenden, als vollständig markierten Tagen.
   Kalorien und Gewichtstrend stammen aus genau diesem Zeitraum; fehlende Tage zählen nie als 0 kcal.
   Gewicht: mindestens 6 Wiegungen im Zeitraum, davon je mindestens 2 in den ersten und den letzten 4 Tagen.
   Umrechnung vereinfacht mit 7.700 kcal je kg (Modellannahme). Ergebnis nur zur Information – die Zielwerte bleiben
   bei der Formel; nichts wird automatisch angepasst. Unplausible Ergebnisse (unter dem Grundumsatz oder weit über der
   Formel) werden nicht als Zahl gezeigt.
   Rückgabe: { ok:true, tdee, avg, slope, from, to, nW } oder { ok:false, why, run, nW } */
const AD = { DAYS: 14, MIN_W: 6, EDGE: 4, EDGE_W: 2, LOOK: 90 };
function adaptive() {
  if (!showNums()) return null;
  const T0 = today();
  // jüngster Block aus 14 vollständigen Tagen am Stück (bis gestern), sonst die längste aktuelle Serie für die Anzeige
  let run = 0, to = null;
  for (let i = 1; i <= AD.LOOK; i++) {
    const d = iso(addDays(T0, -i));
    if (isDone(d)) { run++; if (run === 1) to = d; if (run >= AD.DAYS) break; } else { run = 0; to = null; }
  }
  if (run < AD.DAYS) {
    // für die Anzeige: wie viele vollständige Tage am Stück zuletzt (bis gestern)
    let cur = 0; for (let i = 1; i <= AD.LOOK && isDone(iso(addDays(T0, -i))); i++) cur++;
    return { ok: false, why: "days", run: cur };
  }
  const from = iso(addDays(parse(to), -(AD.DAYS - 1)));
  const days = Array.from({ length: AD.DAYS }, (_, k) => iso(addDays(parse(from), k)));
  const ws = S.weights.filter((w) => w.date >= from && w.date <= to);
  const head = ws.filter((w) => w.date <= days[AD.EDGE - 1]).length, tail = ws.filter((w) => w.date >= days[AD.DAYS - AD.EDGE]).length;
  if (ws.length < AD.MIN_W || head < AD.EDGE_W || tail < AD.EDGE_W) return { ok: false, why: "weights", run: AD.DAYS, nW: ws.length, head, tail, from, to };
  // Gewichtstrend (kg pro Tag) als Ausgleichsgerade über genau diese Tage
  const x0 = parse(from), pts = ws.map((w) => [daysBetween(x0, parse(w.date)), w.kg]);
  const n = pts.length, mx = pts.reduce((s, q) => s + q[0], 0) / n, my = pts.reduce((s, q) => s + q[1], 0) / n;
  let sxy = 0, sxx = 0; for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; }
  const perDay = sxx ? sxy / sxx : 0, avg = days.reduce((s, d) => s + kcalOf(d), 0) / AD.DAYS;
  const tdee = avg - perDay * 7700, e = energy();
  const res = { avg: r50(avg), tdee: r50(tdee), slope: perDay * 7, from, to, nW: ws.length };
  if (e && (tdee < e.bmr || tdee > e.need[1] * 1.5)) return { ok: false, why: "implausible", ...res };
  return { ok: true, ...res };
}
