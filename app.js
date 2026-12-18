'use strict';

// ==================================================
// الإعدادات — عدّلها حسب خادمك
// ==================================================
const CONFIG = {
  API_BASE: 'https://jarres.starsworld0.com/api',
  WS_URL: 'wss://jarres.starsworld0.com/ws',
  // مفتاح VAPID العام (يجب توليده من خادم Push)
  // لتوليده: npx web-push generate-vapid-keys
  VAPID_PUBLIC_KEY: 'BA_PLACEHOLDER_REPLACE_WITH_YOUR_KEY'
};

// ==================================================
// حالة التطبيق
// ==================================================
let audioUnlocked = false;
let deferredInstallPrompt = null;
let ws = null;
let pushSubscription = null;

// ==================================================
// أدوات مساعدة
// ==================================================
const $  = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function isIOS() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
}

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches
      || window.navigator.standalone === true;
}

function showToast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

// ==================================================
// التنقل بين الشاشات
// ==================================================
function showScreen(id) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) target.classList.add('active');
  window.scrollTo(0, 0);
}

// زر الرجوع
document.addEventListener('click', (e) => {
  if (e.target.matches('[data-back]')) {
    showScreen('screen-home');
  }
});

// الأزرار الرئيسية
$$('.card').forEach(card => {
  card.addEventListener('click', () => {
    unlockAudio();
    const action = card.dataset.action;
    if (action === 'track') {
      showScreen('screen-track');
    } else if (action === 'merchant') {
      showScreen('screen-merchant');
    } else if (action === 'display') {
      showScreen('screen-display');
      loadDisplay();
    }
  });
});

// ==================================================
// متابعة الطلب
// ==================================================
$('#trackSubmit')?.addEventListener('click', async () => {
  unlockAudio();
  const id = $('#orderIdInput').value.trim();
  const out = $('#trackResult');

  if (!id) {
    out.innerHTML = '<div style="color:#f59e0b">⚠️ أدخل رقم الطلب</div>';
    return;
  }

  out.innerHTML = '<div>جاري البحث...</div>';

  try {
    const res = await fetch(`${CONFIG.API_BASE}/orders/${encodeURIComponent(id)}`, {
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) throw new Error('لم يتم العثور على الطلب');
    const data = await res.json();

    out.innerHTML = `
      <div class="row">
        <span class="label">رقم الطلب</span>
        <span class="value">${escapeHtml(data.id || id)}</span>
      </div>
      <div class="row">
        <span class="label">الحالة</span>
        <span class="value">${escapeHtml(data.status || 'قيد المعالجة')}</span>
      </div>
      ${data.merchant ? `<div class="row"><span class="label">التاجر</span><span class="value">${escapeHtml(data.merchant)}</span></div>` : ''}
    `;

    // اهتزاز عند النجاح
    if (navigator.vibrate) navigator.vibrate([100, 50, 100]);

  } catch (err) {
    out.innerHTML = `<div style="color:#ef4444">❌ ${escapeHtml(err.message)}</div>`;
  }
});

// ==================================================
// لوحة التاجر
// ==================================================
$('#merchantSubmit')?.addEventListener('click', async () => {
  unlockAudio();
  const code = $('#merchantCode').value.trim();
  const out = $('#merchantList');

  if (!code) {
    out.innerHTML = '<div style="color:#f59e0b">⚠️ أدخل كود المحل</div>';
    return;
  }

  out.innerHTML = '<div>جاري التحميل...</div>';

  try {
    const res = await fetch(`${CONFIG.API_BASE}/merchant/${encodeURIComponent(code)}/orders`, {
      headers: { 'Accept': 'application/json' }
    });
    if (!res.ok) throw new Error('كود غير صحيح');
    const list = await res.json();

    if (Array.isArray(list) && list.length) {
      out.innerHTML = list.map(o => `
        <div class="row">
          <span class="label">#${escapeHtml(o.id)}</span>
          <span class="value">${escapeHtml(o.status || '')}</span>
        </div>
      `).join('');
    } else {
      out.innerHTML = '<div style="text-align:center;color:#94a3b8">لا توجد طلبات</div>';
    }
  } catch (err) {
    out.innerHTML = `<div style="color:#ef4444">❌ ${escapeHtml(err.message)}</div>`;
  }
});

// ==================================================
// شاشة العرض
// ==================================================
async function loadDisplay() {
  const out = $('#displayList');
  if (!out) return;
  out.textContent = 'جاري التحميل...';

  try {
    const res = await fetch(`${CONFIG.API_BASE}/display`, {
      headers: { 'Accept': 'application/json' }
    });
    const list = await res.json();

    if (Array.isArray(list) && list.length) {
      out.innerHTML = list.map(o =>
        `<div class="order-item">#${escapeHtml(o.id)}</div>`
      ).join('');
    } else {
      out.innerHTML = '<div style="color:#94a3b8">لا توجد طلبات جاهزة</div>';
    }
  } catch {
    out.innerHTML = '<div style="color:#ef4444">❌ تعذر التحميل</div>';
  }
}

// ==================================================
// فتح الصوت (Audio Unlock) — مهم جداً على iOS وأندرويد
// ==================================================
function unlockAudio() {
  if (audioUnlocked) return;
  const audio = $('#notifySound');
  if (!audio) return;

  audio.muted = true;
  audio.play().then(() => {
    audio.pause();
    audio.currentTime = 0;
    audio.muted = false;
    audioUnlocked = true;
    $('#audioBtn')?.classList.add('hidden');
    console.log('✅ تم فتح الصوت');
  }).catch(() => {
    // بعض المتصفحات تحتاج تفاعل مباشر أكبر — سنترك الزر يظهر
  });
}

$('#audioBtn')?.addEventListener('click', () => {
  unlockAudio();
  showToast('✅ تم تفعيل الصوت');
});

// فتح الصوت عند أول لمسة
document.addEventListener('touchstart', unlockAudio, { passive: true });
document.addEventListener('click', unlockAudio);

// ==================================================
// تشغيل صوت الإشعار
// ==================================================
function playNotifySound() {
  const audio = $('#notifySound');
  if (!audio) return;

  // إذا لم يُفتح الصوت بعد، نحاول فتحه الآن
  if (!audioUnlocked) unlockAudio();

  audio.currentTime = 0;
  audio.play().catch((err) => {
    console.warn('⚠️ تعذر تشغيل الصوت:', err);
    // إذا فشل، نعرض زر تفعيل الصوت
    $('#audioBtn')?.classList.remove('hidden');
  });
}

// ==================================================
// الإشعارات
// ==================================================
async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.warn('⚠️ المتصفح لا يدعم الإشعارات');
    return false;
  }
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;

  const perm = await Notification.requestPermission();
  return perm === 'granted';
}

// ==================================================
// تسجيل Service Worker + Push
// ==================================================
async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) {
    console.warn('⚠️ Service Worker غير مدعوم');
    return;
  }

  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
    console.log('✅ Service Worker مسجل:', reg.scope);

    // انتظر حتى يصبح نشطاً
    await navigator.serviceWorker.ready;

    // استقبال رسائل من الـ SW
    navigator.serviceWorker.addEventListener('message', (e) => {
      if (e.data && e.data.type === 'ORDER_UPDATE') {
        showToast(`🔔 جرّس: طلبك #${e.data.orderId} جاهز`);
        playNotifySound();
        if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 200]);
      }
    });

    // طلب إذن الإشعارات بعد التحميل
    setTimeout(async () => {
      const granted = await requestNotificationPermission();
      if (granted) {
        console.log('✅ تم منح إذن الإشعارات');
        await subscribeToPush();
      }
    }, 1500);

  } catch (err) {
    console.error('❌ فشل تسجيل Service Worker:', err);
  }
}

// ==================================================
// الاشتراك في Push (للإشعارات في الخلفية)
// ==================================================
async function subscribeToPush() {
  if (!('PushManager' in window)) {
    console.warn('⚠️ Push API غير مدعوم');
    return;
  }

  // إذا لم يكن هناك مفتاح VAPID حقيقي، تخطَّ
  if (CONFIG.VAPID_PUBLIC_KEY.includes('PLACEHOLDER')) {
    console.warn('⚠️ VAPID_PUBLIC_KEY غير مهيأ — الإشعارات في الخلفية لن تعمل');
    return;
  }

  try {
    const reg = await navigator.serviceWorker.ready;

    // تحويل المفتاح من Base64 إلى Uint8Array
    const urlBase64ToUint8Array = (base64String) => {
      const padding = '='.repeat((4 - base64String.length % 4) % 4);
      const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
      const rawData = atob(base64);
      const outputArray = new Uint8Array(rawData.length);
      for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
      }
      return outputArray;
    };

    pushSubscription = await reg.pushManager.getSubscription();

    if (!pushSubscription) {
      pushSubscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(CONFIG.VAPID_PUBLIC_KEY)
      });
    }

    console.log('✅ تم الاشتراك في Push');

    // أرسل الاشتراك إلى الخادم
    await fetch(`${CONFIG.API_BASE}/push/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pushSubscription)
    }).catch(() => console.warn('⚠️ تعذر إرسال الاشتراك للخادم'));

  } catch (err) {
    console.error('❌ فشل الاشتراك في Push:', err);
  }
}

// ==================================================
// تثبيت التطبيق (PWA Install)
// ==================================================
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  $('#installBtn')?.classList.remove('hidden');
});

$('#installBtn')?.addEventListener('click', async () => {
  // على iOS: لا يوجد prompt — نعرض التعليمات
  if (isIOS()) {
    alert(
      'لتثبيت جرّس على iPhone/iPad:\n\n' +
      '1. اضغط زر المشاركة (Share) في Safari (المربع مع السهم)\n' +
      '2. اختر "إضافة إلى الشاشة الرئيسية"\n' +
      '3. اضغط "إضافة"'
    );
    return;
  }

  if (!deferredInstallPrompt) {
    alert(
      'التثبيت غير متاح حالياً.\n\n' +
      'افتح الموقع في Chrome أو Edge، ثم:\n' +
      '• اضغط القائمة (⋮)\n' +
      '• اختر "تثبيت التطبيق"'
    );
    return;
  }

  deferredInstallPrompt.prompt();
  const result = await deferredInstallPrompt.userChoice;

  if (result.outcome === 'accepted') {
    showToast('✅ تم تثبيت جرّس');
  }
  deferredInstallPrompt = null;
  $('#installBtn')?.classList.add('hidden');
});

// إظهار زر التثبيت على iOS إذا لم يكن مثبتاً
if (isIOS() && !isStandalone()) {
  $('#installBtn')?.classList.remove('hidden');
}

// إظهار زر تفعيل الصوت إذا لم يُفتح
if (!audioUnlocked) {
  setTimeout(() => $('#audioBtn')?.classList.remove('hidden'), 1000);
}

// ==================================================
// WebSocket للتحديثات الفورية
// ==================================================
function connectWS() {
  try {
    ws = new WebSocket(CONFIG.WS_URL);

    ws.onopen = () => console.log('✅ WebSocket متصل');

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === 'order' || msg.type === 'ORDER_UPDATE') {
          showToast(`🔔 جرّس: طلب جديد #${msg.id || msg.orderId}`);
          playNotifySound();
          if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 200]);
        }
      } catch (err) {
        console.warn('⚠️ رسالة WebSocket غير صالحة:', err);
      }
    };

    ws.onclose = () => {
      console.log('⚠️ WebSocket مغلق — إعادة الاتصال بعد 5 ثوانٍ');
      setTimeout(connectWS, 5000);
    };

    ws.onerror = (err) => console.warn('⚠️ WebSocket خطأ:', err);

  } catch (err) {
    console.warn('⚠️ تعذر إنشاء WebSocket:', err);
  }
}

// ==================================================
// بدء التطبيق
// ==================================================
window.addEventListener('load', () => {
  // إخفاء شاشة التحميل
  setTimeout(() => {
    $('#splash')?.classList.add('hidden');
  }, 500);

  // تسجيل Service Worker
  registerServiceWorker();

  // يمكنك تفعيل WebSocket إذا كان خادمك جاهزاً
  // connectWS();
});

// ==================================================
// إعادة تسجيل SW عند تحديث الصفحة
// ==================================================
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    console.log('🔄 تم تحديث Service Worker');
  });
}
