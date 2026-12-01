/* ----- Plan ----- */
function planMealRow(x, di, j, compact) {
  const p = P();
  if (!x.id) return `<div class="meal"><span class="tag">${slotName(x.s)}</span><div class="sub" style="margin-top:6px">Für deine Auswahl gibt es hier kein passendes Gericht. Lockere eine Einschränkung oder trag selbst etwas ein.</div></div>`;
  const m = mealOf(x.id), f = dayFactor(S.plan.days[di]), nums = showNums();
  const eaten = foodOf(iso(addDays(parse(S.plan.start), di))).some((q) => q.plan === `${di}-${j}`);
  return `<div class="meal"><div class="row sp"><span class="tag ${eaten ? "green" : ""}">${slotName(x.s)}${eaten ? " ✓" : ""}</span>${nums ? `<span class="mono sub small">${n0(baseKcal(m) * f)} kcal · ${n0(baseProt(m) * f)} g Eiweiß</span>` : ""}</div>
    <div style="font-weight:700;margin-top:6px">${esc(m.n)}</div>
    ${x.s === "d" && p.ramadan ? `<div class="sub small">Mit 2–3 Datteln und Wasser beginnen, dann essen.</div>` : ""}
    ${compact ? "" : `<details><summary>Zutaten ▾</summary><ul class="ing">${m.i.map(([k, g]) => `<li>${amount(k, g * f)} ${esc(ingName(k))}</li>`).join("")}</ul>${m.h ? `<div class="sub small">${esc(m.h)}</div>` : ""}</details>`}
    <div class="acts" style="margin-top:8px">${eaten ? "" : `<button class="btn sm" data-act="eatPlan" data-v="${di}|${j}">Gegessen</button>`}${compact ? "" : `<button class="btn sm sec" data-act="swap" data-v="${di}|${j}">Tauschen</button>`}</div></div>`;
}
function viewPlan() {
  ensurePlan();
  const p = P(), di = ui.planDay, day = S.plan.days[di], start = parse(S.plan.start), nums = showNums(), f = dayFactor(day);
  const notes = [FAITH[p.faith] && FAITH[p.faith].note, ...(p.intol || []).map((k) => INTOL[k] && INTOL[k].note)].filter(Boolean);
  let h = `<h1>Dein Wochenplan</h1><div class="sub" style="margin-bottom:12px">${esc(DIETS[p.diet].n)}${p.faith !== "none" ? " · " + esc(FAITH[p.faith].n) : ""}${p.ramadan ? " · Ramadan" : ""}${(p.intol || []).length ? " · ohne " + p.intol.map((k) => INTOL[k].n).join(", ") : ""}</div>`;
  h += `<div class="daychips">${S.plan.days.map((_, i) => { const d = addDays(start, i); return `<button data-act="planDay" data-v="${i}" aria-pressed="${i === di}">${WD[i]}<b>${d.getDate()}</b></button>`; }).join("")}</div>`;
  const dayK = day.reduce((a, x) => a + (x.id ? baseKcal(mealOf(x.id)) * f : 0), 0), dayP = day.reduce((a, x) => a + (x.id ? baseProt(mealOf(x.id)) * f : 0), 0);
  h += `<div class="panel"><div class="row sp"><h2>${WDL[di]}</h2>${nums ? `<span class="mono sub">${n0(dayK)} kcal · ${n0(dayP)} g</span>` : ""}</div>${day.map((x, j) => planMealRow(x, di, j, false)).join("")}</div>`;
  const e = nums ? energy() : null;
  if (e && dayK < e.tgt[0] - 50) h += `<div class="note gold">Für deine Zielspanne fehlen heute ca. ${n0(e.tgt[0] - dayK)} kcal – ergänze z. B. Brot, Obst, Nüsse oder einen weiteren Snack.</div>`;
  h += `<div class="acts"><button class="btn sec" data-act="shop">Einkaufsliste</button><button class="btn sec" data-act="newPlan">Neu mischen</button></div>`;
  if (notes.length) h += `<div class="panel" style="margin-top:12px">${notes.map((n) => `<div class="note gold">${esc(n)}</div>`).join("")}</div>`;
  h += `<div class="note">${nums ? "Portionen sind an deine Zielspanne angepasst. " : ""}Der Plan ist ein Vorschlag: Tausch Gerichte, iss nach Hunger, und an harten Trainingstagen gern etwas mehr. Bei Allergien immer selbst die Zutatenliste der Produkte prüfen.</div>`;
  return h;
}
function shopSheet() {
  const agg = {};
  S.plan.days.forEach((day) => { const f = dayFactor(day); day.forEach((x) => x.id && mealOf(x.id).i.forEach(([k, g]) => (agg[k] = (agg[k] || 0) + g * f))); });
  const st = S.shop[S.plan.start] || {};
  const keys = Object.keys(agg).sort((a, b) => ingName(a).localeCompare(ingName(b), "de"));
  ui.sheet = { kind: "html", title: "Einkaufsliste für die Woche", html: `<div class="shop">${keys.map((k) => { const g = agg[k], it = ING[k]; const amt = it.pc ? amount(k, g) : g >= 1000 ? `${nf(g / 1000, 1)} ${it.ml ? "l" : "kg"}` : amount(k, g); return `<label class="${st[k] ? "done" : ""}"><input type="checkbox" data-shop="${k}" ${st[k] ? "checked" : ""}><span class="grow">${esc(ingName(k))}</span><span class="mono sub">${amt}</span></label>`; }).join("")}</div><div class="note">Mengen für 7 Tage, gerundet. Gewürze, Salz und Kräuter nach Geschmack.</div>` };
  render();
}

/* Aktionen */
A.eatPlan = (v, t, a) => {
  const [di, j] = v.split("|").map(Number), x = S.plan.days[di][j], m = mealOf(x.id), f = dayFactor(S.plan.days[di]), d = iso(addDays(parse(S.plan.start), di));
  if (parse(d) > today()) return toast("Das ist erst später dran.");
  addFood(d, { s: x.s === "s" ? "s" : x.s, n: m.n, k: showNums() ? Math.round(baseKcal(m) * f) : 0, p: showNums() ? Math.round(baseProt(m) * f) : 0, plan: `${di}-${j}` });
  toast("Eingetragen"); render();
};
A.swap = (v, t, a) => {
  const [di, j] = v.split("|").map(Number), x = S.plan.days[di][j], inDay = new Set(S.plan.days[di].map((y) => y.id));
  const pool = poolFor(x.s).filter((m) => allowed(m, P(), di) && m.id !== x.id && !inDay.has(m.id));
  if (!pool.length) return toast("Keine andere passende Mahlzeit gefunden.");
  x.id = pool[Math.floor(Math.random() * pool.length)].id; save(); render();
};
A.planDay = (v, t, a) => {
  ui.planDay = +v; render();
};
A.toPlan = (v, t, a) => {
  ui.planDay = +v; ui.tab = "plan"; render(); scrollTo(0, 0);
};
A.newPlan = (v, t, a) => {
  makePlan(S.plan.start, uid()); toast("Neuer Plan gemischt"); render();
};
A.shop = (v, t, a) => {
  shopSheet();
};
