
/*
 * جرّس — مثال خادم Web Push / VAPID اختياري (Node.js)
 * ملاحظة: GitHub Pages استضافة ساكنة لا تشغّل Node.js.
 * لتفعيل الإشعارات بعد الإغلاق الإجباري الكامل للتطبيق والمتصفح:
 *   1) npm install express web-push cors
 *   2) npx web-push generate-vapid-keys
 *   3) ضع المفاتيح في متغيرات البيئة VAPID_PUBLIC_KEY و VAPID_PRIVATE_KEY
 *   4) ارفع هذا الملف على Railway أو Render أو Fly.io أو VPS
 *   5) ضع المفتاح العام ورابط /subscribe داخل window.JARRES_PUSH_CONFIG في app.js
 */
const express = require('express');
const cors = require('cors');
const webpush = require('web-push');

const app = express();
app.use(cors());
app.use(express.json());

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || '';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '';
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:admin@jarres.starsworld0.com';

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
}

// تخزين مؤقت في الذاكرة (استبدله بقاعدة بيانات في الإنتاج)
const subscriptions = new Map();

app.get('/health', (_req, res) => res.json({ ok: true, count: subscriptions.size }));

app.post('/subscribe', (req, res) => {
  const { subscription, storeId, orderNum } = req.body || {};
  if (!subscription || !subscription.endpoint || !storeId || !orderNum) {
    return res.status(400).json({ error: 'بيانات الاشتراك ناقصة' });
  }
  const key = `${storeId}:${orderNum}`;
  subscriptions.set(key, subscription);
  res.json({ ok: true, key });
});

app.post('/notify', async (req, res) => {
  const { storeId, orderNum, title, body, url } = req.body || {};
  const key = `${storeId}:${orderNum}`;
  const sub = subscriptions.get(key);
  if (!sub) return res.status(404).json({ error: 'لا يوجد اشتراك لهذا الطلب' });

  try {
    await webpush.sendNotification(sub, JSON.stringify({
      title: title || `🔔 طلبك رقم #${orderNum} جاهز!`,
      body: body || 'تفضل للاستلام من الكاشير',
      url: url || `./#c/${storeId}/${orderNum}`,
      orderNum,
      storeId
    }));
    res.json({ ok: true });
  } catch (err) {
    if (err.statusCode === 410 || err.statusCode === 404) subscriptions.delete(key);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Jarres Push Server running on port ${PORT}`));
