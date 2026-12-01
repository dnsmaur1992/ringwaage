/* ---------- Eigene Gerichte, Zutaten-Korb, Plan-Felder, Wochenvorlagen ---------- */
/* Zutat (Schnappschuss aus der Lebensmittel-Liste, damit spätere Listen-Änderungen alte Gerichte nicht verändern):
   { n, k, p, unit, ml, a }  – k/p je 100 g bzw. 100 ml, bei unit je Stück; a = Menge (g/ml oder Stückzahl)
   Gericht: { id, n, items: [Zutat] }  in S.recipes
   Plan-Feld: { s, id } Gericht aus der App · { s, r } eigenes Gericht · { s, empty: true } leer · rest: Reste vom Vortag */
/* a = Gramm/ml (bzw. Stückzahl bei unit); cnt + pn = wie eingegeben, z. B. 5 „Stück“ (nur für die Anzeige) */
const itemOf = (f, a, cnt, pn) => ({ n: f.n, k: f.k, p: f.p, kh: f.kh, fe: f.fe, unit: !!f.unit, ml: !!f.ml, a, ...(pn ? { cnt, pn } : {}) });
const itemMul = (it) => (it.unit ? it.a : it.a / 100);
const itemK = (it) => it.k * itemMul(it);
const itemP = (it) => it.p * itemMul(it);
const itemKH = (it) => (it.kh == null ? null : it.kh * itemMul(it));
const itemFe = (it) => (it.fe == null ? null : it.fe * itemMul(it));
/* Nährstoffe einer Zutat bzw. Summe mehrerer Zutaten (null, wenn eine Angabe fehlt) */
const itemMac = (it) => ({ k: itemK(it), p: itemP(it), kh: itemKH(it), fe: itemFe(it) });
const sumMac = (list) => list.reduce((a, m) => ({ k: a.k + m.k, p: a.p + m.p, kh: a.kh == null || m.kh == null ? null : a.kh + m.kh, fe: a.fe == null || m.fe == null ? null : a.fe + m.fe }), { k: 0, p: 0, kh: 0, fe: 0 });
const fmtAmt = (a) => nf(a, a % 1 ? 1 : 0);
/* „Körniger Frischkäse (200 g)“ bzw. „5 × Maiswaffel“ */
const itemLabel = (it) => (it.unit ? `${it.a === 1 ? "" : fmtAmt(it.a) + " × "}${it.n}` : it.pn ? `${fmtAmt(it.cnt)} × ${it.n}${/^Stück/.test(it.pn) ? "" : ` (${it.pn})`}` : `${it.n} (${fmtAmt(it.a)} ${it.ml ? "ml" : "g"})`);
const recipeOf = (id) => (S.recipes || []).find((r) => r.id === id);
const recipeK = (r) => r.items.reduce((a, it) => a + itemK(it), 0);
const recipeP = (r) => r.items.reduce((a, it) => a + itemP(it), 0);
const recipeMac = (r) => sumMac(r.items.map(itemMac));
/* eigene Gerichte erscheinen in der Suche wie ein Markenartikel: 1 Portion = das ganze Gericht */
const recipeFoods = () => (S.recipes || []).map((r) => ({ n: r.n, k: Math.round(recipeK(r)), p: Math.round(recipeP(r)), kh: recipeMac(r).kh, fe: recipeMac(r).fe, unit: true, por: [["Portion", 1]], c: "Eigenes Gericht", rid: r.id }));
/* neues Gericht speichern oder – mit id – ein vorhandenes ändern (Plan-Felder mit dieser id zeigen dann die neue Fassung) */
function saveRecipe(name, items, id) {
  const n = String(name || "").trim().slice(0, 60);
  if (!n || !items.length) return null;
  const r = { id: id || "r" + uid(), n, items: items.map((it) => ({ ...it })) };
  S.recipes = (S.recipes || []).filter((x) => x.id !== r.id && x.n !== n);
  S.recipes.push(r); save();
  return r;
}

/* Ein Plan-Feld lesbar machen: Name, kcal, Eiweiß, Zubereitung, Zutatenliste (f = Portionsfaktor für App-Gerichte) */
function slotInfo(x, f = 1) {
  if (x.r) {
    const r = recipeOf(x.r);
    if (!r) return null;
    const mc = recipeMac(r);
    return { own: true, n: r.n, k: mc.k, p: mc.p, kh: mc.kh, fe: mc.fe, z: null, ing: r.items.map((it) => (it.unit || it.pn ? itemLabel(it) : `${fmtAmt(it.a)} ${it.ml ? "ml" : "g"} ${it.n}`)), h: "" };
  }
  if (!x.id) return null;
  const m = mealOf(x.id);
  return { own: false, n: m.n, k: baseKcal(m) * f, p: baseProt(m) * f, kh: baseKH(m) * f, fe: baseFe(m) * f, z: m.z, ing: m.i.map(([k, g]) => `${amount(k, g * f)} ${ingName(k)}`), h: m.h || "" };
}
/* Wochenvorlagen: S.templates [{ id, n, days }], S.autoTpl = id → jede neue Woche damit starten */
function saveTemplate(name) {
  const n = String(name || "").trim().slice(0, 40);
  if (!n) return false;
  S.templates = (S.templates || []).filter((t) => t.n !== n);
  S.templates.push({ id: "t" + uid(), n, days: JSON.parse(JSON.stringify(S.plan.days)) });
  save(); return true;
}
function loadTemplate(id, start = S.plan.start) {
  const t = (S.templates || []).find((x) => x.id === id);
  if (!t) return false;
  S.plan = { start, days: JSON.parse(JSON.stringify(t.days)), made: iso(today()), sig: planSig(), custom: true, tpl: t.id };
  save(); return true;
}
function emptyWeek(start = S.plan.start) {
  const slots = slotsFor();
  S.plan = { start, days: Array.from({ length: 7 }, () => slots.map((s) => ({ s, empty: true }))), made: iso(today()), sig: planSig(), custom: true };
  save();
}
