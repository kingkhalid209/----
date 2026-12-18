/* جرّس — Service Worker v11.0 */
const CACHE_NAME = 'jarres-shell-v11-0';
const SHELL_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((c) => Promise.all(SHELL_ASSETS.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME && k.indexOf('jarres-shell-') === 0).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;

  const p = url.pathname;
  const isShell = req.mode === 'navigate'
    || p.endsWith('/')
    || p.endsWith('/index.html')
    || p.endsWith('/manifest.json')
    || p.endsWith('/style.css')
    || p.endsWith('/app.js');

  if (isShell) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        if (req.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'offline' });
      }))
    );
    return;
  }

  if (p.endsWith('/icon-192.png') || p.endsWith('/icon-512.png')) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => cached || new Response('', { status: 404 }));
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});

function buildNotificationOptions(d, level) {
  const tag = d.tag || 'jarres-notification';
  const data = {
    url: d.url || './',
    orderNum: d.orderNum || null,
    storeId: d.storeId || null
  };
  const defaultIcon = new URL('./icon-192.png', self.registration.scope).href;
  const iconUrl = (typeof d.icon === 'string' && /^https?:/i.test(d.icon)) ? d.icon : defaultIcon;

  if (level === 0) {
    const opts = {
      body: d.body || '',
      icon: iconUrl,
      badge: d.badge || iconUrl,
      tag: tag,
      renotify: true,
      vibrate: d.vibrate || [350, 120, 350, 120, 450],
      requireInteraction: true,
      silent: false,
      data: data
    };
    if (Array.isArray(d.actions) && d.actions.length) opts.actions = d.actions;
    return opts;
  }

  if (level === 1) {
    return {
      body: d.body || '',
      icon: iconUrl,
      tag: tag,
      renotify: true,
      vibrate: d.vibrate || [300, 120, 300],
      data: data
    };
  }

  return { body: d.body || '', tag: tag, data: data };
}

function jarresNotify(title, d) {
  const safeTitle = title || 'جرّس';
  const payload = d || {};
  return self.registration.showNotification(safeTitle, buildNotificationOptions(payload, 0))
    .catch(() => self.registration.showNotification(safeTitle, buildNotificationOptions(payload, 1)))
    .catch(() => self.registration.showNotification(safeTitle, buildNotificationOptions(payload, 2)))
    .catch(() => {});
}

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'notify') {
    event.waitUntil(jarresNotify(event.data.title, event.data));
    return;
  }
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('push', (event) => {
  let d = {};
  try {
    d = event.data ? event.data.json() : {};
  } catch (e) {
    try { d = { body: event.data ? event.data.text() : '' }; } catch (_) {}
  }
  event.waitUntil(jarresNotify(d.title || '🔔 طلبك جاهز!', d));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  const url = notifData.url || './';
  const targetBase = url.split('#')[0];
  const isAck = event.action === 'ack_done';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      let matched = null;
      for (let i = 0; i < clientList.length; i++) {
        const c = clientList[i];
        if (c.url && c.url.split('#')[0] === targetBase) { matched = c; break; }
      }
      if (!matched && clientList.length > 0) matched = clientList[0];

      if (isAck && matched) {
        try {
          matched.postMessage({
            type: 'jarres_ack_done',
            orderNum: notifData.orderNum || null,
            storeId: notifData.storeId || null
          });
        } catch (_) {}
        return ('focus' in matched) ? matched.focus().catch(() => {}) : null;
      }

      if (matched && 'focus' in matched) {
        return Promise.resolve(('navigate' in matched) ? matched.navigate(url).catch(() => {}) : null)
          .then(() => matched.focus());
      }

      if (clients.openWindow) return clients.openWindow(url);
      return null;
    })
  );
});
