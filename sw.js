// Offline-Modus: erst Netz (damit Updates sofort ankommen), sonst Zwischenspeicher
const CACHE = 'trainingsplan-3';
const FILES = ['./', 'style.css', 'app.js', 'store.js', 'progress.js', 'generator.js', 'exercises.js', 'manifest.webmanifest', 'icons/icon-180.png',
  'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-600-normal.woff2', 'fonts/barlow-condensed-latin-700-normal.woff2'];

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(e.request, { signal: AbortSignal.timeout(4000) });
      if (res.ok) await cache.put(e.request, res.clone());
      return res;
    } catch {
      return await cache.match(e.request, { ignoreSearch: true }) ?? Response.error();
    }
  })());
});
