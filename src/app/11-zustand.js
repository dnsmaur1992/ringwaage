/* ---------- Zustand ---------- */
const DEFAULT_PROFILE = {
  name: "", birth: "", sex: "", height: "", goal: "keep", target: "", pace: "slow",
  sport: "kickboxing", days: 3, minutes: 75, club: 2, clubMin: 90, comp: null,
  work: "sit", steps: "", seasonTips: true, sleepGoal: 8, waterGoal: "", diet: "omni", faith: "none", ramadan: false,
  intol: [], dislike: [], meals: 4, autoPlan: false, cook: [2, 2, 2, 2, 2, 2, 2], leftover: true, nums: true, health: [], done: false,
};
let S = { v: 1, profile: { ...DEFAULT_PROFILE }, weights: [], food: {}, water: {}, sleep: {}, body: [], plan: null, shop: {}, rz: null };
let ui = { tab: "today", day: null, planDay: 0, range: 30, onb: null, sheet: null };

function load() {
  try {
    const raw = localStorage.getItem(LS);
    if (raw) { const o = JSON.parse(raw); if (o && o.profile) S = hydrate(o); }
  } catch (e) { /* leer starten */ }
}
/* Gespeicherte oder importierte Daten prüfen (Security-Review 01.12.2026): Eine Sicherung kann von woanders kommen.
   Alles wird auf die erwarteten Typen, Wertebereiche und Längen gebracht; Unbekanntes fällt weg. So kann eine präparierte
   Datei weder HTML einschleusen noch die App mit kaputten Werten lahmlegen. */
const isDate = (x) => typeof x === "string" && /^\d{4}-\d\d-\d\d$/.test(x);
const cStr = (x, max = 80) => (typeof x === "string" ? x.slice(0, max) : typeof x === "number" && isFinite(x) ? String(x) : "");
const cNum = (x, lo, hi, dflt = null) => { const v = Number(x); return x !== "" && x != null && isFinite(v) && v >= lo && v <= hi ? v : dflt; };
const cKey = (x, keys, dflt) => (typeof x === "string" && Object.prototype.hasOwnProperty.call(keys, x) ? x : dflt);
const cTok = (x, dflt = "") => (typeof x === "string" && /^[a-z0-9_-]{0,20}$/i.test(x) ? x : dflt);
const cNumStr = (x, lo, hi) => { const v = cNum(typeof x === "string" ? x.replace(",", ".") : x, lo, hi); return v == null ? "" : String(v); };
const cArr = (x, max = 5000) => (Array.isArray(x) ? x.slice(0, max) : []);
const cObj = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
const cDays = (o, f) => { const r = {}; for (const [k, v] of Object.entries(cObj(o))) if (isDate(k)) { const c = f(v); if (c != null) r[k] = c; } return r; };
function cFood(f, deep = true) {
  if (!f || typeof f !== "object") return null;
  const o = { n: cStr(f.n, 120), k: cNum(f.k, 0, 20000, 0), p: cNum(f.p, 0, 2000, 0) };
  if (f.kh != null) o.kh = cNum(f.kh, 0, 3000, null);
  if (f.fe != null) o.fe = cNum(f.fe, 0, 2000, null);
  if (f.id != null) o.id = cTok(String(f.id).slice(0, 20), uid());
  if (f.s != null) o.s = cTok(f.s);
  for (const k of ["unit", "ml", "own"]) if (f[k]) o[k] = true;
  if (f.a != null) o.a = cNum(f.a, 0, 100000, 0);
  if (f.cnt != null) o.cnt = cNum(f.cnt, 0, 10000, 1);
  if (f.pn != null) o.pn = cStr(f.pn, 40);
  if (f.c != null) o.c = cStr(f.c, 80);
  if (f.off != null) o.off = String(f.off).replace(/\D/g, "").slice(0, 14);
  if (f.r != null) o.r = cTok(f.r);
  // Herkunft eines Tagebuch-Eintrags (Lebensmittel je 100 g/Stück + Menge), damit sich die Menge später ändern lässt
  if (deep && f.src && typeof f.src === "object") { const s = cFood(f.src, false); if (s) o.src = s; }
  if (Array.isArray(f.por)) o.por = f.por.slice(0, 10).filter((x) => Array.isArray(x)).map(([n, g]) => [cStr(n, 40), cNum(g, 0, 5000, 0)]);
  return cExtra(f, o);
}
/* weitere kurze Felder behalten (true/false, Zahl, Kennung) – Texte darin nur als einfache Kennung */
function cExtra(src, o) {
  for (const [k, v] of Object.entries(src)) {
    if (k in o || !/^[a-z]{1,8}$/i.test(k)) continue;
    if (typeof v === "boolean") o[k] = v; else if (typeof v === "number" && isFinite(v)) o[k] = v; else if (typeof v === "string" && /^[\w-]{0,24}$/.test(v)) o[k] = v;
  }
  return o;
}
function cProfile(q) {
  q = cObj(q); const d = DEFAULT_PROFILE;
  const p = {
    name: cStr(q.name, 40), birth: isDate(q.birth) ? q.birth : "", sex: ["m", "f", "x"].includes(q.sex) ? q.sex : "",
    height: cNumStr(q.height, 100, 250), goal: ["keep", "lose", "gain"].includes(q.goal) ? q.goal : d.goal, target: cNumStr(q.target, 25, 250),
    pace: ["mid", "fast"].includes(q.pace) ? q.pace : "slow", goalAt: isDate(q.goalAt) ? q.goalAt : "", sport: cKey(q.sport, SPORTS, d.sport), days: cNum(q.days, 0, 14, d.days), minutes: cNum(q.minutes, 0, 600, d.minutes),
    club: cNum(q.club, 0, 14, d.club), clubMin: cNum(q.clubMin, 0, 600, d.clubMin), work: ["sit", "stand", "phys"].includes(q.work) ? q.work : d.work,
    steps: ["lt5", "5to8", "8to12", "gt12"].includes(q.steps) ? q.steps : "", seasonTips: q.seasonTips !== false,
    sleepGoal: cNum(q.sleepGoal, 4, 12, d.sleepGoal), waterGoal: cNumStr(q.waterGoal, 1, 6), diet: cKey(q.diet, DIETS, d.diet), faith: cKey(q.faith, FAITH, d.faith),
    ramadan: !!q.ramadan, meals: [3, 4, 5].includes(+q.meals) ? +q.meals : d.meals, autoPlan: !!q.autoPlan, leftover: q.leftover !== false, nums: q.nums !== false,
    done: !!q.done, online: !!q.online, lang: q.lang === "en" || q.lang === "de" ? q.lang : undefined,
    intol: cArr(q.intol, 20).filter((k) => cKey(k, INTOL, null)), dislike: cArr(q.dislike, 40).filter((k) => cKey(k, ING, null)),
    health: cArr(q.health, 20).map((k) => cTok(k, null)).filter(Boolean),
    cook: Array.isArray(q.cook) && q.cook.length === 7 ? q.cook.map((x) => cNum(x, 0, 2, 2)) : d.cook.slice(),
    comp: q.comp && isDate(q.comp.date) ? { date: q.comp.date, wc: cNum(q.comp.wc, 20, 200, null), name: cStr(q.comp.name, 60) } : null,
  };
  if (q.startKg != null) p.startKg = cNum(q.startKg, 25, 250, null);
  if (q.syncP && typeof q.syncP === "object") p.syncP = { birth: isDate(q.syncP.birth) ? q.syncP.birth : "", sex: cTok(q.syncP.sex), height: cNumStr(q.syncP.height, 100, 250), at: cNum(q.syncP.at, 0, 1e14, 0) };
  return p;
}
function cRz(r) {
  if (!r || typeof r !== "object") return null;
  const rg = r.range && isDate(r.range.from) && isDate(r.range.to) && r.range.from <= r.range.to ? { from: r.range.from, to: r.range.to } : null;
  return { at: isDate(r.at) ? r.at : iso(today()), sync: !!r.sync, ...(rg ? { range: rg } : {}), ...(r.ts != null ? { ts: cNum(r.ts, 0, 1e14, 0) } : {}),
    ...(r.how === "sync" || r.how === "file" ? { how: r.how } : {}), ...(r.n != null ? { n: cNum(r.n, 0, 1e5, 0) } : {}), ...(r.nw != null ? { nw: cNum(r.nw, 0, 1e5, 0) } : {}),
    log: cArr(r.log).filter((e) => e && isDate(e.date)).map((e) => ({ date: e.date, minutes: cNum(e.minutes, 0, 600, 0), rpe: cNum(e.rpe, 1, 10, null), type: cTok(e.type), src: cTok(e.src), sport: cTok(e.sport) })),
    comps: cArr(r.comps, 200).filter((c) => c && isDate(c.date)).map((c) => ({ date: c.date, name: cStr(c.name, 60), wc: cNum(c.wc, 20, 200, null), kind: cTok(c.kind, "comp") })) };
}
const cWeek = (days) => (Array.isArray(days) && days.length === 7 ? days.map((d) => cArr(d, 8).filter((x) => x && typeof x === "object").map((x) => cExtra(x, { s: cTok(x.s, "l") }))) : null);
function hydrate(o) {
  o = cObj(o);
  const s = { v: 1 };
  s.profile = cProfile(o.profile);
  s.weights = cArr(o.weights).filter((w) => w && isDate(w.date) && cNum(w.kg, 25, 250) != null).map((w) => ({ date: w.date, kg: +w.kg })).sort((a, b) => a.date.localeCompare(b.date));
  s.food = cDays(o.food, (v) => cArr(v, 60).map(cFood).filter(Boolean));
  s.water = cDays(o.water, (v) => cNum(v, 0, 40, null));
  // vollständig erfasste Tage; alte Sicherungen haben keine – dann gilt kein Tag als vollständig
  s.done = cDays(o.done, (v) => (v && typeof v === "object" ? { at: cNum(v.at, 0, 1e14, 0), ...(v.mod ? { mod: cNum(v.mod, 0, 1e14, 1) } : {}) } : null));
  s.sleep = cDays(o.sleep, (v) => cNum(v, 0, 24, null));
  s.shop = Object.fromEntries(Object.entries(cObj(o.shop)).slice(0, 500).filter(([k]) => k.length < 80).map(([k, v]) => [k, !!v]));
  s.body = cArr(o.body, 1000).filter((b) => b && isDate(b.date)).map((b) => { const e = { date: b.date }; for (const k of ["waist", "hip", "chest", "arm", "thigh", "bf"]) if (b[k] != null) { const v = cNum(b[k], 1, 300, null); if (v != null) e[k] = v; } return e; });
  s.rz = cRz(o.rz);
  s.myfoods = cArr(o.myfoods, 500).map(cFood).filter((f) => f && f.n);
  s.offCache = cArr(o.offCache, 200).map(cFood).filter((f) => f && f.n && f.off);
  s.recipes = cArr(o.recipes, 300).filter((r) => r && typeof r === "object").map((r) => ({ id: cTok(String(r.id || ""), "r" + uid()) || "r" + uid(), n: cStr(r.n, 60), items: cArr(r.items, 40).map(cFood).filter(Boolean) })).filter((r) => r.n && r.items.length);
  s.templates = cArr(o.templates, 50).filter((t) => t && typeof t === "object").map((t) => ({ id: cTok(String(t.id || ""), "t" + uid()) || "t" + uid(), n: cStr(t.n, 60), days: cWeek(t.days) })).filter((t) => t.n && t.days);
  // Ratgeber: gelesene Artikel und erledigte Hinweise (Saison, erstes Wiegen) – nur Schlüssel, nichts anderes
  s.wseen = Object.fromEntries(Object.entries(cObj(o.wseen)).slice(0, 200).filter(([k]) => /^[a-z0-9-]{1,24}$/.test(k)).map(([k, v]) => [k, cNum(v, 0, 1e14, 1)]));
  // automatische Ziel-Korrektur (19-ziel-korrektur.js): Summe in kcal/Tag, letzte Änderung, Verlauf, Hinweis gelesen
  if (o.adj && typeof o.adj === "object") {
    const a = cObj(o.adj), num2 = (x) => cNum(x, -5, 5, null);
    s.adj = { k: cNum(a.k, -600, 500, 0), at: isDate(a.at) ? a.at : "", chk: isDate(a.chk) ? a.chk : "", seen: a.seen !== false,
      log: cArr(a.log, 20).map(cObj).filter((l) => isDate(l.d) && ["data", "trend", "reset"].includes(l.why)).map((l) => ({ d: l.d, why: l.why, dk: cNum(l.dk, -1100, 1100, 0), k: cNum(l.k, -600, 500, 0), obs: num2(l.obs), plan: num2(l.plan), tdee: cNum(l.tdee, 0, 9000, null) })),
      note: a.note && isDate(cObj(a.note).d) && cObj(a.note).why === "over" ? { d: a.note.d, why: "over", avg: cNum(a.note.avg, 0, 9000, 0), obs: num2(a.note.obs), plan: num2(a.note.plan) } : null };
  }
  if (o.syncAt != null) s.syncAt = cNum(o.syncAt, 0, 1e14, 0);
  if (o.copyAt != null) s.copyAt = cNum(o.copyAt, 0, 1e14, 0);
  for (const k of ["backupAt", "backupSnooze"]) if (o[k] != null) s[k] = cNum(o[k], 0, 1e14, 0);
  s.autoTpl = typeof o.autoTpl === "string" ? cTok(o.autoTpl, null) : null;
  const pl = cObj(o.plan), wk = cWeek(pl.days);
  s.plan = wk && isDate(pl.start) ? { start: pl.start, days: wk, made: isDate(pl.made) ? pl.made : pl.start, sig: cStr(pl.sig, 400), ...(pl.custom ? { custom: true } : {}), ...(pl.tpl ? { tpl: cTok(pl.tpl, "") } : {}) } : null;
  return s;
}
let saveWarned = false;
function save() {
  try { localStorage.setItem(LS, JSON.stringify(S)); }
  catch (e) { if (!saveWarned) { saveWarned = true; toast("Speicher voll – bitte eine Sicherung exportieren."); } }
}

/* ---------- Profil-Ableitungen ---------- */
const P = () => S.profile;
function age(p = P()) {
  if (!p.birth) return null;
  const b = parse(p.birth), t = today();
  let a = t.getFullYear() - b.getFullYear();
  if (t.getMonth() < b.getMonth() || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) a--;
  return a;
}
const adult = (p = P()) => { const a = age(p); return a != null && a >= 18; };
const under15 = (p = P()) => { const a = age(p); return a != null && a < 15; };
const hasH = (k, p = P()) => (p.health || []).includes(k);
/* Zahlen (kcal, Eiweiß) nur für Erwachsene, ohne Essstörung und wenn gewünscht */
const showNums = (p = P()) => adult(p) && !hasH("ed", p) && p.nums !== false;
/* ein Defizit nur für Erwachsene, nicht in Schwangerschaft/Stillzeit, nicht bei Essstörung */
const deficitOK = (p = P()) => adult(p) && !hasH("ed", p) && !hasH("preg", p);
const effGoal = (p = P()) => (p.goal === "lose" && !deficitOK(p) ? "keep" : p.goal);
