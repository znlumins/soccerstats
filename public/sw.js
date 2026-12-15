const CACHE = "soccerstats-v1";
const ASET = ["/", "/icon.svg", "/apple-icon.png", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASET)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Navigasi: coba jaringan dulu, lalu cache.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(() => caches.match(req).then((r) => r || caches.match("/"))),
    );
    return;
  }
  // Aset statis: cache dulu, lalu jaringan.
  event.respondWith(
    caches.match(req).then((cached) => {
      const jaringan = fetch(req)
        .then((res) => {
          if (res.ok) {
            const salinan = res.clone();
            caches.open(CACHE).then((c) => c.put(req, salinan));
          }
          return res;
        })
        .catch(() => cached);
      return cached || jaringan;
    }),
  );
});