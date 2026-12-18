// ==================================================
// خادم Push — جرّس | نظام البيجر الذكي
// استضافة مقترحة: Railway.app أو Render.com
// ==================================================

const express = require('express');
const webpush = require('web-push');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// ============ إعدادات VAPID ============
// لتوليدها: npx web-push generate-vapid-keys
// ثم ضع المفاتيح هنا وفي app.js
const VAPID_PUBLIC_KEY  = process.env.VAPID_PUBLIC_KEY  || 'YOUR_PUBLIC_KEY_HERE';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || 'YOUR_PRIVATE_KEY_HERE';
const VAPID_SUBJECT     = process.env.VAPID_SUBJECT     || 'mailto:admin@jarres.com';

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);

// ============ تخزين الاشتراكات (في الذاكرة — استخدم DB في الإنتاج) ============
const subscriptions = new Map(); // key: orderId, value: [subscription]

// ============ تسجيل اشتراك جديد ============
app.post('/api/push/subscribe', (req, res) => {
  const subscription = req.body;
  const orderId = req.query.orderId || 'global';

  if (!subscriptions.has(orderId)) {
    subscriptions.set(orderId, []);
  }
  subscriptions.get(orderId).push(subscription);

  console.log('✅ اشتراك جديد لـ:', orderId);
  res.status(201).json({ success: true });
});

// ============ إرسال إشعار لطلب معين ============
app.post('/api/push/send', async (req, res) => {
  const { orderId, title, body } = req.body;

  if (!orderId) {
    return res.status(400).json({ error: 'orderId مطلوب' });
  }

  const subs = subscriptions.get(orderId) || [];
  if (!subs.length) {
    return res.status(404).json({ error: 'لا توجد اشتراكات لهذا الطلب' });
  }

  const payload = JSON.stringify({
    title: title || 'جرّس',
    body: body || `طلبك #${orderId} جاهز!`,
    orderId: orderId
  });

  let sent = 0;
  let failed = 0;

  for (const sub of subs) {
    try {
      await webpush.sendNotification(sub, payload);
      sent++;
    } catch (err) {
      console.error('❌ فشل الإرسال:', err.statusCode);
      failed++;
      // إذا انتهت صلاحية الاشتراك، احذفه
      if (err.statusCode === 410 || err.statusCode === 404) {
        const arr = subscriptions.get(orderId) || [];
        const idx = arr.indexOf(sub);
        if (idx > -1) arr.splice(idx, 1);
      }
    }
  }

  res.json({ success: true, sent, failed });
});

// ============ إرسال إشعار لكل المشتركين ============
app.post('/api/push/broadcast', async (req, res) => {
  const { title, body } = req.body;
  const payload = JSON.stringify({
    title: title || 'جرّس',
    body: body || 'إشعار عام'
  });

  let sent = 0;
  let failed = 0;

  for (const [orderId, subs] of subscriptions.entries()) {
    for (const sub of subs) {
      try {
        await webpush.sendNotification(sub, payload);
        sent++;
      } catch (err) {
        failed++;
      }
    }
  }

  res.json({ success: true, sent, failed });
});

// ============ الصحة ============
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    subscriptions: subscriptions.size,
    timestamp: new Date().toISOString()
  });
});

// ============ بدء الخادم ============
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 خادم Push يعمل على المنفذ ${PORT}`);
});
