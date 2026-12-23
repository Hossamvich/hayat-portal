// Hayat Healthcare patient portal — offline support (v13). Every path is relative to this file, so it works at any base path.
const VERSION = 'hayat-portal-v14.1';
// Cache storage is shared by the whole host (e.g. every project on one github.io): own only this folder's caches.
const HERE = `@${new URL('./', self.location).pathname}`;
const SHELL = `${VERSION}-shell${HERE}`;
const RUNTIME = `${VERSION}-runtime${HERE}`;
const CORE = [
  './', './styles.css?v=14.1', './motion.css?v=14.1', './app.js?v=14.1', './motion.js?v=14.1', './manifest.webmanifest',
  './content/index.json', './content/days.json', './content/media.json',
  './assets/brand/logo.svg', './assets/brand/logo-white.svg', './assets/brand/favicon.svg', './assets/brand/qatt.svg',
  './assets/brand/placeholder.svg', './assets/brand/icon-192.png',
  './assets/fonts/zain.css?v=2',
  './assets/fonts/zain-400-arabic.woff2', './assets/fonts/zain-700-arabic.woff2', './assets/fonts/zain-800-arabic.woff2',
  './assets/fonts/zain-400-latin.woff2', './assets/fonts/zain-700-latin.woff2', './assets/fonts/zain-800-latin.woff2'
];
const RUNTIME_MAX = 600;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(SHELL)
      .then(cache => Promise.allSettled(CORE.map(asset => cache.add(new Request(asset, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('hayat-portal-') && k !== SHELL && k !== RUNTIME && (!k.includes('@') || k.endsWith(HERE))).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

function put(cacheName, request, response) {
  if (response && response.ok && response.type !== 'opaque') {
    const copy = response.clone();
    caches.open(cacheName).then(c => c.put(request, copy)).then(() => trim(RUNTIME, RUNTIME_MAX));
  }
  return response;
}

const networkFirst = (request, fallback) =>
  fetch(request).then(r => put(RUNTIME, request, r)).catch(async () =>
    (await caches.match(request)) || (await caches.match(request, { ignoreSearch: true })) || fallback?.());

const staleWhileRevalidate = request =>
  caches.match(request).then(cached => {
    const fresh = fetch(request).then(r => put(RUNTIME, request, r)).catch(() => cached);
    return cached || fresh;
  });

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Live data: always try the network first.
  if (/\/api\//.test(url.pathname)) {
    if (/\/api\/public-content$/.test(url.pathname)) {
      event.respondWith(networkFirst(request, () => Response.error()));
    }
    return;
  }

  // Content bundle and runtime config: fresh when online, cached when offline.
  if (url.pathname.endsWith('.json')) {
    event.respondWith(networkFirst(request, () => Response.error()));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.match('./', { ignoreSearch: true })) || caches.match('./index.html')));
    return;
  }

  // Code, styles, fonts and images.
  event.respondWith(staleWhileRevalidate(request));
});
