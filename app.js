/* جرّس 2.0 — إعادة بناء نظيفة من الصفر */
'use strict';

const $ = (id) => document.getElementById(id);
const VIEW_IDS = ['v-home', 'v-tvcode', 'v-merchant', 'v-cust', 'v-tv'];
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const KEYS = {
  store: 'jv2:store',
  orders: (sid) => `jv2:orders:${sid}`,
  hist: (sid) => `jv2:hist:${sid}`,
  seq: (sid) => `jv2:seq:${sid}`,
  lastOrder: 'jv2:lastOrder',
  doneMap: 'jv2:doneMap',
  mSound: 'jv2:mSound',
};

const State = {
  role: null,
  storeId: null,
  storeName: 'المحل',
  seq: 0,
  orders: [],
  history: [],
  merchantTab: 'active',
  merchantSound: true,
  customer: { num: 0, note: '', status: 'wait', msg: '', muted: false, readyAt: 0, doneAt: 0 },
  tv: { waiting: [], ready: [], current: null, notes: {}, tts: false },
};

let deferredInstallPrompt = null;
let audioCtx = null;
let wakeLock = null;
let alertLoop = null;
let retryTimer = null;
let clockTimer = null;
let currentQrUrl = '';

/* ---------- Helpers ---------- */
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function uid() {
  if (typeof crypto !== 'undefined' && crypto && crypto.randomUUID) return crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
function isIos() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
function isStandalone() {
  try {
    return matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: minimal-ui)').matches || navigator.standalone === true;
  } catch (_) {
    return navigator.standalone === true;
  }
}
function baseUrl() {
  try { return location.origin + location.pathname; } catch (_) { return './'; }
}
function orderUrl(storeId, num, storeName) {
  const s = encodeURIComponent(storeName || 'المحل');
  return `${baseUrl()}?c=${encodeURIComponent(`${storeId}/${num}`)}&store=${s}#c/${storeId}/${num}?store=${s}`;
}
function fmtTime(ts) {
  const d = new Date(ts || Date.now());
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function lsGet(k, def = null) {
  try { const v = localStorage.getItem(k); return v === null ? def : v; } catch (_) { return def; }
}
function lsSet(k, v) {
  try { localStorage.setItem(k, v); } catch (_) {}
}
function lsDel(k) {
  try { localStorage.removeItem(k); } catch (_) {}
}
function toast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('on'), 2800);
}
function copyText(txt, msg = 'تم النسخ ✅') {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(txt).then(() => toast(msg)).catch(() => fallbackCopy(txt, msg));
  } else {
    fallbackCopy(txt, msg);
  }
}
function fallbackCopy(txt, msg) {
  try {
    const ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    toast(msg);
  } catch (_) {
    prompt('انسخ الرابط:', txt);
  }
}

/* ---------- Done Receipts (keeps delivered orders delivered on reopen) ---------- */
const DoneStore = {
  _load() {
    try { return JSON.parse(lsGet(KEYS.doneMap, '{}')) || {}; } catch (_) { return {}; }
  },
  get(sid, num) {
    const map = this._load();
    const item = map[`${sid}:${num}`];
    if (!item || Date.now() - (item.doneAt || 0) > 86400000) return null;
    return item;
  },
  set(sid, num, storeName, note, doneAt) {
    const map = this._load();
    map[`${sid}:${num}`] = { storeName, note: note || '', doneAt: doneAt || Date.now() };
    lsSet(KEYS.doneMap, JSON.stringify(map));
  },
  remove(sid, num) {
    const map = this._load();
    delete map[`${sid}:${num}`];
    lsSet(KEYS.doneMap, JSON.stringify(map));
  },
};

/* ---------- Audio, Vibration, TTS & WakeLock ---------- */
function ensureAudio() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  } catch (_) {
    return null;
  }
}
function playBell(repeat = 1) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const playOnce = (offset) => {
    try {
      const now = ctx.currentTime + offset;
      [[880, 0, 0.35], [1318.5, 0.18, 0.5]].forEach(([freq, delay, dur]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + delay);
        gain.gain.setValueAtTime(0.001, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.32, now + delay + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + delay);
        osc.stop(now + delay + dur + 0.05);
      });
    } catch (_) {}
  };
  for (let i = 0; i < repeat; i++) playOnce(i * 0.75);
}
function buzz(pattern) {
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (_) {}
}
function speakAr(text) {
  try {
    const ss = window.speechSynthesis;
    if (!ss || typeof SpeechSynthesisUtterance === 'undefined') return;
    const go = () => {
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ar-SA';
        u.rate = 0.95;
        u.volume = 1;
        const voices = ss.getVoices ? ss.getVoices() : [];
        const ar = voices.find((v) => /^ar[-_]?SA/i.test(v.lang)) || voices.find((v) => /^ar/i.test(v.lang));
        if (ar) u.voice = ar;
        if (ss.paused && ss.resume) ss.resume();
        ss.speak(u);
      } catch (_) {}
    };
    if (ss.speaking) {
      ss.cancel();
      setTimeout(go, 60);
    } else {
      go();
    }
  } catch (_) {}
}
async function keepScreenAwake() {
  if (!navigator.wakeLock || !navigator.wakeLock.request) return false;
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    if (wakeLock && wakeLock.addEventListener) {
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    }
    return true;
  } catch (_) {
    return false;
  }
}

/* ---------- Notifications (SW + Native fallback) ---------- */
function notifyOS(title, body, url, tag) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return Promise.resolve(false);
  const icon = new URL('./icon-192.png', baseUrl()).href;
  const opts = { body, icon, badge: icon, tag: tag || 'jarres', renotify: true, requireInteraction: true, vibrate: [300, 120, 300], data: { url: url || location.href } };
  const fallback = () => {
    try {
      const n = new Notification(title, { body, icon, tag: opts.tag });
      n.onclick = () => { try { window.focus(); } catch (_) {} n.close(); };
      return true;
    } catch (_) {
      return false;
    }
  };
  let swReady = null;
  try { swReady = navigator.serviceWorker && navigator.serviceWorker.ready; } catch (_) {}
  if (swReady) {
    return Promise.race([swReady, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 2500))])
      .then((reg) => reg && reg.showNotification ? reg.showNotification(title, opts).then(() => true).catch(fallback) : fallback())
      .catch(fallback);
  }
  return Promise.resolve(fallback());
}

/* ---------- Transport (BroadcastChannel + MQTT) ---------- */
const Transport = {
  bc: null,
  clients: [],
  seen: new Set(),
  subscribedStore: null,
  init() {
    if (!this.bc && typeof BroadcastChannel !== 'undefined') {
      try {
        this.bc = new BroadcastChannel('jarres-v2');
        this.bc.onmessage = (e) => this._handle(e.data);
      } catch (_) {}
    }
  },
  subscribe(storeId) {
    this.init();
    if (!storeId) return;
    if (this.subscribedStore === storeId && this.clients.length) return;
    this.subscribedStore = storeId;
    this._updatePill(false);
    if (typeof mqtt === 'undefined') return;
    this.clients.forEach((c) => { try { c.client.end(true); } catch (_) {} });
    this.clients = [];
    BROKERS.forEach((url) => {
      try {
        const client = mqtt.connect(url, { clientId: 'jv2_' + uid().slice(0, 10), clean: true, reconnectPeriod: 3000, connectTimeout: 8000 });
        const entry = { client, ok: false };
        this.clients.push(entry);
        client.on('connect', () => {
          entry.ok = true;
          client.subscribe(`jarres/v2/${storeId}`);
          this._updatePill(true);
          if (State.role === 'customer' && State.customer.num) {
            this.send({ t: 'scan', num: State.customer.num });
          } else if (State.role === 'tv') {
            this.send({ t: 'tvhi' });
          } else if (State.role === 'merchant') {
            this.sendSync();
          }
        });
        client.on('message', (_topic, payload) => {
          try { this._handle(JSON.parse(payload.toString())); } catch (_) {}
        });
        client.on('close', () => { entry.ok = false; this._updatePill(this.clients.some((x) => x.ok)); });
        client.on('error', () => { entry.ok = false; this._updatePill(this.clients.some((x) => x.ok)); });
      } catch (_) {}
    });
  },
  send(msg) {
    if (!State.storeId) return;
    const pkt = { ...msg, id: uid(), sid: State.storeId, ts: Date.now() };
    this.seen.add(pkt.id);
    if (this.seen.size > 500) this.seen.delete(this.seen.values().next().value);
    if (this.bc) { try { this.bc.postMessage(pkt); } catch (_) {} }
    this.clients.forEach((e) => {
      if (e.ok) { try { e.client.publish(`jarres/v2/${State.storeId}`, JSON.stringify(pkt)); } catch (_) {} }
    });
  },
  sendSync() {
    this.send({
      t: 'sync',
      storeName: State.storeName,
      waiting: State.orders.filter((o) => o.status === 'wait').map((o) => o.num),
      ready: State.orders.filter((o) => o.status === 'ready').map((o) => o.num),
      notes: Object.fromEntries(State.orders.filter((o) => o.note).map((o) => [o.num, o.note])),
    });
  },
  _handle(msg) {
    if (!msg || !msg.id || msg.sid !== State.storeId) return;
    if (this.seen.has(msg.id)) return;
    this.seen.add(msg.id);
    if (this.seen.size > 500) this.seen.delete(this.seen.values().next().value);
    if (State.role === 'merchant') onMerchantMsg(msg);
    if (State.role === 'customer') onCustomerMsg(msg);
    if (State.role === 'tv') onTvMsg(msg);
  },
  _updatePill(online) {
    const label = online ? 'متصل الآن' : 'جاري الاتصال';
    const cls = `pill ${online ? 'online' : 'offline'}`;
    ['mConnPill', 'cConnPill', 'tvConnPill'].forEach((id) => {
      const el = $(id);
      if (el) { el.textContent = label; el.className = cls; }
    });
  },
};

/* ---------- View Switching & Manifest Sync ---------- */
function showView(id) {
  VIEW_IDS.forEach((vid) => {
    const el = $(vid);
    if (el) el.classList.toggle('active', vid === id);
  });
  const ov = $('readyOverlay');
  if (ov && id !== 'v-cust') ov.hidden = true;
}

function syncAppleManifest(mode, storeId, num) {
  const link = $('dyn-manifest');
  const titleMeta = document.querySelector('meta[name="apple-mobile-web-app-title"]');
  if (mode === 'customer' && num) {
    if (titleMeta) titleMeta.setAttribute('content', `طلب #${num}`);
    if (link) {
      if (isIos()) link.removeAttribute('href');
      else if (link.getAttribute('href') !== './manifest.json') link.setAttribute('href', './manifest.json');
    }
    return;
  }
  if (mode === 'tv') {
    if (titleMeta) titleMeta.setAttribute('content', 'شاشة العرض');
    if (link) {
      if (isIos()) link.removeAttribute('href');
      else if (link.getAttribute('href') !== './manifest.json') link.setAttribute('href', './manifest.json');
    }
    return;
  }
  if (titleMeta) titleMeta.setAttribute('content', 'جرّس');
  if (link && link.getAttribute('href') !== './manifest.json') link.setAttribute('href', './manifest.json');
}

function stopTimers() {
  clearInterval(alertLoop); alertLoop = null;
  clearInterval(retryTimer); retryTimer = null;
  clearInterval(clockTimer); clockTimer = null;
}

function navigate(hash) {
  location.hash = hash;
}

function goHome() {
  stopTimers();
  buzz(0);
  State.role = null;
  try { history.replaceState(null, '', baseUrl()); } catch (_) { location.hash = ''; }
  syncAppleManifest('home');
  renderHome();
  showView('v-home');
}

function route() {
  stopTimers();
  let h = location.hash || '';
  if (!h && location.search) {
    try {
      const sp = new URLSearchParams(location.search);
      const qc = sp.get('c');
      if (qc) h = `#c/${qc}${sp.get('store') ? '?store=' + encodeURIComponent(sp.get('store')) : ''}`;
    } catch (_) {}
  }

  const custMatch = /^#c\/([^/?#]+)\/(\d+)/.exec(h);
  if (custMatch) {
    const sid = custMatch[1];
    const num = parseInt(custMatch[2], 10);
    let name = 'المحل';
    try { name = new URLSearchParams(h.split('?')[1] || '').get('store') || name; } catch (_) {}
    enterCustomer(sid, num, name);
    return;
  }
  if (h.startsWith('#tv/')) {
    const sid = h.slice(4).split('?')[0];
    let name = 'المحل';
    try { name = new URLSearchParams(h.split('?')[1] || '').get('store') || name; } catch (_) {}
    enterTv(sid, name);
    return;
  }
  if (h === '#tv') {
    State.role = null;
    syncAppleManifest('home');
    showView('v-tvcode');
    return;
  }
  if (h === '#m') {
    enterMerchant();
    return;
  }
  if (isStandalone()) {
    try {
      const saved = JSON.parse(lsGet(KEYS.lastOrder, 'null'));
      if (saved && saved.storeId && saved.num) {
        enterCustomer(saved.storeId, saved.num, saved.storeName || 'المحل');
        return;
      }
    } catch (_) {}
  }
  State.role = null;
  syncAppleManifest('home');
  renderHome();
  showView('v-home');
}

function renderHome() {
  let saved = null;
  try { saved = JSON.parse(lsGet(KEYS.lastOrder, 'null')); } catch (_) {}
  const card = $('returnCard');
  if (card) {
    if (saved && saved.storeId && saved.num) {
      $('returnNum').textContent = saved.num;
      $('returnStore').textContent = saved.storeName || 'المحل';
      card.hidden = false;
    } else {
      card.hidden = true;
    }
  }
  const ib = $('installBtn');
  if (ib) ib.hidden = isStandalone();
}

function openSavedOrder() {
  try {
    const saved = JSON.parse(lsGet(KEYS.lastOrder, 'null'));
    if (saved && saved.storeId && saved.num) navigate(`#c/${saved.storeId}/${saved.num}?store=${encodeURIComponent(saved.storeName || 'المحل')}`);
  } catch (_) {}
}

/* ---------- Install / Add to Home Screen ---------- */
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  const ib = $('installBtn');
  if (ib && !isStandalone()) ib.hidden = false;
});

function handleInstall() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.finally(() => { deferredInstallPrompt = null; });
    return;
  }
  const title = $('installTitle');
  const body = $('installBody');
  if (isIos()) {
    title.textContent = '🍎 إضافة للشاشة الرئيسية (آيفون / آيباد)';
    body.innerHTML = '1. اضغط زر <b>المشاركة ⬆️</b> في Safari.<br>2. اختر <b>إضافة إلى الشاشة الرئيسية ➕</b>.<br>3. اضغط <b>إضافة</b> (سيُحفظ باسم طلبك مباشرة).';
  } else {
    title.textContent = '📲 تثبيت جرّس';
    body.innerHTML = 'افتح قائمة المتصفح (<b>⋮</b>) ثم اختر <b>تثبيت التطبيق</b> أو <b>إضافة إلى الشاشة الرئيسية</b>.';
  }
  $('installModal').hidden = false;
}
function closeInstallModal() { $('installModal').hidden = true; }

/* ---------- Merchant ---------- */
function saveMerchant() {
  if (!State.storeId) return;
  lsSet(KEYS.orders(State.storeId), JSON.stringify(State.orders));
  lsSet(KEYS.hist(State.storeId), JSON.stringify(State.history));
  lsSet(KEYS.seq(State.storeId), String(State.seq));
}
function loadMerchant(sid) {
  try { State.orders = JSON.parse(lsGet(KEYS.orders(sid), '[]')) || []; } catch (_) { State.orders = []; }
  try { State.history = JSON.parse(lsGet(KEYS.hist(sid), '[]')) || []; } catch (_) { State.history = []; }
  State.seq = parseInt(lsGet(KEYS.seq(sid), '0'), 10) || 0;
}
function enterMerchant() {
  State.role = 'merchant';
  State.merchantSound = lsGet(KEYS.mSound, '1') !== '0';
  syncAppleManifest('merchant');
  showView('v-merchant');
  updateMerchantSoundBtn();
  const s = lsGet(KEYS.store, null);
  if (s) {
    try {
      const o = JSON.parse(s);
      State.storeId = o.id;
      State.storeName = o.name;
      loadMerchant(o.id);
      $('mSetup').hidden = true;
      $('mDash').hidden = false;
      $('mStoreTitle').textContent = State.storeName;
      $('mCodeTxt').textContent = State.storeId;
      $('mNextNum').value = State.seq + 1;
      Transport.subscribe(State.storeId);
      renderMerchant();
      keepScreenAwake();
      return;
    } catch (_) {}
  }
  $('mSetup').hidden = false;
  $('mDash').hidden = true;
}
function setupMerchant() {
  const name = $('mSetupName').value.trim();
  if (!name) return toast('اكتب اسم المحل أولاً');
  const id = Math.random().toString(36).slice(2, 8);
  State.storeId = id;
  State.storeName = name;
  State.orders = [];
  State.history = [];
  State.seq = 0;
  lsSet(KEYS.store, JSON.stringify({ id, name }));
  saveMerchant();
  enterMerchant();
  toast('تم تجهيز محلك بنجاح ✅');
}
function toggleMerchantSound() {
  State.merchantSound = !State.merchantSound;
  lsSet(KEYS.mSound, State.merchantSound ? '1' : '0');
  updateMerchantSoundBtn();
  if (State.merchantSound) playBell(1);
}
function updateMerchantSoundBtn() {
  const b = $('mSoundBtn');
  if (b) b.textContent = State.merchantSound ? '🔊' : '🔇';
}
function switchMerchantTab(tab) {
  State.merchantTab = tab;
  $('tabActive').classList.toggle('active', tab === 'active');
  $('tabHist').classList.toggle('active', tab === 'hist');
  $('mOrdersList').hidden = tab !== 'active';
  $('mHistList').hidden = tab !== 'hist';
}
function createOrder() {
  const raw = parseInt($('mNextNum').value, 10);
  const num = raw > 0 ? raw : State.seq + 1;
  if (State.orders.some((o) => o.num === num)) return toast(`الرقم #${num} موجود بالفعل`);
  const note = $('mNewNote').value.trim();
  State.seq = Math.max(State.seq, num);
  const ord = { num, note, status: 'wait', at: Date.now(), connected: false, msg: '', custMsg: '' };
  State.orders.unshift(ord);
  $('mNextNum').value = State.seq + 1;
  $('mNewNote').value = '';
  saveMerchant();
  Transport.send({ t: 'new', num, note, order: ord });
  renderMerchant();
  toast(`تم إنشاء الطلب #${num}`);
}
function markReady(num) {
  const o = State.orders.find((x) => x.num === num);
  if (!o) return;
  o.status = 'ready';
  o.readyAt = Date.now();
  saveMerchant();
  Transport.send({ t: 'ready', num, note: o.note || '', ts: o.readyAt });
  renderMerchant();
  toast(`✅ تم تنبيه العميل #${num}`);
}
function undoReady(num) {
  const o = State.orders.find((x) => x.num === num);
  if (!o) return;
  o.status = 'wait';
  delete o.readyAt;
  saveMerchant();
  Transport.send({ t: 'unready', num });
  renderMerchant();
}
function remindOrder(num) {
  Transport.send({ t: 'remind', num });
  toast(`🔔 تم إعادة نداء #${num}`);
}
function completeOrder(num, via = 'التاجر') {
  const o = State.orders.find((x) => x.num === num);
  if (!o) return;
  o.status = 'done';
  o.doneAt = Date.now();
  o.via = via;
  State.history.unshift(o);
  State.orders = State.orders.filter((x) => x.num !== num);
  saveMerchant();
  Transport.send({ t: 'done', num, doneAt: o.doneAt });
  renderMerchant();
  toast(`تم تسليم #${num} ✅`);
}
function cancelOrder(num) {
  State.orders = State.orders.filter((x) => x.num !== num);
  saveMerchant();
  Transport.send({ t: 'cancel', num });
  renderMerchant();
  toast(`تم إلغاء #${num}`);
}
function restoreOrder(num) {
  const h = State.history.find((x) => x.num === num);
  if (!h) return;
  State.history = State.history.filter((x) => x.num !== num);
  h.status = 'wait';
  delete h.doneAt;
  State.orders.unshift(h);
  saveMerchant();
  Transport.send({ t: 'restore', num, order: h });
  renderMerchant();
  toast(`تمت استعادة #${num}`);
}
function sendMerchantMsg(num) {
  const inp = $(`mi-${num}`);
  const text = inp ? inp.value.trim() : '';
  if (!text) return;
  const o = State.orders.find((x) => x.num === num);
  if (o) o.msg = text;
  if (inp) inp.value = '';
  saveMerchant();
  Transport.send({ t: 'msg', num, text });
  toast('تم إرسال الرسالة');
}
function resetDay() {
  if (!confirm('تصفير كل الطلبات النشطة والسجل والبدء من #1؟')) return;
  State.orders = [];
  State.history = [];
  State.seq = 0;
  $('mNextNum').value = 1;
  saveMerchant();
  Transport.send({ t: 'reset' });
  renderMerchant();
  toast('تم تصفير اليوم ✅');
}
function copyTvLink() {
  copyText(`${baseUrl()}#tv/${State.storeId}?store=${encodeURIComponent(State.storeName)}`, 'تم نسخ رابط التلفزيون 📺');
}
function openTvFromMerchant() {
  navigate(`#tv/${State.storeId}?store=${encodeURIComponent(State.storeName)}`);
}
function openQrModal(num) {
  currentQrUrl = orderUrl(State.storeId, num, State.storeName);
  $('qrModalNum').textContent = num;
  $('qrModalUrl').textContent = currentQrUrl;
  const box = $('qrModalBox');
  box.innerHTML = '';
  if (typeof QRCode !== 'undefined') new QRCode(box, { text: currentQrUrl, width: 220, height: 220 });
  $('qrModal').hidden = false;
}
function closeQrModal() { $('qrModal').hidden = true; }

function renderMerchant() {
  $('activeCount').textContent = State.orders.length;
  $('histCount').textContent = State.history.length;
  const list = $('mOrdersList');
  if (!State.orders.length) {
    list.innerHTML = '<div class="empty-state">لا توجد طلبات نشطة — أنشئ أول طلب من الأعلى</div>';
  } else {
    list.innerHTML = State.orders.map((o) => `
      <div class="order-card ${o.status === 'ready' ? 'ready' : ''}">
        <div class="order-head">
          <div>
            <div class="order-num">#${o.num}</div>
            ${o.note ? `<div class="order-note">${esc(o.note)}</div>` : ''}
          </div>
          <span class="pill ${o.status === 'ready' ? 'online' : 'offline'}">${o.status === 'ready' ? 'جاهز' : (o.connected ? 'العميل متصل' : 'انتظار')}</span>
        </div>
        ${o.custMsg ? `<div class="order-cust-msg">💬 العميل: ${esc(o.custMsg)}</div>` : ''}
        <div class="order-qr">
          <div id="mqr-${o.num}" class="mini-qr" onclick="openQrModal(${o.num})" title="تكبير الباركود"></div>
          <div style="flex:1;display:flex;flex-direction:column;gap:6px">
            <button class="btn ghost sm" onclick="openQrModal(${o.num})">تكبير QR</button>
            <button class="btn ghost sm" onclick="copyText('${esc(orderUrl(State.storeId, o.num, State.storeName))}','تم نسخ رابط العميل')">نسخ الرابط</button>
          </div>
        </div>
        <div class="order-actions">
          ${o.status === 'wait'
            ? `<button class="btn success sm" onclick="markReady(${o.num})">✅ جاهز</button>`
            : `<button class="btn primary sm" onclick="remindOrder(${o.num})">🔔 نداء</button>
               <button class="btn ghost sm" onclick="undoReady(${o.num})">↩️ تراجع</button>
               <button class="btn success sm" onclick="completeOrder(${o.num},'التاجر')">تم التسليم</button>`}
          <button class="btn danger sm" onclick="cancelOrder(${o.num})">إلغاء</button>
        </div>
        <div class="msg-row">
          <input id="mi-${o.num}" class="input" placeholder="رسالة للعميل…" style="padding:8px 10px;font-size:14px">
          <button class="btn ghost sm" onclick="sendMerchantMsg(${o.num})">إرسال</button>
        </div>
      </div>`).join('');
    if (typeof QRCode !== 'undefined') {
      State.orders.forEach((o) => {
        const el = $(`mqr-${o.num}`);
        if (el) new QRCode(el, { text: orderUrl(State.storeId, o.num, State.storeName), width: 64, height: 64 });
      });
    }
  }
  const hlist = $('mHistList');
  if (!State.history.length) {
    hlist.innerHTML = '<div class="empty-state">السجل فارغ</div>';
  } else {
    hlist.innerHTML = State.history.map((h) => `
      <div class="order-card">
        <div class="order-head">
          <div class="order-num">#${h.num}</div>
          <span class="muted small">${fmtTime(h.doneAt)}</span>
        </div>
        ${h.rating ? `<div class="small">التقييم: ${esc(h.rating)}</div>` : ''}
        <button class="btn ghost sm" onclick="restoreOrder(${h.num})">↩️ استعادة الطلب</button>
      </div>`).join('');
  }
}

function onMerchantMsg(msg) {
  if (msg.t === 'scan') {
    const o = State.orders.find((x) => x.num === msg.num);
    if (o) {
      o.connected = true;
      saveMerchant();
      renderMerchant();
      Transport.send({ t: 'state', num: o.num, status: o.status, note: o.note || '', msg: o.msg || '', storeName: State.storeName, readyAt: o.readyAt || 0 });
    } else {
      const h = State.history.find((x) => x.num === msg.num);
      if (h) Transport.send({ t: 'state', num: h.num, status: 'done', note: h.note || '', storeName: State.storeName, doneAt: h.doneAt || Date.now() });
    }
  } else if (msg.t === 'done') {
    completeOrder(msg.num, 'العميل');
  } else if (msg.t === 'cust_msg') {
    const o = State.orders.find((x) => x.num === msg.num);
    if (o) {
      o.custMsg = String(msg.text || '').slice(0, 140);
      saveMerchant();
      renderMerchant();
      if (State.merchantSound) playBell(1);
      toast(`💬 رسالة من #${msg.num}: ${o.custMsg}`);
    }
  } else if (msg.t === 'rate') {
    const h = State.history.find((x) => x.num === msg.num);
    if (h) { h.rating = msg.rating; saveMerchant(); renderMerchant(); toast(`⭐ تقييم جديد #${msg.num}: ${msg.rating}`); }
  } else if (msg.t === 'tvhi') {
    Transport.sendSync();
  }
}

/* ---------- Customer ---------- */
function enterCustomer(storeId, num, storeName) {
  State.role = 'customer';
  State.storeId = storeId;
  State.storeName = storeName || 'المحل';
  State.customer = { num, note: '', status: 'wait', msg: '', muted: false, readyAt: 0, doneAt: 0 };

  try {
    const target = orderUrl(storeId, num, State.storeName);
    if (location.href !== target) history.replaceState(null, '', target);
  } catch (_) {}

  syncAppleManifest('customer', storeId, num);
  showView('v-cust');

  $('cStore').textContent = State.storeName;
  $('cNum').textContent = num;
  $('ovNum').textContent = num;
  $('ovStore').textContent = State.storeName;
  $('cDoneNum').textContent = num;
  $('cMain').hidden = false;
  $('cDoneCard').hidden = true;
  $('cDoneBtn').hidden = true;
  $('readyOverlay').hidden = true;
  $('cMsgBox').hidden = true;
  $('cNote').hidden = true;
  $('cStatus').textContent = '⏳ جاري تحضير طلبك…';
  setCustomerSteps(1);

  const priorDone = DoneStore.get(storeId, num);
  if (priorDone) {
    State.customer.status = 'done';
    showCustomerDone(priorDone.doneAt, false);
  } else {
    lsSet(KEYS.lastOrder, JSON.stringify({ storeId, num, storeName: State.storeName, savedAt: Date.now() }));
  }

  Transport.subscribe(storeId);
  Transport.send({ t: 'scan', num });
  retryTimer = setInterval(() => {
    if (State.role === 'customer' && State.customer.status === 'wait') Transport.send({ t: 'scan', num });
  }, 15000);
  keepScreenAwake();
}

function setCustomerSteps(activeIdx) {
  document.querySelectorAll('#cSteps .step').forEach((el) => {
    const s = parseInt(el.dataset.s, 10);
    el.classList.toggle('done', s < activeIdx);
    el.classList.toggle('active', s === activeIdx);
  });
}

function enableCustomerAlerts() {
  ensureAudio();
  keepScreenAwake();
  if (typeof Notification === 'undefined') {
    $('cNotifInfo').textContent = isIos() && !isStandalone()
      ? 'على الآيفون: أضف الصفحة للشاشة الرئيسية ثم فعّل الإشعارات'
      : 'الصوت مفعّل داخل الصفحة';
    playBell(1);
    toast('🔊 تم تفعيل الصوت وإبقاء الشاشة يقظة');
    return;
  }
  const done = (perm) => {
    if (perm === 'granted') {
      $('cNotifInfo').textContent = '✅ الصوت والإشعارات مفعّلة + الشاشة يقظة';
      notifyOS('🔔 جرّس — التنبيه مفعّل', `سيصلك إشعار عند جهوزية طلب #${State.customer.num}`, orderUrl(State.storeId, State.customer.num, State.storeName), 'jarres-test');
      playBell(1);
      toast('✅ تم التفعيل — راجع الإشعار التجريبي بالأعلى');
    } else {
      $('cNotifInfo').textContent = '⚠️ الصوت مفعّل — الإشعارات مرفوضة من إعدادات المتصفح';
      playBell(1);
      toast('🔊 تم تفعيل الصوت داخل الصفحة');
    }
  };
  if (Notification.permission === 'granted') { done('granted'); return; }
  try {
    const p = Notification.requestPermission(done);
    if (p && p.then) p.then(done).catch(() => done('denied'));
  } catch (_) { done('denied'); }
}

function copyMyOrderLink() {
  copyText(orderUrl(State.storeId, State.customer.num, State.storeName), 'تم نسخ رابط طلبك 🔗');
}

function showCustomerReady(force = false) {
  if (State.customer.status === 'done') return;
  if (State.customer.status === 'ready' && !force) return;
  State.customer.status = 'ready';
  State.customer.muted = false;
  clearInterval(retryTimer);
  setCustomerSteps(2);
  $('cStatus').textContent = '✅ طلبك جاهز — تفضّل بالاستلام';
  $('cDoneBtn').hidden = false;
  $('readyOverlay').hidden = false;
  playBell(2);
  buzz([350, 120, 350, 120, 450]);
  speakAr(`طلبك رقم ${State.customer.num} جاهز في ${State.storeName}`);
  notifyOS(`🔔 طلب #${State.customer.num} جاهز!`, `تفضّل بالاستلام من ${State.storeName}`, orderUrl(State.storeId, State.customer.num, State.storeName), `ready-${State.customer.num}`);
  clearInterval(alertLoop);
  let count = 0;
  alertLoop = setInterval(() => {
    count++;
    if (count >= 4 || State.customer.muted || State.customer.status !== 'ready') {
      clearInterval(alertLoop);
      alertLoop = null;
      return;
    }
    playBell(1);
  }, 4500);
}

function muteReadyAlert() {
  State.customer.muted = true;
  clearInterval(alertLoop);
  alertLoop = null;
  buzz(0);
  $('readyOverlay').hidden = true;
}

function showCustomerDone(doneAt, notify = true) {
  State.customer.status = 'done';
  State.customer.doneAt = doneAt || Date.now();
  clearInterval(alertLoop); alertLoop = null;
  clearInterval(retryTimer); retryTimer = null;
  buzz(0);
  DoneStore.set(State.storeId, State.customer.num, State.storeName, State.customer.note, State.customer.doneAt);
  lsDel(KEYS.lastOrder);
  if (notify) Transport.send({ t: 'done', num: State.customer.num });
  $('readyOverlay').hidden = true;
  $('cMain').hidden = true;
  $('cDoneCard').hidden = false;
  $('cDoneTime').textContent = `تم التسليم الساعة ${fmtTime(State.customer.doneAt)}`;
}

function customerAckDone() {
  showCustomerDone(Date.now(), true);
}

function revertCustomerWait() {
  DoneStore.remove(State.storeId, State.customer.num);
  State.customer.status = 'wait';
  State.customer.muted = false;
  clearInterval(alertLoop); alertLoop = null;
  buzz(0);
  $('readyOverlay').hidden = true;
  $('cDoneCard').hidden = true;
  $('cMain').hidden = false;
  $('cDoneBtn').hidden = true;
  $('cStatus').textContent = '⏳ جاري تحضير طلبك…';
  setCustomerSteps(1);
  lsSet(KEYS.lastOrder, JSON.stringify({ storeId: State.storeId, num: State.customer.num, storeName: State.storeName, savedAt: Date.now() }));
}

function sendCustomerMsg() {
  const inp = $('cReplyInp');
  const text = inp.value.trim();
  if (!text) return;
  inp.value = '';
  Transport.send({ t: 'cust_msg', num: State.customer.num, text });
  toast('تم إرسال رسالتك للمحل ✅');
}

function sendRating(rating) {
  Transport.send({ t: 'rate', num: State.customer.num, rating });
  $('cRateBox').innerHTML = `<div class="strong" style="color:#059669">شكرًا لتقييمك (${esc(rating)}) ❤️</div>`;
}

function onCustomerMsg(msg) {
  if (msg.num !== undefined && msg.num !== State.customer.num) return;
  if (msg.t === 'ready') showCustomerReady(false);
  else if (msg.t === 'remind') showCustomerReady(true);
  else if (msg.t === 'unready' || msg.t === 'restore') revertCustomerWait();
  else if (msg.t === 'done') showCustomerDone(msg.doneAt, false);
  else if (msg.t === 'cancel') {
    State.customer.status = 'done';
    clearInterval(alertLoop);
    lsDel(KEYS.lastOrder);
    $('readyOverlay').hidden = true;
    $('cStatus').textContent = '✖ تم إلغاء الطلب — راجع المحل';
  } else if (msg.t === 'msg') {
    $('cMsgBox').hidden = false;
    $('cMsgText').textContent = msg.text || '';
    playBell(1);
    notifyOS('💬 رسالة من المحل', msg.text || '', orderUrl(State.storeId, State.customer.num, State.storeName), `msg-${State.customer.num}`);
  } else if (msg.t === 'state') {
    if (msg.storeName) { State.storeName = msg.storeName; $('cStore').textContent = msg.storeName; $('ovStore').textContent = msg.storeName; }
    if (msg.note) { State.customer.note = msg.note; $('cNote').textContent = `🏷️ ${msg.note}`; $('cNote').hidden = false; }
    if (msg.msg) { $('cMsgBox').hidden = false; $('cMsgText').textContent = msg.msg; }
    if (msg.status === 'ready') { if (State.customer.status === 'done') revertCustomerWait(); showCustomerReady(false); }
    else if (msg.status === 'done') showCustomerDone(msg.doneAt, false);
    else if (msg.status === 'wait' && State.customer.status === 'done') revertCustomerWait();
  }
}

/* ---------- TV Display ---------- */
function openTvByCode() {
  const code = $('tvCodeInput').value.trim();
  if (!code) return toast('أدخل كود المحل');
  navigate(`#tv/${code}`);
}
function enterTv(storeId, storeName) {
  State.role = 'tv';
  State.storeId = storeId;
  State.storeName = storeName || 'شاشة العرض';
  State.tv = { waiting: [], ready: [], current: null, notes: {}, tts: State.tv.tts };
  syncAppleManifest('tv', storeId);
  showView('v-tv');
  $('tvStore').textContent = State.storeName;
  $('tvUnlock').hidden = false;
  clockTimer = setInterval(() => { $('tvClock').textContent = fmtTime(Date.now()); }, 1000);
  $('tvClock').textContent = fmtTime(Date.now());
  Transport.subscribe(storeId);
  Transport.send({ t: 'tvhi' });
  renderTv();
}
function unlockTv() {
  ensureAudio();
  $('tvUnlock').hidden = true;
  keepScreenAwake();
  try {
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
  } catch (_) {}
}
function toggleTvTts() {
  State.tv.tts = !State.tv.tts;
  $('tvTtsBtn').textContent = State.tv.tts ? '🔇 إيقاف النطق' : '🔊 النطق العربي';
  if (State.tv.tts) { ensureAudio(); speakAr('تم تشغيل النطق الصوتي'); }
}
function renderTv() {
  $('tvCurrent').textContent = State.tv.current || '—';
  const cn = State.tv.current && State.tv.notes[State.tv.current];
  $('tvCurrentNote').hidden = !cn;
  if (cn) $('tvCurrentNote').textContent = `🏷️ ${cn}`;
  const others = State.tv.ready.filter((n) => n !== State.tv.current);
  $('tvReadyOthers').innerHTML = others.map((n) => `<span class="tv-chip ok">#${n}</span>`).join('');
  $('tvWaitCount').textContent = State.tv.waiting.length;
  $('tvWaitList').innerHTML = State.tv.waiting.map((n) => `<span class="tv-chip">#${n}</span>`).join('');
}
function onTvMsg(msg) {
  if (msg.t === 'new') {
    if (!State.tv.waiting.includes(msg.num)) State.tv.waiting.push(msg.num);
    if (msg.note) State.tv.notes[msg.num] = msg.note;
  } else if (msg.t === 'ready' || msg.t === 'remind') {
    State.tv.waiting = State.tv.waiting.filter((n) => n !== msg.num);
    if (!State.tv.ready.includes(msg.num)) State.tv.ready.unshift(msg.num);
    if (msg.note) State.tv.notes[msg.num] = msg.note;
    State.tv.current = msg.num;
    playBell(1);
    if (State.tv.tts) speakAr(`طلب رقم ${msg.num} جاهز للاستلام`);
  } else if (msg.t === 'unready') {
    State.tv.ready = State.tv.ready.filter((n) => n !== msg.num);
    if (!State.tv.waiting.includes(msg.num)) State.tv.waiting.push(msg.num);
    if (State.tv.current === msg.num) State.tv.current = State.tv.ready[0] || null;
  } else if (msg.t === 'done' || msg.t === 'cancel') {
    State.tv.waiting = State.tv.waiting.filter((n) => n !== msg.num);
    State.tv.ready = State.tv.ready.filter((n) => n !== msg.num);
    if (State.tv.current === msg.num) State.tv.current = State.tv.ready[0] || null;
  } else if (msg.t === 'restore') {
    State.tv.ready = State.tv.ready.filter((n) => n !== msg.num);
    if (!State.tv.waiting.includes(msg.num)) State.tv.waiting.push(msg.num);
  } else if (msg.t === 'reset') {
    State.tv = { waiting: [], ready: [], current: null, notes: {}, tts: State.tv.tts };
  } else if (msg.t === 'sync') {
    if (msg.storeName) { State.storeName = msg.storeName; $('tvStore').textContent = msg.storeName; }
    State.tv.waiting = Array.isArray(msg.waiting) ? msg.waiting : [];
    State.tv.ready = Array.isArray(msg.ready) ? msg.ready : [];
    State.tv.notes = msg.notes || {};
    State.tv.current = State.tv.ready[0] || null;
  }
  renderTv();
}

/* ---------- Boot & Lifecycle ---------- */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  });
}
['click', 'touchend', 'pointerup'].forEach((ev) => {
  document.addEventListener(ev, () => { if (State.role) ensureAudio(); }, { passive: true, once: true });
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    if (State.role === 'customer' && State.customer.num && State.customer.status === 'wait') {
      Transport.send({ t: 'scan', num: State.customer.num });
      keepScreenAwake();
    } else if (State.role === 'merchant' || State.role === 'tv') {
      keepScreenAwake();
    }
  }
});
window.addEventListener('hashchange', route);
window.addEventListener('pageshow', () => {
  if (State.role === 'customer' && State.customer.num) Transport.send({ t: 'scan', num: State.customer.num });
});

route();
