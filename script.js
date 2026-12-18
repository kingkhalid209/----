const CACHE_VERSION = 'jarres-v4';
const CORE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await Promise.all(CORE.map(u => cache.add(u).catch(() => {})));
    await cache.add('./notify.mp3').catch(() => {});
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // لا تتدخل في الطلبات الخارجية
  if (url.pathname.startsWith('/api')) return;       // API دائماً من الشبكة

  if (req.mode === 'navigate' || req.destination === 'document') {
    event.respondWith(
      fetch(req).then(res => {
        const clone = res.clone();
        caches.open(CACHE_VERSION).then(c => c.put(req, clone)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    fetch(req).then(res => {
      const clone = res.clone();
      caches.open(CACHE_VERSION).then(c => c.put(req, clone)).catch(() => {});
      return res;
    }).catch(() => caches.match(req))
  );
});

self.addEventListener('push', (event) => {
  let data = { title: 'جرّس', body: 'لديك إشعار جديد من نظام البيجر', orderId: null };
  try { data = Object.assign(data, event.data.json()); }
  catch { if (event.data) data.body = event.data.text(); }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: './icon-192.png',
      badge: './icon-192.png',
      dir: 'rtl', lang: 'ar',
      vibrate: [200, 100, 200, 100, 200],
      tag: data.orderId ? 'order-' + data.orderId : 'jarres',
      renotify: true,
      data: { orderId: data.orderId, url: './' }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const orderId = event.notification.data?.orderId || null;
  event.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) {
      if ('focus' in c) {
        await c.focus();
        c.postMessage({ type: 'OPEN_ORDER', orderId });
        return;
      }
    }
    return self.clients.openWindow('./');
  })());
});

self.addEventListener('message', (event) => {
  const d = event.data || {};
  if (d.type === 'SKIP_WAITING') self.skipWaiting();
});
