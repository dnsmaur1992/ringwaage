/* ---------- Energie (wie im Ringzeit-Rechner: Mifflin-St Jeor × PAL + Training mit 5 MET netto) ---------- */
const PAL = { sit: 1.4, stand: 1.6, phys: 1.8 };
function energy(p = P()) {
  const a = age(p), cm = num(p.height), kg = curKg();
  if (!adult(p) || !(cm >= 120 && cm <= 230) || !kg) return null;
  const sexAdd = p.sex === "m" ? 5 : p.sex === "f" ? -161 : -78;
  const bmr = 10 * kg + 6.25 * cm - 5 * a + sexAdd;
  const weekMin = (+p.days || 0) * (+p.minutes || 0) + (+p.club || 0) * (+p.clubMin || 0);
  const train = ((weekMin / 60) * 5 * kg) / 7;
  const need = bmr * (PAL[p.work] || 1.4) + train;
  const g = effGoal(p);
  let lo = need * 0.95, hi = need * 1.05;
  if (g === "lose") { const d = p.pace === "mid" ? [500, 400] : [350, 250]; lo = need - d[0]; hi = need - d[1]; }
  if (g === "gain") { lo = need + 200; hi = need + 300; }
  lo = Math.max(lo, bmr); hi = Math.max(hi, bmr + 50);
  return {
    bmr: r50(bmr), train: r50(train), weekMin,
    need: [r50(need * 0.925), r50(need * 1.075)],
    tgt: [r50(lo), r50(hi)], mid: r50((lo + hi) / 2), floored: lo <= bmr + 1 && g === "lose",
    prot: hasH("kidney", p) ? null : [Math.round(kg * 1.6), Math.round(kg * 2.2)],
  };
}
const waterGoal = (p = P()) => { const v = num(p.waterGoal); if (v >= 1 && v <= 6) return v; const kg = curKg(); return kg ? Math.min(4, Math.max(1.5, Math.round(kg * 0.035 * 4) / 4)) : 2.5; };
