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
  S.rz = { at: iso(today()), log, comps, sync: true };
  let nw = 0;
  for (const w of Array.isArray(o.weights) ? o.weights.slice(-3000) : []) {
    if (!w || !okDate(w.date) || !(w.kg >= 25 && w.kg <= 250) || S.weights.some((x) => x.date === w.date)) continue;
    S.weights.push({ date: w.date, kg: Math.round(w.kg * 10) / 10 }); nw++;
  }
  S.weights.sort((a, b) => a.date.localeCompare(b.date));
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
  return { nw, n: log.length, prof, tk };
}
/* ein Tipp: lesen → übernehmen → eigenes Paket kopieren. Schreiben kann iOS nach dem Lesen verweigern – dann ein zweiter Knopf. */
async function syncRun() {
  let txt = null, res = null;
  try { txt = await navigator.clipboard.readText(); } catch (e) { /* kein Zugriff – unten Hinweis */ }
  const o = syncParse(txt);
  if (o && o.from === "ringzeit") res = syncMerge(o);
  let copied = false;
  try { await navigator.clipboard.writeText(syncPacket()); copied = true; } catch (e) { /* zweiter Tipp nötig */ }
  syncSheet(res, copied, txt == null, o && o.from === "ringwaage");
}
function syncSheet(res, copied, noRead, ownPacket) {
  const nums = showNums();
  const got = res ? `<div class="note gold">Von Ringzeit übernommen: ${res.n} Einheiten${res.nw ? `, ${res.nw} neue Gewichte` : ""}${res.prof ? ", Profil (Geburtsdatum/Größe)" : ""}.${nums && res.tk ? ` Heute: + ${n0(res.tk)} kcal Training.` : ""}</div>`
    : `<div class="note">${noRead ? "Die Zwischenablage ließ sich nicht lesen." : ownPacket ? "In der Zwischenablage liegen noch die Daten von Ringwaage selbst." : "In der Zwischenablage lagen keine Ringzeit-Daten."} Tippe zuerst in Ringzeit auf <b>Profil → Ringwaage → Abgleichen</b> und dann hier noch einmal.</div>`;
  ui.sheet = { kind: "html", title: "Abgleich mit Ringzeit", html: `${got}
    ${copied ? `<div class="note gold">Deine Gewichte und dein Profil liegen jetzt in der Zwischenablage. Öffne Ringzeit und tippe dort auf „Abgleichen“.</div>` : `<button class="btn full" style="margin-top:10px" data-act="syncCopy">Für Ringzeit kopieren</button>`}
    <details style="margin-top:12px"><summary>Klappt nicht? Text einfügen ▾</summary><textarea id="syncTxt" style="min-height:120px;margin-top:8px" placeholder='{"sync":"ringwaage-sync", …'></textarea><button class="btn sec full" style="margin-top:8px" data-act="syncPasteGo">Übernehmen</button></details>` };
  render();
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
  try { await navigator.clipboard.writeText(syncPacket()); toast("Kopiert – jetzt in Ringzeit abgleichen"); ui.sheet = null; render(); }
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
