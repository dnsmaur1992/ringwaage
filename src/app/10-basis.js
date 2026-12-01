/* ============ Ringwaage – Aufbau und Regeln: siehe KONZEPT.md ============
   Alle Daten bleiben im Speicher dieses Geräts (localStorage). Keine Konten, keine Server.
   Grundsätze wie in Ringzeit: Energie nur als Spanne und nie unter dem Grundumsatz, unter 18 kein Kalorienzählen,
   unter 15 keine Gewichtsklassen-Karte, keine Tipps zum Abkochen, Entwässern oder Hungern vor dem Wiegen. */
const APP_ID = "ringwaage";
const APP_NAME = "Ringwaage";
const APP_VER = "dev";
const LS = APP_ID + ".v1";

/* Aktionen: jede Datei hängt ihre Knöpfe hier an – data-act="name" ruft A.name(v, heuteISO, name) */
const A = {};

/* ---------- Datum & Zahlen ---------- */
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const monday = (d) => addDays(d, -((d.getDay() + 6) % 7));
const daysBetween = (a, b) => Math.round((b - a) / 864e5);
/* Sprache: "de" oder "en". Die Oberfläche wird auf Deutsch gebaut; auf Englisch übersetzt 29-sprache.js die fertigen
   Texte (Wörterbuch src/data/90-englisch.js). Hier nur, was Zahlen und Datum betrifft. */
let LANG = "de";
const WD = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const WDL = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const WD_ = { de: WD.slice(), en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] };
const WDL_ = { de: WDL.slice(), en: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] };
const MON_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function setLangCore(l) { LANG = l === "en" ? "en" : "de"; WD.splice(0, 7, ...WD_[LANG]); WDL.splice(0, 7, ...WDL_[LANG]); }
const wdi = (d) => (d.getDay() + 6) % 7;
const fmtD = (s) => { const d = parse(s); return LANG === "en" ? `${WD[wdi(d)]} ${d.getDate()} ${MON_EN[d.getMonth()]}` : `${WD[wdi(d)]} ${d.getDate()}.${d.getMonth() + 1}.`; };
const fmtDL = (s) => { const d = parse(s); return LANG === "en" ? `${WDL[wdi(d)]}, ${d.getDate()} ${MON_EN[d.getMonth()]} ${d.getFullYear()}` : `${WDL[wdi(d)]}, ${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}`; };
const fmtDM = (s) => { const d = parse(s); return LANG === "en" ? `${d.getDate()} ${MON_EN[d.getMonth()]}` : `${d.getDate()}.${d.getMonth() + 1}.`; };
const nf = (v, dec = 1) => (v == null || !isFinite(v) ? "–" : Number(v).toLocaleString(LANG === "en" ? "en-GB" : "de-DE", { minimumFractionDigits: dec, maximumFractionDigits: dec }));
const n0 = (v) => nf(v, 0);
const r50 = (v) => Math.round(v / 50) * 50;
/* Eingaben: "78,5" und "78.5" gehen immer; auf Englisch ist "1,200" eintausendzweihundert */
const num = (raw) => {
  let t = String(raw ?? "").trim();
  t = LANG === "en" && /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(t) ? t.replace(/,/g, "") : t.replace(",", ".");
  const v = parseFloat(t); return isFinite(v) ? v : null;
};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function seeded(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

/* ---------- Hilfen für Oberfläche ---------- */
let toastT;
function toast(msg) {
  let el = document.getElementById("toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; document.body.appendChild(el); }
  el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => (el.hidden = true), 2400);
}
const isStandalone = () => { try { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; } catch (e) { return false; } };
async function offerFile(filename, data, type = "application/json") {
  try {
    const dl = window.claude && window.claude.use ? await window.claude.use("downloads") : null;
    if (dl) { await dl.save({ filename, data }); toast("Datei gespeichert"); return true; }
  } catch (e) { if (e && (e.code === "declined" || e.code === "rate_limited")) return false; }
  try {
    const file = new File([data], filename, { type });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: filename }); return true; }
    if (!isStandalone()) {
      const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = filename;
      document.body.appendChild(a); a.click(); setTimeout(() => (URL.revokeObjectURL(a.href), a.remove()), 1000);
      toast("Datei gespeichert"); return true;
    }
  } catch (e) { if (e && e.name === "AbortError") return false; }
  if (typeof data === "string") { ui.sheet = { kind: "text", title: filename, text: data }; render(); }
  return false;
}
function ringSvg(frac, color = "var(--ice)", over = false) {
  const r = 46, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac || 0));
  return `<svg viewBox="0 0 112 112"><circle cx="56" cy="56" r="${r}" fill="none" stroke="var(--panel2)" stroke-width="10"/>${f > 0 ? `<circle cx="56" cy="56" r="${r}" fill="none" stroke="${over ? "var(--ember)" : color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(c * f).toFixed(1)} ${c.toFixed(1)}"/>` : ""}</svg>`;
}
