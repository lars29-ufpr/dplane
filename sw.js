// sw.js — dplane v3.0 Offline Service Worker
const CACHE_NAME = 'dplane-v3.0.6';

const CORE_ASSETS = [
  './',
  './index.html',
  './1d.html',
  './2d.html',
  './fractals.html',
  './manifest.json',
  './css/main.css',
  './assets/dplane.jpeg', './assets/icon-192.png', './assets/icon-512.png',
  './assets/DMAT.png',
  './assets/ufpr.jpg',
  './js/i18n.js',
  './js/theme.js',
  './js/viewports.js',
  './js/export.js',
  './js/custom-parser.js',
  './js/worker-pool.js',
  './js/math-engine.js',
  './js/models.js',
  './js/cobweb-plot.js',
  './js/time-series.js',
  './js/bifurcation.js',
  './js/sim-worker-1d.js',
  './js/app.js',
  './js/math-engine-2d.js',
  './js/models-2d.js',
  './js/time-series-2d.js',
  './js/phase-plane.js',
  './js/sim-worker-2d.js',
  './js/app-2d.js',
  './js/fractals-engine.js',
  './js/fractal-worker.js',
  './js/app-fractals.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});
