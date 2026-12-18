/* جرّس — Service Worker v12.0 */
const CACHE_NAME = 'jarres-shell-v12-0';
const CDN_CACHE_NAME = 'jarres-cdn-v12-0';
const ROUTE_CACHE_NAME = 'jarres-route-v1';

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
      .then((c) => c.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const keep = new Set([CACHE_NAME, CDN_CACHE_NAME, ROUTE_CACHE_NAME]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isCdnAsset(url) {
  return (
    /(^|\.)cdn\.jsdelivr\.net$/i.test(url.hostname) ||
    /(^|\.)unpkg\.com$/i.test(url.hostname) ||
    /(^|\.)fonts\.googleapis\.com$/i.test(url.hostname) ||
    /(^|\.)fonts\.gstatic\.com$/i.test(url.hostname)
  );
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Stale-while-revalidate لمكتبات CDN الخارجية
  if (url.origin !== self.location.origin) {
    if (isCdnAsset(url)) {
      event.respondWith(
        caches.open(CDN_CACHE_NAME).then((cache) =>
          cache.match(req).then((cached) => {
            const networkFetch = fetch(req).then((res) => {
              if (res && (res.ok || res.type === 'opaque')) {
                cache.put(req, res.clone()).catch(() => {});
              }
              return res;
            }).catch(() => cached);
            return cached || networkFetch;
          })
        )
      );
    }
    return;
  }

  // Network-first لملفات الواجهة الأساسية
  if (
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('/manifest.json') ||
    url.pathname.endsWith('/style.css') ||
    url.pathname.endsWith('/app.js')
  ) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then((c) => c || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))
      )
    );
    return;
  }

  // Cache-first للأيقونات
  if (url.pathname.endsWith('/icon-192.png') || url.pathname.endsWith('/icon-512.png')) {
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
  }
});

function buildNotificationOptions(d, level) {
  const tag = d.tag || (d.storeId && d.orderNum ? `jarres-${d.storeId}-${d.orderNum}` : 'jarres-notification');
  const data = {
    url: d.url || './',
    orderNum: d.orderNum || null,
    storeId: d.storeId || null
  };
  const defaultIcon = new URL('./icon-192.png', self.registration.scope).href;
  const iconUrl = (typeof d.icon === 'string' && /^https?:\/\//i.test(d.icon)) ? d.icon : defaultIcon;

  if (level === 0) {
    const opts = {
      body: d.body || '',
      icon: iconUrl,
      badge: d.badge || iconUrl,
      dir: 'rtl',
      lang: 'ar',
      tag,
      renotify: true,
      vibrate: Array.isArray(d.vibrate) ? d.vibrate : [350, 120, 350, 120, 450],
      requireInteraction: true,
      silent: false,
      data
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
      dir: 'rtl',
      lang: 'ar',
      tag,
      renotify: true,
      vibrate: Array.isArray(d.vibrate) ? d.vibrate : [300, 120, 300],
      data
    };
  }

  return {
    body: d.body || '',
    tag,
    data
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
  } else if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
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

function buildAckUrl(baseUrl, notifData) {
  try {
    const u = new URL(baseUrl || './', self.registration.scope);
    u.searchParams.set('ack', '1');
    if (notifData.orderNum) u.searchParams.set('order', String(notifData.orderNum));
    if (notifData.storeId) u.searchParams.set('store', String(notifData.storeId));
    return u.toString();
  } catch (_) {
    return baseUrl || './';
  }
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  const url = notifData.url || './';
  const targetBase = url.split('#')[0].split('?')[0];
  const isAck = event.action === 'ack_done';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      let matched = null;
      for (let i = 0; i < clientList.length; i++) {
        const c = clientList[i];
        if (c.url && c.url.split('#')[0].split('?')[0] === targetBase) {
          matched = c;
          break;
        }
      }
      if (!matched && clientList.length > 0) {
        matched = clientList[0];
      }

      if (isAck) {
        if (matched) {
          try {
            matched.postMessage({
              type: 'jarres_ack_done',
              orderNum: notifData.orderNum || null,
              storeId: notifData.storeId || null
            });
          } catch (_) {}
          return 'focus' in matched ? matched.focus().catch(() => {}) : null;
        }
        if (clients.openWindow) {
          return clients.openWindow(buildAckUrl(url, notifData));
        }
        return null;
      }

      if (matched && 'focus' in matched) {
        return Promise.resolve('navigate' in matched ? matched.navigate(url).catch(() => {}) : null)
          .then(() => matched.focus());
      }
      if (clients.openWindow) {
        return clients.openWindow(url);
      }
      return null;
    })
  );
});
