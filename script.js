/* جرّس — Service Worker v8.2 : يخزّن الصفحة، يولّد الأيقونات الناقصة، و يدير الإشعارات */
const CACHE_NAME = 'jarres-shell-v8-2';
const ROUTE_CACHE = 'jarres-route-v1';
const SHELL_ASSETS = ['./', './index.html', './manifest.json', './icon.svg'];
const ICON_TARGETS = [
  ['./icon-192.png', 192, false],
  ['./icon-512.png', 512, false],
  ['./apple-touch-icon.png', 180, false],
  ['./maskable-512.png', 512, true],
  ['./favicon-32.png', 32, false]
];
const ICON_PATHS = ICON_TARGETS.map((t) => t[0].slice(1));

/* ---------- رسم الأيقونة داخل الخدمة (بدون أي ملف خارجي) ---------- */
function roundRect(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function paintBell(c, waves) {
  c.beginPath();
  c.moveTo(50, 17);
  c.bezierCurveTo(66, 17, 76, 31, 76, 49);
  c.bezierCurveTo(76, 60, 80, 66, 85, 72);
  c.lineTo(15, 72);
  c.bezierCurveTo(20, 66, 24, 60, 24, 49);
  c.bezierCurveTo(24, 31, 34, 17, 50, 17);
  c.closePath();
  c.fill();
  c.beginPath(); c.arc(50, 13, 5.4, 0, Math.PI * 2); c.fill();
  roundRect(c, 13, 71, 74, 9, 4.5); c.fill();
  c.beginPath(); c.arc(50, 87, 7.4, 0, Math.PI * 2); c.fill();
  if (waves) {
    c.save();
    c.strokeStyle = '#141d33';
    c.lineCap = 'round';
    c.lineWidth = 4.2;
    c.globalAlpha = 0.5;
    c.beginPath(); c.arc(50, 52, 43, Math.PI * 1.16, Math.PI * 1.37); c.stroke();
    c.beginPath(); c.arc(50, 52, 43, Math.PI * 1.63, Math.PI * 1.84); c.stroke();
    c.globalAlpha = 0.26;
    c.lineWidth = 3.4;
    c.beginPath(); c.arc(50, 52, 49, Math.PI * 1.2, Math.PI * 1.34); c.stroke();
    c.beginPath(); c.arc(50, 52, 49, Math.PI * 1.66, Math.PI * 1.8); c.stroke();
    c.restore();
  }
}

async function renderIcon(size, maskable) {
  if (typeof OffscreenCanvas === 'undefined') return null;
  try {
    const cv = new OffscreenCanvas(size, size);
    const c = cv.getContext('2d');
    if (!c) return null;

    const lg = c.createLinearGradient(0, 0, size, size);
    lg.addColorStop(0, '#ffb347');
    lg.addColorStop(0.48, '#ff9d2e');
    lg.addColorStop(1, '#ff4d1c');
    c.fillStyle = lg;
    c.fillRect(0, 0, size, size);

    const sheen = c.createRadialGradient(size * 0.3, size * 0.2, 0, size * 0.3, size * 0.2, size * 0.85);
    sheen.addColorStop(0, 'rgba(255,255,255,.42)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = sheen;
    c.fillRect(0, 0, size, size);

    const shade = c.createRadialGradient(size * 0.84, size * 0.94, 0, size * 0.84, size * 0.94, size * 0.62);
    shade.addColorStop(0, 'rgba(122,31,0,.3)');
    shade.addColorStop(1, 'rgba(122,31,0,0)');
    c.fillStyle = shade;
    c.fillRect(0, 0, size, size);

    if (!maskable && size >= 64) {
      const i = size * 0.047;
      roundRect(c, i, i, size - i * 2, size - i * 2, size * 0.203);
      c.strokeStyle = 'rgba(255,255,255,.26)';
      c.lineWidth = Math.max(1, size * 0.0117);
      c.stroke();
    }

    const pad = size * (maskable ? 0.24 : size <= 48 ? 0.14 : 0.1875);
    const box = size - pad * 2;
    c.save();
    c.translate(pad, pad);
    c.scale(box / 100, box / 100);
    if (size >= 64) {
      c.shadowColor = 'rgba(90,22,0,.38)';
      c.shadowBlur = 3;
      c.shadowOffsetY = 2.8;
    }
    const bg = c.createLinearGradient(20, 0, 80, 100);
    bg.addColorStop(0, '#141d33');
    bg.addColorStop(1, '#070c17');
    c.fillStyle = bg;
    paintBell(c, size >= 64);
    if (size >= 128) {
      c.shadowColor = 'transparent';
      c.strokeStyle = 'rgba(255,209,102,.55)';
      c.lineWidth = 3.2;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(36, 30);
      c.bezierCurveTo(33, 36, 32, 43, 32, 49);
      c.stroke();
    }
    c.restore();

    return await cv.convertToBlob({ type: 'image/png' });
  } catch (_) {
    return null;
  }
}

function iconResponse(blob) {
  return new Response(blob, {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000' }
  });
}

async function ensureIcons() {
  const cache = await caches.open(CACHE_NAME);
  for (const [rel, size, maskable] of ICON_TARGETS) {
    const url = new URL(rel, self.registration.scope).href;
    const req = new Request(url);
    try {
      const net = await fetch(url, { cache: 'no-store' });
      if (net && net.ok) { await cache.put(req, net.clone()); continue; }
    } catch (_) {}
    if (await cache.match(req)) continue;
    const blob = await renderIcon(size, maskable);
    if (blob) { try { await cache.put(req, iconResponse(blob)); } catch (_) {} }
  }
}

async function iconFor(pathname) {
  const hit = ICON_TARGETS.find((t) => pathname.endsWith(t[0].slice(1)));
  if (!hit) return null;
  const cache = await caches.open(CACHE_NAME);
  const req = new Request(new URL(hit[0], self.registration.scope).href);
  const cached = await cache.match(req);
  if (cached) return cached;
  const blob = await renderIcon(hit[1], hit[2]);
  if (!blob) return null;
  const res = iconResponse(blob);
  try { await cache.put(req, res.clone()); } catch (_) {}
  return res;
}

/* ---------- دورة حياة الخدمة ---------- */
self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(SHELL_ASSETS.map((u) =>
      cache.add(new Request(new URL(u, self.registration.scope).href, { cache: 'reload' })).catch(() => {})
    ));
    await ensureIcons();
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((k) => k !== CACHE_NAME && k !== ROUTE_CACHE && k.indexOf('jarres-shell-') === 0)
      .map((k) => caches.delete(k)));
    await self.clients.claim();
    await ensureIcons();
  })());
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'skipWaiting') { self.skipWaiting(); return; }
  if (event.data.type === 'ensure-icons') { event.waitUntil(ensureIcons()); return; }
  if (event.data.type === 'notify') event.waitUntil(jarresNotify(event.data.title, event.data));
});

/* ---------- الشبكة ---------- */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/_jarres_last_route') !== -1) return;

  const isIcon = ICON_PATHS.some((p) => url.pathname.endsWith(p));
  if (isIcon) {
    event.respondWith((async () => {
      const generated = await iconFor(url.pathname);
      if (generated) return generated;
      try {
        const net = await fetch(req);
        if (net && net.ok) return net;
      } catch (_) {}
      return Response.error();
    })());
    return;
  }

  const isDocument =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('/index.html') ||
    url.pathname.endsWith('/manifest.json');

  if (isDocument) {
    event.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      } catch (_) {
        const cached = await caches.match(req);
        if (cached) return cached;
        const scope = self.registration.scope;
        const fallback =
          (await caches.match(new URL('./index.html', scope).href)) ||
          (await caches.match(new URL('./', scope).href));
        return fallback || Response.error();
      }
    })());
    return;
  }

  if (/\.(svg|png|jpg|jpeg|webp|gif|ico|css|js|woff2?)$/i.test(url.pathname)) {
    event.respondWith((async () => {
      const cached = await caches.match(req);
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      } catch (_) {
        const icon = await iconFor('/icon-192.png');
        return icon || Response.error();
      }
    })());
  }
});

/* ---------- الإشعارات ---------- */
function buildNotificationOptions(d, level) {
  const tag = d.tag || 'jarres-notification';
  const scope = self.registration.scope;
  const data = { url: d.url || './', orderNum: d.orderNum || null, storeId: d.storeId || null };
  const defaultIcon = new URL('./icon-192.png', scope).href;
  const iconUrl = (typeof d.icon === 'string' && /^https?:\/\//i.test(d.icon)) ? d.icon : defaultIcon;
  const badgeUrl = (typeof d.badge === 'string' && /^https?:\/\//i.test(d.badge)) ? d.badge : defaultIcon;
  const vibrate = (Array.isArray(d.vibrate) && d.vibrate.length) ? d.vibrate : [350, 120, 350, 120, 450];

  if (level === 0) {
    const opts = {
      body: d.body || '', icon: iconUrl, badge: badgeUrl, tag,
      renotify: true, vibrate, requireInteraction: true, silent: false, data
    };
    if (Array.isArray(d.actions) && d.actions.length) opts.actions = d.actions;
    return opts;
  }
  if (level === 1) return { body: d.body || '', icon: iconUrl, tag, renotify: true, vibrate: [300, 120, 300], data };
  return { body: d.body || '', tag, data };
}

function jarresNotify(title, d) {
  const safeTitle = title || 'جرّس';
  const payload = d || {};
  return self.registration.showNotification(safeTitle, buildNotificationOptions(payload, 0))
    .catch(() => self.registration.showNotification(safeTitle, buildNotificationOptions(payload, 1)))
    .catch(() => self.registration.showNotification(safeTitle, buildNotificationOptions(payload, 2)))
    .catch(() => {});
}

self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; }
  catch (e) { try { d = { body: event.data ? event.data.text() : '' }; } catch (_) {} }
  event.waitUntil(jarresNotify(d.title || '🔔 طلبك جاهز!', d));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const nd = event.notification.data || {};
  const scope = self.registration.scope;
  let url = nd.url || './';
  try { url = new URL(url, scope).href; } catch (_) { url = new URL('./', scope).href; }
  const targetBase = url.split('#')[0];
  const isAck = event.action === 'ack_done';

  event.waitUntil((async () => {
    const list = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    let matched = null;
    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      if (c.url && c.url.split('#')[0] === targetBase) { matched = c; break; }
    }
    if (!matched && list.length) matched = list[0];

    if (isAck && matched) {
      try {
        matched.postMessage({ type: 'jarres_ack_done', orderNum: nd.orderNum || null, storeId: nd.storeId || null });
      } catch (_) {}
      try { if ('focus' in matched) await matched.focus(); } catch (_) {}
      return;
    }
    if (matched && 'focus' in matched) {
      try { if ('navigate' in matched) await matched.navigate(url); } catch (_) {}
      try { return await matched.focus(); } catch (_) {}
    }
    if (clients.openWindow) return clients.openWindow(url);
  })());
});
