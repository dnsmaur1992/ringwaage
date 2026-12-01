/* ----- Plan -----
   Standard: Du planst selbst (Felder mit eigenen Gerichten belegen, Wochen als Vorlage speichern).
   Ein automatischer Vorschlag kommt nur auf Wunsch (Profil autoPlan oder Knopf „Vorschlag“). */
const planEmpty = () => S.plan.days.every((day) => day.every((x) => !slotInfo(x)));
function planMealRow(x, di, j, compact) {
  const p = P(), nums = showNums(), f = dayFactor(S.plan.days[di]), info = slotInfo(x, f);
  if (!info) {
    if (compact) return "";
    return `<div class="meal"><div class="row sp"><span class="tag">${slotName(x.s)}</span><button class="btn sm sec" data-act="ownSlot" data-v="${di}|${j}">+ Selbst wählen</button></div>${x.empty ? "" : `<div class="sub small" style="margin-top:6px">Für deine Auswahl gibt es hier kein passendes Gericht.</div>`}</div>`;
  }
  const eaten = foodOf(iso(addDays(parse(S.plan.start), di))).some((q) => q.plan === `${di}-${j}`);
  const when = info.own ? "Eigenes Gericht" : x.rest ? "♻︎ Reste von gestern – am Vortag doppelt kochen" : info.z ? `⏱ ca. ${info.z} Min.` : "Ohne Kochen";
  const twice = !info.own && !x.rest && (S.plan.days[di + 1] || []).some((y) => y.rest && y.id === x.id) ? " · <b>doppelte Menge kochen</b> – der Rest ist morgen dein Mittagessen" : "";
  return `<div class="meal"><div class="row sp"><span class="tag ${eaten ? "green" : info.own ? "gold" : ""}">${slotName(x.s)}${eaten ? " ✓" : ""}</span>${nums ? `<span class="mono sub small">${n0(info.k)} kcal · ${macroTxt(info)}</span>` : ""}</div>
    <div style="font-weight:700;margin-top:6px">${esc(info.n)}</div><div class="sub small">${when}${twice}</div>
    ${x.s === "d" && p.ramadan ? `<div class="sub small">Mit 2–3 Datteln und Wasser beginnen, dann essen.</div>` : ""}
    ${compact ? "" : `<details><summary>Zutaten ▾</summary><ul class="ing">${info.ing.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>${info.h ? `<div class="sub small">${esc(info.h)}</div>` : ""}</details>`}
    <div class="acts" style="margin-top:8px">${eaten ? "" : `<button class="btn sm" data-act="eatPlan" data-v="${di}|${j}">Gegessen</button>`}${compact ? "" : `<button class="btn sm sec" data-act="ownSlot" data-v="${di}|${j}">Selbst wählen</button>${P().autoPlan ? `<button class="btn sm sec" data-act="swap" data-v="${di}|${j}">Tauschen</button>` : ""}<button class="x" data-act="clearSlot" data-v="${di}|${j}" aria-label="Feld leeren">×</button>`}</div></div>`;
}
function viewPlan() {
  ensurePlan();
  const p = P(), di = ui.planDay, day = S.plan.days[di], start = parse(S.plan.start), nums = showNums(), f = dayFactor(day);
  let h = "";
  if (planEmpty()) h += `<div class="panel gold"><div class="sub">Plane deine Woche selbst: Tippe bei einer Mahlzeit auf „+ Selbst wählen“ und setz eigene Gerichte ein. Wenn du magst, macht dir die App auch einen Vorschlag.</div>
    <div class="acts"><button class="btn sec" data-act="suggest">Vorschlag erstellen</button>${(S.templates || []).length ? `<button class="btn sec" data-act="tplSheet">Vorlage laden</button>` : ""}</div></div>`;
  else if (p.autoPlan) h += `<div class="sub" style="margin-bottom:12px">${esc(DIETS[p.diet].n)}${p.faith !== "none" ? " · " + esc(FAITH[p.faith].n) : ""}${p.ramadan ? " · Ramadan" : ""}${(p.intol || []).length ? " · ohne " + p.intol.map((k) => INTOL[k].n).join(", ") : ""}</div>`;
  const T0 = iso(today());
  h += `<div class="week">${S.plan.days.map((_, i) => { const d = addDays(start, i); return `<button type="button" class="day ${iso(d) === T0 ? "today" : ""} ${i === di ? "sel" : ""}" data-act="planDay" data-v="${i}" aria-pressed="${i === di}"><span class="d">${WD[i]}</span><span class="n">${d.getDate()}</span><span class="m"></span><span class="k">${p.autoPlan ? ["🚫", "⚡", ""][cookOf(i)] : ""}</span></button>`; }).join("")}</div>`;
  const infos = day.map((x) => slotInfo(x, f)).filter(Boolean), dayK = infos.reduce((a, x) => a + x.k, 0), dayP = infos.reduce((a, x) => a + x.p, 0);
  h += `<div class="panel"><div class="row sp"><h2>${WDL[di]}</h2>${nums && infos.length ? `<span class="mono sub">${n0(dayK)} kcal · ${n0(dayP)} g</span>` : ""}</div>
    ${p.autoPlan ? `<div class="seg" style="margin:4px 0 6px">${[2, 1, 0].map((k) => `<button data-act="cookDay" data-v="${di}|${k}" aria-pressed="${cookOf(di) === k}">${COOK[k]}</button>`).join("")}</div>` : ""}
    ${day.map((x, j) => planMealRow(x, di, j, false)).join("")}</div>`;
  const e = nums ? energy() : null;
  if (e && infos.length === day.length && dayK < e.tgt[0] - 50) h += `<div class="note gold">Für deine Zielspanne fehlen an diesem Tag ca. ${n0(e.tgt[0] - dayK)} kcal.</div>`;
  h += `<div class="acts">${planEmpty() ? "" : `<button class="btn sec" data-act="shop">Einkaufsliste</button>`}<button class="btn sec" data-act="tplSheet">Vorlagen</button>${planEmpty() ? "" : `<button class="btn sec" data-act="suggest">${p.autoPlan ? "Neu mischen" : "Vorschlag"}</button>`}</div>`;
  if (p.autoPlan) {
    const notes = [FAITH[p.faith] && FAITH[p.faith].note, ...(p.intol || []).map((k) => INTOL[k] && INTOL[k].note)].filter(Boolean);
    if (notes.length) h += `<div class="panel" style="margin-top:12px">${notes.map((n) => `<div class="note gold">${esc(n)}</div>`).join("")}</div>`;
  }
  if (!planEmpty()) h += `<div class="note">Der Plan ist dein Werkzeug, keine Pflicht: Was du wirklich isst, trägst du unter „Essen“ ein. ${p.autoPlan && nums ? "Vorschläge der App sind an deine Zielspanne angepasst, eigene Gerichte behalten ihre Mengen." : ""}</div>`;
  return h;
}
function shopSheet() {
  const agg = {}, own = {};
  S.plan.days.forEach((day) => {
    const f = dayFactor(day);
    day.forEach((x) => {
      if (x.r && recipeOf(x.r)) recipeOf(x.r).items.forEach((it) => { const k = it.n + (it.unit ? "|u" : it.ml ? "|ml" : "|g"); own[k] = (own[k] || 0) + it.a; });
      else if (x.id) mealOf(x.id).i.forEach(([k, g]) => (agg[k] = (agg[k] || 0) + g * f));
    });
  });
  const rows = Object.keys(agg).map((k) => { const g = agg[k], it = ING[k]; return [ingName(k), it.pc ? amount(k, g) : g >= 1000 ? `${nf(g / 1000, 1)} ${it.ml ? "l" : "kg"}` : amount(k, g), "a:" + k]; })
    .concat(Object.keys(own).map((k) => { const [n, u] = k.split("|"), a = own[k]; return [n, u === "u" ? `${fmtAmt(a)} Stück` : a >= 1000 ? `${nf(a / 1000, 1)} ${u === "ml" ? "l" : "kg"}` : `${Math.round(a)} ${u}`, "o:" + n]; }))
    .sort((a, b) => a[0].localeCompare(b[0], "de"));
  const st = S.shop[S.plan.start] || {};
  ui.sheet = { kind: "html", title: "Einkaufsliste für die Woche", html: `<div class="shop">${rows.map(([n, amt, key]) => `<label class="${st[key] ? "done" : ""}"><input type="checkbox" data-shop="${esc(key)}" ${st[key] ? "checked" : ""}><span class="grow">${esc(n)}</span><span class="mono sub">${amt}</span></label>`).join("")}</div><div class="note">Mengen für die geplanten Mahlzeiten der Woche, gerundet.</div>` };
  render();
}
function tplSheet() {
  const T = S.templates || [];
  ui.sheet = { kind: "html", title: "Wochenvorlagen", html: `${T.length ? `<ul class="list">${T.map((t) => `<li><div class="grow"><b>${esc(t.n)}</b><div class="sub small">${S.autoTpl === t.id ? "startet jede neue Woche" : ""}</div></div><button class="btn sm sec" data-act="tplLoad" data-v="${t.id}">Laden</button><button class="btn sm ghost" data-act="tplAuto" data-v="${t.id}">${S.autoTpl === t.id ? "Auto aus" : "Jede Woche"}</button><button class="x" data-act="tplDel" data-v="${t.id}" aria-label="Löschen">×</button></li>`).join("")}</ul>` : `<div class="sub">Noch keine Vorlagen.</div>`}
    ${planEmpty() ? "" : `<label class="lab" for="tplName">Diese Woche als Vorlage speichern</label><div class="row"><input id="tplName" type="text" maxlength="40" placeholder="z. B. Normale Woche"><button class="btn" data-act="tplSave">Speichern</button></div>`}
    <button class="btn ghost full" style="margin-top:14px" data-act="planClear">Woche leeren</button>` };
  render();
}

/* Aktionen */
A.eatPlan = (v) => {
  const [di, j] = v.split("|").map(Number), x = S.plan.days[di][j], info = slotInfo(x, dayFactor(S.plan.days[di])), d = iso(addDays(parse(S.plan.start), di)), nums = showNums();
  if (parse(d) > today()) return toast("Das ist erst später dran.");
  if (x.r && recipeOf(x.r)) logItems(recipeOf(x.r).items, x.s, d);
  else addFood(d, { s: x.s, n: info.n, k: nums ? Math.round(info.k) : 0, p: nums ? r1(info.p) : 0, ...(nums ? { kh: r1(info.kh), fe: r1(info.fe) } : {}) });
  const list = foodOf(d); if (list.length) list[list.length - 1].plan = `${di}-${j}`;
  save(); toast("Eingetragen"); render();
};
A.swap = (v) => {
  const [di, j] = v.split("|").map(Number), x = S.plan.days[di][j], inDay = new Set(S.plan.days[di].map((y) => y.id));
  const pool = poolFor(x.s).filter((m) => allowed(m, P(), di) && fitsCook(m, cookOf(di)) && m.id !== x.id && !inDay.has(m.id));
  if (!pool.length) return toast("Keine andere passende Mahlzeit gefunden.");
  x.id = pool[Math.floor(Math.random() * pool.length)].id; delete x.rest; delete x.r; delete x.empty; save(); render();
};
A.ownSlot = (v) => { const [di, j] = v.split("|").map(Number); openPicker({ kind: "plan", di, j }); };
A.setOwn = (v) => {
  const { di, j } = ui.sheet.ctx, x = S.plan.days[di][j];
  S.plan.days[di][j] = { s: x.s, r: v }; S.plan.custom = true; save(); closePicker("Eingesetzt");
};
A.bPlan = () => {
  const r = saveRecipe((document.getElementById("bName") || {}).value, ui.basket);
  if (!r) return toast("Bitte einen Namen für das Gericht eingeben.");
  A.setOwn(r.id);
};
A.clearSlot = (v) => { const [di, j] = v.split("|").map(Number); S.plan.days[di][j] = { s: S.plan.days[di][j].s, empty: true }; S.plan.custom = true; save(); render(); };
A.suggest = () => { makePlan(S.plan.start, uid()); if (!P().autoPlan) S.plan.custom = true; save(); toast("Vorschlag erstellt – tausche oder ersetze, was du willst"); render(); };
A.planDay = (v) => { ui.planDay = +v; render(); };
A.toPlan = (v) => { ui.planDay = +v; ui.tab = "plan"; render(); scrollTo(0, 0); };
A.shop = () => shopSheet();
A.tplSheet = () => tplSheet();
A.tplSave = () => { if (!saveTemplate((document.getElementById("tplName") || {}).value)) return toast("Bitte einen Namen eingeben."); toast("Vorlage gespeichert"); tplSheet(); };
A.tplLoad = (v) => { loadTemplate(v); ui.sheet = null; toast("Vorlage geladen"); render(); };
A.tplAuto = (v) => { S.autoTpl = S.autoTpl === v ? null : v; save(); tplSheet(); };
A.tplDel = (v) => ask("Diese Vorlage löschen?", "Löschen", () => { S.templates = S.templates.filter((t) => t.id !== v); if (S.autoTpl === v) S.autoTpl = null; save(); });
A.planClear = () => ask("Alle Mahlzeiten dieser Woche aus dem Plan entfernen? Eingetragenes Essen bleibt.", "Woche leeren", () => emptyWeek());
A.cookDay = (v) => {
  const [d, k] = v.split("|").map(Number);
  P().cook = [...P().cook]; P().cook[d] = k;
  remakeDays(d); S.plan.sig = planSig(); save(); render();
};
