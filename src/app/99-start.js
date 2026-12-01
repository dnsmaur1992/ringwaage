/* ---------- Start ---------- */
load();
setLang(langStart());
ui.planDay = Math.min(6, Math.max(0, wdi(today())));
render();
setTimeout(syncBanner, 800);
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") syncBanner(); });
/* Updates: der Service Worker prüft beim Zurückkehren in die App (und halbstündlich), ob es eine neue Version gibt.
   Ist sie aktiv, erscheint oben ein Knopf zum Neuladen – die App muss dafür nicht ganz geschlossen werden. */
if ("serviceWorker" in navigator && document.querySelector('link[rel="manifest"]')) {
  const hadCtl = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js").then((reg) => {
    const check = () => reg.update().catch(() => {});
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
    setInterval(check, 30 * 60 * 1000);
  }).catch(() => {});
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadCtl) showUpdate(); });
}
function showUpdate() {
  if (document.getElementById("upd")) return;
  const el = document.createElement("div");
  el.id = "upd"; el.className = "upd";
  el.innerHTML = `<span>Neue Version von Ringwaage ist da.</span><button class="btn sm" type="button">Jetzt laden</button>`;
  el.querySelector("button").onclick = () => location.reload();
  document.body.appendChild(el);
}
