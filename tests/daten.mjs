// Schnelltest ohne Browser:  node tests/daten.mjs
// Lädt Daten + Rechenlogik (src/data, src/app/1x-*.js) und prüft Pläne, Lebensmittel-Liste, Suche und Energie.
import fs from "fs";
import path from "path";
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const files = [...fs.readdirSync(root + "/src/data").sort().map((f) => "src/data/" + f), ...fs.readdirSync(root + "/src/app").filter((f) => /^1\d-/.test(f)).sort().map((f) => "src/app/" + f)];
const code = files.map((f) => fs.readFileSync(root + "/" + f, "utf8")).join("\n");
const mem = {};
const X = new Function("localStorage", "document", code + "\nreturn { S: () => S, set: (o) => (S = hydrate(o)), DEFAULT_PROFILE, MEALS, ING, FOODS, DIETS, FAITH, INTOL, allowed, poolFor, energy, foodSearch, makePlan, iso, today, showNums, sessKcal, dayTrain, itemOf, itemMac };")(
  { getItem: (k) => mem[k] ?? null, setItem: (k, v) => (mem[k] = v), removeItem: (k) => delete mem[k] }, {});
let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; console.log("✗ " + msg); } };
// 1. jede Kombination Ernährungsform × Glaube × Allergien hat mindestens 3 Gerichte je Mahlzeit
for (const diet of Object.keys(X.DIETS)) for (const faith of Object.keys(X.FAITH)) for (const intol of [[], ["lactose", "gluten"], ["nuts", "peanut", "soy"], ["egg", "dairy"]]) {
  const p = { ...X.DEFAULT_PROFILE, diet, faith, intol };
  const c = ["b", "l", "s"].map((s) => X.poolFor(s).filter((m) => X.allowed(m, p, 0)).length);
  ok(Math.min(...c) >= 3, `zu wenige Gerichte: ${diet}/${faith}/${intol.join("+")} → ${c}`);
}
// 1b. auch an Tagen ohne Kochen (ohne Reste) gibt es für jede Kombination mindestens 2 Hauptgerichte und 2 Frühstücke
for (const diet of Object.keys(X.DIETS)) for (const faith of Object.keys(X.FAITH)) for (const intol of [[], ["lactose", "gluten"], ["nuts", "peanut", "soy"], ["egg", "dairy"]]) {
  const p = { ...X.DEFAULT_PROFILE, diet, faith, intol };
  const c = ["b", "l"].map((s) => X.poolFor(s).filter((m) => X.allowed(m, p, 0) && m.z === 0).length);
  ok(Math.min(...c) >= 2, `ohne Kochen zu wenig: ${diet}/${faith}/${intol.join("+")} → ${c}`);
}
// 1c. Plan mit Kochtagen: an „kein Kochen“-Tagen nur Gerichte ohne Herd oder Reste
X.set({ profile: { ...X.DEFAULT_PROFILE, birth: "1990-01-01", sex: "m", height: "180", cook: [2, 0, 2, 1, 0, 0, 2], done: true }, weights: [{ date: X.iso(X.today()), kg: 80 }] });
X.makePlan();
X.S().plan.days.forEach((day, d) => day.forEach((x) => { if (!x.id || x.rest) return; const m = X.MEALS.find((y) => y.id === x.id); const mode = [2, 0, 2, 1, 0, 0, 2][d]; ok(mode === 2 || (mode === 1 ? m.z <= 15 : m.z === 0), `Tag ${d}: ${m.n} passt nicht zur Kochzeit`); }));
ok(X.S().plan.days[1].some((x) => x.rest), "Reste am Tag nach dem Kochtag fehlen");
// 2. Gerichte nutzen nur bekannte Zutaten
for (const m of X.MEALS) for (const [k] of m.i) ok(X.ING[k], `Zutat fehlt: ${k} in ${m.id}`);
// 3. Lebensmittel-Liste: eindeutige Namen, plausible Werte, Portionen > 0
const names = new Set();
for (const f of X.FOODS) {
  ok(!names.has(f.n), "doppelt: " + f.n); names.add(f.n);
  ok(f.k >= 0 && f.k <= (f.unit ? 2000 : 900) && f.p >= 0 && f.p <= (f.unit ? 150 : 90), "Werte unplausibel: " + f.n);
  ok(f.por.length && f.por.every((x) => x[1] > 0), "Portion fehlt: " + f.n);
  if (!f.unit) ok(f.p * 4 <= f.k * 1.05 + 4, "mehr Eiweiß-kcal als kcal: " + f.n);
}
// 4. Suche findet das Naheliegende zuerst
for (const [q, want] of [["banane", "Banane"], ["big mac", "Big Mac"], ["pils", "Pils / Helles"], ["dön", "Döner Kebab im Brot"], ["whopper", "Whopper"], ["esn designer", "ESN Designer Whey"], ["rocka", "Rocka Whey Isolate"], ["bulk clear", "Bulk Clear Whey Isolate"], ["more total", "More Nutrition Total Protein"]])
  ok((X.foodSearch(q)[0] || {}).n === want, `Suche „${q}“ → ${(X.foodSearch(q)[0] || {}).n}`);
// 4b. ein eigenes Gericht mit dem Wort im Namen verdrängt das Lebensmittel nicht
ok((X.foodSearch("maiswaffel", [{ n: "Frischkäse mit Maiswaffeln", k: 323, p: 27, unit: true, por: [["Portion", 1]] }])[0] || {}).n === "Maiswaffel", "eigenes Gericht vor Lebensmittel");
// 5. Energie: Spanne nie unter Grundumsatz; unter 18 keine Zahlen
X.set({ profile: { ...X.DEFAULT_PROFILE, birth: "1990-01-01", sex: "f", height: "160", goal: "lose", pace: "mid", done: true }, weights: [{ date: X.iso(X.today()), kg: 50 }] });
const e = X.energy(); ok(e && e.tgt[0] >= e.bmr, "Ziel unter Grundumsatz");
X.set({ profile: { ...X.DEFAULT_PROFILE, birth: "2011-01-01", sex: "m", height: "170", done: true }, weights: [{ date: X.iso(X.today()), kg: 60 }] });
ok(!X.showNums() && !X.energy(), "unter 18 werden Zahlen gezeigt");
// 6. Trainings-kcal nach Compendium 2024: Kickboxen Technik, RPE 5, 60 Min., 80 kg = (7,3 − 1) × 80 = 504 kcal; RPE 8 = +30 %
ok(Math.round(X.sessKcal({ type: "T", sport: "kickboxing", rpe: 5, minutes: 60 }, 80)) === 504, "Kickboxen RPE 5");
ok(Math.round(X.sessKcal({ type: "T", sport: "kickboxing", rpe: 8, minutes: 60 }, 80)) === Math.round((7.3 * 1.3 - 1) * 80), "Kickboxen RPE 8");
ok(Math.round(X.sessKcal({ type: "M", rpe: null, minutes: 60 }, 80)) === 120, "Mobility");
X.set({ profile: { ...X.DEFAULT_PROFILE, birth: "1990-01-01", sex: "m", height: "180", goal: "lose", pace: "mid", done: true }, weights: [{ date: X.iso(X.today()), kg: 80 }], rz: { at: X.iso(X.today()), log: [{ date: X.iso(X.today()), type: "P", sport: "boxing", rpe: 7, minutes: 90 }], comps: [] } });
const dt = X.dayTrain(X.iso(X.today())), e2 = X.energy();
ok(Math.abs(dt.lo - dt.mid * 0.85) < 0.01 && Math.abs(dt.hi - dt.mid * 1.15) < 0.01, "Spanne ±15 %");
ok(e2.actual && e2.tgt[0] >= e2.bmr && e2.tgt[1] > e2.tgt[0], "Ziel mit Training plausibel");
const e0 = X.energy(X.S().profile, "2020-01-01"); ok(e0.tgt[1] < e2.tgt[1], "Tag ohne Training hat niedrigeres Ziel");
// 7. Nährstoffe: jedes Lebensmittel hat Kohlenhydrate und Fett, und 4·E + 4·KH + 9·F passt zu den kcal (Alkohol, Ballaststoffe ausgenommen)
for (const f of X.FOODS) {
  ok(Number.isFinite(f.kh) && Number.isFinite(f.fe), "KH/Fett fehlt: " + f.n);
  const calc = 4 * f.p + 4 * f.kh + 9 * f.fe;
  if (!/Alkohol/.test(f.c) && f.k > 60) ok(Math.abs(calc - f.k) / f.k < 0.25, `Nährstoffe passen nicht zu kcal: ${f.n} (${f.k} vs ${Math.round(calc)})`);
}
for (const k of Object.keys(X.ING)) ok(Number.isFinite(X.ING[k].kh) && Number.isFinite(X.ING[k].fe), "Zutat ohne KH/Fett: " + k);
const mw = X.itemMac(X.itemOf(X.FOODS.find((f) => f.n === "Maiswaffel"), 37.5, 5, "Stück"));
ok(Math.round(mw.kh) === 30 && Math.round(mw.k) === 143, "5 Maiswaffeln: " + JSON.stringify(mw));
// 8. Zielwerte für Kohlenhydrate und Fett vorhanden und plausibel
X.set({ profile: { ...X.DEFAULT_PROFILE, birth: "1990-01-01", sex: "m", height: "180", done: true }, weights: [{ date: X.iso(X.today()), kg: 80 }] });
const eg = X.energy(); ok(eg.carb && eg.fat && eg.carb[0] > 100 && eg.fat[0] >= 64, "Makro-Ziele: " + JSON.stringify([eg.carb, eg.fat]));
console.log(fails ? `${fails} Fehler` : `alles ok (${X.MEALS.length} Gerichte, ${X.FOODS.length} Lebensmittel)`);
process.exit(fails ? 1 : 0);
