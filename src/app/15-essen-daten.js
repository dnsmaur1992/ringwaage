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
function addFood(d, item) { (S.food[d] = S.food[d] || []).push({ id: uid(), ...item }); save(); }
/* Erhaltungsbedarf aus den eigenen Daten: Ø gegessene kcal + Gewichtsänderung × 7700 kcal/kg */
function adaptive() {
  if (!showNums()) return null;
  const sl = slope(21); if (sl == null) return null;
  const days = []; for (let i = 1; i <= 21; i++) { const d = iso(addDays(today(), -i)); if (kcalOf(d) > 600) days.push(kcalOf(d)); }
  if (days.length < 12) return null;
  const avg = days.reduce((a, b) => a + b, 0) / days.length;
  return { avg: r50(avg), tdee: r50(avg - (sl * 7700) / 7), n: days.length };
}
