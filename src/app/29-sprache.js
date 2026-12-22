/* ----- Englisch: übersetzt die fertig gebaute Oberfläche ----- 
   Die App schreibt alle Texte auf Deutsch. Ist Englisch gewählt, ersetzt ein MutationObserver jeden neuen Text
   (und placeholder/aria-label/title) über das Wörterbuch EN_TXT (src/data/90-englisch.js). Zahlen und Datumsangaben
   werden dabei zu „#“: „Noch 1.200 kcal“ und „Noch 900 kcal“ teilen sich einen Eintrag. Fehlt ein Text, bleibt er
   Deutsch und landet in tr.miss – tests/e2e.py meldet dann, was nachzutragen ist. Lebensmittel- und Gerichtsnamen
   bleiben bewusst Deutsch. Neue Texte: Deutsch schreiben wie immer, Englisch unten in EN_TXT ergänzen. */
const EN = new Map();
(function () {
  for (const line of EN_TXT.split("\n")) { const i = line.indexOf(" => "); if (i > 0) EN.set(line.slice(0, i).trim(), line.slice(i + 4).trim()); }
})();
const DATE_RE = new RegExp(`(?:(?:${[...WDL_.en, ...WD_.en].join("|")}),? )?\\d{1,2} (?:${MON_EN.join("|")})(?: \\d{4})?|\\b(?:${[...WDL_.en, ...WD_.en].join("|")})\\b|\\d+(?:[.,]\\d+)*`, "g");
/* kurze Einheiten-Texte („16 Jahre“, „0 von 2.100 bis 2.200 kcal“, „3 g E · 30 g KH“) Wort für Wort */
const EN_WORDS = { von: "of", bis: "to", "Stück": "pc", Jahre: "years", Jahr: "year", pro: "per", Tag: "day", Tage: "days", Woche: "week", Wochen: "weeks",
  Einheiten: "sessions", Einheit: "session", "Min.": "min", "ca.": "approx.", eigen: "own", Verein: "club", "Eiweiß": "Protein", Fett: "Fat",
  Kohlenhydrate: "Carbs", E: "P", KH: "C", EL: "tbsp", TL: "tsp", Becher: "tub", Scheibe: "slice", Scheiben: "slices", Portion: "serving",
  Glas: "glass", Flasche: "bottle", Dose: "can", Packung: "pack", Riegel: "bar", Handvoll: "handful", "Messlöffel": "scoop", Tasse: "cup",
  Kugel: "scoop", Stange: "stick", Ei: "egg", "Std.": "h", heute: "today", gestern: "yesterday", Mal: "times", Tagen: "days", "Schüssel": "bowl", Teller: "plate", Schale: "bowl", Box: "box", Beutel: "bag", Blatt: "sheet", Bund: "bunch", "Würfel": "cube", Platte: "sheet",
  "Päckchen": "sachet", Prise: "pinch", "Sprühstoß": "spray", Spritzer: "dash", Reihe: "row", "Tüte": "bag", "Spieß": "skewer", "Hälfte": "half", Viertel: "quarter",
  Finger: "fingers", ganz: "whole", Kolben: "cob" };
const EN_NEUTRAL = new Set(["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su", "Ringwaage", "Ringzeit", "Ring", "waage", "kcal", "g", "kg", "cm", "l", "ml", "h", "k", "F", "min", "x", ...MON_EN]);
function trOne(t) {
  if (EN.has(t)) return EN.get(t);
  const nums = [], k = t.replace(DATE_RE, (m) => (nums.push(m), "#"));
  const put = (s) => { let i = 0; return s.replace(/#/g, () => nums[i++] ?? ""); };
  if (nums.length && EN.has(k)) return put(EN.get(k));
  const words = k.match(/[A-Za-zÄÖÜäöüß]+\.?/g) || [];
  const W = (w) => EN_WORDS[w] || (/^[A-ZÄÖÜ]/.test(w) && EN.get(w)) || null;
  if (words.every((w) => EN_NEUTRAL.has(w) || EN_NEUTRAL.has(w.replace(/\.$/, "")) || W(w) || W(w.replace(/\.$/, ""))))
    return put(k.replace(/[A-Za-zÄÖÜäöüß]+\.?/g, (w) => W(w) || (W(w.replace(/\.$/, "")) ? W(w.replace(/\.$/, "")) + "." : w)));
  return null;
}
function tr(s) {
  if (LANG !== "en" || !s) return s;
  const t = s.trim();
  if (!t || !/[A-Za-zÄÖÜäöüß]/.test(t)) return s;
  if (EN_DONE.has(t)) return s;
  let r = trOne(t);
  if (r == null) {
    /* Teile einzeln: „Guten Morgen, Dennis.“ → „Good morning, Dennis.“ */
    const parts = t.split(/( · | – |, |: | \/ )/);
    if (parts.length > 1) {
      let hit = false;
      r = parts.map((p, i) => { if (i % 2) return p; const q = p.trim(), x = q && trOne(q); if (x != null) { hit = true; return p.replace(q, x); } if (/[a-zäöüß]{3}/.test(q) && !EN_DONE.has(q)) tr.miss.add(q); return p; }).join("");
      if (!hit) r = null;
    }
  }
  if (r == null) { tr.miss.add(t); return s; }
  return s.replace(t, r);
}
tr.miss = new Set();
const EN_DONE = new Set(EN.values()); // schon englisch (z. B. ein Attribut, das zweimal durchläuft)
const TR_SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "PRE", "CODE"]);
const TR_DONE = new WeakMap(); // Textknoten → zuletzt gesetzter Text (damit die eigene Änderung nicht noch einmal übersetzt wird)
function trNode(root) {
  if (LANG !== "en" || !root) return;
  if (root.nodeType === 3) { trText(root); return; }
  if (root.nodeType !== 1 || TR_SKIP.has(root.nodeName) || root.closest("[data-notr]")) return;
  trAttrs(root);
  for (const el of root.querySelectorAll("[placeholder],[aria-label],[title]")) trAttrs(el);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) trText(n);
}
function trText(n) {
  if (TR_DONE.get(n) === n.data) return;
  const p = n.parentElement;
  if (p && (TR_SKIP.has(p.nodeName) || p.closest("[data-notr]"))) return;
  const v = tr(n.data);
  TR_DONE.set(n, v);
  if (v !== n.data) n.data = v;
}
function trAttrs(el) { for (const a of ["placeholder", "aria-label", "title"]) { const v = el.getAttribute(a); if (v) { const x = tr(v); if (x !== v) el.setAttribute(a, x); } } }
let trObs = null;
function setLang(l) {
  setLangCore(l);
  document.documentElement.lang = LANG;
  if (LANG === "en" && !trObs) {
    trObs = new MutationObserver((ms) => { for (const m of ms) { if (m.type === "characterData") trText(m.target); else m.addedNodes.forEach(trNode); } });
    trObs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (LANG === "de" && trObs) { trObs.disconnect(); trObs = null; }
}
/* Startsprache: gespeichert, sonst Deutsch wenn das Gerät Deutsch spricht, sonst Englisch */
const langStart = () => P().lang || ((navigator.languages || [navigator.language || ""]).some((x) => /^de\b/i.test(x)) ? "de" : "en");

A.lang = (v) => { P().lang = v === "en" ? "en" : "de"; save(); setLang(P().lang); render(); };
