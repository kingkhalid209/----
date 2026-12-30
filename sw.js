
/* جرّس — Service Worker v11.84 */
const CACHE_NAME = 'jarres-shell-v11-84-b';
const SHELL_ASSETS = ['./', './index.html', './style.css', './jarres-ui.css', './app.js', './jarres-ui.js', './manifest.json', './icon-192.png', './icon-512.png', './badge-96.png?v=8'];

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
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('jarres-shell-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname === '/stats' ||
    url.pathname.startsWith('/stats/') ||
    url.pathname === '/stats.html' ||
    url.pathname === '/manifest-stats.json'
  ) return;
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/manifest.json') || url.pathname.endsWith('/style.css') || url.pathname.endsWith('/app.js') || url.pathname.endsWith('/badge-96.png') || url.pathname.endsWith('/ads.json')) {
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
  if (url.pathname.endsWith('/icon-192.png') || url.pathname.endsWith('/icon-512.png')) {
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
  const defaultBadge = new URL('./badge-96.png?v=8', self.registration.scope).href;
  const iconUrl = (typeof d.icon === 'string' && /^https?:\/\//i.test(d.icon)) ? d.icon : defaultIcon;
  const badgeUrl = (typeof d.badge === 'string' && /^https?:\/\//i.test(d.badge)) ? d.badge : defaultBadge;

  if (level === 0) {
    const opts = {
      body: d.body || '',
      icon: iconUrl,
      badge: badgeUrl,
      tag: tag,
      renotify: true,
      vibrate: d.vibrate || [500, 150, 500, 150, 500, 150, 800],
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

function appendAckParam(rawUrl) {
  try {
    const u = new URL(rawUrl || './', self.registration.scope);
    u.searchParams.set('ack', '1');
    return u.href;
  } catch (_) {
    const parts = String(rawUrl || './').split('#');
    const base = parts[0] + (parts[0].indexOf('?') === -1 ? '?ack=1' : '&ack=1');
    return parts.length > 1 ? base + '#' + parts.slice(1).join('#') : base;
  }
}

function isSameOrderClient(clientUrl, targetUrl, orderNum) {
  try {
    const cu = new URL(clientUrl);
    const tu = new URL(targetUrl, self.registration.scope);
    if (cu.origin !== tu.origin) return false;
    if (orderNum) {
      const cParam = cu.searchParams.get('c') || '';
      const hasQuery = cParam.endsWith('/' + orderNum);
      const hasHash = (cu.hash || '').indexOf('/' + orderNum) !== -1;
      if (hasQuery || hasHash) return true;
    }
    return cu.href.split('#')[0] === tu.href.split('#')[0];
  } catch (_) {
    return false;
  }
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  const rawUrl = notifData.url || './';
  let absUrl = rawUrl;
  try { absUrl = new URL(rawUrl, self.registration.scope).href; } catch (_) {}
  const orderNum = notifData.orderNum || null;
  const storeId = notifData.storeId || null;
  const isAck = event.action === 'ack_done';

  event.waitUntil(
    (self.registration && self.registration.getNotifications
      ? self.registration.getNotifications({ tag: event.notification.tag }).then((list) => {
          for (let i = 0; i < list.length; i++) {
            try { list[i].close(); } catch (_) {}
          }
        }).catch(() => {})
      : Promise.resolve()
    ).then(() => clients.matchAll({ type: 'window', includeUncontrolled: true })).then((clientList) => {
      let matched = null;
      let sameOrder = false;
      for (let i = 0; i < clientList.length; i++) {
        const c = clientList[i];
        if (c.url && isSameOrderClient(c.url, absUrl, orderNum)) {
          matched = c;
          sameOrder = true;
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
              orderNum: orderNum,
              storeId: storeId
            });
          } catch (_) {}
          if (sameOrder && 'focus' in matched) {
            return matched.focus().catch(() => {});
          }
          if ('focus' in matched) {
            return Promise.resolve('navigate' in matched ? matched.navigate(appendAckParam(absUrl)).catch(() => {}) : null)
              .then(() => matched.focus().catch(() => {}));
          }
        }
        if (clients.openWindow) {
          return clients.openWindow(appendAckParam(absUrl));
        }
        return;
      }

      // Clicking notification BODY: always open/focus exact order & silence repeat alerts (without marking done!)
      if (matched) {
        try {
          matched.postMessage({
            type: 'jarres_notif_opened',
            orderNum: orderNum,
            storeId: storeId
          });
        } catch (_) {}
        if (sameOrder && 'focus' in matched) {
          return matched.focus().catch(() => {});
        }
        if ('navigate' in matched) {
          return matched.navigate(absUrl)
            .catch(() => (clients.openWindow ? clients.openWindow(absUrl) : null))
            .then((c) => (c && 'focus' in c ? c.focus().catch(() => {}) : (matched && 'focus' in matched ? matched.focus().catch(() => {}) : null)));
        }
        if ('focus' in matched) {
          return matched.focus().catch(() => {});
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(absUrl);
      }
    })
  );
});
