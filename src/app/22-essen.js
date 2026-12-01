/* ----- Essen ----- */
function viewFood() {
  const d = ui.day || iso(today()), nums = showNums(), e = nums ? energy() : null, list = foodOf(d);
  let h = `<div class="daynav"><button data-act="day" data-v="-1" aria-label="Vortag">‹</button><div style="text-align:center"><b>${d === iso(today()) ? "Heute" : fmtDL(d)}</b>${nums ? `<div class="sub small">${n0(kcalOf(d))} kcal${e ? ` · Ziel ${n0(e.tgt[0])}–${n0(e.tgt[1])}` : ""}${e && e.prot ? ` · ${n0(protOf(d))} g Eiweiß` : ""}</div>` : ""}</div><button data-act="day" data-v="1" aria-label="Folgetag" ${d >= iso(today()) ? "disabled" : ""}>›</button></div>`;
  const slots = P().ramadan ? ["b", "d", "s"] : ["b", "l", "d", "s"];
  for (const s of slots) {
    const items = list.filter((f) => f.s === s || (P().ramadan && s === "d" && f.s === "l"));
    h += `<div class="panel"><div class="row sp"><h2>${slotName(s)}</h2>${nums ? `<span class="mono sub">${n0(items.reduce((a, f) => a + (+f.k || 0), 0))} kcal</span>` : ""}</div>
      ${items.length ? `<ul class="list">${items.map((f) => `<li><div class="grow">${esc(f.n)}${nums && (f.k || f.p) ? `<div class="sub small">${f.k ? n0(f.k) + " kcal" : ""}${f.p ? ` · ${n0(f.p)} g Eiweiß` : ""}</div>` : ""}</div><button class="x" data-act="delFood" data-v="${f.id}" aria-label="Löschen">×</button></li>`).join("")}</ul>` : `<div class="sub small">Noch nichts eingetragen.</div>`}
      <button class="btn sm sec" style="margin-top:10px" data-act="addFood" data-v="${s}">+ Hinzufügen</button></div>`;
  }
  if (!nums) h += `<div class="note">${adult() ? "Du hast „ohne Zahlen“ gewählt" : "Bis 18 zählt Ringwaage keine Kalorien"}: Hier hältst du nur fest, was und wann du isst. Regelmäßig und genug essen ist das Ziel.</div>`;
  return h;
}
function addFoodSheet(slot) {
  const nums = showNums(), d = ui.day || iso(today());
  const recent = [], seen = new Set();
  Object.keys(S.food).sort().reverse().forEach((k) => S.food[k].forEach((f) => { if (!seen.has(f.n) && recent.length < 10) { seen.add(f.n); recent.push(f); } }));
  ensurePlan();
  const di = daysBetween(parse(S.plan.start), parse(d));
  const planned = di >= 0 && di < 7 ? S.plan.days[di].filter((x) => x.id) : [];
  ui.pick = null;
  ui.sheet = {
    kind: "html", title: `${slotName(slot)} hinzufügen`, slot, recent,
    html: `<input id="fS" type="search" placeholder="Suchen: z. B. Banane, Döner, Big Mac, Pils" autocomplete="off" aria-label="Lebensmittel suchen">
    <div id="fPick"></div><div id="fRes" style="margin-top:6px"></div>
    ${planned.length ? `<span class="lab">Aus deinem Plan</span><div class="chips">${planned.map((x) => `<button class="chip" data-act="quickPlan" data-v="${slot}|${x.id}|${di}">${esc(mealOf(x.id).n)}</button>`).join("")}</div>` : ""}
    ${recent.length ? `<span class="lab">Zuletzt gegessen</span><div class="chips">${recent.map((f, i) => `<button class="chip" data-act="quickRecent" data-v="${slot}|${i}">${esc(f.n)}</button>`).join("")}</div>` : ""}
    ${(S.myfoods || []).length ? `<span class="lab">Deine Lebensmittel</span><div class="chips">${S.myfoods.map((f, i) => `<button class="chip" data-act="pickOwn" data-v="${i}">${esc(f.n)}</button>`).join("")}</div>` : ""}
    <details style="margin-top:14px"><summary>Nicht gefunden? Selbst eintragen ▾</summary>
    <label class="lab" for="fN">Was?</label><input id="fN" type="text" placeholder="z. B. Mamas Linsensuppe" maxlength="80">
    ${nums ? `<div class="two"><div><label class="lab" for="fK">kcal (ca.)</label><input id="fK" type="text" inputmode="numeric" placeholder="450"></div><div><label class="lab" for="fP">Eiweiß g</label><input id="fP" type="text" inputmode="numeric" placeholder="25"></div></div>` : ""}
    <label class="row small sub" style="margin-top:10px"><input id="fSave" type="checkbox" style="width:20px;height:20px;accent-color:var(--ice)"> Als eigenes Lebensmittel merken (pro Portion)</label>
    <button class="btn full" style="margin-top:12px" data-act="saveFood" data-v="${slot}">Speichern</button></details>`,
  };
  render();
  setTimeout(() => { const el = document.getElementById("fS"); if (el) el.focus(); }, 50);
}
let lastHits = [];
function foodResults() {
  const el = document.getElementById("fRes"), q = (document.getElementById("fS") || {}).value || "";
  if (!el) return;
  lastHits = foodSearch(q, S.myfoods || []);
  const nums = showNums();
  el.innerHTML = !q.trim() ? "" : lastHits.length ? `<ul class="list">${lastHits.map((f, i) => `<li data-act="pickFood" data-v="${i}" style="cursor:pointer"><div class="grow"><div>${esc(f.n)}</div><div class="sub small">${f.own != null ? "Eigenes" : esc(f.c)}${nums ? ` · ${f.unit ? `${n0(f.k)} kcal pro Stück` : `${n0(f.k)} kcal / 100 ${f.ml ? "ml" : "g"}`}` : ""}</div></div><span class="sub">›</span></li>`).join("")}</ul>` : `<div class="sub small">Nichts gefunden – unten „Selbst eintragen“.</div>`;
}
/* gewählte Zutat: Menge (g/ml oder Stück) mit Portions-Knöpfen und Live-Vorschau */
function showPick(f) {
  ui.pick = f;
  const el = document.getElementById("fPick"), nums = showNums();
  const unit = f.unit ? "Stück" : f.ml ? "ml" : "g", start = f.unit ? 1 : f.por.length ? f.por[0][1] : 100;
  el.innerHTML = `<div class="panel gold" style="margin:10px 0"><div class="row sp"><b>${esc(f.n)}</b><button class="x" data-act="unpick" aria-label="Andere Auswahl">×</button></div>
    <div class="row" style="margin-top:8px"><input id="fAmt" type="text" inputmode="decimal" value="${nf(start, start % 1 ? 1 : 0)}" style="max-width:120px" aria-label="Menge"><span class="sub">${unit}</span><div class="grow"></div><div id="fPrev" class="mono"></div></div>
    <div class="chips" style="margin-top:8px">${f.unit ? [0.5, 1, 2, 3].map((n) => `<button class="chip" data-act="por" data-v="${n}">${nf(n, n % 1 ? 1 : 0)} ×</button>`).join("") : f.por.map(([n, g]) => `<button class="chip" data-act="por" data-v="${g}">${esc(n)}${/\(/.test(n) ? "" : ` (${g} ${unit})`}</button>`).join("") + `<button class="chip" data-act="por" data-v="100">100 ${unit}</button>`}</div>
    ${f.est ? `<div class="note">Eiweiß teils geschätzt – die Angabe auf deiner Packung hat Vorrang.</div>` : ""}
    <button class="btn full" style="margin-top:10px" data-act="addPicked">Hinzufügen</button></div>`;
  document.getElementById("fRes").innerHTML = "";
  pickPreview();
  if (!nums) document.getElementById("fPrev").textContent = "";
}
function pickCalc() {
  const f = ui.pick, a = num((document.getElementById("fAmt") || {}).value);
  if (!f || !(a > 0)) return null;
  const m = f.unit ? a : a / 100;
  return { a, k: Math.round(f.k * m), p: Math.round(f.p * m * 10) / 10 };
}
function pickPreview() { const el = document.getElementById("fPrev"), c = pickCalc(); if (el && showNums()) el.textContent = c ? `${n0(c.k)} kcal · ${nf(c.p, c.p < 10 ? 1 : 0)} g Eiweiß` : ""; }

/* Aktionen */
A.day = (v, t, a) => {
  const d = addDays(parse(ui.day || t), +v); if (d <= today()) { ui.day = iso(d); render(); }
};
A.addFood = (v, t, a) => {
  addFoodSheet(v);
};
A.saveFood = (v, t, a) => {
  const n = (document.getElementById("fN").value || "").trim();
  if (!n) return toast("Bitte eintragen, was du gegessen hast.");
  const k = document.getElementById("fK"), p = document.getElementById("fP");
  const item = { s: v, n: n.slice(0, 80), k: k ? Math.max(0, Math.min(5000, Math.round(num(k.value) || 0))) : 0, p: p ? Math.max(0, Math.min(400, Math.round(num(p.value) || 0))) : 0 };
  addFood(ui.day || t, item);
  if (document.getElementById("fSave").checked) { S.myfoods = (S.myfoods || []).filter((f) => f.n !== item.n); S.myfoods.push({ n: item.n, k: item.k, p: item.p, unit: true, por: [["Portion", 1]], c: "Eigenes" }); save(); }
  ui.sheet = null; render();
};
A.pickFood = (v, t, a) => {
  showPick(lastHits[+v]);
};
A.pickOwn = (v, t, a) => {
  const f = S.myfoods[+v]; showPick({ ...f, own: +v });
};
A.unpick = (v, t, a) => {
  ui.pick = null; document.getElementById("fPick").innerHTML = ""; foodResults();
};
A.por = (v, t, a) => {
  const el = document.getElementById("fAmt"); el.value = nf(+v, +v % 1 ? 1 : 0); pickPreview();
};
A.addPicked = (v, t, a) => {
  const f = ui.pick, c = pickCalc();
  if (!f || !c) return toast("Bitte eine Menge eingeben.");
  const unit = f.unit ? (c.a === 1 ? "" : `${nf(c.a, c.a % 1 ? 1 : 0)} × `) : "";
  const label = f.unit ? `${unit}${f.n}` : `${f.n} (${nf(c.a, c.a % 1 ? 1 : 0)} ${f.ml ? "ml" : "g"})`;
  addFood(ui.day || t, { s: ui.sheet.slot, n: label.slice(0, 80), k: showNums() ? c.k : 0, p: showNums() ? Math.round(c.p) : 0 });
  ui.sheet = null; ui.pick = null; toast("Eingetragen"); render();
};
A.quickRecent = (v, t, a) => {
  const [s, i] = v.split("|"), f = ui.sheet.recent[+i]; addFood(ui.day || t, { s, n: f.n, k: f.k || 0, p: f.p || 0 }); ui.sheet = null; render();
};
A.quickPlan = (v, t, a) => {
  const [s, id, di] = v.split("|"), m = mealOf(id), f = dayFactor(S.plan.days[+di]); addFood(ui.day || t, { s, n: m.n, k: showNums() ? Math.round(baseKcal(m) * f) : 0, p: showNums() ? Math.round(baseProt(m) * f) : 0 }); ui.sheet = null; render();
};
A.delFood = (v, t, a) => {
  const d = ui.day || t; S.food[d] = foodOf(d).filter((f) => f.id !== v); if (!S.food[d].length) delete S.food[d]; save(); render();
};
