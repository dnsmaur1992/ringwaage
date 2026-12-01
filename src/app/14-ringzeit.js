/* ---------- Ringzeit-Daten ---------- */
const rzLog = () => (S.rz && S.rz.log) || [];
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
  for (const w of Array.isArray(d.weights) ? d.weights : []) {
    if (!w || !/^\d{4}-\d\d-\d\d$/.test(w.date) || !(w.kg >= 25 && w.kg <= 250)) continue;
    if (!S.weights.some((x) => x.date === w.date)) { S.weights.push({ date: w.date, kg: Math.round(w.kg * 10) / 10 }); nw++; }
  }
  S.weights.sort((a, b) => a.date.localeCompare(b.date));
  const log = (Array.isArray(d.log) ? d.log : []).filter((e) => e && /^\d{4}-\d\d-\d\d$/.test(e.date)).map((e) => ({ date: e.date, minutes: Math.max(0, Math.min(600, +e.minutes || 0)), rpe: +e.rpe || null, type: String(e.type || "").slice(0, 2), src: e.src === "club" ? "club" : "own" })).slice(-500);
  const comps = (Array.isArray(rp.comps) ? rp.comps : []).filter((c) => c && /^\d{4}-\d\d-\d\d$/.test(c.date)).map((c) => ({ date: c.date, name: String(c.name || "").slice(0, 60), wc: num(c.wc), kind: c.kind || "comp" }));
  S.rz = { at: iso(today()), log, comps };
  if (prefill) {
    if (!p.birth && /^\d{4}-\d\d-\d\d$/.test(rp.birth || "")) p.birth = rp.birth;
    if (!p.sex && ["m", "f"].includes(rp.sex)) p.sex = rp.sex;
    if (!p.height && +rp.height >= 120 && +rp.height <= 230) p.height = String(rp.height);
    if (SPORTS[rp.sport]) p.sport = rp.sport;
    if (Array.isArray(rp.days)) p.days = rp.days.length;
    if (+rp.minutes) p.minutes = +rp.minutes;
    if (rp.club && Array.isArray(rp.club.days)) { p.club = rp.club.days.length; if (+rp.club.minutes) p.clubMin = +rp.club.minutes; }
    if (["sit", "stand", "phys"].includes(rp.work)) p.work = rp.work;
  }
  save();
  toast(`Ringzeit übernommen: ${nw} neue Gewichte, ${log.length} Einheiten`);
  return true;
}
function pickFile(cb) {
  const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".json,application/json";
  inp.onchange = () => { const f = inp.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { let o = null; try { o = JSON.parse(r.result); } catch (e) {} cb(o); }; r.readAsText(f); };
  inp.click();
}
function importAny(o, prefill) {
  if (o && o.app === "ringzeit" && o.data) { rzApply(o.data, prefill); return render(); }
  if (o && o.app === "ringzeit-dev" && o.data) { rzApply(o.data, prefill); return render(); }
  if (o && o.app === APP_ID && o.data && o.data.profile) {
    return ask("Diese Sicherung ersetzt alle Daten in Ringwaage.", "Sicherung laden", () => { S = hydrate(o.data); save(); toast("Sicherung geladen"); ui.onb = null; });
  }
  toast("Diese Datei kann Ringwaage nicht lesen.");
}

/* Aktionen */
A.rzLocalOnb = A.rzLocal = (v, t, a) => {
  const o = rzLocal(); if (o) { rzApply(o, a === "rzLocalOnb"); if (ui.onb) ui.onb.d = { ...ui.onb.d, ...pickPrefill() }; render(); }
};
A.rzFileOnb = A.rzFile = (v, t, a) => {
  pickFile((o) => { if (!o || !/^ringzeit/.test(o.app || "") || !o.data) return toast("Das ist keine Ringzeit-Sicherung."); rzApply(o.data, a === "rzFileOnb"); if (ui.onb) { ui.onb.d = { ...ui.onb.d, ...pickPrefill() }; if (lastW()) ui.onb.kg = nf(lastW().kg); } render(); });
};
