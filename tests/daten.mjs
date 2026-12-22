// Schnelltest ohne Browser:  node tests/daten.mjs
// Lädt Daten + Rechenlogik (src/data, src/app/1x-*.js) und prüft Pläne, Lebensmittel-Liste, Suche und Energie.
import fs from "fs";
import path from "path";
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const files = [...fs.readdirSync(root + "/src/data").sort().map((f) => "src/data/" + f), ...fs.readdirSync(root + "/src/app").filter((f) => /^1\d-/.test(f)).sort().map((f) => "src/app/" + f)];
// alle Oberflächen-Dateien zumindest auf Syntax prüfen (sie laufen hier nicht)
for (const f of fs.readdirSync(root + "/src/app").filter((f) => f.endsWith(".js"))) { try { new Function(fs.readFileSync(root + "/src/app/" + f, "utf8")); } catch (e) { console.log("✗ Syntaxfehler in src/app/" + f + ": " + e.message); process.exitCode = 1; } }
const code = files.map((f) => fs.readFileSync(root + "/" + f, "utf8")).join("\n");
const mem = {};
const X = new Function("localStorage", "document", code + "\nreturn { S: () => S, set: (o) => (S = hydrate(o)), adaptive, setDone, isDone, addFood, addDays, hydrate, dayTrain, kgAt, syncMerge, rzAge, rzCovers, DEFAULT_PROFILE, MEALS, ING, FOODS, DIETS, FAITH, INTOL, allowed, poolFor, energy, foodSearch, makePlan, iso, today, showNums, sessKcal, dayTrain, itemOf, itemMac, WISSEN, WFD, WSRC, WSRC_EN, wList, wFill, fdOn, wSeason, wRecommend, wVisible, setLang: (l) => (LANG = l), adjProposal, autoAdjust, adjK, plannedRate, weightTrend };")(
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
// 9. Erhaltungsbedarf nur aus vollständig erfassten Tagen (Review 01.12.2026)
{
  const d = (i) => X.iso(X.addDays(X.today(), -i));
  const base = { ...X.DEFAULT_PROFILE, birth: "1990-01-01", sex: "m", height: "180", done: true };
  const W = (n, f) => Array.from({ length: n }, (_, k) => k).map(f);
  const mk = (kcal, opt = {}) => {
    const food = {}, done = {};
    for (let i = 1; i <= (opt.days || 14); i++) { food[d(i)] = [{ id: "e" + i, s: "l", n: "x", k: kcal, p: 40 }]; if (!opt.skip || !opt.skip.includes(i)) if (opt.mark !== false) done[d(i)] = { at: 1 }; }
    const weights = opt.weights || W(14, (k) => ({ date: d(14 - k), kg: 80 - (opt.perDay || 0) * k })).filter((_, k) => k % 2 === 0 || k === 13);
    X.set({ profile: base, food, done: opt.oldBackup ? undefined : done, weights });
  };
  // a) der gemeldete Fall: 14 Tage je 800 kcal, nicht markiert → keine Zahl
  mk(800, { mark: false }); let a = X.adaptive(); ok(a && !a.ok && a.why === "days", "800 kcal ohne Markierung: " + JSON.stringify(a));
  // b) 800 kcal, aber als vollständig markiert und Gewicht konstant → unplausibel (unter dem Grundumsatz), keine Zahl
  mk(800); a = X.adaptive(); ok(a && !a.ok && a.why === "implausible", "800 kcal markiert: " + JSON.stringify(a));
  // c) ausreichend vollständige Daten: 2500 kcal, −0,05 kg/Tag → rund 2500 + 385 = 2900 (auf 50 gerundet)
  mk(2500, { perDay: 0.05 }); a = X.adaptive(); ok(a && a.ok && a.tdee === 2900 && a.avg === 2500, "vollständig: " + JSON.stringify(a));
  // d) Lücke in der Mitte → kein Block aus 14 am Stück
  mk(2500, { skip: [7] }); a = X.adaptive(); ok(a && !a.ok && a.why === "days" && a.run === 6, "Lücke: " + JSON.stringify(a));
  // e) längerer Zeitraum: 20 vollständige Tage → die jüngsten 14 werden genommen
  mk(2500, { days: 20, weights: W(20, (k) => ({ date: d(20 - k), kg: 80 })) }); a = X.adaptive(); ok(a && a.ok && a.from === d(14) && a.to === d(1), "Zeitraum: " + JSON.stringify(a));
  // f) zu wenige Wiegungen / nur in der Mitte gewogen
  mk(2500, { weights: [d(14), d(12), d(3), d(1), d(8)].map((x) => ({ date: x, kg: 80 })) }); a = X.adaptive(); ok(a && !a.ok && a.why === "weights", "wenige Wiegungen: " + JSON.stringify(a));
  mk(2500, { weights: [5, 6, 7, 8, 9, 10, 11].map((i) => ({ date: d(i), kg: 80 })) }); a = X.adaptive(); ok(a && !a.ok && a.why === "weights", "nur Mitte gewogen: " + JSON.stringify(a));
  // g) unplausibler Gewichtsverlauf (−0,5 kg pro Tag) → keine Zahl
  mk(2500, { perDay: 0.5 }); a = X.adaptive(); ok(a && !a.ok && a.why === "implausible", "Schwankung: " + JSON.stringify(a));
  // h) nachträglich geändert: bleibt vollständig mit Hinweis; alles gelöscht → nicht mehr vollständig
  mk(2500); X.addFood(d(3), { s: "s", n: "Nachtrag", k: 200, p: 2 }); ok(X.isDone(d(3)) && X.S().done[d(3)].mod, "geändert bleibt markiert");
  // i) alte Sicherung ohne Kennzeichen → kein Tag vollständig; Unsinn im Feld wird verworfen
  mk(2500, { oldBackup: true }); ok(!X.isDone(d(1)) && X.adaptive().why === "days", "alte Sicherung");
  X.set({ profile: base, done: { "__proto__": { at: 1 }, "kein-datum": { at: 1 }, [d(2)]: "ja" } }); ok(Object.keys(X.S().done).length === 0, "done-Feld geprüft");
  // j) heute und zukünftige Tage lassen sich nicht markieren, Tage ohne Einträge auch nicht
  mk(2500); ok(!X.setDone(X.iso(X.today()), true) && !X.setDone(d(-1), true) && !X.setDone(d(30), true), "nur vergangene Tage mit Einträgen");
}
// 10. Trainingsverbrauch und Bedarf vergangener Tage hängen am Gewicht dieses Tages, nicht am heutigen
{
  const d = (i) => X.iso(X.addDays(X.today(), -i));
  const base = { ...X.DEFAULT_PROFILE, birth: "1990-01-01", sex: "m", height: "180", done: true };
  const rz = { at: d(0), sync: true, log: [{ date: d(20), minutes: 60, rpe: 5, type: "T", src: "own", sport: "kickboxing" }], comps: [] };
  X.set({ profile: base, rz, weights: [{ date: d(22), kg: 90 }, { date: d(20), kg: 90 }] });
  const t1 = X.dayTrain(d(20)).mid, e1 = X.energy(base, d(20)).bmr;
  X.set({ profile: base, rz, weights: [{ date: d(22), kg: 90 }, { date: d(20), kg: 90 }, { date: d(1), kg: 75 }, { date: d(0), kg: 75 }] });
  ok(X.dayTrain(d(20)).mid === t1 && X.energy(base, d(20)).bmr === e1, "alter Tag unverändert nach Abnahme");
  ok(Math.abs(t1 - (7.3 - 1) * 90) < 1, "MET-Rechnung (7,3 − 1) × 90 kg × 1 h: " + t1);
  ok(X.kgAt(d(10)) === 90 && X.kgAt(d(0)) === 75, "Gewicht je Tag: " + [X.kgAt(d(10)), X.kgAt(d(0))]);
  const tr = X.dayTrain(d(20)); ok(Math.abs(tr.lo / tr.mid - 0.85) < 1e-9 && Math.abs(tr.hi / tr.mid - 1.15) < 1e-9, "Spanne ±15 %");
}
// 11. Abgleich: Zeitraum ersetzen statt alles, nichts doppelt, ältere bleiben, nicht abgeglichene Tage ≠ Ruhetage
{
  const d = (i) => X.iso(X.addDays(X.today(), -i));
  const base = { ...X.DEFAULT_PROFILE, birth: "1990-01-01", sex: "m", height: "180", done: true };
  const pk = (log, extra = {}) => ({ sync: "ringwaage-sync", v: 1, from: "ringzeit", at: new Date(Date.now() - (extra.ago || 0) * 864e5).toISOString(), profile: { at: 0 }, weights: [], log, comps: [], ...extra });
  const s = (i, min = 60) => ({ date: d(i), minutes: min, rpe: 5, type: "T", src: "own", sport: "kickboxing" });
  X.set({ profile: base, weights: [{ date: d(0), kg: 80 }], rz: { at: d(200), log: [s(200), s(150)], range: { from: d(240), to: d(140) } } });
  const p1 = pk([s(10), s(5), s(3)], { range: { from: d(120), to: d(0) } });
  X.syncMerge(p1); X.syncMerge(JSON.parse(JSON.stringify(p1)));
  let L = X.S().rz.log.map((e) => e.date);
  ok(L.length === 5 && L.includes(d(200)) && L.includes(d(150)), "zweimal dasselbe Paket, ältere bleiben: " + L.length);
  // in Ringzeit geändert (Dauer) und gelöscht (Tag 5)
  X.syncMerge(pk([s(10, 90), s(3)], { range: { from: d(120), to: d(0) } }));
  L = X.S().rz.log; ok(L.length === 4 && !L.some((e) => e.date === d(5)) && L.find((e) => e.date === d(10)).minutes === 90, "geändert/gelöscht übernommen");
  // Paket ohne Zeitraum (Ringzeit vor Teil 62): 120 Tage bis zum Paketdatum
  X.syncMerge(pk([s(4)])); ok(X.S().rz.range.to === d(0) && X.S().rz.log.some((e) => e.date === d(200)) && !X.S().rz.log.some((e) => e.date === d(10)), "Rückfall 120 Tage");
  // Paket von vor 4 Tagen: Tage danach gelten als nicht abgeglichen (Wochenschnitt), davor ohne Einheit als echter Ruhetag
  X.set({ profile: { ...base, days: 3, minutes: 60 }, weights: [{ date: d(0), kg: 80 }] });
  X.syncMerge(pk([s(6)], { ago: 4 }));
  ok(X.rzAge() === 4 && !X.rzCovers(d(0)) && X.rzCovers(d(5)), "Stand von vor 4 Tagen: " + X.rzAge());
  const eT = X.energy(X.S().profile, d(0)), eR = X.energy(X.S().profile, d(5)), eS = X.energy(X.S().profile, d(6));
  ok(eT.pending && !eT.actual && eT.train > 0, "nicht abgeglichener Tag nutzt Wochenschnitt");
  ok(eR.actual && eR.train === 0 && !eR.pending, "abgedeckter Tag ohne Einheit = Ruhetag");
  ok(eS.actual && eS.train > 0, "abgedeckter Trainingstag");
  // Sicherung ohne range (alter Stand) lädt weiter
  X.set({ profile: base, rz: { at: d(2), log: [s(3)] } }); ok(X.rzCovers(d(3)) && !X.rzCovers(d(1)) && X.rzAge() === 2, "alter Stand ohne Zeitraum");
}
// 12. Ratgeber: Aufbau, Quellen, Platzhalter und passende Beispiele je Ernährungsweise
for (const w of X.WISSEN) {
  ok(w.de && w.en && w.de.secs.length === w.en.secs.length, `Ratgeber ${w.k}: Deutsch und Englisch haben unterschiedlich viele Abschnitte`);
  ok(w.de.you && w.en.you && w.de.t && w.en.t && w.de.sub && w.en.sub, `Ratgeber ${w.k}: Titel, Unterzeile oder „Was heißt das“ fehlt`);
  ok((w.src || []).length && w.src.every((s) => X.WSRC[s]), `Ratgeber ${w.k}: Quelle fehlt oder unbekannt`);
  for (const c of Object.keys(w.fd || {})) ok(X.WFD[c] && w.fd[c].length === 2, `Ratgeber ${w.k}: Für-dich-Kasten ${c} unbekannt oder ohne Englisch`);
  const all = [w.de, w.en].flatMap((T) => [...T.secs.flat(), T.you]).concat(Object.values(w.fd || {}).flat());
  for (const t of all) for (const m of t.match(/\{[A-Z0-9]+\}/g) || []) ok(["{PROT}", "{CARB}", "{SNACK}", "{CALC}", "{O3}", "{STOCK}"].includes(m), `Ratgeber ${w.k}: unbekannter Platzhalter ${m}`);
}
for (const s of Object.keys(X.WSRC)) ok(X.WSRC[s][1] === "" || /^https:\/\//.test(X.WSRC[s][1]), "Quelle ohne https: " + s);
ok(new Set(X.WISSEN.map((w) => w.k)).size === X.WISSEN.length, "Ratgeber: doppelte Schlüssel");
{
  const L = (diet, intol = [], faith = "none", name = "PROT", lang = "de") => X.wList(name, { ...X.DEFAULT_PROFILE, diet, intol, faith }, lang);
  const no = (txt, words, msg) => { for (const w of words) ok(!txt.includes(w), `${msg}: „${w}“ in „${txt}“`); };
  no(L("vegan"), ["Eier", "Quark", "Käse", "Fisch", "Fleisch"], "vegan Eiweiß");
  no(L("veg"), ["Fisch", "Fleisch", "Geflügel"], "vegetarisch Eiweiß");
  no(L("paleo"), ["Linsen", "Quark", "Tofu", "Käse"], "Paleo Eiweiß");
  ok(L("primal").includes("Joghurt") && !L("primal", ["dairy"]).includes("Joghurt"), "Primal mit/ohne Milcheiweiß");
  no(L("paleo", [], "none", "CARB"), ["Reis", "Haferflocken", "Brot", "Nudeln", "Hirse"], "Paleo Kohlenhydrate");
  ok(L("paleo", [], "none", "CARB").includes("Süßkartoffeln"), "Paleo: Süßkartoffeln fehlen");
  no(L("vegan", ["soy"]), ["Tofu", "Tempeh", "Soja"], "Soja-Allergie");
  no(L("paleo", [], "none", "CALC"), ["Pflanzendrinks"], "Paleo Kalzium");
  no(L("vegan", ["gluten"]), ["Seitan"], "Zöliakie: Seitan");
  ok(L("omni", ["gluten"], "none", "CARB").includes("glutenfreie Haferflocken"), "Zöliakie: glutenfreie Haferflocken");
  ok(L("veg", ["lactose"]).includes("Quark (laktosefrei)"), "Laktose: laktosefreier Quark");
  ok(L("omni", [], "halal").includes("Fleisch (halal)"), "Halal-Fleisch");
  ok(L("veg", [], "hindu").includes("Paneer"), "Hinduistisch: Paneer");
  no(L("omni", [], "none", "CALC"), ["Pflanzendrinks"], "Kalzium omni");
  ok(L("vegan", [], "none", "CALC").includes("Pflanzendrinks"), "Kalzium vegan: Pflanzendrinks");
  ok(L("vegan", [], "none", "O3").includes("Algenöl") && !L("omni", [], "none", "O3").includes("Algenöl"), "Omega-3: Algenöl nur ohne Fisch");
  ok(L("omni", [], "none", "PROT", "en").includes(" and "), "Englische Liste");
  for (const diet of Object.keys(X.DIETS)) for (const intol of [[], ["lactose", "gluten"], ["nuts", "peanut", "soy"], ["egg", "dairy", "fish"]]) for (const w of X.WISSEN) for (const lang of ["de", "en"]) {
    const p = { ...X.DEFAULT_PROFILE, diet, intol, ramadan: true, faith: "halal" };
    const txt = [...w[lang].secs.map((s) => s[1]), w[lang].you, ...Object.values(w.fd || {}).map((x) => x[lang === "en" ? 1 : 0])].map((t) => X.wFill(t, p, lang)).join(" ");
    ok(!/[{}]/.test(txt), `Ratgeber ${w.k} (${diet}): Platzhalter nicht gefüllt`);
  }
  const pf = (o) => ({ ...X.DEFAULT_PROFILE, ...o });
  ok(X.fdOn("paleo", pf({ diet: "primal", intol: ["dairy"] })) && !X.fdOn("primal", pf({ diet: "primal", intol: ["dairy"] })), "Primal + Milcheiweiß = Paleo");
  ok(!X.fdOn("nofish", pf({ diet: "vegan", intol: ["fish"] })) && X.fdOn("nofish", pf({ intol: ["fish"] })), "kein Fisch-Kasten doppelt bei vegan");
  ok(X.wSeason(new Date(2026, 9, 3)).key === "s2026h" && X.wSeason(new Date(2026, 5, 14)).key === "s2026s" && !X.wSeason(new Date(2026, 9, 15)) && !X.wSeason(new Date(2026, 2, 1)), "Saison-Fenster");
  ok(!X.wVisible(X.WISSEN.find((w) => w.k === "abnehmen"), pf({ health: ["ed"] })), "Essstörung: kein Abnehm-Artikel");
}
// 13. Automatische Ziel-Korrektur
{
  const T = X.today(), d = (i) => X.iso(X.addDays(T, -i));
  const base = (o = {}) => ({ profile: { ...X.DEFAULT_PROFILE, birth: "1990-01-01", sex: "m", height: "180", done: true, goal: "lose", target: "75", pace: "mid", goalAt: d(30), ...o.p }, weights: o.w, adj: o.adj });
  const ws = (perWeek, days = 28, start = 85) => Array.from({ length: days }, (_, k) => ({ date: d(days - 1 - k), kg: Math.round((start + (perWeek / 7) * k + (k % 3 === 0 ? 0.3 : 0)) * 10) / 10 }));
  // nimmt kaum ab (0,05 kg/Woche statt ~0,45) → Ziel sinkt um 150
  X.set(base({ w: ws(-0.05) })); let pr = X.adjProposal();
  ok(pr && pr.why === "trend" && pr.delta === -150, "zu langsam: " + JSON.stringify(pr));
  const e0 = X.energy(); X.autoAdjust(); const e1 = X.energy();
  ok(X.adjK() === -150 && e1.tgt[0] === e0.tgt[0] - 150 && !X.S().adj.seen, "Korrektur wirkt aufs Ziel: " + e0.tgt + " → " + e1.tgt);
  ok(X.adjProposal() === null, "nicht zweimal innerhalb von 14 Tagen");
  const rt = X.hydrate(JSON.parse(JSON.stringify(X.S()))); const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
  ok(canon(rt.adj) === canon(X.S().adj), "Korrektur übersteht Speichern: " + JSON.stringify(rt.adj) + " / " + JSON.stringify(X.S().adj));
  // nimmt zu schnell ab (−1,5 kg/Woche) → Ziel steigt
  X.set(base({ w: ws(-1.5) })); pr = X.adjProposal(); ok(pr && pr.delta === 150, "zu schnell: " + JSON.stringify(pr));
  // im Plan → nichts
  X.set(base({ w: ws(-0.45) })); ok(X.adjProposal() === null, "im Plan: " + JSON.stringify(X.adjProposal()));
  // Ziel erst vor 10 Tagen gesetzt → noch nicht
  X.set(base({ w: ws(-0.05), p: { goalAt: d(10) } })); ok(X.adjProposal() === null, "zu kurz nach Zielwechsel");
  // zu wenige Wiegungen
  X.set(base({ w: ws(-0.05).filter((_, i) => i % 5 === 0) })); ok(X.adjProposal() === null, "zu wenige Wiegungen");
  // laut Tagebuch deutlich über dem Ziel → nicht senken, Hinweis
  X.set(base({ w: ws(-0.05) })); const hi = X.energy().tgt[1] + 400;
  for (let i = 1; i <= 14; i++) X.S().food[d(i)] = [{ id: "x" + i, s: "l", n: "Essen", k: hi, p: 100 }];
  pr = X.adjProposal(); ok(pr && pr.delta === 0 && pr.why === "over", "über dem Ziel: " + JSON.stringify(pr));
  // Untergrenze: Summe nie unter −600
  X.set(base({ w: ws(0.5), p: { goal: "keep" }, adj: { k: -550, at: d(20), log: [] } })); pr = X.adjProposal(); ok(pr && pr.delta === -50, "Untergrenze: " + JSON.stringify(pr));
  X.set(base({ w: ws(-0.05), p: { height: "160" }, adj: { k: -550, at: d(20), log: [] } })); pr = X.adjProposal(); ok(pr && pr.delta === 0 && pr.why === "floor", "Grundumsatz-Grenze: " + JSON.stringify(pr));
  // Halten: nimmt 0,5 kg/Woche zu → runter
  X.set(base({ w: ws(0.5), p: { goal: "keep" } })); pr = X.adjProposal(); ok(pr && pr.delta < 0, "Halten, nimmt zu: " + JSON.stringify(pr));
  // keine Korrektur bei Essstörung oder unter 18
  X.set(base({ w: ws(-0.05), p: { health: ["ed"] } })); ok(X.adjProposal() === null, "Essstörung");
  X.set(base({ w: ws(-0.05), p: { birth: X.iso(X.addDays(T, -16 * 365)) } })); ok(X.adjProposal() === null, "unter 18");
  // Training beim Abnehmen nur zur Hälfte
  X.set(base({ w: ws(-0.45), p: { days: 4, minutes: 90 } })); const eL = X.energy();
  X.set(base({ w: ws(-0.45), p: { days: 4, minutes: 90, goal: "keep" } })); const eK = X.energy();
  ok(eL.share === 0.5 && eK.share === 1 && eL.need[0] === eK.need[0], "Trainingsanteil: " + eL.share + "/" + eK.share);
  // zügig: ~0,9 % pro Woche
  X.set(base({ w: ws(-0.45), p: { pace: "fast" } })); const r = X.plannedRate();
  ok(r < -0.7 && r > -0.85, "zügig bei ~85 kg: " + r);
}
console.log(fails ? `${fails} Fehler` : `alles ok (${X.MEALS.length} Gerichte, ${X.FOODS.length} Lebensmittel)`);
process.exit(fails ? 1 : 0);
