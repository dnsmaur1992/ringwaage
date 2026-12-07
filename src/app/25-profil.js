/* ----- Profil ----- */
/* Wie in Ringzeit: oben eine Liste der Bereiche (Symbol, Titel, Kurzinfo, ›), ein Tipp öffnet den Bereich als eigene Seite */
const ME_ICO = {
  about: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  comp: '<path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4"/>',
  rz: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/>',
  own: '<path d="M4 6h16M4 12h16M4 18h10"/><circle cx="19" cy="18" r="2"/>',
  online: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  guide: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 11.5h5"/>',
  data: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9 7 7M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
};
function meSections() {
  const p = P(), e = energy(), a = age(), c = p.comp || {}, goal = { lose: "Abnehmen", keep: "Halten", gain: "Aufbauen" }[effGoal()];
  const nR = (S.recipes || []).length, nF = (S.myfoods || []).length;
  return [
    { k: "about", t: "Über mich", s: [a != null ? `${a} Jahre` : "", p.height ? `${p.height} cm` : "", goal].filter(Boolean).join(" · "), html: () => {
      let h = `<div class="panel"><h2>Deine Angaben</h2><div class="kv">
    <span>Alter</span><span>${a ?? "–"} Jahre</span><span>Größe</span><span>${p.height || "–"} cm</span>
    <span>Ziel</span><span>${goal}${num(p.target) ? ` · ${nf(num(p.target))} kg` : ""}</span>
    <span>Sport</span><span>${SPORTS[p.sport] || "–"}</span>${p.steps ? `<span>Schritte pro Tag</span><span>${(STEP_OPTS.find((x) => x[0] === p.steps) || [, ""])[1]}</span>` : ""}<span>Training</span><span>${p.days}× eigen, ${p.club}× Verein</span>
    <span>Wochenplan</span><span>${p.autoPlan ? "mit Vorschlägen" : "selbst bestimmt"}</span>${p.autoPlan ? `<span>Ernährung</span><span>${esc(DIETS[p.diet].n)}${wDiet(p) !== p.diet ? " (ohne Milch, wie Paleo)" : ""}</span><span>Glaube/Kultur</span><span>${esc(FAITH[p.faith].n)}${p.ramadan ? " · Ramadan" : ""}</span>` : ""}
    <span>Mahlzeiten</span><span>${p.meals} pro Tag</span>${p.autoPlan ? `<span>Kochen</span><span>${(p.cook || []).map((k, i) => (k === 2 ? WD[i] : k === 1 ? WD[i] + "⚡" : "")).filter(Boolean).join(" ") || "nie"}</span>` : ""}</div>
    <button class="btn sec full" style="margin-top:14px" data-act="editOnb">Fragebogen bearbeiten</button></div>`;
      if (e && showNums()) h += `<div class="panel"><h2>Energie</h2><div class="kv"><span>Grundumsatz</span><span>ca. ${n0(e.bmr)} kcal</span><span>Bedarf mit Alltag & Training</span><span>${n0(e.need[0])}–${n0(e.need[1])} kcal</span><span>Dein Ziel</span><span>${n0(e.tgt[0])}–${n0(e.tgt[1])} kcal</span>${e.prot ? `<span>Eiweiß</span><span>${e.prot[0]}–${e.prot[1]} g</span>` : ""}<span>Wasser</span><span>ca. ${nf(waterGoal(), 2)} l</span></div>
    <div class="note">Schätzwerte (±10–15 %). Weniger als den Grundumsatz zeigt Ringwaage nie an. Den echten Bedarf zeigt dein Gewichtsverlauf nach 2–4 Wochen.</div></div>`;
      return h;
    } },
    { k: "comp", t: "Wettkampf", s: c.date ? `${c.name ? c.name + " · " : ""}${fmtD(c.date)}${c.wc ? ` · bis ${nf(c.wc)} kg` : ""}` : "Kein Termin eingetragen", html: () =>
      `<div class="panel"><h2>Wettkampf</h2><div class="two"><div><label class="lab" for="cD">Datum</label><input id="cD" type="date" value="${esc(c.date || "")}"></div><div><label class="lab" for="cW">Klasse bis kg</label><input id="cW" type="text" inputmode="decimal" value="${c.wc ? nf(c.wc) : ""}" placeholder="z. B. 71"></div></div><label class="lab" for="cN">Name (freiwillig)</label><input id="cN" type="text" value="${esc(c.name || "")}" maxlength="60">
    <div class="acts"><button class="btn sec" data-act="saveComp">Speichern</button>${p.comp ? '<button class="btn ghost" data-act="delComp">Entfernen</button>' : ""}</div>${S.rz && (S.rz.comps || []).length ? `<div class="note">Turniere aus Ringzeit werden automatisch berücksichtigt.</div>` : ""}</div>` },
    { k: "rz", t: "Ringzeit", s: S.rz ? `Zuletzt übernommen ${fmtD(S.rz.at)}${rzAge() >= 3 ? " · veraltet" : ""}` : "Noch nicht abgeglichen", html: () =>
      `<div class="panel"><h2>Mit Ringzeit abgleichen</h2>${syncStatusHtml()}
    <div class="sub small" style="margin-top:8px">Der Abgleich läuft nicht automatisch im Hintergrund, sondern nur, wenn du ihn anstößt. Übertragen werden nur: abgeschlossene Einheiten (Datum, Dauer, Anstrengung, Art), Turniere, Gewichte und Geburtsdatum, Geschlecht, Größe.</div>
    <div class="note">So geht's: 1. In Ringzeit unter Profil → Ringwaage auf „Abgleichen“ tippen. 2. Hier auf „Abgleichen“ tippen. 3. In Ringzeit noch einmal, damit dein Gewicht dort ankommt.</div>
    <button class="btn full" style="margin-top:10px" data-act="syncRun">Abgleichen</button>
    <details style="margin-top:10px"><summary>Andere Wege ▾</summary><div class="acts"><button class="btn sec" data-act="rzFile">Ringzeit-Sicherung wählen</button><button class="btn sec" data-act="rzPaste">Text einfügen</button></div></details></div>` },
    guideSection(),
    { k: "own", t: "Eigene Gerichte & Lebensmittel", s: nR || nF ? `${nR} ${nR === 1 ? "Gericht" : "Gerichte"} · ${nF} Lebensmittel` : "Noch keine – entstehen beim Eintragen", html: () => {
      let h = "";
      if (nR) h += `<div class="panel"><h2>Eigene Gerichte</h2><ul class="list">${S.recipes.map((r) => `<li><div class="grow">${esc(r.n)}<div class="sub small">${r.items.map((it) => esc(itemLabel(it))).join(", ")}${showNums() ? ` · ${n0(recipeK(r))} kcal · ${n0(recipeP(r))} g Eiweiß` : ""}</div></div><button class="btn sm sec" data-act="editRecipe" data-v="${r.id}">Bearbeiten</button><button class="x" data-act="delRecipe" data-v="${r.id}" aria-label="Löschen">×</button></li>`).join("")}</ul></div>`;
      if (nF) h += `<div class="panel"><h2>Eigene Lebensmittel</h2><ul class="list">${S.myfoods.map((f, i) => `<li><div class="grow">${esc(f.n)}${showNums() ? `<div class="sub small">${n0(f.k)} kcal · ${macroTxt(f)} pro Portion</div>` : ""}</div><button class="btn sm sec" data-act="editOwn" data-v="${i}">Bearbeiten</button><button class="x" data-act="delOwn" data-v="${i}" aria-label="Löschen">×</button></li>`).join("")}</ul></div>`;
      return h || `<div class="empty"><b>Noch nichts gespeichert</b>Beim Eintragen kannst du eine Mahlzeit als Gericht speichern oder ein freies Lebensmittel merken.</div>`;
    } },
    { k: "online", t: "Online-Suche & Barcode", s: p.online ? "An · Open Food Facts" : "Aus", html: () =>
      `<div class="panel"><div class="row sp"><h2 style="margin:0">Online-Suche</h2><button class="btn sm ${p.online ? "" : "sec"}" data-act="onlineToggle" aria-pressed="${!!p.online}">${p.online ? "An" : "Aus"}</button></div>
    <div class="sub" style="margin-top:8px">Sucht zusätzlich bei Open Food Facts, einer freien Datenbank mit Millionen Supermarkt-Produkten, und scannt Barcodes mit der Kamera.</div>
    <div class="note">Dafür geht nur dein Suchbegriff bzw. die Barcode-Nummer raus – nichts über dich. Barcodes fragt Ringwaage der Reihe nach bei Open Food Facts, den anderen „Open … Facts“-Datenbanken und zuletzt bei UPCitemdb (USA, nur Produktname) an. Gefundene und selbst eingetragene Produkte merkt sich Ringwaage, sie sind danach auch offline da.</div></div>` },
    { k: "data", t: "App & Daten", s: "Sprache, Sicherung, Löschen", html: () =>
      `<div class="panel"><h2>Sprache</h2><div class="seg" style="margin:6px 0 0" data-notr>${[["de", "Deutsch"], ["en", "English"]].map(([v, l]) => `<button data-act="lang" data-v="${v}" aria-pressed="${LANG === v}">${l}</button>`).join("")}</div><div class="sub small" style="margin-top:8px">Namen von Lebensmitteln und Gerichten bleiben Deutsch.</div></div>
    <div class="panel"><h2>Daten</h2><div class="sub">Alles bleibt auf diesem Gerät. Sichere regelmäßig, z. B. in iCloud Drive.</div><div class="sub small" style="margin-top:4px">${S.backupAt ? `Letzte Sicherung: ${fmtDL(iso(new Date(S.backupAt)))}` : "Noch keine Sicherung exportiert."}</div><div class="acts"><button class="btn sec" data-act="export">Exportieren</button><button class="btn sec" data-act="import">Importieren</button></div><button class="btn ghost danger full" style="margin-top:10px" data-act="reset">Alle Daten löschen</button></div>
    <div class="note">Ringwaage ersetzt keine ärztliche oder Ernährungsberatung. Berechnungen: Mifflin-St Jeor (1990), PAL-Werte der DGE, Compendium of Physical Activities (Training 5 MET netto), Eiweiß 1,6–2,2 g/kg (Morton et al. 2018, ISSN), IOC-Konsens zu REDs (2023). Nährwerte gerundete Richtwerte. Version ${esc(APP_VER)}.</div>` },
  ];
}
function viewMe() {
  const secs = meSections(), cur = secs.find((x) => x.k === ui.meSec);
  if (cur) return `<button class="back" data-act="meSec" data-v="">‹ Profil</button>${cur.html()}`;
  return `<div class="panel plist">${secs.map((x) => `<button type="button" class="prow" data-act="meSec" data-v="${x.k}"><span class="gico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ME_ICO[x.k]}</svg></span><span class="grow"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></span><span class="chev" aria-hidden="true">›</span></button>`).join("")}</div>
    <div class="foot">Ringwaage · Version ${esc(APP_VER)}</div>`;
}
A.meSec = (v) => { ui.meSec = v || null; render(); window.scrollTo(0, 0); };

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
  S.backupAt = Date.now(); S.backupSnooze = 0; save();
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
A.editRecipe = (v) => openPicker({ kind: "recipe", rid: v });
/* eigenes Lebensmittel ändern: Name und Werte pro Portion */
A.editOwn = (v) => {
  const f = S.myfoods[+v]; if (!f) return;
  const fld = (id, l, val) => `<div><label class="lab" for="${id}">${l}</label><input id="${id}" type="text" inputmode="decimal" value="${val == null ? "" : esc(nf(val, val % 1 ? 1 : 0))}"></div>`;
  ui.sheet = { kind: "html", title: "Lebensmittel bearbeiten", html: `<label class="lab" for="oN">Name</label><input id="oN" type="text" maxlength="80" value="${esc(f.n)}">
    <div class="two">${fld("oK", "kcal", f.k)}${fld("oP", "Eiweiß g", f.p)}${fld("oKH", "Kohlenhydrate g", f.kh)}${fld("oF", "Fett g", f.fe)}</div><div class="sub small" style="margin-top:6px">Werte pro Portion.</div>
    <button class="btn full" style="margin-top:12px" data-act="saveOwn" data-v="${v}">Speichern</button>` };
  render();
};
A.saveOwn = (v) => {
  const f = S.myfoods[+v], n = (document.getElementById("oN").value || "").trim();
  if (!f || !n) return toast("Bitte einen Namen eingeben.");
  const g = (id, max) => { const x = num(document.getElementById(id).value); return x == null ? null : Math.max(0, Math.min(max, x)); };
  const k = g("oK", 5000), p = g("oP", 400), kh = g("oKH", 800), fe = g("oF", 400);
  Object.assign(f, { n: n.slice(0, 80), p: r1(p || 0), kh: kh == null ? f.kh : r1(kh), fe: fe == null ? f.fe : r1(fe) });
  f.k = Math.round(k != null ? k : (f.p || 0) * 4 + (f.kh || 0) * 4 + (f.fe || 0) * 9);
  save(); ui.sheet = null; toast("Gespeichert"); render();
};
