/* ---------- Energie (wie im Ringzeit-Rechner: Mifflin-St Jeor × PAL + Training) ----------
   Training: mit Ringzeit-Abgleich die tatsächlich absolvierten Einheiten des Tages (sessKcal, 14-ringzeit.js),
   sonst der Wochenschnitt aus den Trainingsangaben im Fragebogen (5 MET netto). */
const PAL = { sit: 1.4, stand: 1.6, phys: 1.8 };
/* Abnehmen: Trainingsverbrauch nur zur Hälfte ins Ziel (Schätzungen liegen oft zu hoch, und wer ihn ganz nachisst, nimmt nicht ab).
   Zügig = knapp 1 % des Gewichts pro Woche (≈ 11 kcal pro kg und Tag), höchstens 1.000 kcal Defizit. */
const TRAIN_SHARE_LOSE = 0.5;
function loseDeficit(p, kg) {
  if (p.pace === "fast") { const d = Math.min(1000, Math.round(kg * 11)); return [d, d - 100]; }
  return p.pace === "mid" ? [500, 400] : [350, 250];
}
/* geplantes Tempo in kg pro Woche (negativ = abnehmen) */
function plannedRate(p = P(), kg = curKg()) {
  const g = effGoal(p);
  if (g === "lose") { const d = loseDeficit(p, kg || 75); return -(((d[0] + d[1]) / 2) * 7) / 7700; }
  if (g === "gain") return 0.25;
  return 0;
}
function energy(p = P(), dateStr = iso(today()), raw = false) {
  // Gewicht des jeweiligen Tages (heute = aktueller Schnitt); Alter, Größe und Einstellungen sind die heutigen
  const a = age(p), cm = num(p.height), kg = dateStr === iso(today()) ? curKg() : kgAt(dateStr);
  if (!adult(p) || !(cm >= 120 && cm <= 230) || !kg) return null;
  const sexAdd = p.sex === "m" ? 5 : p.sex === "f" ? -161 : -78;
  const bmr = 10 * kg + 6.25 * cm - 5 * a + sexAdd;
  const weekMin = (+p.days || 0) * (+p.minutes || 0) + (+p.club || 0) * (+p.clubMin || 0);
  // echte Einheiten nur an Tagen, die Ringzeit-Daten sicher abdecken; sonst (vor dem ersten Abgleich oder danach noch nicht abgeglichen) der Wochenschnitt
  const actual = rzCovers(dateStr), pending = rzPending(dateStr), avg = ((weekMin / 60) * 5 * kg) / 7;
  // mit Ringzeit: Training des Tages als Spanne ±15 %, sonst Wochenschnitt aus dem Fragebogen
  const tr = actual ? dayTrain(dateStr, kg) : { lo: avg, mid: avg, hi: avg }, train = tr.mid;
  // Ziel-Korrektur aus deinem Gewichtsverlauf bzw. deinen Daten (19-ziel-korrektur.js); raw = reine Formel
  const corr = raw ? 0 : adjK(), base = bmr * (PAL[p.work] || 1.4) + corr, need = base + train, nLo = base + tr.lo, nHi = base + tr.hi;
  const g = effGoal(p), share = g === "lose" ? TRAIN_SHARE_LOSE : 1, sLo = base + tr.lo * share, sHi = base + tr.hi * share;
  let lo = sLo * 0.95, hi = sHi * 1.05;
  if (g === "lose") { const d = loseDeficit(p, kg); lo = sLo - d[0]; hi = sHi - d[1]; }
  if (g === "gain") { lo = nLo + 200; hi = nHi + 300; }
  lo = Math.max(lo, bmr); hi = Math.max(hi, bmr + 50);
  return {
    bmr: r50(bmr), corr, share, train: r50(train), trainLo: r50(tr.lo), trainHi: r50(tr.hi), actual, pending, weekMin,
    need: [r50(Math.min(need * 0.925, nLo)), r50(Math.max(need * 1.075, nHi))],
    tgt: [r50(lo), r50(hi)], mid: r50((lo + hi) / 2), floored: lo <= bmr + 1 && g === "lose",
    prot: hasH("kidney", p) ? null : [Math.round(kg * 1.6), Math.round(kg * 2.2)],
    ...macroGoals(lo, hi, kg, hasH("kidney", p)),
  };
}
/* Fett 25–35 % der Energie (mind. 0,8 g/kg), Kohlenhydrate = was nach Eiweiß und Fett bleibt (Sporternährung: ausreichend Kohlenhydrate) */
function macroGoals(lo, hi, kg, noProt) {
  const pr = noProt ? [kg * 0.8, kg * 1.2] : [kg * 1.6, kg * 2.2];
  const fat = [Math.max(kg * 0.8, (lo * 0.25) / 9), Math.max(kg * 0.8, (hi * 0.35) / 9)];
  const carb = [Math.max(0, (lo - pr[1] * 4 - fat[1] * 9) / 4), Math.max(0, (hi - pr[0] * 4 - fat[0] * 9) / 4)];
  return { fat: fat.map((v) => Math.round(v / 5) * 5), carb: carb.map((v) => Math.round(v / 5) * 5) };
}
const waterGoal = (p = P()) => { const v = num(p.waterGoal); if (v >= 1 && v <= 6) return v; const kg = curKg(); return kg ? Math.min(4, Math.max(1.5, Math.round(kg * 0.035 * 4) / 4)) : 2.5; };
