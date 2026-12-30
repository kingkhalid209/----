 
/**
 * جرّس — Cloudflare Worker (مجاني)
 * يقدّم:
 *  1) GET /manifest.json?c=storeId/orderNum&store=StoreName
 *     ملف manifest.json حقيقي عبر HTTPS (بدل blob:) ليعمل على iOS Web Push و Android WebAPK معًا
 *  2) POST /subscribe  لحفظ اشتراك إشعارات العميل (KV: JARRES_PUSH_KV)
 *  3) GET  /health     فحص حالة السيرفر
 *
 * ملاحظة لإرسال Web Push فعلي والتطبيق مغلق:
 * - اربط KV باسم JARRES_PUSH_KV
 * - أضف أسرار VAPID_PUBLIC_KEY و VAPID_PRIVATE_KEY و VAPID_SUBJECT
 * - ضع رابط هذا الـ Worker داخل app.js في window.JARRES_PUSH_CONFIG
 */
 
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};
 
const APP_ORIGIN = 'https://jarres.starsworld0.com/';
 
export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS });
    }
 
    const url = new URL(request.url);
 
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ ok: true, service: 'jarres-worker' }), {
        headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
      });
    }
 
    // 1) Dynamic real-HTTPS manifest.json per customer order (works on iOS & Android WebAPK!)
    if (url.pathname === '/manifest.json') {
      const c = url.searchParams.get('c') || '';
      const store = url.searchParams.get('store') || 'المحل';
      const parts = c.split('/');
      const hasOrder = parts.length >= 2 && parts[0] && /^\d+$/.test(parts[1]);
 
      const startUrl = hasOrder
        ? `${APP_ORIGIN}?c=${encodeURIComponent(c)}&store=${encodeURIComponent(store)}#c/${encodeURIComponent(parts[0])}/${parts[1]}?store=${encodeURIComponent(store)}`
        : APP_ORIGIN;
 
      const shortName = 'جرّس';
      const name = hasOrder ? `جرّس — طلب #${parts[1]} من ${store}` : 'جرّس | نظام البيجر الذكي';
      const id = hasOrder ? `${APP_ORIGIN}order-${parts[0]}-${parts[1]}` : APP_ORIGIN;
 
      const manifest = {
        id,
        name,
        short_name: shortName,
        description: 'جوال عميلك يرن أول ما يجهز طلبه',
        start_url: startUrl,
        scope: APP_ORIGIN,
        display: 'standalone',
        display_override: ['standalone', 'minimal-ui'],
        orientation: 'any',
        lang: 'ar',
        dir: 'rtl',
        background_color: '#0b1120',
        theme_color: '#0b1120',
        prefer_related_applications: false,
        icons: [
          { src: `${APP_ORIGIN}icon-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: `${APP_ORIGIN}icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: `${APP_ORIGIN}icon-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      };
 
      return new Response(JSON.stringify(manifest), {
        headers: {
          ...CORS,
          'Content-Type': 'application/manifest+json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      });
    }
 
    // 2) Save Web Push subscription for an order
    if (url.pathname === '/subscribe' && request.method === 'POST') {
      try {
        const body = await request.json();
        const { storeId, orderNum, subscription } = body || {};
        if (!storeId || !orderNum || !subscription || !subscription.endpoint) {
          return new Response(JSON.stringify({ ok: false, error: 'missing fields' }), {
            status: 400,
            headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
          });
        }
        if (env && env.JARRES_PUSH_KV) {
          await env.JARRES_PUSH_KV.put(
            `sub:${storeId}:${orderNum}`,
            JSON.stringify({ storeId, orderNum, subscription, savedAt: Date.now() }),
            { expirationTtl: 86400 }
          );
        }
        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ ok: false, error: String(err) }), {
          status: 500,
          headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
        });
      }
    }
 
    // 3) Send Web Push endpoint (requires VAPID signing + RFC 8291 encryption)
    if (url.pathname === '/send' && request.method === 'POST') {
      try {
        const body = await request.json();
        const { storeId, orderNum } = body || {};
        if (!storeId || !orderNum) {
          return new Response(JSON.stringify({ ok: false, error: 'missing storeId or orderNum' }), {
            status: 400,
            headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
          });
        }
        const raw = env && env.JARRES_PUSH_KV ? await env.JARRES_PUSH_KV.get(`sub:${storeId}:${orderNum}`) : null;
        if (!raw) {
          return new Response(JSON.stringify({ ok: false, error: 'no subscription found' }), {
            status: 404,
            headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
          });
        }
        return new Response(JSON.stringify({ ok: false, status: 'vapid_signing_required', message: 'Subscription found; configure VAPID signing/encryption (e.g. web-push) to dispatch encrypted push.' }), {
          status: 501,
          headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
        });
      } catch (err) {
        return new Response(JSON.stringify({ ok: false, error: String(err) }), {
          status: 500,
          headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8' },
        });
      }
    }
 
    return new Response('Not Found', { status: 404, headers: CORS });
  },
};
