/* ---------- Ringzeit-Daten ---------- */
const rzLog = () => (S.rz && S.rz.log) || [];
/* Welche Tage kennt Ringwaage aus Ringzeit sicher? (Review 01.12.2026)
   S.rz.range = { from, to } – der Zeitraum, den die übernommenen Daten abdecken. Nur dort gilt „keine Einheit“ als Ruhetag.
   Tage nach range.to sind „noch nicht abgeglichen“: dort rechnet Ringwaage mit dem Wochenschnitt aus dem Fragebogen.
   Alte Daten ohne range: wie bisher das Abgleich-Datum und die 30 Tage davor. */
function rzRange() {
  if (!S.rz || !S.rz.at) return null;
  if (S.rz.range && S.rz.range.from && S.rz.range.to) return S.rz.range;
  return { from: iso(addDays(parse(S.rz.at), -30)), to: S.rz.at };
}
const rzCovers = (d) => { const r = rzRange(); return !!r && d >= r.from && d <= r.to; };
const rzPending = (d) => { const r = rzRange(); return !!r && d > r.to; };
/* Tage seit dem letzten übernommenen Stand (null ohne Ringzeit-Daten) */
const rzAge = () => { const r = rzRange(); return r ? daysBetween(parse(r.to), today()) : null; };
const rzActual = () => rzCovers(iso(today()));
/* Einheiten eines Zeitraums ersetzen, alles außerhalb bleibt – so zählt wiederholtes Übernehmen nichts doppelt,
   in Ringzeit geänderte oder gelöschte Einheiten werden übernommen, ältere Einheiten gehen nicht verloren. */
function rzMergeLog(log, range, how, extra = {}) {
  const old = S.rz || {}, keep = (old.log || []).filter((e) => e.date < range.from || e.date > range.to);
  const inR = log.filter((e) => e.date >= range.from && e.date <= range.to);
  const or = old.range, joined = or && or.to >= iso(addDays(parse(range.from), -1)) && or.from <= range.to;
  S.rz = { ...old, at: iso(today()), ts: Date.now(), how, sync: how === "sync" || !!old.sync, log: [...keep, ...inR].sort((a, b) => a.date.localeCompare(b.date)),
    range: { from: joined && or.from < range.from ? or.from : range.from, to: joined && or.to > range.to ? or.to : range.to }, n: inR.length, ...extra };
  return inR.length;
}
/* kcal einer absolvierten Einheit (netto, ohne Grundumsatz) – Vorgabe Betreiber 01.12.2026:
   MET nach Compendium of Physical Activities 2024: Kickboxen 7,3 · Kampfkunst mittleres Tempo 10,3 · Sandsack 5,8 ·
   Boxen-Sparring 7,8 · Zirkel/Kondition 8,0 · Krafttraining ca. 5 · Mobility ca. 2,5.
   Zuordnung nach Art der Einheit (Ringzeit-Typ) und Sportart; mit der Anstrengung skaliert: RPE 5 = Grundwert, je Stufe ±10 %
   (fehlt die Anstrengung, gilt 5). kcal = (MET − 1) × kg × Minuten / 60, als Spanne ±15 %. */
const MET = { kick: 7.3, art: 10.3, bag: 5.8, spar: 7.8, circ: 8.0, str: 5.0, mob: 2.5 };
function sessMet(e) {
  const sp = e.sport || "kickboxing", fight = sp === "taekwondo" ? MET.art : sp === "boxing" ? MET.bag : MET.kick;
  // T Technik · C Technik & Kondition · P Sparring · S Kraft · K Kondition · M Mobility · V Verein (nach Sportart)
  const base = { T: fight, C: MET.circ, P: MET.spar, S: MET.str, K: MET.circ, M: MET.mob, V: sp === "boxing" ? MET.spar : fight }[e.type] ?? fight;
  const rpe = e.rpe >= 1 && e.rpe <= 10 ? e.rpe : 5;
  return Math.max(1, base * (1 + 0.1 * (rpe - 5)));
}
const sessKcal = (e, kg) => Math.max(0, (sessMet(e) - 1) * kg * (Math.min(600, +e.minutes || 0) / 60));
/* Trainings-kcal eines Tages als Spanne { lo, mid, hi } (±15 %) */
function dayTrain(dateStr, kg = kgAt(dateStr)) {
  const mid = rzLog().filter((e) => e.date === dateStr).reduce((a, e) => a + sessKcal(e, kg || 70), 0);
  return { lo: mid * 0.85, mid, hi: mid * 1.15 };
}
const dayTrainKcal = (dateStr, kg) => dayTrain(dateStr, kg).mid;
const rzMin = (dateStr) => rzLog().filter((e) => e.date === dateStr).reduce((a, e) => a + (+e.minutes || 0), 0);
function nextComp() {
  const t = iso(today()), list = [];
  const p = P();
  if (p.comp && p.comp.date && p.comp.date >= t) list.push({ ...p.comp, src: "own" });
  for (const c of (S.rz && S.rz.comps) || []) if (c.date >= t && (c.kind || "comp") === "comp") list.push({ ...c, src: "rz" });
  list.sort((a, b) => a.date.localeCompare(b.date));
  return list.find((c) => num(c.wc)) || list[0] || null;
}
function classPath() {
  const nc = nextComp(), kg = curKg();
  if (!nc || !num(nc.wc) || !kg || under15()) return null;
  const days = daysBetween(today(), parse(nc.date)), diff = Math.round((kg - num(nc.wc)) * 10) / 10;
  const perWeek = diff > 0 && days >= 7 ? diff / (days / 7) : null;
  return { nc, kg, wc: num(nc.wc), diff, days, perWeek, steep: (perWeek != null && perWeek > kg * 0.01) || (diff > 0 && days < 7) };
}

/* ---------- Ringzeit-Import ---------- */
function rzLocal() { try { const r = localStorage.getItem("ringzeit.v1"); const o = r && JSON.parse(r); return o && o.profile ? o : null; } catch (e) { return null; } }
function rzApply(d, prefill) {
  if (!d || typeof d !== "object" || !d.profile) return false;
  const rp = d.profile, p = P();
  let nw = 0;
  for (const w of Array.isArray(d.weights) ? d.weights.slice(-3000) : []) {
    if (!w || !/^\d{4}-\d\d-\d\d$/.test(w.date) || !(w.kg >= 25 && w.kg <= 250)) continue;
    if (!S.weights.some((x) => x.date === w.date)) { S.weights.push({ date: w.date, kg: Math.round(w.kg * 10) / 10 }); nw++; }
  }
  S.weights.sort((a, b) => a.date.localeCompare(b.date));
  const log = (Array.isArray(d.log) ? d.log.slice(-5000) : []).filter((e) => e && /^\d{4}-\d\d-\d\d$/.test(e.date)).map((e) => ({ date: e.date, minutes: Math.max(0, Math.min(600, +e.minutes || 0)), rpe: +e.rpe || null, type: String(e.type || "").slice(0, 2), src: e.src === "club" ? "club" : "own", sport: ["kickboxing", "boxing", "taekwondo"].includes(e.sport) ? e.sport : d.profile.sport || "kickboxing" })).slice(-500);
  const comps = (Array.isArray(rp.comps) ? rp.comps : []).filter((c) => c && /^\d{4}-\d\d-\d\d$/.test(c.date)).map((c) => ({ date: c.date, name: String(c.name || "").slice(0, 60), wc: num(c.wc), kind: /^[a-z]{1,12}$/.test(c.kind) ? c.kind : "comp" }));
  // Sicherungsdatei: deckt die ganze darin enthaltene Zeit bis heute ab
  const first = log.length ? log.reduce((m, e) => (e.date < m ? e.date : m), log[0].date) : iso(today());
  rzMergeLog(log, { from: first, to: iso(today()) }, "file", { comps, nw });
  if (prefill) {
    if (!p.birth && /^\d{4}-\d\d-\d\d$/.test(rp.birth || "")) p.birth = rp.birth;
    if (!p.sex && ["m", "f"].includes(rp.sex)) p.sex = rp.sex;
    if (!p.height && +rp.height >= 120 && +rp.height <= 230) p.height = String(+rp.height);
    if (typeof rp.sport === "string" && Object.prototype.hasOwnProperty.call(SPORTS, rp.sport)) p.sport = rp.sport;
    if (Array.isArray(rp.days)) p.days = Math.min(14, rp.days.length);
    if (+rp.minutes > 0 && +rp.minutes <= 600) p.minutes = +rp.minutes;
    if (rp.club && Array.isArray(rp.club.days)) { p.club = Math.min(14, rp.club.days.length); if (+rp.club.minutes > 0 && +rp.club.minutes <= 600) p.clubMin = +rp.club.minutes; }
    if (["sit", "stand", "phys"].includes(rp.work)) p.work = rp.work;
  }
  save();
  toast(`Ringzeit übernommen: ${nw} neue Gewichte, ${log.length} Einheiten`);
  return true;
}
/* Dateiauswahl: das Feld steckt fest in der Seite (iOS meldet sonst keine Auswahl) und hat keinen Typfilter
   (iOS graut .json-Dateien sonst manchmal aus). Fehler werden immer gemeldet. */
function pickFile(cb) {
  let inp = document.getElementById("filePick");
  if (!inp) { inp = document.createElement("input"); inp.type = "file"; inp.id = "filePick"; inp.hidden = true; document.body.appendChild(inp); }
  inp.value = "";
  inp.onchange = () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    if (f.size > 20 * 1024 * 1024) return toast("Diese Datei ist zu groß für eine Sicherung.");
    const r = new FileReader();
    r.onload = () => cb(parseBackup(String(r.result || "")));
    r.onerror = () => toast("Die Datei ließ sich nicht lesen. Versuch „Text einfügen“.");
    r.readAsText(f);
  };
  inp.click();
}
const parseBackup = (txt) => { if (txt.length > 20e6) return { bad: true }; try { return JSON.parse(txt.trim().replace(/^\uFEFF/, "")); } catch (e) { return { bad: true }; } };
/* Ringzeit-Sicherung anwenden, mit verständlicher Meldung */
function rzTake(o, prefill) {
  if (!o || o.bad) return toast("Das ist keine lesbare Sicherungsdatei (.json).");
  if (o.app === APP_ID) return toast("Das ist eine Ringwaage-Sicherung – die lädst du unter Profil → Importieren.");
  if (!/^ringzeit/.test(o.app || "") || !o.data || !o.data.profile) return toast("Das ist keine Ringzeit-Sicherung.");
  rzApply(o.data, prefill);
  if (ui.onb) { ui.onb.d = { ...ui.onb.d, ...pickPrefill() }; if (lastW()) ui.onb.kg = nf(lastW().kg); }
  ui.sheet = null; render();
}
function importAny(o, prefill) {
  if (o && /^ringzeit/.test(o.app || "")) return rzTake(o, prefill);
  if (o && o.app === APP_ID && o.data && o.data.profile) {
    return ask("Diese Sicherung ersetzt alle Daten in Ringwaage.", "Sicherung laden", () => { S = hydrate(o.data); save(); toast("Sicherung geladen"); ui.onb = null; });
  }
  toast("Diese Datei kann Ringwaage nicht lesen.");
}

/* Aktionen */
A.rzLocalOnb = A.rzLocal = (v, t, a) => {
  const o = rzLocal(); if (o) { rzApply(o, a === "rzLocalOnb"); if (ui.onb) ui.onb.d = { ...ui.onb.d, ...pickPrefill() }; render(); }
};
A.rzFileOnb = A.rzFile = (v, t, a) => pickFile((o) => rzTake(o, a === "rzFileOnb"));
/* Ausweg: Text der Sicherung einfügen (z. B. aus Ringzeits Kopier-Ansicht oder der Dateien-App) */
A.rzPasteOnb = A.rzPaste = (v, t, a) => {
  ui.sheet = { kind: "html", title: "Ringzeit-Text einfügen", html: `<div class="sub small">In Ringzeit Profil → Exportieren. Kommt ein Textfeld, alles kopieren. Sonst die gesicherte Datei in der Dateien-App öffnen, Text markieren und kopieren. Dann hier einfügen:</div><textarea id="rzTxt" style="min-height:160px;margin-top:8px" placeholder='{"app":"ringzeit", …'></textarea><button class="btn full" style="margin-top:10px" data-act="rzPasteGo" data-v="${a === "rzPasteOnb" ? 1 : 0}">Übernehmen</button>` };
  render();
};
A.rzPasteGo = (v) => rzTake(parseBackup((document.getElementById("rzTxt") || {}).value || ""), v === "1");
