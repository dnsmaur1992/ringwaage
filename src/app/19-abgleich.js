/* ---------- Abgleich mit Ringzeit über die Zwischenablage ----------
   Beide Apps sind auf dem iPhone getrennt (eigener Speicher je Home-Bildschirm-App). Ein Tipp auf „Abgleichen“:
   1. liest die Zwischenablage – liegt dort ein Paket von Ringzeit, wird es übernommen,
   2. legt das eigene Paket in die Zwischenablage, das die andere App beim nächsten Abgleichen liest.
   Paket (gleiches Format in Ringzeit, src/app/38c-ringwaage-sync.js im Repo ringzeit-dev):
   { sync: "ringwaage-sync", v: 1, from: "ringzeit"|"ringwaage", at, profile: { birth, sex, height, at }, weights: [{date,kg}],
     log: [{date, minutes, rpe, type, src, sport}] (nur Ringzeit), comps: [{date, name, wc, kind}] (nur Ringzeit) }
   Regeln: Gewichte – fehlende Tage kommen dazu, am selben Tag gilt der Wert aus Ringwaage. Profil – die neuere Änderung gewinnt. */
const SYNC_TAG = "ringwaage-sync";
/* merkt sich, wann Geburtsdatum/Geschlecht/Größe hier zuletzt geändert wurden */
function syncStamp() {
  const p = P(), cur = { birth: p.birth || "", sex: p.sex || "", height: p.height ? String(p.height) : "" }, l = p.syncP || {};
  // leere Angaben zählen nicht als Änderung (at 0), damit sie nie Werte der anderen App überschreiben
  if (l.birth !== cur.birth || l.sex !== cur.sex || String(l.height || "") !== cur.height) { p.syncP = { ...cur, at: cur.birth || cur.height ? Date.now() : 0 }; save(); }
  return p.syncP;
}
const syncPacket = () => JSON.stringify({ sync: SYNC_TAG, v: 1, from: "ringwaage", at: new Date().toISOString(), profile: syncStamp(), weights: S.weights.slice(-400) });
function syncParse(txt) {
  if (String(txt || "").length > 5e6) return null;
  try { const o = JSON.parse(String(txt || "").trim()); return o && o.sync === SYNC_TAG && o.v === 1 ? o : null; } catch (e) { return null; }
}
const okDate = (d) => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d);
/* Paket von Ringzeit übernehmen; gibt eine kurze Zusammenfassung zurück */
function syncMerge(o) {
  if (o.from !== "ringzeit") return null;
  const log = (Array.isArray(o.log) ? o.log.slice(-5000) : []).filter((e) => e && okDate(e.date)).map((e) => ({ date: e.date, minutes: Math.max(0, Math.min(600, +e.minutes || 0)), rpe: +e.rpe >= 1 && +e.rpe <= 10 ? +e.rpe : null, type: String(e.type || "").slice(0, 2), src: e.src === "club" ? "club" : "own", sport: ["kickboxing", "boxing", "taekwondo"].includes(e.sport) ? e.sport : "kickboxing" })).slice(-500);
  const comps = (Array.isArray(o.comps) ? o.comps : []).filter((c) => c && okDate(c.date)).map((c) => ({ date: c.date, name: String(c.name || "").slice(0, 60), wc: num(c.wc), kind: /^[a-z]{1,12}$/.test(c.kind) ? c.kind : "comp" }));
  // Zeitraum, den das Paket abdeckt: aus dem Paket (Ringzeit ab Teil 62), sonst die festen 120 Tage bis zum Paketdatum
  const pd = typeof o.at === "string" && !isNaN(Date.parse(o.at)) ? iso(new Date(o.at)) : iso(today());
  const to0 = o.range && okDate(o.range.to) ? o.range.to : pd, from0 = o.range && okDate(o.range.from) ? o.range.from : iso(addDays(parse(to0), -120));
  const range = { from: from0 <= to0 ? from0 : to0, to: to0 > iso(today()) ? iso(today()) : to0 };
  let nw = 0;
  for (const w of Array.isArray(o.weights) ? o.weights.slice(-3000) : []) {
    if (!w || !okDate(w.date) || !(w.kg >= 25 && w.kg <= 250) || S.weights.some((x) => x.date === w.date)) continue;
    S.weights.push({ date: w.date, kg: Math.round(w.kg * 10) / 10 }); nw++;
  }
  S.weights.sort((a, b) => a.date.localeCompare(b.date));
  rzMergeLog(log, range, "sync", { comps, nw });
  let prof = false;
  const mine = syncStamp(), rp = o.profile;
  if (rp && !(+rp.at > (+mine.at || 0))) {
    // fehlende Angaben hier immer auffüllen, vorhandene nur durch eine neuere Änderung ersetzen
    const p = P();
    if (!p.birth && okDate(rp.birth)) { p.birth = rp.birth; prof = true; }
    if (!(num(p.height) >= 120) && +rp.height >= 120 && +rp.height <= 230) { p.height = String(+rp.height); prof = true; }
    if (!p.sex && (rp.sex === "m" || rp.sex === "f")) { p.sex = rp.sex; prof = true; }
    if (prof) p.syncP = { birth: p.birth || "", sex: p.sex || "", height: p.height ? String(p.height) : "", at: +mine.at || 0 };
  }
  if (rp && +rp.at > (+mine.at || 0)) {
    const p = P();
    if (okDate(rp.birth) && parse(rp.birth) < today()) p.birth = rp.birth;
    p.sex = rp.sex === "m" || rp.sex === "f" ? rp.sex : "x";
    if (+rp.height >= 120 && +rp.height <= 230) p.height = String(+rp.height);
    p.syncP = { birth: p.birth || "", sex: p.sex || "", height: p.height ? String(p.height) : "", at: +rp.at };
    prof = true;
  }
  S.syncAt = Date.now(); save();
  const today0 = iso(today()), tk = dayTrainKcal(today0);
  return { nw, n: S.rz.n, prof, tk, range };
}
/* ein Tipp: lesen → übernehmen → eigenes Paket kopieren. Schreiben kann iOS nach dem Lesen verweigern – dann ein zweiter Knopf. */
async function syncRun() {
  let txt = null, res = null;
  try { txt = await navigator.clipboard.readText(); } catch (e) { /* kein Zugriff – unten Hinweis */ }
  const o = syncParse(txt);
  if (o && o.from === "ringzeit") res = syncMerge(o);
  let copied = false;
  try { await navigator.clipboard.writeText(syncPacket()); copied = true; S.copyAt = Date.now(); save(); } catch (e) { /* zweiter Tipp nötig */ }
  syncSheet(res, copied, txt == null, o && o.from === "ringwaage");
}
/* Ergebnis eines Abgleichs: was übernommen (importiert) und was nur kopiert wurde, und was als Nächstes zu tun ist */
function syncSheet(res, copied, noRead, ownPacket) {
  const nums = showNums(), ok = (b) => `<span class="st ${b ? "on" : ""}" aria-hidden="true">${b ? "✓" : "–"}</span>`;
  const step1 = res ? `${ok(true)}<span><b>Von Ringzeit übernommen</b><small>${res.n} Einheiten (${fmtDM(res.range.from)} – ${fmtDM(res.range.to)})${res.nw ? `, ${res.nw} neue Gewichte` : ", keine neuen Gewichte"}${res.prof ? ", Profil" : ""}${nums && res.tk ? `. Heute geschätzt ca. +${n0(res.tk)} kcal Training` : ""}.</small></span>`
    : `${ok(false)}<span><b>Nichts übernommen</b><small>${noRead ? "Die Zwischenablage ließ sich nicht lesen." : ownPacket ? "In der Zwischenablage lagen noch die Daten von Ringwaage selbst." : "In der Zwischenablage lagen keine Ringzeit-Daten."}</small></span>`;
  const step2 = copied ? `${ok(true)}<span><b>Für Ringzeit kopiert</b><small>Gewichte und Profil liegen in der Zwischenablage – übernommen sind sie erst, wenn du in Ringzeit „Abgleichen“ tippst.</small></span>`
    : `${ok(false)}<span><b>Noch nicht kopiert</b><small>iOS hat das Schreiben verweigert. Tippe unten auf „Für Ringzeit kopieren“.</small></span>`;
  const next = !res ? "Öffne Ringzeit, tippe dort unter Profil → Ringwaage auf „Abgleichen“ und dann hier noch einmal."
    : copied ? "Öffne jetzt Ringzeit und tippe dort auf „Abgleichen“, damit dein Gewicht ankommt." : "Kopiere die Daten für Ringzeit und tippe dann in Ringzeit auf „Abgleichen“.";
  ui.sheet = { kind: "html", title: "Abgleich mit Ringzeit", html: `<div class="steps"><div class="srow">${step1}</div><div class="srow">${step2}</div></div>
    <div class="note"><b>Nächster Schritt:</b> ${next}</div>
    ${copied ? "" : `<button class="btn full" style="margin-top:10px" data-act="syncCopy">Für Ringzeit kopieren</button>`}
    <details style="margin-top:12px"><summary>Klappt nicht? Text einfügen ▾</summary><div class="sub small" style="margin-top:6px">In Ringzeit unter Profil → Ringwaage „Abgleichen“ tippen. Kommt dort ein Textfeld, den ganzen Text kopieren und hier einfügen:</div><textarea id="syncTxt" style="min-height:120px;margin-top:8px" placeholder='{"sync":"ringwaage-sync", …'></textarea><button class="btn sec full" style="margin-top:8px" data-act="syncPasteGo">Übernehmen</button></details>` };
  render();
}
/* Stand für Profil → Ringzeit */
function syncStatusHtml() {
  const r = S.rz, rg = rzRange(), age = rzAge(), nums = showNums();
  if (!r) return `<div class="sub">Noch nichts aus Ringzeit übernommen. Bis dahin rechnet Ringwaage mit dem Wochenschnitt aus deinem Fragebogen.</div>`;
  const when = r.ts ? `${fmtDL(iso(new Date(r.ts)))}, ${String(new Date(r.ts).getHours()).padStart(2, "0")}:${String(new Date(r.ts).getMinutes()).padStart(2, "0")} Uhr` : fmtDL(r.at);
  let h = `<div class="kv"><span>Zuletzt übernommen</span><span>${when}</span><span>Von</span><span>Ringzeit (${r.how === "file" ? "Sicherungsdatei" : "Abgleich"})</span>
    <span>Übernommen</span><span>${r.n != null ? r.n : r.log.length} Einheiten${r.nw != null ? `, ${r.nw} neue Gewichte` : ""}</span><span>Trainings bekannt bis</span><span>${fmtDM(rg.to)}</span>
    <span>An Ringzeit kopiert</span><span>${S.copyAt ? fmtDM(iso(new Date(S.copyAt))) + " (übernimmt Ringzeit erst beim Abgleichen dort)" : "noch nie"}</span></div>`;
  if (age >= 1) h += `<div class="note ${age >= 3 ? "red" : ""}">Einheiten nach dem ${fmtDM(rg.to)} kennt Ringwaage noch nicht${nums ? " – dort rechnet sie mit deinem Wochenschnitt, der echte Trainingsverbrauch kann fehlen" : ""}. Abgleichen holt sie.</div>`;
  return h;
}
/* Hinweis oben beim Öffnen und beim Zurückkehren in die App – nur wenn schon einmal mit Ringzeit abgeglichen wurde */
function syncBanner() {
  if (!S.rz || !S.rz.sync || !P().done || document.getElementById("syncBar") || ui.sheet) return;
  if (S.syncAt && Date.now() - S.syncAt < 5 * 60 * 1000) return;
  const el = document.createElement("div");
  el.id = "syncBar"; el.className = "upd";
  el.innerHTML = `<span>Mit Ringzeit abgleichen?</span><span class="row" style="gap:6px"><button class="btn sm" type="button" data-act="syncBar">Abgleichen</button><button class="x" type="button" data-act="syncBarX" aria-label="Später">×</button></span>`;
  document.body.appendChild(el);
}
const syncBarOff = () => { const el = document.getElementById("syncBar"); if (el) el.remove(); };

/* Aktionen */
A.syncRun = () => { syncBarOff(); syncRun(); };
A.syncBar = A.syncRun;
A.syncBarX = () => syncBarOff();
A.syncCopy = async () => {
  try { await navigator.clipboard.writeText(syncPacket()); S.copyAt = Date.now(); save(); toast("Kopiert – jetzt in Ringzeit abgleichen"); ui.sheet = null; render(); }
  catch (e) { ui.sheet = { kind: "text", title: "Für Ringzeit kopieren", text: syncPacket() }; render(); }
};
A.syncPasteGo = () => {
  const o = syncParse((document.getElementById("syncTxt") || {}).value);
  if (!o || o.from !== "ringzeit") return toast("Das ist kein Abgleich-Text aus Ringzeit.");
  syncSheet(syncMerge(o), false, false, false);
};
/* im Fragebogen: Abgleich und die übernommenen Werte direkt in die Antworten setzen */
A.syncOnb = async () => {
  let txt = null;
  try { txt = await navigator.clipboard.readText(); } catch (e) {}
  const o = syncParse(txt);
  if (!o || o.from !== "ringzeit") return toast("Keine Ringzeit-Daten in der Zwischenablage – erst in Ringzeit „Abgleichen“ tippen.");
  if (o.profile) { const rp = o.profile, d = ui.onb.d; if (okDate(rp.birth)) d.birth = rp.birth; if (rp.sex === "m" || rp.sex === "f") d.sex = rp.sex; if (+rp.height >= 120) d.height = String(+rp.height); }
  const res = syncMerge(o);
  if (lastW()) ui.onb.kg = nf(lastW().kg);
  toast(`Ringzeit übernommen: ${res.n} Einheiten`); render();
};
