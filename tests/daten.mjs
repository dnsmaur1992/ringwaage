// Schnelltest ohne Browser:  node tests/daten.mjs
// Lädt Daten + Rechenlogik (src/data, src/app/1x-*.js) und prüft Pläne, Lebensmittel-Liste, Suche und Energie.
import fs from "fs";
import path from "path";
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const files = [...fs.readdirSync(root + "/src/data").sort().map((f) => "src/data/" + f), ...fs.readdirSync(root + "/src/app").filter((f) => /^1\d-/.test(f)).sort().map((f) => "src/app/" + f)];
const code = files.map((f) => fs.readFileSync(root + "/" + f, "utf8")).join("\n");
const mem = {};
const X = new Function("localStorage", "document", code + "\nreturn { S: () => S, set: (o) => (S = hydrate(o)), DEFAULT_PROFILE, MEALS, ING, FOODS, DIETS, FAITH, INTOL, allowed, poolFor, energy, foodSearch, makePlan, iso, today, showNums };")(
  { getItem: (k) => mem[k] ?? null, setItem: (k, v) => (mem[k] = v), removeItem: (k) => delete mem[k] }, {});
let fails = 0;
const ok = (c, msg) => { if (!c) { fails++; console.log("✗ " + msg); } };
// 1. jede Kombination Ernährungsform × Glaube × Allergien hat mindestens 3 Gerichte je Mahlzeit
for (const diet of Object.keys(X.DIETS)) for (const faith of Object.keys(X.FAITH)) for (const intol of [[], ["lactose", "gluten"], ["nuts", "peanut", "soy"], ["egg", "dairy"]]) {
  const p = { ...X.DEFAULT_PROFILE, diet, faith, intol };
  const c = ["b", "l", "s"].map((s) => X.poolFor(s).filter((m) => X.allowed(m, p, 0)).length);
  ok(Math.min(...c) >= 3, `zu wenige Gerichte: ${diet}/${faith}/${intol.join("+")} → ${c}`);
}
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
for (const [q, want] of [["banane", "Banane"], ["big mac", "Big Mac"], ["pils", "Pils / Helles"], ["dön", "Döner Kebab im Brot"], ["whopper", "Whopper"]])
  ok((X.foodSearch(q)[0] || {}).n === want, `Suche „${q}“ → ${(X.foodSearch(q)[0] || {}).n}`);
// 5. Energie: Spanne nie unter Grundumsatz; unter 18 keine Zahlen
X.set({ profile: { ...X.DEFAULT_PROFILE, birth: "1990-01-01", sex: "f", height: "160", goal: "lose", pace: "mid", done: true }, weights: [{ date: X.iso(X.today()), kg: 50 }] });
const e = X.energy(); ok(e && e.tgt[0] >= e.bmr, "Ziel unter Grundumsatz");
X.set({ profile: { ...X.DEFAULT_PROFILE, birth: "2011-01-01", sex: "m", height: "170", done: true }, weights: [{ date: X.iso(X.today()), kg: 60 }] });
ok(!X.showNums() && !X.energy(), "unter 18 werden Zahlen gezeigt");
console.log(fails ? `${fails} Fehler` : `alles ok (${X.MEALS.length} Gerichte, ${X.FOODS.length} Lebensmittel)`);
process.exit(fails ? 1 : 0);
