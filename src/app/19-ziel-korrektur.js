/* ---------- Automatische Ziel-Korrektur: die Waage hat das letzte Wort ----------
   Formeln liegen bei vielen 10–20 % daneben, Trainingsverbrauch wird oft überschätzt, Gegessenes oft unterschätzt.
   Darum gleicht Ringwaage den Bedarf selbst nach – ohne Rückfrage, aber sichtbar (Hinweis auf „Heute“, Verlauf unter „Dein Bedarf“).
   Zwei Wege, der genauere zuerst:
   A) Eigene Daten: 14 vollständig erfasste Tage am Stück + genug Wiegungen (adaptive(), 15-essen-daten.js) →
      gemessener Bedarf minus Formel-Bedarf im selben Zeitraum = Korrektur. Höchstens alle 7 Tage, je Schritt höchstens ±200 kcal.
   B) Nur Gewichtsverlauf (auch ohne Tagebuch): Tempo der letzten 21 Tage gegen das geplante Tempo. Weicht es um mehr als
      0,15 kg/Woche ab, ±100–150 kcal. Frühestens 21 Tage nach Zielwechsel und 14 Tage nach der letzten Anpassung.
      Wer laut Tagebuch im Schnitt deutlich über dem Ziel lag, bekommt kein niedrigeres Ziel, sondern einen Hinweis.
   Grenzen: Korrektur −600 … +500 kcal; das Tagesziel fällt nie unter den Grundumsatz (energy()).
   Nicht für Unter-18-Jährige, bei Essstörung oder wenn Zahlen ausgeblendet sind (showNums). */
const ADJ = { MIN: -600, MAX: 500, STEP_A: 200, STEP_B: 150, EVERY_A: 7, EVERY_B: 14, WIN: 21, MIN_W: 8, MIN_SPAN: 14, TOL: 0.15, LOG: 20 };
const adjK = () => (S.adj && Number.isFinite(S.adj.k) ? S.adj.k : 0);
const r10 = (x) => Math.round(x / 10) * 10;
const clampN = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
/* Gewichtstrend über die letzten `days` Tage (Ausgleichsgerade), kg pro Woche */
function weightTrend(days = ADJ.WIN, to = today()) {
  const from = iso(addDays(to, -(days - 1))), t = iso(to);
  const ws = S.weights.filter((w) => w.date >= from && w.date <= t);
  if (ws.length < ADJ.MIN_W) return null;
  const x0 = parse(from), pts = ws.map((w) => [daysBetween(x0, parse(w.date)), w.kg]);
  const span = pts[pts.length - 1][0] - pts[0][0];
  if (span < ADJ.MIN_SPAN) return null;
  const n = pts.length, mx = pts.reduce((s, q) => s + q[0], 0) / n, my = pts.reduce((s, q) => s + q[1], 0) / n;
  let sxy = 0, sxx = 0; for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; }
  return sxx ? { perWeek: (sxy / sxx) * 7, n, span, from, to: t } : null;
}
/* Was hast du im Schnitt gegessen? Nur Tage mit Einträgen; null, wenn zu wenig erfasst */
function intakeAvg(days = 14) {
  const ks = []; for (let i = 1; i <= days; i++) { const k = kcalOf(iso(addDays(today(), -i))); if (k > 300) ks.push(k); }
  return ks.length >= 7 ? { avg: ks.reduce((a, b) => a + b, 0) / ks.length, n: ks.length } : null;
}
const sinceDays = (d) => (isDate(d) ? daysBetween(parse(d), today()) : Infinity);
/* Vorschlag berechnen (ändert nichts). Ergebnis: null | {delta, why, …} – delta 0 heißt: bewusst nichts geändert (mit Grund) */
function adjProposal(p = P()) {
  if (!showNums(p)) return null;
  const e = energy(p); if (!e) return null;
  const cur = adjK(), last = S.adj && S.adj.at;
  // A: eigene Daten
  const ad = adaptive();
  if (ad && ad.ok && sinceDays(last) >= ADJ.EVERY_A) {
    const days = []; for (let d = parse(ad.from); iso(d) <= ad.to; d = addDays(d, 1)) days.push(iso(d));
    const f = days.map((d) => energy(p, d, true)).filter(Boolean).map((x) => (x.need[0] + x.need[1]) / 2);
    if (f.length) {
      const formula = f.reduce((a, b) => a + b, 0) / f.length, want = clampN(ad.tdee - formula, ADJ.MIN, ADJ.MAX);
      const delta = r10(clampN(want - cur, -ADJ.STEP_A, ADJ.STEP_A));
      return Math.abs(want - cur) < 75 ? null : { delta, why: "data", tdee: ad.tdee, formula: r50(formula) };
    }
  }
  // B: Gewichtsverlauf gegen geplantes Tempo
  if (sinceDays(last) < ADJ.EVERY_B || sinceDays(p.goalAt) < ADJ.WIN) return null;
  const tr = weightTrend(); if (!tr) return null;
  const plan = plannedRate(p), diff = tr.perWeek - plan; // > 0: nimmt langsamer ab / schneller zu als geplant
  if (Math.abs(diff) < ADJ.TOL) return null;
  const g = effGoal(p), info = { obs: Math.round(tr.perWeek * 100) / 100, plan: Math.round(plan * 100) / 100 };
  // zu schnell abnehmen ist nur ein Grund nach oben zu gehen; beim Halten beidseitig
  let delta = -r10(clampN((diff * 7700) / 7 / 2, -ADJ.STEP_B, ADJ.STEP_B));
  if (Math.abs(delta) < 100) delta = Math.sign(delta) * 100;
  if (delta < 0) {
    const ia = intakeAvg();
    if (ia && ia.avg > e.tgt[1] + 150) return { delta: 0, why: "over", avg: r50(ia.avg), ...info };
    if (g === "lose" && e.floored) return { delta: 0, why: "floor", ...info };
  }
  const k = clampN(cur + delta, ADJ.MIN, ADJ.MAX);
  if (k === cur) return { delta: 0, why: "limit", ...info };
  return { delta: k - cur, why: "trend", ...info };
}
/* einmal täglich beim Start bzw. beim ersten Rendern von „Heute“ */
function autoAdjust() {
  const t = iso(today());
  if (S.adj && S.adj.chk === t) return null;
  const pr = adjProposal();
  S.adj = { k: adjK(), at: S.adj ? S.adj.at : "", log: S.adj ? S.adj.log : [], seen: S.adj ? S.adj.seen : true, note: S.adj ? S.adj.note : null, chk: t };
  if (pr && pr.delta) {
    S.adj.k += pr.delta; S.adj.at = t; S.adj.seen = false; S.adj.note = null;
    S.adj.log = [{ d: t, dk: pr.delta, k: S.adj.k, why: pr.why, obs: pr.obs ?? null, plan: pr.plan ?? null, tdee: pr.tdee ?? null }, ...S.adj.log].slice(0, ADJ.LOG);
  } else if (pr && pr.why === "over") S.adj.note = { d: t, why: "over", avg: pr.avg, obs: pr.obs, plan: pr.plan };
  save();
  return pr;
}
function adjReset() { S.adj = { k: 0, at: iso(today()), log: [{ d: iso(today()), dk: -adjK(), k: 0, why: "reset", obs: null, plan: null, tdee: null }, ...((S.adj && S.adj.log) || [])].slice(0, ADJ.LOG), seen: true, note: null, chk: iso(today()) }; }
/* Text für eine Anpassung (für „Heute“ und „Verlauf“) */
function adjText(l) {
  const kw = (x) => `${nf(Math.abs(x))} kg`;
  if (l.why === "reset") return "Korrektur zurückgesetzt.";
  if (l.why === "data") return `Aus deinen vollständig erfassten Tagen liegt dein Bedarf bei etwa ${n0(l.tdee)} kcal.`;
  const dir = l.obs < 0 ? "abgenommen" : "zugenommen";
  const pl = l.plan < 0 ? `geplant waren ${kw(l.plan)} weniger` : l.plan > 0 ? `geplant waren ${kw(l.plan)} mehr` : "geplant war Halten";
  return `In den letzten 3 Wochen hast du ${Math.abs(l.obs) < 0.05 ? "dein Gewicht gehalten" : `${kw(l.obs)} pro Woche ${dir}`} – ${pl}.`;
}
