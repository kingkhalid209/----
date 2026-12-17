/* جرّس — Service Worker v8.1 */
const CACHE_NAME = 'jarres-shell-v8-1';
const SHELL_ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((c) => c.addAll(SHELL_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/manifest.json')) {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(req);
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        } catch (_) {
          const cached = await caches.match(req);
          if (cached) return cached;
          const fallback = await caches.match('./index.html');
          return fallback || Response.error();
        }
      })()
    );
    return;
  }

  if (url.pathname.endsWith('/icon-192.png') || url.pathname.endsWith('/icon-512.png')) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        } catch (_) {
          const fallback = await caches.match('./icon-192.png');
          return fallback || Response.error();
        }
      })()
    );
  }
});

function buildNotificationOptions(d, level) {
  const tag = d.tag || 'jarres-notification';
  const data = { url: d.url || './', orderNum: d.orderNum || null, storeId: d.storeId || null };
  const defaultIcon = new URL('./icon-192.png', self.registration.scope).href;
  const iconUrl = (typeof d.icon === 'string' && /^https?:\/\//i.test(d.icon)) ? d.icon : defaultIcon;

  if (level === 0) {
    const opts = { body: d.body || '', icon: iconUrl, badge: d.badge || iconUrl, tag: tag, renotify: true, vibrate: d.vibrate || [350, 120, 350, 120, 450], requireInteraction: true, silent: false, data: data };
    if (Array.isArray(d.actions) && d.actions.length) opts.actions = d.actions;
    return opts;
  }
  if (level === 1) return { body: d.body || '', icon: iconUrl, tag: tag, renotify: true, vibrate: d.vibrate || [300, 120, 300], data: data };
  return { body: d.body || '', tag: tag, data: data };
}

function jarresNotify(title, d) {
  const safeTitle = title || 'جرّس';
  const payload = d || {};
  return self.registration.showNotification(safeTitle, buildNotificationOptions(payload, 0))
    .catch(() => self.registration.showNotification(safeTitle, buildNotificationOptions(payload, 1)))
    .catch(() => self.registration.showNotification(safeTitle, buildNotificationOptions(payload, 2)))
    .catch(() => {});
}

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'notify') event.waitUntil(jarresNotify(event.data.title, event.data));
});

self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { try { d = { body: event.data ? event.data.text() : '' }; } catch (_) {} }
  event.waitUntil(jarresNotify(d.title || '🔔 طلبك جاهز!', d));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = event.notification.data || {};
  const url = notifData.url || './';
  const targetBase = url.split('#')[0];
  const isAck = event.action === 'ack_done';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      let matched = null;
      for (let i = 0; i < clientList.length; i++) {
        const c = clientList[i];
        if (c.url && c.url.split('#')[0] === targetBase) { matched = c; break; }
      }
      if (!matched && clientList.length > 0) matched = clientList[0];

      if (isAck && matched) {
        try { matched.postMessage({ type: 'jarres_ack_done', orderNum: notifData.orderNum || null, storeId: notifData.storeId || null }); } catch (_) {}
        return 'focus' in matched ? matched.focus().catch(() => {}) : null;
      }
      if (matched && 'focus' in matched) {
        return Promise.resolve('navigate' in matched ? matched.navigate(url).catch(() => {}) : null).then(() => matched.focus());
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
function stopBgKeepAlive(){try{if(keepAliveAudio){keepAliveAudio.pause();keepAliveAudio.currentTime=0}}catch(_){}if('mediaSession'in navigator){try{navigator.mediaSession.playbackState='none'}catch(_){}}}
function playOscRings(rings){try{const run=()=>{if(!AC)return;rings.forEach(r=>{r.f.forEach((freq,idx)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=freq;const t=AC.currentTime+r.t0;const gain=r.g[idx]||.2;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+r.dur);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+r.dur)})})};const p=ensureAC();if(AC&&AC.state==='running'){run()}else if(p&&p.then){p.then(run).catch(()=>{})}}catch(e){}}
function chimeCustomer(){playOscRings(RING_PRESETS[custRingStyle]||RING_PRESETS.bell)}
function chimeMerchant(){playOscRings(MERCHANT_RINGS)}
function chimeTv(){playOscRings(TV_RINGS)}
function chimeMsg(){try{ensureAC();[587.33,880].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,AC.currentTime+i*.14);g.gain.linearRampToValueAtTime(.32,AC.currentTime+i*.14+.02);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+i*.14+.55);o.connect(g);g.connect(AC.destination);o.start(AC.currentTime+i*.14);o.stop(AC.currentTime+i*.14+.6)})}catch(e){}}
function playAudioObj(a,fallback){if(!a){fallback();return}try{ensureAC();a.muted=false;a.volume=1;a.currentTime=0;const p=a.play();if(p&&p.catch)p.catch(()=>fallback())}catch(e){fallback()}}
function vibrate(pattern){try{if(navigator.vibrate)navigator.vibrate(pattern)}catch(e){}}
const CUSTOMER_VIBRATION=[350,120,350,120,450,350,350,120,450];
const MERCHANT_VIBRATION=[90,50,90];
function flashScreen(){const f=document.createElement('div');f.style.cssText='position:fixed;inset:0;background:linear-gradient(135deg,#10b981,#059669);opacity:0;z-index:9999;pointer-events:none;transition:opacity .25s';document.body.appendChild(f);requestAnimationFrame(()=>{f.style.opacity='.5';setTimeout(()=>{f.style.opacity='0';setTimeout(()=>f.remove(),300)},300)})}
function flashTV(){const f=$('tvflash');f.classList.add('on');setTimeout(()=>f.classList.remove('on'),600)}
function playCustomerAlert(){if(State.role==='customer'&&State.customer.muted)return;ensureAC();const a=customerAudios[custRingStyle]||customerAudios.bell;playAudioObj(a,chimeCustomer);vibrate(CUSTOMER_VIBRATION);flashScreen()}
function playMerchantAlert(force){if(!force&&!merchantSoundOn)return;ensureAC();playAudioObj(merchantAudio,chimeMerchant);vibrate(MERCHANT_VIBRATION)}
function playTvAlert(){flashTV();if(tvMuted)return;ensureAC();playAudioObj(tvAudio,chimeTv)}
function toggleTvMute(){tvMuted=!tvMuted;try{localStorage.setItem('jr3:tvMuted',tvMuted?'1':'0')}catch(_){}updateTvMuteBtn();toast(tvMuted?'🔇 تم كتم صوت شاشة التلفزيون':'🔊 تم تشغيل صوت شاشة التلفزيون')}
function updateTvMuteBtn(){const b=$('tvMuteBtn');if(b)b.textContent=tvMuted?'🔇 الصوت: مكتوم':'🔊 الصوت: يعمل'}
function testSound(kind){unlockMedia(false);if(kind==='merchant'){playMerchantAlert(true);toast('🔔 هذا رنين التاجر')}else if(kind==='tv'){playTvAlert();toast('📺 هذا رنين شاشة العرض')}else{const wasMuted=State.customer.muted;State.customer.muted=false;playCustomerAlert();State.customer.muted=wasMuted;toast('🔔 هذا رنين واهتزاز العميل')}}
function setRingStyle(style){custRingStyle=style;try{localStorage.setItem('jr3:custRing',style)}catch(_){}$$('.ring-opt[data-ring]:not(#custVoiceBtn)').forEach(b=>b.classList.toggle('on',b.dataset.ring===style));testSound('customer')}
function updateCustVoiceBtn(){const b=$('custVoiceBtn');if(!b)return;b.classList.toggle('on',custVoiceOn);b.textContent=custVoiceOn?'🗣️ نطق اسم المحل: مفعّل':'🗣️ نطق اسم المحل: متوقف'}
function toggleCustVoice(){custVoiceOn=!custVoiceOn;try{localStorage.setItem('jr3:custVoice',custVoiceOn?'1':'0')}catch(_){}updateCustVoiceBtn();if(custVoiceOn){unlockMedia(false);speakCustomerReady(true);toast('🗣️ تم تفعيل نطق اسم المحل ورقم الطلب')}else{try{if('speechSynthesis'in window)speechSynthesis.cancel()}catch(_){}toast('🔇 تم إيقاف النطق الصوتي للعميل')}}
function speakCustomerReady(isSample){if(!custVoiceOn||(!isSample&&State.customer.muted))return;if(!('speechSynthesis'in window))return;try{speechSynthesis.cancel();const store=State.storeName||'المحل';const txt=isSample?('طلبك جاهز في '+store):('طلبك رقم '+State.customer.num+' جاهز في '+store);const u=new SpeechSynthesisUtterance(txt);u.lang='ar-SA';u.rate=0.95;u.volume=1;if(!cachedArVoice)loadArVoice();if(cachedArVoice)u.voice=cachedArVoice;speechSynthesis.speak(u)}catch(_){}}
function muteAlert(){if(State.role!=='customer')return;State.customer.muted=true;if(State.alertInterval){clearInterval(State.alertInterval);State.alertInterval=null}Object.values(customerAudios).forEach(a=>{try{if(a){a.pause();a.currentTime=0}}catch(_){}});stopBgKeepAlive();vibrate(0);stopTitleFlash();const pm=$('pmute');if(pm)pm.style.display='none';toast('🔕 تم إيقاف الرنين مؤقتاً — الطلب لا يزال جاهزاً')}
function muteAndHideAlert(){muteAlert();const ov=$('ov');if(ov)ov.classList.remove('on')}
function updateMerchantSoundBtn(){const b=$('mSoundBtn');if(b)b.textContent=merchantSoundOn?'🔊 رنين التاجر: شغال':'🔇 رنين التاجر: متوقف'}
function toggleMerchantSound(){merchantSoundOn=!merchantSoundOn;try{localStorage.setItem('jr3:mSound',merchantSoundOn?'1':'0')}catch(_){}updateMerchantSoundBtn();toast(merchantSoundOn?'🔊 تم تشغيل رنين التاجر':'🔇 تم إيقاف رنين التاجر');if(merchantSoundOn)playMerchantAlert(true)}
let wakeLock=null;
async function requestWakeLock(){if(!('wakeLock'in navigator)){if(State.role==='customer')updateBgStatus('صمت تام — التنبيه عند الجهوزية فقط',false);return false}if(wakeLock){if(State.role==='customer')updateBgStatus('✅ الشاشة يقظة — صمت حتى يجهز طلبك',true);return true}try{wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null});if(State.role==='customer')updateBgStatus('✅ الشاشة يقظة — صمت حتى يجهز طلبك',true);return true}catch(e){if(State.role==='customer')updateBgStatus('صمت تام — التنبيه عند الجهوزية فقط',false);return false}}
async function requestTvWakeLock(){if(!('wakeLock'in navigator))return;if(wakeLock)return;try{wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null})}catch(e){}}
function releaseWakeLock(){if(wakeLock){try{wakeLock.release()}catch(e){}wakeLock=null}}
function updateBgStatus(t,ok){const el=$('bgStatusText');if(el)el.textContent=t;const b=$('bgStatus');if(b)b.style.color=ok?'#059669':'#3b82f6'}
const Transport={clients:[],bc:null,seen:new Set(),handlers:[],brokers:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://mqtt.eclipseprojects.io:443/mqtt'],topic(sid){return`jarres/v3/${sid||State.storeId}`},get connected(){return this.clients.some(e=>e.ok)},reconnectIfNeeded(){if(typeof mqtt==='undefined')return;this.clients.forEach(e=>{if(!e.ok&&e.client){try{if(!e.client.connected&&!e.client.reconnecting)e.client.reconnect()}catch(_){}}});this._upd()},dedup(mid){if(!mid)return false;if(this.seen.has(mid))return true;this.seen.add(mid);if(this.seen.size>1000)this.seen.delete(this.seen.values().next().value);return false},onMessage(fn){this.handlers.push(fn)},init(){if(window.BroadcastChannel){try{this.bc=new BroadcastChannel('jarres_v3');this.bc.onmessage=e=>this.dispatch(e.data)}catch(_){}}if(typeof mqtt==='undefined'){this._upd();return}this.brokers.forEach(u=>this._connect(u))},_connect(url){try{const c=mqtt.connect(url,{clientId:`jr3_${uuid().slice(0,12)}`,reconnectPeriod:6000,connectTimeout:10000,keepalive:15,clean:true});const e={url,client:c,ok:false};this.clients.push(e);c.on('connect',()=>{e.ok=true;this._upd();if(State.storeId){try{c.subscribe(this.topic())}catch(_){}}this._onConn()});c.on('close',()=>{e.ok=false;this._upd()});c.on('offline',()=>{e.ok=false;this._upd()});c.on('reconnect',()=>{this._upd()});c.on('error',()=>{});c.on('message',(_,p)=>{try{this.dispatch(JSON.parse(p.toString()))}catch(_){}})}catch(_){}},subscribe(){this.clients.forEach(e=>{if(e.ok){try{e.client.subscribe(this.topic())}catch(_){}}})},unsubscribe(old){this.clients.forEach(e=>{if(e.ok){try{e.client.unsubscribe(this.topic(old))}catch(_){}}})},_lastConnAt:0,_onConn(){const now=Date.now();if(now-this._lastConnAt<3000)return;this._lastConnAt=now;if(State.role==='merchant'){this.announce();this.send({t:'m_sync_req',node:merchantNodeId})}if(State.role==='tv')this.send({t:'tvhi'});if(State.role==='customer'&&State.customer.num)this.send({t:'scan',num:State.customer.num})},dispatch(m){if(!m||!m.sid||m.sid!==State.storeId)return;if(this.dedup(m.mid))return;this.handlers.forEach(fn=>{try{fn(m)}catch(_){}})},send(m){if(!State.storeId)return;const en={...m,sid:State.storeId,mid:uuid(),ts:Date.now(),node:merchantNodeId};const json=JSON.stringify(en);if(this.bc){try{this.bc.postMessage(en)}catch(_){}}this.clients.forEach(e=>{if(e.ok){try{e.client.publish(this.topic(),json)}catch(_){}}})},announce(){if(!State.storeId)return;const readyList=State.orders.filter(o=>o.status==='ready').map(o=>o.num);const rn=readyList[0]||null;const notes={};State.orders.forEach(o=>{if(o.note)notes[o.num]=o.note});this.send({t:'sync',waiting:State.orders.filter(o=>o.status==='wait').map(o=>o.num),readyNum:rn,readyNums:readyList,notes,storeName:State.storeName,ticker:State.tvTicker||'',estWait:State.estWait||0})},_upd(){const online=this.connected&&navigator.onLine!==false;State.conn=online?'online':'offline';const bar=$('connBar');if(bar)bar.className=online?'':'offline';const b=$('netbadge');if(b){if(online){b.innerHTML='<span class="dot"></span> 🌐 متصل';b.style.color='#10b981';b.style.background='rgba(16,185,129,.15)';b.classList.add('ok')}else{b.innerHTML='<span class="dot"></span> 📶 محلي';b.style.color='#f97316';b.style.background='rgba(249,115,22,.15)';b.classList.remove('ok')}}const tvo=$('tvOffline');if(tvo)tvo.style.display=(State.role==='tv'&&!online)?'block':'none'}};
function stopTimers(){if(State.alertInterval){clearInterval(State.alertInterval);State.alertInterval=null}clearInterval(customerRetryTimer);clearInterval(custWaitTimer);clearInterval(tvClockTimer);clearInterval(tvSyncTimer);clearInterval(heartbeatTimer);clearInterval(waitTickTimer);stopBgWorker();stopTitleFlash();stopBgKeepAlive()}
function show(id){$$('.wrap > .view').forEach(v=>v.classList.remove('on'));$(id).classList.add('on');document.body.classList.toggle('cust',id==='v-cust')}
function goHome(){explicitHomeNav=true;try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}catch(_){}try{history.replaceState(null,'',location.pathname+location.search);enterHome()}catch(e){try{if(location.hash)location.hash=''}catch(_){}try{enterHome()}catch(_){}}}
function showReturnBanner(){const l=LastOrder.load();if(!l||!l.num){$('returnBanner').classList.remove('show')}else{$('rbNum').textContent='#'+l.num;$('rbStore').textContent=l.storeName||'المحل';$('returnBanner').classList.add('show')}showReceiptBanner()}
function returnToLastOrder(){const l=LastOrder.load();if(!l||!l.num)return toast('لا يوجد طلب محفوظ');location.hash=`#c/${l.storeId}/${l.num}?store=${encodeURIComponent(l.storeName||'المحل')}`}
function clearLastOrder(){askConfirm('⚠️ سيتم حذف طلبك المحفوظ من هذا الجهاز.\nهل أنت متأكد؟',()=>{LastOrder.clear();SharedRoute.clear();showReturnBanner();toast('✅ تم مسح الطلب المحفوظ')})}
function myOrderLink(){return`${location.href.split('#')[0]}#c/${State.storeId}/${State.customer.num}?store=${encodeURIComponent(State.storeName)}`}
function saveMyLink(){const u=myOrderLink();const txt='🔔 جرّس — طلب رقم '+State.customer.num+' من '+State.storeName;if(navigator.share){navigator.share({title:txt,text:txt,url:u}).catch(()=>{});return}const w=window.open('https://wa.me/?text='+encodeURIComponent(txt+'\n'+u),'_blank');if(!w)copyText(u,'✅ تم نسخ الرابط — أرسله لنفسك في واتساب')}
function copyMyLink(){copyText(myOrderLink(),'✅ تم نسخ الرابط')}
function isIosDevice(){return /iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}
function updatePushStatus(){
const el=$('pushStatus'),i=$('pushStatusIcon'),t=$('pushStatusText');if(!el)return;
if(!('Notification'in window)){
if(isIosDevice()&&!isStandalone()){el.className='push-status partial';i.textContent='🍎';t.textContent='على الآيفون/الآيباد: أضف الموقع للشاشة الرئيسية لتفعيل إشعارات النظام (الصوت داخل الصفحة شغال)'}
else{el.className='push-status partial';i.textContent='🔊';t.textContent='التنبيه الصوتي داخل الصفحة مفعّل'}
return;
}
const p=Notification.permission;
if(p==='granted'){
if(!swReady&&/android/i.test(navigator.userAgent)){el.className='push-status partial';i.textContent='⚠️';t.textContent='الإشعارات مفعّلة — أبقِ الصفحة مفتوحة لوصول التنبيه'}
else{el.className='push-status on';i.textContent='🔔';t.textContent='الصوت والإشعارات مفعّلة — تصلك أثناء الفتح أو بالخلفية'}
}else if(p==='denied'){el.className='push-status off';i.textContent='🔕';t.textContent='الإشعارات مرفوضة — فعّلها من إعدادات المتصفح للموقع'}
else{el.className='push-status partial';i.textContent='🔔';t.textContent='اضغط «تفعيل التنبيه» لتفعيل الصوت والإشعارات وحماية الخلفية'}
showReceiptBanner();
}
function showReceiptBanner(){const b=$('receiptBanner');if(!b)return;const list=DoneReceipt.loadAll();if(!list.length){b.style.display='none';return}const d=list[0];$('rcTitle').textContent=list.length>1?`🧾 طلباتك المستلمة اليوم (${list.length})`:`🧾 آخر طلب لك اليوم: #${d.num}`;$('rcSub').textContent=`${d.storeName}${d.note?' • '+d.note:''} • تم الاستلام ${fmtTime(d.doneAt)}`;const rc=$('rcList');if(rc){rc.innerHTML=list.length>1?list.map((x,i)=>`<button type="button" class="note-chip" style="background:rgba(16,185,129,.2);border-color:rgba(16,185,129,.45);color:#ecfdf5" onclick="openDoneReceipt(${i})">#${x.num} · ${fmtTime(x.doneAt)}</button>`).join(''):''}b.style.display='block'}
function openDoneReceipt(idx){const list=DoneReceipt.loadAll();const d=list[idx||0]||list[0];if(!d)return;$('rcModalStore').textContent=d.storeName||'المحل';$('rcModalNum').textContent='#'+d.num;const n=$('rcModalNote');if(d.note){n.textContent='📝 '+d.note;n.style.display='block'}else{n.style.display='none'}$('rcModalTime').textContent='تم الاستلام الساعة '+fmtTime(d.doneAt);$('receiptModal').classList.add('on')}
function closeDoneReceipt(){const m=$('receiptModal');if(m)m.classList.remove('on')}
function clearDoneReceipt(){DoneReceipt.clear();showReceiptBanner();toast('تم مسح الإيصال')}
async function enablePush(){
const hasNotif='Notification'in window;
let permPromise=null;
if(hasNotif&&Notification.permission==='default'){
try{permPromise=Notification.requestPermission()}catch(_){}
}
unlockMedia(true);startBgKeepAlive();
if(!hasNotif){
if(isIosDevice()&&!isStandalone()){toast('🍎 أضف التطبيق للشاشة الرئيسية لتفعيل إشعارات آبل');setTimeout(()=>openInstallHelp(),400)}
else{toast('✅ تم تفعيل الصوت وحماية الخلفية')}
updatePushStatus();return;
}
const p=Notification.permission;
if(p==='granted'){toast('✅ تم تفعيل الصوت والإشعارات');pushN('🔔 التنبيه جاهز!',`سيصلك إشعار وصوت الجرس عند جهوزية طلب #${State.customer.num}`,myOrderLink(),'jarres-test');updatePushStatus();return}
if(p==='denied'){toast('💡 الإشعارات مرفوضة — فعّلها من إعدادات المتصفح');setTimeout(()=>playCustomerAlert(),300);updatePushStatus();return}
try{
const r=permPromise?await permPromise:await Notification.requestPermission();
if(r==='granted'){unlockMedia(true);startBgKeepAlive();toast('✅ تم تفعيل الصوت والإشعارات');pushN('🔔 تم التفعيل!',`سيصلك تنبيه جرس حين يجهز طلب #${State.customer.num}`,myOrderLink(),'jarres-test');setTimeout(()=>playCustomerAlert(),450)}
else{toast('💡 التنبيه الصوتي مفعّل داخل الصفحة')}
}catch(e){toast('💡 التنبيه الصوتي مفعّل داخل الصفحة')}
updatePushStatus();
}
function pushN(title,body,url,tag,extra){
if('Notification'in window&&Notification.permission!=='granted')return;
const t=tag||('jarres-'+Date.now()),ex=extra||{},iconUrl=new URL('./icon-192.png',location.href).href,data={url:url||location.href,orderNum:ex.orderNum||null,storeId:ex.storeId||null};
const opts={body,icon:iconUrl,badge:iconUrl,tag:t,renotify:true,requireInteraction:true,silent:false,vibrate:CUSTOMER_VIBRATION,data},minimal={body,tag:t,data};
if(Array.isArray(ex.actions)&&ex.actions.length)opts.actions=ex.actions;
function native(){if('Notification'in window&&Notification.permission==='granted'){try{const n=new Notification(title,{body,icon:iconUrl,tag:t,data});n.onclick=()=>{try{window.focus()}catch(_){}n.close()};return true}catch(_){try{const n2=new Notification(title,minimal);n2.onclick=()=>{try{window.focus()}catch(_){}n2.close()};return true}catch(_){}}}return false}
function viaController(){try{if(navigator.serviceWorker&&navigator.serviceWorker.controller){navigator.serviceWorker.controller.postMessage({type:'notify',title,body,icon:iconUrl,badge:iconUrl,tag:t,url:data.url,vibrate:CUSTOMER_VIBRATION,actions:ex.actions,orderNum:data.orderNum,storeId:data.storeId});return true}}catch(_){}return false}
if('serviceWorker'in navigator){Promise.race([navigator.serviceWorker.ready,new Promise((_,rej)=>setTimeout(()=>rej('sw-timeout'),2500))]).then(reg=>{if(reg&&reg.showNotification){reg.showNotification(title,opts).catch(()=>reg.showNotification(title,{body,icon:iconUrl,tag:t,renotify:true,vibrate:CUSTOMER_VIBRATION,data})).catch(()=>reg.showNotification(title,minimal)).catch(()=>{if(!viaController())native()})}else{if(!viaController())native()}}).catch(()=>{if(!viaController())native()})}else{native()}
}
function isStandalone(){try{return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: minimal-ui)').matches||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: window-controls-overlay)').matches||window.navigator.standalone===true}catch(_){return window.navigator.standalone===true}}
function updateInstallBtn(){const el=$('ibar');const sa=isStandalone();document.body.classList.toggle('pwa',sa);if(!el)return;const hide=sa||State.role==='tv';el.classList.toggle('hide',hide)}
let explicitHomeNav=false;function route(){if(window.jarresSyncManifest)window.jarresSyncManifest();const h=location.hash;if(h.startsWith('#tv/'))enterTV(h);else if(h.startsWith('#k/'))enterKiosk(h);else if(h.startsWith('#c/'))enterCustomer(h);else if(h==='#m')enterMerchant();else enterHome()}
function hideAll(){ $$('.wrap > .view').forEach(v=>v.classList.remove('on'));$('view-tv').classList.remove('on');$('ov').classList.remove('on');$('tvunlock').style.display='none';$('tvOffline').style.display='none';setSoundHintVisible(false)}
function enterHome(){const wasExplicit=explicitHomeNav;if(isStandalone()&&!wasExplicit){const l=LastOrder.load();if(l&&l.num&&l.storeId){returnToLastOrder();return}SharedRoute.load().then(d=>{if(d&&d.hash&&!State.role&&isStandalone()){if(d.num&&d.storeId)LastOrder.save(d.num,d.storeId,d.storeName);location.hash=d.hash}})}else if(!LastOrder.load()){SharedRoute.load().then(d=>{if(d&&d.num&&d.storeId&&!State.role){LastOrder.save(d.num,d.storeId,d.storeName);showReturnBanner()}})}explicitHomeNav=false;State.role=null;stopTimers();hideAll();$('v-home').classList.add('on');document.body.classList.remove('cust');showReturnBanner();releaseWakeLock();updateInstallBtn()}
function enterMerchant(){State.role='merchant';stopTimers();hideAll();$('v-merchant').classList.add('on');document.body.classList.remove('cust');releaseWakeLock();updateInstallBtn();merchantSoundOn=lsGet('jr3:mSound','1')!=='0';setTimeout(updateMerchantSoundBtn,80);const s=lsGet('jr3:store',null);if(s){try{const o=JSON.parse(s);State.storeId=o.id;State.storeName=o.name;Persist.load(o.id);Transport.subscribe();openDash();startHeartbeat();requestWakeLock()}catch(e){}}}
async function enterCustomer(h){
State.role='customer';const parts=h.split('/');if(parts.length<3)return enterHome();State.storeId=parts[1];const num=parseInt(parts[2].split('?')[0],10);if(!num)return enterHome();
stopTimers();State.customer={num,note:'',ready:false,done:false,muted:false,retries:0,at:null,readyAt:null,doneAt:null,ahead:null};
State.storeName=decodeURIComponent((h.split('store=')[1]||'').split('&')[0]||'المحل');SharedRoute.save(`#c/${State.storeId}/${num}?store=${encodeURIComponent(State.storeName)}`,{num,storeId:State.storeId,storeName:State.storeName});
hideAll();$('v-cust').classList.add('on');document.body.classList.add('cust');
$('cstore').textContent=State.storeName;$('cnum').textContent=num;$('ovnum').textContent=num;$('dnum').textContent=num;
$('custMain').style.display='flex';$('doneCard').style.display='none';$('ov').classList.remove('on');$('mbox').classList.remove('on');
$('prow').style.display='none';$('pdone').style.display='none';$('pmute').style.display='none';
$('cstat').textContent='⏳ جاري تحضير طلبك…';$('cstat').style.color='#475569';
setCustomerNote('');setStep(1);drawCustomerQR();updateCustomerConnBadge('offline');resetCustomerTimes();updateCustQueuePill();
$$('.ring-opt[data-ring]:not(#custVoiceBtn)').forEach(b=>b.classList.toggle('on',b.dataset.ring===custRingStyle));updateCustVoiceBtn();
$('rateBox').innerHTML='<div style="font-size:13px;font-weight:700;color:#475569">كيف كانت تجربتك؟ (اختياري)</div><div class="rate-row"><button class="rate-btn" onclick="sendRating(\'ممتاز 😍\')">😍 ممتاز</button><button class="rate-btn" onclick="sendRating(\'جيد 🙂\')">🙂 جيد</button><button class="rate-btn" onclick="sendRating(\'يحتاج تحسين 😕\')">😕 ملاحظة</button></div>';
LastOrder.save(num,State.storeId,State.storeName);Transport.subscribe();Transport.send({t:'scan',num});
startCustomerRetry();startCustWaitTicker();updatePushStatus();updateInstallBtn();setSoundHintVisible(!mediaUnlocked);await requestWakeLock();
}
function enterTV(h){
State.role='tv';stopTimers();State.storeId=h.split('/')[1].split('?')[0];State.storeName=decodeURIComponent((h.split('store=')[1]||'').split('&')[0]||'المحل');
State.tv={waiting:[],ready:[],current:null,ticker:'',notes:{}};$('tvstore').textContent=State.storeName;
hideAll();$('view-tv').classList.add('on');$('tvunlock').style.display='flex';document.body.classList.remove('cust');
applyTvTheme();updateTvMuteBtn();Transport.subscribe();Transport.send({t:'tvhi'});startClock();renderTV();Transport._upd();updateInstallBtn();
clearInterval(tvSyncTimer);tvSyncTimer=setInterval(()=>{if(State.role==='tv')Transport.send({t:'tvhi'})},15000);
}
function applyTvTheme(){const v=$('view-tv'),b=$('tvThemeBtn');if(v)v.classList.toggle('light',tvTheme==='light');if(b)b.textContent=tvTheme==='light'?'🌙 داكن':'☀️ فاتح'}
function toggleTvTheme(){tvTheme=tvTheme==='dark'?'light':'dark';try{localStorage.setItem('jr3:tvTheme',tvTheme)}catch(_){}applyTvTheme()}
function createSession(){const name=$('sname').value.trim()||'المحل';State.storeName=name;State.storeId=generateStoreId();lsSet('jr3:store',JSON.stringify({id:State.storeId,name}));Persist.save();Transport.subscribe();openDash();startHeartbeat();requestWakeLock();if(!lsGet('jr3:guide_seen',null))setTimeout(showGuide,500)}
function generateStoreId(){const a=new Uint8Array(12);crypto.getRandomValues(a);return Array.from(a,b=>b.toString(36)).join('').slice(0,16).toLowerCase()}
function updateMerchantHeader(){const sub=$('mStoreSub');if(sub){if(State.storeName){sub.textContent=State.storeName;sub.style.display='block'}else{sub.style.display='none'}}}
function updateQuickBtn(){const q=$('quickNum'),b=$('quickAddBtn');if(q&&document.activeElement!==q)q.value=State.seq+1;const n=(q&&parseInt(q.value,10))||(State.seq+1);if(b)b.textContent=`＋ طلب سريع #${n}`}
function syncQuickNumInput(v){const n=parseInt(v,10)||(State.seq+1),b=$('quickAddBtn');if(b)b.textContent=`＋ طلب سريع #${n}`}
function setQuickNote(t){const el=$('quickNote');if(!el)return;el.value=(el.value.trim()===t)?'':t;el.focus()}
function setNewNote(t){const el=$('newNote');if(!el)return;el.value=(el.value.trim()===t)?'':t;el.focus()}
function setEstWait(m){State.estWait=m;Persist.save();updateEstWaitUI();Transport.send({t:'est_wait',estWait:m});Transport.announce();toast(m?`⏱️ تم تحديد الانتظار التقديري: ${m} دقيقة`:'⏱️ الانتظار التقديري: تلقائي')}
function updateEstWaitUI(){$$('.est-pill').forEach(b=>b.classList.toggle('on',parseInt(b.dataset.est,10)===(State.estWait||0)))}
function toggleKitchenMode(){kitchenMode=!kitchenMode;try{localStorage.setItem('jr3:kitchen',kitchenMode?'1':'0')}catch(_){}document.body.classList.toggle('kitchen',kitchenMode);const b=$('kitchenBtn');if(b)b.classList.toggle('on',kitchenMode);if(kitchenMode)setFilter('all');toast(kitchenMode?'👨‍🍳 تم تفعيل وضع شاشة المطبخ':'🏪 تم الرجوع للوضع الكامل')}
function openNoteModal(num){const o=State.orders.find(x=>x.num===num);if(!o)return;editingNoteNum=num;$('noteModalNum').textContent='#'+num;$('noteModalInp').value=o.note||'';$('noteModal').classList.add('on');setTimeout(()=>$('noteModalInp').focus(),60)}
function closeNoteModal(){const m=$('noteModal');if(m)m.classList.remove('on');editingNoteNum=null}
function saveOrderNote(){if(editingNoteNum===null)return;const o=State.orders.find(x=>x.num===editingNoteNum);if(!o){closeNoteModal();return}const note=$('noteModalInp').value.trim();o.note=note;Persist.save();Transport.send({t:'note_upd',num:o.num,note});renderOrders();closeNoteModal();toast('💾 تم تحديث الملاحظة')}
function restoreFromHist(num){if(State.orders.find(x=>x.num===num)){toast('الرقم موجود حالياً بالطلبات');return}const idx=State.history.findIndex(x=>x.num===num);if(idx===-1)return;const h=State.history.splice(idx,1)[0];const ord={num:h.num,note:h.note||'',status:'ready',connected:true,msg:'',qrOpen:false,at:h.at||Date.now(),readyAt:h.readyAt||Date.now()};State.orders.unshift(ord);Persist.save();Transport.send({t:'restore',num:ord.num,order:ord});Transport.announce();renderOrders();renderHist();toast(`↩️ تم استرجاع الطلب #${ord.num}`)}
function updateCustQueuePill(){const p=$('custQueuePill');if(!p)return;if(State.role!=='customer'||State.customer.ready||State.customer.done){p.style.display='none';return}const parts=[];if(typeof State.customer.ahead==='number'){parts.push(State.customer.ahead===0?'🔥 طلبك التالي في التحضير!':`⏳ قبلك ${State.customer.ahead} ${State.customer.ahead===1?'طلب':State.customer.ahead<=10?'طلبات':'طلب'}`)}if(State.estWait>0){parts.push(`⏱️ التقديري ~${State.estWait} د`)}if(!parts.length){p.style.display='none';return}p.innerHTML=parts.join(' <span style="opacity:.4">|</span> ');p.style.display='inline-flex'}
