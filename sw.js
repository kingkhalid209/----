```javascript
/* جرّس — Service Worker v11.20 */
const CACHE_NAME = 'jarres-shell-v11-20';
const SHELL_ASSETS = ['./', './index.html', './style.css', './app.js', './manifest.json', './icon-192.png', './icon-512.png', './badge-96.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((c) => c.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/manifest.json') || url.pathname.endsWith('/style.css') || url.pathname.endsWith('/app.js')) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true }).then((c) => c || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
    );
    return;
  }
  if (url.pathname.endsWith('/icon-192.png') || url.pathname.endsWith('/icon-512.png') || url.pathname.endsWith('/badge-96.png')) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => cached || fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => cached))
    );
  }
});

function buildNotificationOptions(d, level) {
  const tag = d.tag || 'jarres-notification';
  const data = {
    url: d.url || './',
    orderNum: d.orderNum || null,
    storeId: d.storeId || null
  };
  const defaultIcon = new URL('./icon-192.png', self.registration.scope).href;
  const defaultBadge = new URL('./badge-96.png', self.registration.scope).href;
  const iconUrl = (typeof d.icon === 'string' && /^https?:\/\//i.test(d.icon)) ? d.icon : defaultIcon;
  const badgeUrl = (typeof d.badge === 'string' && /^https?:\/\//i.test(d.badge)) ? d.badge : defaultBadge;

  if (level === 0) {
    const opts = {
      body: d.body || '',
      icon: iconUrl,
      badge: badgeUrl,
      tag: tag,
      renotify: true,
      vibrate: d.vibrate || [350, 120, 350, 120, 450],
      requireInteraction: true,
      silent: false,
      data: data
    };
    if (Array.isArray(d.actions) && d.actions.length) {
      opts.actions = d.actions;
    }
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
  return {
    body: d.body || '',
    tag: tag,
    data: data
  };
}

function jarresNotify(title, d) {
  const safeTitle = title || 'جرّس';
  const payload = d || {};
  return self.registration
    .showNotification(safeTitle, buildNotificationOptions(payload, 0))
    .catch(() => self.registration.showNotification(safeTitle, buildNotificationOptions(payload, 1)))
    .catch(() => self.registration.showNotification(safeTitle, buildNotificationOptions(payload, 2)))
    .catch(() => {});
}

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'notify') {
    event.waitUntil(jarresNotify(event.data.title, event.data));
  }
});

self.addEventListener('push', (event) => {
  let d = {};
  try {
    d = event.data ? event.data.json() : {};
  } catch (e) {
    try {
      d = { body: event.data ? event.data.text() : '' };
    } catch (_) {}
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
        if (c.url && c.url.split('#')[0] === targetBase) {
          matched = c;
          break;
        }
      }
      if (!matched && clientList.length > 0) {
        matched = clientList[0];
      }
      if (isAck && matched) {
        try {
          matched.postMessage({
            type: 'jarres_ack_done',
            orderNum: notifData.orderNum || null,
            storeId: notifData.storeId || null
          });
        } catch (_) {}
        return 'focus' in matched ? matched.focus().catch(() => {}) : null;
      }
      if (matched && 'focus' in matched) {
        return Promise.resolve('navigate' in matched ? matched.navigate(url).catch(() => {}) : null)
          .then(() => matched.focus());
      }
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
    })
  );
});
```
