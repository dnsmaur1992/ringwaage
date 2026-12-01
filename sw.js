/* Ringwaage service worker: offline nutzbar, Updates beim nächsten Start. Fasst nur eigene Caches an –
   Ringzeit liegt auf derselben Adresse (dnsmaur1992.github.io) und behält seine Caches. */
const PREFIX = "ringwaage-";
const CACHE = PREFIX + "202612011410";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "vendor/zxing.min.js"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "no-cache" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === "navigate") {
    e.respondWith(caches.open(CACHE).then((c) => {
      const net = fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then((r) => { if (r && r.ok) c.put("index.html", r.clone()); return r; });
      const slow = new Promise((res) => setTimeout(res, 3000));
      return Promise.race([net, slow.then(() => c.match("index.html"))]).then((r) => r || net).catch(() => c.match("index.html"));
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }).then((hit) => {
    const net = fetch(e.request).then((r) => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
