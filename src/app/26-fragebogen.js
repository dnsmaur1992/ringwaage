/* ---------- Fragebogen ---------- */
/* diese Schritte gibt es nur, wenn ein automatischer Plan gewünscht ist */
const PLAN_STEPS = ["diet", "faith", "intol", "cook"];
const ONB_STEPS = ["hello", "you", "weight", "sport", "daily", "meals", "plan", "diet", "faith", "intol", "cook", "health", "summary"];
const HEALTH = { ed: "Essstörung (jetzt oder früher)", preg: "Schwanger oder in der Stillzeit", diab: "Diabetes", kidney: "Nierenerkrankung", thyroid: "Schilddrüse", meds: "Medikamente, die das Gewicht beeinflussen" };
const DISLIKES = ["salmon", "tuna", "shrimp", "lamb", "lentils", "chickpeas", "kidney", "tofu", "skyr", "cottage", "feta", "couscous", "quinoa", "spinach", "broccoli", "zucchini", "coconut", "dates", "avocado", "pork"];
/* Schritte pro Tag: zählen nicht extra, sondern helfen beim Alltagsfaktor (DGE-PAL). Grobe Zuordnung:
   unter 5.000 sitzend · 5.000–8.000 eher sitzend · 8.000–12.000 viel unterwegs · über 12.000 sehr aktiv */
const STEP_OPTS = [["lt5", "< 5.000"], ["5to8", "5–8.000"], ["8to12", "8–12.000"], ["gt12", "> 12.000"]];
const STEP_WORK = { lt5: "sit", "5to8": "sit", "8to12": "stand", gt12: "stand" };
const WORK_RANK = { sit: 0, stand: 1, phys: 2 };
function stepHint(d) {
  const w = STEP_WORK[d.steps];
  if (!w || WORK_RANK[w] <= WORK_RANK[d.work || "sit"]) return d.steps ? `<div class="sub small" style="margin-top:6px">Schritte zählen nicht extra – sie stecken im Alltagsfaktor oben. Training aus Ringzeit kommt getrennt dazu. ${wLink("schritte", "Was Schritte bewirken ›")}</div>` : "";
  return `<div class="note gold">Mit so vielen Schritten passt eher „Viel stehend oder unterwegs“ – auch bei sitzender Arbeit. Gemeint ist der ganze Tag ohne Sport.<div style="margin-top:8px"><button type="button" class="btn sm sec" data-o="work" data-v="stand">Übernehmen</button></div></div>`;
}
function startOnb(step = 0) { ui.onb = { step, d: JSON.parse(JSON.stringify(P())), kg: lastW() ? nf(lastW().kg) : "" }; if (ui.onb.d.comp == null) ui.onb.d.comp = { date: "", wc: "", name: "" }; render(); }
function viewOnb() {
  if (!ui.onb) { ui.onb = { step: 0, d: JSON.parse(JSON.stringify(P())), kg: lastW() ? nf(lastW().kg) : "" }; if (ui.onb.d.comp == null) ui.onb.d.comp = { date: "", wc: "", name: "" }; }
  const o = ui.onb, d = o.d, st = ONB_STEPS[o.step], a = age(d), isAdult = a != null && a >= 18;
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button type="button" data-o="${key}" data-v="${v}" aria-pressed="${String(d[key]) === String(v)}">${l}</button>`).join("")}</div>`;
  const opt = (key, v, title, desc) => `<button type="button" class="opt" data-o="${key}" data-v="${v}" aria-pressed="${d[key] === v}"><b>${title}</b>${desc ? `<span>${desc}</span>` : ""}</button>`;
  const multi = (key, v, l) => `<button type="button" class="chip" data-om="${key}" data-v="${v}" aria-pressed="${(d[key] || []).includes(v)}">${l}</button>`;
  let h = `<div class="onb"><div class="prog">${ONB_STEPS.map((_, i) => `<i class="${i <= o.step ? "on" : ""}"></i>`).join("")}</div>`;
  if (st === "hello") {
    const loc = rzLocal();
    h += `<div class="seg" style="margin:0 0 14px" data-notr>${[["de", "Deutsch"], ["en", "English"]].map(([v, l]) => `<button data-act="lang" data-v="${v}" aria-pressed="${LANG === v}">${l}</button>`).join("")}</div><div class="brand" style="font-size:34px">Ring<i>waage</i></div><h1>Gewicht, Essen und Erholung – passend zu deinem Training</h1>
      <div class="sub">Ringwaage ergänzt Ringzeit. In ein paar Fragen stellen wir dein Ziel, deine Ernährungsform und deinen Alltag ein. Daraus entstehen deine Zielwerte und ein Wochenplan mit Einkaufsliste. Alles bleibt auf deinem Handy.</div>
      <div class="panel gold" style="margin-top:16px"><h3>Schon Ringzeit-Nutzer?</h3><div class="sub small">Dann übernimm Geburtsdatum, Größe, Gewichte, Einheiten und Turniere – das spart Tipparbeit.</div>
      <div class="note">In Ringzeit unter Profil → Ringwaage auf „Abgleichen“ tippen, dann hier:</div><div class="acts">${loc ? '<button class="btn" data-act="rzLocalOnb">Aus Ringzeit übernehmen</button>' : ""}<button class="btn" data-act="syncOnb">Mit Ringzeit abgleichen</button></div><details style="margin-top:8px"><summary>Andere Wege ▾</summary><div class="acts"><button class="btn sec" data-act="rzFileOnb">Sicherung wählen</button><button class="btn sec" data-act="rzPasteOnb">Text einfügen</button></div></details>${S.rz ? `<div class="note gold">✓ Ringzeit-Daten übernommen.</div>` : ""}</div>
      <button class="btn ghost sm" data-act="import">Ringwaage-Sicherung laden</button>`;
  } else if (st === "you") {
    h += `<h1>Über dich</h1><div class="sub">Für die Berechnung deines Bedarfs.</div>
      <label class="lab" for="oName">Vorname (freiwillig)</label><input id="oName" data-f="name" type="text" maxlength="30" value="${esc(d.name)}">
      <label class="lab" for="oBirth">Geburtsdatum</label><input id="oBirth" data-f="birth" type="date" min="1930-01-01" max="${iso(today())}" value="${esc(d.birth)}">
      <span class="lab">Geschlecht (für die Formel)</span>${seg("sex", [["m", "Männlich"], ["f", "Weiblich"], ["x", "Keine Angabe"]])}
      <label class="lab" for="oH">Größe in cm</label><input id="oH" data-f="height" type="text" inputmode="numeric" value="${esc(d.height)}" placeholder="z. B. 178">`;
  } else if (st === "weight") {
    h += `<h1>Gewicht & Ziel</h1><label class="lab" for="oKg">Aktuelles Gewicht in kg</label><input id="oKg" data-kg="1" type="text" inputmode="decimal" value="${esc(o.kg)}" placeholder="z. B. 74,5">`;
    if (a != null && a < 15) h += `<div class="note gold">Bis 15 stellt Ringwaage keine Gewichtsziele ein. Du kannst dein Gewicht trotzdem festhalten – und Trinken, Schlaf und Essen im Blick behalten.</div>`;
    else {
      h += `<span class="lab">Was willst du erreichen?</span>${isAdult ? opt("goal", "lose", "Abnehmen", "Langsam und ohne Leistungsverlust") : ""}${opt("goal", "keep", "Gewicht halten", "Fit bleiben, Klasse halten")}${opt("goal", "gain", "Aufbauen", "Muskeln und Kraft zulegen")}`;
      if (!isAdult) h += `<div class="note">Unter 18 bietet Ringwaage kein Abnehmen an – im Wachstum braucht dein Körper genug Energie. Sprich mit Trainer und Eltern, wenn es um Gewicht geht.</div>`;
      if (d.goal === "lose" && isAdult) h += `<span class="lab">Tempo</span>${seg("pace", [["slow", "Sanft (~0,25 kg/Woche)"], ["mid", "Moderat (~0,5 kg/Woche)"], ["fast", "Zügig (~1 % des Gewichts/Woche)"]])}${d.pace === "fast" ? `<div class="note gold">Zügig heißt bei ${nf(Math.round((num(o.kg) || curKg() || 80) * 0.9) / 100)} kg rund ${nf(Math.round((num(o.kg) || curKg() || 80) * 9) / 1000)} kg pro Woche. Das klappt gut für einige Wochen, kostet aber eher Kraft und Schnelligkeit. Vor Turnieren und in harten Trainingsphasen lieber „Moderat“.</div>` : ""}`;
      if (d.goal !== "keep") h += `<label class="lab" for="oT">Zielgewicht in kg (freiwillig)</label><input id="oT" data-f="target" type="text" inputmode="decimal" value="${esc(d.target)}">`;
    }
  } else if (st === "sport") {
    const c = d.comp || {};
    h += `<h1>Sport & Wettkampf</h1><span class="lab">Deine Sportart</span><div class="chips">${Object.entries(SPORTS).map(([k, l]) => `<button class="chip" data-o="sport" data-v="${k}" aria-pressed="${d.sport === k}">${l}</button>`).join("")}</div>
      <div class="two"><div><label class="lab" for="oDays">Eigene Einheiten/Woche</label><input id="oDays" data-f="days" type="text" inputmode="numeric" value="${d.days}"></div><div><label class="lab" for="oMin">Minuten je Einheit</label><input id="oMin" data-f="minutes" type="text" inputmode="numeric" value="${d.minutes}"></div></div>
      <div class="two"><div><label class="lab" for="oClub">Verein/Woche</label><input id="oClub" data-f="club" type="text" inputmode="numeric" value="${d.club}"></div><div><label class="lab" for="oClubM">Minuten Verein</label><input id="oClubM" data-f="clubMin" type="text" inputmode="numeric" value="${d.clubMin}"></div></div>
      <span class="lab">Wettkampf mit Gewichtsklasse geplant? (freiwillig)</span><div class="two"><div><input id="oCD" data-c="date" type="date" min="${iso(today())}" value="${esc(c.date || "")}" aria-label="Datum"></div><div><input id="oCW" data-c="wc" type="text" inputmode="decimal" value="${esc(c.wc || "")}" placeholder="Klasse bis kg" aria-label="Gewichtsklasse bis kg"></div></div>
      ${S.rz && (S.rz.comps || []).length ? `<div class="note">Turniere aus Ringzeit sind schon übernommen.</div>` : ""}`;
  } else if (st === "daily") {
    h += `<h1>Dein Alltag</h1><span class="lab">Arbeit, Schule, Studium</span>${opt("work", "sit", "Überwiegend sitzend", "Büro, Schule, Studium")}${opt("work", "stand", "Viel stehend oder unterwegs", "Handel, Pflege, Gastro")}${opt("work", "phys", "Körperlich schwer", "Bau, Handwerk, Lager")}
      <span class="lab">Schritte pro Tag (ungefähr, freiwillig)</span>${seg("steps", STEP_OPTS)}${stepHint(d)}
      <span class="lab">Schlafziel</span>${seg("sleepGoal", [[7, "7 h"], [7.5, "7,5 h"], [8, "8 h"], [9, "9 h"]])}
      <label class="lab" for="oWat">Trinkziel in Litern (leer = automatisch)</label><input id="oWat" data-f="waterGoal" type="text" inputmode="decimal" value="${esc(d.waterGoal)}" placeholder="automatisch ca. 35 ml pro kg">`;
  } else if (st === "plan") {
    h += `<h1>Ernährungsplan?</h1><div class="sub">Ringwaage ist vor allem zum Kalorienzählen da: Du trägst ein, was du isst – frei und selbst bestimmt. Einen Wochenplan kannst du jederzeit selbst zusammenstellen.</div>
      <div style="margin-top:12px">${opt("autoPlan", false, "Nein, ich bestimme selbst", "Kein automatischer Plan. Du kannst später jederzeit um einen Vorschlag bitten.")}${opt("autoPlan", true, "Ja, mach mir Vorschläge", "Wochenplan nach Ernährungsform, Glaube, Unverträglichkeiten und Kochzeiten – mit Einkaufsliste.")}</div>`;
  } else if (st === "diet") {
    h += `<h1>Wie isst du?</h1><div class="sub">Danach richtet sich dein Ernährungsplan.</div><div style="margin-top:12px">${Object.entries(DIETS).map(([k, v]) => opt("diet", k, v.n, v.d)).join("")}</div>`;
    if (d.diet === "vegan") h += `<div class="note gold">Vegan im Sport: Vitamin B12 ergänzen, auf Eisen, Jod, Kalzium und Omega-3 achten. Am besten einmal Blutwerte checken lassen.</div>`;
    if (d.diet === "paleo" || d.diet === "primal") h += `<div class="note gold">${d.diet === "paleo" ? "Paleo im Kampfsport: Plane vor und nach harten Einheiten Kohlenhydrate ein, z. B. Kartoffeln, Süßkartoffeln, Bananen oder Datteln. Kalzium und Jod brauchen Aufmerksamkeit, z. B. Mineralwasser mit viel Kalzium und Jodsalz." : "Primal im Kampfsport: Plane vor und nach harten Einheiten Kohlenhydrate ein, z. B. Kartoffeln, Süßkartoffeln, Bananen oder Datteln. Jod braucht Aufmerksamkeit, z. B. Jodsalz oder Seefisch."}<br>Reis, Quinoa und andere Getreide plant Ringwaage hier nicht ein. Mit Vegetarisch oder Vegan lässt sich das nicht kombinieren, weil sonst fast alle Eiweißquellen fehlen.<div style="margin-top:6px">${wLink("paleo", "Paleo und Primal im Kampfsport ›")}</div></div>`;
  } else if (st === "faith") {
    h += `<h1>Glaube & Kultur</h1><div class="sub">Speisevorschriften berücksichtigt der Plan automatisch.</div><div style="margin-top:12px">${Object.entries(FAITH).map(([k, v]) => opt("faith", k, v.n, "")).join("")}</div>`;
    if (d.faith === "halal") h += `<span class="lab">Ist gerade Ramadan?</span>${seg("ramadan", [[false, "Nein"], [true, "Ja – Plan für Suhur & Iftar"]])}<div class="note">Im Ramadan: Training möglichst nach dem Iftar oder kurz davor, zwischen Iftar und Suhur gut trinken. Unter 18 und mit Erkrankungen gelten oft Ausnahmen – frag deine Gemeinde oder Ärztin.<div style="margin-top:6px">${wLink("fasten", "Fasten und Ramadan ›")}</div></div>`;
  } else if (st === "intol") {
    h += `<h1>Unverträglichkeiten & Abneigungen</h1><span class="lab">Was verträgst du nicht?</span><div class="chips">${Object.entries(INTOL).map(([k, v]) => multi("intol", k, v.n)).join("")}</div>
      <span class="lab">Was magst du nicht?</span><div class="chips">${DISLIKES.map((k) => multi("dislike", k, ING[k].n.replace(/ \(.*\)/, ""))).join("")}</div><div class="note">Bei Allergien prüfe trotzdem immer die Zutatenliste der Produkte.</div>${d.diet === "primal" && (d.intol || []).includes("dairy") ? `<div class="note gold">Primal ohne Milcheiweiß ist praktisch Paleo. Ringwaage plant und erklärt dann wie bei Paleo.</div>` : ""}`;
  } else if (st === "meals") {
    h += `<h1>Mahlzeiten</h1><span class="lab">Wie oft isst du am Tag?</span>${seg("meals", [[3, "3"], [4, "4"], [5, "5"]])}<div class="sub small" style="margin-top:6px">3 = Frühstück, Mittag, Abend · 4 = plus Snack · 5 = plus zwei Snacks</div>`;
    if (isAdult) h += `<span class="lab">Kalorien mitzählen?</span>${opt("nums", true, "Mit Zahlen", "kcal und Eiweiß pro Mahlzeit, Zielspanne pro Tag")}${opt("nums", false, "Ohne Zahlen", "Nur festhalten, was du isst – Plan ohne Kalorienangaben")}`;
    else h += `<div class="note">Unter 18 zeigt Ringwaage keine Kalorien. Du bekommst einen Plan mit normalen Portionen und hältst fest, was du isst.</div>`;
  } else if (st === "cook") {
    const ck = Array.isArray(d.cook) ? d.cook : [2, 2, 2, 2, 2, 2, 2];
    h += `<h1>Wann kannst du kochen?</h1><div class="sub">Der Plan richtet sich danach. An Tagen ohne Kochen gibt es Gerichte ohne Herd oder Reste vom Vortag.</div>
      <div style="margin-top:12px">${WDL.map((w, i) => `<div class="row sp" style="margin-bottom:8px"><span style="width:92px">${w}</span><div class="seg grow">${[[2, "Kochen"], [1, "≤ 15 Min."], [0, "Nicht"]].map(([k, l]) => `<button type="button" data-ocook="${i}" data-v="${k}" aria-pressed="${ck[i] === k}">${l}</button>`).join("")}</div></div>`).join("")}</div>
      <span class="lab">Reste vom Vortag einplanen?</span>${seg("leftover", [[true, "Ja, doppelt kochen"], [false, "Nein"]])}<div class="sub small" style="margin-top:6px">Dann kochst du am Kochtag die doppelte Menge und isst am nächsten Tag mittags davon.</div>`;
  } else if (st === "health") {
    h += `<h1>Gesundheit</h1><div class="sub">Trifft etwas davon zu? Die Angaben bleiben auf deinem Gerät und ändern nur, was die App dir anzeigt.</div><div class="chips" style="margin-top:12px">${Object.entries(HEALTH).map(([k, l]) => multi("health", k, l)).join("")}</div>`;
    if ((d.health || []).includes("ed")) h += `<div class="note gold">Danke, dass du das angibst. Ringwaage zeigt dir dann keine Kalorien und keine Abnehmziele, nur Trinken, Schlaf und einen Plan mit normalen Portionen. Wenn es dir gerade nicht gut geht: Die Beratung der BZgA erreichst du unter 0221 892031.</div>`;
    else if ((d.health || []).includes("preg")) h += `<div class="note gold">In Schwangerschaft und Stillzeit plant Ringwaage kein Defizit. Sprich Ernährung und Training mit deiner Ärztin oder Hebamme ab.</div>`;
    else if ((d.health || []).length) h += `<div class="note gold">Sprich Gewichtsziele und Ernährung bitte mit deiner Ärztin oder deinem Arzt ab.${(d.health || []).includes("kidney") ? " Bei Nierenerkrankungen zeigt Ringwaage keine Eiweißziele." : ""}</div>`;
  } else if (st === "summary") {
    const e = adult(d) && !(d.health || []).includes("ed") && d.nums !== false ? energyPreview(d, o.kg) : null;
    h += `<h1>${d.name ? esc(d.name) + ", d" : "D"}ein Start</h1><div class="panel"><div class="kv">
      <span>Ziel</span><span>${{ lose: "Abnehmen", keep: "Halten", gain: "Aufbauen" }[effGoal(d)]}</span>
      ${e ? `<span>Grundumsatz</span><span>ca. ${n0(e.bmr)} kcal</span><span>Bedarf</span><span>${n0(e.need[0])}–${n0(e.need[1])} kcal</span><span>Dein Ziel</span><span><b>${n0(e.tgt[0])}–${n0(e.tgt[1])} kcal</b></span>${e.prot ? `<span>Eiweiß</span><span>${e.prot[0]}–${e.prot[1]} g</span>` : ""}` : ""}
      <span>Plan</span><span>${d.autoPlan ? esc(DIETS[d.diet].n) + (d.faith !== "none" ? ", " + esc(FAITH[d.faith].n) : "") : "selbst bestimmt"}</span><span>Mahlzeiten</span><span>${d.meals} pro Tag</span>
      <span>Schlaf</span><span>${nf(d.sleepGoal, 1)} h</span></div></div>
      ${e && e.floored ? `<div class="note gold">Deine Zielspanne liegt am Grundumsatz – weniger zeigt Ringwaage nie an.</div>` : ""}
      ${e ? `<div class="note">Schätzwerte aus einer Formel. Hast du an einem vergangenen Tag wirklich alles eingetragen, hake ihn im Tagebuch als „vollständig erfasst“ ab – nach 14 solchen Tagen am Stück schätzt Ringwaage unter „Verlauf“ zusätzlich, was deine eigenen Daten sagen.</div>` : ""}
      <div class="note">Training aus Ringzeit kommt nur dazu, wenn du abgleichst (Profil → Ringzeit) – nicht automatisch im Hintergrund.</div>`;
  }
  const last = o.step === ONB_STEPS.length - 1;
  h += `<div class="foot">${o.step > 0 ? '<button class="btn sec" data-act="onbBack">Zurück</button>' : P().done ? '<button class="btn sec" data-act="onbCancel">Abbrechen</button>' : ""}<button class="btn" data-act="onbNext">${last ? "Plan erstellen & loslegen" : o.step === 0 ? "Los geht's" : "Weiter"}</button></div></div>`;
  return h;
}
function energyPreview(d, kgRaw) {
  const saved = S.profile, savedW = S.weights;
  const kg = num(kgRaw);
  S.profile = d;
  if (kg && !savedW.length) S.weights = [{ date: iso(today()), kg }];
  const e = energy(d);
  S.profile = saved; S.weights = savedW;
  return e;
}
function onbRead() {
  const o = ui.onb; if (!o) return;
  document.querySelectorAll("[data-f]").forEach((el) => (o.d[el.dataset.f] = el.value.trim()));
  document.querySelectorAll("[data-c]").forEach((el) => (o.d.comp[el.dataset.c] = el.value.trim()));
  const k = document.querySelector("[data-kg]"); if (k) o.kg = k.value.trim();
}
function onbCheck() {
  const o = ui.onb, d = o.d, st = ONB_STEPS[o.step];
  if (st === "you") {
    if (!d.birth || parse(d.birth) > today()) return "Bitte dein Geburtsdatum eintragen.";
    if (!d.sex) return "Bitte eine Angabe zum Geschlecht wählen (oder „Keine Angabe“).";
    if (!(num(d.height) >= 120 && num(d.height) <= 230)) return "Bitte eine Größe zwischen 120 und 230 cm eintragen.";
    if (age(d) < 18 && d.goal === "lose") d.goal = "keep";
  }
  if (st === "weight") {
    if (!(num(o.kg) >= 25 && num(o.kg) <= 250)) return "Bitte dein aktuelles Gewicht eintragen.";
    if (d.target && !(num(d.target) >= 25 && num(d.target) <= 250)) return "Das Zielgewicht sieht nicht richtig aus.";
    if (num(d.target) && d.goal === "lose" && num(d.target) >= num(o.kg)) return "Zum Abnehmen sollte das Ziel unter deinem Gewicht liegen.";
    if (num(d.target) && d.goal === "lose" && num(d.height) && num(d.target) / (num(d.height) / 100) ** 2 < 18.5) return "Dieses Zielgewicht liegt im Untergewicht. Bitte wähle ein höheres Ziel.";
  }
  if (st === "sport") {
    for (const k of ["days", "club"]) { const v = num(d[k]); d[k] = v == null ? 0 : Math.max(0, Math.min(14, Math.round(v))); }
    for (const k of ["minutes", "clubMin"]) { const v = num(d[k]); d[k] = v == null ? 60 : Math.max(10, Math.min(300, Math.round(v))); }
    if (d.comp.date && !num(d.comp.wc)) return "Bitte die Gewichtsklasse eintragen – oder das Datum leeren.";
  }
  if (st === "daily" && d.waterGoal && !(num(d.waterGoal) >= 1 && num(d.waterGoal) <= 6)) return "Bitte ein Trinkziel zwischen 1 und 6 Litern – oder leer lassen.";
  return null;
}
function onbFinish() {
  const o = ui.onb, d = o.d;
  if (!(d.comp && d.comp.date && num(d.comp.wc))) d.comp = null; else d.comp = { date: d.comp.date, wc: num(d.comp.wc), name: d.comp.name || "" };
  if (d.faith !== "halal") d.ramadan = false;
  if (under15(d)) { d.goal = "keep"; d.target = ""; }
  d.done = true;
  // ab wann das aktuelle Ziel gilt – die automatische Korrektur wertet erst Wochen danach aus
  const old = S.profile; if (!old.done || old.goal !== d.goal || old.pace !== d.pace || old.target !== d.target) d.goalAt = iso(today());
  S.profile = d;
  const kg = num(o.kg), t = iso(today());
  if (kg && (!lastW() || lastW().kg !== kg || lastW().date !== t)) { S.weights = S.weights.filter((w) => w.date !== t); S.weights.push({ date: t, kg: Math.round(kg * 10) / 10 }); S.weights.sort((a, b) => a.date.localeCompare(b.date)); }
  if (!S.weights.length) S.profile.startKg = kg;
  ui.onb = null; S.plan = null; ensurePlan(); save(); ui.tab = "today"; render(); scrollTo(0, 0);
}

/* übernimmt beim Fragebogen, was der Ringzeit-Import ins Profil geschrieben hat */
function pickPrefill() { const p = P(); const o = {}; for (const k of ["birth", "sex", "height", "sport", "days", "minutes", "club", "clubMin", "work"]) if (p[k] !== "" && p[k] != null) o[k] = p[k]; return o; }

/* Aktionen */
/* nächster/vorheriger Schritt; Plan-Fragen werden ohne autoPlan übersprungen */
function onbMove(dir) {
  let i = ui.onb.step + dir;
  while (i > 0 && i < ONB_STEPS.length - 1 && !ui.onb.d.autoPlan && PLAN_STEPS.includes(ONB_STEPS[i])) i += dir;
  ui.onb.step = i; render(); scrollTo(0, 0);
}
A.onbBack = () => { onbRead(); onbMove(-1); };
A.onbCancel = (v, t, a) => {
  ui.onb = null; render();
};
A.onbNext = (v, t, a) => {
  onbRead(); const err = onbCheck(); if (err) return toast(err);
  if (ui.onb.step === ONB_STEPS.length - 1) return onbFinish();
  onbMove(1);
};
