/* ----- Profil ----- */
function viewMe() {
  const p = P(), e = energy(), a = age();
  let h = `<h1>${p.name ? esc(p.name) : "Profil"}</h1>`;
  h += `<div class="panel"><h2>Deine Angaben</h2><div class="kv">
    <span>Alter</span><span>${a ?? "–"} Jahre</span><span>Größe</span><span>${p.height || "–"} cm</span>
    <span>Ziel</span><span>${{ lose: "Abnehmen", keep: "Halten", gain: "Aufbauen" }[effGoal()]}${num(p.target) ? ` · ${nf(num(p.target))} kg` : ""}</span>
    <span>Sport</span><span>${SPORTS[p.sport] || "–"}</span><span>Training</span><span>${p.days}× eigen, ${p.club}× Verein</span>
    <span>Wochenplan</span><span>${p.autoPlan ? "mit Vorschlägen" : "selbst bestimmt"}</span>${p.autoPlan ? `<span>Ernährung</span><span>${esc(DIETS[p.diet].n)}</span><span>Glaube/Kultur</span><span>${esc(FAITH[p.faith].n)}${p.ramadan ? " · Ramadan" : ""}</span>` : ""}
    <span>Mahlzeiten</span><span>${p.meals} pro Tag</span>${p.autoPlan ? `<span>Kochen</span><span>${(p.cook || []).map((k, i) => (k === 2 ? WD[i] : k === 1 ? WD[i] + "⚡" : "")).filter(Boolean).join(" ") || "nie"}</span>` : ""}</div>
    <button class="btn sec full" style="margin-top:14px" data-act="editOnb">Fragebogen bearbeiten</button></div>`;
  if (e && showNums()) h += `<div class="panel"><h2>Energie</h2><div class="kv"><span>Grundumsatz</span><span>ca. ${n0(e.bmr)} kcal</span><span>Bedarf mit Alltag & Training</span><span>${n0(e.need[0])}–${n0(e.need[1])} kcal</span><span>Dein Ziel</span><span>${n0(e.tgt[0])}–${n0(e.tgt[1])} kcal</span>${e.prot ? `<span>Eiweiß</span><span>${e.prot[0]}–${e.prot[1]} g</span>` : ""}<span>Wasser</span><span>ca. ${nf(waterGoal(), 2)} l</span></div>
    <div class="note">Schätzwerte (±10–15 %). Weniger als den Grundumsatz zeigt Ringwaage nie an. Den echten Bedarf zeigt dein Gewichtsverlauf nach 2–4 Wochen.</div></div>`;
  // Wettkampf
  const c = p.comp || {};
  h += `<div class="panel"><h2>Wettkampf</h2><div class="two"><div><label class="lab" for="cD">Datum</label><input id="cD" type="date" value="${esc(c.date || "")}"></div><div><label class="lab" for="cW">Klasse bis kg</label><input id="cW" type="text" inputmode="decimal" value="${c.wc ? nf(c.wc) : ""}" placeholder="z. B. 71"></div></div><label class="lab" for="cN">Name (freiwillig)</label><input id="cN" type="text" value="${esc(c.name || "")}" maxlength="60">
    <div class="acts"><button class="btn sec" data-act="saveComp">Speichern</button>${p.comp ? '<button class="btn ghost" data-act="delComp">Entfernen</button>' : ""}</div>${S.rz && (S.rz.comps || []).length ? `<div class="note">Turniere aus Ringzeit werden automatisch berücksichtigt.</div>` : ""}</div>`;
  // Ringzeit
  h += `<div class="panel"><h2>Ringzeit</h2>${S.rz ? `<div class="sub">Zuletzt abgeglichen am ${fmtD(S.rz.at)}: ${S.rz.log.length} Einheiten, ${(S.rz.comps || []).length} Termine.</div>` : `<div class="sub">Holt die Einheiten aus Ringzeit (für deinen Trainings-Verbrauch) und schickt Gewicht, Geburtsdatum und Größe dorthin.</div>`}
    <div class="note">So geht's: In Ringzeit unter Profil → Ringwaage auf „Abgleichen“ tippen, dann hier auf „Abgleichen“. Danach in Ringzeit noch einmal, damit dein Gewicht dort ankommt.</div>
    <button class="btn full" style="margin-top:10px" data-act="syncRun">Abgleichen</button>
    <details style="margin-top:10px"><summary>Andere Wege ▾</summary><div class="acts"><button class="btn sec" data-act="rzFile">Ringzeit-Sicherung wählen</button><button class="btn sec" data-act="rzPaste">Text einfügen</button></div></details></div>`;
  if ((S.recipes || []).length) h += `<div class="panel"><h2>Eigene Gerichte</h2><ul class="list">${S.recipes.map((r) => `<li><div class="grow">${esc(r.n)}<div class="sub small">${r.items.map((it) => esc(itemLabel(it))).join(", ")}${showNums() ? ` · ${n0(recipeK(r))} kcal · ${n0(recipeP(r))} g Eiweiß` : ""}</div></div><button class="x" data-act="delRecipe" data-v="${r.id}" aria-label="Löschen">×</button></li>`).join("")}</ul></div>`;
  if ((S.myfoods || []).length) h += `<div class="panel"><h2>Eigene Lebensmittel</h2><ul class="list">${S.myfoods.map((f, i) => `<li><div class="grow">${esc(f.n)}${showNums() ? `<div class="sub small">${n0(f.k)} kcal · ${n0(f.p)} g Eiweiß pro Portion</div>` : ""}</div><button class="x" data-act="delOwn" data-v="${i}" aria-label="Löschen">×</button></li>`).join("")}</ul></div>`;
  // Daten
  h += `<div class="panel"><h2>Daten</h2><div class="sub">Alles bleibt auf diesem Gerät. Sichere regelmäßig, z. B. in iCloud Drive.</div><div class="acts"><button class="btn sec" data-act="export">Exportieren</button><button class="btn sec" data-act="import">Importieren</button></div><button class="btn ghost danger full" style="margin-top:10px" data-act="reset">Alle Daten löschen</button></div>`;
  h += `<div class="note">Ringwaage ersetzt keine ärztliche oder Ernährungsberatung. Berechnungen: Mifflin-St Jeor (1990), PAL-Werte der DGE, Compendium of Physical Activities (Training 5 MET netto), Eiweiß 1,6–2,2 g/kg (Morton et al. 2018, ISSN), IOC-Konsens zu REDs (2023). Nährwerte gerundete Richtwerte. Version ${esc(APP_VER)}.</div>`;
  return h;
}
const SPORTS = { kickboxing: "Kickboxen", boxing: "Boxen", taekwondo: "Taekwondo", other: "Anderer Sport", none: "Kein Kampfsport" };

/* Aktionen */
A.saveComp = (v, t, a) => {
  const d = document.getElementById("cD").value, w = num(document.getElementById("cW").value), n = document.getElementById("cN").value.trim();
  if (!d || !(w >= 20 && w <= 150)) return toast("Bitte Datum und Gewichtsklasse eintragen.");
  P().comp = { date: d, wc: w, name: n.slice(0, 60) }; save(); toast("Gespeichert"); render();
};
A.delOwn = (v, t, a) => {
  S.myfoods.splice(+v, 1); save(); render();
};
A.delComp = (v, t, a) => {
  P().comp = null; save(); render();
};
A.editOnb = (v, t, a) => {
  startOnb(1); scrollTo(0, 0);
};
A.export = (v, t, a) => {
  const json = JSON.stringify({ app: APP_ID, v: 1, exported: new Date().toISOString(), data: S });
  offerFile(`ringwaage-sicherung-${t}.json`, json);
};
A.import = (v, t, a) => {
  pickFile((o) => importAny(o, !P().done));
};
A.reset = (v, t, a) => {
  ask("Wirklich alle Daten in Ringwaage löschen? Das lässt sich nicht rückgängig machen.", "Alles löschen", () => { try { localStorage.removeItem(LS); } catch (e) {} S = hydrate({ profile: { ...DEFAULT_PROFILE } }); ui = { tab: "today", day: null, planDay: 0, range: 30, onb: null, sheet: null }; });
};
A.delRecipe = (v) => ask("Dieses Gericht löschen? Im Plan wird es dann entfernt, Eingetragenes bleibt.", "Löschen", () => { S.recipes = S.recipes.filter((r) => r.id !== v); save(); });
