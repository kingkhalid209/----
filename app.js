'use strict';

/* ================= 1) الإعدادات — عدّل هذا الجزء فقط ================= */
const CONFIG = {
  apiBase: 'https://jarres.starsworld0.com/api',
  paths: {
    order: (id) => `${CONFIG.apiBase}/orders/${encodeURIComponent(id)}`,
    merchantOrders: (code) => `${CONFIG.apiBase}/merchant/${encodeURIComponent(code)}/orders`,
    display: `${CONFIG.apiBase}/display`,
    pushSubscribe: `${CONFIG.apiBase}/push/subscribe`
  },
  wsUrl: '',            // اتركه فارغاً لتعطيل WebSocket
  vapidPublicKey: '',   // اتركه فارغاً إن لم تشغّل خادم Push
  pollMs: 15000,        // التحديث التلقائي لشاشتي المتابعة والعرض
  ttsEnabled: true      // نطق: "طلبك رقم ... جاهز"
};

/* ================= 2) أدوات ================= */
const $  = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const escapeHtml = (v) => String(v ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[c]));
const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isVisible = () => document.visibilityState === 'visible';

let audioUnlocked = false, audioCtx = null, deferredInstallPrompt = null, ws = null;
let activeScreen = 'screen-home';
let trackId = null, trackTimer = null, trackLastReady = false;
let displayTimer = null;
const notifiedOrders = new Set(JSON.parse(sessionStorage.getItem('notified') || '[]'));

function showToast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ================= 3) الصوت + النطق ================= */
function unlockAudio() {
  if (audioUnlocked) { updateButtons(); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) { audioCtx = audioCtx || new AC(); if (audioCtx.state === 'suspended') audioCtx.resume(); }
    if (CONFIG.ttsEnabled && 'speechSynthesis' in window) {
      try { speechSynthesis.getVoices(); } catch {}
    }
    const a = $('#notifySound');
    if (a) { a.muted = true; a.play().then(() => { a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => {}); }
    audioUnlocked = true;
  } catch (e) { console.warn('unlockAudio', e); }
  updateButtons();
}

function beep() {
  try {
    if (!audioCtx) unlockAudio();
    const ctx = audioCtx; if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime;
    [[880, 0], [660, 0.2], [880, 0.4]].forEach(([f, off]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + off);
      g.gain.exponentialRampToValueAtTime(0.35, t + off + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.16);
      o.connect(g); g.connect(ctx.destination);
      o.start(t + off); o.stop(t + off + 0.18);
    });
  } catch {}
}

async function playNotifySound() {
  const a = $('#notifySound');
  if (a && audioUnlocked) {
    try { a.currentTime = 0; await a.play(); return; } catch {}
  }
  beep();
}

function speak(text) {
  if (!CONFIG.ttsEnabled || !('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-SA'; u.rate = 0.95; u.pitch = 1.05; u.volume = 1;
    const voices = speechSynthesis.getVoices() || [];
    const ar = voices.find(v => /^ar/i.test(v.lang));
    if (ar) u.voice = ar;
    speechSynthesis.speak(u);
  } catch {}
}

/* ================= 4) الإشعارات ================= */
async function notifyOrder(orderId, extra) {
  const key = String(orderId);
  const already = notifiedOrders.has(key);
  const body = extra ? `طلبك #${orderId} — ${extra}` : `طلبك #${orderId} جاهز!`;

  showToast(`🔔 ${body}`);
  if (!already) {
    playNotifySound();
    if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 200]);
    speak(`طلبك رقم ${orderId} جاهز`);
    notifiedOrders.add(key);
    sessionStorage.setItem('notified', JSON.stringify([...notifiedOrders]));
  }

  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification('جرّس', {
        body,
        icon: './icon-192.png',
        badge: './icon-192.png',
        dir: 'rtl', lang: 'ar',
        vibrate: [200, 100, 200, 100, 200],
        tag: 'order-' + key,
        renotify: true,
        data: { orderId: key, url: './' }
      });
    }
  } catch (e) {
    try { new Notification('جرّس', { body, icon: './icon-192.png' }); } catch {}
  }
}

async function requestNotifPermission() {
  if (!('Notification' in window)) { showToast('المتصفح لا يدعم الإشعارات'); return; }
  if (isIOS() && !isStandalone()) {
    showToast('على آيفون: أضف التطبيق للشاشة الرئيسية أولاً ثم فعّل الإشعارات');
    return;
  }
  if (Notification.permission === 'denied') {
    showToast('الإشعارات مرفوضة من إعدادات المتصفح/الجهاز');
    return;
  }
  const p = await Notification.requestPermission();
  if (p === 'granted') { showToast('✅ تم تفعيل الإشعارات'); subscribePush(); }
  updateButtons();
}

/* ================= 5) Push (اختياري — يحتاج مفتاح VAPID) ================= */
async function subscribePush() {
  if (!('PushManager' in window) || !CONFIG.vapidPublicKey) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    const b64 = CONFIG.vapidPublicKey;
    const pad = '='.repeat((4 - b64.length % 4) % 4);
    const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
    const key = new Uint8Array([...raw].map(c => c.charCodeAt(0)));

    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });

    await fetch(CONFIG.paths.pushSubscribe, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sub)
    }).catch(() => {});
  } catch (e) { console.warn('subscribePush', e); }
}

/* ================= 6) التنقل ================= */
function showScreen(id) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
  activeScreen = id;
  window.scrollTo(0, 0);
  if (id === 'screen-display') loadDisplay();
  if (id === 'screen-track' && trackId) trackOrder(trackId, true);
}

$$('.card').forEach(card => card.addEventListener('click', () => {
  unlockAudio();
  const a = card.dataset.action;
  if (a === 'track') showScreen('screen-track');
  else if (a === 'merchant') showScreen('screen-merchant');
  else if (a === 'display') showScreen('screen-display');
}));

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-back]')) showScreen('screen-home');
});

/* ================= 7) متابعة الطلب ================= */
async function trackOrder(id, silent = false) {
  const out = $('#trackResult');
  if (!silent) out.innerHTML = '<div>جاري البحث...</div>';

  try {
    const res = await fetch(CONFIG.paths.order(id), { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!res.ok) throw new Error('لم يتم العثور على الطلب (' + res.status + ')');
    const data = await res.json();

    const status = data.status || data.state || 'قيد المعالجة';
    const ready = data.ready === true || /جاهز|ready|done|completed|مكتمل|تم/i.test(String(status));

    out.innerHTML = `
      <div class="row"><span class="label">رقم الطلب</span><span class="value">${escapeHtml(data.id || id)}</span></div>
      <div class="row"><span class="label">الحالة</span><span class="value ${ready ? 'ok' : ''}">${escapeHtml(status)}</span></div>
      ${data.merchant ? `<div class="row"><span class="label">التاجر</span><span class="value">${escapeHtml(data.merchant)}</span></div>` : ''}
      ${data.items ? `<div class="row"><span class="label">الأصناف</span><span class="value">${escapeHtml(data.items)}</span></div>` : ''}
    `;

    if (ready && !trackLastReady) notifyOrder(data.id || id, String(status));
    trackLastReady = ready;
  } catch (err) {
    if (!silent) out.innerHTML = `<div class="err">❌ ${escapeHtml(err.message)}</div>`;
  }
}

$('#trackSubmit').addEventListener('click', () => {
  unlockAudio();
  const id = $('#orderIdInput').value.trim();
  const out = $('#trackResult');
  if (!id) { out.innerHTML = '<div class="warn">⚠️ أدخل رقم الطلب</div>'; return; }
  trackId = id; trackLastReady = false;
  trackOrder(id);
});

/* ================= 8) التاجر ================= */
$('#merchantSubmit').addEventListener('click', async () => {
  unlockAudio();
  const code = $('#merchantCode').value.trim();
  const out = $('#merchantList');
  if (!code) { out.innerHTML = '<div class="warn">⚠️ أدخل كود المحل</div>'; return; }
  out.innerHTML = '<div>جاري التحميل...</div>';

  try {
    const res = await fetch(CONFIG.paths.merchantOrders(code), { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!res.ok) throw new Error('كود غير صحيح (' + res.status + ')');
    let list = await res.json();
    if (!Array.isArray(list)) list = list.orders || list.data || [];

    out.innerHTML = list.length
      ? list.map(o => `
          <div class="row">
            <span class="label">#${escapeHtml(o.id ?? '')}</span>
            <span class="value">${escapeHtml(o.status ?? o.state ?? '')}</span>
          </div>`).join('')
      : '<div style="text-align:center;color:#94a3b8">لا توجد طلبات</div>';
  } catch (err) {
    out.innerHTML = `<div class="err">❌ ${escapeHtml(err.message)}</div>`;
  }
});

/* ================= 9) شاشة العرض ================= */
async function loadDisplay(silent = false) {
  const out = $('#displayList');
  if (!silent) out.textContent = 'جاري التحميل...';

  try {
    const res = await fetch(CONFIG.paths.display, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    if (!res.ok) throw new Error('تعذر التحميل (' + res.status + ')');
    let list = await res.json();
    if (!Array.isArray(list)) list = list.orders || list.data || [];

    out.innerHTML = list.length
      ? list.map(o => `<div class="order-item">#${escapeHtml(o.id ?? o)}</div>`).join('')
      : '<div style="color:#94a3b8">لا توجد طلبات جاهزة</div>';
  } catch (err) {
    if (!silent) out.innerHTML = `<div class="err">❌ ${escapeHtml(err.message)}</div>`;
  }
}

/* ================= 10) الأزرار العلوية ================= */
function updateButtons() {
  const ib = $('#installBtn'), nb = $('#notifBtn'), ab = $('#audioBtn');
  if (ib) ib.classList.toggle('hidden', isStandalone() || (!deferredInstallPrompt && !isIOS()));
  if (nb) nb.classList.toggle('hidden', !('Notification' in window) || Notification.permission !== 'default');
  if (ab) ab.classList.toggle('hidden', audioUnlocked);
}

$('#installBtn').addEventListener('click', async () => {
  if (isIOS()) {
    alert('لتثبيت جرّس على iPhone/iPad:\n\n1. اضغط زر المشاركة (Share) في Safari\n2. اختر "إضافة إلى الشاشة الرئيسية"\n3. اضغط "إضافة"');
    return;
  }
  if (!deferredInstallPrompt) {
    alert('التثبيت غير متاح حالياً.\nافتح الموقع في Chrome أو Edge ثم من القائمة (⋮) اختر "تثبيت التطبيق".');
    return;
  }
  deferredInstallPrompt.prompt();
  const r = await deferredInstallPrompt.userChoice;
  if (r.outcome === 'accepted') showToast('✅ تم تثبيت جرّس');
  deferredInstallPrompt = null;
  updateButtons();
});

$('#notifBtn').addEventListener('click', requestNotifPermission);

$('#audioBtn').addEventListener('click', () => {
  unlockAudio();
  beep();
  speak('تم تفعيل الصوت');
  showToast('✅ تم تفعيل الصوت والإشعارات الصوتية');
});

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  updateButtons();
});

document.addEventListener('touchstart', unlockAudio, { passive: true });
document.addEventListener('click', unlockAudio);

/* ================= 11) Service Worker ================= */
async function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', {
      scope: './',
      updateViaCache: 'none'
    });
    navigator.serviceWorker.addEventListener('message', (e) => {
      const d = e.data || {};
      if (d.type === 'ORDER_UPDATE') notifyOrder(d.orderId, d.status);
      if (d.type === 'OPEN_ORDER' && d.orderId) {
        showScreen('screen-track');
        $('#orderIdInput').value = d.orderId;
        trackId = d.orderId; trackLastReady = false;
        trackOrder(d.orderId);
      }
    });
    reg.update().catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      console.log('🔄 تم تحديث Service Worker');
    });
  } catch (e) { console.warn('SW registration failed', e); }
}

/* ================= 12) WebSocket (اختياري) ================= */
function connectWS() {
  if (!CONFIG.wsUrl) return;
  try {
    ws = new WebSocket(CONFIG.wsUrl);
    ws.onmessage = (e) => {
      try {
        const m = JSON.parse(e.data);
        if (m.type === 'order' || m.type === 'ORDER_UPDATE') {
          notifyOrder(m.id || m.orderId, m.status);
          if (trackId && String(trackId) === String(m.id || m.orderId)) trackOrder(trackId, true);
          if (activeScreen === 'screen-display') loadDisplay(true);
        }
      } catch {}
    };
    ws.onclose = () => setTimeout(connectWS, 5000);
    ws.onerror = () => {};
  } catch {}
}

/* ================= 13) التحديث الدوري ================= */
function tick() {
  if (!isVisible()) return;
  if (activeScreen === 'screen-track' && trackId) trackOrder(trackId, true);
  if (activeScreen === 'screen-display') loadDisplay(true);
}

/* ================= 14) بدء التشغيل ================= */
window.addEventListener('load', () => {
  setTimeout(() => $('#splash')?.classList.add('hidden'), 450);
  registerSW();
  updateButtons();
  connectWS();
  setInterval(tick, CONFIG.pollMs);
});

document.addEventListener('visibilitychange', () => {
  if (isVisible()) { updateButtons(); tick(); }
});

window.addEventListener('beforeunload', () => { if (ws) ws.close(); });
