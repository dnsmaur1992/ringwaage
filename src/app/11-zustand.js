/* ---------- Zustand ---------- */
const DEFAULT_PROFILE = {
  name: "", birth: "", sex: "", height: "", goal: "keep", target: "", pace: "slow",
  sport: "kickboxing", days: 3, minutes: 75, club: 2, clubMin: 90, comp: null,
  work: "sit", sleepGoal: 8, waterGoal: "", diet: "omni", faith: "none", ramadan: false,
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
function hydrate(o) {
  const s = { v: 1, weights: [], food: {}, water: {}, sleep: {}, body: [], plan: null, shop: {}, rz: null, myfoods: [], recipes: [], templates: [], autoTpl: null, ...o };
  for (const k of ["recipes", "templates"]) if (!Array.isArray(s[k])) s[k] = [];
  if (!Array.isArray(s.myfoods)) s.myfoods = [];
  s.profile = { ...DEFAULT_PROFILE, ...(o.profile || {}) };
  s.weights = (Array.isArray(s.weights) ? s.weights : []).filter((w) => w && /^\d{4}-\d\d-\d\d$/.test(w.date) && w.kg >= 25 && w.kg <= 250).sort((a, b) => a.date.localeCompare(b.date));
  for (const k of ["food", "water", "sleep", "shop"]) if (!s[k] || typeof s[k] !== "object" || Array.isArray(s[k])) s[k] = {};
  if (!Array.isArray(s.body)) s.body = [];
  if (!Array.isArray(s.profile.cook) || s.profile.cook.length !== 7) s.profile.cook = [2, 2, 2, 2, 2, 2, 2];
  ["intol", "dislike", "health"].forEach((k) => { if (!Array.isArray(s.profile[k])) s.profile[k] = []; });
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
