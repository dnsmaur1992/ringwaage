/* ----- Essen ----- */
function viewFood() {
  const d = ui.day || iso(today()), nums = showNums(), e = nums ? energy(P(), d) : null, list = foodOf(d), mc = macrosOf(d);
  let h = `<div class="wknav"><button class="x" data-act="day" data-v="-1" aria-label="Vortag">‹</button><div class="wkt"><b>${d === iso(today()) ? "Heute" : fmtDL(d)}</b>${nums ? `<small>${n0(mc.k)} kcal${e ? ` von ${n0(e.tgt[0])}–${n0(e.tgt[1])}` : ""}</small>` : ""}</div><button class="x" data-act="day" data-v="1" aria-label="Folgetag" ${d >= iso(today()) ? "disabled" : ""}>›</button></div>`;
  // vergangener Tag mit Einträgen: freiwillig als vollständig erfasst markieren (zählt für die Bedarfs-Schätzung im Verlauf)
  if (d < iso(today()) && list.length) {
    const dn = isDone(d), mod = dn && S.done[d].mod;
    h += `<button type="button" class="donebox ${dn ? "on" : ""}" data-act="dayDone" aria-pressed="${dn}"><span class="tick" aria-hidden="true">${dn ? "✓" : ""}</span><span class="grow"><b>Tag vollständig erfasst</b><small>${dn ? (mod ? "Nach dem Abhaken geändert – zählt weiter als vollständig." : "Zählt für die Bedarfs-Schätzung im Verlauf.") : "Alles gegessen eingetragen? Dann abhaken – freiwillig."}</small></span></button>`;
  }
  if (nums && list.length) h += macroPanel(mc, e);
  const slots = P().ramadan ? ["b", "d", "s"] : ["b", "l", "d", "s"];
  for (const s of slots) {
    const items = list.filter((f) => f.s === s || (P().ramadan && s === "d" && f.s === "l"));
    h += `<div class="panel"><div class="row sp"><h2>${slotName(s)}</h2>${nums ? `<span class="mono sub">${n0(items.reduce((a, f) => a + (+f.k || 0), 0))} kcal</span>` : ""}</div>
      ${items.length ? `<ul class="list">${items.map((f) => `<li><button type="button" class="grow fedit" data-act="editFood" data-v="${f.id}" aria-label="Menge ändern: ${esc(f.n)}">${esc(f.n)}${nums && (f.k || f.p) ? `<div class="sub small">${f.k ? n0(f.k) + " kcal" : ""}${macroTxt(f) ? " · " + macroTxt(f) : ""}</div>` : ""}<span class="fedit-hint" aria-hidden="true">✎</span></button><button class="x" data-act="delFood" data-v="${f.id}" aria-label="Löschen">×</button></li>`).join("")}</ul>` : `<div class="sub small">Noch nichts eingetragen.</div>`}
      <button class="btn sm sec" style="margin-top:10px" data-act="addFood" data-v="${s}">+ Hinzufügen</button></div>`;
  }
  if (!nums) h += `<div class="note">${adult() ? "Du hast „ohne Zahlen“ gewählt" : "Bis 18 zählt Ringwaage keine Kalorien"}: Hier hältst du nur fest, was und wann du isst. Regelmäßig und genug essen ist das Ziel.</div>`;
  return h;
}
/* Nährstoffübersicht eines Tages: Eiweiß, Kohlenhydrate, Fett mit Zielbereich; Anteil an den kcal */
function macroPanel(mc, e) {
  const rows = [["Eiweiß", mc.p, e && e.prot, "var(--sea)"], ["Kohlenhydrate", mc.kh, e && e.carb, "var(--ice)"], ["Fett", mc.fe, e && e.fat, "var(--ember)"]];
  const kc = mc.p * 4 + mc.kh * 4 + mc.fe * 9 || 1;
  return `<div class="panel"><h2>Nährstoffe</h2>${rows.map(([l, v, g, c]) => { const max = g ? g[1] * 1.15 : v || 1; return `<div class="mac"><div class="row sp small"><span>${l}</span><span class="mono">${n0(v)}${g ? ` / ${n0(g[0])}–${n0(g[1])}` : ""} g</span></div><div class="mbar">${g ? `<span class="zone" style="left:${((g[0] / max) * 100).toFixed(1)}%;width:${(((g[1] - g[0]) / max) * 100).toFixed(1)}%"></span>` : ""}<i style="width:${Math.min(100, (v / max) * 100).toFixed(1)}%;background:${c}"></i></div></div>`; }).join("")}
    <div class="split"><i style="width:${((mc.p * 4) / kc * 100).toFixed(1)}%;background:var(--sea)"></i><i style="width:${((mc.kh * 4) / kc * 100).toFixed(1)}%;background:var(--ice)"></i><i style="width:${((mc.fe * 9) / kc * 100).toFixed(1)}%;background:var(--ember)"></i></div>
    <div class="legend"><span><i style="background:var(--sea)"></i>Eiweiß ${n0((mc.p * 400) / kc)} %</span><span><i style="background:var(--ice)"></i>Kohlenhydrate ${n0((mc.kh * 400) / kc)} %</span><span><i style="background:var(--ember)"></i>Fett ${n0((mc.fe * 900) / kc)} %</span></div>
    ${mc.miss ? `<div class="note">${mc.miss} ältere ${mc.miss === 1 ? "Eintrag hat" : "Einträge haben"} keine Angaben zu Kohlenhydraten und Fett.</div>` : ""}</div>`;
}
/* Auswahl-Dialog für Essen – zwei Einsätze:
   ctx.kind "food": Mahlzeit eintragen (ctx.slot) · ctx.kind "plan": Feld im Wochenplan selbst belegen (ctx.di, ctx.j)
   Zutaten lassen sich mit Menge in einem Korb sammeln (ui.basket) und als eigenes Gericht speichern. */
function addFoodSheet(slot) { openPicker({ kind: "food", slot }); }
function openPicker(ctx) {
  const nums = showNums(), d = ui.day || iso(today()), food = ctx.kind === "food";
  const edit = ctx.kind === "recipe", er = edit ? recipeOf(ctx.rid) : null;
  ui.pick = null; ui.basket = er ? er.items.map((it) => ({ ...it })) : []; ui.bName = er ? er.n : ""; ui.scanCode = null;
  let extra = "";
  if (food) {
    const recent = [], seen = new Set();
    Object.keys(S.food).sort().reverse().forEach((k) => S.food[k].forEach((f) => { if (!seen.has(f.n) && recent.length < 10) { seen.add(f.n); recent.push(f); } }));
    ensurePlan();
    const di = daysBetween(parse(S.plan.start), parse(d));
    const planned = di >= 0 && di < 7 ? S.plan.days[di].map((x, j) => [x, j]).filter(([x]) => slotInfo(x)) : [];
    ctx.recent = recent;
    extra = `${planned.length ? `<span class="lab">Aus deinem Plan</span><div class="chips">${planned.map(([x, j]) => `<button class="chip" data-act="quickPlan" data-v="${di}|${j}">${esc(slotInfo(x).n)}</button>`).join("")}</div>` : ""}
    ${recent.length ? `<span class="lab">Zuletzt gegessen</span><div class="chips">${recent.map((f, i) => `<button class="chip" data-act="quickRecent" data-v="${i}">${esc(f.n)}</button>`).join("")}</div>` : ""}`;
  }
  const recs = S.recipes || [];
  const recChips = recs.length ? `<span class="lab">Deine Gerichte</span><div class="chips">${recs.map((r) => `<button class="chip" data-act="${food ? "logRecipe" : "setOwn"}" data-v="${r.id}">${esc(r.n)}${nums ? ` · ${n0(recipeK(r))} kcal` : ""}</button>`).join("")}</div>` : "";
  ui.sheet = {
    kind: "html", ctx, slot: ctx.slot,
    title: edit ? "Gericht bearbeiten" : food ? `${slotName(ctx.slot)} hinzufügen` : `${slotName(S.plan.days[ctx.di][ctx.j].s)} am ${WDL[ctx.di]}`,
    html: `${food || edit ? "" : recChips + `<span class="lab">${recs.length ? "Oder neues Gericht zusammenstellen" : "Gericht aus Zutaten zusammenstellen"}</span>`}${edit ? `<div class="sub small">Mengen ändern, Zutaten entfernen oder weitere suchen und hinzufügen.</div>` : ""}
    <div class="row"><input id="fS" type="search" placeholder="Suchen: z. B. Frischkäse, Maiswaffel" autocomplete="off" aria-label="Lebensmittel suchen">${onlineOn() ? `<button class="btn sec" data-act="scan" aria-label="Barcode scannen" title="Barcode scannen">${SCAN_ICO}</button>` : ""}</div>
    <div id="scanBox"></div><div id="fPick"></div><div id="fRes" style="margin-top:6px"></div><div id="fOnline"></div><div id="fBasket"></div>
    ${food ? recChips + extra + `
    <details style="margin-top:14px"><summary>Nicht gefunden? Freies Lebensmittel eintragen ▾</summary>
    <label class="lab" for="fN">Was?</label><input id="fN" type="text" placeholder="z. B. Mamas Linsensuppe" maxlength="80">
    ${nums ? `<div class="two"><div><label class="lab" for="fK">kcal</label><input id="fK" type="text" inputmode="decimal" placeholder="leer = aus Nährstoffen"></div><div><label class="lab" for="fP">Eiweiß g</label><input id="fP" type="text" inputmode="decimal" placeholder="0"></div><div><label class="lab" for="fKH">Kohlenhydrate g</label><input id="fKH" type="text" inputmode="decimal" placeholder="0"></div><div><label class="lab" for="fF">Fett g</label><input id="fF" type="text" inputmode="decimal" placeholder="0"></div></div><div class="sub small" id="fCalc" style="margin-top:6px">Werte für die Menge, die du gegessen hast. Ohne kcal rechnet Ringwaage sie aus Eiweiß × 4 + Kohlenhydrate × 4 + Fett × 9.</div>` : ""}
    <label class="row small sub" style="margin-top:10px"><input id="fSave" type="checkbox" style="width:20px;height:20px;accent-color:var(--ice)"> Als eigenes Lebensmittel merken (pro Portion)</label>
    <button class="btn full" style="margin-top:12px" data-act="saveFood" data-v="${ctx.slot}">Speichern</button></details>` : ""}`,
  };
  render(); renderBasket();
}
let lastHits = [];
function foodResults() {
  const el = document.getElementById("fRes"), q = (document.getElementById("fS") || {}).value || "";
  if (!el) return;
  lastHits = foodSearch(q, [...recipeFoods(), ...(S.myfoods || []), ...(S.offCache || [])]);
  const nums = showNums();
  el.innerHTML = !q.trim() ? "" : lastHits.length ? `<ul class="list">${lastHits.map((f, i) => `<li data-act="pickFood" data-v="${i}" style="cursor:pointer"><div class="grow"><div>${esc(f.n)}</div><div class="sub small">${f.own != null ? esc(f.c || "Eigenes") : esc(f.c)}${nums ? ` · ${f.unit ? `${n0(f.k)} kcal pro ${f.rid ? "Gericht" : "Stück"}` : `${n0(f.k)} kcal / 100 ${f.ml ? "ml" : "g"}`}` : ""}</div></div><span class="sub">›</span></li>`).join("")}</ul>` : `<div class="sub small">Nichts gefunden${ui.sheet.ctx.kind === "food" ? " – unten frei eintragen" : ""}.</div>`;
  if (q.trim().length >= 3) el.innerHTML += onlineOn() ? `<button class="btn sm sec" style="margin-top:8px" data-act="offSearch">Online suchen (Open Food Facts)</button>` : `<div class="sub small" style="margin-top:8px">Mehr Produkte und Barcode-Scan: Online-Suche unter Profil einschalten.</div>`;
  const on = document.getElementById("fOnline"); if (on) on.innerHTML = "";
}
/* gewählte Zutat: Menge (g/ml oder Stück) mit Portions-Knöpfen und Live-Vorschau */
function showPick(f) {
  ui.pick = f;
  const el = document.getElementById("fPick"), food = ui.sheet.ctx.kind === "food", g = f.ml ? "ml" : "g";
  // Pulver (Proteinshakes) werden in Gramm angegeben: Start mit der Portion in g, Einheit „g“
  const grams = /^Proteinshakes/.test(f.c || "");
  // Einheit: Stück-Artikel zählen; sonst Gramm/ml oder eine Portion der Liste („Stück“, „Scheibe“ …) mit Anzahl
  const unitSel = f.unit ? `<span class="sub">${f.rid ? "Portion" : "Stück"}</span>`
    : `<select id="fUnit" style="max-width:190px" aria-label="Einheit"><option value="g">${g}</option>${f.por.map(([n, w], i) => `<option value="${i}" ${i === 0 && !grams ? "selected" : ""}>${esc(n)}${/\(/.test(n) ? "" : ` (${fmtAmt(w)} ${g})`}</option>`).join("")}</select>`;
  const start = f.unit ? 1 : grams ? f.por[0][1] : f.por.length ? 1 : 100;
  const chips = f.unit ? [0.5, 1, 2, 3, 5].map((n) => `<button class="chip" data-act="por" data-v="u|${n}">${fmtAmt(n)} ×</button>`).join("")
    : f.por.map(([n], i) => `<button class="chip" data-act="por" data-v="${i}|1">1 ${esc(n)}</button>`).join("") + [50, 100, 200].map((n) => `<button class="chip" data-act="por" data-v="g|${n}">${n} ${g}</button>`).join("");
  el.innerHTML = `<div class="panel gold" style="margin:10px 0"><div class="row sp"><b>${esc(f.n)}</b><button class="x" data-act="unpick" aria-label="Andere Auswahl">×</button></div>
    <div class="row wrap" style="margin-top:8px"><input id="fAmt" type="text" inputmode="decimal" value="${fmtAmt(start)}" style="max-width:90px" aria-label="Menge">${unitSel}<div class="grow"></div><div id="fPrev" class="mono"></div></div>
    <div class="chips" style="margin-top:8px">${chips}</div>
    ${f.est ? `<div class="note">Eiweiß teils geschätzt – die Angabe auf deiner Packung hat Vorrang.</div>` : ""}
    <div class="acts">${food ? `<button class="btn" data-act="addPicked">Eintragen</button>` : ""}<button class="btn ${food ? "sec" : ""}" data-act="addBasket">+ ${food ? "Weitere Zutat" : "Zum Gericht"}</button></div></div>`;
  document.getElementById("fRes").innerHTML = "";
  pickPreview();
}
function pickCalc() {
  const f = ui.pick, a = num((document.getElementById("fAmt") || {}).value), u = (document.getElementById("fUnit") || {}).value;
  if (!f || !(a > 0) || a > 5000) return null;
  let it;
  if (f.unit || u == null || u === "g") it = itemOf(f, a);
  else { const [pn, w] = f.por[+u]; it = itemOf(f, a * w, a, pn); }
  return { a, it, k: Math.round(itemK(it)), p: r1(itemP(it)), mac: itemMac(it) };
}
function pickPreview() { const el = document.getElementById("fPrev"), c = pickCalc(); if (el && showNums()) el.textContent = c ? `${n0(c.k)} kcal · ${macroTxt(c.mac)}` : ""; }
/* der Korb: gesammelte Zutaten mit Summe; je nach Einsatz eintragen (+ optional als Gericht merken) oder als Gericht in den Plan setzen */
function renderBasket() {
  const el = document.getElementById("fBasket");
  if (!el || !ui.sheet) return;
  const b = ui.basket || [], nums = showNums(), kind = ui.sheet.ctx.kind, food = kind === "food";
  if (!b.length) { el.innerHTML = food ? "" : `<div class="sub small" style="margin-top:8px">Zutaten suchen, Menge wählen, „+ Zum Gericht“ – so entsteht dein eigenes Gericht.</div>`; return; }
  const sm = sumMac(b.map(itemMac)), K = sm.k;
  const unitOf = (it) => (it.unit ? "×" : it.pn ? it.pn.replace(/ \(.*\)/, "") : it.ml ? "ml" : "g");
  el.innerHTML = `<div class="panel" style="margin-top:10px"><div class="row sp"><h3 style="margin:0">${food ? "Deine Mahlzeit" : "Dein Gericht"}</h3>${nums ? `<span class="mono sub small" id="bSum">${n0(K)} kcal · ${macroTxt(sm)}</span>` : ""}</div>
    <ul class="list">${b.map((it, i) => `<li><div class="grow">${esc(it.n)}${nums ? `<div class="sub small" id="bK${i}">${n0(itemK(it))} kcal · ${macroTxt(itemMac(it))}</div>` : ""}</div><input class="bamt" data-bamt="${i}" type="text" inputmode="decimal" value="${fmtAmt(it.pn ? it.cnt : it.a)}" aria-label="Menge ${esc(it.n)}"><span class="sub small" style="min-width:34px">${esc(unitOf(it))}</span><button class="x" data-act="bDel" data-v="${i}" aria-label="Entfernen">×</button></li>`).join("")}</ul>
    <label class="lab" for="bName">${food ? "Als Gericht speichern (freiwillig)" : "Name des Gerichts"}</label><input id="bName" type="text" maxlength="60" placeholder="z. B. Frischkäse mit Maiswaffeln" value="${esc(ui.bName || "")}">
    <button class="btn full" style="margin-top:10px" data-act="${food ? "bLog" : kind === "recipe" ? "bEdit" : "bPlan"}">${food ? "Alle eintragen" : kind === "recipe" ? "Änderungen speichern" : "Speichern & einsetzen"}</button></div>`;
}
/* Menge einer Zutat im Korb ändern (bei Stück/Scheibe die Anzahl) */
function basketAmount(i, raw) {
  const it = ui.basket[i], v = num(raw);
  if (!it || !(v > 0) || v > 5000) return;
  if (it.pn) { const w = it.a / it.cnt; it.cnt = v; it.a = v * w; } else it.a = v;
  /* nur die Zahlen neu schreiben – ein komplettes Neuzeichnen würde den gerade angetippten Knopf ersetzen */
  const set = (id, t) => { const e = document.getElementById(id); if (e) e.textContent = t; };
  const sm = sumMac(ui.basket.map(itemMac));
  set("bK" + i, `${n0(itemK(it))} kcal · ${macroTxt(itemMac(it))}`); set("bSum", `${n0(sm.k)} kcal · ${macroTxt(sm)}`);
}
function logItems(items, slot, d) {
  const nums = showNums();
  for (const it of items) addFood(d, { s: slot, ...entryOf(it, nums) });
}
/* Tagebuch-Eintrag aus einer Zutat mit Menge; src merkt sich Lebensmittel und Menge für späteres Ändern */
function entryOf(it, nums = showNums()) {
  const m = itemMac(it), src = { n: it.n, k: it.k, p: it.p, kh: it.kh, fe: it.fe, unit: !!it.unit, ml: !!it.ml, a: it.a, ...(it.pn ? { cnt: it.cnt, pn: it.pn } : {}) };
  return { n: itemLabel(it).slice(0, 80), k: nums ? Math.round(m.k) : 0, p: nums ? r1(m.p) : 0, ...(nums && m.kh != null ? { kh: r1(m.kh), fe: r1(m.fe) } : {}), src };
}
/* ----- Menge eines Eintrags nachträglich ändern -----
   Mit src (neue Einträge aus der Suche): Menge in g/ml, Stück oder Portionen wie beim Eintragen.
   Ohne src (ältere, frei eingetragene, Gerichte, Plan): als Vielfaches des Eintrags (1 = so wie eingetragen). */
function editBase(f) {
  if (f.src) return f.src;
  return { n: f.n, k: f.k || 0, p: f.p || 0, kh: f.kh, fe: f.fe, unit: true, a: 1, whole: true };
}
function editItem(b, amt) {
  if (b.pn) { const w = b.a / (b.cnt || 1); return { ...b, a: amt * w, cnt: amt }; }
  return { ...b, a: amt };
}
const editAmt = (b) => (b.pn ? b.cnt : b.a);
const editUnit = (b) => (b.whole ? "× so wie eingetragen" : b.pn ? `× ${b.pn}` : b.unit ? "× Stück/Portion" : b.ml ? "ml" : "g");
A.editFood = (v, t) => {
  const d = ui.day || t, f = foodOf(d).find((x) => x.id === v); if (!f) return;
  const b = editBase(f), nums = showNums(), a = editAmt(b), step = b.unit || b.pn ? [0.5, 1, 1.5, 2] : null;
  ui.sheet = { kind: "html", title: "Eintrag ändern", ctx: { id: v, d, b }, html: `<div class="sub" style="margin-bottom:10px">${esc(b.whole ? f.n : b.n)}</div>
    <span class="lab">Menge</span><div class="row" style="gap:8px;align-items:center"><input id="eAmt" inputmode="decimal" value="${fmtAmt(a)}" style="max-width:120px" aria-label="Menge"><span class="sub">${esc(editUnit(b))}</span></div>
    ${step ? `<div class="chips" style="margin-top:8px">${step.map((x) => `<button type="button" class="chip" data-act="eSet" data-v="${x}">${fmtAmt(x)}</button>`).join("")}</div>` : `<div class="chips" style="margin-top:8px">${[0.5, 0.75, 1.25, 1.5].map((x) => `<button type="button" class="chip" data-act="eMul" data-v="${x}">× ${{ 0.5: "½", 0.75: "¾", 1.25: "1¼", 1.5: "1½" }[x]}</button>`).join("")}</div>`}
    ${nums ? `<div class="sub mono" id="ePrev" style="margin-top:10px"></div>` : ""}
    <span class="lab" style="margin-top:12px">Mahlzeit</span><select id="eSlot">${(P().ramadan ? ["b", "d", "s"] : ["b", "l", "d", "s"]).map((s) => `<option value="${s}" ${s === f.s || (P().ramadan && s === "d" && f.s === "l") ? "selected" : ""}>${slotName(s)}</option>`).join("")}</select>
    <div class="acts"><button class="btn" data-act="eSave">Speichern</button><button class="btn sec" data-act="eDel">Löschen</button></div>` };
  render(); ePreview(); const el = document.getElementById("eAmt"); if (el) el.addEventListener("input", ePreview);
};
function eCalc() {
  const c = ui.sheet && ui.sheet.ctx, a = num((document.getElementById("eAmt") || {}).value);
  if (!c || !c.b || !(a > 0) || a > 5000) return null;
  const it = editItem(c.b, a);
  return { a, it, mac: itemMac(it) };
}
function ePreview() { const el = document.getElementById("ePrev"), c = eCalc(); if (el) el.textContent = c ? `${n0(c.mac.k)} kcal · ${macroTxt(c.mac)}` : "Bitte eine Menge eingeben."; }
A.eSet = (v) => { const el = document.getElementById("eAmt"); if (el) { el.value = fmtAmt(+v); ePreview(); } };
A.eMul = (v) => { const el = document.getElementById("eAmt"), a = num(el && el.value) || 1; el.value = fmtAmt(Math.round(a * +v * 100) / 100); ePreview(); };
A.eSave = () => {
  const c = eCalc(), ctx = ui.sheet.ctx; if (!c) return toast("Bitte eine Menge eingeben.");
  const list = foodOf(ctx.d), i = list.findIndex((x) => x.id === ctx.id); if (i < 0) return closePicker();
  const old = list[i], nums = showNums(), slot = (document.getElementById("eSlot") || {}).value || old.s;
  let nu;
  if (ctx.b.whole) {
    const m = c.mac, base = old.n.replace(/^\d+(?:[.,]\d+)? × /, "");
    nu = { ...old, n: (c.a === 1 ? base : `${fmtAmt(c.a)} × ${base}`).slice(0, 80), k: nums ? Math.round(m.k) : 0, p: nums ? r1(m.p) : 0, ...(m.kh != null ? { kh: r1(m.kh), fe: r1(m.fe) } : {}), src: { ...ctx.b, a: c.a } };
  } else nu = { ...old, ...entryOf(c.it, nums) };
  nu.s = slot; list[i] = nu; S.food[ctx.d] = list; foodChanged(ctx.d); save(); closePicker("Geändert");
};
A.eDel = (v, t) => { const ctx = ui.sheet.ctx; ui.sheet = null; A.delFood(ctx.id, ctx.d); toast("Gelöscht"); };
const closePicker = (msg) => { ui.sheet = null; ui.pick = null; ui.basket = []; if (msg) toast(msg); render(); };

/* Aktionen */
A.day = (v, t) => { const d = addDays(parse(ui.day || t), +v); if (d <= today()) { ui.day = iso(d); render(); } };
A.addFood = (v) => addFoodSheet(v);
A.saveFood = (v, t) => {
  const n = (document.getElementById("fN").value || "").trim();
  if (!n) return toast("Bitte eintragen, was du gegessen hast.");
  const val = (id, max) => { const el = document.getElementById(id); if (!el || el.value.trim() === "") return null; const x = num(el.value); return x == null ? NaN : Math.max(0, Math.min(max, x)); };
  const k = val("fK", 5000), p = val("fP", 400), kh = val("fKH", 800), fe = val("fF", 400);
  if ([k, p, kh, fe].some((x) => Number.isNaN(x))) return toast("Bitte nur Zahlen eingeben.");
  const fromMac = (p || 0) * 4 + (kh || 0) * 4 + (fe || 0) * 9;
  const item = { s: v, n: n.slice(0, 80), k: Math.round(k != null ? k : fromMac), p: r1(p || 0), ...(kh != null || fe != null || p != null ? { kh: r1(kh || 0), fe: r1(fe || 0) } : {}) };
  addFood(ui.day || t, item);
  // gescannter, aber unbekannter Barcode: immer mit Barcode merken, damit der nächste Scan sofort trifft
  const ean = ui.scanCode || null;
  if (document.getElementById("fSave").checked || ean) { S.myfoods = (S.myfoods || []).filter((f) => f.n !== item.n && (!ean || f.ean !== ean)); S.myfoods.push({ n: item.n, k: item.k, p: item.p, kh: item.kh, fe: item.fe, unit: true, por: [["Portion", 1]], c: "Eigenes", ...(ean ? { ean } : {}) }); save(); }
  ui.scanCode = null;
  closePicker("Eingetragen");
};
A.pickFood = (v) => showPick(lastHits[+v]);
A.unpick = () => { ui.pick = null; document.getElementById("fPick").innerHTML = ""; foodResults(); };
A.por = (v) => {
  const [u, n] = v.split("|"), sel = document.getElementById("fUnit");
  if (sel && u !== "u") sel.value = u;
  document.getElementById("fAmt").value = fmtAmt(+n); pickPreview();
};
/* sofort eintragen: diese Zutat plus alles, was schon im Korb liegt */
A.addPicked = (v, t) => {
  const c = pickCalc();
  if (!c) return toast("Bitte eine Menge eingeben.");
  const items = [...(ui.basket || []), c.it];
  logItems(items, ui.sheet.ctx.slot, ui.day || t);
  closePicker(items.length > 1 ? `${items.length} Zutaten eingetragen` : "Eingetragen");
};
A.addBasket = () => {
  const c = pickCalc();
  if (!c) return toast("Bitte eine Menge eingeben.");
  ui.basket.push(c.it); ui.pick = null;
  document.getElementById("fPick").innerHTML = ""; const s = document.getElementById("fS"); s.value = ""; foodResults(); renderBasket(); s.focus();
};
A.bDel = (v) => { ui.basket.splice(+v, 1); renderBasket(); };
A.bLog = (v, t) => {
  const name = (document.getElementById("bName") || {}).value;
  if (name && name.trim()) saveRecipe(name, ui.basket);
  logItems(ui.basket, ui.sheet.ctx.slot, ui.day || t);
  closePicker(name && name.trim() ? "Eingetragen und als Gericht gespeichert" : "Eingetragen");
};
A.logRecipe = (v, t) => {
  const r = recipeOf(v); if (!r) return;
  const nums = showNums();
  const m = recipeMac(r);
  addFood(ui.day || t, { s: ui.sheet.ctx.slot, n: r.n, k: nums ? Math.round(m.k) : 0, p: nums ? r1(m.p) : 0, ...(nums && m.kh != null ? { kh: r1(m.kh), fe: r1(m.fe) } : {}), r: r.id });
  closePicker("Eingetragen");
};
A.quickRecent = (v, t) => {
  const f = ui.sheet.ctx.recent[+v]; addFood(ui.day || t, { s: ui.sheet.ctx.slot, n: f.n, k: f.k || 0, p: f.p || 0, ...(f.kh != null ? { kh: f.kh, fe: f.fe } : {}), ...(f.src ? { src: f.src } : {}) }); closePicker();
};
A.quickPlan = (v, t) => {
  const [di, j] = v.split("|").map(Number), x = S.plan.days[di][j], info = slotInfo(x, dayFactor(S.plan.days[di])), nums = showNums();
  addFood(ui.day || t, { s: ui.sheet.ctx.slot, n: info.n, k: nums ? Math.round(info.k) : 0, p: nums ? r1(info.p) : 0, ...(nums && info.kh != null ? { kh: r1(info.kh), fe: r1(info.fe) } : {}) }); closePicker();
};
A.delFood = (v, t) => {
  const d = ui.day || t; S.food[d] = foodOf(d).filter((f) => f.id !== v); if (!S.food[d].length) delete S.food[d]; foodChanged(d); save(); render();
};
A.bEdit = () => {
  const r = saveRecipe((document.getElementById("bName") || {}).value, ui.basket, ui.sheet.ctx.rid);
  if (!r) return toast("Bitte einen Namen und mindestens eine Zutat angeben.");
  closePicker("Gericht gespeichert");
};
const SCAN_ICO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3"/><path d="M8 9v6M11 9v6M14 9v6M17 9v6"/></svg>';
A.dayDone = (v, t) => { const d = ui.day || t; setDone(d, !isDone(d)); render(); };
