function subscribeWebPush(){
  try {
    if(!('PushManager' in window))return;
    if(!('serviceWorker' in navigator))return;
    navigator.serviceWorker.ready.then(function(reg){
      reg.pushManager.getSubscription().then(function(sub){
        if(sub)return;
      }).catch(function(){});
    }).catch(function(){});
  } catch(_){}
}
function openInstallHelp(){
  try {
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
                  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /android/i.test(navigator.userAgent);
    const isTV = /smart-?tv|googletv|appletv|hbbtv|netcast|web0s|tizen|webos/i.test(navigator.userAgent);
    let device = 'pc';
    if (isTV) device = 'tv';
    else if (isIos) device = /ipad/i.test(navigator.userAgent) ? 'tablet' : 'apple';
    else if (isAndroid) {
      const isTablet = !/mobile/i.test(navigator.userAgent) && Math.min(window.screen.width, window.screen.height) >= 600;
      device = isTablet ? 'tablet' : 'android';
    }
    if (typeof showInstall === 'function') showInstall(device);
    else toast('افتح قائمة المتصفح ثم «إضافة إلى الشاشة الرئيسية»');
  } catch(_) {
    toast('افتح قائمة المتصفح ثم «إضافة إلى الشاشة الرئيسية»');
  }
}
window.jarresSyncManifest=function(){
  try {
    const manifestLink = document.querySelector('link[rel="manifest"]');
    if (!manifestLink) return;

    let storeName = '';
    try {
      const s = lsGet('jr3:store', null);
      if (s) {
        const parsed = JSON.parse(s);
        storeName = parsed.name || '';
      }
    } catch(_) {}

    const appName = storeName ? 'جرّس — ' + storeName : 'جرّس | نظام البيجر الذكي';

    const manifest = {
      name: appName,
      short_name: storeName ? storeName.slice(0, 12) : 'جرّس',
      description: 'نظام ذكي لإدارة الطلبات مع تنبيه العميل عند جهوزية الطلب',
      start_url: './',
      scope: './',
      display: 'standalone',
      orientation: 'any',
      background_color: '#0b1120',
      theme_color: '#0b1120',
      lang: 'ar',
      dir: 'rtl',
      icons: [
        { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
        { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
      ]
    };

    const blob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' });
    const blobUrl = URL.createObjectURL(blob);

    const oldHref = manifestLink.getAttribute('href');
    manifestLink.setAttribute('href', blobUrl);

    if (oldHref && oldHref.startsWith('blob:') && oldHref !== blobUrl) {
      setTimeout(() => URL.revokeObjectURL(oldHref), 5000);
    }

    document.title = appName;
  } catch(e) {}
};
