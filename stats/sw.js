 
/* إحصائيات جرّس — Service Worker مستقل تماماً (v11.84) */
const CACHE_NAME = 'jarres-stats-v11-84';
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
 
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
 
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
 
  // كاش سريع للأيقونات المشتركة داخل تطبيق الإحصائيات
  if (url.pathname === '/icon-192.png' || url.pathname === '/icon-512.png') {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) =>
        cached || fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => cached)
      )
    );
    return;
  }
 
  // لا يتدخل إلا في نطاق /stats/ فقط
  if (!url.pathname.startsWith('/stats/')) return;
 
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && !res.redirected) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((cached) =>
          cached || (req.mode === 'navigate'
            ? caches.match('/stats/').then((r) => r || caches.match('/stats/index.html'))
            : undefined)
        )
      )
  );
});
