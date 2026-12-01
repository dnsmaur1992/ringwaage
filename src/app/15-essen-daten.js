/* ---------- Essen ---------- */
const foodOf = (d) => S.food[d] || [];
const kcalOf = (d) => foodOf(d).reduce((a, f) => a + (+f.k || 0), 0);
const protOf = (d) => foodOf(d).reduce((a, f) => a + (+f.p || 0), 0);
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
