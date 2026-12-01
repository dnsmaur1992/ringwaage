/* ---------- Ernährungsplan ---------- */
const mealOf = (id) => MEALS.find((m) => m.id === id);
const flagsOf = (m) => new Set(m.i.flatMap(([k]) => ING[k].t || []));
const MEAT = ["meat", "beef", "pork", "poultry"];
function blocked(p = P()) {
  const no = new Set([...(DIETS[p.diet] || DIETS.omni).no, ...(FAITH[p.faith] || FAITH.none).no]);
  for (const k of p.intol || []) if (INTOL[k] && INTOL[k].mode === "no") no.add(k);
  return no;
}
function allowed(m, p = P(), dayIdx = -1) {
  const f = flagsOf(m), no = blocked(p);
  for (const x of f) if (no.has(x)) return false;
  if ((p.dislike || []).some((k) => m.i.some(([i]) => i === k))) return false;
  if (FAITH[p.faith] && FAITH[p.faith].noMix && f.has("dairy") && MEAT.some((x) => f.has(x))) return false;
  if (FAITH[p.faith] && FAITH[p.faith].friday && dayIdx === 4 && MEAT.some((x) => f.has(x))) return false;
  return true;
}
const isMeat = (m) => { const f = flagsOf(m); return MEAT.some((x) => f.has(x)); };
function slotsFor(p = P()) {
  const n = +p.meals || 4;
  if (p.ramadan) return n >= 4 ? ["b", "d", "s", "s"] : ["b", "d", "s"];
  return n <= 3 ? ["b", "l", "d"] : n === 4 ? ["b", "l", "s", "d"] : ["b", "s", "l", "s", "d"];
}
/* Mittag und Abend teilen sich die Hauptgerichte, damit es genug Auswahl gibt */
const poolFor = (slot) => MEALS.filter((m) => (slot === "l" || slot === "d" ? m.s === "l" || m.s === "d" : m.s === slot));
/* Kochen pro Wochentag (Profil cook[0..6]): 2 = kochen, 1 = wenig Zeit (bis 15 Min.), 0 = kein Kochen */
const COOK = { 2: "Kochen", 1: "Wenig Zeit", 0: "Kein Kochen" };
const cookOf = (d, p = P()) => (Array.isArray(p.cook) ? p.cook[d] ?? 2 : 2);
const fitsCook = (m, mode) => (mode >= 2 ? true : mode === 1 ? m.z <= 15 : m.z === 0);
function pickMeal(slot, p, dayIdx, used, rnd, meatCount) {
  const mode = cookOf(dayIdx, p);
  let pool = poolFor(slot).filter((m) => allowed(m, p, dayIdx) && fitsCook(m, mode));
  if ((DIETS[p.diet] || {}).flexi && meatCount.n >= 2) pool = pool.filter((m) => !isMeat(m));
  if (!pool.length) return null;
  const fresh = pool.filter((m) => !used.has(m.id));
  const list = fresh.length ? fresh : pool;
  const m = list[Math.floor(rnd() * list.length)];
  used.add(m.id); if (isMeat(m)) meatCount.n++;
  return m.id;
}
/* Ein Tag: an Tagen ohne (viel) Kochen gibt es – wenn gewünscht – das Abendessen vom Kochtag davor als Reste */
function makeDay(d, days, p, used, rnd, meatCount) {
  const slots = slotsFor(p), mode = cookOf(d, p), prev = d > 0 ? days[d - 1] : null;
  let restUsed = false;
  return slots.map((s) => {
    if ((s === "l" || (s === "d" && p.ramadan)) && mode < 2 && p.leftover !== false && !restUsed && prev && cookOf(d - 1, p) === 2) {
      const main = prev.filter((x) => x.id && (x.s === "d" || x.s === "l") && !x.rest).pop();
      if (main && allowed(mealOf(main.id), p, d)) { restUsed = true; return { s, id: main.id, rest: true }; }
    }
    return { s, id: pickMeal(s, p, d, used, rnd, meatCount) };
  });
}
function makePlan(startStr = iso(monday(today())), salt = "") {
  const p = P(), rnd = seeded(startStr + salt + p.diet + p.faith + (p.intol || []).join() + (p.dislike || []).join()), used = new Set(), meatCount = { n: 0 };
  const days = [];
  for (let d = 0; d < 7; d++) {
    if (d % 3 === 0) used.clear(); // Wiederholungen frühestens nach drei Tagen
    days.push(makeDay(d, days, p, used, rnd, meatCount));
  }
  S.plan = { start: startStr, days, made: iso(today()), sig: planSig() };
  save();
}
/* nach Änderung der Kochzeit eines Tages: nur diesen Tag und den Folgetag (wegen Resten) neu planen */
function remakeDays(d) {
  const p = P(), rnd = seeded(uid());
  for (const k of [d, d + 1]) {
    if (k > 6) continue;
    const used = new Set([...(S.plan.days[k - 1] || []), ...(S.plan.days[k + 1] || [])].map((x) => x.id));
    const meatCount = { n: S.plan.days.filter((_, i) => i !== k).flat().filter((x) => x.id && !x.rest && isMeat(mealOf(x.id))).length };
    S.plan.days[k] = makeDay(k, S.plan.days, p, used, rnd, meatCount);
  }
  save();
}
const planSig = (p = P()) => [p.diet, p.faith, p.ramadan, p.meals, (p.intol || []).join(), (p.dislike || []).join(), (p.cook || []).join(""), p.leftover].join("|");
/* Plan der Woche sicherstellen. Neue Woche: Vorlage („jede Woche“) → sonst Vorschlag (nur mit autoPlan) → sonst leere Woche.
   Selbst geplante Wochen (custom) werden nie überschrieben. */
function ensurePlan() {
  const m = iso(monday(today()));
  if (S.plan && S.plan.start === m) {
    if (!P().autoPlan || S.plan.custom || S.plan.sig === planSig()) return;
    return makePlan(m);
  }
  if (S.autoTpl && loadTemplate(S.autoTpl, m)) return;
  if (P().autoPlan) makePlan(m); else emptyWeek(m);
}
const ingName = (k, p = P()) => { const g = ING[k]; for (const x of p.intol || []) if (g.sub && g.sub[x]) return g.sub[x]; return g.n; };
const baseKcal = (m) => m.i.reduce((a, [k, g]) => a + (ING[k].k * g) / 100, 0);
const baseProt = (m) => m.i.reduce((a, [k, g]) => a + (ING[k].p * g) / 100, 0);
const baseKH = (m) => m.i.reduce((a, [k, g]) => a + ((ING[k].kh || 0) * g) / 100, 0);
const baseFe = (m) => m.i.reduce((a, [k, g]) => a + ((ING[k].fe || 0) * g) / 100, 0);
/* Portionsfaktor des Tages: Zielmitte ÷ Grundportionen, begrenzt auf 0,7–1,6; ohne Zahlen bleibt es bei 1 */
function dayFactor(day) {
  const e = showNums() ? energy() : null;
  if (!e) return 1;
  // eigene Gerichte haben feste Mengen; App-Gerichte füllen den Rest der Zielspanne auf
  const base = day.reduce((a, x) => a + (x.id && !x.r ? baseKcal(mealOf(x.id)) : 0), 0);
  const own = day.reduce((a, x) => a + (x.r && recipeOf(x.r) ? recipeK(recipeOf(x.r)) : 0), 0);
  return base ? Math.min(1.35, Math.max(0.75, (e.mid - own) / base)) : 1;
}
function amount(k, g) {
  const it = ING[k];
  if (it.pc) { const n = Math.max(0.5, Math.round((g / it.pc) * 2) / 2); return `${nf(n, n % 1 ? 1 : 0)} ${k === "egg" ? (n === 1 ? "Ei" : "Eier") : "Stück"}`; }
  const v = g < 20 ? Math.max(5, Math.round(g)) : Math.round(g / 5) * 5;
  return `${v} ${it.ml ? "ml" : "g"}`;
}
const slotName = (s, p = P()) => (p.ramadan && RAMADAN_NAMES[s]) || SLOT_NAMES[s];
