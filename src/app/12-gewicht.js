/* ---------- Gewicht ---------- */
const lastW = () => S.weights[S.weights.length - 1] || null;
function trendAt(dateStr, span = 7) {
  const from = iso(addDays(parse(dateStr), -(span - 1)));
  const w = S.weights.filter((x) => x.date >= from && x.date <= dateStr);
  return w.length ? w.reduce((a, x) => a + x.kg, 0) / w.length : null;
}
/* Gewicht für einen bestimmten Tag (Review 01.12.2026): 7-Tage-Schnitt bis zu diesem Tag, sonst die letzte Wiegung davor,
   sonst das heutige. So ändern sich Bedarf und Trainingsverbrauch vergangener Tage nicht, wenn man später ab- oder zunimmt. */
function kgAt(dateStr) {
  const t = trendAt(dateStr); if (t != null) return t;
  const before = S.weights.filter((w) => w.date <= dateStr); if (before.length) return before[before.length - 1].kg;
  return curKg();
}
const curKg = () => { const t = trendAt(iso(today())); return t != null ? t : lastW() ? lastW().kg : num(P().startKg); };
/* Steigung (kg pro Woche) über die letzten n Tage, lineare Regression, mindestens 4 Wiegungen über 10 Tage */
function slope(days = 21) {
  const t0 = addDays(today(), -days), pts = S.weights.filter((w) => parse(w.date) >= t0).map((w) => [daysBetween(t0, parse(w.date)), w.kg]);
  if (pts.length < 4 || pts[pts.length - 1][0] - pts[0][0] < 10) return null;
  const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
  let sxy = 0, sxx = 0;
  for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; }
  return sxx ? (sxy / sxx) * 7 : null;
}
function saveWeight(raw, date = iso(today())) {
  const v = num(raw);
  if (!(v >= 25 && v <= 250)) { toast("Bitte ein Gewicht zwischen 25 und 250 kg eingeben."); return false; }
  S.weights = S.weights.filter((w) => w.date !== date);
  S.weights.push({ date, kg: Math.round(v * 10) / 10 });
  S.weights.sort((a, b) => a.date.localeCompare(b.date));
  save(); toast("Gewicht gespeichert"); render(); return true;
}
