// Service worker de Mi Nutrición: funciona sin internet.
// La app se pide primero a internet (así siempre tienes la última versión) y, si no hay conexión, sale de la caché.
const CACHE = 'mi-nutricion-v2';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(ASSETS.map(a => c.add(a)))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
const put = (req, res) => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(req, cp)); } return res; };
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const sameOrigin = new URL(e.request.url).origin === location.origin;
  if (sameOrigin) {
    // red primero, caché si no hay conexión
    e.respondWith(fetch(e.request).then(r => put(e.request, r)).catch(() => caches.match(e.request, { ignoreSearch: true })));
  } else {
    // librerías externas (gráficas, lector de PDF/imágenes): caché primero
    e.respondWith(caches.match(e.request).then(c => c || fetch(e.request).then(r => put(e.request, r))));
  }
});
