/* ---------- Ratgeber: Logik ohne Oberfläche (Node-testbar) ----------
   Füllt die Platzhalter der Artikel passend zu Ernährungsform, Glaube und Unverträglichkeiten, wählt die „Für dich“-Kästen
   und schlägt passende Artikel vor. Texte stehen in src/data/30-wissen.js. */
const wLang = () => (typeof LANG !== "undefined" && LANG === "en" ? "en" : "de");
/* Primal ohne Milcheiweiß ist praktisch Paleo */
const wDiet = (p = P()) => (p.diet === "primal" && (p.intol || []).includes("dairy") ? "paleo" : p.diet);
function fdOn(k, p = P()) {
  const d = wDiet(p), it = p.intol || [], a = age(p);
  switch (k) {
    case "vegan": case "veg": case "pesc": case "paleo": case "primal": return d === k;
    case "nofish": return it.includes("fish") && d !== "veg" && d !== "vegan";
    case "lactose": return it.includes("lactose");
    case "dairy": return it.includes("dairy") && d !== "vegan" && d !== "paleo";
    case "gluten": return it.includes("gluten");
    case "gel": return ["halal", "kosher", "nopork", "hindu"].includes(p.faith) && d !== "vegan";
    case "hindu": return p.faith === "hindu";
    case "ramadan": return !!p.ramadan;
    case "kidney": return (p.health || []).includes("kidney");
    case "young": return a != null && a < 18;
  }
  return false;
}
/* Beispiel-Lebensmittel, die zur Einstellung passen */
function wItems(keys, p = P(), L = wLang()) {
  const no = blocked(p), it = p.intol || [], li = L === "en" ? 1 : 0;
  if (it.includes("gluten")) no.add("seitan");
  const out = [];
  for (const k of keys) {
    const f = WF[k]; if (!f) continue;
    const tags = f[2];
    if ((tags.includes("vegonly") && !no.has("dairy")) || (tags.includes("nofishonly") && !no.has("fish")) || tags.some((t) => no.has(t))) continue;
    let n = f[li];
    if (it.includes("gluten") && tags.includes("gluten") && f[4]) n = f[4][li];
    if (it.includes("lactose") && f[3] === 1) n += L === "en" ? " (lactose-free)" : " (laktosefrei)";
    if (k === "meat" && (p.faith === "halal" || p.faith === "kosher")) n += L === "en" ? (p.faith === "halal" ? " (halal)" : " (kosher)") : p.faith === "halal" ? " (halal)" : " (koscher)";
    out.push(n);
  }
  return out;
}
function wJoin(list, L = wLang(), or = false) {
  if (!list.length) return L === "en" ? "whatever suits you" : "was zu dir passt";
  const c = L === "en" ? (or ? " or " : " and ") : or ? " oder " : " und ";
  return list.length === 1 ? list[0] : list.slice(0, -1).join(", ") + c + list[list.length - 1];
}
function wList(name, p = P(), L = wLang()) {
  if (name === "PROT") {
    const keys = (WPROT[wDiet(p)] || WPROT.omni).slice();
    if (p.faith === "hindu" && !keys.includes("paneer")) keys.splice(1, 0, "paneer");
    return wJoin(wItems(keys, p, L).slice(0, 7), L);
  }
  return wJoin(wItems(WLISTS[name] || [], p, L).slice(0, name === "STOCK" ? 8 : 6), L, name === "SNACK");
}
const wFill = (txt, p = P(), L = wLang()) => txt.replace(/\{([A-Z0-9]+)\}/g, (m, n) => wList(n, p, L));
const wArt = (k) => WISSEN.find((w) => w.k === k);
const wWords = (w) => (w.de.secs.map((s) => s.join(" ")).join(" ") + " " + w.de.you).split(/\s+/).length;
const wMin = (w) => Math.max(1, Math.round(wWords(w) / 180));
/* bei Essstörung keine Artikel über Kalorien, Abnehmen und Gewichtmachen */
const W_ED_HIDE = ["kalorien", "bedarf", "neat", "schritte", "abnehmen", "turnier"];
const wVisible = (w, p = P()) => !((p.health || []).includes("ed") && W_ED_HIDE.includes(w.k));
const wSeen = (k) => !!(S.wseen && S.wseen[k]);
function wMark(k) { if (!S.wseen) S.wseen = {}; S.wseen[k] = Date.now(); }
/* Saison-Hinweis: Anfang Oktober Vitamin D, Anfang Juni Hitze – jeweils die ersten 14 Tage, bis gelesen oder ausgeblendet */
function wSeason(d = today()) {
  const m = d.getMonth(), day = d.getDate(), y = d.getFullYear();
  if (day > 14 || (m !== 9 && m !== 5)) return null;
  return m === 9 ? { key: `s${y}h`, k: "saison", t: "Herbst: Zeit für Vitamin D?" } : { key: `s${y}s`, k: "saison", t: "Sommer: Sonne, Hitze und Trinken" };
}
/* was gerade zu dir passt (höchstens vier, Ungelesenes zuerst) */
function wRecommend(p = P()) {
  const r = [], add = (k) => { if (!r.includes(k)) r.push(k); }, d = wDiet(p), m = today().getMonth();
  if (p.ramadan) add("fasten");
  if (d === "paleo" || d === "primal") add("paleo");
  const cp = typeof classPath === "function" ? classPath() : null;
  if (cp && cp.days <= 56) add("turnier");
  if ((S.weights || []).length <= 3) add("wiegen");
  if (m >= 9 || m <= 2 || (m >= 5 && m <= 7)) add("saison");
  if (d === "vegan" || d === "veg") add("eiweiss");
  if (effGoal(p) === "lose") { add("kalorien"); add("abnehmen"); add("neat"); }
  if (!wSeen("r-bedarf")) add("bedarf");
  const vis = r.map(wArt).filter((w) => w && wVisible(w, p));
  return [...vis.filter((w) => !wSeen("r-" + w.k)), ...vis.filter((w) => wSeen("r-" + w.k))].slice(0, 4);
}
