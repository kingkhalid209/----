/*جرس 2.0 — عامل الخدمة */
const CACHE = 'jarres-v2-shell-1';
const ASSETS = ['./', './index.html', './style.css', './app.js', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS).catch(() => {})).then(() => self.skipWaying()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  إذا لم يكن نوع الطلب هو GET، فقم بالخروج.
  const url = new URL(e.request.url);
  إذا كان (url.origin !== self.location.origin) فارجع؛
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        إذا كانت النتيجة (res) و (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        إرجاع النتيجة؛
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        إذا كان (c.url && c.url.split('#')[0].split('?')[0] === url.split('#')[0].split('?')[0] && 'focus' in c) {
          return Promise.resolve('navigate' in c ? c.navigate(url).catch(() => {}) : null).then(() => c.focus());
        }
      }
      return clients.openWindow ? clients.openWindow(url) : null;
    })
  );
});
