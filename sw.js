// Guarda la app en el teléfono: abre sin internet y, si hay red, se actualiza sola.
// Cambia VERSION cada vez que subas cambios para que los teléfonos bajen lo nuevo.
const VERSION = "misnotas-v3";
const ARCHIVOS = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const esPagina = e.request.mode === "navigate" || e.request.destination === "document";
  if (esPagina){
    // La página principal: con internet, siempre la versión más nueva del servidor.
    // Sin internet (o si falla), la guardada. Así el teléfono se actualiza solo al abrir con red.
    e.respondWith(
      fetch(e.request)
        .then((r) => { caches.open(VERSION).then((c) => c.put(e.request, r.clone())); return r; })
        .catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }
  // Íconos, manifiesto: lo guardado primero (más rápido); si falta, a internet.
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request)));
});
