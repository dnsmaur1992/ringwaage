/* ----- Online: Open Food Facts (Textsuche und Barcode) – nur wenn im Profil eingeschaltet (profile.online) -----
   Was rausgeht: nur der Suchbegriff bzw. die Barcode-Nummer an world.openfoodfacts.org. Keine Daten über dich.
   Antworten sind fremde Daten: Zahlen werden geprüft, Texte gekürzt und beim Anzeigen immer mit esc() maskiert.
   Gewählte Produkte merkt sich die App (S.offCache), damit sie danach offline in der Suche auftauchen. */
const OFF = "https://world.openfoodfacts.org";
const OFF_FIELDS = "code,product_name,product_name_de,brands,nutriments,serving_quantity,quantity";
const onlineOn = () => !!P().online;
/* Fehlerarten für eine ehrliche Meldung: offline, zu langsam, zu viele Suchen, Server-Fehler */
async function offFetch(url, ms = 15000) {
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms);
  try {
    const r = await fetch(url, { signal: ac.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (!r.ok) { const e = new Error("HTTP " + r.status); e.kind = r.status === 429 ? "limit" : "server"; throw e; }
    return await r.json();
  } catch (e) {
    if (!e.kind) e.kind = ac.signal.aborted ? "slow" : navigator.onLine === false ? "offline" : "net";
    throw e;
  } finally { clearTimeout(tm); }
}
const offErr = (e) => ({
  offline: "Keine Internetverbindung. Ohne Internet funktioniert nur die eingebaute Liste.",
  slow: "Open Food Facts antwortet gerade zu langsam. Bitte gleich noch einmal versuchen.",
  limit: "Zu viele Online-Suchen in kurzer Zeit (Open Food Facts erlaubt etwa 10 pro Minute). Bitte kurz warten.",
  server: "Open Food Facts hat gerade ein Problem. Bitte später noch einmal versuchen.",
}[e && e.kind] || "Open Food Facts ist gerade nicht erreichbar. Bitte später noch einmal versuchen.");
/* Open-Food-Facts-Produkt → Eintrag wie in der Lebensmittel-Liste (je 100 g/ml); null, wenn Werte fehlen oder unplausibel sind */
function offFood(pr) {
  if (!pr || typeof pr !== "object") return null;
  const nm = pr.nutriments || {}, g = (k) => { const v = Number(nm[k]); return Number.isFinite(v) && v >= 0 ? v : null; };
  let k = g("energy-kcal_100g"); if (k == null && g("energy_100g") != null) k = g("energy_100g") / 4.184;
  const p = g("proteins_100g"), kh = g("carbohydrates_100g"), fe = g("fat_100g");
  if (k == null || k > 950 || p == null || p > 100 || (kh != null && kh > 100) || (fe != null && fe > 100)) return null;
  const name = String(pr.product_name_de || pr.product_name || "").replace(/\s+/g, " ").trim().slice(0, 60);
  if (!name) return null;
  const brand = String(pr.brands || "").split(",")[0].trim().slice(0, 30);
  const ml = /\bml\b|\bl\b/i.test(String(pr.quantity || "")), sq = Number(pr.serving_quantity);
  const code = String(pr.code || "").replace(/\D/g, "").slice(0, 14);
  return { n: brand && !name.toLowerCase().includes(brand.toLowerCase()) ? `${name} (${brand})` : name, k: Math.round(k), p: r1(p), kh: r1(kh || 0), fe: r1(fe || 0), ml,
    por: sq > 0 && sq < 2000 ? [["Portion", Math.round(sq)]] : [], c: "Open Food Facts", off: code };
}
function offRemember(f) {
  if (!f || !f.off) return;
  S.offCache = [f, ...(S.offCache || []).filter((x) => x.off !== f.off)].slice(0, 200);
  save();
}
/* Textsuche: zuerst die neue, schnelle Suche (search.openfoodfacts.org), sonst die alte (world…/cgi/search.pl, oft langsam) */
const OFF_SEARCH = "https://search.openfoodfacts.org";
const offTxt = (x) => (typeof x === "string" ? x : Array.isArray(x) ? x.join(", ") : x && typeof x === "object" ? x.de || x.main || x.en || Object.values(x).find((v) => typeof v === "string") || "" : "");
async function offSearch(q) {
  const qq = encodeURIComponent(q);
  try {
    const j = await offFetch(`${OFF_SEARCH}/search?q=${qq}&langs=de,en&page_size=20&fields=${OFF_FIELDS}`, 9000);
    const hits = Array.isArray(j && j.hits) ? j.hits : [];
    return hits.map((h) => offFood({ ...h, product_name: offTxt(h.product_name), product_name_de: offTxt(h.product_name_de), brands: offTxt(h.brands) })).filter(Boolean).slice(0, 15);
  } catch (e) {
    if (e.kind === "offline") throw e;
  }
  const j = await offFetch(`${OFF}/cgi/search.pl?search_terms=${qq}&search_simple=1&action=process&json=1&page_size=20&cc=de&lc=de&fields=${OFF_FIELDS}`);
  return (Array.isArray(j && j.products) ? j.products : []).map(offFood).filter(Boolean).slice(0, 15);
}
async function offBarcode(code) {
  const c = String(code).replace(/\D/g, "");
  if (c.length < 8 || c.length > 14) return null;
  const j = await offFetch(`${OFF}/api/v2/product/${c}.json?fields=${OFF_FIELDS}`);
  return j && j.status === 1 ? offFood({ ...j.product, code: c }) : null;
}
let offHits = [];
async function offSearchUi() {
  const q = ((document.getElementById("fS") || {}).value || "").trim(), el = document.getElementById("fOnline");
  if (!el || q.length < 3) return toast("Bitte mindestens 3 Buchstaben eingeben.");
  el.innerHTML = `<div class="sub small">Suche bei Open Food Facts …</div>`;
  try {
    offHits = await offSearch(q);
    el.innerHTML = offHits.length ? `<span class="lab">Open Food Facts</span><ul class="list">${offHits.map((f, i) => `<li data-act="pickOff" data-v="${i}" style="cursor:pointer"><div class="grow"><div>${esc(f.n)}</div><div class="sub small">${n0(f.k)} kcal / 100 ${f.ml ? "ml" : "g"} · ${esc(macroTxt(f))}</div></div><span class="sub">›</span></li>`).join("")}</ul>` : `<div class="sub small">Online nichts gefunden.</div>`;
  } catch (e) { el.innerHTML = `<div class="note">${offErr(e)}</div>`; }
}

/* ----- Barcode-Scanner: eingebauter BarcodeDetector (Android/Chrome) oder ZXing (iPhone), Kamera nur während des Scans ----- */
let scanStop = null;
function loadZxing() {
  if (window.ZXing) return Promise.resolve(window.ZXing);
  return new Promise((res, rej) => { const s = document.createElement("script"); s.src = "vendor/zxing.min.js"; s.onload = () => res(window.ZXing); s.onerror = rej; document.head.appendChild(s); });
}
async function scanStart() {
  const box = document.getElementById("scanBox");
  if (!box) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return toast("Die Kamera ist hier nicht verfügbar.");
  box.innerHTML = `<div class="scan"><video id="scanVid" playsinline muted></video><i class="scanline"></i></div><div class="row sp" style="margin-top:8px"><span class="sub small">Barcode in den Rahmen halten</span><button class="btn sm sec" data-act="scanStop">Abbrechen</button></div>`;
  const vid = document.getElementById("scanVid");
  const done = async (code) => { scanEnd(); box.innerHTML = `<div class="sub small">Barcode ${esc(code)} – suche …</div>`; await scanLookup(code); };
  try {
    if ("BarcodeDetector" in window) {
      const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
      vid.srcObject = st; await vid.play();
      const det = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
      let live = true;
      scanStop = () => { live = false; st.getTracks().forEach((t) => t.stop()); };
      const loop = async () => { if (!live) return; try { const r = await det.detect(vid); if (r && r[0]) return done(r[0].rawValue); } catch (e) {} requestAnimationFrame(loop); };
      loop();
    } else {
      const Z = await loadZxing(), hints = new Map();
      hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]);
      const reader = new Z.BrowserMultiFormatReader(hints);
      scanStop = () => { try { reader.reset(); } catch (e) {} };
      reader.decodeFromConstraints({ video: { facingMode: "environment" } }, vid, (res) => { if (res) done(res.getText()); });
    }
  } catch (e) { scanEnd(); box.innerHTML = `<div class="sub small">Kamera nicht freigegeben. Du kannst die Nummer unter dem Barcode auch eintippen.</div>`; }
}
function scanEnd() { if (scanStop) { scanStop(); scanStop = null; } }
async function scanLookup(code) {
  const box = document.getElementById("scanBox");
  try {
    const f = await offBarcode(code);
    if (!f) { if (box) box.innerHTML = `<div class="sub small">Produkt ${esc(code)} nicht gefunden. Trag es unten als freies Lebensmittel ein.</div>`; return; }
    if (box) box.innerHTML = "";
    offRemember(f); showPick(f);
  } catch (e) { if (box) box.innerHTML = `<div class="note">${offErr(e)}</div>`; }
}

/* Aktionen */
A.offSearch = () => offSearchUi();
A.pickOff = (v) => { const f = offHits[+v]; if (f) { offRemember(f); showPick(f); document.getElementById("fOnline").innerHTML = ""; } };
A.scan = () => scanStart();
A.scanStop = () => { scanEnd(); const b = document.getElementById("scanBox"); if (b) b.innerHTML = ""; };
A.scanCode = () => { const v = ((document.getElementById("scanNr") || {}).value || "").trim(); if (v) { const b = document.getElementById("scanBox"); if (b) b.innerHTML = `<div class="sub small">Suche …</div>`; scanLookup(v); } };
A.onlineToggle = () => { P().online = !P().online; save(); render(); };
