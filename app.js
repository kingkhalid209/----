/* ============================================================
   جرّس — طبقة التحسين و مركز الخدمات (v11.84)
   تُحمّل بعد app.js. لا تعدّل ولا سطر من ملفاتك الأصلية.
   كل الربطات اختيارية: فاضية = معطّلة، معبّاة = تشتغل فوراً.
   ============================================================ */
(function () {
  'use strict';
  const W = window, D = document;
  const CFG_KEY = 'jr_ui_cfg_v1';
  const INT_KEY = 'jr3:integrations:v1';
  const PUSH_KEY = 'jr3:pushCfg';
  const KNOWN = ['visit','merchant','customer','tv','install','order_create','order_ready','order_call','order_remind','cust_on_my_way','wait_game_open','promo_copy','promo_click','ref_share_merchant','ref_share_cust','loyalty_point_add','receipt_submit','notif_open','loyalty_open','qr_open','qr_image_scan','ad_click','ad_close','lang_toggle','install_open','tv_call'];

  const $ = (id) => D.getElementById(id);
  const rd = (k, d) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : d; } catch (_) { return d; } };
  const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const isEn = () => String(D.documentElement.lang || 'ar').toLowerCase().indexOf('en') === 0;
  const L = (ar, en) => (isEn() ? en : ar);
  const trim = (v) => String(v == null ? '' : v).trim();

  /* ---------- إشعار ---------- */
  let tT = null;
  function toast(msg) {
    try { if (typeof W.toast === 'function') { W.toast(msg); return; } } catch (_) {}
    let el = $('jrToast');
    if (!el) { el = D.createElement('div'); el.id = 'jrToast'; el.className = 'jr-toast'; D.body.appendChild(el); }
    el.textContent = msg; el.classList.add('on');
    clearTimeout(tT); tT = setTimeout(() => el.classList.remove('on'), 2600);
  }

  /* ---------- الإعدادات ---------- */
  function baseCfg() { return W.JARRES_ANALYTICS || {}; }
  function pick(k) {
    const s = rd(CFG_KEY, {}), b = baseCfg();
    return Object.prototype.hasOwnProperty.call(s, k) ? trim(s[k]) : trim(b[k]);
  }
  function cfg() {
    const i = rd(INT_KEY, {}), p = rd(PUSH_KEY, {});
    return {
      ga4Id: pick('ga4Id'), gtmId: pick('gtmId'), cfBeaconToken: pick('cfBeaconToken'),
      clarityId: pick('clarityId'), workerUrl: pick('workerUrl'),
      pushUrl: trim(p.subscribeUrl), vapid: trim(p.vapidPublicKey),
      tgToken: trim(i.tgToken), tgChatId: trim(i.tgChatId),
      discordUrl: trim(i.discordUrl), webhookUrl: trim(i.webhookUrl)
    };
  }
  function applyToWindow() {
    const c = cfg();
    W.JARRES_ANALYTICS = W.JARRES_ANALYTICS || {};
    W.JARRES_ANALYTICS.ga4Id = c.ga4Id;
    W.JARRES_ANALYTICS.cfBeaconToken = c.cfBeaconToken;
    W.JARRES_ANALYTICS.clarityId = c.clarityId;
    W.JARRES_ANALYTICS.workerUrl = c.workerUrl;
    W.JARRES_PUSH_CONFIG = { subscribeUrl: c.pushUrl, vapidPublicKey: c.vapid };
  }

  /* ---------- محرّك الربط ---------- */
  function addScript(src, attrs) {
    try {
      if (D.querySelector('script[src="' + src.split('?')[0] + '"],[src^="' + src.split('?')[0] + '"]')) return;
      const s = D.createElement('script'); s.async = true; s.src = src;
      if (attrs) Object.keys(attrs).forEach((k) => s.setAttribute(k, attrs[k]));
      D.head.appendChild(s);
    } catch (_) {}
  }
  function initGA() {
    const id = cfg().ga4Id;
    if (!/^G-[A-Z0-9]+$/i.test(id)) return;
    try {
      W.dataLayer = W.dataLayer || [];
      if (typeof W.gtag !== 'function') W.gtag = function () { W.dataLayer.push(arguments); };
      if (!W.__jrGA) {
        W.__jrGA = true;
        W.gtag('js', new Date());
        W.gtag('config', id, { send_page_view: true, anonymize_ip: true, allow_google_signals: false, allow_ad_personalization_signals: false });
      }
      addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id));
    } catch (_) {}
  }
  function initGTM() {
    const id = cfg().gtmId;
    if (!/^GTM-[A-Z0-9]+$/i.test(id) || W.__jrGTM) return;
    W.__jrGTM = true;
    try {
      W.dataLayer = W.dataLayer || [];
      W.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      addScript('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id));
    } catch (_) {}
  }
  function initCF() {
    const tk = cfg().cfBeaconToken;
    if (!tk || !/^[a-zA-Z0-9_-]+$/.test(tk) || W.__jrCF) return;
    W.__jrCF = true;
    addScript('https://static.cloudflareinsights.com/beacon.min.js', { 'data-cf-beacon': JSON.stringify({ token: tk }) });
  }
  function initClarity() {
    const id = cfg().clarityId;
    if (!id || !/^[a-zA-Z0-9]+$/.test(id) || W.__jrCL) return;
    W.__jrCL = true;
    try {
      W.clarity = W.clarity || function () { (W.clarity.q = W.clarity.q || []).push(arguments); };
      addScript('https://www.clarity.ms/tag/' + encodeURIComponent(id));
    } catch (_) {}
  }
  function role() { try { return (W.State && W.State.role) || 'home'; } catch (_) { return 'home'; } }
  function sendWorker(ev) {
    const b = cfg().workerUrl.replace(/\/+$/, '');
    if (!b || !/^https:\/\//i.test(b) || KNOWN.indexOf(ev) === -1) return;
    const url = b + '/hit?e=' + encodeURIComponent(ev);
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(url, '');
      else fetch(url, { method: 'POST', keepalive: true, mode: 'cors' }).catch(() => {});
    } catch (_) {}
  }
  function fanout(ev) {
    try { if (typeof W.clarity === 'function') W.clarity('event', 'jarres_' + ev); } catch (_) {}
    sendWorker(ev);
  }
  function wrapTrack() {
    const A = W.JarresAnalytics;
    if (!A || A.__jrWrapped || typeof A.track !== 'function') return false;
    const orig = A.track;
    A.track = function (ev) {
      try { orig.call(A, ev); } catch (_) {}
      try { fanout(String(ev || '').trim().toLowerCase()); } catch (_) {}
    };
    A.__jrWrapped = true;
    return true;
  }
  function track(ev) {
    try { if (W.JarresAnalytics && W.JarresAnalytics.track) { W.JarresAnalytics.track(ev); return; } } catch (_) {}
    fanout(ev);
  }
  function bootIntegrations() { applyToWindow(); initGA(); initGTM(); initCF(); initClarity(); wrapTrack(); }

  /* ---------- التثبيت ---------- */
  let deferred = null;
  const standalone = () => { try { return W.matchMedia('(display-mode: standalone)').matches || W.navigator.standalone === true; } catch (_) { return false; } };
  function platform() {
    const ua = navigator.userAgent || '';
    const iOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const tv = /smart-?tv|tizen|webos|bravia|aquos|googletv|android tv/i.test(ua);
    const android = /android/i.test(ua);
    const safari = /safari/i.test(ua) && !/crios|chrome|chromium|edg|fxios|firefox|opr/i.test(ua);
    const inApp = /fban|fbav|instagram|line|micromessenger|tiktok/i.test(ua);
    if (tv) return 'tv';
    if (iOS) return inApp ? 'ios-inapp' : (safari ? 'ios' : 'ios-other');
    if (android) return inApp ? 'android-inapp' : 'android';
    return 'desktop';
  }
  function installSteps() {
    const p = platform();
    if (p === 'ios') return [L('اضغط زر المشاركة <b>(↑)</b> أسفل شاشة سفاري','Tap the <b>Share (↑)</b> button at the bottom of Safari'), L('اختر <b>«إضافة إلى الشاشة الرئيسية»</b>','Choose <b>Add to Home Screen</b>'), L('اضغط <b>إضافة</b> — بيصير جرّس أيقونة مثل التطبيقات','Tap <b>Add</b> — Jarres becomes a real app icon')];
    if (p === 'ios-other' || p === 'ios-inapp') return [L('افتح الرابط في متصفح <b>سفاري</b> (ضروري على آيفون)','Open the link in <b>Safari</b> (required on iPhone)'), L('اضغط زر المشاركة <b>(↑)</b>','Tap the <b>Share (↑)</b> button'), L('اختر <b>«إضافة إلى الشاشة الرئيسية»</b>','Choose <b>Add to Home Screen</b>')];
    if (p === 'android' || p === 'android-inapp') return [L('اضغط قائمة المتصفح <b>(⋮)</b> أعلى الشاشة','Open the browser menu <b>(⋮)</b> at the top'), L('اختر <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>','Pick <b>Install app</b> or <b>Add to Home screen</b>'), L('أكّد التثبيت — و بيوصلك الجرس حتى و الشاشة مقفلة','Confirm — the bell will ring even with the screen locked')];
    if (p === 'tv') return [L('افتح جرّس في متصفح التلفزيون','Open Jarres in the TV browser'), L('من قائمة المتصفح اختر <b>«إضافة إلى الشاشة الرئيسية»</b>','From the browser menu choose <b>Add to Home screen</b>'), L('اضغط زر <b>OK</b> بالريموت مرة وحدة لتفعيل الصوت','Press <b>OK</b> on the remote once to enable sound')];
    return [L('اضغط أيقونة التثبيت <b>(⊕)</b> في شريط العنوان','Click the install icon <b>(⊕)</b> in the address bar'), L('أو افتح قائمة المتصفح <b>(⋮)</b> → <b>تثبيت جرّس</b>','Or open the menu <b>(⋮)</b> → <b>Install Jarres</b>'), L('بيفتح جرّس في نافذة مستقلة مثل برامج الكمبيوتر','Jarres opens in its own window like a desktop app')];
  }
  function paintInstall() {
    const b = $('ibar'); if (!b) return;
    const inst = standalone();
    b.classList.toggle('jr-installed', inst);
    b.classList.toggle('jr-pulse', !inst && !deferred);
    const label = inst ? L('✅ جرّس مثبّت','✅ Installed') : (deferred ? L('📲 ثبّت جرّس الآن','📲 Install now') : L('📲 تثبيت التطبيق','📲 Install app'));
    if (b.textContent.trim() !== label) b.textContent = label;
    b.title = inst ? L('جرّس مثبّت على جهازك','Jarres is installed') : L('ثبّت جرّس كتطبيق على جهازك','Install Jarres as an app');
  }
  async function smartInstall() {
    track('install_open');
    if (standalone()) { toast(L('جرّس مثبّت أصلاً على جهازك ✅','Jarres is already installed ✅')); return; }
    if (deferred) {
      try {
        deferred.prompt();
        const ch = await deferred.userChoice;
        deferred = null; paintInstall();
        if (ch && ch.outcome === 'accepted') { track('install'); toast(L('تم التثبيت ✅','Installed ✅')); }
        return;
      } catch (_) { deferred = null; }
    }
    openInstall();
  }
  W.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; paintInstall(); });
  W.addEventListener('appinstalled', () => { deferred = null; paintInstall(); track('install'); toast(L('تم تثبيت جرّس ✅','Jarres installed ✅')); });

  /* ---------- اللوحات ---------- */
  function shell(id, title, sub) {
    let sc = $('jrScrim');
    if (!sc) { sc = D.createElement('div'); sc.id = 'jrScrim'; sc.className = 'jr-scrim'; sc.addEventListener('click', closeAll); D.body.appendChild(sc); }
    let p = $(id);
    if (!p) {
      p = D.createElement('aside'); p.id = id; p.className = 'jr-panel'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true');
      p.innerHTML = '<div class="jr-ph"><div style="flex:1"><h3 id="' + id + 'T"></h3><p id="' + id + 'S"></p></div><button class="jr-x" data-jr="close">✕</button></div><div class="jr-pb" id="' + id + 'B"></div><div class="jr-pf" id="' + id + 'F"></div>';
      D.body.appendChild(p);
    }
    $(id + 'T').textContent = title; $(id + 'S').textContent = sub;
    sc.classList.add('on'); requestAnimationFrame(() => p.classList.add('on'));
    return p;
  }
  function closeAll() {
    const sc = $('jrScrim'); if (sc) sc.classList.remove('on');
    ['jrInstall', 'jrHub'].forEach((id) => { const p = $(id); if (p) p.classList.remove('on'); });
  }
  function openInstall() {
    shell('jrInstall', L('📲 تثبيت جرّس','📲 Install Jarres'), L('خطوتين و يصير تطبيق على جهازك','Two steps and it becomes an app'));
    const steps = installSteps();
    $('jrInstallB').innerHTML =
      '<div class="jr-big"><div class="ic">🔔</div><h4>' + L('جرّس يصير مثل التطبيقات','Jarres like a native app') + '</h4><p>' +
      L('يفتح بضغطة، و يوصلك جرس الطلب حتى و الشاشة مقفلة.','One tap to open, and the order bell rings even when locked.') + '</p></div>' +
      '<div class="jr-steps">' + steps.map((s, i) => '<div class="jr-step"><b class="n">' + (i + 1) + '</b><div>' + s + '</div></div>').join('') + '</div>' +
      (location.protocol !== 'https:' && location.hostname !== 'localhost' ? '<div class="jr-st bad" style="margin-top:12px">' + L('⚠️ التثبيت يحتاج رابط https:// — افتح الموقع من الرابط الرسمي.','⚠️ Install needs https:// — open the official link.') + '</div>' : '');
    $('jrInstallF').innerHTML = '<button class="jr-btn p f" data-jr="copyLink">📋 ' + L('نسخ الرابط','Copy link') + '</button><button class="jr-btn" data-jr="close">' + L('إغلاق','Close') + '</button>';
  }

  const SVC = [
    ['ga4Id', 'Google Analytics 4', 'G-XXXXXXXXXX', L('إحصائيات الزيارات و الطلبات — مجاني','Visits & orders analytics — free')],
    ['gtmId', 'Google Tag Manager', 'GTM-XXXXXXX', L('حاوية أدوات جوجل — اختياري','Google tools container — optional')],
    ['cfBeaconToken', 'Cloudflare Web Analytics', '1a2b3c4d5e6f7a8b9c0d', L('إحصائيات بدون كوكيز — مجاني','Cookie-free analytics — free')],
    ['clarityId', 'Microsoft Clarity', 'abcd1234ef', L('تسجيل الجلسات و خريطة النقرات — مجاني','Session replay & heatmaps — free')],
    ['workerUrl', L('سيرفر إحصائيات (Cloudflare Worker)','Stats server (Cloudflare Worker)'), 'https://your-worker.workers.dev', L('يجمع أرقام كل الأجهزة في لوحة واحدة','Aggregates all devices into one dashboard')]
  ];
  function statusChips() {
    const c = cfg();
    const items = [[L('جوجل','Google'), c.ga4Id], ['GTM', c.gtmId], [L('كلاود فلير','Cloudflare'), c.cfBeaconToken], [L('كلارتي','Clarity'), c.clarityId], [L('سيرفر إحصائيات','Stats server'), c.workerUrl], [L('سيرفر إشعارات','Push server'), c.pushUrl && c.vapid], [L('تليجرام','Telegram'), c.tgToken && c.tgChatId], [L('ديسكورد','Discord'), c.discordUrl], [L('ويب هوك','Webhook'), c.webhookUrl]];
    return '<div class="jr-chips">' + items.map(([n, v]) => '<span class="jr-chip' + (v ? ' ok' : '') + '"><i></i>' + esc(n) + (v ? ' ✓' : '') + '</span>').join('') + '</div>';
  }
  let hubTab = 'stats';
  function openHub() {
    shell('jrHub', L('🔌 مركز الربط و الخدمات','🔌 Integrations hub'), L('كل شي اختياري — عبّي اللي تبيه فقط','Everything optional — fill only what you need'));
    renderHub();
  }
  function renderHub() {
    const body = $('jrHubB'); if (!body) return;
    const c = cfg();
    const tabs = [['stats', L('📊 الإحصائيات','📊 Analytics')], ['push', L('🔔 الإشعارات','🔔 Push')], ['bot', L('🤖 التنبيهات','🤖 Alerts')], ['code', L('📋 الكود','📋 Code')]];
    let h = statusChips() + '<div class="jr-tabs">' + tabs.map(([k, n]) => '<button class="jr-tab' + (hubTab === k ? ' on' : '') + '" data-jr="tab" data-k="' + k + '">' + n + '</button>').join('') + '</div>';

    if (hubTab === 'stats') {
      h += SVC.map(([k, name, ph, hint]) =>
        '<div class="jr-card"><h4>' + esc(name) + '</h4><p class="jr-hint">' + esc(hint) + '</p>' +
        '<div class="jr-f"><input class="jr-inp" dir="ltr" data-jr-f="' + k + '" value="' + esc(c[k]) + '" placeholder="' + esc(ph) + '"></div>' +
        (k === 'workerUrl' ? '<div class="jr-acts"><button class="jr-btn g" data-jr="testWorker">🩺 ' + L('فحص السيرفر','Test server') + '</button></div>' : '') +
        '</div>').join('');
      h += '<div class="jr-card"><p class="jr-hint" style="margin:0">' + L('<b>من وين أجيبها؟</b> جوجل: analytics.google.com — كلاود فلير: لوحة Cloudflare → Web Analytics — كلارتي: clarity.microsoft.com — السيرفر: Workers & Pages.','<b>Where from?</b> Google: analytics.google.com — Cloudflare dashboard → Web Analytics — Clarity: clarity.microsoft.com — Server: Workers & Pages.') + '</p></div>';
      h += '<div class="jr-st" id="jrHubSt">' + L('جاهز','Ready') + '</div>';
    } else if (hubTab === 'push') {
      h += '<div class="jr-card"><h4>🔔 ' + L('سيرفر إشعارات خاص فيك','Your own push server') + '</h4><p class="jr-hint">' + L('اختياري تماماً. يخلي الجرس يوصل و التطبيق مقفول. ترفعه على حسابك في Cloudflare أو أي سيرفر، و جرّس ما يستضيف شي.','Fully optional. Rings even when the app is closed. Hosted on your own account; Jarres hosts nothing.') + '</p>' +
        '<div class="jr-f"><label>' + L('رابط السيرفر','Server URL') + '</label><input class="jr-inp" dir="ltr" data-jr-f="pushUrl" value="' + esc(c.pushUrl) + '" placeholder="https://your-worker.workers.dev/subscribe"></div>' +
        '<div class="jr-f"><label>' + L('مفتاح VAPID العام','Public VAPID key') + '</label><input class="jr-inp" dir="ltr" data-jr-f="vapid" value="' + esc(c.vapid) + '" placeholder="BNc..."></div>' +
        '<div class="jr-acts"><button class="jr-btn g" data-jr="testPush">🩺 ' + L('فحص','Test') + '</button><button class="jr-btn" data-jr="askPerm">🔔 ' + L('تفعيل إذن الإشعارات','Enable permission') + '</button></div></div>' +
        '<div class="jr-st" id="jrHubSt">' + L('جاهز','Ready') + '</div>';
    } else if (hubTab === 'bot') {
      h += '<div class="jr-card"><h4>✈️ Telegram</h4><p class="jr-hint">' + L('توصلك رسالة عند جهوزية الطلب.','Get a message when an order is ready.') + '</p>' +
        '<div class="jr-f"><label>Bot Token</label><input class="jr-inp" dir="ltr" data-jr-f="tgToken" value="' + esc(c.tgToken) + '" placeholder="123456:ABC-DEF..."></div>' +
        '<div class="jr-f"><label>Chat ID</label><input class="jr-inp" dir="ltr" data-jr-f="tgChatId" value="' + esc(c.tgChatId) + '" placeholder="-1001234567890"></div>' +
        '<div class="jr-acts"><button class="jr-btn g" data-jr="testTg">🧪 ' + L('تجربة','Test') + '</button></div></div>' +
        '<div class="jr-card"><h4>💬 Discord</h4><div class="jr-f"><label>Webhook URL</label><input class="jr-inp" dir="ltr" data-jr-f="discordUrl" value="' + esc(c.discordUrl) + '" placeholder="https://discord.com/api/webhooks/..."></div>' +
        '<div class="jr-acts"><button class="jr-btn g" data-jr="testDc">🧪 ' + L('تجربة','Test') + '</button></div></div>' +
        '<div class="jr-card"><h4>🔗 Webhook</h4><p class="jr-hint">' + L('لربط Make أو n8n أو Zapier أو أي نظام عندك.','Connect Make, n8n, Zapier or any system.') + '</p>' +
        '<div class="jr-f"><label>URL</label><input class="jr-inp" dir="ltr" data-jr-f="webhookUrl" value="' + esc(c.webhookUrl) + '" placeholder="https://hook.make.com/..."></div>' +
        '<div class="jr-acts"><button class="jr-btn g" data-jr="testWh">🧪 ' + L('تجربة','Test') + '</button></div></div>' +
        '<div class="jr-st" id="jrHubSt">' + L('جاهز','Ready') + '</div>';
    } else {
      h += '<div class="jr-card"><h4>📋 ' + L('كود جاهز لـ index.html','Snippet for index.html') + '</h4><p class="jr-hint">' + L('انسخه مكان بلوك «إعدادات الإحصائيات» عشان يشتغل على كل الأجهزة بدون ما كل واحد يعبّي.','Paste it over the analytics block so it works for every device automatically.') + '</p><pre class="jr-snip" id="jrSnip">' + esc(snippet()) + '</pre>' +
        '<div class="jr-acts"><button class="jr-btn p f" data-jr="copySnip">📋 ' + L('نسخ الكود','Copy code') + '</button></div></div>';
    }
    body.innerHTML = h;
    $('jrHubF').innerHTML = '<button class="jr-btn p f" data-jr="save">💾 ' + L('حفظ و تطبيق','Save & apply') + '</button><button class="jr-btn d" data-jr="clear">🗑️ ' + L('مسح الكل','Clear all') + '</button>';
  }
  function st(msg, cls) { const el = $('jrHubSt'); if (el) { el.textContent = msg; el.className = 'jr-st' + (cls ? ' ' + cls : ''); } }
  function readForm() {
    const o = {};
    D.querySelectorAll('[data-jr-f]').forEach((el) => { o[el.getAttribute('data-jr-f')] = trim(el.value); });
    return o;
  }
  function saveAll() {
    const f = readForm(), s = rd(CFG_KEY, {}), i = rd(INT_KEY, {}), p = rd(PUSH_KEY, {});
    ['ga4Id','gtmId','cfBeaconToken','clarityId','workerUrl'].forEach((k) => { if (k in f) s[k] = f[k]; });
    if ('pushUrl' in f) p.subscribeUrl = /^https?:\/\//i.test(f.pushUrl) ? f.pushUrl : '';
    if ('vapid' in f) p.vapidPublicKey = f.vapid;
    ['tgToken','tgChatId','discordUrl','webhookUrl'].forEach((k) => { if (k in f) i[k] = f[k]; });
    wr(CFG_KEY, s); wr(INT_KEY, i); wr(PUSH_KEY, p);
    applyToWindow(); bootIntegrations();
    try { if ($('editPushUrl')) $('editPushUrl').value = p.subscribeUrl || ''; if ($('editVapidKey')) $('editVapidKey').value = p.vapidPublicKey || ''; } catch (_) {}
    try { if (W.JarresIntegrations && W.JarresIntegrations.populateForm) W.JarresIntegrations.populateForm(); } catch (_) {}
    renderHub(); toast(L('تم الحفظ ✅ الخدمات المعبّاة اشتغلت','Saved ✅ Filled services are live'));
  }
  function clearAll() {
    wr(CFG_KEY, { ga4Id:'', gtmId:'', cfBeaconToken:'', clarityId:'', workerUrl:'' });
    const i = rd(INT_KEY, {}); ['tgToken','tgChatId','discordUrl','webhookUrl'].forEach((k) => i[k] = ''); wr(INT_KEY, i);
    wr(PUSH_KEY, { subscribeUrl:'', vapidPublicKey:'' });
    applyToWindow(); renderHub(); toast(L('تم مسح الربطات — أعد تحميل الصفحة لإيقافها نهائياً','Cleared — reload to fully stop them'));
  }
  function snippet() {
    const c = cfg(), q = (v) => JSON.stringify(trim(v));
    return '<script>\n  /* جرّس — إعدادات الإحصائيات (v11.84) */\n  window.JARRES_ANALYTICS = {\n    ga4Id: ' + q(c.ga4Id) + ',\n    cfBeaconToken: ' + q(c.cfBeaconToken) + ',\n    clarityId: ' + q(c.clarityId) + ',\n    workerUrl: ' + q(c.workerUrl) + '\n  };\n  window.JARRES_GTM_ID = ' + q(c.gtmId) + ';\n<\/script>';
  }
  function copyText(tx, okMsg) {
    const done = () => toast(okMsg);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tx).then(done).catch(() => fb());
    else fb();
    function fb() { const ta = D.createElement('textarea'); ta.value = tx; ta.style.position = 'fixed'; ta.style.opacity = '0'; D.body.appendChild(ta); ta.select(); try { D.execCommand('copy'); done(); } catch (_) {} ta.remove(); }
  }
  async function jfetch(url, opt) {
    const r = await fetch(url, opt);
    let j = null; try { j = await r.json(); } catch (_) {}
    return { ok: r.ok, status: r.status, j: j };
  }
  const ACTS = {
    close: closeAll,
    tab: (el) => { hubTab = el.getAttribute('data-k'); renderHub(); },
    save: saveAll,
    clear: clearAll,
    copySnip: () => copyText(snippet(), L('تم نسخ الكود ✅','Copied ✅')),
    copyLink: () => copyText(location.href, L('تم نسخ الرابط ✅','Link copied ✅')),
    askPerm: async () => { try { const p = await Notification.requestPermission(); st(p === 'granted' ? L('تم تفعيل الإشعارات ✅','Notifications enabled ✅') : L('ما تم منح الإذن','Permission not granted'), p === 'granted' ? 'ok' : 'bad'); } catch (_) { st(L('المتصفح ما يدعم الإشعارات','Not supported'), 'bad'); } },
    testWorker: async () => {
      const u = trim((readForm().workerUrl || cfg().workerUrl)).replace(/\/+$/, '');
      if (!/^https:\/\//i.test(u)) return st(L('اكتب رابط يبدأ بـ https://','Enter an https:// URL'), 'bad');
      st(L('جاري الفحص…','Checking…'));
      try { const r = await jfetch(u + '/health', { cache: 'no-store' }); st(r.ok ? L('السيرفر شغال ✅','Server is up ✅') : (L('رد بخطأ ','Error ') + r.status), r.ok ? 'ok' : 'bad'); }
      catch (_) { st(L('تعذر الوصول — تأكد الرابط أو CORS','Unreachable — check URL or CORS'), 'bad'); }
    },
    testPush: async () => {
      const f = readForm(); const u = trim(f.pushUrl || cfg().pushUrl);
      if (!/^https:\/\//i.test(u)) return st(L('اكتب رابط السيرفر أولاً','Enter the server URL first'), 'bad');
      st(L('جاري الفحص…','Checking…'));
      try { const r = await jfetch(u.replace(/\/subscribe$/, '') + '/health', { cache: 'no-store' }); st(r.ok ? L('سيرفر الإشعارات شغال ✅','Push server is up ✅') : (L('رد بخطأ ','Error ') + r.status), r.ok ? 'ok' : 'bad'); }
      catch (_) { st(L('تعذر الوصول للسيرفر','Could not reach server'), 'bad'); }
    },
    testTg: async () => {
      const f = readForm(), tk = trim(f.tgToken), ch = trim(f.tgChatId);
      if (!tk || !ch) return st(L('عبّي التوكن و Chat ID','Fill token and chat ID'), 'bad');
      st(L('جاري الإرسال…','Sending…'));
      try { const r = await jfetch('https://api.telegram.org/bot' + tk + '/sendMessage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: ch, text: L('✅ رسالة تجربة من جرّس','✅ Test message from Jarres') }) }); st(r.ok ? L('وصلت الرسالة ✅','Message sent ✅') : L('فشل — تأكد التوكن و Chat ID','Failed — check token / chat ID'), r.ok ? 'ok' : 'bad'); }
      catch (_) { st(L('تعذر الاتصال بتليجرام','Could not reach Telegram'), 'bad'); }
    },
    testDc: async () => {
      const u = trim(readForm().discordUrl);
      if (!/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//i.test(u)) return st(L('رابط ديسكورد غير صحيح','Invalid Discord webhook'), 'bad');
      st(L('جاري الإرسال…','Sending…'));
      try { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: L('✅ رسالة تجربة من جرّس','✅ Test message from Jarres') }) }); st(r.ok ? L('وصلت ✅','Sent ✅') : (L('فشل ','Failed ') + r.status), r.ok ? 'ok' : 'bad'); }
      catch (_) { st(L('تعذر الاتصال','Connection failed'), 'bad'); }
    },
    testWh: async () => {
      const u = trim(readForm().webhookUrl);
      if (!/^https:\/\//i.test(u)) return st(L('اكتب رابط https://','Enter an https:// URL'), 'bad');
      st(L('جاري الإرسال…','Sending…'));
      try { const r = await fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event: 'test', source: 'jarres', ts: Date.now() }) }); st(r.ok ? L('وصل الطلب ✅','Request delivered ✅') : (L('رد بخطأ ','Error ') + r.status), r.ok ? 'ok' : 'bad'); }
      catch (_) { st(L('تعذر الاتصال — تأكد CORS','Failed — check CORS'), 'bad'); }
    }
  };
  D.addEventListener('click', (e) => {
    const el = e.target.closest('[data-jr]'); if (!el) return;
    const fn = ACTS[el.getAttribute('data-jr')]; if (fn) { e.preventDefault(); fn(el); }
  });
  D.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
    if (e.altKey && (e.key === 's' || e.key === 'S')) { e.preventDefault(); openHub(); }
  });

  /* ---------- زر مركز الخدمات ---------- */
  function mountPill() {
    if ($('jrHubPill')) return;
    const b = D.createElement('button');
    b.id = 'jrHubPill'; b.className = 'jr-pill'; b.type = 'button';
    b.innerHTML = '🔌 <b>' + L('الخدمات','Services') + '</b>';
    b.addEventListener('click', openHub);
    D.body.appendChild(b);
    placePill();
  }
  function placePill() {
    const p = $('jrHubPill'); if (!p) return;
    const ib = $('ibar');
    const rtl = (D.documentElement.dir || 'rtl') === 'rtl';
    try {
      if (ib && ib.offsetParent !== null) {
        const r = ib.getBoundingClientRect();
        p.style.top = Math.max(8, r.bottom + 8) + 'px';
        if (rtl) { p.style.right = Math.max(8, W.innerWidth - r.right) + 'px'; p.style.left = 'auto'; }
        else { p.style.left = Math.max(8, r.left) + 'px'; p.style.right = 'auto'; }
        return;
      }
    } catch (_) {}
    p.style.top = '10px';
    if (rtl) { p.style.right = '10px'; p.style.left = 'auto'; } else { p.style.left = '10px'; p.style.right = 'auto'; }
  }
  function mountSettingsCard() {
    const m = $('settingsModal'); if (!m || $('jrSettingsCard')) return;
    const host = m.querySelector('.ms, .box, .modal-body, div') || m;
    const c = D.createElement('div');
    c.id = 'jrSettingsCard'; c.className = 'jr-card'; c.style.margin = '0 0 12px';
    c.innerHTML = '<h4>🔌 ' + L('مركز الربط و الخدمات','Integrations hub') + '</h4><p class="jr-hint">' + L('جوجل، كلاود فلير، كلارتي، سيرفر إشعارات خاص، تليجرام، ديسكورد و ويب هوك — كلها اختيارية.','Google, Cloudflare, Clarity, your own push server, Telegram, Discord & webhook — all optional.') + '</p><div class="jr-acts"><button class="jr-btn p f" data-jr="openHub">⚙️ ' + L('فتح المركز','Open hub') + '</button></div>';
    host.insertBefore(c, host.firstChild);
    ACTS.openHub = openHub;
  }

  /* ---------- تحسين الأزرار ---------- */
  D.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.btn, .ly-btn, .jr-btn, #ibar'); if (!b) return;
    if (D.body.getAttribute('data-jr-motion') === 'off') return;
    try {
      const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
      const i = D.createElement('span'); i.className = 'jr-rip';
      i.style.width = i.style.height = s + 'px';
      i.style.left = (e.clientX - r.left - s / 2) + 'px';
      i.style.top = (e.clientY - r.top - s / 2) + 'px';
      b.appendChild(i); setTimeout(() => i.remove(), 560);
    } catch (_) {}
    try { if (navigator.vibrate && role() !== 'tv') navigator.vibrate(7); } catch (_) {}
  }, true);

  /* ---------- الإقلاع ---------- */
  function tune() {
    try { if (role() === 'tv') D.body.setAttribute('data-jr-motion', 'off'); else D.body.removeAttribute('data-jr-motion'); } catch (_) {}
  }
  function start() {
    try {
      bootIntegrations();
      W.installPWA = smartInstall;
      W.JarresUI = { openHub: openHub, openInstall: openInstall, install: smartInstall, track: track, cfg: cfg, refresh: bootIntegrations };
      paintInstall(); mountPill(); mountSettingsCard(); tune();
      let n = 0;
      const iv = setInterval(() => {
        n++; bootIntegrations(); paintInstall(); placePill(); mountSettingsCard(); tune();
        if (n > 40) clearInterval(iv);
      }, 1500);
      W.addEventListener('resize', placePill);
      W.addEventListener('hashchange', () => { setTimeout(() => { paintInstall(); placePill(); tune(); }, 300); });
    } catch (_) {}
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start);
  else start();
  setTimeout(start, 1200);
})();
