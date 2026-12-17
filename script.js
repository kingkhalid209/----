/* جرّس — ملف الإصلاح النهائي */
(function () {
  if (typeof State === 'undefined' || typeof Transport === 'undefined') {
    console.error('جرّس: الملف الأصلي لم يشتغل بشكل صحيح. تأكد أن ملف index.html ليس فيه خطأ SyntaxError.');
    return;
  }

  function safeLocalDateKey(ts) {
    const d = new Date(ts);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  window.localDateKey = safeLocalDateKey;

  window.getDateKey = function (ts) {
    const d = new Date(ts);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diff = Math.floor((today - target) / 86400000);

    if (diff === 0) return 'today';
    if (diff === 1) return 'yesterday';

    return safeLocalDateKey(ts);
  };

  window.goHome = function () {
    explicitHomeNav = true;

    try {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch (_) {}

    try {
      history.replaceState(null, '', location.pathname + location.search);
      enterHome();
    } catch (e) {
      try {
        if (location.hash) location.hash = '';
      } catch (_) {}

      try {
        enterHome();
      } catch (_) {}
    }
  };

  window.openTv = function () {
    let c = $('tvcode').value.trim();
    if (!c) return toast('أدخل الكود');

    if (c.indexOf('#tv/') >= 0) {
      const after = c.split('#tv/')[1];
      location.hash = '#tv/' + after;
      return;
    }

    location.hash = '#tv/' + encodeURIComponent(c);
  };

  window.requestWakeLock = async function () {
    if (!('wakeLock' in navigator)) {
      if (State.role === 'customer') updateBgStatus('صمت تام — التنبيه عند الجهوزية فقط', false);
      return false;
    }

    if (wakeLock) {
      if (State.role === 'customer') updateBgStatus('✅ الشاشة يقظة — صمت حتى يجهز طلبك', true);
      return true;
    }

    try {
      wakeLock = await navigator.wakeLock.request('screen');

      wakeLock.addEventListener('release', () => {
        wakeLock = null;
      });

      if (State.role === 'customer') {
        updateBgStatus('✅ الشاشة يقظة — صمت حتى يجهز طلبك', true);
      }

      return true;
    } catch (e) {
      if (State.role === 'customer') {
        updateBgStatus('صمت تام — التنبيه عند الجهوزية فقط', false);
      }

      return false;
    }
  };

  window.requestTvWakeLock = async function () {
    if (!('wakeLock' in navigator)) return;
    if (wakeLock) return;

    try {
      wakeLock = await navigator.wakeLock.request('screen');

      wakeLock.addEventListener('release', () => {
        wakeLock = null;
      });
    } catch (e) {}
  };

  window.enterTV = function (h) {
    State.role = 'tv';
    stopTimers();

    State.storeId = h.split('/')[1].split('?')[0];
    State.storeName = decodeURIComponent((h.split('store=')[1] || '').split('&')[0] || 'المحل');

    State.tv = { waiting: [], ready: [], current: null, ticker: '', notes: {} };

    $('tvstore').textContent = State.storeName;

    hideAll();

    $('view-tv').classList.add('on');
    $('tvunlock').style.display = 'flex';

    document.body.classList.remove('cust');

    applyTvTheme();

    if (typeof updateTvMuteBtn === 'function') {
      updateTvMuteBtn();
    }

    Transport.subscribe();
    Transport.send({ t: 'tvhi' });

    startClock();
    renderTV();
    Transport._upd();
    updateInstallBtn();

    clearInterval(tvSyncTimer);

    tvSyncTimer = setInterval(() => {
      if (State.role === 'tv') Transport.send({ t: 'tvhi' });
    }, 15000);
  };

  window.customerDone = function (notify = true) {
    if (State.customer.done) return;

    State.customer.done = true;

    clearInterval(customerRetryTimer);
    clearInterval(custWaitTimer);

    stopBgWorker();
    stopBgKeepAlive();
    stopTitleFlash();

    if (State.alertInterval) {
      clearInterval(State.alertInterval);
      State.alertInterval = null;
    }

    vibrate(0);

    if (notify) Transport.send({ t: 'done', num: State.customer.num });

    LastOrder.clear();
    SharedRoute.clear();

    setStep(4);
    setCustomerDoneAt();

    DoneReceipt.save(
      State.customer.num,
      State.storeId,
      State.storeName,
      State.customer.note,
      State.customer.doneAt || Date.now()
    );

    $('ov').classList.remove('on');

    const prow = $('prow');
    if (prow) prow.style.display = 'none';

    const pd = $('pdone');
    if (pd) pd.style.display = 'none';

    const pm = $('pmute');
    if (pm) pm.style.display = 'none';

    $('custMain').style.display = 'none';
    $('doneCard').style.display = 'block';

    setTimeout(() => {
      releaseWakeLock();
    }, 1000);
  };

  const oldRevertCustomerToWait = window.revertCustomerToWait;

  if (typeof oldRevertCustomerToWait === 'function') {
    window.revertCustomerToWait = function () {
      if (State.customer.done) return;
      return oldRevertCustomerToWait.apply(this, arguments);
    };
  }

  const oldStartCustomerRetry = window.startCustomerRetry;

  if (typeof oldStartCustomerRetry === 'function') {
    window.startCustomerRetry = function () {
      if (State.customer.done) return;
      return oldStartCustomerRetry.apply(this, arguments);
    };
  }

  window.clearLastOrder = function () {
    askConfirm('⚠️ سيتم حذف طلبك المحفوظ من هذا الجهاز. هل أنت متأكد؟', () => {
      LastOrder.clear();
      SharedRoute.clear();
      showReturnBanner();
      toast('✅ تم مسح الطلب المحفوظ');
    });
  };

  window.cancelOrder = function (num) {
    const o = State.orders.find((x) => x.num === num);
    if (!o) return;

    askConfirm('⚠️ سيتم إلغاء الطلب #' + num + ' نهائياً بدون تسجيله في السجل. هل أنت متأكد؟', () => {
      State.orders = State.orders.filter((x) => x !== o);

      Persist.save();

      Transport.send({ t: 'cancel', num });
      setTimeout(() => Transport.send({ t: 'cancel', num }), 300);

      renderOrders();

      toast('✖ تم إلغاء الطلب #' + num);
    });
  };

  window.dailyReset = function () {
    askConfirm('⚠️ سيتم:\n• مسح كل الطلبات النشطة\n• مسح السجل\n• إعادة العداد للرقم 1\nهل أنت متأكد؟', () => {
      State.orders = [];
      State.history = [];
      State.seq = 0;

      $('nextnum').value = 1;

      if ($('quickNum')) $('quickNum').value = 1;

      Persist.clear(State.storeId);
      Persist.save();

      Transport.send({ t: 'reset' });

      renderOrders();
      renderHist();

      closeSettings();

      toast('✅ يوم جديد من #1');
    });
  };

  window.logoutStore = function () {
    askConfirm('⚠️ مسح نهائي لكل البيانات. هل أنت متأكد؟', () => {
      Transport.send({ t: 'reset' });

      Persist.clear(State.storeId);

      lsDel('jr3:store');
      lsDel('jr3:guide_seen');

      State.orders = [];
      State.history = [];
      State.seq = 0;
      State.storeId = null;
      State.storeName = '';
      State.tvTicker = '';

      updateMerchantHeader();
      closeSettings();

      $('m-setup').style.display = 'block';
      $('m-dash').style.display = 'none';

      goHome();

      toast('تم الخروج');
    });
  };

  window.regenerateCode = function () {
    askConfirm('⚠️ سيتم تغيير كود المحل. هل أنت متأكد؟', () => {
      const old = State.storeId;

      Transport.send({ t: 'reset' });

      Persist.clear(old);

      State.storeId = generateStoreId();
      qrCache = {};

      lsSet('jr3:store', JSON.stringify({ id: State.storeId, name: State.storeName }));

      State.orders = [];
      State.history = [];
      State.seq = 0;

      Persist.save();

      Transport.unsubscribe(old);
      Transport.subscribe();

      $('codeTxt').textContent = State.storeId;
      $('modalCode').textContent = State.storeId;
      $('nextnum').value = 1;

      renderOrders();
      renderHist();

      toast('تم توليد كود جديد ✅');
    });
  };

  window.exportData = function () {
    try {
      const data = {
        storeId: State.storeId,
        storeName: State.storeName,
        tvTicker: State.tvTicker,
        orders: State.orders,
        history: State.history,
        seq: State.seq,
        estWait: State.estWait || 0,
        exportedAt: Date.now()
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = 'jarres-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      toast('✅ تم التصدير');
    } catch (e) {
      toast('فشل التصدير');
    }
  };

  Transport.onMessage(function (msg) {
    if (!msg) return;

    if (State.role === 'customer' && msg.t === 'cancel') {
      try {
        LastOrder.clear();
        SharedRoute.clear();
      } catch (_) {}
    }

    if (State.role === 'merchant' && msg.t === 'reset') {
      State.orders = [];
      State.history = [];
      State.seq = 0;

      Persist.save();

      renderOrders();
      renderHist();

      if (typeof $ === 'function') {
        if ($('nextnum')) $('nextnum').value = 1;
        if ($('quickNum')) $('quickNum').value = 1;
      }
    }
  });

  if (State.role === 'tv' && typeof updateTvMuteBtn === 'function') {
    updateTvMuteBtn();
  }
})();
