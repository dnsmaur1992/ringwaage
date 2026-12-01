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
/* Kamera für den Barcode. Scharfstellen ist auf dem iPhone das Problem: Die normale Rückkamera stellt erst ab etwa
   15–20 cm scharf, Barcodes hält man näher. Darum: (1) die „Dual-/Triple-Kamera“ wählen, wenn es sie gibt – sie wechselt
   von selbst auf Nahaufnahme; (2) 2-fach zoomen, damit man das Handy weiter weg halten kann; (3) Dauer-Autofokus und
   Tippen zum Scharfstellen, wo der Browser das kann; (4) hohe Auflösung und gründlicheres Lesen (TRY_HARDER). */
const SCAN_PREF = /triple|dual[- ]?(wide|weitwinkel)|dreifach/i;
let scanCam = null; // gewählte Kamera (deviceId), bleibt für die Sitzung
async function scanStream(deviceId) {
  const v = { width: { ideal: 1920 }, height: { ideal: 1080 } };
  return navigator.mediaDevices.getUserMedia({ audio: false, video: deviceId ? { ...v, deviceId: { exact: deviceId } } : { ...v, facingMode: { ideal: "environment" } } });
}
async function scanBackCams() {
  try { return (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "videoinput" && !/front|vorder|facetime|user/i.test(d.label)); } catch (e) { return []; }
}
/* Fokus, Zoom und Licht nach dem, was die Kamera kann */
async function scanTune(track, zoom) {
  const c = (track.getCapabilities && track.getCapabilities()) || {}, adv = {};
  if (Array.isArray(c.focusMode) && c.focusMode.includes("continuous")) adv.focusMode = "continuous";
  if (c.zoom && c.zoom.max >= 1.5) adv.zoom = Math.max(c.zoom.min || 1, Math.min(c.zoom.max, zoom));
  if (Object.keys(adv).length) { try { await track.applyConstraints({ advanced: [adv] }); } catch (e) { /* nicht unterstützt */ } }
  return c;
}
let scanTrack = null, scanZoom = 2;
async function scanStart() {
  const box = document.getElementById("scanBox");
  if (!box) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return toast("Die Kamera ist hier nicht verfügbar.");
  scanEnd(); scanDig = 1;
  box.innerHTML = `<div class="scan"><video id="scanVid" playsinline muted autoplay></video><i class="scanframe"></i><i class="scanline"></i></div>
    <div id="scanTools" class="row wrap" style="gap:6px;margin-top:8px"></div>
    <div class="sub small" style="margin-top:6px">Barcode in den Rahmen, etwa 15–20 cm Abstand. Mit zwei Fingern oder dem Regler zoomen, dann einmal aufs Ziel tippen – dort wird scharfgestellt.</div>
    <div class="row" style="margin-top:8px"><input id="scanNr" type="text" inputmode="numeric" placeholder="Nummer" aria-label="Barcode-Nummer eintippen"><button class="btn sec" style="width:auto" data-act="scanCode">Suchen</button><button class="btn ghost" style="width:auto" data-act="scanStop">Abbrechen</button></div>`;
  const vid = document.getElementById("scanVid");
  let fired = false;
  const done = async (code) => { if (fired) return; fired = true; if (navigator.vibrate) navigator.vibrate(40); scanEnd(); box.innerHTML = `<div class="sub small">Barcode ${esc(code)} – suche …</div>`; await scanLookup(code); };
  try {
    let st = await scanStream(scanCam);
    // erst nach der Freigabe kennt der Browser die Namen der Kameras: Dual-/Triple-Kamera bevorzugen (iPhone mit mehreren Linsen)
    if (!scanCam) {
      const cams = await scanBackCams(), pref = cams.find((d) => SCAN_PREF.test(d.label)), cur = st.getVideoTracks()[0].getSettings().deviceId;
      if (pref && pref.deviceId !== cur) { st.getTracks().forEach((t) => t.stop()); st = await scanStream(pref.deviceId); }
      scanCam = st.getVideoTracks()[0].getSettings().deviceId || null;
    }
    const track = (scanTrack = st.getVideoTracks()[0]);
    vid.srcObject = st; await vid.play();
    const caps = await scanTune(track, scanZoom);
    scanToolsUi(caps, await scanBackCams());
    scanCaps = caps;
    scanGestures(vid, track);
    let live = true;
    if ("BarcodeDetector" in window) {
      const det = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
      scanStop = () => { live = false; st.getTracks().forEach((t) => t.stop()); };
      const loop = async () => { if (!live) return; try { const r = await det.detect(vid); if (r && r[0]) return done(r[0].rawValue); } catch (e) {} setTimeout(loop, 120); };
      loop();
    } else {
      const Z = await loadZxing(), hints = new Map();
      hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]);
      hints.set(Z.DecodeHintType.TRY_HARDER, true);
      // eigenes Lesen statt ZXing-Videosteuerung: abwechselnd der Rahmen-Ausschnitt (vergrößert) und das ganze Bild
      const reader = new Z.MultiFormatReader(); reader.setHints(hints);
      const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
      let n = 0;
      scanStop = () => { live = false; st.getTracks().forEach((t) => t.stop()); };
      const loop = () => {
        if (!live) return;
        const w = vid.videoWidth, h = vid.videoHeight;
        if (w && h) {
          // Durchgänge reihum: Ausschnitt, Ausschnitt geschärft, ganzes Bild, Ausschnitt stärker geschärft
          const k = n++ % 4, crop = k !== 2, sharp = [0, 0.6, 0, 1.5][k];
          // digitaler Zoom (Kamera ohne eigenen Zoom): nur die vergrößerte Mitte lesen
          const dz = scanDig, fw = w / dz, fh = h / dz, fx = (w - fw) / 2, fy = (h - fh) / 2;
          const sx = fx + (crop ? fw * 0.1 : 0), sy = fy + (crop ? fh * 0.28 : 0), sw = crop ? fw * 0.8 : fw, sh = crop ? fh * 0.44 : fh;
          const sc = Math.min(1.5 * dz, 1600 / sw);
          cv.width = Math.round(sw * sc); cv.height = Math.round(sh * sc);
          cx.drawImage(vid, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
          if (sharp) scanSharpen(cx, cv.width, cv.height, sharp, Math.max(1, Math.round(sc)));
          try { const r = reader.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))); if (r) return done(r.getText()); } catch (e) { /* noch nichts erkannt */ }
          try { reader.reset(); } catch (e) {}
        }
        setTimeout(loop, 120);
      };
      loop();
    }
  } catch (e) { scanEnd(); box.innerHTML = `<div class="sub small">Kamera nicht freigegeben. Du kannst die Nummer unter dem Barcode auch eintippen.</div><div class="row" style="margin-top:8px"><input id="scanNr" type="text" inputmode="numeric" placeholder="Nummer unter dem Barcode" aria-label="Barcode-Nummer"><button class="btn sec" style="width:auto" data-act="scanCode">Suchen</button></div>`; }
}
/* leicht unscharfe Striche nachschärfen – nur waagerecht, denn die Striche eines Barcodes stehen senkrecht */
function scanSharpen(cx, W, H, a, st = 1) {
  const d = cx.getImageData(0, 0, W, H), p = d.data, g = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) g[i] = p[i * 4] * 0.299 + p[i * 4 + 1] * 0.587 + p[i * 4 + 2] * 0.114;
  for (let y = 0; y < H; y++) for (let x = st; x < W - st; x++) { const i = y * W + x; let v = (1 + 2 * a) * g[i] - a * (g[i - st] + g[i + st]); v = v < 0 ? 0 : v > 255 ? 255 : v; p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = v; }
  cx.putImageData(d, 0, 0);
}
/* Unter dem Bild: Zoom-Regler (Kamera-Zoom oder, wenn die Kamera nicht zoomen kann, digital), Licht, Kamera wechseln */
let scanCaps = {}, scanDig = 1;
const scanHwZoom = () => !!(scanCaps.zoom && scanCaps.zoom.max >= 1.5);
const scanZoomMax = () => (scanHwZoom() ? Math.min(scanCaps.zoom.max, 8) : 4);
const scanZoomNow = () => (scanHwZoom() ? scanZoom : scanDig);
function scanToolsUi(caps, cams) {
  const el = document.getElementById("scanTools"); if (!el) return;
  const z = scanZoomNow();
  let h = `<label class="zoomrow"><span>Zoom</span><input id="scanZ" type="range" min="1" max="${scanZoomMax()}" step="0.1" value="${z}" aria-label="Zoom"><b id="scanZv">${nf(z, 1)}×</b></label>`;
  if (caps.torch) h += `<button class="chip" data-act="scanTorch">Licht</button>`;
  if (cams.length > 1) h += `<button class="chip" data-act="scanCam">Kamera wechseln</button>`;
  el.innerHTML = h;
  document.getElementById("scanZ").addEventListener("input", (ev) => scanSetZoom(+ev.target.value));
}
/* Zoom setzen: echte Kamera-Optik, sonst digital (Bild vergrößern und nur die Mitte lesen) */
let scanZoomBusy = false, scanZoomWant = null;
async function scanSetZoom(z) {
  z = Math.max(1, Math.min(scanZoomMax(), z));
  const lbl = document.getElementById("scanZv"), rng = document.getElementById("scanZ");
  if (lbl) lbl.textContent = nf(z, 1) + "×"; if (rng && Math.abs(+rng.value - z) > 0.05) rng.value = z;
  if (!scanHwZoom()) { scanDig = z; const v = document.getElementById("scanVid"); if (v) v.style.transform = `scale(${z})`; return; }
  scanZoom = z; scanZoomWant = z;
  if (scanZoomBusy || !scanTrack) return;
  scanZoomBusy = true;
  while (scanZoomWant != null) { const w = scanZoomWant; scanZoomWant = null; try { await scanTrack.applyConstraints({ advanced: [{ zoom: w }] }); } catch (e) {} }
  scanZoomBusy = false;
}
/* einmal aufs Ziel tippen: dort scharfstellen. Kann der Browser keinen Fokuspunkt setzen (iPhone), wird der Autofokus
   durch ein kurzes Zoom-Zucken neu ausgelöst. Zwei Finger: zoomen. */
async function scanFocusAt(vid, track, x, y) {
  const box = vid.parentElement, ring = document.createElement("i");
  ring.className = "focusring"; ring.style.left = x * 100 + "%"; ring.style.top = y * 100 + "%"; box.appendChild(ring); setTimeout(() => ring.remove(), 1100);
  const c = scanCaps, fm = Array.isArray(c.focusMode) ? c.focusMode : [];
  if (fm.includes("single-shot") || fm.includes("manual") || c.pointsOfInterest) {
    try {
      // bei digitalem Zoom liegt der Tipp-Punkt im vergrößerten Bild: auf das echte Bild umrechnen
      const d = scanHwZoom() ? 1 : scanDig, px = 0.5 + (x - 0.5) / d, py = 0.5 + (y - 0.5) / d;
      await track.applyConstraints({ advanced: [{ pointsOfInterest: [{ x: px, y: py }], focusMode: fm.includes("single-shot") ? "single-shot" : fm[0] }] });
      setTimeout(() => { if (fm.includes("continuous")) track.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(() => {}); }, 2500);
      return;
    } catch (e) { /* weiter mit dem Zoom-Zucken */ }
  }
  if (scanHwZoom()) {
    const z = scanZoom, up = Math.min(scanCaps.zoom.max, z + 0.25);
    try { await track.applyConstraints({ advanced: [{ zoom: up === z ? z - 0.25 : up }] }); } catch (e) {}
    setTimeout(() => track.applyConstraints({ advanced: [{ zoom: z }] }).catch(() => {}), 220);
  } else {
    // letzte Möglichkeit: Fokus-Modus kurz neu setzen
    try { await track.applyConstraints({ advanced: [{ focusMode: "continuous" }] }); } catch (e) {}
  }
}
function scanGestures(vid, track) {
  const pts = new Map(); let pinch = null, moved = false;
  const dist = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  vid.addEventListener("pointerdown", (ev) => {
    try { vid.setPointerCapture(ev.pointerId); } catch (e) { /* nicht nötig */ }
    pts.set(ev.pointerId, { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY });
    if (pts.size === 2) { pinch = { d: dist(), z: scanZoomNow() }; moved = true; } else if (pts.size === 1) moved = false;
  });
  vid.addEventListener("pointermove", (ev) => {
    const q = pts.get(ev.pointerId); if (!q) return;
    q.x = ev.clientX; q.y = ev.clientY;
    if (Math.hypot(q.x - q.x0, q.y - q.y0) > 10) moved = true;
    if (pinch && pts.size === 2) scanSetZoom(Math.round(pinch.z * (dist() / pinch.d) * 10) / 10);
  });
  const up = (ev) => {
    const q = pts.get(ev.pointerId); pts.delete(ev.pointerId);
    if (pts.size < 2) pinch = null;
    if (q && !moved && pts.size === 0) { const r = vid.getBoundingClientRect(); scanFocusAt(vid, track, (ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height); }
  };
  vid.addEventListener("pointerup", up); vid.addEventListener("pointercancel", (ev) => { pts.delete(ev.pointerId); pinch = null; moved = true; });
}
function scanEnd() { if (scanStop) { scanStop(); scanStop = null; } scanTrack = null; }
/* Barcode nachschlagen – alles ohne Schlüssel, der Reihe nach:
   1. auf dem Gerät: selbst eingetragene Produkte mit Barcode und schon einmal gefundene (offline, sofort)
   2. Open Food Facts (Lebensmittel)  3. die anderen „Open … Facts“-Datenbanken (z. B. Nahrungsergänzung, Getränke-Grenzfälle)
   4. UPCitemdb (nur Name und Marke, 100 Abfragen am Tag) – dann trägst du die Nährwerte einmal selbst ein
   Nicht gefunden: Werte einmal eintragen, Ringwaage merkt sich den Barcode; Link zum Ergänzen bei Open Food Facts. */
const UPCDB = "https://api.upcitemdb.com/prod/trial/lookup?upc=";
function localBarcode(c) {
  return (S.myfoods || []).find((f) => f.ean === c) || (S.offCache || []).find((f) => f.off === c) || null;
}
async function offBarcodeAll(c) {
  const j = await offFetch(`${OFF}/api/v3/product/${c}?product_type=all&fields=${OFF_FIELDS}`, 9000);
  return j && j.product && typeof j.product === "object" ? offFood({ ...j.product, code: c }) : null;
}
async function upcName(c) {
  const j = await offFetch(UPCDB + c, 8000), it = j && Array.isArray(j.items) ? j.items[0] : null;
  if (!it) return null;
  const t = String(it.title || "").replace(/\s+/g, " ").trim().slice(0, 60), br = String(it.brand || "").trim().slice(0, 30);
  return t ? (br && !t.toLowerCase().includes(br.toLowerCase()) ? `${br} ${t}` : t).slice(0, 80) : null;
}
async function scanLookup(code) {
  const box = document.getElementById("scanBox"), c = String(code).replace(/\D/g, "");
  if (c.length < 8 || c.length > 14) { if (box) box.innerHTML = `<div class="note">Das ist keine gültige Barcode-Nummer (8 bis 14 Ziffern).</div>`; return; }
  const local = localBarcode(c);
  if (local) { if (box) box.innerHTML = ""; return showPick(local); }
  let f = null, err = null, name = null;
  try { f = await offBarcode(c); } catch (e) { err = e; }
  if (!f && !(err && err.kind === "offline")) { try { f = await offBarcodeAll(c); } catch (e) { err = err || e; } }
  if (f) { if (box) box.innerHTML = ""; offRemember(f); return showPick(f); }
  if (!(err && err.kind === "offline")) { try { name = await upcName(c); } catch (e) { /* nicht erreichbar oder Tageslimit – egal */ } }
  if (err && err.kind === "offline") { if (box) box.innerHTML = `<div class="note">${offErr(err)}</div>`; return; }
  // nicht gefunden (oder nur der Name): freies Lebensmittel öffnen, Barcode wird mitgespeichert
  ui.scanCode = c;
  const det = document.querySelector("#sheet details"), fN = document.getElementById("fN"), fS = document.getElementById("fSave");
  if (det) det.open = true;
  if (fN && name) fN.value = name;
  if (fS) fS.checked = true;
  if (box) box.innerHTML = `<div class="note">${name ? `Gefunden: <b>${esc(name)}</b> – aber ohne Nährwerte.` : `Produkt ${esc(c)} ist in keiner Datenbank.`}<div style="margin-top:4px">Trag die Werte unten einmal ein (von der Packung, pro Portion) – beim nächsten Scan kennt Ringwaage es sofort.</div>
    <div style="margin-top:6px"><a href="https://world.openfoodfacts.org/product/${c}" target="_blank" rel="noopener noreferrer">Bei Open Food Facts ergänzen</a><span> – dann finden es alle.</span></div></div>`;
  if (fN) setTimeout(() => (name ? document.getElementById("fK") || fN : fN).focus(), 50);
}

/* Aktionen */
A.offSearch = () => offSearchUi();
A.pickOff = (v) => { const f = offHits[+v]; if (f) { offRemember(f); showPick(f); document.getElementById("fOnline").innerHTML = ""; } };
A.scan = () => scanStart();
A.scanZoom = (v) => scanSetZoom(+v);
let scanTorchOn = false;
A.scanTorch = async () => { if (!scanTrack) return; scanTorchOn = !scanTorchOn; try { await scanTrack.applyConstraints({ advanced: [{ torch: scanTorchOn }] }); } catch (e) {} };
A.scanCam = async () => { const cams = await scanBackCams(); if (cams.length < 2) return; const i = cams.findIndex((d) => d.deviceId === scanCam); scanCam = cams[(i + 1) % cams.length].deviceId; scanStart(); toast(cams[(i + 1) % cams.length].label || "Kamera gewechselt"); };
A.scanStop = () => { scanEnd(); const b = document.getElementById("scanBox"); if (b) b.innerHTML = ""; };
A.scanCode = () => { const v = ((document.getElementById("scanNr") || {}).value || "").trim(); if (v) { scanEnd(); const b = document.getElementById("scanBox"); if (b) b.innerHTML = `<div class="sub small">Suche …</div>`; scanLookup(v); } };
A.onlineToggle = () => { P().online = !P().online; save(); render(); };
