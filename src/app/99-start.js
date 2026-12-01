/* ---------- Start ---------- */
load();
ui.planDay = Math.min(6, Math.max(0, wdi(today())));
render();
if ("serviceWorker" in navigator && document.querySelector('link[rel="manifest"]')) navigator.serviceWorker.register("sw.js").catch(() => {});
