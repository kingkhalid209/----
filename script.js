// جرّس — Service Worker v3
const VERSION = 'jarres-v3.0.1';
const STATIC_CACHE = `static-${VERSION}`;
const RUNTIME_CACHE = `runtime-${VERSION}`;
const ASSETS = [
  './',
  './index.html',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      return Promise.all(
        ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => null)
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== STATIC_CACHE && k !== RUNTIME_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.protocol === 'wss:' || url.protocol === 'ws:') return;
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(STATIC_CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  if (/\.(js|css|png|jpg|jpeg|svg|woff2?|webp)$/i.test(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        const network = fetch(req)
          .then((res) => {
            const copy = res.clone();
            caches.open(RUNTIME_CACHE).then((c) => c.put(req, copy)).catch(() => {});
            return res;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  event.respondWith(
    fetch(req).catch(() => caches.match(req))
  );
});

self.addEventListener('message', (event) => {
  const d = event.data || {};

  if (d.type === 'notify') {
    const opts = {
      body: d.body || '',
      icon: d.icon || './icon-192.png',
      badge: d.badge || './icon-192.png',
      tag: d.tag || 'jarres-' + Date.now(),
      renotify: true,
      requireInteraction: true,
      silent: false,
      vibrate: d.vibrate || [350, 120, 350, 120, 450],
      data: {
        url: d.url || self.location.origin,
        orderNum: d.orderNum || null,
        storeId: d.storeId || null
      }
    };
    if (Array.isArray(d.actions) && d.actions.length) {
      opts.actions = d.actions;
    }
    event.waitUntil(self.registration.showNotification(d.title || 'جرّس', opts));
    return;
  }

  if (d.type === 'SHOW_NOTIFICATION') {
    event.waitUntil(self.registration.showNotification(d.title || 'جرّس', {
      body: d.body || '',
      icon: './icon-192.png',
      badge: './icon-192.png',
      tag: d.tag || 'jarres',
      vibrate: [200, 100, 200],
      requireInteraction: true,
      data: d.data || {}
    }));
    return;
  }

  if (d.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('notificationclick', (event) => {
  const n = event.notification;
  const action = event.action;
  const data = n.data || {};

  n.close();

  if (action === 'ack_done') {
    event.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
        list.forEach((c) => c.postMessage({ type: 'ACK_DONE_FROM_NOTIFICATION' }));
      })
    );
    return;
  }

  const targetUrl = data.url || './';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) {
          if (data.url && c.url !== targetUrl) {
            c.postMessage({ type: 'NAVIGATE', url: targetUrl });
          }
          return c.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(targetUrl);
    })
  );
});

self.addEventListener('notificationclose', () => {});

self.addEventListener('sync', (event) => {
  if (event.tag === 'jarres-sync') {
    event.waitUntil(Promise.resolve());
  }
});
