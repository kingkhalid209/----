/* إحصائيات جرّس — Service Worker مستقل تماماً (v12.00) */
const CACHE_NAME = 'jarres-stats-v12-00';
const ASSETS = [
  '/stats/',
  '/stats/index.html',
  '/stats/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];
 
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((c) => c.addAll(ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});
 
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('jarres-stats-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});
 
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
 
  if (!url.pathname.startsWith('/stats/') && url.pathname !== '/icon-192.png' && url.pathname !== '/icon-512.png') return;
 
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && !res.redirected) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
