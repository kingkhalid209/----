// ==================================================
// Service Worker — جرّس | نظام البيجر الذكي
// ==================================================
const CACHE_VERSION = 'jarres-v3';
const STATIC_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './notify.mp3'
];

// ============ التثبيت ============
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(STATIC_ASSETS).catch(() => {}))
  );
});

// ============ التفعيل — مسح التخزينات القديمة ============
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// ============ الجلب — استراتيجية "الشبكة أولاً" ============
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // لا تخزن طلبات API أبداً
  if (url.pathname.startsWith('/api')) return;

  // الوثائق: الشبكة أولاً ثم الكاش
  if (req.mode === 'navigate' || req.destination === 'document') {
    event.respondWith(
      fetch(req)
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE_VERSION).then(c => c.put(req, clone)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // الملفات الثابتة: الشبكة أولاً مع fallback
  event.respondWith(
    fetch(req)
      .then(res => {
        const clone = res.clone();
        caches.open(CACHE_VERSION).then(c => c.put(req, clone)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req))
  );
});

// ============ Push Notifications (نمط بيجر) ============
self.addEventListener('push', (event) => {
  let data = {
    title: 'جرّس',
    body: 'لديك إشعار جديد من نظام البيجر',
    orderId: null
  };

  try {
    data = Object.assign(data, event.data.json());
  } catch {
    if (event.data) data.body = event.data.text();
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: './icon-192.png',
      badge: './icon-192.png',
      dir: 'rtl',
      lang: 'ar',
      vibrate: [200, 100, 200, 100, 200], // نمط بيجر — 3 نبضات
      tag: data.orderId || 'jarres-notify',
      renotify: true,
      requireInteraction: true,
      silent: false,
      data: { orderId: data.orderId, url: './' }
    })
  );
});

// ============ النقر على الإشعار ============
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then(clientList => {
        // إذا كانت هناك نافذة مفتوحة، ركّز عليها
        for (const client of clientList) {
          if ('focus' in client) {
            client.focus();
            // أرسل رسالة للصفحة بفتح الطلب
            client.postMessage({
              type: 'OPEN_ORDER',
              orderId: event.notification.data?.orderId
            });
            return;
          }
        }
        // وإلا افتح نافذة جديدة
        return self.clients.openWindow('./');
      })
  );
});

// ============ استقبال رسائل من الصفحة ============
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }

  // إشعار محلي (عندما يكون التطبيق مفتوحاً)
  if (event.data && event.data.type === 'SHOW_LOCAL_NOTIFICATION') {
    self.registration.showNotification(event.data.title || 'جرّس', {
      body: event.data.body || '',
      icon: './icon-192.png',
      badge: './icon-192.png',
      dir: 'rtl',
      lang: 'ar',
      vibrate: [200, 100, 200, 100, 200],
      tag: event.data.tag || 'jarres-local',
      renotify: true,
      data: event.data.data || {}
    });
  }
});

// ============ Sync (تحديث في الخلفية) ============
self.addEventListener('sync', (event) => {
  if (event.tag === 'jarres-sync') {
    event.waitUntil(
      // يمكن إضافة منطق تحديث الطلبات هنا
      Promise.resolve()
    );
  }
});
