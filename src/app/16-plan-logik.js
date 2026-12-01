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
function pickMeal(slot, p, dayIdx, used, rnd, meatCount) {
  let pool = poolFor(slot).filter((m) => allowed(m, p, dayIdx));
  if ((DIETS[p.diet] || {}).flexi && meatCount.n >= 2) pool = pool.filter((m) => !isMeat(m));
  if (!pool.length) return null;
  const fresh = pool.filter((m) => !used.has(m.id));
  const list = fresh.length ? fresh : pool;
  const m = list[Math.floor(rnd() * list.length)];
  used.add(m.id); if (isMeat(m)) meatCount.n++;
  return m.id;
}
function makePlan(startStr = iso(monday(today())), salt = "") {
  const p = P(), rnd = seeded(startStr + salt + p.diet + p.faith + (p.intol || []).join() + (p.dislike || []).join()), used = new Set(), meatCount = { n: 0 };
  const slots = slotsFor(p);
  const days = [];
  for (let d = 0; d < 7; d++) {
    if (d % 3 === 0) used.clear(); // Wiederholungen frühestens nach drei Tagen
    days.push(slots.map((s) => ({ s, id: pickMeal(s, p, d, used, rnd, meatCount) })));
  }
  S.plan = { start: startStr, days, made: iso(today()), sig: planSig() };
  save();
}
const planSig = (p = P()) => [p.diet, p.faith, p.ramadan, p.meals, (p.intol || []).join(), (p.dislike || []).join()].join("|");
function ensurePlan() {
  const m = iso(monday(today()));
  if (!S.plan || S.plan.start !== m || S.plan.sig !== planSig()) makePlan(m);
}
const ingName = (k, p = P()) => { const g = ING[k]; for (const x of p.intol || []) if (g.sub && g.sub[x]) return g.sub[x]; return g.n; };
const baseKcal = (m) => m.i.reduce((a, [k, g]) => a + (ING[k].k * g) / 100, 0);
const baseProt = (m) => m.i.reduce((a, [k, g]) => a + (ING[k].p * g) / 100, 0);
/* Portionsfaktor des Tages: Zielmitte ÷ Grundportionen, begrenzt auf 0,7–1,6; ohne Zahlen bleibt es bei 1 */
function dayFactor(day) {
  const e = showNums() ? energy() : null;
  if (!e) return 1;
  const base = day.reduce((a, x) => a + (x.id ? baseKcal(mealOf(x.id)) : 0), 0);
  return base ? Math.min(1.35, Math.max(0.75, e.mid / base)) : 1;
}
function amount(k, g) {
  const it = ING[k];
  if (it.pc) { const n = Math.max(0.5, Math.round((g / it.pc) * 2) / 2); return `${nf(n, n % 1 ? 1 : 0)} ${k === "egg" ? (n === 1 ? "Ei" : "Eier") : "Stück"}`; }
  const v = g < 20 ? Math.max(5, Math.round(g)) : Math.round(g / 5) * 5;
  return `${v} ${it.ml ? "ml" : "g"}`;
}
const slotName = (s, p = P()) => (p.ramadan && RAMADAN_NAMES[s]) || SLOT_NAMES[s];
