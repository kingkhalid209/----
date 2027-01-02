

function baseAppUrl(){
  try{
    return(location.origin&&location.origin!=='null')?(location.origin+location.pathname):location.href.split('#')[0].split('?')[0]
  } catch(_){
    return location.href.split('#')[0]
  }
}
const BASE_TITLE='جرّس | نظام البيجر الذكي';
let titleFlashTimer=null;
function startTitleFlash(txt){
  stopTitleFlash();
  let f=false;
  document.title=txt;
  titleFlashTimer=setInterval(()=>{
    f=!f;
    document.title=f?txt:BASE_TITLE
  },900)
}
function stopTitleFlash(){
  if(titleFlashTimer){
    clearInterval(titleFlashTimer);
    titleFlashTimer=null
  }
  document.title=BASE_TITLE
}
window.jarresIconDataUrl=new URL('./icon-192.png',location.href).href;
window.jarresSyncManifest=function(){
  try{
    const link=document.getElementById('dyn-manifest');
    const titleMeta=document.querySelector('meta[name="apple-mobile-web-app-title"]');
    const isIos=(typeof isIosDevice==='function')&&isIosDevice();
    let h=location.hash||'';
    if(!h&&location.search){
      try{
        const sp=new URLSearchParams(location.search),qc=sp.get('c');
        if(qc)h='#c/'+qc+(sp.get('store')?'?store='+encodeURIComponent(sp.get('store')):'');
      } catch(_){
      }
    }
    const m=/^#c\/([^/?#]+)\/(\d+)/.exec(h);
    const isTv=h.startsWith('#tv/');
    if(m){
      const storeId=m[1],num=m[2];
      let storeName='المحل';
      try{
        storeName=new URLSearchParams(h.split('?')[1]||'').get('store')||storeName
      } catch(_){
      }
      try{
        const base=baseAppUrl();
        const want=base+'?c='+encodeURIComponent(storeId)+'/'+num+'&store='+encodeURIComponent(storeName)+'#c/'+encodeURIComponent(storeId)+'/'+num+'?store='+encodeURIComponent(storeName);
        if(location.href!==want)history.replaceState(null,'',want);
      } catch(_){
      }
      if(titleMeta)titleMeta.setAttribute('content','جرّس');
      if(link){
        if(isIos)link.removeAttribute('href');
        else if(link.getAttribute('href')!=='./manifest.json')link.setAttribute('href','./manifest.json');
      }
      return;
    }
    if(isTv){
      if(titleMeta)titleMeta.setAttribute('content','جرّس');
      if(link){
        if(isIos)link.removeAttribute('href');
        else if(link.getAttribute('href')!=='./manifest.json')link.setAttribute('href','./manifest.json');
      }
      return;
    }
    if(titleMeta)titleMeta.setAttribute('content','جرّس');
    if(link){
      if(link.getAttribute('href')!=='./manifest.json')link.setAttribute('href','./manifest.json')
    } else{
      const nl=document.createElement('link');
      nl.id='dyn-manifest';
      nl.rel='manifest';
      nl.href='./manifest.json';
      document.head.appendChild(nl)
    }
  } catch(_){
  }
};
function lsGet(k,def){
  try{
    const v=localStorage.getItem(k);
    return v===null?def:v
  } catch(_){
    return def
  }
}
function lsSet(k,v){
  try{
    localStorage.setItem(k,v)
  } catch(_){
  }
}
function lsDel(k){
  try{
    localStorage.removeItem(k)
  } catch(_){
  }
}
const $=id=>document.getElementById(id),$$=sel=>document.querySelectorAll(sel);
const uuid=()=>(typeof crypto!=='undefined'&&crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}
[c]));
const toast=m=>{
  const t=$('toast');
  t.textContent=m;
  t.classList.add('on');
  clearTimeout(t._to);
  t._to=setTimeout(()=>t.classList.remove('on'),2600)
};
function copyText(txt,msg){
  if(navigator.clipboard&&window.isSecureContext){
    navigator.clipboard.writeText(txt).then(()=>toast(msg)).catch(()=>fallbackCopy(txt,msg))
  } else{
    fallbackCopy(txt,msg)
  }
}
function fallbackCopy(txt,msg){
  try{
    const ta=document.createElement('textarea');
    ta.value=String(txt||'');
    ta.setAttribute('readonly','');
    ta.style.cssText='position:fixed;top:0;left:-9999px;opacity:0;font-size:16px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    if(typeof ta.setSelectionRange==='function')ta.setSelectionRange(0,ta.value.length);
    const ok=document.execCommand('copy');
    ta.remove();
    if(ok){
      if(typeof toast==='function')toast(msg);
      return true;
    }
  } catch(_){
  }
  if(typeof prompt==='function')prompt('انسخ النص:',txt);
  return false;
}
const fmtTime=ts=>{
  const d=new Date(ts);
  return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')
};
const AR_DAYS=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],AR_MONTHS=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function fmtDate(ts){
  if(!ts)return'—';
  const d=new Date(ts),now=new Date();
  const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const target=new Date(d.getFullYear(),d.getMonth(),d.getDate());
  const diff=Math.floor((today-target)/86400000);
  const t=fmtTime(ts);
  if(diff===0)return`اليوم · ${t}`;
  if(diff===1)return`الأمس · ${t}`;
  if(diff>=2&&diff<=6)return`${AR_DAYS[d.getDay()]} · ${t}`;
  return`${AR_DAYS[d.getDay()]} ${d.getDate()} ${AR_MONTHS[d.getMonth()]} · ${t}`
}
function getDateKey(ts){
  const d=new Date(ts),now=new Date();
  const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const target=new Date(d.getFullYear(),d.getMonth(),d.getDate());
  const diff=Math.floor((today-target)/86400000);
  if(diff===0)return'today';
  if(diff===1)return'yesterday';
  return d.toISOString().slice(0,10)
}
function getGroupTitle(key){
  if(key==='today')return{
    icon:'📅',title:'اليوم',cls:'today'
  };
  if(key==='yesterday')return{
    icon:'⏪',title:'الأمس',cls:''
  };
  const d=new Date(key+'T00:00:00'),now=new Date();
  const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const diff=Math.floor((today-d)/86400000);
  if(diff<=6)return{
    icon:'📆',title:`${AR_DAYS[d.getDay()]} ${d.getDate()} ${AR_MONTHS[d.getMonth()]}`,cls:''
  };
  return{
    icon:'🗓️',title:`${d.getDate()} ${AR_MONTHS[d.getMonth()]} ${d.getFullYear()}`,cls:''
  }
}
function sortGroupKeys(keys){
  return keys.sort((a,b)=>{
    if(a==='today'&&b!=='today')return-1;
    if(b==='today'&&a!=='today')return 1;
    if(a==='yesterday'&&b!=='yesterday')return-1;
    if(b==='yesterday'&&a!=='yesterday')return 1;
    return b.localeCompare(a)
  })
}
const LastOrder={
  KEY:'jr3:lastCust',save(num,storeId,storeName){
    try{
      localStorage.setItem(this.KEY,JSON.stringify({
        num,storeId,storeName,savedAt:Date.now()
      }))
    } catch(e){
    }
  },load(){
    try{
      const r=localStorage.getItem(this.KEY);
      return r?JSON.parse(r):null
    } catch(e){
      return null
    }
  },clear(){
    try{
      localStorage.removeItem(this.KEY)
    } catch(e){
    }
  }
};
const SharedRoute={
  CACHE:'jarres-route-v1',REQ:'/_jarres_last_route',TTL:43200000,
  async save(hash,meta){
    try{
      if(!('caches'in window))return;
      const c=await caches.open(this.CACHE);
      await c.put(this.REQ,new Response(JSON.stringify({
        hash,num:(meta&&meta.num)||null,storeId:(meta&&meta.storeId)||'',storeName:(meta&&meta.storeName)||'',savedAt:Date.now()
      }),{
        headers:{
          'Content-Type':'application/json'
        }
      }))
    } catch(_){
    }
  },
  async load(){
    try{
      if(!('caches'in window))return null;
      const c=await caches.open(this.CACHE);
      const r=await c.match(this.REQ);
      if(!r)return null;
      const d=await r.json();
      if(!d||!d.hash||(Date.now()-(d.savedAt||0)>this.TTL))return null;
      return d
    } catch(_){
      return null
    }
  },
  async clear(){
    try{
      if(!('caches'in window))return;
      const c=await caches.open(this.CACHE);
      await c.delete(this.REQ)
    } catch(_){
    }
  }
};
const DoneReceipt={
  KEY:'jr3:doneReceipt',
  TTL:86400000,
  _prune(arr){
    const now=Date.now();
    const seen={
    };
    const out=[];
    const list=Array.isArray(arr)?arr:[];
    for(let i=0; i<list.length; i++){
      const d=list[i];
      if(!d||!d.num||(now-(d.doneAt||0)>this.TTL))continue;
      const k=String(d.storeId||'')+'|'+String(d.num);
      if(seen[k])continue;
      seen[k]=1;
      out.push(d);
      if(out.length>=15)break;
    }
    return out;
  },
  save(num,storeId,storeName,note,doneAt){
    try{
      const list=this.loadAll().filter(d=>!(String(d.num)===String(num)&&String(d.storeId||'')===String(storeId||'')));
      list.unshift({
        num,storeId,storeName:storeName||'المحل',note:note||'',doneAt:doneAt||Date.now()
      });
      localStorage.setItem(this.KEY,JSON.stringify(this._prune(list)));
    } catch(e){
    }
  },
  loadAll(){
    try{
      const r=localStorage.getItem(this.KEY);
      if(!r)return[];
      const parsed=JSON.parse(r);
      const arr=Array.isArray(parsed)?parsed:[parsed];
      const valid=this._prune(arr);
      if(valid.length!==arr.length)localStorage.setItem(this.KEY,JSON.stringify(valid));
      return valid;
    } catch(e){
      return[]
    }
  },
  load(){
    return this.loadAll()[0]||null
  },
  clear(){
    try{
      localStorage.removeItem(this.KEY)
    } catch(e){
    }
  }
};
const State={
  role:null,storeId:null,storeName:'',tvTicker:'',estWait:0,orders:[],history:[],seq:0,customer:{
    num:null,note:'',ready:false,done:false,muted:false,retries:0,at:null,readyAt:null,doneAt:null,ahead:null
  },tv:{
    waiting:[],ready:[],current:null,ticker:'',notes:{
    }
  },conn:'offline',alertInterval:null
};
const merchantNodeId=uuid().slice(0,8);
let currentFilter='all',searchQ='',heartbeatTimer=null,waitTickTimer=null,custWaitTimer=null,customerRetryTimer=null,tvClockTimer=null,tvSyncTimer=null,lastRemindAt=0,merchantSoundOn=true,bgWorker=null,qrCache={
};
let custRingStyle=lsGet('jr3:custRing','bell');
let custVoiceOn=lsGet('jr3:custVoice','0')==='1';
let autoRemindMins=parseInt(lsGet('jr3:autoRemind','0'),10)||0;
let tvTheme=lsGet('jr3:tvTheme','dark');
let kitchenMode=lsGet('jr3:kitchen','0')==='1';
let kitchenLocked=false;
let tvMuted=lsGet('jr3:tvMuted','0')==='1';
let tvPulseNum=null,tvPulseUntil=0,editingNoteNum=null;
function startBgWorker(intervalMs,cb){
  stopBgWorker();
  try{
    const code=`setInterval(()=>postMessage(1),${intervalMs});`;
    const blob=new Blob([code],{
      type:'application/javascript'
    });
    const url=URL.createObjectURL(blob);
    bgWorker=new Worker(url);
    bgWorker._url=url;
    bgWorker.onmessage=cb
  } catch(e){
    bgWorker=null
  }
}
function stopBgWorker(){
  if(bgWorker){
    try{
      bgWorker.terminate();
      if(bgWorker._url)URL.revokeObjectURL(bgWorker._url)
    } catch(_){
    }
    bgWorker=null
  }
}
const Persist={
  key:()=>`jr3:${State.storeId}`,save(){
    if(!State.storeId)return;
    try{
      localStorage.setItem(this.key(),JSON.stringify({
        orders:State.orders,history:State.history,seq:State.seq,tvTicker:State.tvTicker,estWait:State.estWait||0,v:5,savedAt:Date.now()
      }))
    } catch(e){
    }
  },load(sid){
    try{
      const r=localStorage.getItem(`jr3:${sid}`);
      if(!r)return false;
      const d=JSON.parse(r);
      State.orders=d.orders||[];
      State.history=d.history||[];
      State.seq=d.seq||0;
      State.tvTicker=d.tvTicker||'';
      State.estWait=d.estWait||0;
      return true
    } catch(e){
      return false
    }
  },clear(sid){
    if(sid){
      try{
        localStorage.removeItem(`jr3:${sid}`)
      } catch(e){
      }
    }
  }
};
function generateIcon(size){
  if(window.jarresIconDataUrl&&size===192)return window.jarresIconDataUrl;
  const c=document.createElement('canvas');
  c.width=c.height=size;
  const x=c.getContext('2d');
  const r=size*.22;
  x.beginPath();
  x.moveTo(r,0);
  x.arcTo(size,0,size,size,r);
  x.arcTo(size,size,0,size,r);
  x.arcTo(0,size,0,0,r);
  x.arcTo(0,0,size,0,r);
  x.closePath();
  const g=x.createLinearGradient(0,0,size,size);
  g.addColorStop(0,'#f97316');
  g.addColorStop(1,'#ea580c');
  x.fillStyle=g;
  x.fill();
  x.font=`${size*.55}px serif`;
  x.textAlign='center';
  x.textBaseline='middle';
  x.fillText('🔔',size/2,size*.56);
  return c.toDataURL('image/png')
}
let swReady=false;
if(navigator.serviceWorker&&navigator.serviceWorker.register){
  navigator.serviceWorker.register('./sw.js',{
    scope:'./'
  }).then(reg=>{
    swReady=true;
    try{
      if(reg.update)reg.update().catch(()=>{
      })
    } catch(_){
    }
  }).catch(()=>{
    swReady=false
  })
}
function setSoundHintVisible(v){
  const h=$('custSoundHint');
  if(h)h.style.display=v?'block':'none'
}
/* نظام الصوت الاحترافي — 3 نغمات للعميل + نغمة التاجر + نغمة التلفزيون */
const SOUND_SR=22050;
function wavBlobUrl(samples,sr){
  const n=samples.length;
  const buf=new ArrayBuffer(44+n*2);
  const v=new DataView(buf);
  const ws=(o,s)=>{
    for(let i=0; i<s.length; i++)v.setUint8(o+i,s.charCodeAt(i))
  };
  ws(0,'RIFF');
  v.setUint32(4,36+n*2,true);
  ws(8,'WAVE');
  ws(12,'fmt ');
  v.setUint32(16,16,true);
  v.setUint16(20,1,true);
  v.setUint16(22,1,true);
  v.setUint32(24,sr,true);
  v.setUint32(28,sr*2,true);
  v.setUint16(32,2,true);
  v.setUint16(34,16,true);
  ws(36,'data');
  v.setUint32(40,n*2,true);
  for(let i=0; i<n; i++){
    let s=Math.max(-1,Math.min(1,samples[i]));
    v.setInt16(44+i*2,s<0?s*0x8000:s*0x7FFF,true)
  }
  return URL.createObjectURL(new Blob([buf],{
    type:'audio/wav'
  }))
}
function buildWavFromRings(rings,sr,dur){
  const n=Math.floor(sr*dur);
  const out=new Float32Array(n);
  for(let i=0; i<n; i++){
    const t=i/sr;
    let s=0;
    for(const r of rings){
      if(t>=r.t0){
        const dt=t-r.t0;
        if(dt<r.dur){
          const env=Math.exp(-dt*r.decay)*Math.min(1,dt/.005);
          const fadeOut=dt>r.dur-.04?Math.max(0,(r.dur-dt)/.04):1;
          for(let k=0; k<r.f.length; k++){
            s+=r.g[k]*env*fadeOut*Math.sin(2*Math.PI*r.f[k]*dt)
          }
        }
      }
    }
    out[i]=s
  }
  let mx=0;
  for(let i=0; i<n; i++)mx=Math.max(mx,Math.abs(out[i]));
  if(mx>0){
    const sc=.92/mx;
    for(let i=0; i<n; i++)out[i]*=sc
  }
  return wavBlobUrl(out,sr)
}
const RING_PRESETS={
  bell:[
  {
    t0:0.00,f:[523.25,1046.5,1569.75,2093],g:[.55,.28,.14,.08],decay:3.2,dur:1.1
  },
  {
    t0:0.16,f:[659.25,1318.5,1977.75,2637],g:[.55,.28,.14,.08],decay:3.0,dur:1.1
  },
  {
    t0:0.32,f:[783.99,1567.98,2351.97,3136],g:[.60,.30,.15,.08],decay:2.6,dur:1.3
  },
  {
    t0:0.50,f:[1046.50,2093.0,3139.5,4186],g:[.70,.35,.18,.10],decay:1.8,dur:2.1
  }
  ],
  soft:[
  {
    t0:0.00,f:[440,880],g:[.45,.15],decay:3.0,dur:1.0
  },
  {
    t0:0.24,f:[554.37,1108.73],g:[.45,.15],decay:2.8,dur:1.1
  },
  {
    t0:0.48,f:[659.25,1318.5],g:[.50,.18],decay:2.2,dur:1.5
  }
  ],
  urgent:[
  {
    t0:0.00,f:[987.77,1975.53],g:[.60,.25],decay:4.5,dur:.28
  },
  {
    t0:0.22,f:[1318.51,2637.02],g:[.65,.28],decay:4.5,dur:.28
  },
  {
    t0:0.48,f:[987.77,1975.53],g:[.60,.25],decay:4.5,dur:.28
  },
  {
    t0:0.70,f:[1318.51,2637.02],g:[.70,.30],decay:3.0,dur:.85
  }
  ]
};
const MERCHANT_RINGS=[{
  t0:0.00,f:[880,1760],g:[.40,.14],decay:6.5,dur:.35
},{
  t0:0.13,f:[1318.5,2637],g:[.45,.15],decay:5.5,dur:.45
}];
const TV_RINGS=[{
  t0:0.00,f:[783.99,1567.98,2351.97],g:[.55,.26,.12],decay:3.8,dur:.65
},{
  t0:0.22,f:[987.77,1975.53,2963.30],g:[.55,.26,.12],decay:3.5,dur:.65
},{
  t0:0.44,f:[1174.66,2349.32,3523.98],g:[.65,.30,.14],decay:2.4,dur:1.15
}];
function makeSound(rings,dur){
  const a=new Audio(buildWavFromRings(rings,SOUND_SR,dur));
  a.preload='auto';
  a.volume=1;
  return a
}
let customerAudios={
},merchantAudio=null,tvAudio=null,keepAliveAudio=null;
try{
  customerAudios.bell=makeSound(RING_PRESETS.bell,2.7);
  customerAudios.soft=makeSound(RING_PRESETS.soft,2.1);
  customerAudios.urgent=makeSound(RING_PRESETS.urgent,1.6)
} catch(e){
}
try{
  merchantAudio=makeSound(MERCHANT_RINGS,.7)
} catch(e){
}
try{
  tvAudio=makeSound(TV_RINGS,1.7)
} catch(e){
}
keepAliveAudio=null; /* v11.47: removed looping 38Hz keepAliveAudio to completely prevent audio ducking in other apps */
let AC=null,mediaUnlocked=false;
function ensureAC(){
  try{
    const Ctx=window.AudioContext||window.webkitAudioContext;
    if(!Ctx)return Promise.resolve();
    AC=AC||new Ctx();
    if(AC.state==='suspended'||AC.state==='interrupted')return AC.resume().catch(()=>{
    })
  } catch(e){
  }
  return Promise.resolve()
}
function unlockMedia(fromExplicitTap){
  if(State.role==='customer'&&!State.customer.ready&&!State.customer.done){
    if(getBgKeepAliveMode()==='always'){
      startBgKeepAlive()
    } else if(document.visibilityState==='hidden'&&getBgKeepAliveMode()==='smart'){
      startBgKeepAlive()
    } else{
      primeKeepAlive()
    }
  }
  if(fromExplicitTap){
    try{
      if(window.speechSynthesis&&window.speechSynthesis.getVoices){
        loadArVoice();
        if(window.speechSynthesis.paused&&window.speechSynthesis.resume)window.speechSynthesis.resume()
      }
    } catch(_){
    }
  }
  if(mediaUnlocked&&AC&&AC.state==='running'){
    setSoundHintVisible(false);
    return
  }
  const acP=ensureAC();
  try{
    if(AC){
      const b=AC.createBuffer(1,1,22050);
      const s=AC.createBufferSource();
      s.buffer=b;
      s.connect(AC.destination);
      s.start(0)
    }
  } catch(_){
  }
  const list=[customerAudios.bell,customerAudios.soft,customerAudios.urgent,merchantAudio,tvAudio].filter(Boolean);
  let unlockedCount=0;
  const audioPs=list.map(a=>new Promise(res=>{
    try{
      a.muted=true;
      const p=a.play();
      if(p&&p.then){
        p.then(()=>{
          a.pause();
          a.currentTime=0;
          a.muted=false;
          a.volume=1;
          unlockedCount++;
          res()
        }).catch(()=>{
          a.muted=false;
          a.volume=1;
          res()
        })
      } else{
        a.pause();
        a.currentTime=0;
        a.muted=false;
        a.volume=1;
        unlockedCount++;
        res()
      }
    } catch(_){
      a.muted=false;
      res()
    }
  }));
  Promise.all([acP.catch(()=>{
  }),...audioPs]).then(()=>{
    if((AC&&AC.state==='running')||unlockedCount>0){
      mediaUnlocked=true;
      setSoundHintVisible(false);
      if(fromExplicitTap)toast('🔊 تم تفعيل صوت الجرس بنجاح')
    }
  }).catch(()=>{
  });
}
['click','touchend','pointerup','keydown'].forEach(ev=>document.addEventListener(ev,()=>unlockMedia(false),{
  passive:true
}));
function startBgKeepAlive(){
  /* v11.47: zero background audio playback — never lowers or pulses other apps' volume */
  if(State.role==='customer'&&!State.customer.ready&&!State.customer.done){
    updateBgStatus('✅ صمت تام — صوت التطبيقات الأخرى طبيعي 100%',true);
  }
}
function stopBgKeepAlive(){
  try{
    if(keepAliveAudio){
      keepAliveAudio.pause();
      keepAliveAudio.currentTime=0
    }
  } catch(_){
  }
  if('mediaSession'in navigator){
    try{
      navigator.mediaSession.playbackState='none'
    } catch(_){
    }
  }
}
function playOscRings(rings){
  try{
    const run=()=>{
      if(!AC)return;
      rings.forEach(r=>{
        r.f.forEach((freq,idx)=>{
          const o=AC.createOscillator(),g=AC.createGain();
          o.type='sine';
          o.frequency.value=freq;
          const t=AC.currentTime+r.t0;
          const gain=r.g[idx]||.2;
          g.gain.setValueAtTime(0,t);
          g.gain.linearRampToValueAtTime(gain,t+.004);
          g.gain.exponentialRampToValueAtTime(.001,t+r.dur);
          o.connect(g);
          g.connect(AC.destination);
          o.start(t);
          o.stop(t+r.dur)
        })
      })
    };
    const p=ensureAC();
    if(AC&&AC.state==='running'){
      run()
    } else if(p&&p.then){
      p.then(run).catch(()=>{
      })
    }
  } catch(e){
  }
}
function chimeCustomer(){
  playOscRings(RING_PRESETS[custRingStyle]||RING_PRESETS.bell)
}
function chimeMerchant(){
  playOscRings(MERCHANT_RINGS)
}
function chimeTv(){
  playOscRings(TV_RINGS)
}
function chimeMsg(){
  try{
    ensureAC();
    [587.33,880].forEach((f,i)=>{
      const o=AC.createOscillator(),g=AC.createGain();
      o.type='sine';
      o.frequency.value=f;
      g.gain.setValueAtTime(0,AC.currentTime+i*.14);
      g.gain.linearRampToValueAtTime(.32,AC.currentTime+i*.14+.02);
      g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+i*.14+.55);
      o.connect(g);
      g.connect(AC.destination);
      o.start(AC.currentTime+i*.14);
      o.stop(AC.currentTime+i*.14+.6)
    })
  } catch(e){
  }
}
function playAudioObj(a,fallback){
  if(!a){
    try{
      ensureAC();
      if(AC&&AC.state==='suspended'&&AC.resume)AC.resume().catch(()=>{
      })
    } catch(_){
    }
    fallback();
    return
  }
  try{
    ensureAC();
    if(AC&&AC.state==='suspended'&&AC.resume)AC.resume().catch(()=>{
    });
    a.muted=false;
    a.volume=1;
    try{
      if(a.readyState>=1)a.currentTime=0
    } catch(_){
    }
    const p=a.play();
    if(p&&p.catch)p.catch(()=>{
      try{
        if(AC&&AC.state==='suspended'&&AC.resume)AC.resume().catch(()=>{
        })
      } catch(_){
      }
      fallback()
    })
  } catch(e){
    try{
      ensureAC();
      if(AC&&AC.state==='suspended'&&AC.resume)AC.resume().catch(()=>{
      })
    } catch(_){
    }
    fallback()
  }
}
function vibrate(pattern){
  try{
    if(navigator.vibrate)navigator.vibrate(pattern)
  } catch(e){
  }
}
const CUSTOMER_VIBRATION=[350,120,350,120,450,350,350,120,450];
const MERCHANT_VIBRATION=[90,50,90];
function flashScreen(){
  const f=document.createElement('div');
  f.style.cssText='position:fixed;inset:0;background:linear-gradient(135deg,#10b981,#059669);opacity:0;z-index:9999;pointer-events:none;transition:opacity .25s';
  document.body.appendChild(f);
  requestAnimationFrame(()=>{
    f.style.opacity='.5';
    setTimeout(()=>{
      f.style.opacity='0';
      setTimeout(()=>f.remove(),300)
    },300)
  })
}
function flashTV(){
  const f=$('tvflash');
  f.classList.add('on');
  setTimeout(()=>f.classList.remove('on'),600)
}
function playCustomerAlert(){
  if(State.role==='customer'&&State.customer.muted)return;
  ensureAC();
  const a=customerAudios[custRingStyle]||customerAudios.bell;
  playAudioObj(a,chimeCustomer);
  vibrate(CUSTOMER_VIBRATION);
  flashScreen()
}
function playMerchantAlert(force){
  if(!force&&!merchantSoundOn)return;
  ensureAC();
  playAudioObj(merchantAudio,chimeMerchant);
  vibrate(MERCHANT_VIBRATION)
}
function playTvAlert(){
  flashTV();
  if(tvMuted)return;
  ensureAC();
  playAudioObj(tvAudio,chimeTv)
}
function toggleTvMute(){
  tvMuted=!tvMuted;
  try{
    localStorage.setItem('jr3:tvMuted',tvMuted?'1':'0')
  } catch(_){
  }
  updateTvMuteBtn();
  toast(tvMuted?'🔇 تم كتم صوت شاشة التلفزيون':'🔊 تم تشغيل صوت شاشة التلفزيون')
}
function updateTvMuteBtn(){
  const b=$('tvMuteBtn');
  if(b)b.textContent=tvMuted?'🔇 الصوت: مكتوم':'🔊 الصوت: يعمل'
}
try{
  updateTvMuteBtn();
} catch(_){
}
function testSound(kind){
  unlockMedia(false);
  if(kind==='merchant'){
    playMerchantAlert(true);
    toast('🔔 هذا رنين التاجر')
  } else if(kind==='tv'){
    playTvAlert();
    toast('📺 هذا رنين شاشة العرض')
  } else{
    const wasMuted=State.customer.muted;
    State.customer.muted=false;
    playCustomerAlert();
    State.customer.muted=wasMuted;
    toast('🔔 هذا رنين واهتزاز العميل')
  }
}
function setRingStyle(style){
  custRingStyle=style;
  try{
    localStorage.setItem('jr3:custRing',style)
  } catch(_){
  }
  $$('.ring-opt[data-ring]:not(#custVoiceBtn)').forEach(b=>b.classList.toggle('on',b.dataset.ring===style));
  testSound('customer')
}
function updateCustVoiceBtn(){
  const b=$('custVoiceBtn');
  if(!b)return;
  b.classList.toggle('on',custVoiceOn);
  b.textContent=custVoiceOn?'🗣️ نطق اسم المحل: مفعّل':'🗣️ نطق اسم المحل: متوقف'
}
function toggleCustVoice(){
  custVoiceOn=!custVoiceOn;
  try{
    localStorage.setItem('jr3:custVoice',custVoiceOn?'1':'0')
  } catch(_){
  }
  updateCustVoiceBtn();
  if(custVoiceOn){
    unlockMedia(false);
    speakCustomerReady(true);
    toast('🗣️ تم تفعيل نطق اسم المحل ورقم الطلب')
  } else{
    try{
      if('speechSynthesis'in window)speechSynthesis.cancel()
    } catch(_){
    }
    toast('🔇 تم إيقاف النطق الصوتي للعميل')
  }
}
function speakCustomerReady(isSample){
  if(!custVoiceOn||(!isSample&&State.customer.muted))return;
  if(!window.speechSynthesis||!window.speechSynthesis.speak||typeof SpeechSynthesisUtterance==='undefined')return;
  try{
    const ss=window.speechSynthesis;
    if(ss.paused&&ss.resume)ss.resume();
    const store=State.storeName||'المحل';
    const txt=isSample?('طلبك جاهز في '+store):('طلبك رقم '+State.customer.num+' جاهز في '+store);
    const fire=()=>{
      try{
        const u=new SpeechSynthesisUtterance(txt);
        u.lang='ar-SA';
        u.rate=0.95;
        u.volume=1;
        if(!cachedArVoice)loadArVoice();
        if(cachedArVoice)u.voice=cachedArVoice;
        if(ss.paused&&ss.resume)ss.resume();
        ss.speak(u);
      } catch(_){
      }
    };
    if(ss.speaking){
      try{
        ss.cancel()
      } catch(_){
      }
      setTimeout(fire,60);
    } else{
      fire();
    }
  } catch(_){
  }
}
function muteAlert(){
  if(typeof clearEscalatedReadyAlert==='function')clearEscalatedReadyAlert();
  if(State.role!=='customer')return;
  State.customer.muted=true;
  if(State.alertInterval){
    clearInterval(State.alertInterval);
    State.alertInterval=null
  }
  Object.values(customerAudios).forEach(a=>{
    try{
      if(a){
        a.pause();
        a.currentTime=0
      }
    } catch(_){
    }
  });
  stopBgKeepAlive();
  vibrate(0);
  stopTitleFlash();
  const pm=$('pmute');
  if(pm)pm.style.display='none';
  toast('🔕 تم إيقاف الرنين مؤقتاً — الطلب لا يزال جاهزاً')
}
function muteAndHideAlert(){
  muteAlert();
  const ov=$('ov');
  if(ov)ov.classList.remove('on')
}
function updateMerchantSoundBtn(){
  const b=$('mSoundBtn');
  if(b)b.textContent=merchantSoundOn?'🔊 رنين التاجر: شغال':'🔇 رنين التاجر: متوقف'
}
function toggleMerchantSound(){
  merchantSoundOn=!merchantSoundOn;
  try{
    localStorage.setItem('jr3:mSound',merchantSoundOn?'1':'0')
  } catch(_){
  }
  updateMerchantSoundBtn();
  toast(merchantSoundOn?'🔊 تم تشغيل رنين التاجر':'🔇 تم إيقاف رنين التاجر');
  if(merchantSoundOn)playMerchantAlert(true)
}
let wakeLock=null;
async function requestWakeLock(){
  if(!navigator.wakeLock||!navigator.wakeLock.request){
    if(State.role==='customer')updateBgStatus('صمت تام — التنبيه عند الجهوزية فقط',false);
    return false
  }
  try{
    wakeLock=await navigator.wakeLock.request('screen');
    if(wakeLock&&wakeLock.addEventListener)wakeLock.addEventListener('release',()=>{
      wakeLock=null
    });
    if(State.role==='customer')updateBgStatus('✅ الشاشة يقظة — صمت حتى يجهز طلبك',true);
    return true
  } catch(e){
    if(State.role==='customer')updateBgStatus('صمت تام — التنبيه عند الجهوزية فقط',false);
    return false
  }
}
async function requestTvWakeLock(){
  if(!navigator.wakeLock||!navigator.wakeLock.request)return;
  try{
    wakeLock=await navigator.wakeLock.request('screen');
    if(wakeLock&&wakeLock.addEventListener)wakeLock.addEventListener('release',()=>{
      wakeLock=null
    })
  } catch(e){
  }
}
function releaseWakeLock(){
  if(wakeLock){
    try{
      wakeLock.release()
    } catch(e){
    }
    wakeLock=null
  }
}
function updateBgStatus(t,ok){
  const el=$('bgStatusText');
  if(el)el.textContent=t;
  const b=$('bgStatus');
  if(b)b.style.color=ok?'#059669':'#3b82f6'
}
const OfflineQueue = {
  KEY: 'jr3:offlineQueue',
  load() {
    try {
      return JSON.parse(lsGet(this.KEY, '[]')) || [];
    } catch (_) {
      return [];
    }
  },
  save(arr) {
    lsSet(this.KEY, JSON.stringify(arr.slice(-100)));
  },
  push(pkt) {
    if (!pkt || !pkt.t) return;
    if (pkt.t === 'sync' || pkt.t === 'tvhi' || pkt.t === 'm_sync_req') return;
    const q = this.load();
    q.push({
      pkt, ts: Date.now()
    });
    this.save(q);
  },
  flush() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 0;
    const q = this.load();
    if (!q.length) return 0;
    this.save([]);
    let sent = 0;
    q.forEach(item => {
      try {
        if (item && item.pkt) {
          Transport.send({
            ...item.pkt, _fromQueue: true
          });
          sent++;
        }
      } catch (_) {
      }
    });
    if (sent > 0) toast('🔄 تمت مزامنة ' + sent + ' تحديثات بعد عودة الاتصال');
    return sent;
  }
};
window.addEventListener('online', () => {
  OfflineQueue.flush();
});
const Transport={
  clients:[],bc:null,seen:new Set(),handlers:[],brokers:['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],topic(sid){
    return`jarres/v3/${sid||State.storeId}`
  },get connected(){
    return this.clients.some(e=>e.ok)
  },reconnectIfNeeded(){
    if(typeof mqtt==='undefined'||!mqtt||typeof mqtt.connect!=='function')return;
    this.clients.forEach(e=>{
      if(!e.ok&&e.client){
        try{
          if(!e.client.connected&&!e.client.reconnecting)e.client.reconnect()
        } catch(_){
        }
      }
    });
    this._upd()
  },dedup(mid){
    if(!mid)return false;
    if(this.seen.has(mid))return true;
    this.seen.add(mid);
    if(this.seen.size>1000)this.seen.delete(this.seen.values().next().value);
    return false
  },onMessage(fn){
    this.handlers.push(fn)
  },init(){
    if(window.BroadcastChannel){
      try{
        this.bc=new BroadcastChannel('jarres_v3');
        this.bc.onmessage=e=>this.dispatch(e.data)
      } catch(_){
      }
    }
    if(typeof mqtt==='undefined'||!mqtt||typeof mqtt.connect!=='function'){
      this._upd();
      return
    }
    this.brokers.forEach(u=>this._connect(u))
  },_connect(url){
    try{
      const c=mqtt.connect(url,{
        clientId:`jr3_${uuid().slice(0,12)}`,reconnectPeriod:6000,connectTimeout:10000,keepalive:15,clean:true
      });
      const e={
        url,client:c,ok:false
      };
      this.clients.push(e);
      c.on('connect',()=>{
        e.ok=true;
        this._upd();
        if(State.storeId){
          try{
            c.subscribe(this.topic())
          } catch(_){
          }
        }
        this._onConn();
        if(typeof OfflineQueue!=='undefined'&&State.role==='merchant'){
          setTimeout(()=>OfflineQueue.flush(),400)
        }
      });
      c.on('close',()=>{
        e.ok=false;
        this._upd()
      });
      c.on('offline',()=>{
        e.ok=false;
        this._upd()
      });
      c.on('reconnect',()=>{
        this._upd()
      });
      c.on('error',()=>{
      });
      c.on('message',(_,p)=>{
        try{
          this.dispatch(JSON.parse(p.toString()))
        } catch(_){
        }
      })
    } catch(_){
    }
  },subscribe(){
    this.clients.forEach(e=>{
      if(e.ok){
        try{
          e.client.subscribe(this.topic())
        } catch(_){
        }
      }
    })
  },unsubscribe(old){
    this.clients.forEach(e=>{
      if(e.ok){
        try{
          e.client.unsubscribe(this.topic(old))
        } catch(_){
        }
      }
    })
  },_lastConnAt:0,_onConn(){
    const now=Date.now();
    if(now-this._lastConnAt<3000)return;
    this._lastConnAt=now;
    if(State.role==='merchant'){
      this.announce();
      this.send({
        t:'m_sync_req',node:merchantNodeId
      })
    }
    if(State.role==='tv')this.send({
      t:'tvhi'
    });
    if(State.role==='customer'&&State.customer.num)this.send({
      t:'scan',num:State.customer.num
    })
  },dispatch(m){
    if(!m||!m.sid||m.sid!==State.storeId)return;
    if(this.dedup(m.mid))return;
    this.handlers.forEach(fn=>{
      try{
        fn(m)
      } catch(_){
      }
    })
  },send(m){
    if(!State.storeId)return;
    const en={
      ...m,sid:State.storeId,mid:uuid(),ts:Date.now(),node:merchantNodeId
    };
    const json=JSON.stringify(en);
    if(this.bc){
      try{
        this.bc.postMessage(en)
      } catch(_){
      }
    }
    let sentMqtt=false;
    this.clients.forEach(e=>{
      if(e.ok){
        try{
          e.client.publish(this.topic(),json);
          sentMqtt=true;
        } catch(_){
        }
      }
    });
    if(!sentMqtt&&!m._fromQueue&&typeof OfflineQueue!=='undefined'&&State.role==='merchant'){
      OfflineQueue.push(m);
    }
  },announce(){
    if(!State.storeId)return;
    const readyList=State.orders.filter(o=>o.status==='ready').map(o=>o.num);
    const rn=readyList[0]||null;
    const notes={
    };
    State.orders.forEach(o=>{
      if(o.note)notes[o.num]=o.note
    });
    this.send({
      t:'sync',waiting:State.orders.filter(o=>o.status==='wait').map(o=>o.num),readyNum:rn,readyNums:readyList,notes,storeName:State.storeName,ticker:State.tvTicker||'',estWait:State.estWait||0,autoEta:calcAutoEtaMins(),promo:getStoredPromoBanner(),tvMode:getTvDisplayMode(),hours:getBusinessHours(),curbsideOn:isCurbsideEnabled(),contact:getStoreContact(),brand:getBrandConfig()
    })
  },_upd(){
    const online=this.connected&&navigator.onLine!==false;
    State.conn=online?'online':'offline';
    const bar=$('connBar');
    if(bar)bar.className=online?'':'offline';
    const b=$('netbadge');
    if(b){
      if(online){
        b.innerHTML='<span class="dot"></span> 🌐 متصل';
        b.style.color='#10b981';
        b.style.background='rgba(16,185,129,.15)';
        b.classList.add('ok')
      } else{
        b.innerHTML='<span class="dot"></span> 📶 محلي';
        b.style.color='#f97316';
        b.style.background='rgba(249,115,22,.15)';
        b.classList.remove('ok')
      }
    }
    const tvo=$('tvOffline');
    if(tvo)tvo.style.display=(State.role==='tv'&&!online)?'block':'none'
  }
};
function stopTimers(){
  if(State.alertInterval){
    clearInterval(State.alertInterval);
    State.alertInterval=null
  }
  clearInterval(customerRetryTimer);
  clearInterval(custWaitTimer);
  clearInterval(tvClockTimer);
  clearInterval(tvSyncTimer);
  clearInterval(heartbeatTimer);
  clearInterval(waitTickTimer);
  stopBgWorker();
  stopTitleFlash();
  stopBgKeepAlive()
}
function show(id){
  hideAll();
  const el=$(id);
  if(el){
    el.style.display='';
    el.classList.add('on')
  }
  document.body.classList.toggle('cust',id==='v-cust')
}
let pwaAutoRouted=false;
try{
  if(sessionStorage.getItem('jr3:pwaAutoRouted')==='1')pwaAutoRouted=true
} catch(_){
}
function markPwaAutoRouted(){
  pwaAutoRouted=true;
  try{
    sessionStorage.setItem('jr3:pwaAutoRouted','1')
  } catch(_){
  }
}
function openMerchantRoute(){
  if(location.hash==='#m'){
    route()
  } else{
    location.hash='#m'
  }
}
function goHome(){
  explicitHomeNav=true;
  markPwaAutoRouted();
  try{
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{
    })
  } catch(_){
  }
  try{
    if(location.hash||location.search)history.replaceState(null,'',baseAppUrl())
  } catch(e){
    try{
      if(location.hash)location.hash=''
    } catch(_){
    }
  }
  enterHome()
}
function showReturnBanner(){
  const l=LastOrder.load();
  if(!l||!l.num){
    $('returnBanner').classList.remove('show')
  } else{
    $('rbNum').textContent='#'+l.num;
    $('rbStore').textContent=l.storeName||'المحل';
    $('returnBanner').classList.add('show')
  }
  showReceiptBanner()
}
function returnToLastOrder(){
  const l=LastOrder.load();
  if(!l||!l.num)return toast('لا يوجد طلب محفوظ');
  location.href=`${baseAppUrl()}?c=${encodeURIComponent(l.storeId)}/${l.num}&store=${encodeURIComponent(l.storeName||'المحل')}#c/${encodeURIComponent(l.storeId)}/${l.num}?store=${encodeURIComponent(l.storeName||'المحل')}`
}
function clearLastOrder(){
  askConfirm('⚠️ سيتم حذف طلبك المحفوظ من هذا الجهاز.\nهل أنت متأكد؟',()=>{
    LastOrder.clear();
    SharedRoute.clear();
    showReturnBanner();
    toast('✅ تم مسح الطلب المحفوظ')
  })
}
function myOrderLink(){
  return`${baseAppUrl()}?c=${encodeURIComponent(State.storeId)}/${State.customer.num}&store=${encodeURIComponent(State.storeName)}`
}
function saveMyLink(){
  const u=myOrderLink();
  const txt='🔔 جرّس — طلب رقم '+State.customer.num+' من '+State.storeName;
  if(navigator.share){
    navigator.share({
      title:txt,text:txt,url:u
    }).catch(()=>{
    });
    return
  }
  const w=window.open('https://wa.me/?text='+encodeURIComponent(txt+'\n'+u),'_blank','noopener,noreferrer');
  if(!w)copyText(u,'✅ تم نسخ الرابط — أرسله لنفسك في واتساب')
}
function copyMyLink(){
  copyText(myOrderLink(),'✅ تم نسخ الرابط')
}
function isIosDevice(){
  return /iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
}
function updatePushStatus(){
  const el=$('pushStatus'),i=$('pushStatusIcon'),t=$('pushStatusText'),pb=$('enablePushBtn');
  if(!el)return;
  const isEn=(typeof getAppLang==='function'&&getAppLang()==='en');
  if(typeof Notification==='undefined'||!Notification){
    if(isIosDevice()&&!isStandalone()){
      el.className='push-status partial';
      i.textContent='🍎';
      t.textContent=isEn?'On iPhone/iPad: Add to Home Screen for system notifications (in-page sound works)':'على الآيفون/الآيباد: أضف الموقع للشاشة الرئيسية لتفعيل إشعارات النظام (الصوت داخل الصفحة شغال)';
      if(pb){
        pb.textContent=isEn?'🍎 Add to Home Screen':'🍎 أضف للشاشة الرئيسية';
        pb.className='btn btn-ok sm'
      }
    }
    else{
      el.className='push-status partial';
      i.textContent='🔊';
      t.textContent=isEn?'In-page sound alerts enabled':'التنبيه الصوتي داخل الصفحة مفعّل';
      if(pb){
        pb.textContent=isEn?'🔊 Enable Sound Alerts':'🔊 تفعيل الصوت داخل الصفحة';
        pb.className='btn btn-p sm'
      }
    }
    return;
  }
  const p=Notification.permission;
  if(p==='granted'){
    if(!swReady&&/android/i.test(navigator.userAgent)){
      el.className='push-status partial';
      i.textContent='⚠️';
      t.textContent=isEn?'Notifications allowed — keep page open for alerts':'الإشعارات مفعّلة — أبقِ الصفحة مفتوحة لوصول التنبيه';
      if(pb){
        pb.textContent=isEn?'✅ Alerts Enabled':'✅ التنبيهات مفعّلة';
        pb.className='btn btn-ok sm'
      }
    }
    else{
      el.className='push-status on';
      i.textContent='🔔';
      t.textContent=isEn?'Sound & notifications active (open or background)':'الصوت والإشعارات مفعّلة — تصلك أثناء الفتح أو بالخلفية';
      if(pb){
        pb.textContent=isEn?'✅ Alerts Enabled':'✅ التنبيهات مفعّلة';
        pb.className='btn btn-ok sm'
      }
    }
  } else if(p==='denied'){
    el.className='push-status off';
    i.textContent='🔕';
    t.textContent=isEn?'Notifications blocked — enable them in browser settings for this site':'الإشعارات مرفوضة — فعّلها من إعدادات المتصفح للموقع';
    if(pb){
      pb.textContent=isEn?'⚠️ Blocked — Open Settings':'⚠️ مرفوضة — افتح الإعدادات';
      pb.className='btn btn-g sm'
    }
  }
  else{
    el.className='push-status partial';
    i.textContent='🔔';
    t.textContent=isEn?'Tap Enable Alerts for sound, notifications & background guard':'اضغط «تفعيل التنبيهات والصوت» لضمان وصول الجرس';
    if(pb){
      pb.textContent=isEn?'🔔 Enable Alerts & Sound':'🔔 تفعيل التنبيهات والصوت';
      pb.className='btn btn-p sm'
    }
  }
  ;
  showReceiptBanner()
}
function showReceiptBanner(){
  const b=$('receiptBanner');
  if(!b)return;
  const list=DoneReceipt.loadAll();
  if(!list.length){
    b.style.display='none';
    return
  }
  const d=list[0];
  $('rcTitle').textContent=list.length>1?`🧾 طلباتك المستلمة اليوم (${list.length})`:`🧾 آخر طلب لك اليوم: #${d.num}`;
  $('rcSub').textContent=`${d.storeName}${d.note?' • '+d.note:''} • تم الاستلام ${fmtTime(d.doneAt)}`;
  const rc=$('rcList');
  if(rc){
    rc.innerHTML=list.length>1?list.map((x,i)=>`<button type="button" class="note-chip" style="background:rgba(16,185,129,.2);border-color:rgba(16,185,129,.45);color:#ecfdf5" onclick="openDoneReceipt(${i})">#${x.num} · ${fmtTime(x.doneAt)}</button>`).join(''):''
  }
  b.style.display='block'
}
function openDoneReceipt(idx){
  const list=DoneReceipt.loadAll();
  const d=list[idx||0]||list[0];
  if(!d)return;
  $('rcModalStore').textContent=d.storeName||'المحل';
  $('rcModalNum').textContent='#'+d.num;
  const n=$('rcModalNote');
  if(d.note){
    n.textContent='📝 '+d.note;
    n.style.display='block'
  } else{
    n.style.display='none'
  }
  $('rcModalTime').textContent='تم الاستلام الساعة '+fmtTime(d.doneAt);
  $('receiptModal').classList.add('on')
}
function closeDoneReceipt(){
  const m=$('receiptModal');
  if(m)m.classList.remove('on')
}
function clearDoneReceipt(){
  DoneReceipt.clear();
  showReceiptBanner();
  toast('تم مسح الإيصال')
}
async function enablePush(){
  const hasNotif=(typeof Notification!=='undefined'&&!!Notification);
  let permPromise=null;
  if(hasNotif&&Notification.permission==='default'){
    try{
      permPromise=Notification.requestPermission()
    } catch(_){
    }
  }
  unlockMedia(true);
  if(getBgKeepAliveMode()==='always')startBgKeepAlive();
  else{
    primeKeepAlive();
    pauseKeepAliveSoft()
  }
  if(State.role==='customer')requestWakeLock();
  if(!hasNotif){
    if(isIosDevice()&&!isStandalone()){
      toast('🍎 أضف التطبيق للشاشة الرئيسية لتفعيل إشعارات آبل');
      setTimeout(()=>openInstallHelp(),400)
    }
    else{
      toast('✅ تم تفعيل الصوت وحماية الخلفية')
    }
    updatePushStatus();
    return;
  }
  const p=Notification.permission;
  if(p==='granted'){
    toast('✅ تم تفعيل الصوت والإشعارات');
    pushN('🔔 التنبيه جاهز!',`سيصلك إشعار وصوت الجرس عند جهوزية طلب #${State.customer.num}`,myOrderLink(),'jarres-test-'+Date.now());
    subscribeWebPush();
    updatePushStatus();
    return
  }
  if(p==='denied'){
    toast('⚠️ الإشعارات مرفوضة في المتصفح — اضغط أيقونة القفل/الإعدادات بجانب الرابط ثم فعّل الإشعارات');
    updatePushStatus();
    return
  }
  try{
    const r=permPromise?await permPromise:await Notification.requestPermission();
    if(r==='granted'){
      unlockMedia(true);
      if(getBgKeepAliveMode()==='always')startBgKeepAlive();
      else{
        primeKeepAlive();
        pauseKeepAliveSoft()
      }
      toast('✅ تم تفعيل الصوت والإشعارات');
      pushN('🔔 تم التفعيل!',`سيصلك تنبيه جرس حين يجهز طلب #${State.customer.num}`,myOrderLink(),'jarres-test-'+Date.now());
      subscribeWebPush();
      setTimeout(()=>playCustomerAlert(),450)
    }
    else{
      toast('💡 التنبيه الصوتي مفعّل داخل الصفحة')
    }
  } catch(e){
    toast('💡 التنبيه الصوتي مفعّل داخل الصفحة')
  }
  updatePushStatus();
}
function pushN(title,body,url,tag,extra){
  if(typeof Notification==='undefined'||!Notification||Notification.permission!=='granted')return;
  const t=tag||('jarres-'+Date.now());
  const ex=extra||{
  };
  let iconUrl='./icon-192.png',badgeUrl='./badge-96.png?v=8';
  try{
    iconUrl=new URL('./icon-192.png',location.href).href;
    badgeUrl=new URL('./badge-96.png?v=8',location.href).href
  } catch(_){
  }
  const data={
    url:url||location.href,orderNum:ex.orderNum||null,storeId:ex.storeId||null
  };
  const ua=(typeof navigator!=='undefined'&&navigator.userAgent)||'';
  const isApple=/iPad|iPhone|iPod/.test(ua)||(/Safari/.test(ua)&&!/Chrome|Chromium|Edg|Android/.test(ua));
  const safariOpts={
    body,icon:iconUrl,tag:t,data
  };
  const fullOpts={
    body,icon:iconUrl,badge:badgeUrl,tag:t,renotify:true,requireInteraction:true,silent:false,vibrate:CUSTOMER_VIBRATION,data
  };
  if(Array.isArray(ex.actions)&&ex.actions.length)fullOpts.actions=ex.actions;
  const minimal={
    body,tag:t,data
  };
  const primaryOpts=isApple?safariOpts:fullOpts;
  function native(){
    try{
      const n=new Notification(title,isApple?{
        body,icon:iconUrl,tag:t
      }
      :safariOpts);
      n.onclick=()=>{
        try{
          window.focus();
          if(data.url&&location.href!==data.url)location.href=data.url
        } catch(_){
        }
        n.close()
      };
      return true;
    } catch(_){
      try{
        const n2=new Notification(title,minimal);
        n2.onclick=()=>{
          try{
            window.focus()
          } catch(_){
          }
          n2.close()
        };
        return true;
      } catch(__){
      }
    }
    return false;
  }
  function viaController(){
    try{
      if(navigator.serviceWorker&&navigator.serviceWorker.controller){
        navigator.serviceWorker.controller.postMessage({
          type:'notify',title,body,icon:iconUrl,badge:badgeUrl,tag:t,url:data.url,
          vibrate:isApple?undefined:CUSTOMER_VIBRATION,
          actions:isApple?undefined:ex.actions,
          orderNum:data.orderNum,storeId:data.storeId
        });
        return true;
      }
    } catch(_){
    }
    return false;
  }
  let swReady=null;
  try{
    swReady=navigator.serviceWorker&&navigator.serviceWorker.ready
  } catch(_){
  }
  if(swReady){
    try{
      Promise.race([swReady,new Promise((_,rej)=>setTimeout(()=>rej('sw-timeout'),1200))]).then(reg=>{
        if(reg&&reg.showNotification){
          reg.showNotification(title,primaryOpts)
          .catch(()=>reg.showNotification(title,safariOpts))
          .catch(()=>reg.showNotification(title,minimal))
          .catch(()=>{
            if(!viaController())native()
          });
        } else{
          if(!viaController())native();
        }
      }).catch(()=>{
        if(!viaController())native()
      });
    } catch(_){
      if(!viaController())native()
    }
  } else{
    if(!viaController())native();
  }
}
function isStandalone(){
  try{
    return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: minimal-ui)').matches||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: window-controls-overlay)').matches||window.navigator.standalone===true
  } catch(_){
    return window.navigator.standalone===true
  }
}
function updateInstallBtn(){
  const el=$('ibar');
  const sa=isStandalone();
  document.body.classList.toggle('pwa',sa);
  const cb=$('custInstallBtn');
  if(cb)cb.style.display=sa?'none':'';
  if(!el)return;
  const hide=sa||State.role==='tv';
  el.classList.toggle('hide',hide)
}
let explicitHomeNav=false;
function route(){
  setTimeout(()=>{
    if(typeof getAppLang==='function'&&getAppLang()==='en')_translateDomTree(true)
  },60);
  if(window.jarresSyncManifest)window.jarresSyncManifest();
  let h=location.hash;
  if(!h&&location.search){
    try{
      const sp=new URLSearchParams(location.search);
      const qc=sp.get('c');
      const qk=sp.get('kitchen');
      const qct=sp.get('counter');
      if(qc){
        h='#c/'+qc+(sp.get('store')?'?store='+encodeURIComponent(sp.get('store')):'')
      }
      else if(qk){
        h='#kitchen/'+qk+(sp.get('store')?'?store='+encodeURIComponent(sp.get('store')):'')
      }
      else if(qct){
        h='#counter/'+qct+(sp.get('store')?'?store='+encodeURIComponent(sp.get('store')):'')
      }
    } catch(_){
    }
  }
  if(h.startsWith('#kitchen/'))enterKitchen(h);
  else if(h.startsWith('#counter/'))enterCounter(h);
  else if(h.startsWith('#tv/'))enterTV(h);
  else if(h.startsWith('#k/'))enterKiosk(h);
  else if(h.startsWith('#c/')){
    enterCustomer(h);
    try{
      const _sp=new URLSearchParams(location.search);
      if(_sp.get('ack')==='1'&&State.role==='customer'&&State.customer.num&&!State.customer.done){
        setTimeout(()=>{
          if(State.role==='customer'&&!State.customer.done)customerDone(true)
        },250);
      }
    } catch(_){
    }
  }
  else if(h==='#m')enterMerchant();
  else if(h==='#tv'){
    State.role=null;
    stopTimers();
    hideAll();
    show('v-tvcode');
    document.body.classList.remove('cust');
    releaseWakeLock();
    updateInstallBtn()
  }
  else enterHome()
}
function hideAll(){
  const ids=['v-home','v-tvcode','v-merchant','v-kiosk','v-cust','view-tv'];
  ids.forEach(id=>{
    const el=$(id);
    if(el){
      el.classList.remove('on');
      el.style.display='none'
    }
  });
  $$('.view').forEach(v=>{
    v.classList.remove('on');
    v.style.display='none'
  });
  if(State.role!=='merchant'){
    document.body.classList.remove('kitchen');
    document.body.classList.remove('kitchen-locked');
    kitchenLocked=false;
  }
  const ov=$('ov');
  if(ov)ov.classList.remove('on');
  const tvu=$('tvunlock');
  if(tvu)tvu.style.display='none';
  const tvo=$('tvOffline');
  if(tvo)tvo.style.display='none';
  setSoundHintVisible(false)
}
function enterHome(){
  const wasExplicit=explicitHomeNav;
  const paintHome=()=>{
    if(State.role&&!wasExplicit)return;
    explicitHomeNav=false;
    State.role=null;
    stopTimers();
    show('v-home');
    if(window.jarresSyncManifest)window.jarresSyncManifest();
    document.body.classList.remove('cust');
    showReturnBanner();
    releaseWakeLock();
    updateInstallBtn()
  };
  if(isStandalone()&&!wasExplicit&&!pwaAutoRouted){
    markPwaAutoRouted();
    const l=LastOrder.load();
    if(l&&l.num&&l.storeId){
      returnToLastOrder();
      return
    }
    hideAll();
    let settled=false;
    const fallbackTimer=setTimeout(()=>{
      if(!settled&&!State.role){
        settled=true;
        paintHome()
      }
    },900);
    SharedRoute.load().then(d=>{
      if(settled)return;
      settled=true;
      clearTimeout(fallbackTimer);
      if(d&&d.hash&&!State.role&&isStandalone()&&!explicitHomeNav&&!(d.hash.startsWith('#k/')&&lsGet('jr3:store',null))){
        if(d.num&&d.storeId)LastOrder.save(d.num,d.storeId,d.storeName);
        location.hash=d.hash;
        route();
        return;
      }
      paintHome();
    }).catch(()=>{
      if(!settled){
        settled=true;
        clearTimeout(fallbackTimer);
        paintHome()
      }
    });
    return;
  } else if(!LastOrder.load()){
    SharedRoute.load().then(d=>{
      if(d&&d.num&&d.storeId&&!State.role){
        LastOrder.save(d.num,d.storeId,d.storeName);
        showReturnBanner()
      }
    })
  }
  paintHome();
}
function enterMerchant(){
  State.role='merchant';
  try{
    if(window.JarresAnalytics)JarresAnalytics.track('merchant');
  } catch(_){
  }
  stopTimers();
  show('v-merchant');
  document.body.classList.remove('cust');
  releaseWakeLock();
  updateInstallBtn();
  try{
    if(typeof applyBrandTheme==='function')applyBrandTheme(getBrandConfig())
  } catch(_){
  }
  merchantSoundOn=lsGet('jr3:mSound','1')!=='0';
  setTimeout(updateMerchantSoundBtn,80);
  const s=lsGet('jr3:store',null);
  if(s){
    try{
      const o=JSON.parse(s);
      State.storeId=o.id;
      State.storeName=o.name;
      Persist.load(o.id);
      Transport.subscribe();
      openDash();
      startHeartbeat();
      requestWakeLock()
    } catch(e){
    }
  }
}
async function enterCustomer(h){
  State.role='customer';
  try{
    if(window.JarresAnalytics)JarresAnalytics.track('customer');
  } catch(_){
  }
  const parts=h.split('/');
  if(parts.length<3)return enterHome();
  State.storeId=parts[1];
  const num=parseInt(parts[2].split('?')[0],10);
  if(!num)return enterHome();
  stopTimers();
  State.customer={
    num,note:'',ready:false,done:false,muted:false,retries:0,at:null,readyAt:null,doneAt:null,ahead:null
  };
  State.storeName=decodeURIComponent((h.split('store=')[1]||'').split('&')[0]||'المحل');
  markPwaAutoRouted();
  LastOrder.save(num,State.storeId,State.storeName);
  try{
    const _base=baseAppUrl();
    history.replaceState(null,'',`${_base}?c=${encodeURIComponent(State.storeId)}/${num}&store=${encodeURIComponent(State.storeName)}#c/${encodeURIComponent(State.storeId)}/${num}?store=${encodeURIComponent(State.storeName)}`)
  } catch(_){
  }
  SharedRoute.save(`#c/${State.storeId}/${num}?store=${encodeURIComponent(State.storeName)}`,{
    num,storeId:State.storeId,storeName:State.storeName
  });
  show('v-cust');
  document.body.classList.add('cust');
  $('cstore').textContent=State.storeName;
  $('cnum').textContent=num;
  $('ovnum').textContent=num;
  if($('dnum'))$('dnum').textContent=num;
  if($('custMain'))$('custMain').style.display='flex';
  if($('doneCard'))$('doneCard').style.display='none';
  $('ov').classList.remove('on');
  $('mbox').classList.remove('on');
  $('prow').style.display='none';
  $('pdone').style.display='none';
  $('pmute').style.display='none';
  $('cstat').textContent='⏳ جاري تحضير طلبك…';
  $('cstat').style.color='#475569';
  setCustomerNote('');
  setStep(1);
  drawCustomerQR();
  updateCustomerConnBadge('offline');
  resetCustomerTimes();
  updateCustQueuePill();
  $$('.ring-opt[data-ring]:not(#custVoiceBtn)').forEach(b=>b.classList.toggle('on',b.dataset.ring===custRingStyle));
  updateCustVoiceBtn();
  if($('rateBox'))$('rateBox').innerHTML='<div style="font-size:13px;font-weight:700;color:#475569">كيف كانت تجربتك؟ (اختياري)</div><div class="rate-row"><button class="rate-btn" onclick="sendRating(\'ممتاز 😍\')">😍 ممتاز</button><button class="rate-btn" onclick="sendRating(\'جيد 🙂\')">🙂 جيد</button><button class="rate-btn" onclick="sendRating(\'يحتاج تحسين 😕\')">😕 ملاحظة</button></div>';
  const priorDone=(typeof DoneReceipt!=='undefined'&&DoneReceipt&&typeof DoneReceipt.loadAll==='function')?DoneReceipt.loadAll().find(d=>d&&d.num===num&&d.storeId===State.storeId):null;
  if(priorDone){
    if(priorDone.storeName&&State.storeName==='المحل'){
      State.storeName=priorDone.storeName;
      $('cstore').textContent=priorDone.storeName
    }
    if(priorDone.note)setCustomerNote(priorDone.note);
    if(priorDone.doneAt)setCustomerDoneAt(priorDone.doneAt);
    customerDone(false);
  } else{
    LastOrder.save(num,State.storeId,State.storeName);
  }
  Transport.subscribe();
  Transport.send({
    t:'scan',num
  });
  startCustomerRetry();
  startCustWaitTicker();
  updatePushStatus();
  updateInstallBtn();
  setSoundHintVisible(!mediaUnlocked);
  await requestWakeLock();
}
function enterTV(h){
  State.role='tv';
  try{
    if(window.JarresAnalytics)JarresAnalytics.track('tv');
  } catch(_){
  }
  stopTimers();
  State.storeId=h.split('/')[1].split('?')[0];
  State.storeName=decodeURIComponent((h.split('store=')[1]||'').split('&')[0]||'المحل');
  State.tv={
    waiting:[],ready:[],current:null,ticker:'',notes:{
    }
  };
  $('tvstore').textContent=State.storeName;
  show('view-tv');
  const _tvu=$('tvunlock');
  if(_tvu)_tvu.style.display='flex';
  document.body.classList.remove('cust');
  applyTvTheme();
  Transport.subscribe();
  Transport.send({
    t:'tvhi'
  });
  startClock();
  renderTV();
  Transport._upd();
  updateInstallBtn();
  clearInterval(tvSyncTimer);
  tvSyncTimer=setInterval(()=>{
    if(State.role==='tv')Transport.send({
      t:'tvhi'
    })
  },15000);
}
function applyTvTheme(){
  const v=$('view-tv'),b=$('tvThemeBtn');
  if(v)v.classList.toggle('light',tvTheme==='light');
  if(b)b.textContent=tvTheme==='light'?'🌙 داكن':'☀️ فاتح'
}
function toggleTvTheme(){
  tvTheme=tvTheme==='dark'?'light':'dark';
  try{
    localStorage.setItem('jr3:tvTheme',tvTheme)
  } catch(_){
  }
  applyTvTheme()
}
function createSession(){
  const name=$('sname').value.trim()||'المحل';
  State.storeName=name;
  State.storeId=generateStoreId();
  lsSet('jr3:store',JSON.stringify({
    id:State.storeId,name
  }));
  Persist.save();
  Transport.subscribe();
  openDash();
  startHeartbeat();
  requestWakeLock();
  if(!lsGet('jr3:guide_seen',null))setTimeout(showGuide,500)
}
function generateStoreId(){
  try{
    if(typeof crypto!=='undefined'&&crypto&&typeof crypto.getRandomValues==='function'){
      const a=new Uint8Array(12);
      crypto.getRandomValues(a);
      return Array.from(a,b=>b.toString(36)).join('').slice(0,16).toLowerCase();
    }
  } catch(_){
  }
  return (Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2)).slice(0,16).toLowerCase();
}
function updateMerchantHeader(){
  const sub=$('mStoreSub');
  if(sub){
    if(State.storeName){
      sub.textContent=State.storeName;
      sub.style.display='block'
    } else{
      sub.style.display='none'
    }
  }
}
function updateQuickBtn(){
  const q=$('quickNum'),b=$('quickAddBtn');
  if(q&&document.activeElement!==q)q.value=State.seq+1;
  const n=(q&&parseInt(q.value,10))||(State.seq+1);
  if(b)b.textContent=`＋ طلب سريع #${n}`
}
function syncQuickNumInput(v){
  const n=parseInt(v,10)||(State.seq+1),b=$('quickAddBtn');
  if(b)b.textContent=`＋ طلب سريع #${n}`
}
function setQuickNote(t){
  const el=$('quickNote');
  if(!el)return;
  el.value=(el.value.trim()===t)?'':t;
  el.focus()
}
function setNewNote(t){
  const el=$('newNote');
  if(!el)return;
  el.value=(el.value.trim()===t)?'':t;
  el.focus()
}
function setEstWait(m){
  State.estWait=m;
  Persist.save();
  updateEstWaitUI();
  Transport.send({
    t:'est_wait',estWait:m
  });
  Transport.announce();
  toast(m?`⏱️ تم تحديد الانتظار التقديري: ${m} دقيقة`:'⏱️ الانتظار التقديري: تلقائي')
}
function updateEstWaitUI(){
  $$('.est-pill').forEach(b=>b.classList.toggle('on',parseInt(b.dataset.est,10)===(State.estWait||0)))
}
function toggleKitchenMode(){
  if(kitchenLocked)return toast(getAppLang()==='en'?'Kitchen view is locked':'وضع شاشة المطبخ مقيد');
  kitchenMode=!kitchenMode;
  try{
    localStorage.setItem('jr3:kitchen',kitchenMode?'1':'0')
  } catch(_){
  }
  document.body.classList.toggle('kitchen',kitchenMode);
  document.body.classList.toggle('kitchen-locked',kitchenLocked);
  if(typeof renderNotePresetChips==='function')renderNotePresetChips();
  const b=$('kitchenBtn');
  if(b)b.classList.toggle('on',kitchenMode);
  if(kitchenMode)setFilter('all');
  renderOrders();
  toast(kitchenMode?'👨‍🍳 تم تفعيل وضع شاشة المطبخ':'🏪 تم الرجوع للوضع الكامل')
}
function openNoteModal(num){
  const o=State.orders.find(x=>x.num===num);
  if(!o)return;
  editingNoteNum=num;
  $('noteModalNum').textContent='#'+num;
  $('noteModalInp').value=o.note||'';
  $('noteModal').classList.add('on');
  setTimeout(()=>$('noteModalInp').focus(),60)
}
function closeNoteModal(){
  const m=$('noteModal');
  if(m)m.classList.remove('on');
  editingNoteNum=null
}
function saveOrderNote(){
  if(editingNoteNum===null)return;
  const o=State.orders.find(x=>x.num===editingNoteNum);
  if(!o){
    closeNoteModal();
    return
  }
  const note=$('noteModalInp').value.trim();
  o.note=note;
  Persist.save();
  Transport.send({
    t:'note_upd',num:o.num,note
  });
  renderOrders();
  closeNoteModal();
  toast('💾 تم تحديث الملاحظة')
}
function restoreFromHist(num){
  if(State.orders.find(x=>x.num===num)){
    toast('الرقم موجود حالياً بالطلبات');
    return
  }
  const idx=State.history.findIndex(x=>x.num===num);
  if(idx===-1)return;
  const h=State.history.splice(idx,1)[0];
  const ord={
    num:h.num,note:h.note||'',status:'ready',connected:true,msg:'',qrOpen:false,at:h.at||Date.now(),readyAt:h.readyAt||Date.now()
  };
  State.orders.unshift(ord);
  Persist.save();
  Transport.send({
    t:'restore',num:ord.num,order:ord
  });
  Transport.announce();
  renderOrders();
  renderHist();
  toast(`↩️ تم استرجاع الطلب #${ord.num}`)
}
function updateCustQueuePill(){
  const p=$('custQueuePill');
  if(!p)return;
  if(State.role!=='customer'||State.customer.ready||State.customer.done){
    p.style.display='none';
    return
  }
  const parts=[];
  if(typeof State.customer.ahead==='number'){
    parts.push(State.customer.ahead===0?'🔥 طلبك التالي في التحضير!':`⏳ قبلك ${State.customer.ahead} ${State.customer.ahead===1?'طلب':State.customer.ahead<=10?'طلبات':'طلب'}`)
  }
  const etaMins=State.estWait>0?State.estWait:(State.customer&&State.customer.autoEta>0?State.customer.autoEta:0);
  if(etaMins>0){
    parts.push(`⏱️ التقديري ~${etaMins} د`)
  }
  if(!parts.length){
    p.style.display='none';
    return
  }
  p.innerHTML=parts.join(' <span style="opacity:.4">|</span> ');
  p.style.display='inline-flex'
}
function openDash(){
  $('m-setup').style.display='none';
  $('m-dash').style.display='block';
  $('sname').value=State.storeName;
  $('codeTxt').textContent=State.storeId;
  $('nextnum').value=State.seq+1;
  document.body.classList.toggle('kitchen',kitchenMode);
  const kb=$('kitchenBtn');
  if(kb)kb.classList.toggle('on',kitchenMode);
  updateEstWaitUI();
  updateAutoRemindBtn();
  updateAutoDailyResetBtn();
  checkAutoDailyReset();
  updateMerchantHeader();
  updateQuickBtn();
  renderOrders();
  renderHist();
  startWaitTicker();
  if(State.orders.length)requestWakeLock()
}
function startHeartbeat(){
  clearInterval(heartbeatTimer);
  heartbeatTimer=setInterval(()=>{
    if(State.role==='merchant'&&State.storeId)Transport.announce()
  },15000)
}
function waitMins(o){
  return Math.max(0,Math.floor((Date.now()-(o.at||Date.now()))/60000))
}
function updateWaitBadges(){
  State.orders.forEach(o=>{
    const w=$('wt'+o.num);
    if(w)w.textContent='⏱ '+waitMins(o)+' د';
    const l=$('late'+o.num);
    if(l)l.style.display=(Date.now()-o.at>600000)?'inline-flex':'none'
  })
}
function checkAutoReminds(){
  if(!autoRemindMins||State.role!=='merchant')return;
  const now=Date.now(),ms=autoRemindMins*60000;
  State.orders.forEach(o=>{
    if(o.status!=='ready')return;
    const cnt=o.autoRemindCount||0;
    if(cnt>=3)return;
    const ref=o.lastAutoRemindAt||o.readyAt||o.at||now;
    if(now-ref>=ms){
      o.lastAutoRemindAt=now;
      o.autoRemindCount=cnt+1;
      Persist.save();
      Transport.send({
        t:'remind',num:o.num
      });
      toast(`🔁 نداء تلقائي للطلب #${o.num}`)
    }
  })
}
function startWaitTicker(){
  clearInterval(waitTickTimer);
  waitTickTimer=setInterval(()=>{
    if(State.role==='merchant'){
      updateWaitBadges();
      checkAutoReminds();
      checkAutoDailyReset()
    }
  },15000)
}
function switchTab(t){
  $$('.tab').forEach(el=>el.classList.toggle('on',el.dataset.tab===t));
  ['orders','new','history'].forEach(k=>$('tab-'+k).style.display=k===t?'block':'none');
  if(t==='orders')renderOrders();
  if(t==='history')renderHist()
}
function setFilter(f){
  currentFilter=f;
  $$('.filt').forEach(el=>el.classList.toggle('on',el.dataset.f===f));
  renderOrders()
}
function handleSearch(){
  searchQ=$('search').value.trim().toLowerCase();
  $('searchClear').classList.toggle('show',!!searchQ);
  renderOrders()
}
function clearSearch(){
  $('search').value='';
  searchQ='';
  $('searchClear').classList.remove('show');
  $('searchResults').classList.remove('show');
  renderOrders()
}
function buildSearchResults(){
  const el=$('searchResults');
  if(!searchQ){
    el.classList.remove('show');
    return
  }
  const res=[];
  State.orders.forEach(o=>{
    const hay=('#'+o.num+' '+(o.note||'')+' '+(o.msg||'')+' '+o.status+' '+fmtDate(o.at)).toLowerCase();
    if(hay.indexOf(searchQ)>=0)res.push({
      ...o,source:'active'
    })
  });
  State.history.slice(0,100).forEach(o=>{
    const hay=('#'+o.num+' '+(o.note||'')+' '+(o.via||'')+' '+fmtDate(o.at)+' '+fmtDate(o.doneAt)).toLowerCase();
    if(hay.indexOf(searchQ)>=0)res.push({
      ...o,source:'history'
    })
  });
  if(!res.length){
    el.innerHTML=`<div style="text-align:center;color:var(--muted);padding:14px;font-size:13px">لا توجد نتائج لـ "${esc(searchQ)}"</div>`;
    el.classList.add('show');
    return
  }
  el.innerHTML=`<h4>🔍 ${res.length} نتيجة بحث</h4>`+res.slice(0,10).map(r=>{
    const isDone=r.source==='history';
    const st=isDone?`✅ منتهي — ${(r.via||'غير معروف')}`:(r.status==='ready'?'✅ جاهز':(r.connected?'🟢 متصل':'⏳ بانتظار'));
    const btn=isDone?`<span class="mini-b done">${fmtDate(r.doneAt)}</span>`:(r.status==='ready'?`<button class="btn btn-g sm" onclick="completeOrder(${r.num},'التاجر',true);handleSearch()">⏹ تسليم</button>`:`<button class="btn btn-ok sm" onclick="markReady(${r.num});handleSearch()">✅ جاهز</button>`);
    return`<div class="sr-item"><div class="sr-info"><span class="sr-num">#${r.num}</span>${r.note?` <span class="onote" style="margin:0">${
        esc(r.note)
      }</span>`:''}<div class="sr-status">${st}${r.msg?' — '+esc(r.msg):''} · ${fmtDate(r.at)}</div></div>${btn}</div>`
  }).join('');
  el.classList.add('show')
}
function orderMatches(o){
  if(currentFilter==='wait'&&(o.status!=='wait'||o.connected))return false;
  if(currentFilter==='conn'&&!(o.status==='wait'&&o.connected))return false;
  if(currentFilter==='ready'&&o.status!=='ready')return false;
  if(searchQ){
    const hay=('#'+o.num+' '+(o.note||'')+' '+o.status+' '+(o.connected?'متصل':'')+' '+(o.msg||'')+' '+fmtDate(o.at)).toLowerCase();
    if(hay.indexOf(searchQ)===-1)return false
  }
  return true
}
function calcAvgPrep(){
  const todayKey=getDateKey(Date.now());
  const times=State.history.filter(o=>getDateKey(o.doneAt||o.at)===todayKey&&o.readyAt&&o.at&&o.readyAt>=o.at).map(o=>(o.readyAt-o.at)/60000);
  if(!times.length)return'—';
  const avg=Math.round(times.reduce((a,b)=>a+b,0)/times.length);
  return avg+' د'
}
function renderOrders(){
  if(typeof getAppLang==='function'&&getAppLang()==='en'&&typeof setTimeout==='function')setTimeout(()=>_translateDomTree(true),20);
  const drafts={
  };
  $$('input[id^="mi"]').forEach(el=>{
    drafts[el.id]=el.value
  });
  const active=State.orders.filter(o=>o.status!=='done');
  const wait=active.filter(o=>o.status==='wait'&&!o.connected).length;
  const conn=active.filter(o=>o.status==='wait'&&o.connected).length;
  const ready=active.filter(o=>o.status==='ready').length;
  const late=active.filter(o=>o.status==='wait'&&(Date.now()-o.at>600000)).length;
  const avgPrep=calcAvgPrep();
  $('f-all').textContent=active.length;
  $('f-wait').textContent=wait;
  $('f-conn').textContent=conn;
  $('f-ready').textContent=ready;
  $('stats').innerHTML=`<div class="stat-card"><b>${
    active.length
  }</b><span>نشطة</span></div><div class="stat-card"><b style="color:#60a5fa">${conn}</b><span>متصلون</span></div><div class="stat-card"><b style="color:#34d399">${
    ready
  }</b><span>جاهزون</span></div><div class="stat-card"><b style="color:#f87171">${late}</b><span>متأخرة</span></div><div class="stat-card"><b style="color:#fbbf24">${
    avgPrep
  }</b><span>متوسط التحضير</span></div><div class="stat-card"><b style="color:var(--muted)">${State.history.length}</b><span>منتهية</span></div>`;
  const filtered=active.filter(orderMatches);
  if(!filtered.length){
    $('olist').innerHTML='<div class="empty"><div class="big">🔍</div>'+(searchQ?'لا نتائج في الطلبات النشطة':(active.length?'لا طلبات بهذه الحالة':'لا طلبات نشطة — اضغط «＋ طلب سريع» للبدء'))+'</div>'
  }
  else{
    $('olist').innerHTML=filtered.map(cardHTML).join('');
    filtered.forEach(o=>{
      if(o.qrOpen)drawQR(o.num)
    })
  }
  Object.keys(drafts).forEach(id=>{
    const el=$(id);
    if(el&&!el.matches(':focus'))el.value=drafts[id]
  });
  updateQuickBtn();
  buildSearchResults();
  updateWaitBadges();
  if(State.role==='merchant'){
    if(active.length>0&&!wakeLock)requestWakeLock();
    else if(active.length===0&&wakeLock)releaseWakeLock()
  }
}
function cardHTML(o){
  const cls=o.status==='ready'?'ready':(o.connected?'conn':'');
  const lbl=o.status==='ready'?'✅ جاهز':(o.connected?'🟢 متصل':'⏳ بانتظار');
  const mins=waitMins(o);
  const late=(Date.now()-o.at>600000);
  return`<div class="ocard ${cls}"><div class="ohead"><span class="onum">#${
    o.num
  }</span><span class="mini-b ${cls||'wait'}">${lbl}</span></div>${o.note?`<div class="onote" style="cursor:pointer" onclick="openNoteModal(${o.num})" title="تعديل الملاحظة">🏷️ ${esc(o.note)} ✏️</div><div style="margin-bottom:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button type="button" class="note-chip" style="font-size:11px;padding:3px 9px" onclick="openPayModal(${o.num})">💳 دفع</button>${_buildCustPhoneChipsHtml(o)}${(o.pay&&o.pay.status==='unpaid')?`<span class="mini-b ${o.pay.pingAt?'late':'wait'}">${o.pay.pingAt?(_isInStorePayMethod(o.pay.method)?'💵 طلب تأكيد الدفع':'💸 أبلغ بالتحويل — تأكد'):(o.pay.method==='شبكة (POS) في المحل'?'💳 شبكة بالمحل':o.pay.method==='كاش عند الاستلام'?'💵 كاش بالاستلام':'⏳ غير مدفوع')}${o.pay.amount?' · '+esc(o.pay.amount)+' ر.س':''}</span>`:(o.pay&&o.pay.status==='paid')?`<span class="mini-b ok">✅ مدفوع${o.pay.amount?' · '+esc(o.pay.amount)+' ر.س':''}</span>`:''}</div>`:`<div style="margin-bottom:6px;display:flex;gap:6px;flex-wrap:wrap;align-items:center"><button type="button" class="note-chip" style="font-size:11px;padding:3px 9px" onclick="openNoteModal(${o.num})">＋ إضافة ملاحظة</button><button type="button" class="note-chip" style="font-size:11px;padding:3px 9px" onclick="openPayModal(${o.num})">💳 دفع</button>${_buildCustPhoneChipsHtml(o)}${(o.pay&&o.pay.status==='unpaid')?`<span class="mini-b ${o.pay.pingAt?'late':'wait'}">${o.pay.pingAt?(_isInStorePayMethod(o.pay.method)?'💵 طلب تأكيد الدفع':'💸 أبلغ بالتحويل — تأكد'):(o.pay.method==='شبكة (POS) في المحل'?'💳 شبكة بالمحل':o.pay.method==='كاش عند الاستلام'?'💵 كاش بالاستلام':'⏳ غير مدفوع')}${o.pay.amount?' · '+esc(o.pay.amount)+' ر.س':''}</span>`:(o.pay&&o.pay.status==='paid')?`<span class="mini-b ok">✅ مدفوع${o.pay.amount?' · '+esc(o.pay.amount)+' ر.س':''}</span>`:''}</div>`}<div style="font-size:11px;color:var(--muted);margin-bottom:10px">📅 ${fmtDate(o.at)} <span class="mini-b wait" id="wt${o.num}" style="margin-right:6px">⏱ ${mins} د</span><span class="mini-b late" id="late${o.num}" style="margin-right:6px;display:${late?'inline-flex':'none'}">متأخر</span></div>${o.qrOpen?`<div class="qrbox"><img class="qrimg" id="qi${o.num}" alt="QR #${o.num}"><div class="u" id="qu${o.num}"></div><div class="row" style="margin-top:8px"><button class="btn btn-l sm" onclick="dlQR(${o.num})">⬇️ حفظ</button><button class="btn btn-l sm" onclick="printThermalOrderTicket(${o.num})">🧾 طباعة</button><button class="btn btn-l sm" onclick="openCustomerTab(${o.num})">👤 فتح كعميل</button></div></div>`:''}<div class="oactions"><button class="btn btn-g sm" onclick="toggleQR(${o.num})">🔳 ${o.qrOpen?'إخفاء':'عرض'}</button>${o.status==='wait'?`<button class="btn btn-ok sm" onclick="markReady(${o.num})">✅ جاهز</button>`:`<div style="display:flex;gap:5px"><button class="btn btn-p sm" onclick="remindOrder(${o.num})" title="إعادة نداء">🔔 نداء</button><button class="btn btn-w sm" onclick="undoReady(${o.num})" title="تراجع إلى قيد التحضير">↩️</button><button class="btn btn-g sm" onclick="completeOrder(${o.num},'التاجر',true)">⏹ تسليم</button></div>`}<button class="btn btn-g sm" style="grid-column:1/-1;color:#ef4444" onclick="cancelOrder(${
    o.num
  })">✖ إلغاء</button></div>${o.custMsg?`<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(249,115,22,.14);border:1px solid rgba(249,115,22,.4);font-size:12px;color:#fed7aa">📩 <b>رسالة من العميل:</b> ${esc(o.custMsg)}</div>`:""}<div class="row" style="margin-top:8px"><input class="inp sm" id="mi${
    o.num
  }" placeholder="رسالة للعميل…" value="${
    esc(o.msg)
  }"><button class="btn btn-p sm" style="flex:0 0 auto;padding:10px 16px" onclick="sendMsg(${
    o.num
  })">إرسال</button></div><div class="row" style="margin-top:6px;gap:6px"><button class="btn btn-g sm" style="font-size:12px;padding:8px" onclick="quickMsg(${
    o.num
  },'دقيقتين و يجهز')">دقيقتين و يجهز</button><button class="btn btn-g sm" style="font-size:12px;padding:8px" onclick="quickMsg(${
    o.num
  },'تفضل للكاونتر')">تفضل للكاونتر</button><button class="btn btn-g sm" style="font-size:12px;padding:8px" onclick="quickMsg(${
    o.num
  },'نراجعك عند الكاشير')">نراجعك عند الكاشير</button></div><div class="row" style="margin-top:6px;gap:6px"><button class="btn btn-g sm" style="font-size:12px;padding:7px" onclick="quickMsg(${o.num},'الكاونتر الجانبي')">الكاونتر الجانبي</button><button class="btn btn-g sm" style="font-size:12px;padding:7px" onclick="quickMsg(${o.num},'باقي دقيقة واحدة')">باقي دقيقة</button><button class="btn btn-ok sm" style="font-size:12px;padding:7px" onclick="shareOrderWhatsApp(${o.num})">📲 واتساب</button><button class="btn btn-g sm" style="font-size:12px;padding:7px" onclick="printThermalOrderTicket(${o.num})">🧾 طباعة</button></div></div>`
}
function createOrder(fromTab){
  const raw=fromTab?$('nextnum').value:$('quickNum').value;
  const parsed=parseInt(raw,10);
  const n=(parsed>0)?parsed:(State.seq+1);
  if(!State.orders.find(o=>o.num===n)){
    try{
      if(window.JarresAnalytics)JarresAnalytics.track('order_create');
    } catch(_){
    }
  }
  if(State.orders.find(o=>o.num===n)){
    toast('الرقم مستخدم');
    return false
  }
  const note=(fromTab?$('newNote').value:$('quickNote').value).trim();
  State.seq=Math.max(State.seq,n);
  const ord={
    num:n,note,status:'wait',connected:false,msg:'',qrOpen:true,at:Date.now()
  };
  State.orders.unshift(ord);
  $('nextnum').value=State.seq+1;
  if($('quickNum'))$('quickNum').value=State.seq+1;
  if(fromTab)$('newNote').value='';
  else $('quickNote').value='';
  Persist.save();
  Transport.send({
    t:'new',num:n,note,order:ord
  });
  renderOrders();
  toast(`تم إنشاء الطلب #${n} ✅`);
  return true
}
function createQuickOrder(){
  createOrder(false)
}
function markReady(num){
  const o=State.orders.find(x=>x.num===num);
  if(!o||o.status!=='wait')return;
  o.status='ready';
  o.readyAt=Date.now();
  try{
    if(window.JarresAnalytics)JarresAnalytics.track('order_ready');
  } catch(_){
  }
  Persist.save();
  Transport.send({
    t:'ready',num
  });
  setTimeout(()=>Transport.send({
    t:'ready',num
  }),300);
  if(typeof sendWebPushReady==='function')sendWebPushReady(num,o.note||'');
  if(typeof JarresIntegrations!=='undefined'&&JarresIntegrations.fireOrderReady)JarresIntegrations.fireOrderReady(o);
  renderOrders();
  toast(`✅ تم تنبيه العميل #${num}`)
}
function undoReady(num){
  const o=State.orders.find(x=>x.num===num);
  if(!o||o.status!=='ready')return;
  o.status='wait';
  delete o.readyAt;
  delete o.autoRemindCount;
  delete o.lastAutoRemindAt;
  Persist.save();
  Transport.send({
    t:'unready',num
  });
  Transport.announce();
  renderOrders();
  toast(`↩️ تم إرجاع الطلب #${num} للتحضير`)
}
function remindOrder(num){
  const o=State.orders.find(x=>x.num===num);
  if(!o||o.status!=='ready')return;
  try{
    if(window.JarresAnalytics)JarresAnalytics.track('order_remind');
  } catch(_){
  }
  Transport.send({
    t:'remind',num
  });
  setTimeout(()=>Transport.send({
    t:'remind',num
  }),300);
  toast(`🔔 تم نداء العميل #${num}`)
}
function cancelOrder(num){
  const o=State.orders.find(x=>x.num===num);
  if(!o)return;
  askConfirm(`⚠️ سيتم إلغاء الطلب #${num} نهائياً بدون تسجيله في السجل.\nهل أنت متأكد؟`,()=>{
    State.orders=State.orders.filter(x=>x!==o);
    Persist.save();
    Transport.send({
      t:'cancel',num
    });
    setTimeout(()=>Transport.send({
      t:'cancel',num
    }),300);
    renderOrders();
    toast(`✖ تم إلغاء الطلب #${num}`)
  })
}
function quickMsg(num,text){
  const el=$('mi'+num);
  if(el)el.value=text;
  sendMsg(num)
}
function sendMsg(num){
  const v=$('mi'+num).value.trim();
  if(!v)return;
  const o=State.orders.find(x=>x.num===num);
  if(!o)return;
  o.msg=v;
  Persist.save();
  Transport.send({
    t:'msg',num,text:v
  });
  toast('تم إرسال الرسالة 💬')
}
function completeOrder(num,via,notify=true){
  const o=State.orders.find(x=>x.num===num);
  if(!o||o.status==='done')return;
  o.status='done';
  o.doneAt=Date.now();
  o.via=via;
  State.history.unshift(o);
  State.orders=State.orders.filter(x=>x!==o);
  Persist.save();
  if(notify){
    Transport.send({
      t:'done',num
    });
    setTimeout(()=>Transport.send({
      t:'done',num
    }),300);
    Transport.announce()
  }
  renderOrders();
  renderHist();
  toast(`انتهى الطلب #${num}`)
}
function renderHist(){
  if(typeof getAppLang==='function'&&getAppLang()==='en'&&typeof setTimeout==='function')setTimeout(()=>_translateDomTree(true),20);
  renderDailySummary();
  if(!State.history.length){
    $('hist').innerHTML='<div class="empty"><div class="big">📜</div>لا سجل بعد</div>';
    return
  }
  const g={
  };
  State.history.forEach(o=>{
    const k=getDateKey(o.doneAt||o.at);
    (g[k]=g[k]||[]).push(o)
  });
  const keys=sortGroupKeys(Object.keys(g));
  $('hist').innerHTML=keys.map(k=>{
    const info=getGroupTitle(k);
    const items=g[k];
    return`<div class="hist-group"><div class="hist-group-title ${
      info.cls
    }"><span class="hg-icon">${info.icon}</span><span>${info.title}</span><span class="hg-count">${items.length} طلب</span></div>${items.map(o=>`<div class="hist-item"><div class="hi-left"><span class="hi-num">#${o.num}</span>${o.note?` <span class="onote" style="margin:0;font-size:10px">${esc(o.note)}</span>`:''}${o.rating?` <span class="mini-b ready" style="font-size:10px">${esc(o.rating)}</span>`:''}<button type="button" class="note-chip" style="margin-right:6px;padding:2px 8px;font-size:11px" onclick="restoreFromHist(${
      o.num
    })">↩️ استرجاع</button><div class="hi-time">⏰ ${fmtTime(o.doneAt||o.at)} · أُنشئ ${fmtTime(o.at)}${o.readyAt?' · جَهَز '+fmtTime(o.readyAt):''}</div></div><div class="hi-right"><span class="hi-via">${esc(o.via||'—')}</span></div></div>`).join('')}</div>`
  }).join('')
}
function toggleQR(num){
  const o=State.orders.find(x=>x.num===num);
  if(!o)return;
  o.qrOpen=!o.qrOpen;
  Persist.save();
  renderOrders()
}
function drawQR(num){
  const u=`${baseAppUrl()}?c=${encodeURIComponent(State.storeId)}/${num}&store=${encodeURIComponent(State.storeName)}`;
  if($('qu'+num))$('qu'+num).textContent=u;
  const img=$('qi'+num);
  if(!img)return;
  if(qrCache[u]){
    img.src=qrCache[u];
    return
  }
  if(typeof QRCode!=='undefined'&&QRCode&&typeof QRCode.toDataURL==='function'){
    QRCode.toDataURL(u,{
      width:400,margin:2
    }).then(d=>{
      qrCache[u]=d;
      img.src=d
    }).catch(()=>{
      img.src='https://api.qrserver.com/v1/create-qr-code/?size=400x400&data='+encodeURIComponent(u)
    })
  } else{
    img.src='https://api.qrserver.com/v1/create-qr-code/?size=400x400&data='+encodeURIComponent(u)
  }
}
function dlBlobOrUrl(src,fname){
  try{
    const a=document.createElement('a');
    a.download=fname;
    a.href=src;
    a.rel='noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast('✅ تم حفظ الباركود')
  } catch(_){
    window.open(src,'_blank','noopener,noreferrer')
  }
}
function dlQR(num){
  const img=$('qi'+num);
  if(!img||!img.src)return toast('الباركود غير جاهز');
  dlBlobOrUrl(img.src,`order-${num}.png`)
}
function printHtmlDoc(docHtml,msg){
  try{
    const w=window.open('','_blank');
    if(w){
      w.document.open();
      w.document.write(docHtml);
      w.document.close();
      toast(msg);
      return
    }
  } catch(_){
  }
  try{
    let fr=$('printFrame');
    if(!fr){
      fr=document.createElement('iframe');
      fr.id='printFrame';
      fr.style.cssText='position:fixed;right:-9999px;bottom:-9999px;width:0;height:0;border:0;visibility:hidden';
      document.body.appendChild(fr)
    }
    const d=fr.contentWindow.document;
    d.open();
    d.write(docHtml);
    d.close();
    setTimeout(()=>{
      try{
        fr.contentWindow.focus();
        fr.contentWindow.print()
      } catch(_){
      }
    },250);
    toast(msg);
  } catch(_){
    toast('تعذر فتح نافذة الطباعة على هذا المتصفح')
  }
}
function printQR(num){
  const img=$('qi'+num);
  if(!img||!img.src)return toast('الباركود غير جاهز');
  const u=$('qu'+num)?$('qu'+num).textContent:'';
  const o=State.orders.find(x=>x.num===num);
  const createdAt=o?fmtDate(o.at):'—';
  const noteHtml=o&&o.note?`<div style="font-size:18px;font-weight:700;color:#ea580c;margin-bottom:8px">🏷️ ${esc(o.note)}</div>`:'';
  const html=`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>${esc(State.storeName)} — طلب #${num}</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Tajawal',Arial,sans-serif;padding:30px;text-align:center;background:#fff;color:#000}.store{font-size:28px;font-weight:900;color:#f97316;margin-bottom:10px}.sub{color:#64748b;font-size:14px;margin-bottom:14px}.num{font-size:72px;font-weight:900;font-family:'Courier New',monospace;color:#0f172a;margin:8px 0}.qr{display:inline-block;border:3px solid #f97316;padding:16px;border-radius:16px;background:#fff}.qr img{width:300px;height:300px;display:block}.meta{margin-top:20px;font-size:13px;color:#475569;line-height:1.8;background:#f8fafc;padding:12px;border-radius:10px}.hint{margin-top:14px;font-size:14px;color:#475569;line-height:1.8}.url{margin-top:10px;font-size:10px;color:#64748b;font-family:monospace;word-break:break-all}@media print{body{padding:10mm}.no-print{display:none}}</style></head><body><div class="store">🔔 ${esc(State.storeName)}</div><div class="sub">طلبك رقم</div><div class="num">#${num}</div>${noteHtml}<div class="qr"><img src="${
    img.src
  }" alt="QR"></div><div class="meta">📅 تاريخ الإنشاء: <b>${esc(createdAt)}</b></div><div class="hint">📱 <b>امسح الباركود بكاميرا جوالك</b><br>ستفتح صفحة طلبك تلقائياً و سيصلك إشعار حين يجهز</div><div class="url">${esc(u)}</div><div style="margin-top:12px;font-size:11px;color:#64748b;direction:ltr">بواسطة جرّس · jarres.starsworld0.com</div><div class="no-print" style="margin-top:30px"><button onclick="window.print()" style="padding:12px 30px;background:#f97316;color:#fff;border:none;border-radius:10px;font-size:16px;font-weight:700;cursor:pointer">🖨️ طباعة الآن</button><button onclick="window.close()" style="padding:12px 30px;background:#e2e8f0;color:#0f172a;border:none;border-radius:10px;font-size:16px;font-weight:700;cursor:pointer;margin-right:10px">إغلاق</button></div></body></html>`;
  printHtmlDoc(html,'✅ فتحنا نافذة الطباعة')
}
function printThermalQR(num){
  const img=$('qi'+num);
  if(!img||!img.src)return toast('الباركود غير جاهز');
  const o=State.orders.find(x=>x.num===num);
  const createdAt=o?fmtDate(o.at):'—';
  const noteHtml=o&&o.note?`<div class="note">${esc(o.note)}</div>`:'';
  const html=`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>إيصال #${num}</title><style>@page{size:80mm auto;margin:2mm}*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;width:72mm;margin:0 auto;padding:6px;text-align:center;color:#000;background:#fff}.store{font-size:18px;font-weight:900;border-bottom:1px dashed #000;padding-bottom:6px;margin-bottom:6px}.num{font-size:48px;font-weight:900;font-family:'Courier New',monospace;line-height:1;margin:6px 0}.note{font-size:14px;font-weight:700;margin-bottom:6px;border:1px solid #000;padding:3px 6px;display:inline-block}.qr img{width:170px;height:170px;display:block;margin:6px auto}.meta{font-size:11px;border-top:1px dashed #000;padding-top:6px;margin-top:6px;line-height:1.6}@media print{.no-print{display:none}}</style></head><body><div class="store">🔔 ${esc(State.storeName)}</div><div style="font-size:12px">رقم طلبك</div><div class="num">#${num}</div>${noteHtml}<div class="qr"><img src="${
    img.src
  }" alt="QR"></div><div class="meta">امسح الباركود بجوالك لمتابعة الطلب<br>${esc(createdAt)}<div style="font-size:9px;margin-top:4px;direction:ltr">بواسطة جرّس · jarres.starsworld0.com</div></div><div class="no-print" style="margin-top:14px"><button onclick="window.print()" style="padding:8px 18px;font-size:14px;font-weight:700;cursor:pointer">🧾 طباعة حرارية</button></div></body></html>`;
  printHtmlDoc(html,'✅ إيصال حراري جاهز')
}
function resetCustomerTimes(){
  $('custTimeCreatedVal').textContent='—';
  $('custTimeReadyVal').textContent='بانتظار…';
  $('custTimeDoneVal').textContent='بانتظار…';
  $('custTimeCreated').className='cust-time-row pending';
  $('custTimeReady').className='cust-time-row pending';
  $('custTimeDone').className='cust-time-row pending';
  $('custWaitCounter').textContent=''
}
function setCustomerNote(note){
  State.customer.note=note||'';
  const el=$('custNote');
  if(el){
    if(note){
      el.textContent='🏷️ '+note;
      el.classList.add('show')
    } else{
      el.textContent='';
      el.classList.remove('show')
    }
  }
}
function updateCustWaitCounter(){
  const el=$('custWaitCounter');
  if(!el||State.role!=='customer')return;
  if(State.customer.done){
    el.textContent='';
    return
  }
  if(State.customer.ready){
    if(State.customer.at&&State.customer.readyAt){
      const m=Math.max(1,Math.round((State.customer.readyAt-State.customer.at)/60000));
      el.textContent=`⚡ جَهَز خلال ${m} دقيقة`;
      el.style.color='#059669'
    } else{
      el.textContent=''
    }
    return
  }
  if(State.customer.at){
    const mins=Math.max(0,Math.floor((Date.now()-State.customer.at)/60000));
    el.textContent=mins===0?'⏱️ تم إرسال الطلب الآن':'⏱️ وقت الانتظار: '+mins+' دقيقة';
    el.style.color='#ea580c'
  }
}
function startCustWaitTicker(){
  clearInterval(custWaitTimer);
  updateCustWaitCounter();
  custWaitTimer=setInterval(updateCustWaitCounter,15000)
}
function setCustomerCreatedAt(ts){
  if(!ts)return;
  State.customer.at=ts;
  $('custTimeCreatedVal').textContent=fmtDate(ts);
  $('custTimeCreated').className='cust-time-row active';
  updateCustWaitCounter()
}
function setCustomerReadyAt(ts){
  if(!ts)return;
  State.customer.readyAt=ts;
  $('custTimeReadyVal').textContent=fmtDate(ts);
  $('custTimeReady').className='cust-time-row done';
  updateCustWaitCounter()
}
function setCustomerDoneAt(ts){
  if(!ts)ts=Date.now();
  State.customer.doneAt=ts;
  $('custTimeDoneVal').textContent=fmtDate(ts);
  $('custTimeDone').className='cust-time-row done';
  updateCustWaitCounter()
}
function sendRating(rating){
  Transport.send({
    t:'rate',num:State.customer.num,rating
  });
  $('rateBox').innerHTML='<div style="color:#059669;font-weight:800;font-size:15px">💛 شكراً لتقييمك! ('+esc(rating)+')</div>';
  toast('✅ تم إرسال التقييم للمحل')
}
function drawCustomerQR(){
  const u=`${baseAppUrl()}?c=${encodeURIComponent(State.storeId)}/${State.customer.num}&store=${encodeURIComponent(State.storeName)}`;
  const img=$('custQrImg');
  if(qrCache[u]){
    img.src=qrCache[u];
    return
  }
  if(typeof QRCode!=='undefined'&&QRCode&&typeof QRCode.toDataURL==='function'){
    QRCode.toDataURL(u,{
      width:400,margin:2
    }).then(d=>{
      qrCache[u]=d;
      img.src=d
    }).catch(()=>{
      img.src='https://api.qrserver.com/v1/create-qr-code/?size=400x400&data='+encodeURIComponent(u)
    })
  } else{
    img.src='https://api.qrserver.com/v1/create-qr-code/?size=400x400&data='+encodeURIComponent(u)
  }
}
function saveQrImage(){
  const img=$('custQrImg');
  if(!img||!img.src)return toast('الباركود غير جاهز');
  dlBlobOrUrl(img.src,`jarres-order-${State.customer.num}.png`)
}
function printCustomerQR(){
  const img=$('custQrImg');
  if(!img||!img.src)return toast('الباركود غير جاهز');
  const u=`${baseAppUrl()}?c=${encodeURIComponent(State.storeId)}/${State.customer.num}&store=${encodeURIComponent(State.storeName)}`;
  const createdAt=State.customer.at?fmtDate(State.customer.at):'—';
  const readyAt=State.customer.readyAt?fmtDate(State.customer.readyAt):'لم يجهز بعد';
  const html=`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>طلب #${State.customer.num} — ${esc(State.storeName)}</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Tajawal',Arial,sans-serif;padding:30px;text-align:center;background:#fff;color:#000}.store{font-size:26px;font-weight:900;color:#f97316;margin-bottom:6px}.label{color:#64748b;font-size:14px;margin-bottom:8px}.num{font-size:80px;font-weight:900;font-family:'Courier New',monospace;color:#0f172a;margin:10px 0}.qr{display:inline-block;border:3px solid #f97316;padding:16px;border-radius:16px;background:#fff}.qr img{width:280px;height:280px;display:block}.meta{margin-top:20px;font-size:13px;color:#475569;line-height:2;background:#f8fafc;padding:14px;border-radius:10px;text-align:right}.meta div{display:flex;justify-content:space-between;border-bottom:1px dashed #e2e8f0;padding:4px 0}.meta div:last-child{border-bottom:none}.hint{margin-top:20px;font-size:14px;color:#475569;line-height:1.8;background:#fff7ed;padding:12px;border-radius:10px;border:1px solid #fed7aa}.url{margin-top:10px;font-size:10px;color:#64748b;font-family:monospace;word-break:break-all}@media print{body{padding:10mm}.no-print{display:none}}</style></head><body><div class="store">🔔 ${esc(State.storeName)}</div><div class="label">رقم طلبك</div><div class="num">#${State.customer.num}</div><div class="qr"><img src="${
    img.src
  }" alt="QR"></div><div class="meta"><div><span>📅 أُنشئ الطلب:</span><b>${esc(createdAt)}</b></div><div><span>✅ جَهَز الطلب:</span><b>${esc(readyAt)}</b></div></div><div class="hint">📌 <b>احتفظ بهذه الورقة</b><br>إذا أغلقت الصفحة، امسح الباركود من جديد و ستعود لطلبك فوراً بنفس الحالة</div><div class="url">${esc(u)}</div><div class="no-print" style="margin-top:30px"><button onclick="window.print()" style="padding:12px 30px;background:#f97316;color:#fff;border:none;border-radius:10px;font-size:16px;font-weight:700;cursor:pointer">🖨️ طباعة الآن</button><button onclick="window.close()" style="padding:12px 30px;background:#e2e8f0;color:#0f172a;border:none;border-radius:10px;font-size:16px;font-weight:700;cursor:pointer;margin-right:10px">إغلاق</button></div></body></html>`;
  printHtmlDoc(html,'✅ جاهز للطباعة')
}
function recoverOrder(){
  const _rn=$('recoverNum');
  const val=_rn?_rn.value.trim():'';
  let num;
  if(!val){
    const l=LastOrder.load();
    if(!l||!l.num)return toast('أدخل رقم الطلب');
    num=l.num;
    toast(`🔄 استرجاع آخر طلب محفوظ #${num}`)
  } else{
    num=parseInt(val,10);
    if(!num||isNaN(num))return toast('رقم غير صحيح')
  }
  if(num===State.customer.num){
    toast('أنت بالفعل على طلب #'+num);
    return
  }
  location.href=`${baseAppUrl()}?c=${encodeURIComponent(State.storeId)}/${num}&store=${encodeURIComponent(State.storeName)}#c/${encodeURIComponent(State.storeId)}/${num}?store=${encodeURIComponent(State.storeName)}`
}
function setStep(i){
  $$('#tl .st').forEach((el,idx)=>{
    el.classList.toggle('done',idx<i);
    el.classList.toggle('now',idx===i)
  })
}
function updateCustomerConnBadge(s){
  const el=$('connBadge');
  if(!el)return;
  if(s==='online'){
    el.className='conn-badge online';
    el.innerHTML='<span class="dot"></span> متصل بالمحل'
  } else{
    el.className='conn-badge offline';
    el.innerHTML='<span class="dot"></span> جاري الاتصال بالمحل'
  }
}
function startCustomerRetry(){
  clearInterval(customerRetryTimer);
  stopBgWorker();
  const tick=()=>{
    if(State.role==='customer'&&!State.customer.ready&&!State.customer.done){
      State.customer.retries++;
      Transport.send({
        t:'scan',num:State.customer.num
      });
      if(State.customer.retries===8){
        $('cstat').textContent='⚠️ جارِ إعادة محاولة الاتصال بالمحل...';
        $('cstat').style.color='#f59e0b'
      }
    }
  };
  startBgWorker(15000,tick);
  if(!bgWorker)customerRetryTimer=setInterval(tick,15000)
}
function triggerReady(readyAtTs,force=false){
  if(State.customer.done)return;
  if(State.customer.ready&&!force)return;
  const first=!State.customer.ready;
  if(force)State.customer.muted=false;
  State.customer.ready=true;
  clearInterval(customerRetryTimer);
  stopBgWorker();
  stopBgKeepAlive();
  setStep(2);
  if(first||!State.customer.readyAt)setCustomerReadyAt(readyAtTs||Date.now());
  const prow=$('prow');
  if(prow)prow.style.display='flex';
  const pd=$('pdone');
  if(pd)pd.style.display='flex';
  const pm=$('pmute');
  if(pm)pm.style.display=State.customer.muted?'none':'flex';
  $('cstat').textContent='✅ طلبك جاهز — تفضّل بالاستلام';
  $('cstat').style.color='#10b981';
  $('ov').classList.add('on');
  updateCustQueuePill();
  $('ovnum').textContent=State.customer.num;
  startTitleFlash(`🔔 طلب #${State.customer.num} جاهز!`);
  if(!State.customer.muted){
    try{
      if(AC&&AC.state==='suspended')AC.resume()
    } catch(_){
    }
    playCustomerAlert();
    if(custVoiceOn)setTimeout(()=>speakCustomerReady(false),350);
    let c=0;
    if(State.alertInterval)clearInterval(State.alertInterval);
    State.alertInterval=setInterval(()=>{
      c++;
      if(c>=4||State.customer.done||State.customer.muted){
        clearInterval(State.alertInterval);
        State.alertInterval=null;
        return
      }
      playCustomerAlert()
    },4000)
  }
  wakeOledDim();
  scheduleEscalatedReadyAlert();
  pushN(`🔔 ${State.storeName||'جرّس'} — طلب #${State.customer.num} جاهز!`,`طلبك رقم ${State.customer.num}${State.customer.note?' ('+State.customer.note+')':''} جاهز للاستلام الآن`,myOrderLink(),'jarres-ready-'+State.customer.num,{
    actions:[{
      action:'ack_done',title:'✅ تم الاستلام'
    }],orderNum:State.customer.num,storeId:State.storeId
  })
}
function reviveCustomerCard(){
  if(!State.customer.done)return;
  State.customer.done=false;
  State.customer.ready=false;
  State.customer.muted=false;
  if($('doneCard'))$('doneCard').style.display='none';
  if($('custMain'))$('custMain').style.display='flex';
  try{
    const list=DoneReceipt.loadAll().filter(d=>!(String(d.num)===String(State.customer.num)&&String(d.storeId||'')===String(State.storeId||'')));
    localStorage.setItem(DoneReceipt.KEY,JSON.stringify(list))
  } catch(_){
  }
  LastOrder.save(State.customer.num,State.storeId,State.storeName);
  SharedRoute.save(`#c/${State.storeId}/${State.customer.num}?store=${encodeURIComponent(State.storeName)}`,{
    num:State.customer.num,storeId:State.storeId,storeName:State.storeName
  })
}
function revertCustomerToWait(){
  reviveCustomerCard();
  State.customer.ready=false;
  State.customer.muted=false;
  State.customer.readyAt=null;
  if(State.alertInterval){
    clearInterval(State.alertInterval);
    State.alertInterval=null
  }
  stopTitleFlash();
  vibrate(0);
  $('ov').classList.remove('on');
  const prow=$('prow');
  if(prow)prow.style.display='none';
  const pd=$('pdone');
  if(pd)pd.style.display='none';
  const pm=$('pmute');
  if(pm)pm.style.display='none';
  setStep(1);
  $('custTimeReadyVal').textContent='بانتظار…';
  $('custTimeReady').className='cust-time-row pending';
  $('cstat').textContent='⏳ جاري تحضير طلبك…';
  $('cstat').style.color='#475569';
  updateCustWaitCounter();
  startCustomerRetry()
}
function ensureDoneCard(){
  let dc=$('doneCard');
  if(!dc){
    dc=document.createElement('div');
    dc.className='card';
    dc.id='doneCard';
    dc.style.cssText='display:none;text-align:center;margin:24px auto;max-width:420px;background:#ffffff;color:#0f172a;border:1px solid #e2e8f0;border-radius:18px;padding:24px 18px;box-shadow:0 8px 30px rgba(15,23,42,.08)';
    dc.innerHTML='<div style="font-size:52px;margin-bottom:8px">✅</div><h2 style="font-size:22px;margin-bottom:6px;color:#0f172a">تم استلام طلبك بنجاح!</h2><div style="font-size:32px;font-weight:900;color:#f97316;font-family:Courier New,monospace;margin-bottom:10px">#<span id="dnum">0</span></div><div id="rateBox" style="margin:14px 0"></div><button class="btn btn-ok" style="width:100%;margin-top:10px" onclick="goHome()">🏠 العودة للرئيسية</button>';
    const vc=$('v-cust');
    if(vc)vc.appendChild(dc);
    else document.body.appendChild(dc)
  }
  return dc
}
let pendingRatingOrder=null;
function openRatingModal(num,storeId,storeName){
  const c = {
    phone: _sanitizePhone((_lastStoreContact&&_lastStoreContact.phone)||''),
    mapUrl: _sanitizeSafeUrl((_lastStoreContact&&_lastStoreContact.mapUrl)||_lastStoreMapUrl||''),
    webUrl: _sanitizeSafeUrl((_lastStoreContact&&_lastStoreContact.webUrl)||'')
  };
  pendingRatingOrder={
    num:num,storeId:storeId||State.storeId||'',storeName:storeName||State.storeName||'',mapUrl:c.mapUrl,contact:c
  };
  if($('rmOrderNum'))$('rmOrderNum').textContent=String(num||'0');
  if($('rmBtns'))$('rmBtns').style.display='flex';
  if($('rmGoogleReviewBox'))$('rmGoogleReviewBox').style.display='none';
  const cb=$('rmContactBox'), cbtns=$('rmContactBtns');
  if(cb&&cbtns){
    const html=_buildContactBtnsHtml(c,true);
    if(html){
      cbtns.innerHTML=html;
      cb.style.display='block'
    }
    else{
      cbtns.innerHTML='';
      cb.style.display='none'
    }
  }
  const m=$('ratingModal');
  if(m)m.classList.add('on');
}
function closeRatingModal(){
  const m=$('ratingModal');
  if(m)m.classList.remove('on');
}
function submitModalRating(rating){
  if(!pendingRatingOrder||!pendingRatingOrder.num){
    closeRatingModal();
    return
  }
  const num=pendingRatingOrder.num;
  const mapUrl=_sanitizeSafeUrl(pendingRatingOrder.mapUrl||_lastStoreMapUrl||'');
  try{
    Transport.send({
      t:'rate',num:num,rating:rating
    })
  } catch(_){
  }
  pendingRatingOrder=null;
  const isGreat=(String(rating||'').indexOf('ممتاز')!==-1);
  if(isGreat&&mapUrl&&$('rmGoogleReviewBox')&&$('rmGoogleReviewLink')){
    $('rmGoogleReviewLink').href=mapUrl;
    if($('rmBtns'))$('rmBtns').style.display='none';
    $('rmGoogleReviewBox').style.display='block';
    toast(getAppLang()==='en'?'💛 Thanks! Tap below to rate on Google':'💛 شكراً لتقييمك! اضغط بالأسفل لتقييمنا على Google');
    return;
  }
  closeRatingModal();
  toast(getAppLang()==='en'?`💛 Thanks for your rating! (${rating})`:`💛 شكراً لتقييمك! (${rating})`);
}
function customerDone(notify=true){
  if(State.customer.done)return;
  State.customer.done=true;
  const doneNum=State.customer.num;
  const doneStoreId=State.storeId;
  const doneStoreName=State.storeName;
  clearInterval(customerRetryTimer);
  clearInterval(custWaitTimer);
  stopBgWorker();
  stopBgKeepAlive();
  stopTitleFlash();
  if(typeof clearEscalatedReadyAlert==='function')clearEscalatedReadyAlert();
  if(State.alertInterval){
    clearInterval(State.alertInterval);
    State.alertInterval=null
  }
  vibrate(0);
  if(notify)Transport.send({
    t:'done',num:doneNum
  });
  LastOrder.clear();
  SharedRoute.clear();
  setStep(4);
  setCustomerDoneAt();
  DoneReceipt.save(doneNum,doneStoreId,doneStoreName,State.customer.note,State.customer.doneAt||Date.now());
  if($('ov'))$('ov').classList.remove('on');
  const prow=$('prow');
  if(prow)prow.style.display='none';
  const pd=$('pdone');
  if(pd)pd.style.display='none';
  const pm=$('pmute');
  if(pm)pm.style.display='none';
  releaseWakeLock();
  if($('custMain'))$('custMain').style.display='flex';
  if($('doneCard'))$('doneCard').style.display='none';
  toast(getAppLang()==='en'?'✅ Order received!':'✅ تم استلام طلبك بنجاح!');
  goHome();
  setTimeout(()=>openRatingModal(doneNum,doneStoreId,doneStoreName),120);
}
let tvTtsOn=false,lastSpeakNum=null,lastSpeakAt=0;
let cachedArVoice=null;
function loadArVoice(){
  try{
    if(!window.speechSynthesis||!window.speechSynthesis.getVoices)return;
    const vs=window.speechSynthesis.getVoices();
    if(vs&&vs.length){
      cachedArVoice=vs.find(v=>/^ar[-_]?SA/i.test(v.lang))||vs.find(v=>/^ar/i.test(v.lang))||null
    }
  } catch(_){
  }
}
if(window.speechSynthesis&&window.speechSynthesis.getVoices){
  loadArVoice();
  try{
    window.speechSynthesis.onvoiceschanged=loadArVoice
  } catch(_){
  }
}
function speakText(text){
  if(!tvTtsOn||tvMuted)return;
  if(!window.speechSynthesis||!window.speechSynthesis.speak||typeof SpeechSynthesisUtterance==='undefined')return;
  try{
    const ss=window.speechSynthesis;
    if(ss.paused&&ss.resume)ss.resume();
    const fire=()=>{
      try{
        const u=new SpeechSynthesisUtterance(text);
        u.lang='ar-SA';
        u.rate=.95;
        u.volume=1;
        if(!cachedArVoice)loadArVoice();
        if(cachedArVoice)u.voice=cachedArVoice;
        if(ss.paused&&ss.resume)ss.resume();
        ss.speak(u)
      } catch(_){
      }
    };
    if(ss.speaking){
      try{
        ss.cancel()
      } catch(_){
      }
      setTimeout(fire,60)
    } else{
      fire()
    }
  } catch(e){
  }
}
function speakReady(num,forceSpeak){
  const now=Date.now();
  if(!forceSpeak&&num===lastSpeakNum&&now-lastSpeakAt<4000)return;
  lastSpeakNum=num;
  lastSpeakAt=now;
  setTimeout(()=>{
    if(State.role!=='tv'||!tvTtsOn||tvMuted)return;
    try{
      if(window.JarresAnalytics)JarresAnalytics.track('tv_call');
    } catch(_){
    }
    try{
      ensureAC();
      chimeTv()
    } catch(_){
    }
    setTimeout(()=>{
      if(State.role==='tv')speakText('طلب رقم '+num+' جاهز للاستلام'+(State.storeName?' في '+State.storeName:''))
    },250)
  },250)
}
function toggleTvTts(){
  tvTtsOn=!tvTtsOn;
  if(tvTtsOn&&tvMuted){
    tvMuted=false;
    const mb=$('tvMuteBtn');
    if(mb)mb.textContent='🔊 الصوت: يعمل';
    try{
      lsSet('jr3:tvMuted','0')
    } catch(_){
    }
  }
  const b=$('tvTtsBtn');
  if(b)b.textContent=tvTtsOn?'🔇 إيقاف النطق':'🔊 تشغيل النطق';
  if(tvTtsOn){
    unlockMedia(false);
    speakText('تم تشغيل النطق الصوتي')
  } else{
    try{
      if(window.speechSynthesis&&window.speechSynthesis.cancel)window.speechSynthesis.cancel()
    } catch(e){
    }
  }
}
function updateTvFullscreenBtn(){
  const b=$('tvFullscreenBtn');
  if(!b)return;
  const fs=!!(document.fullscreenElement||document.webkitFullscreenElement);
  const isEn=(typeof getAppLang==='function'&&getAppLang()==='en');
  b.textContent=fs?(isEn?'✕ Exit Fullscreen':'✕ خروج من ملء الشاشة'):(isEn?'🖥️ Fullscreen':'🖥️ ملء الشاشة')
}
function toggleTvFullscreen(){
  try{
    const fs=!!(document.fullscreenElement||document.webkitFullscreenElement);
    if(fs){
      if(document.exitFullscreen)document.exitFullscreen().catch(()=>{
      });
      else if(document.webkitExitFullscreen)document.webkitExitFullscreen()
    } else{
      const el=document.documentElement;
      if(el.requestFullscreen)el.requestFullscreen().catch(()=>toast('اضغط F11 أو فعّل ملء الشاشة من المتصفح'));
      else if(el.webkitRequestFullscreen)el.webkitRequestFullscreen();
      else toast('اضغط F11 أو فعّل ملء الشاشة من المتصفح')
    }
  } catch(_){
    toast('اضغط F11 أو فعّل ملء الشاشة من المتصفح')
  }
  setTimeout(updateTvFullscreenBtn,150)
}
document.addEventListener('fullscreenchange',updateTvFullscreenBtn);
document.addEventListener('webkitfullscreenchange',updateTvFullscreenBtn);
function startClock(){
  clearInterval(tvClockTimer);
  const tick=()=>{
    $('tvclk').textContent=fmtTime(Date.now())
  };
  tick();
  tvClockTimer=setInterval(tick,1000)
}
function renderTV(){
  if(State.tv){
    if(Array.isArray(State.tv.ready))State.tv.ready=Array.from(new Set(State.tv.ready.map(Number).filter(n=>n>0)));
    if(Array.isArray(State.tv.waiting))State.tv.waiting=Array.from(new Set(State.tv.waiting.map(Number).filter(n=>n>0&&State.tv.ready.indexOf(n)===-1)));
  }
  $('tvwait').innerHTML=State.tv.waiting.length?State.tv.waiting.map(n=>`<span class="tvchip">#${n}</span>`).join(''):'<div class="tvempty">لا طلبات</div>';
  $('tvReadyCount').textContent=State.tv.ready.length;
  $('tvWaitCount').textContent=State.tv.waiting.length;
  const pulseOn=tvPulseNum&&Date.now()<tvPulseUntil;
  $('tvnow').textContent=State.tv.current?formatTvLabel(State.tv.current,State.tv.notes?State.tv.notes[State.tv.current]:'',State.tv.displayMode||getTvDisplayMode()):'—';
  $('tvnow').classList.toggle('tv-pulse',!!(pulseOn&&State.tv.current===tvPulseNum));
  const curNote=$('tvnowNote'),cn=State.tv.current&&State.tv.notes?State.tv.notes[State.tv.current]:'';
  if(curNote){
    if(cn){
      curNote.textContent='🏷️ '+cn;
      curNote.style.display='inline-block'
    } else{
      curNote.style.display='none'
    }
  }
  const others=State.tv.ready.filter(n=>n!==State.tv.current);
  const grid=$('tvReadyGrid');
  if(grid){
    grid.innerHTML=others.slice(0,3).map(n=>{
      const nt=State.tv.notes&&State.tv.notes[n]?`<div class="tvready-note">🏷️ ${esc(State.tv.notes[n])}</div>`:'';
      return`<div class="tvready-card${
        pulseOn&&n===tvPulseNum?' tv-pulse':''
      }">#${n}${nt}</div>`
    }).join('')
  }
  const rc=$('tvReadyChips');
  if(rc){
    rc.innerHTML=others.slice(3).map(n=>`<span class="tvchip ok">#${n}</span>`).join('')
  }
  const tk=$('tvTicker'),tkt=$('tvTickerTxt');
  if(tk&&tkt){
    if(State.tv.ticker){
      tkt.textContent=State.tv.ticker;
      tk.classList.add('on')
    } else{
      tk.classList.remove('on')
    }
  }
}
function unlockTv(){
  unlockMedia(true);
  const _tvu=$('tvunlock');
  if(_tvu)_tvu.style.display='none';
  try{
    const el=document.documentElement;
    if(el.requestFullscreen){
      el.requestFullscreen().catch(()=>{
      })
    } else if(el.webkitRequestFullscreen){
      el.webkitRequestFullscreen()
    }
  } catch(e){
  }
  requestTvWakeLock()
}
function openTv(){
  let c=$('tvcode').value.trim();
  if(!c)return toast('أدخل الكود');
  if(c.indexOf('#tv/')>=0)c=c.split('#tv/')[1].split(/[?&#\/]/)[0];
  location.hash=`#tv/${c}`
}
Transport.onMessage(msg=>{
  if(State.role==='merchant'&&State.storeId){
    if(msg.node&&msg.node!==merchantNodeId){
      if(msg.t==='m_sync_req'){
        Transport.send({
          t:'m_sync_full',to:msg.node,orders:State.orders,history:State.history.slice(0,50),seq:State.seq,storeName:State.storeName,tvTicker:State.tvTicker,estWait:State.estWait||0,promo:(typeof getStoredPromoBanner==='function'?getStoredPromoBanner():''),hours:(typeof getBusinessHours==='function'?getBusinessHours():null),curbsideOn:(typeof isCurbsideEnabled==='function'?isCurbsideEnabled():false),contact:(typeof getStoreContact==='function'?getStoreContact():null),tvMode:(typeof getTvDisplayMode==='function'?getTvDisplayMode():'full'),brand:(typeof getBrandConfig==='function'?getBrandConfig():null),notePresets:(typeof getNotePresets==='function'?getNotePresets():null)
        })
      }
      if(msg.t==='m_sync_full'&&msg.to===merchantNodeId){
        if(Array.isArray(msg.orders)){
          msg.orders.forEach(ro=>{
            if(!State.orders.find(x=>x.num===ro.num))State.orders.push(ro)
          });
          State.orders.sort((a,b)=>b.num-a.num);
        }
        if(Array.isArray(msg.history)){
          msg.history.forEach(rh=>{
            if(!State.history.find(x=>x.num===rh.num&&x.at===rh.at))State.history.push(rh)
          });
          State.history.sort((a,b)=>(b.doneAt||b.at)-(a.doneAt||a.at));
        }
        State.seq=Math.max(State.seq,msg.seq||0);
        if(msg.tvTicker&&!State.tvTicker)State.tvTicker=msg.tvTicker;
        if(msg.estWait!==undefined)State.estWait=msg.estWait||0;
        if(msg.promo!==undefined&&msg.promo)lsSet('jr3:promoBanner',msg.promo);
        if(msg.hours&&typeof msg.hours==='object')lsSet('jr3:hours',JSON.stringify(msg.hours));
        if(msg.curbsideOn!==undefined)lsSet('jr3:curbsideOn',msg.curbsideOn?'1':'0');
        if(msg.contact&&typeof msg.contact==='object')lsSet('jr3:storeContact',JSON.stringify(msg.contact));
        if(msg.tvMode)lsSet('jr3:tvDisplayMode',msg.tvMode);
        if(msg.brand&&typeof applyBrandTheme==='function'){
          lsSet('jr3:brand',JSON.stringify(msg.brand));
          applyBrandTheme(msg.brand)
        }
        if(msg.notePresets&&Array.isArray(msg.notePresets)&&msg.notePresets.length)lsSet('jr3:notePresets',JSON.stringify(msg.notePresets));
        Persist.save();
        renderOrders();
        renderHist();
        if(typeof updateEstWaitUI==='function')updateEstWaitUI();
        if(typeof renderNotePresetChips==='function')renderNotePresetChips();
        if(typeof syncV1120SettingsUI==='function')syncV1120SettingsUI();
      }
      if(msg.t==='new'&&msg.order&&!State.orders.find(x=>x.num===msg.num)){
        State.orders.unshift(msg.order);
        State.seq=Math.max(State.seq,msg.num);
        $('nextnum').value=State.seq+1;
        if($('quickNum'))$('quickNum').value=State.seq+1;
        Persist.save();
        renderOrders()
      }
      if(msg.t==='ready'){
        const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
        if(o&&o.status==='wait'){
          o.status='ready';
          o.readyAt=msg.ts;
          Persist.save();
          renderOrders()
        }
      }
      if(msg.t==='unready'){
        const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
        if(o&&o.status==='ready'){
          o.status='wait';
          delete o.readyAt;
          Persist.save();
          renderOrders()
        }
      }
      if(msg.t==='cancel'){
        const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
        if(o){
          State.orders=State.orders.filter(x=>x!==o);
          Persist.save();
          renderOrders()
        }
      }
      if(msg.t==='msg'){
        const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
        if(o){
          o.msg=msg.text;
          Persist.save();
          renderOrders()
        }
      }
      if(msg.t==='tv_cfg'){
        State.tvTicker=msg.ticker||'';
        Persist.save()
      }
    }
    if(msg.t==='cust_msg'){
      const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
      if(o){
        o.custMsg=String(msg.text||'').slice(0,160);
        o.custMsgAt=msg.ts||Date.now();
        Persist.save();
        renderOrders();
        playMerchantAlert(false);
        toast(`💬 رسالة من العميل #${msg.num}: ${o.custMsg}`)
      }
    }
    if(msg.t==='scan'){
      const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
      if(o){
        const firstConn=(o.status==='wait'&&!o.connected);
        if(o.status==='wait')o.connected=true;
        Persist.save();
        renderOrders();
        const ahead=State.orders.filter(x=>x.status==='wait'&&x.at<o.at).length;
        Transport.send({
          t:'state',num:msg.num,note:o.note||'',status:o.status,msg:o.msg||'',storeName:State.storeName,at:o.at,readyAt:o.readyAt,doneAt:o.doneAt,ahead,estWait:State.estWait||0,pay:o.pay||null
        });
      } else{
        const h=State.history.find(x=>x.num===msg.num);
        if(h)Transport.send({
          t:'state',num:msg.num,note:h.note||'',status:'done',msg:'',storeName:State.storeName,at:h.at,readyAt:h.readyAt,doneAt:h.doneAt,via:h.via
        });
        else Transport.send({
          t:'not_found',num:msg.num
        })
      }
    }
    if(msg.t==='note_upd'&&msg.node!==merchantNodeId){
      const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
      if(o){
        o.note=msg.note||'';
        Persist.save();
        renderOrders()
      }
    }
    if(msg.t==='pay_upd'&&msg.node!==merchantNodeId){
      const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
      if(o){
        o.pay=msg.pay||null;
        Persist.save();
        renderOrders()
      }
    }
    if(msg.t==='cust_phone'){
      const _cn=Number(msg.num);
      const o=State.orders.find(x=>Number(x.num)===_cn);
      if(o){
        o.custPhone=_cleanCustPhone(msg.ph||'');
        o.custPhoneAt=msg.ts||Date.now();
        Persist.save();
        renderOrders();
        playMerchantAlert(false);
        Transport.send({
          t:'cust_phone_ack',num:_cn,ok:true,hasPhone:!!o.custPhone,ts:Date.now()
        });
        if(o.custPhone){
          pushN('📱 رقم عميل جديد — طلب #'+_cn,'أضاف العميل رقمه ('+o.custPhone+') للتنبيه عبر واتساب أو اتصال','','jarres-phone-'+_cn);
          toast('📱 وصل رقم العميل #'+_cn+': '+o.custPhone)
        } else{
          toast('🗑️ مسح العميل #'+_cn+' رقمه')
        }
      } else{
        Transport.send({
          t:'cust_phone_ack',num:_cn,ok:false,ts:Date.now()
        })
      }
    }
    if(msg.t==='pay_ping'){
      const _pn=Number(msg.num);
      const o=State.orders.find(x=>Number(x.num)===_pn);
      if(o){
        if(!o.pay)o.pay={
          status:'unpaid',amount:'',method:'',url:'',bankInfo:''
        };
        o.pay.pingAt=msg.ts||Date.now();
        o.pay.rejected=false;
        Persist.save();
        renderOrders();
        playMerchantAlert(false);
        Transport.send({
          t:'pay_ping_ack',num:_pn,ok:true,ts:Date.now()
        });
        const _isInS=_isInStorePayMethod(o.pay.method);
        pushN((_isInS?'💵 طلب تأكيد دفع — طلب #':'💸 إبلاغ دفع — طلب #')+_pn,_isInS?'العميل طلب تأكيد الدفع داخل المحل':'أبلغ العميل أنه حوّل/دفع — يرجى التأكد والتحديث إلى مدفوع','','jarres-pay-'+_pn);
        toast((_isInS?'💵 العميل #':'💸 العميل #')+_pn+(_isInS?' طلب تأكيد الدفع — يرجى التأكد':' أبلغ أنه حوّل/دفع — يرجى التأكد'))
      } else{
        Transport.send({
          t:'pay_ping_ack',num:_pn,ok:false,ts:Date.now()
        })
      }
    }
    if(msg.t==='est_wait'&&msg.node!==merchantNodeId){
      State.estWait=msg.estWait||0;
      Persist.save();
      updateEstWaitUI()
    }
    if(msg.t==='restore'&&msg.node!==merchantNodeId&&msg.order&&!State.orders.find(x=>x.num===msg.num)){
      State.history=State.history.filter(x=>x.num!==msg.num);
      State.orders.unshift(msg.order);
      Persist.save();
      renderOrders();
      renderHist()
    }
    if(msg.t==='done'&&(!msg.node||msg.node!==merchantNodeId)){
      const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
      if(o){
        completeOrder(msg.num,msg.node?'جهاز آخر':'العميل',false);
        if(!msg.node)playMerchantAlert(false)
      }
    }
    if(msg.t==='rate'){
      const h=State.history.find(x=>x.num===msg.num);
      const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
      if(h){
        h.rating=msg.rating;
        Persist.save();
        renderHist();
        playMerchantAlert(false);
        toast(`⭐ تقييم جديد للطلب #${msg.num}: ${msg.rating}`)
      } else if(o){
        o.rating=msg.rating;
        Persist.save();
        renderOrders();
        playMerchantAlert(false);
        toast(`⭐ تقييم جديد للطلب #${msg.num}: ${msg.rating}`)
      }
    }
    if(msg.t==='call_merchant'){
      const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
      showIncomingCall(msg.num,o?o.note:'')
    }
    if(msg.t==='curbside'){
      const o=State.orders.find(x=>Number(x.num)===Number(msg.num));
      if(o){
        o.custMsg='🚗 عند الباب: '+String(msg.carInfo||'').slice(0,100);
        o.custMsgAt=msg.ts||Date.now();
        Persist.save();
        renderOrders();
        playMerchantAlert(false);
        toast(`🚗 العميل #${msg.num} وصل عند الباب${msg.carInfo?' ('+msg.carInfo+')':''}`)
      }
    }
    if(msg.t==='tvhi')Transport.announce();
  }
  if(State.role==='customer'&&(msg.num===undefined||Number(msg.num)===Number(State.customer.num))){
    if(msg.t==='ready'){
      updateCustomerConnBadge('online');
      triggerReady(msg.ts)
    }
    if(msg.t==='unready'){
      updateCustomerConnBadge('online');
      revertCustomerToWait()
    }
    if(msg.t==='cust_phone_ack'){
      updateCustomerConnBadge('online');
      const _st=$('custBackupPhoneStatus');
      if(msg.ok){
        _custPhoneAcked=true;
        if(_st)_st.textContent=msg.hasPhone?'✅ وصل رقمك للتاجر بنجاح':'✅ تم مسح رقمك عند التاجر';
        toast(msg.hasPhone?'✅ وصل رقمك للتاجر بنجاح':'✅ تم التحديث عند التاجر')
      } else{
        if(_st)_st.textContent='⚠️ لم يجد التاجر هذا الطلب بعد — أعد المحاولة'
      }
    }
    if(msg.t==='remind'){
      updateCustomerConnBadge('online');
      State.customer.muted=false;
      try{
        if(AC&&AC.state==='suspended')AC.resume()
      } catch(_){
      }
      if(Date.now()-lastRemindAt>1500){
        lastRemindAt=Date.now();
        triggerReady(msg.ts,true)
      }
    }
    if(msg.t==='cancel'){
      clearInterval(customerRetryTimer);
      clearInterval(custWaitTimer);
      stopBgWorker();
      stopBgKeepAlive();
      stopTitleFlash();
      if(State.alertInterval){
        clearInterval(State.alertInterval);
        State.alertInterval=null
      }
      vibrate(0);
      State.customer.done=true;
      LastOrder.clear();
      $('ov').classList.remove('on');
      const prow=$('prow');
      if(prow)prow.style.display='none';
      const pd=$('pdone');
      if(pd)pd.style.display='none';
      const pm=$('pmute');
      if(pm)pm.style.display='none';
      $('cstat').textContent='✖ تم إلغاء الطلب — راجع المحل';
      $('cstat').style.color='#dc2626';
      releaseWakeLock()
    }
    if(msg.t==='msg'){
      $('mbox').classList.add('on');
      $('mboxtxt').textContent=msg.text;
      chimeMsg();
      pushN('💬 رسالة من المحل',msg.text,myOrderLink(),'jarres-msg-'+State.customer.num);
      vibrate([200,80,200])
    }
    if(msg.t==='call_ack'){
      onMerchantCallAck()
    }
    if(msg.t==='done')customerDone(false);
    if(msg.t==='restore'){
      reviveCustomerCard();
      if(msg.order&&msg.order.status==='ready'){
        triggerReady(msg.order.readyAt||msg.ts,true)
      } else{
        revertCustomerToWait()
      }
    }
    if(msg.t==='sync'){
      if(msg.storeName){
        State.storeName=msg.storeName;
        $('cstore').textContent=msg.storeName
      }
      if(msg.estWait!==undefined)State.estWait=msg.estWait||0;
      if(msg.autoEta!==undefined)State.customer.autoEta=msg.autoEta||0;
      if(msg.promo!==undefined)updateCustPromoBox(msg.promo);
      if(msg.hours!==undefined&&typeof updateCustHoursBanner==='function')updateCustHoursBanner(msg.hours);
      if(msg.curbsideOn!==undefined&&typeof applyCurbsideVisibility==='function')applyCurbsideVisibility(msg.curbsideOn);
      if(msg.contact!==undefined&&typeof renderCustomerStoreContact==='function')renderCustomerStoreContact(msg.contact);
      if(msg.brand!==undefined&&typeof applyBrandTheme==='function')applyBrandTheme(msg.brand);
      if(Array.isArray(msg.readyNums)&&State.customer.num&&!State.customer.ready&&!State.customer.done&&msg.readyNums.indexOf(State.customer.num)!==-1){
        updateCustomerConnBadge('online');
        triggerReady(msg.ts)
      } else if(Array.isArray(msg.waiting)&&State.customer.num&&!State.customer.ready&&!State.customer.done){
        const idx=msg.waiting.indexOf(State.customer.num);
        if(idx!==-1)State.customer.ahead=msg.waiting.length-1-idx
      }
      updateCustQueuePill()
    }
    if(msg.t==='promo_cfg'){
      updateCustPromoBox(msg.promo||'')
    }
    if(msg.t==='hours_cfg'&&typeof updateCustHoursBanner==='function'){
      updateCustHoursBanner(msg.hours)
    }
    if(msg.t==='curbside_cfg'&&typeof applyCurbsideVisibility==='function'){
      applyCurbsideVisibility(msg.on)
    }
    if(msg.t==='contact_cfg'&&typeof renderCustomerStoreContact==='function'){
      renderCustomerStoreContact(msg.contact)
    }
    if(msg.t==='brand_cfg'&&typeof applyBrandTheme==='function'){
      applyBrandTheme(msg.brand)
    }
    if(msg.t==='est_wait'){
      State.estWait=msg.estWait||0;
      updateCustQueuePill()
    }
    if(msg.t==='note_upd'&&Number(msg.num)===Number(State.customer.num)){
      setCustomerNote(msg.note||'')
    }
    if(msg.t==='pay_ping_ack'&&Number(msg.num)===Number(State.customer.num)){
      clearTimeout(_payPingRetryTimer);
      _payPingAcked=!!msg.ok;
      if(_lastCustomerPay&&_lastCustomerPay.pingAt){
        _lastCustomerPay.pingAcked=_payPingAcked;
        renderCustomerPayBox(_lastCustomerPay)
      }
      if(msg.ok){
        toast(getAppLang()==='en'?'✅ Store received your payment notice':'✅ وصل إبلاغ الدفع للتاجر — بانتظار التأكيد')
      }
    }
    if(msg.t==='pay_upd'&&Number(msg.num)===Number(State.customer.num)){
      const _prevSt=_lastCustomerPay?_lastCustomerPay.status:'';
      const _prevRej=!!(_lastCustomerPay&&_lastCustomerPay.rejected);
      const _np=msg.pay||null;
      renderCustomerPayBox(_np);
      if(_np&&_np.status==='paid'&&_prevSt!=='paid'){
        clearTimeout(_payPingRetryTimer);
        const _isEn=(typeof getAppLang==='function'&&getAppLang()==='en');
        try{
          if(navigator.vibrate)navigator.vibrate([120,80,120])
        } catch(e){
        }
        pushN(_isEn?('✅ Payment Confirmed — Order #'+msg.num):('✅ تم تأكيد الدفع — طلب #'+msg.num),_isEn?'The store confirmed your payment.':'أكد المتجر استلام الدفع لطلبك.','','jarres-pay-ok-'+msg.num);
        toast(_isEn?('✅ Payment confirmed for order #'+msg.num):('✅ تم تأكيد الدفع لطلبك #'+msg.num))
      } else if(_np&&_np.rejected&&!_prevRej){
        const _isEn=(typeof getAppLang==='function'&&getAppLang()==='en');
        try{
          if(navigator.vibrate)navigator.vibrate([200,100,200])
        } catch(e){
        }
        pushN(_isEn?('⚠️ Payment Not Confirmed — Order #'+msg.num):('⚠️ لم يتم تأكيد الدفع — طلب #'+msg.num),_isEn?'Please check your transfer or contact the store.':'يرجى إعادة إرسال الإيصال أو مراجعة المحل.','','jarres-pay-rej-'+msg.num);
        toast(_isEn?'⚠️ Payment not confirmed yet — check details':'⚠️ لم يتم تأكيد الدفع بعد — راجع التفاصيل')
      }
    }
    if(msg.t==='state'){
      if(typeof msg.ahead==='number')State.customer.ahead=msg.ahead;
      if(msg.estWait!==undefined)State.estWait=msg.estWait||0;
      updateCustQueuePill();
      updateCustomerConnBadge('online');
      clearInterval(customerRetryTimer);
      stopBgWorker();
      State.customer.retries=0;
      if(msg.storeName&&msg.storeName!==State.storeName){
        State.storeName=msg.storeName;
        $('cstore').textContent=msg.storeName;
        LastOrder.save(State.customer.num,State.storeId,msg.storeName)
      }
      if(msg.note!==undefined)setCustomerNote(msg.note);
      if(msg.pay!==undefined)renderCustomerPayBox(msg.pay);
      if(msg.at&&!State.customer.at)setCustomerCreatedAt(msg.at);
      if(msg.status==='ready'){
        reviveCustomerCard();
        if(msg.readyAt)setCustomerReadyAt(msg.readyAt);
        triggerReady(msg.readyAt||msg.ts)
      }
      if(msg.status==='done'){
        if(msg.readyAt)setCustomerReadyAt(msg.readyAt);
        if(msg.doneAt)setCustomerDoneAt(msg.doneAt);
        customerDone(false)
      }
      if(msg.status==='wait'){
        if(State.customer.done)revertCustomerToWait();
        else startCustomerRetry()
      }
      if(msg.msg){
        $('mbox').classList.add('on');
        $('mboxtxt').textContent=msg.msg
      }
    }
    if(msg.t==='new'&&msg.num===State.customer.num){
      setCustomerCreatedAt(msg.ts);
      if(msg.note)setCustomerNote(msg.note)
    }
    if(msg.t==='reset'){
      clearInterval(customerRetryTimer);
      clearInterval(custWaitTimer);
      stopBgWorker();
      stopBgKeepAlive();
      $('cstat').textContent='⏹ تم إغلاق اليوم — راجع المحل';
      $('cstat').style.color='#94a3b8'
    }
    if(msg.t==='not_found'){
      clearInterval(customerRetryTimer);
      clearInterval(custWaitTimer);
      stopBgWorker();
      stopBgKeepAlive();
      stopTitleFlash();
      if(State.alertInterval){
        clearInterval(State.alertInterval);
        State.alertInterval=null
      }
      State.customer.done=true;
      LastOrder.clear();
      SharedRoute.clear();
      $('ov').classList.remove('on');
      $('cstat').textContent='❌ هذا الطلب غير موجود في المحل — اطلب باركود طلبك من الكاشير';
      $('cstat').style.color='#dc2626';
      const cb=$('callMerchantBtn');
      if(cb)cb.style.display='none';
      releaseWakeLock()
    }
  }
  if(State.role==='counter'){
    if(msg.t==='new'&&msg.num){
      showCounterOrder(msg.num,msg.note||'')
    }
    if(msg.t==='scan'&&counterCurrentNum&&Number(msg.num)===Number(counterCurrentNum)){
      const sm=$('counterScanMsg');
      if(sm)sm.textContent=(getAppLang()==='en'?'✅ Scanned! Ready for next order…':'✅ تم مسح الرمز بنجاح!');
      clearTimeout(counterTimer);
      counterTimer=setTimeout(resetCounterIdle,3000);
    }
    if((msg.t==='cancel'||msg.t==='done')&&counterCurrentNum&&Number(msg.num)===Number(counterCurrentNum)){
      resetCounterIdle();
    }
    if(msg.t==='sync'){
      if(msg.storeName){
        State.storeName=msg.storeName;
        if($('counterStoreName'))$('counterStoreName').textContent=msg.storeName;
        if($('counterWelcomeStore'))$('counterWelcomeStore').textContent=msg.storeName
      }
      if(msg.promo!==undefined)updateCounterPromo(msg.promo);
      if(msg.brand!==undefined&&typeof applyBrandTheme==='function')applyBrandTheme(msg.brand);
    }
    if(msg.t==='promo_cfg'){
      updateCounterPromo(msg.promo||'')
    }
    if(msg.t==='brand_cfg'&&typeof applyBrandTheme==='function'){
      applyBrandTheme(msg.brand)
    }
  }
  if(State.role==='tv'){
    if(msg.t==='new'){
      if(!State.tv.waiting.includes(msg.num))State.tv.waiting.push(msg.num);
      if(!State.tv.notes)State.tv.notes={
      };
      if(msg.note)State.tv.notes[msg.num]=msg.note;
      renderTV()
    }
    if(msg.t==='ready'){
      State.tv.waiting=State.tv.waiting.filter(n=>n!==msg.num);
      if(!State.tv.ready.includes(msg.num))State.tv.ready.unshift(msg.num);
      State.tv.current=msg.num;
      flashTV();
      playTvAlert();
      speakReady(msg.num);
      renderTV()
    }
    if(msg.t==='unready'){
      State.tv.ready=State.tv.ready.filter(n=>n!==msg.num);
      if(!State.tv.waiting.includes(msg.num))State.tv.waiting.push(msg.num);
      if(State.tv.current===msg.num)State.tv.current=State.tv.ready[0]||null;
      renderTV()
    }
    if(msg.t==='remind'){
      State.tv.current=msg.num;
      tvPulseNum=msg.num;
      tvPulseUntil=Date.now()+7000;
      flashTV();
      playTvAlert();
      speakReady(msg.num,true);
      renderTV();
      setTimeout(()=>{
        if(Date.now()>=tvPulseUntil){
          tvPulseNum=null;
          renderTV()
        }
      },7100)
    }
    if(msg.t==='restore'){
      State.tv.waiting=State.tv.waiting.filter(n=>n!==msg.num);
      if(!State.tv.ready.includes(msg.num))State.tv.ready.unshift(msg.num);
      State.tv.current=msg.num;
      renderTV()
    }
    if(msg.t==='cancel'){
      State.tv.waiting=State.tv.waiting.filter(n=>n!==msg.num);
      State.tv.ready=State.tv.ready.filter(n=>n!==msg.num);
      if(State.tv.current===msg.num)State.tv.current=State.tv.ready[0]||null;
      renderTV()
    }
    if(msg.t==='done'){
      State.tv.ready=State.tv.ready.filter(n=>n!==msg.num);
      State.tv.waiting=State.tv.waiting.filter(n=>n!==msg.num);
      State.tv.current=State.tv.ready[0]||null;
      renderTV()
    }
    if(msg.t==='reset'){
      State.tv={
        waiting:[],ready:[],current:null,ticker:State.tv.ticker,notes:{
        }
      };
      renderTV()
    }
    if(msg.t==='tv_cfg'){
      State.tv.ticker=msg.ticker||'';
      renderTV()
    }
    if(msg.t==='tv_mode'){
      State.tv.displayMode=msg.mode||'full';
      renderTV()
    }
    if(msg.t==='brand_cfg'&&typeof applyBrandTheme==='function'){
      applyBrandTheme(msg.brand)
    }
    if(msg.t==='note_upd'){
      if(!State.tv.notes)State.tv.notes={
      };
      if(msg.note)State.tv.notes[msg.num]=msg.note;
      else delete State.tv.notes[msg.num];
      renderTV()
    }
    if(msg.t==='sync'){
      State.tv.waiting=msg.waiting||[];
      State.tv.ready=(msg.readyNums&&msg.readyNums.length)?msg.readyNums.slice():(msg.readyNum?[msg.readyNum]:[]);
      State.tv.current=msg.readyNum||State.tv.ready[0]||null;
      if(msg.notes)State.tv.notes={
        ...msg.notes
      };
      if(msg.storeName){
        State.storeName=msg.storeName;
        $('tvstore').textContent=msg.storeName
      }
      if(msg.ticker!==undefined)State.tv.ticker=msg.ticker;
      if(msg.tvMode)State.tv.displayMode=msg.tvMode;
      if(msg.brand&&typeof applyBrandTheme==='function')applyBrandTheme(msg.brand);
      renderTV()
    }
  }
});
function openSettings(){
  if(typeof getAppLang==='function'&&getAppLang()==='en'&&typeof setTimeout==='function')setTimeout(()=>_translateDomTree(true),20);
  $('editName').value=State.storeName;
  $('editTvTicker').value=State.tvTicker||'';
  if($('editPromoBanner'))$('editPromoBanner').value=getStoredPromoBanner();
  const pcfg=loadPushConfig();
  if($('editPushUrl'))$('editPushUrl').value=pcfg.subscribeUrl||'';
  if($('editVapidKey'))$('editVapidKey').value=pcfg.vapidPublicKey||'';
  if(typeof populateBrandUI==='function')populateBrandUI();
  if(typeof populatePayUI==='function')populatePayUI();
  $('modalCode').textContent=State.storeId||'—';
  if(typeof syncV1120SettingsUI==='function')syncV1120SettingsUI();
  updateMerchantSoundBtn();
  $('settingsModal').classList.add('on')
}
function closeSettings(){
  $('settingsModal').classList.remove('on')
}
function updateStoreName(){
  const n=$('editName').value.trim();
  if(!n)return toast('أدخل اسماً');
  State.storeName=n;
  qrCache={
  };
  lsSet('jr3:store',JSON.stringify({
    id:State.storeId,name:n
  }));
  updateMerchantHeader();
  renderOrders();
  closeSettings();
  Transport.announce();
  toast('تم التحديث ✅')
}
function updateTvTicker(){
  State.tvTicker=$('editTvTicker').value.trim();
  Persist.save();
  Transport.send({
    t:'tv_cfg',ticker:State.tvTicker
  });
  Transport.announce();
  toast('✅ تم تحديث شريط التلفزيون')
}
function copyCode(){
  copyText(State.storeId,'تم النسخ 📋')
}
function copyTvLink(){
  const u=`${baseAppUrl()}#tv/${State.storeId}?store=${encodeURIComponent(State.storeName)}`;
  copyText(u,'تم نسخ رابط الشاشة 📺')
}
function regenerateCode(){
  askConfirm('⚠️ سيتم تغيير كود المحل.\nهل أنت متأكد؟',()=>{
    const old=State.storeId;
    Transport.send({
      t:'reset'
    });
    Persist.clear(old);
    State.storeId=generateStoreId();
    qrCache={
    };
    lsSet('jr3:store',JSON.stringify({
      id:State.storeId,name:State.storeName
    }));
    State.orders=[];
    State.history=[];
    State.seq=0;
    Persist.save();
    Transport.unsubscribe(old);
    Transport.subscribe();
    $('codeTxt').textContent=State.storeId;
    $('modalCode').textContent=State.storeId;
    $('nextnum').value=1;
    renderOrders();
    renderHist();
    toast('تم توليد كود جديد ✅')
  })
}
function exportData(){
  try{
    const data={
      storeId:State.storeId,storeName:State.storeName,tvTicker:State.tvTicker,orders:State.orders,history:State.history,seq:State.seq,exportedAt:Date.now()
    };
    const blob=new Blob([JSON.stringify(data,null,2)],{
      type:'application/json'
    });
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download=`jarres-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast('✅ تم التصدير')
  } catch(e){
    toast('فشل التصدير')
  }
}
function importData(e){
  const file=e.target.files[0];
  if(!file)return;
  const r=new FileReader();
  r.onload=ev=>{
    try{
      const d=JSON.parse(ev.target.result);
      if(!d.orders||!Array.isArray(d.orders))throw new Error('bad');
      askConfirm('⚠️ سيتم استبدال كل البيانات.\nهل أنت متأكد؟',()=>{
        State.orders=d.orders;
        State.history=d.history||[];
        State.seq=d.seq||0;
        if(d.tvTicker!==undefined)State.tvTicker=d.tvTicker;
        if(d.storeName){
          State.storeName=d.storeName;
          lsSet('jr3:store',JSON.stringify({
            id:State.storeId,name:State.storeName
          }));
          updateMerchantHeader()
        }
        Persist.save();
        Transport.announce();
        renderOrders();
        renderHist();
        $('nextnum').value=State.seq+1;
        if($('quickNum'))$('quickNum').value=State.seq+1;
        closeSettings();
        toast('✅ تم الاستيراد')
      })
    } catch(err){
      toast('ملف غير صالح')
    }
  };
  r.readAsText(file);
  e.target.value=''
}
let confirmCb=null;
function askConfirm(t,cb){
  $('confirmText').textContent=t;
  confirmCb=cb;
  $('confirmModal').classList.add('on')
}
function closeConfirm(){
  $('confirmModal').classList.remove('on');
  confirmCb=null
}
$('confirmYesBtn').onclick=()=>{
  const cb=confirmCb;
  closeConfirm();
  if(cb)cb()
};
function restartApp(){
  askConfirm('سيتم إعادة تحميل الصفحة',()=>{
    Persist.save();
    closeSettings();
    setTimeout(()=>location.reload(),300)
  })
}
function dailyReset(){
  askConfirm('⚠️ سيتم:\n• مسح كل الطلبات النشطة\n• مسح السجل\n• إعادة العداد للرقم 1\n\nهل أنت متأكد؟',()=>{
    State.orders=[];
    State.history=[];
    State.seq=0;
    $('nextnum').value=1;
    if($('quickNum'))$('quickNum').value=1;
    Persist.clear(State.storeId);
    Persist.save();
    Transport.send({
      t:'reset'
    });
    renderOrders();
    renderHist();
    closeSettings();
    toast('✅ يوم جديد من #1')
  })
}
function logoutStore(){
  askConfirm('⚠️ مسح نهائي لكل البيانات.\nهل أنت متأكد؟',()=>{
    Transport.send({
      t:'reset'
    });
    Persist.clear(State.storeId);
    lsDel('jr3:store');
    lsDel('jr3:guide_seen');
    State.orders=[];
    State.history=[];
    State.seq=0;
    State.storeId=null;
    State.storeName='';
    State.tvTicker='';
    updateMerchantHeader();
    closeSettings();
    $('m-setup').style.display='block';
    $('m-dash').style.display='none';
    goHome();
    toast('تم الخروج')
  })
}
const guideSteps=[{
  icon:'🎉',title:'أهلاً في جرّس',text:'دليل عملي من 12 خطوة يغطي كل شاشات وأزرار النظام. تقدر تتخطاه وتفتحه بأي وقت من زر «❓ دليل».'
},{
  icon:'➕',title:'طلب سريع + ملاحظات',text:'أنشئ طلباً بضغطة واحدة من شريط «طلب سريع»، وأضف ملاحظة اختيارية (طاولة، سيارة، اسم العميل)، ثم اطبع أو اعرض QR للعميل.'
},{
  icon:'🔍',title:'البحث السريع والتراجع',text:'اكتب رقم الطلب أو الملاحظة أو الرسالة، وتظهر النتائج فوراً مع زر «✅ جاهز» وزر «↩️» للتراجع إذا ضغطت بالخطأ.'
},{
  icon:'📱',title:'متابعة العميل والباركود',text:'العميل يفتح رابط طلبه أو يمسح QR بالكاميرا أو يختار صورة الباركود من المعرض مباشرة، ثم يفعّل التنبيه ويختار نغمته.'
},{
  icon:'⏱️',title:'إدارة الطلبات والنداء',text:'يعرض لك مؤقت الدقائق ومتوسط التحضير. تقدر تذكّر العميل، تستقبل نداءاته الواردة، وتصدر طباعة حرارية للكاشير.'
},{
  icon:'🏆',title:'برنامج نقاط الولاء',text:'من زر «🎁 الولاء» اختر نظاماً بسيطاً (هدف واحد) أو 3 رتب (برونزي ← فضي ← ذهبي). تقدر تحدد صلاحية النقاط بالأيام (0 = لا تنتهي) وقيمة كل 100 نقطة بالريال، وتراجع الفواتير المرسلة.'
},{
  icon:'🤝',title:'نظام الإحالات (مقفل حتى المشاركة)',text:'أكواد الإحالة والهدايا تبقى مقفلة حتى يضغط المستخدم «شارك» أو «نسخ الرابط». بعدها يفتح له الكوبون فوراً مع زر النسخ والتسوق، ويصل للطرف الثاني عند فتح الرابط.'
},{
  icon:'🔔',title:'مركز الإشعارات الداخلي',text:'زر «🔔 الإشعارات» في الصفحة الرئيسية يجمع هدايا الإحالة والكوبونات والتنبيهات مع عداد للرسائل غير المقروءة.'
},{
  icon:'🔊',title:'الأصوات والتنبيهات',text:'لكل جهة صوت خاص، والعميل يختار بين 3 نغمات مع حماية الخلفية للأندرويد والآيفون.'
},{
  icon:'📺',title:'شاشة العرض (التلفزيون)',text:'تعرض الطلبات الجاهزة بشكل بارز مع شريط أخبار متحرك، وضع داكن أو فاتح، ونطق صوتي للطلبات. انسخ رابطها من إعدادات التاجر.'
},{
  icon:'📊',title:'الإحصائيات والتقارير',text:'زر «📊 إحصائيات» يفتح لوحة تقارير كل الأزرار والنسب. بدون سيرفر تُعرض البيانات «محلي» فقط على نفس الجهاز؛ وعند ربط Cloudflare Worker D1 تتجمع زيارات كل الأجهزة «مباشر» في مكان واحد.'
},{
  icon:'📲',title:'التثبيت ومزامنة الأجهزة',text:'ثبّت التطبيق على جوالك أو الكمبيوتر أو التلفزيون، ويمكن فتح لوحة التاجر على أكثر من جهاز (كاشير + مطبخ) بنفس الكود للمزامنة التلقائية.'
}];
let guideStep=0;
function renderGuide(){
  if(typeof getAppLang==='function'&&getAppLang()==='en')setTimeout(()=>_translateDomTree(true),15);
  const s=guideSteps[guideStep];
  $('guideContent').innerHTML=`<div class="icon">${s.icon}</div><h4>${s.title}</h4><p>${s.text.replace(/\n/g,'<br>')}</p>`;
  let d='';
  for(let i=0; i<guideSteps.length; i++)d+=`<div class="d${
    i===guideStep?' on':''
  }"></div>`;
  $('guideDots').innerHTML=d;
  $('guidePrevBtn').disabled=guideStep===0;
  $('guideNextBtn').textContent=guideStep===guideSteps.length-1?'ابدأ الآن ✓':'التالي'
}
function showGuide(){
  guideStep=0;
  renderGuide();
  $('guideModal').classList.add('on');
  lsSet('jr3:guide_seen','1')
}
function closeGuide(){
  $('guideModal').classList.remove('on')
}
function guideNext(){
  if(guideStep<guideSteps.length-1){
    guideStep++;
    renderGuide()
  } else closeGuide()
}
function guidePrev(){
  if(guideStep>0){
    guideStep--;
    renderGuide()
  }
}
const INSTALL_GUIDE={
  android:'<b>🤖 أندرويد (كل المتصفحات):</b><br><br><b>• Chrome / Edge / Brave:</b> قائمة ••• → «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».<br><b>• Samsung Internet:</b> زر القائمة ≡ → «إضافة الصفحة إلى» → «الشاشة الرئيسية».<br><b>• Firefox:</b> قائمة ••• → «تثبيت» أو «إضافة إلى الشاشة الرئيسية».<br><br><b>💡 للإشعارات الفورية:</b> فعّل التنبيه داخل الطلب، واسمح بالإشعارات للمتصفح، وعطّل تحسين البطارية له لو الجهاز يقفل الخلفية.',apple:'<b>🍎 آيفون / آيباد (Safari):</b><div class="ios-visual-steps"><div class="ios-vstep"><div class="ico">⬆️</div>1. مشاركة</div><div class="ios-varr">←</div><div class="ios-vstep"><div class="ico">➕</div>2. إضافة للشاشة</div><div class="ios-varr">←</div><div class="ios-vstep"><div class="ico bell">🔔</div>3. افتح جرس</div></div><b>🟠 الطريقة ١ — إضافة للشاشة الرئيسية (= تثبيت):</b><br>1. افتح في Safari.<br>2. مشاركة ⬆️ → «إضافة إلى الشاشة الرئيسية» → إضافة.<br>3. أيقونة 🔔 بشاشة كاملة.<br><br><b>🟢 الطريقة ٢ — داخل Safari بدون تثبيت:</b><br>اترك التبويب مفتوحا؛ يعمل الجرس داخل الصفحة، لكن الإشعارات محدودة.<br><br><b>💡:</b> بعد الإضافة افتح من الأيقونة و فعّل التنبيه. إشعارات النظام من أيقونة التطبيق تحتاج iOS 16.4 أو أحدث.',tablet:'<b>📟 تابلت أندرويد / آيباد:</b><br><br><b>🟠 إضافة للشاشة الرئيسية:</b><br>• أندرويد: Chrome → ••• → إضافة للشاشة الرئيسية.<br>• آيباد: Safari → ⬆️ → إضافة للشاشة الرئيسية.<br><br><b>🟢 تثبيت كامل:</b><br>• أندرويد: زر التثبيت أو ••• → تثبيت.<br>• آيباد: الإضافة = التثبيت.<br><br><b>📐:</b> الواجهة تتكيف تلقائيا (عمودي/أفقي).',pc:'<b>💻 كمبيوتر (Windows / Mac):</b><br><br><b>🟠 إنشاء اختصار:</b><br>1. Chrome/Edge → ••• → أدوات إضافية → إنشاء اختصار.<br>2. علّم «فتح كنافذة».<br><br><b>🟢 تثبيت كامل:</b><br>أيقونة ⊕ بشريط العنوان أو زر التثبيت → وافق.<br><br><b>📐:</b> يتكيف مع أي دقة شاشة.',tv:'<b>📺 تلفزيون / شاشة عرض (كل الأنظمة):</b><br><br><b>• Android TV / Google TV / Fire TV:</b> افتح المتصفح (مثل TV Bro أو Chrome) → الصق رابط الشاشة من إعدادات التاجر → أضفه للمفضلة.<br><b>• Samsung Tizen / LG webOS:</b> افتح متصفح التلفزيون → الصق رابط الشاشة → اضغط OK بالريموت لتفعيل الصوت وزر 🖥️ ملء الشاشة.<br><b>• Apple TV (AirPlay) / Chromecast:</b> اعرض شاشة الجوال أو الكمبيوتر مباشرة.<br><b>ℹ️ ملاحظة:</b> أجهزة Roku OS لا تحتوي على متصفح ويب قياسي لتشغيل التطبيق.'
};
function showInstall(d){
  $$('.inst-tab').forEach(el=>el.classList.toggle('on',el.dataset.d===d));
  const logoPreview='<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;padding:10px 12px;background:rgba(249,115,22,.1);border:1px solid rgba(249,115,22,.3);border-radius:14px"><div style="width:48px;height:48px;border-radius:12px;background:linear-gradient(135deg,#fb923c,#ea580c);display:flex;align-items:center;justify-content:center;font-size:26px;flex:0 0 auto;box-shadow:0 4px 12px rgba(0,0,0,.25);overflow:hidden"><img src="./icon-192.png" alt="شعار جرّس" style="width:100%;height:100%;object-fit:cover;display:block" onerror="this.style.display=\'none\';this.parentNode.textContent=\'🔔\';"></div><div style="text-align:right"><div style="font-weight:800;font-size:15px;color:#fff">جرّس | نظام البيجر الذكي</div><div style="font-size:12px;color:#cbd5e1">هذا هو الشعار الذي سيظهر على شاشة جهازك</div></div></div>';
  const choiceBox=location.protocol==='file:'
  ?'<div style="margin-bottom:10px;padding:10px;background:rgba(245,158,11,.15);border:1px solid rgba(245,158,11,.4);color:#fbbf24;border-radius:10px;font-size:12px;font-weight:700">⚠️ التثبيت كتطبيق يتطلب رفع الملفات على رابط HTTPS (https://jarres.starsworld0.com/) وليس فتح الملف محلياً.</div>'
  :(deferredPrompt
  ?'<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px"><button class="btn btn-ok" style="width:100%" onclick="triggerNativeInstall()">📲 تثبيت التطبيق كامل (مستقل)</button><button class="btn btn-g sm" style="width:100%" onclick="toast(\'اتبع خطوات الإضافة العادية بالأسفل ⬇️\')">🏠 إضافة عادية للشاشة الرئيسية (اختصار)</button></div>'
  :'<div style="margin-bottom:10px;padding:10px 12px;background:rgba(59,130,246,.1);border:1px solid rgba(59,130,246,.25);border-radius:10px;font-size:12px;color:#93c5fd;line-height:1.6">يمكنك اختيار <b>الإضافة العادية للشاشة الرئيسية</b> أو <b>التثبيت الكامل</b> من قائمة متصفحك بالخطوات الموضحة بالأسفل.</div>');
  const custPin=(State.role==='customer'&&State.customer&&State.customer.num&&!State.customer.done)?`<div style="margin-bottom:10px;padding:10px 12px;background:rgba(16,185,129,.14);border:1px solid rgba(16,185,129,.35);color:#6ee7b7;border-radius:10px;font-size:12.5px;font-weight:700">🔔 بعد الإضافة أو التثبيت الآن، سيفتح التطبيق مباشرة على طلبك رقم #${State.customer.num} — وتقدر ترجع له بضغطة وحدة.</div>`:'';
  $('installBody').innerHTML=logoPreview+custPin+choiceBox+(INSTALL_GUIDE[d]||INSTALL_GUIDE.android);
  $('installModal').classList.add('on');
  if(typeof getAppLang==='function'&&getAppLang()==='en')setTimeout(()=>_translateDomTree(true),15);
}
function openInstallHelp(){
  try{
    if(window.JarresAnalytics)JarresAnalytics.track('install_open');
  } catch(_){
  }
  if($('settingsModal'))$('settingsModal').classList.remove('on');
  const ua=navigator.userAgent;
  let d='pc';
  if(/smart-?tv|tizen|webos|bravia|aquos|googletv|android tv/i.test(ua))d='tv';
  else if(/ipad/i.test(ua)||(/android/i.test(ua)&&!/mobile/i.test(ua)))d='tablet';
  else if(isIosDevice())d='apple';
  else if(/android/i.test(ua))d='android';
  showInstall(d)
}
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();
  deferredPrompt=e;
  const b=$('ibar');
  if(b){
    b.textContent='📲 تثبيت التطبيق الآن';
    b.classList.remove('hide')
  };
  updateInstallBtn()
});
window.addEventListener('appinstalled',()=>{
  deferredPrompt=null;
  updateInstallBtn();
  toast('✅ تم تثبيت التطبيق')
});
function triggerNativeInstall(){
  if(deferredPrompt){
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(()=>{
      deferredPrompt=null;
      const b=$('ibar');
      if(b)b.textContent='📲 تثبيت التطبيق';
      updateInstallBtn();
    });
  } else{
    toast('اتبع خطوات الإضافة بالأسفل لجهازك');
  }
}
function installPWA(){
  try{
    if(window.JarresAnalytics)JarresAnalytics.track('install');
  } catch(_){
  }
  openInstallHelp();
}
updateInstallBtn();
[['sname',()=>createSession()],['quickNum',()=>createQuickOrder()],['quickNote',()=>createQuickOrder()],['nextnum',()=>{
  if(createOrder(true))switchTab('orders')
}],['newNote',()=>{
  if(createOrder(true))switchTab('orders')
}],['tvcode',()=>openTv()],['editName',()=>updateStoreName()],['editTvTicker',()=>updateTvTicker()],['noteModalInp',()=>saveOrderNote()],['editPromoBanner',()=>{
  if(typeof updatePromoBanner==='function')updatePromoBanner()
}],['editStorePhone',()=>{
  if(typeof saveStoreContact==='function')saveStoreContact()
}],['editStoreMapUrl',()=>{
  if(typeof saveStoreContact==='function')saveStoreContact()
}],['editStoreWebUrl',()=>{
  if(typeof saveStoreContact==='function')saveStoreContact()
}],['editNotePresets',()=>{
  if(typeof saveCustomNotePresets==='function')saveCustomNotePresets()
}],['editBrandLogo',()=>{
  if(typeof saveBrandConfig==='function')saveBrandConfig()
}],['kioskOrderInp',()=>enterKioskOrder()],['custIssueInp',()=>sendCustIssue()],['curbsideInp',()=>{
  if(typeof sendCurbsideArrival==='function')sendCurbsideArrival()
}],['branchNameInp',()=>{
  if(typeof saveBranchAndPin==='function')saveBranchAndPin()
}],['ownerPinInp',()=>{
  if(typeof saveBranchAndPin==='function')saveBranchAndPin()
}]].forEach(([id,fn])=>{
  const el=$(id);
  if(el)el.addEventListener('keydown',e=>{
    if(e.key==='Enter'){
      e.preventDefault();
      fn()
    }
  })
});
if('speechSynthesis'in window){
  try{
    speechSynthesis.getVoices()
  } catch(e){
  }
  try{
    speechSynthesis.onvoiceschanged=()=>speechSynthesis.getVoices()
  } catch(e){
  }
}
Transport.init();
route();
addEventListener('hashchange',route);
let lastWakeSync=0;
function syncOnWake(){
  const now=Date.now();
  if(now-lastWakeSync<2500)return;
  lastWakeSync=now;
  Transport.reconnectIfNeeded();
  if(State.role==='customer'){
    stopTitleFlash();
    if(State.customer.ready&&typeof clearEscalatedReadyAlert==='function')clearEscalatedReadyAlert();
    if(State.customer.num&&!State.customer.done){
      State.customer.retries=0;
      Transport.send({
        t:'scan',num:State.customer.num
      });
      if(!State.customer.ready)startCustomerRetry();
      if(!wakeLock)requestWakeLock()
    }
  }
  if(State.role==='merchant'&&State.storeId){
    Transport.announce();
    Transport.send({
      t:'m_sync_req',from:merchantNodeId
    });
    if(State.orders.length&&!wakeLock)requestWakeLock()
  }
  if(State.role==='tv'){
    Transport.send({
      t:'tvhi'
    });
    if(!wakeLock)requestTvWakeLock()
  }
  if(State.role==='counter'){
    Transport.send({
      t:'tvhi'
    });
    if(!wakeLock)requestWakeLock()
  }
}
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'){
    if(getBgKeepAliveMode()!=='always')pauseKeepAliveSoft();
    syncOnWake()
  } else{
    if(State.role==='customer'&&!State.customer.ready&&!State.customer.done&&getBgKeepAliveMode()==='smart'){
      startBgKeepAlive()
    }
  }
});
window.addEventListener('pageshow',()=>syncOnWake());
if(navigator.serviceWorker&&typeof navigator.serviceWorker.addEventListener==='function'){
  navigator.serviceWorker.addEventListener('message',e=>{
    if(!e.data)return;
    if(e.data.type==='jarres_ack_done'){
      if(State.role==='customer'&&!State.customer.done&&(!e.data.orderNum||String(e.data.orderNum)===String(State.customer.num))){
        customerDone(true);
      }
    } else if(e.data.type==='jarres_notif_opened'){
      if(State.role==='customer'&&!State.customer.done){
        if(typeof clearEscalatedReadyAlert==='function')clearEscalatedReadyAlert();
        stopTitleFlash();
        if(State.alertInterval){
          clearInterval(State.alertInterval);
          State.alertInterval=null
        }
        try{
          vibrate(0)
        } catch(_){
        }
        if(typeof wakeOledDim==='function')wakeOledDim();
      }
    }
  })
}
window.addEventListener('online',()=>syncOnWake());
window.addEventListener('offline',()=>Transport._upd());
window.addEventListener('beforeunload',e=>{
  if(State.role==='merchant'&&State.orders.length>0){
    e.preventDefault();
    e.returnValue=''
  }
});
window.addEventListener('pagehide',()=>{
  if(State.role==='merchant')Persist.save()
});
document.addEventListener('keydown',e=>{
  if(State.role==='tv'){
    const u=$('tvunlock');
    if(u&&u.style.display!=='none'&&(e.key==='Enter'||e.key===' '||e.key==='Accept'||e.key==='Select'||e.keyCode===13||e.keyCode===23)){
      e.preventDefault();
      unlockTv()
    }
  }
});
['settingsModal','noteModal','receiptModal','guideModal','installModal','confirmModal','kioskModal'].forEach(id=>{
  const m=$(id);
  if(m)m.addEventListener('click',e=>{
    if(e.target===m)m.classList.remove('on')
  })
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    ['settingsModal','noteModal','receiptModal','guideModal','installModal','confirmModal','kioskModal','custLookupModal','dailyStatsModal','ratingModal','storeLinksQrModal','payModal','custPhoneModal','incomingCallModal','loyaltyModal','myLoyaltyModal','notifModal','qrScanModal','waitGameModal'].forEach(id=>{
      const m=$(id);
      if(m)m.classList.remove('on')
    });
    if(typeof stopQrScanner==='function'&&qrScanActive)stopQrScanner()
  }
});
let counterTimer=null,counterCurrentNum=null;
function copyCounterLink(){
  if(!State.storeId)return toast('أنشئ جلسة المحل أولاً');
  const u=`${baseAppUrl()}#counter/${encodeURIComponent(State.storeId)}?store=${encodeURIComponent(State.storeName||'المحل')}`;
  copyText(u,'✅ تم نسخ رابط شاشة الكاونتر (QR)');
}
function updateCounterPromo(txt){
  const el=$('counterPromoBox');
  if(!el)return;
  const t=String(txt||'').trim();
  if(t){
    el.textContent=t;
    el.style.display='block'
  } else{
    el.textContent='';
    el.style.display='none'
  }
}
function resetCounterIdle(){
  clearTimeout(counterTimer);
  counterCurrentNum=null;
  if($('counterQrState'))$('counterQrState').style.display='none';
  if($('counterIdle'))$('counterIdle').style.display='flex';
  if($('counterScanMsg'))$('counterScanMsg').textContent='';
}
function showCounterOrder(num,note){
  if(!State.storeId||!num)return;
  counterCurrentNum=num;
  if($('counterIdle'))$('counterIdle').style.display='none';
  if($('counterQrState'))$('counterQrState').style.display='flex';
  if($('counterOrderNum'))$('counterOrderNum').textContent='#'+num;
  const ne=$('counterOrderNote');
  if(ne){
    if(note){
      ne.textContent='🏷️ '+note;
      ne.style.display='inline-block'
    } else{
      ne.style.display='none'
    }
  }
  if($('counterScanMsg'))$('counterScanMsg').textContent='';
  const u=`${baseAppUrl()}?c=${encodeURIComponent(State.storeId)}/${num}&store=${encodeURIComponent(State.storeName||'المحل')}`;
  const img=$('counterQrImg');
  if(img){
    if(qrCache[u]){
      img.src=qrCache[u]
    }
    else if(typeof QRCode!=='undefined'&&QRCode&&typeof QRCode.toDataURL==='function'){
      QRCode.toDataURL(u,{
        width:420,margin:2
      }).then(d=>{
        qrCache[u]=d;
        img.src=d
      }).catch(()=>{
        img.src='https://api.qrserver.com/v1/create-qr-code/?size=420x420&data='+encodeURIComponent(u)
      })
    }
    else{
      img.src='https://api.qrserver.com/v1/create-qr-code/?size=420x420&data='+encodeURIComponent(u)
    }
  }
  clearTimeout(counterTimer);
  counterTimer=setTimeout(resetCounterIdle,45000);
}
function enterCounter(h){
  State.role='counter';
  stopTimers();
  hideAll();
  const parts=h.split('/');
  if(parts.length<2)return enterHome();
  State.storeId=parts[1].split('?')[0];
  State.storeName=decodeURIComponent((h.split('store=')[1]||'').split('&')[0]||'المحل');
  if($('counterStoreName'))$('counterStoreName').textContent=State.storeName;
  if($('counterWelcomeStore'))$('counterWelcomeStore').textContent=State.storeName;
  updateCounterPromo('');
  resetCounterIdle();
  show('v-counter');
  document.body.classList.remove('cust');
  updateInstallBtn();
  requestWakeLock();
  Transport.subscribe();
  setTimeout(()=>Transport.send({
    t:'tvhi'
  }),400);
}
function enterKiosk(h){
  State.role='kiosk';
  stopTimers();
  hideAll();
  const parts=h.split('/');
  if(parts.length<2)return enterHome();
  State.storeId=parts[1].split('?')[0];
  State.storeName=decodeURIComponent((h.split('store=')[1]||'').split('&')[0]||'المحل');
  $('kioskStore').textContent=State.storeName;
  SharedRoute.save(`#k/${State.storeId}?store=${encodeURIComponent(State.storeName)}`,{
    storeId:State.storeId,storeName:State.storeName
  });
  const inp=$('kioskOrderInp');
  if(inp){
    inp.value='';
    setTimeout(()=>inp.focus(),60)
  }
  show('v-kiosk');
  document.body.classList.add('cust');
  releaseWakeLock();
  updateInstallBtn();
}
function enterKioskOrder(){
  const raw=$('kioskOrderInp')?$('kioskOrderInp').value.trim():'';
  const num=parseInt(raw,10);
  if(!num||num<1)return toast('أدخل رقم طلب صحيح');
  location.href=`${baseAppUrl()}?c=${encodeURIComponent(State.storeId)}/${num}&store=${encodeURIComponent(State.storeName)}#c/${encodeURIComponent(State.storeId)}/${num}?store=${encodeURIComponent(State.storeName)}`;
}
function kioskLink(){
  return`${baseAppUrl()}#k/${State.storeId}?store=${encodeURIComponent(State.storeName)}`
}
function openKioskModal(){
  if(!State.storeId)return;
  const u=kioskLink();
  const el=$('kioskQrUrl');
  if(el)el.textContent=u;
  const img=$('kioskQrImg');
  if(img){
    if(qrCache[u]){
      img.src=qrCache[u]
    }
    else if(typeof QRCode!=='undefined'&&QRCode&&typeof QRCode.toDataURL==='function'){
      QRCode.toDataURL(u,{
        width:400,margin:2
      }).then(d=>{
        qrCache[u]=d;
        img.src=d
      }).catch(()=>{
        img.src='https://api.qrserver.com/v1/create-qr-code/?size=400x400&data='+encodeURIComponent(u)
      })
    }
    else{
      img.src='https://api.qrserver.com/v1/create-qr-code/?size=400x400&data='+encodeURIComponent(u)
    }
  }
  const m=$('kioskModal');
  if(m)m.classList.add('on');
}
function closeKioskModal(){
  const m=$('kioskModal');
  if(m)m.classList.remove('on')
}
function dlKioskQR(){
  const img=$('kioskQrImg');
  if(!img||!img.src)return toast('الباركود غير جاهز');
  dlBlobOrUrl(img.src,`jarres-counter-${State.storeId}.png`)
}
function copyKioskLink(){
  copyText(kioskLink(),'✅ تم نسخ رابط الكاونتر الثابت')
}
function printKioskQR(){
  const img=$('kioskQrImg');
  if(!img||!img.src)return toast('الباركود غير جاهز');
  const html=`<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>باركود الكاونتر — ${esc(State.storeName)}</title><style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:'Tajawal',Arial,sans-serif;padding:34px;text-align:center;background:#fff;color:#0f172a}.box{max-width:460px;margin:0 auto;border:4px solid #f97316;border-radius:24px;padding:28px}.store{font-size:30px;font-weight:900;color:#f97316;margin-bottom:8px}.sub{font-size:18px;font-weight:700;margin-bottom:18px}.qr img{width:300px;height:300px;display:block;margin:0 auto}.steps{margin-top:18px;background:#fff7ed;border:1px solid #fed7aa;border-radius:14px;padding:14px;font-size:15px;line-height:1.9;font-weight:600}@media print{.no-print{display:none}}</style></head><body><div class="box"><div class="store">🔔 ${esc(State.storeName)}</div><div class="sub">امسح الباركود لمتابعة طلبك</div><div class="qr"><img src="${
    img.src
  }" alt="QR"></div><div class="steps">1️⃣ امسح الباركود بكاميرا جوالك<br>2️⃣ اكتب رقم طلبك أو فاتورتك<br>3️⃣ يرن جوالك أول ما يجهز الطلب</div></div><div class="no-print" style="margin-top:24px"><button onclick="window.print()" style="padding:12px 28px;background:#f97316;color:#fff;border:none;border-radius:10px;font-size:16px;font-weight:700;cursor:pointer">🖨️ طباعة لوحة الكاونتر</button></div></body></html>`;
  printHtmlDoc(html,'✅ لوحة الكاونتر جاهزة للطباعة');
}
function updateAutoRemindBtn(){
  const b=$('autoRemindBtn');
  if(!b)return;
  b.classList.toggle('on',autoRemindMins>0);
  b.textContent=autoRemindMins>0?`🔁 نداء تلقائي: ${autoRemindMins} د`:'🔁 نداء تلقائي: إيقاف';
}
function toggleAutoRemind(){
  autoRemindMins=autoRemindMins===0?3:(autoRemindMins===3?5:0);
  lsSet('jr3:autoRemind',String(autoRemindMins));
  updateAutoRemindBtn();
  toast(autoRemindMins?`🔁 نداء تلقائي بعد ${autoRemindMins} دقائق للطلبات غير المستلمة`:'🔕 تم إيقاف النداء التلقائي');
}
function renderDailySummary(){
  const box=$('dailySummary');
  if(!box)return;
  const todayKey=getDateKey(Date.now());
  const today=State.history.filter(o=>getDateKey(o.doneAt||o.at)===todayKey);
  if(!today.length){
    box.innerHTML='';
    return
  }
  const avg=calcAvgPrep();
  const hours={
  };
  today.forEach(o=>{
    const h=new Date(o.at||o.doneAt).getHours();
    hours[h]=(hours[h]||0)+1
  });
  let peakH=null,peakC=0;
  Object.keys(hours).forEach(h=>{
    if(hours[h]>peakC){
      peakC=hours[h];
      peakH=Number(h)
    }
  });
  const peakStr=peakH!==null?(String(peakH).padStart(2,'0')+':00'):'—';
  const rated=today.filter(o=>o.rating);
  const pos=rated.filter(o=>o.rating.indexOf('ممتاز')>=0||o.rating.indexOf('جيد')>=0).length;
  const satStr=rated.length?Math.round((pos/rated.length)*100)+'%':'—';
  box.innerHTML=`<div class="daily-sum"><div class="sum-head"><h4>📊 ملخص اليوم (${today.length} طلب)</h4><button type="button" class="btn btn-ok sm" style="flex:0 0 auto;padding:8px 14px" onclick="exportDailyCSV()">📥 تصدير Excel (CSV)</button></div><div class="sum-grid"><div class="sum-card"><b>${today.length}</b><span>طلبات منتهية</span></div><div class="sum-card"><b>${avg}</b><span>متوسط التحضير</span></div><div class="sum-card"><b>${peakStr}</b><span>ساعة الذروة</span></div><div class="sum-card"><b>${satStr}</b><span>رضا العملاء</span></div></div></div>`;
}
function exportDailyCSV(){
  const todayKey=getDateKey(Date.now());
  const today=State.history.filter(o=>getDateKey(o.doneAt||o.at)===todayKey);
  if(!today.length)return toast('لا توجد طلبات اليوم للتصدير');
  const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
  const rows=[['رقم الطلب','الملاحظة','وقت الإنشاء','وقت الجهوزية','وقت الاستلام','مدة التحضير (دقيقة)','طريقة التسليم','التقييم'].map(q).join(',')];
  today.forEach(o=>{
    const prep=(o.readyAt&&o.at&&o.readyAt>=o.at)?Math.round((o.readyAt-o.at)/60000):'';
    rows.push([o.num,o.note||'',o.at?fmtTime(o.at):'',o.readyAt?fmtTime(o.readyAt):'',o.doneAt?fmtTime(o.doneAt):'',prep,o.via||'',o.rating||''].map(q).join(','));
  });
  try{
    const blob=new Blob(['\uFEFF'+rows.join('\n')],{
      type:'text/csv;charset=utf-8'
    });
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download=`jarres-report-${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast('✅ تم تصدير تقرير اليوم بصيغة CSV');
  } catch(_){
    toast('تعذر التصدير')
  }
}
const kInp=$('kioskOrderInp');
if(kInp)kInp.addEventListener('keydown',e=>{
  if(e.key==='Enter'){
    e.preventDefault();
    enterKioskOrder()
  }
});
['kioskModal'].forEach(id=>{
  const m=$(id);
  if(m)m.addEventListener('click',e=>{
    if(e.target===m)m.classList.remove('on')
  })
});
let autoDailyReset=lsGet('jr3:auto_reset')==='1';
function updateAutoDailyResetBtn(){
  const b=$('autoDailyResetBtn');
  if(!b)return;
  b.textContent=autoDailyReset?'🗓️ التصفير التلقائي يومياً: مفعّل':'🗓️ التصفير التلقائي يومياً: متوقف';
  b.classList.toggle('on',autoDailyReset)
}
function toggleAutoDailyReset(){
  autoDailyReset=!autoDailyReset;
  lsSet('jr3:auto_reset',autoDailyReset?'1':'0');
  if(autoDailyReset)lsSet('jr3:last_day',getDateKey(Date.now()));
  updateAutoDailyResetBtn();
  toast(autoDailyReset?'✅ تم تفعيل التصفير التلقائي للترقيم كل يوم':'⏹ تم إيقاف التصفير التلقائي')
}
function checkAutoDailyReset(){
  if(!autoDailyReset||State.role!=='merchant')return;
  const today=getDateKey(Date.now()),prev=lsGet('jr3:last_day','');
  if(!prev){
    lsSet('jr3:last_day',today);
    return
  }
  if(prev!==today){
    lsSet('jr3:last_day',today);
    State.seq=0;
    if($('nextnum'))$('nextnum').value=1;
    if($('quickNum'))$('quickNum').value=1;
    Persist.save();
    renderOrders();
    toast('🌅 يوم جديد! تم تصفير ترقيم الطلبات تلقائياً إلى #1')
  }
}
function toggleCustIssue(){
  const box=$('custIssueBox');
  if(!box)return;
  const show=box.style.display==='none';
  box.style.display=show?'block':'none';
  if(show&&$('custIssueInp'))setTimeout(()=>$('custIssueInp').focus(),50)
}
function sendCustIssue(preset){
  if(!State.storeId||!State.customer.num)return;
  const inp=$('custIssueInp');
  const txt=(preset||(inp?inp.value:'')).trim();
  if(!txt)return toast('اكتب رسالتك أولاً');
  Transport.send({
    t:'cust_msg',num:State.customer.num,text:txt.slice(0,160),ts:Date.now()
  });
  if(inp&&!preset)inp.value='';
  const box=$('custIssueBox');
  if(box)box.style.display='none';
  toast('✅ تم إرسال رسالتك للكاشير')
}
window.JARRES_PUSH_CONFIG = window.JARRES_PUSH_CONFIG || {
  vapidPublicKey: '',
  subscribeUrl: ''
};
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; ++i) out[i] = raw.charCodeAt(i);
  return out;
}
async function subscribeWebPush() {
  const cfg = window.JARRES_PUSH_CONFIG;
  if (!cfg || !cfg.vapidPublicKey || !cfg.subscribeUrl) return false;
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return false;
  try {
    const reg = await navigator.serviceWorker.ready;
    if (!reg || !reg.pushManager) return false;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(cfg.vapidPublicKey)
      });
    }
    await fetch(cfg.subscribeUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        subscription: sub,
        storeId: State.storeId || '',
        orderNum: State.customer && State.customer.num ? State.customer.num : null
      })
    });
    return true;
  } catch (_) {
    return false;
  }
}
/* === v9.0: Offline Sync Queue + Branch/Owner PIN === */
function saveBranchAndPin() {
  const b = $('branchNameInp') ? $('branchNameInp').value.trim() : '';
  const p = $('ownerPinInp') ? $('ownerPinInp').value.trim() : '';
  lsSet('jr3:branchName', b);
  if (p) lsSet('jr3:ownerPin', p);
  else lsDel('jr3:ownerPin');
  toast(p ? '✅ تم حفظ الفرع وتفعيل رمز المالك' : '✅ تم حفظ الفرع بدون رمز');
}
function checkOwnerPin(actionLabel) {
  const pin = lsGet('jr3:ownerPin', '');
  if (!pin) return true;
  if (typeof prompt !== 'function') return true;
  const entered = prompt('🔒 أدخل رمز المالك لتنفيذ: ' + actionLabel);
  if (entered === null) return false;
  if (entered.trim() !== pin) {
    toast('❌ رمز المالك غير صحيح');
    return false;
  }
  return true;
}
function openCustomerLookup(){
  const l=LastOrder.load();
  if(l&&l.num&&l.storeId){
    returnToLastOrder();
    return
  }
  const m=$('custLookupModal');
  if(!m)return;
  const sInp=$('lookupStoreInp'),nInp=$('lookupNumInp');
  if(sInp&&State.storeId&&!sInp.value)sInp.value=State.storeId;
  if(nInp)nInp.value='';
  m.classList.add('on');
}
function closeCustomerLookup(){
  const m=$('custLookupModal');
  if(m)m.classList.remove('on')
}
function openCustomerByPastedLink(){
  const inp = $('custPasteLinkInp');
  const raw = inp ? String(inp.value || '').trim() : '';
  const isEn = (typeof getAppLang==='function' && getAppLang()==='en');
  if(!raw){
    toast(isEn ? '⚠️ Paste your full order link first' : '⚠️ الصق رابط طلبك الكامل أولاً');
    return;
  }
  const safe = _sanitizeSafeUrl(raw);
  if(!safe || (safe.indexOf('?c=') === -1 && safe.indexOf('&c=') === -1 && safe.indexOf('#c/') === -1)){
    toast(isEn ? '⚠️ Invalid order link — must be a full Jarres link with ?c=' : '⚠️ رابط غير صالح — يجب أن يكون رابط طلب جرّس كامل يحتوي على ?c=');
    return;
  }
  try {
    const u = new URL(safe);
    if(u.origin !== location.origin){
      toast(isEn ? '⚠️ Link must belong to this site' : '⚠️ يجب أن يكون الرابط تابعاً لهذا الموقع فقط');
      return;
    }
    closeCustomerLookup();
    location.href = u.href;
  } catch(_) {
    toast(isEn ? '⚠️ Invalid link format' : '⚠️ صيغة الرابط غير صحيحة');
  }
}
function goToLookupOrder(){
  toast('📷 لخصوصية الطلبات، امسح باركود طلبك بالكاميرا لفتحه');
  openQrScanner();
}
/* === v11.5: In-App QR Camera Scanner + Simulated Call Ping === */
let qrScanStream = null;
let qrScanRaf = null;
let qrScanActive = false;
let lastMerchantCallAt = 0;
let activeIncomingCallNum = null;
let callCooldownTimer = null;
const MERCHANT_CALL_COOLDOWN_MS = 45000;
function parseQrOrderUrl(raw){
  if(!raw) return null;
  const s = String(raw).trim();
  const hm = s.match(/#c\/([^\/?#&]+)\/(\d+)/i);
  if(hm) return {
    storeId: decodeURIComponent(hm[1]), num: parseInt(hm[2], 10)
  };
  const qm = s.match(/[?&]c=([^\/&#]+)\/(\d+)/i);
  if(qm) return {
    storeId: decodeURIComponent(qm[1]), num: parseInt(qm[2], 10)
  };
  return null;
}
function handleDetectedQr(raw){
  const parsed = parseQrOrderUrl(raw);
  if(!parsed || !parsed.storeId || !parsed.num) return false;
  stopQrScanner();
  closeCustomerLookup();
  LastOrder.save(parsed.num, parsed.storeId, 'المحل');
  toast(`✅ تم قراءة الطلب #${parsed.num}`);
  location.href = `${baseAppUrl()}?c=${encodeURIComponent(parsed.storeId)}/${parsed.num}#c/${encodeURIComponent(parsed.storeId)}/${parsed.num}`;
  return true;
}
async function openQrScanner(){
  try{
    if(window.JarresAnalytics)JarresAnalytics.track('qr_open');
  } catch(_){
  }
  closeCustomerLookup();
  const m = $('qrScanModal');
  const st = $('qrScanStatus');
  const video = $('qrScanVideo');
  const isEn = typeof getAppLang === 'function' && getAppLang() === 'en';
  if(!m) return;
  m.classList.add('on');
  qrScanActive = true;
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    if(st) st.textContent = isEn
    ? 'Camera API is unavailable here. Use HTTPS or tap "Choose QR Image" below.'
    : 'الكاميرا غير متاحة في هذا المتصفح (يتطلب HTTPS). استخدم زر «اختيار صورة باركود» بالأسفل أو أدخل رقم الطلب يدوياً.';
    return;
  }
  try {
    if(st) st.textContent = isEn ? 'Requesting camera permission…' : 'جارٍ طلب إذن الكاميرا وفتح العدسة…';
    try {
      qrScanStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: {
            ideal: 'environment'
          }
        },
        audio: false
      });
    } catch(_) {
      qrScanStream = await navigator.mediaDevices.getUserMedia({
        video: true, audio: false
      });
    }
    if(!qrScanActive){
      stopQrScanner();
      return;
    }
    if(video){
      video.setAttribute('playsinline', 'true');
      video.muted = true;
      video.srcObject = qrScanStream;
      await video.play().catch(()=>{
      });
    }
  } catch(err) {
    const denied = err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
    if(st) st.textContent = denied
    ? (isEn
    ? 'Camera permission denied. Enable Camera in browser/iOS Settings or choose a QR image.'
    : 'تم رفض إذن الكاميرا. اسمح بالكاميرا من إعدادات المتصفح/الجهاز أو استخدم زر «اختيار صورة باركود».')
    : (isEn
    ? 'Could not start camera. Choose a QR image or enter Store Code + Order #.'
    : 'تعذر تشغيل الكاميرا الآن. جرّب زر «اختيار صورة باركود» أو الصق رابط الطلب الكامل في نافذة «متابعة طلبي».');
    return;
  }
  // Path 1: Native BarcodeDetector (Chrome / Android / Edge)
  if(typeof BarcodeDetector === 'function'){
    let detector = null;
    try {
      detector = new BarcodeDetector({
        formats: ['qr_code']
      });
    } catch(_) {
    }
    if(detector){
      if(st) st.textContent = isEn ? 'Point camera at your order QR code…' : 'وجّه الكاميرا نحو باركود طلبك…';
      const scanNative = async () => {
        if(!qrScanActive) return;
        try {
          if(video && video.readyState >= 2){
            const codes = await detector.detect(video);
            if(codes && codes.length){
              for(const c of codes){
                if(c.rawValue && handleDetectedQr(c.rawValue)) return;
              }
            }
          }
        } catch(_) {
        }
        qrScanRaf = requestAnimationFrame(scanNative);
      };
      qrScanRaf = requestAnimationFrame(scanNative);
      return;
    }
  }
  // Path 2: jsQR canvas decoder (iOS Safari / iPhone Home Screen PWA)
  if(typeof jsQR === 'function'){
    if(st) st.textContent = isEn ? 'Point camera at your order QR code…' : 'وجّه الكاميرا نحو باركود طلبك…';
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', {
      willReadFrequently: true
    });
    let lastTick = 0;
    const scanJsQr = (ts) => {
      if(!qrScanActive) return;
      try {
        if(video && video.readyState >= 2 && video.videoWidth > 0 && ctx && ts - lastTick > 140){
          lastTick = ts;
          const scale = Math.min(1, 480 / video.videoWidth);
          canvas.width = Math.max(1, Math.floor(video.videoWidth * scale));
          canvas.height = Math.max(1, Math.floor(video.videoHeight * scale));
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const found = jsQR(img.data, img.width, img.height, {
            inversionAttempts: 'dontInvert'
          });
          if(found && found.data && handleDetectedQr(found.data)) return;
        }
      } catch(_) {
      }
      qrScanRaf = requestAnimationFrame(scanJsQr);
    };
    qrScanRaf = requestAnimationFrame(scanJsQr);
    return;
  }
  if(st) st.textContent = isEn
  ? 'Camera is open, but QR decoder is offline. Tap "Choose QR Image" or enter Order # manually.'
  : 'الكاميرا تعمل الآن، لكن قارئ الباركود غير محمّل (تأكد من الإنترنت) أو اختر صورة الباركود.';
}
function stopQrScanner(){
  qrScanActive = false;
  if(qrScanRaf){
    try{
      cancelAnimationFrame(qrScanRaf);
    } catch(_){
    }
    qrScanRaf = null;
  }
  if(qrScanStream){
    try{
      qrScanStream.getTracks().forEach(t => t.stop());
    } catch(_){
    }
    qrScanStream = null;
  }
  const video = $('qrScanVideo');
  if(video){
    try{
      video.srcObject = null;
    } catch(_){
    }
  }
  const m = $('qrScanModal');
  if(m) m.classList.remove('on');
}
async function decodeQrFromImageSource(src){
  if(typeof BarcodeDetector === 'function'){
    try {
      const detector = new BarcodeDetector({
        formats: ['qr_code']
      });
      const codes = await detector.detect(src);
      if(codes && codes.length){
        for(const c of codes){
          if(c.rawValue) return c.rawValue;
        }
      }
    } catch(_) {
    }
  }
  if(typeof jsQR === 'function'){
    try {
      const w = src.width || src.naturalWidth || 0;
      const h = src.height || src.naturalHeight || 0;
      if(w > 0 && h > 0){
        const scale = Math.min(1, 900 / Math.max(w, h));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(w * scale));
        canvas.height = Math.max(1, Math.floor(h * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const found = jsQR(img.data, img.width, img.height, {
          inversionAttempts: 'attemptBoth'
        });
        if(found && found.data) return found.data;
      }
    } catch(_) {
    }
  }
  return null;
}
async function handleQrScanFile(ev){
  const file = ev && ev.target && ev.target.files ? ev.target.files[0] : null;
  if(!file) return;
  try{
    if(window.JarresAnalytics)JarresAnalytics.track('qr_image_scan');
  } catch(_){
  }
  const st = $('qrScanStatus');
  const isEn = typeof getAppLang === 'function' && getAppLang() === 'en';
  try {
    let imgSrc = null;
    if(typeof createImageBitmap === 'function'){
      imgSrc = await createImageBitmap(file);
    } else if(typeof FileReader === 'function' && typeof Image === 'function'){
      imgSrc = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = reject;
          im.src = reader.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }
    if(!imgSrc) throw new Error('no-image-loader');
    const raw = await decodeQrFromImageSource(imgSrc);
    if(raw && handleDetectedQr(raw)){
      if(ev.target) ev.target.value = '';
      return;
    }
    if(st) st.textContent = isEn ? 'No Jarres order QR code found in this image.' : 'لم يتم العثور على باركود طلب جرّس في هذه الصورة.';
  } catch(_) {
    if(st) st.textContent = isEn ? 'Could not read image. Try a clearer photo or enter Order # manually.' : 'تعذر قراءة الصورة. جرّب صورة أوضح أو أدخل الرقم يدوياً.';
  }
  if(ev.target) ev.target.value = '';
}
function playIncomingCallRing(){
  try {
    ensureAC();
    if(AC && AC.state === 'suspended') AC.resume();
    if(!AC) return;
    const now = AC.currentTime;
    const freqs = [880, 1174.66];
    [0, 0.35].forEach(offset => {
      freqs.forEach((f, i) => {
        const osc = AC.createOscillator();
        const gain = AC.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + offset + i * 0.1);
        gain.gain.setValueAtTime(0.0001, now + offset + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.25, now + offset + i * 0.1 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + i * 0.1 + 0.22);
        osc.connect(gain);
        gain.connect(AC.destination);
        osc.start(now + offset + i * 0.1);
        osc.stop(now + offset + i * 0.1 + 0.24);
      });
    });
  } catch(_) {
  }
}
function callMerchant(){
  try{
    if(window.JarresAnalytics)JarresAnalytics.track('order_call');
  } catch(_){
  }
  if(State.role !== 'customer' || !State.customer || !State.customer.num){
    return toast('افتح طلبك أولاً لإرسال نداء');
  }
  if(State.customer.ready || State.customer.done){
    return toast('طلبك جاهز أو مستلم بالفعل');
  }
  const now = Date.now();
  const elapsed = now - lastMerchantCallAt;
  if(elapsed < MERCHANT_CALL_COOLDOWN_MS){
    const left = Math.ceil((MERCHANT_CALL_COOLDOWN_MS - elapsed) / 1000);
    return toast(`انتظر ${left} ثانية قبل إعادة النداء`);
  }
  lastMerchantCallAt = now;
  Transport.send({
    t: 'call_merchant', num: State.customer.num, ts: now
  });
  vibrate([120, 60, 120]);
  const st = $('callMerchantStatus');
  if(st){
    st.style.display = 'block';
    st.style.color = '#d97706';
    st.textContent = '📞 تم إرسال النداء للتاجر — بانتظار الرد…';
  }
  toast('📞 تم نداء التاجر');
  updateCallCooldownBtn();
}
function updateCallCooldownBtn(){
  const btn = $('callMerchantBtn');
  if(!btn) return;
  if(callCooldownTimer) clearInterval(callCooldownTimer);
  const tick = () => {
    const left = Math.ceil((MERCHANT_CALL_COOLDOWN_MS - (Date.now() - lastMerchantCallAt)) / 1000);
    if(left > 0){
      btn.disabled = true;
      btn.textContent = `📞 نداء التاجر (${left}ث)`;
    } else {
      btn.disabled = false;
      btn.textContent = '📞 نداء التاجر';
      clearInterval(callCooldownTimer);
      callCooldownTimer = null;
    }
  };
  tick();
  callCooldownTimer = setInterval(tick, 1000);
}
function onMerchantCallAck(){
  const st = $('callMerchantStatus');
  if(st){
    st.style.display = 'block';
    st.style.color = '#059669';
    st.textContent = '✅ استلم التاجر نداءك';
  }
  vibrate([100, 60, 150]);
  toast('✅ استلم التاجر نداءك');
}
function showIncomingCall(num, note){
  activeIncomingCallNum = num;
  const m = $('incomingCallModal');
  const numEl = $('incomingCallNum');
  const noteEl = $('incomingCallNote');
  if(numEl) numEl.textContent = '#' + num;
  if(noteEl) noteEl.textContent = note ? `ملاحظة: ${note}` : 'العميل يطلب انتباهك من داخل التطبيق';
  if(m) m.classList.add('on');
  incrementIncomingCallCount();
  if(!isIncomingCallMuted()){
    playIncomingCallRing();
    vibrate([400, 150, 400, 150, 500]);
  }
  pushN(`📞 العميل #${num} يناديك!`, note ? `ملاحظة: ${note}` : 'العميل أرسل لك نداءً من داخل التطبيق', '', 'jarres-call-' + num);
  toast(`📞 العميل #${num} يناديك!`);
}
function closeIncomingCall(){
  const m = $('incomingCallModal');
  if(m) m.classList.remove('on');
  activeIncomingCallNum = null;
}
function ackMerchantCall(){
  const num = activeIncomingCallNum;
  if(num != null){
    Transport.send({
      t: 'call_ack', num, ts: Date.now()
    });
    toast(`✅ تم إرسال تأكيد الاستلام للعميل #${num}`);
  }
  closeIncomingCall();
}
function readyFromMerchantCall(){
  const num = activeIncomingCallNum;
  if(num != null){
    Transport.send({
      t: 'call_ack', num, ts: Date.now()
    });
    markReady(num);
  }
  closeIncomingCall();
}
/* === v11.6: Push Config UI + Auto ETA + Customer Promo Banner + Daily Stats === */
function loadPushConfig(){
  try {
    const raw = lsGet('jr3:pushCfg', '');
    if(raw){
      const cfg = JSON.parse(raw);
      if(cfg && typeof cfg === 'object'){
        window.JARRES_PUSH_CONFIG = {
          subscribeUrl: String(cfg.subscribeUrl || '').trim(),
          vapidPublicKey: String(cfg.vapidPublicKey || '').trim()
        };
      }
    }
  } catch(_) {
  }
  return window.JARRES_PUSH_CONFIG || {
    subscribeUrl: '', vapidPublicKey: ''
  };
}
loadPushConfig();
function savePushConfig(){
  const rawUrl = ($('editPushUrl') ? $('editPushUrl').value : '').trim();
  const subscribeUrl = rawUrl ? _sanitizeSafeUrl(rawUrl) : '';
  const vapidPublicKey = ($('editVapidKey') ? $('editVapidKey').value : '').trim();
  if(rawUrl && !subscribeUrl){
    toast('⚠️ رابط سيرفر Push يجب أن يبدأ بـ https:// أو http://');
    return;
  }
  window.JARRES_PUSH_CONFIG = {
    subscribeUrl, vapidPublicKey
  };
  lsSet('jr3:pushCfg', JSON.stringify(window.JARRES_PUSH_CONFIG));
  toast(subscribeUrl && vapidPublicKey ? '✅ تم حفظ سيرفر Web Push الخاص بك' : 'تم تحديث إعدادات Push (فارغة)');
}
function clearPushConfig(){
  if($('editPushUrl')) $('editPushUrl').value = '';
  if($('editVapidKey')) $('editVapidKey').value = '';
  window.JARRES_PUSH_CONFIG = {
    subscribeUrl: '', vapidPublicKey: ''
  };
  lsSet('jr3:pushCfg', JSON.stringify(window.JARRES_PUSH_CONFIG));
  toast('🗑️ تم مسح إعدادات سيرفر Push');
}
function _sanitizeHexColor(c){
  const s = String(c || '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toLowerCase() : '#f97316';
}
function _sanitizeLogoUrl(raw){
  const s = String(raw || '').trim();
  if(!s) return '';
  if(/^data:image\/(webp|jpeg|jpg|png);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length <= 24000) return s;
  return _sanitizeSafeUrl(s);
}
function updateBrandLogoPreview(val){
  const img = $('brandLogoPreview');
  if(!img) return;
  const u = _sanitizeLogoUrl(val);
  if(u){
    img.src = u;
    img.style.display = 'block';
  }
  else {
    img.removeAttribute('src');
    img.style.display = 'none';
  }
}
function handleBrandLogoFile(ev){
  const file = ev && ev.target && ev.target.files ? ev.target.files[0] : null;
  if(ev && ev.target) ev.target.value = '';
  if(!file) return;
  if(!/^image\//i.test(file.type || '')){
    toast('⚠️ اختر ملف صورة صحيح');
    return;
  }
  const reader = new FileReader();
  reader.onload = function(e){
    const img = new Image();
    img.onload = function(){
      try{
        function compressTo(maxDim, mime, q){
          const ratio = Math.min(maxDim / (img.width || maxDim), maxDim / (img.height || maxDim), 1);
          const w = Math.max(1, Math.round((img.width || maxDim) * ratio));
          const h = Math.max(1, Math.round((img.height || maxDim) * ratio));
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          const ctx = c.getContext('2d');
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          return c.toDataURL(mime, q);
        }
        let dataUrl = compressTo(128, 'image/webp', 0.75);
        if(!dataUrl || dataUrl.indexOf('data:image/webp') !== 0 || dataUrl.length > 20000){
          dataUrl = compressTo(128, 'image/jpeg', 0.68);
        }
        if(dataUrl.length > 22000){
          dataUrl = compressTo(96, 'image/jpeg', 0.58);
        }
        if(dataUrl.length > 24000){
          toast('⚠️ الصورة لا تزال كبيرة — جرّب شعاراً أبسط أو ضع رابطاً');
          return;
        }
        if($('editBrandLogo')) $('editBrandLogo').value = dataUrl;
        updateBrandLogoPreview(dataUrl);
        const kb = Math.max(1, Math.round(dataUrl.length * 0.75 / 1024));
        toast('✅ تم ضغط الشعار (~' + kb + 'KB) — اضغط «💾 حفظ الهوية»');
      } catch(_){
        toast('⚠️ تعذر ضغط الصورة على هذا الجهاز');
      }
    };
    img.onerror = function(){
      toast('⚠️ تعذر قراءة الصورة');
    };
    img.src = e.target.result;
  };
  reader.onerror = function(){
    toast('⚠️ تعذر فتح الصورة');
  };
  reader.readAsDataURL(file);
}
function getBrandConfig(){
  try{
    const raw = lsGet('jr3:brand', '');
    if(raw){
      const d = JSON.parse(raw);
      return {
        color: _sanitizeHexColor(d.color), logoUrl: _sanitizeLogoUrl(d.logoUrl)
      };
    }
  } catch(_){
  }
  return {
    color: '#f97316', logoUrl: ''
  };
}
function populateBrandUI(){
  const b = getBrandConfig();
  if($('editBrandColor')) $('editBrandColor').value = b.color;
  if($('editBrandLogo')) $('editBrandLogo').value = b.logoUrl;
  updateBrandLogoPreview(b.logoUrl);
}
function setBrandColorPreset(hex){
  if($('editBrandColor')) $('editBrandColor').value = _sanitizeHexColor(hex);
}
function applyBrandTheme(brand){
  const b = brand || getBrandConfig();
  const color = _sanitizeHexColor(b.color);
  const logoUrl = _sanitizeLogoUrl(b.logoUrl);
  try{
    document.documentElement.style.setProperty('--accent', color);
  } catch(_){
  }
  ['custBrandLogo','tvBrandLogo','counterBrandLogo'].forEach(id=>{
    const img = $(id);
    if(!img) return;
    if(logoUrl){
      img.src = logoUrl;
      img.style.display = 'inline-block';
    }
    else {
      img.removeAttribute('src');
      img.style.display = 'none';
    }
  });
  const idleIcon = $('counterIdleIcon');
  if(idleIcon) idleIcon.style.display = logoUrl ? 'none' : '';
}
function saveBrandConfig(){
  const color = _sanitizeHexColor($('editBrandColor') ? $('editBrandColor').value : '#f97316');
  const rawLogo = ($('editBrandLogo') ? $('editBrandLogo').value : '').trim();
  const logoUrl = rawLogo ? _sanitizeLogoUrl(rawLogo) : '';
  if(rawLogo && !logoUrl){
    toast('⚠️ أدخل رابط https:// صحيح أو اختر صورة من الاستوديو');
    return;
  }
  const brand = {
    color, logoUrl
  };
  lsSet('jr3:brand', JSON.stringify(brand));
  applyBrandTheme(brand);
  Transport.send({
    t: 'brand_cfg', brand
  });
  Transport.announce();
  toast('✅ تم حفظ وتطبيق هوية المحل');
}
function resetBrandConfig(){
  const def = {
    color: '#f97316', logoUrl: ''
  };
  lsSet('jr3:brand', JSON.stringify(def));
  populateBrandUI();
  applyBrandTheme(def);
  Transport.send({
    t: 'brand_cfg', brand: def
  });
  Transport.announce();
  toast('🔄 تم استعادة الهوية الافتراضية');
}
let editingPayNum = null, editingPayStatus = '';
function getPayConfig(){
  try{
    const raw = lsGet('jr3:payCfg', '');
    if(raw){
      const d = JSON.parse(raw);
      return {
        payLink: _sanitizeSafeUrl(d.payLink || ''),
        bankName: String(d.bankName || '').trim().slice(0, 120),
        bankInfo: String(d.bankInfo || '').trim().slice(0, 220)
      };
    }
  } catch(_){
  }
  return {
    payLink: '', bankName: '', bankInfo: ''
  };
}
function populatePayUI(){
  const p = getPayConfig();
  if($('editPayLink')) $('editPayLink').value = p.payLink;
  if($('editPayBankName')) $('editPayBankName').value = p.bankName;
  if($('editPayBank')) $('editPayBank').value = p.bankInfo;
}
function savePayConfig(){
  const rawLink = ($('editPayLink') ? $('editPayLink').value : '').trim();
  const payLink = rawLink ? _sanitizeSafeUrl(rawLink) : '';
  if(rawLink && !payLink){
    toast('⚠️ رابط الدفع يجب أن يبدأ بـ https:// أو http://');
    return;
  }
  const bankName = ($('editPayBankName') ? $('editPayBankName').value : '').trim().slice(0, 120);
  const bankInfo = ($('editPayBank') ? $('editPayBank').value : '').trim().slice(0, 220);
  lsSet('jr3:payCfg', JSON.stringify({
    payLink, bankName, bankInfo
  }));
  toast('✅ تم حفظ إعدادات الدفع');
}
function clearPayConfig(){
  if($('editPayLink')) $('editPayLink').value = '';
  if($('editPayBankName')) $('editPayBankName').value = '';
  if($('editPayBank')) $('editPayBank').value = '';
  lsSet('jr3:payCfg', JSON.stringify({
    payLink: '', bankName: '', bankInfo: ''
  }));
  toast('🗑️ تم مسح إعدادات الدفع');
}
function setPayModalStatus(st){
  editingPayStatus = st || '';
  $$('.pay-st-btn').forEach(b => {
    const active = (b.dataset.ps || '') === editingPayStatus;
    b.style.outline = active ? '2.5px solid #fb923c' : '';
    b.style.opacity = active ? '1' : '0.65';
  });
  if(typeof updatePayModalMethodUI==='function') updatePayModalMethodUI();
}
let _payPingAcked = false;
let _payPingRetryTimer = null;
function _isInStorePayMethod(method){
  const m = String(method || '').trim();
  return m === 'كاش عند الاستلام' || m === 'شبكة (POS) في المحل';
}
function copyIbanBtn(el){
  const val = el ? (el.getAttribute('data-copy') || '') : '';
  const isEn = (typeof getAppLang==='function' && getAppLang()==='en');
  copyTextSafe(val, isEn ? '✅ IBAN copied' : '✅ تم نسخ الآيبان');
}
function copyTextSafe(txt, msg){
  const val = String(txt || '').trim();
  if(!val) return;
  try{
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(val).then(function(){
        toast(msg || '✅ تم النسخ');
      }).catch(function(){
        _fallbackCopy(val, msg);
      });
      return;
    }
  } catch(_){
  }
  _fallbackCopy(val, msg);
}
function _fallbackCopy(val, msg){
  try{
    const ta = document.createElement('textarea');
    ta.value = val;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast(msg || '✅ تم النسخ');
  } catch(_){
    toast(val);
  }
}
function updatePayModalMethodUI(autoFill){
  const sel = $('payMethodSel');
  const method = sel ? String(sel.value || '').trim() : '';
  const inStore = _isInStorePayMethod(method);
  const isBank = method === 'تحويل بنكي';
  const isPayLink = method === 'رابط دفع إلكتروني';
  const cfg = getPayConfig();
  if(autoFill){
    if(isBank){
      if($('payBankNameInp') && !$('payBankNameInp').value.trim() && cfg.bankName) $('payBankNameInp').value = cfg.bankName;
      if($('payBankIbanInp') && !$('payBankIbanInp').value.trim() && cfg.bankInfo) $('payBankIbanInp').value = cfg.bankInfo;
    } else if(isPayLink){
      if($('payUrlInp') && !$('payUrlInp').value.trim() && cfg.payLink) $('payUrlInp').value = cfg.payLink;
    }
  }
  if($('payBankWrap')) $('payBankWrap').style.display = isBank ? 'block' : 'none';
  if($('payUrlWrap')) $('payUrlWrap').style.display = isPayLink ? 'block' : 'none';
  if($('payInStoreHint')){
    const hint = $('payInStoreHint');
    const isEn = (typeof getAppLang==='function'&&getAppLang()==='en');
    if(inStore){
      hint.style.display = 'block';
      hint.textContent = isEn
      ? 'The customer will see an in-store payment note (no payment link or transfer buttons).'
      : 'سيظهر للعميل تنبيه أن الدفع داخل المحل عند الاستلام (بدون رابط دفع أو أزرار تحويل).';
    } else if(isBank){
      hint.style.display = 'block';
      hint.textContent = (cfg.bankName || cfg.bankInfo)
      ? (isEn ? 'Auto-filled from Settings. You can edit or replace them for this order only.' : 'تم السحب تلقائياً من الإعدادات — وتقدر تعدّلها أو تغيّرها لهذا الطلب فقط.')
      : (isEn ? 'Account name & IBAN are required for bank transfer.' : 'اسم الحساب ورقم الآيبان إجباريان للتحويل البنكي.');
    } else if(isPayLink){
      hint.style.display = 'block';
      hint.textContent = cfg.payLink
      ? (isEn ? 'Auto-filled from Settings. You can edit or replace the link for this order only.' : 'تم سحب رابط الدفع تلقائياً من الإعدادات — وتقدر تعدّله أو تغيّره لهذا الطلب فقط.')
      : (isEn ? 'Payment link is required for Online Payment Link.' : 'رابط الدفع إجباري عند اختيار «رابط دفع إلكتروني».');
    } else {
      hint.style.display = 'none';
    }
  }
  if($('payRejectBtn')){
    const showRej = (editingPayStatus === 'unpaid') && !inStore;
    $('payRejectBtn').style.display = showRej ? 'inline-flex' : 'none';
  }
}
function rejectOrderPayment(){
  if(editingPayNum===null)return;
  const o=State.orders.find(x=>Number(x.num)===Number(editingPayNum));
  if(!o){
    closePayModal();
    return
  }
  if(!o.pay)o.pay={
    status:'unpaid',amount:'',method:'',url:'',bankName:'',bankInfo:''
  };
  o.pay.status='unpaid';
  o.pay.pingAt=null;
  o.pay.rejected=true;
  Persist.save();
  renderOrders();
  Transport.send({
    t:'pay_upd',num:o.num,pay:o.pay
  });
  closePayModal();
  toast('↩️ تم إبلاغ العميل #'+o.num+' بإعادة الإرسال / التأكد');
}
let _lastCustomerPay=null;
function notifyMerchantTransfer(retryCount){
  if(!State.customer||!State.customer.num)return;
  const tries = Number(retryCount || 0);
  if(tries === 0){
    _payPingAcked = false;
    if(!_lastCustomerPay)_lastCustomerPay={
      status:'unpaid'
    };
    _lastCustomerPay.pingAt=Date.now();
    _lastCustomerPay.pingAcked=false;
    _lastCustomerPay.rejected=false;
    renderCustomerPayBox(_lastCustomerPay);
    toast(getAppLang()==='en'?'📤 Sending notice to store...':'📤 جاري إبلاغ المحل...');
  }
  Transport.send({
    t:'pay_ping',num:Number(State.customer.num),ts:Date.now()
  });
  clearTimeout(_payPingRetryTimer);
  if(!_payPingAcked && tries < 2){
    _payPingRetryTimer = setTimeout(function(){
      if(!_payPingAcked) notifyMerchantTransfer(tries + 1);
    }, 2200);
  }
}
function openPayModal(num){
  const o = State.orders.find(x => Number(x.num) === Number(num));
  if(!o) return;
  editingPayNum = Number(num);
  const p = o.pay || {
  };
  const cfg = getPayConfig();
  if($('payModalTitle')) $('payModalTitle').textContent = '💳 حالة الدفع — طلب #' + num;
  if($('payAmountInp')) $('payAmountInp').value = p.amount || '';
  if($('payMethodSel')) $('payMethodSel').value = p.method || '';
  if($('payBankNameInp')) $('payBankNameInp').value = p.bankName || (p.method === 'تحويل بنكي' ? cfg.bankName : '');
  if($('payBankIbanInp')) $('payBankIbanInp').value = p.bankInfo || (p.method === 'تحويل بنكي' ? cfg.bankInfo : '');
  if($('payUrlInp')) $('payUrlInp').value = p.url || (p.method === 'رابط دفع إلكتروني' ? cfg.payLink : '');
  setPayModalStatus(p.status || '');
  updatePayModalMethodUI(false);
  if($('payModal')) $('payModal').classList.add('on');
}
function closePayModal(){
  editingPayNum = null;
  if($('payModal')) $('payModal').classList.remove('on');
}
function saveOrderPayment(){
  if(editingPayNum === null) return;
  const o = State.orders.find(x => Number(x.num) === Number(editingPayNum));
  if(!o){
    closePayModal();
    return;
  }
  const method = ($('payMethodSel') ? $('payMethodSel').value : '').trim().slice(0, 60);
  const inStore = _isInStorePayMethod(method);
  const isPayLink = method === 'رابط دفع إلكتروني';
  const isBank = method === 'تحويل بنكي';
  const rawUrl = isPayLink ? (($('payUrlInp') ? $('payUrlInp').value : '').trim()) : '';
  const customUrl = rawUrl ? _sanitizeSafeUrl(rawUrl) : '';
  if(rawUrl && !customUrl){
    toast('⚠️ رابط الدفع يجب أن يبدأ بـ https:// أو http://');
    return;
  }
  const bankName = isBank ? (($('payBankNameInp') ? $('payBankNameInp').value : '').trim().slice(0, 120)) : '';
  const bankInfo = isBank ? (($('payBankIbanInp') ? $('payBankIbanInp').value : '').trim().slice(0, 220)) : '';
  // Mandatory checks ONLY when status is 'unpaid'
  if(editingPayStatus === 'unpaid'){
    if(isBank && (!bankName || !bankInfo)){
      toast('⚠️ اكتب اسم الحساب ورقم الآيبان للتحويل البنكي أولاً');
      return;
    }
    if(isPayLink && !customUrl){
      toast('⚠️ أدخل رابط دفع صحيح (يبدأ بـ https://) أولاً');
      return;
    }
  }
  const amount = ($('payAmountInp') ? $('payAmountInp').value : '').trim().slice(0, 16);
  if(!editingPayStatus){
    o.pay = null;
  } else {
    const prev = o.pay || {
    };
    o.pay = {
      status: editingPayStatus,
      amount: amount,
      method: method,
      url: isPayLink ? customUrl : '',
      bankName: isBank ? bankName : '',
      bankInfo: isBank ? bankInfo : '',
      pingAt: (editingPayStatus === 'unpaid' && !inStore) ? (prev.pingAt || null) : null,
      rejected: (editingPayStatus === 'unpaid' && !inStore) ? !!prev.rejected : false
    };
  }
  Persist.save();
  renderOrders();
  Transport.send({
    t: 'pay_upd', num: o.num, pay: o.pay || null
  });
  closePayModal();
  toast('✅ تم تحديث حالة الدفع للطلب #' + o.num);
}
function renderCustomerPayBox(pay){
  _lastCustomerPay = pay || null;
  const box = $('custPayBox');
  if(!box) return;
  const isEn = (typeof getAppLang==='function' && getAppLang()==='en');
  if(!pay || !pay.status){
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }
  if(pay.status === 'paid'){
    box.style.background = '#ecfdf5';
    box.style.border = '1px solid #6ee7b7';
    box.style.color = '#065f46';
    const amt = pay.amount ? (' · ' + esc(pay.amount) + (isEn ? ' SAR' : ' ر.س')) : '';
    const mth = pay.method ? ('<div style="font-size:12px;margin-top:4px">' + esc(pay.method) + '</div>') : '';
    box.innerHTML = '<div style="font-size:14px;font-weight:900">' + (isEn ? '✅ Payment Confirmed' : '✅ تم تأكيد الدفع') + amt + '</div>' + mth;
    box.style.display = 'block';
    return;
  }
  if(pay.status === 'unpaid'){
    const inStore = _isInStorePayMethod(pay.method);
    const isPos = pay.method === 'شبكة (POS) في المحل';
    const isPayLink = pay.method === 'رابط دفع إلكتروني';
    box.style.background = '#fffbeb';
    box.style.border = '1px solid #fcd34d';
    box.style.color = '#92400e';
    const amt = pay.amount ? ('<div style="font-size:18px;font-weight:900;margin:4px 0">' + esc(pay.amount) + (isEn ? ' SAR' : ' ر.س') + '</div>') : '';
    const mth = pay.method ? ('<div style="font-size:12.5px;font-weight:700;margin-bottom:6px">' + (isEn ? 'Method: ' : 'الطريقة: ') + esc(pay.method) + '</div>') : '';
    const waDigits = _waDigits((_lastStoreContact && _lastStoreContact.phone) || '');
    const orderNo = (State.customer && State.customer.num ? State.customer.num : '');
    let bodyHtml = '';
    if(inStore){
      const inStoreMsg = isPos
      ? (isEn ? '💳 Pay by card machine (POS) at the store upon pickup.' : '💳 الدفع بجهاز الشبكة (POS) داخل المحل عند الاستلام.')
      : (isEn ? '💵 Pay cash at the store upon pickup.' : '💵 الدفع نقداً (كاش) داخل المحل عند الاستلام.');
      const inStoreBox = '<div style="font-size:12.5px;font-weight:700;background:#fff;border:1px dashed #f59e0b;border-radius:10px;padding:9px 10px;margin:6px 0;color:#78350f">' + inStoreMsg + '</div>';
      const inqText = (isEn ? 'Question about order #' : 'استفسار عن الطلب #') + orderNo + (pay.amount ? (' - ' + pay.amount + (isEn ? ' SAR' : ' ر.س')) : '');
      const waInqBtn = waDigits ? ('<a href="https://wa.me/' + esc(waDigits) + '?text=' + encodeURIComponent(inqText) + '" target="_blank" rel="noopener noreferrer" class="btn btn-ok sm" style="display:inline-flex;align-items:center;justify-content:center;width:100%;margin-top:6px;text-decoration:none">' + (isEn ? '💬 Contact Store via WhatsApp' : '💬 تواصل مع المحل عبر واتساب') + '</a>') : '';
      bodyHtml = inStoreBox + waInqBtn;
    } else {
      const bankNameHtml = pay.bankName ? ('<div style="font-size:12.5px;font-weight:800;color:#0f172a;margin-bottom:4px">' + (isEn ? 'Account: ' : 'اسم الحساب: ') + esc(pay.bankName) + '</div>') : '';
      const rawIban = String(pay.bankInfo || '').trim();
      const copyBtn = rawIban ? ('<button type="button" class="btn btn-g sm" style="width:100%;margin-top:6px;background:#fef3c7;color:#92400e;border:1px solid #f59e0b" data-copy="' + esc(rawIban) + '" onclick="copyIbanBtn(this)">' + (isEn ? '📋 Copy IBAN' : '📋 نسخ الآيبان') + '</button>') : '';
      const bank = (pay.bankName || rawIban) ? ('<div style="font-size:12.5px;background:#fff;border:1px dashed #f59e0b;border-radius:10px;padding:9px 10px;margin:6px 0;color:#0f172a">' + bankNameHtml + (rawIban ? '<div style="direction:ltr;font-family:monospace;font-weight:900;user-select:all;word-break:break-all">' + esc(rawIban) + '</div>' : '') + copyBtn + '</div>') : '';
      const safeUrl = _sanitizeSafeUrl(pay.url || '');
      const rej = pay.rejected ? ('<div style="font-size:12px;font-weight:800;background:#fee2e2;color:#991b1b;border:1px solid #fca5a5;border-radius:8px;padding:6px 8px;margin:6px 0">' + (isEn ? '⚠️ Payment not confirmed yet — please resend a clear receipt or check with the store.' : '⚠️ لم يتم تأكيد الدفع بعد — يرجى إعادة إرسال إيصال واضح أو مراجعة المحل.') + '</div>') : '';
      const pingText = pay.pingAcked
      ? (isEn ? '✅ Store received your notice — awaiting confirmation (you will be alerted automatically)' : '✅ وصل الإبلاغ للمحل — بانتظار التأكيد (سيصلك تنبيه تلقائي فور التأكيد)')
      : (isEn ? '📨 Store notified — awaiting confirmation (you will be alerted when confirmed)' : '📨 تم إرسال الإبلاغ للمحل — بانتظار التأكيد (سيصلك تنبيه تلقائي فور التأكيد)');
      const pinged = pay.pingAt ? ('<div style="font-size:12px;font-weight:800;background:#dbeafe;color:#1e40af;border:1px solid #93c5fd;border-radius:8px;padding:6px 8px;margin:6px 0">' + pingText + '</div>') : '';
      const btn = safeUrl ? ('<a href="' + esc(safeUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-p sm" style="display:inline-flex;align-items:center;justify-content:center;width:100%;margin-top:6px;text-decoration:none">' + (isEn ? '💳 Pay Now (Store Link)' : '💳 ادفع الآن (رابط المتجر)') + '</a>') : '';
      const waText = (isEn ? 'Payment receipt for order #' : 'إيصال دفع للطلب #') + orderNo + (pay.amount ? (' - ' + pay.amount + (isEn ? ' SAR' : ' ر.س')) : '');
      const waBtn = waDigits
      ? ('<a href="https://wa.me/' + esc(waDigits) + '?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener noreferrer" class="btn btn-ok sm" style="display:inline-flex;align-items:center;justify-content:center;width:100%;margin-top:6px;text-decoration:none">' + (isEn ? '💬 Send Receipt via WhatsApp' : '💬 إرسال الإيصال عبر واتساب') + '</a>')
      : ('<div style="font-size:11.5px;color:#78350f;background:rgba(255,255,255,.7);border:1px solid #fde68a;border-radius:8px;padding:6px 8px;margin-top:6px">' + (isEn ? '💡 No store WhatsApp set — tap the button below to notify the store instantly, or show your receipt at pickup.' : '💡 لم يضف المتجر رقم واتساب — اضغط الزر بالأسفل ليصل تنبيه فوري للمحل، أو أظهر الإيصال عند الاستلام.') + '</div>');
      const pingLbl = isPayLink
      ? (isEn ? '✅ I Paid via Link — Notify Store' : '✅ دفعت عبر الرابط — أبلغ التاجر')
      : (isEn ? '💸 I Transferred — Notify Store' : '💸 حوّلت المبلغ — أبلغ التاجر');
      const pingBtn = pay.pingAt ? '' : ('<button type="button" class="btn btn-g sm" style="width:100%;margin-top:6px;background:#fff;color:#0f172a;border:1px solid #f59e0b" onclick="notifyMerchantTransfer()">' + pingLbl + '</button>');
      bodyHtml = rej + bank + pinged + btn + waBtn + pingBtn;
    }
    const note = '<div style="font-size:10px;color:#78350f;margin-top:6px">' + (isEn ? 'Payment goes directly to the store. Jarres is only a technical UI intermediary.' : 'عملية الدفع تتم مباشرة للمتجر، جرّس وسيط تقني فقط ولا يستلم أي مبالغ.') + '</div>';
    box.innerHTML = '<div style="font-size:14px;font-weight:900">' + (isEn ? (inStore ? '💵 Pay at Store' : '⏳ Awaiting Payment') : (inStore ? '🏪 الدفع عند الاستلام' : '⏳ بانتظار الدفع')) + '</div>' + amt + mth + bodyHtml + note;
    box.style.display = 'block';
  }
}
function getStoredPromoBanner(){
  return lsGet('jr3:promoBanner', '') || '';
}
function updatePromoBanner(){
  const txt = ($('editPromoBanner') ? $('editPromoBanner').value : '').trim().slice(0, 160);
  lsSet('jr3:promoBanner', txt);
  Transport.send({
    t: 'promo_cfg', promo: txt
  });
  Transport.announce();
  toast(txt ? '✅ تم حفظ عرض العملاء' : 'تم إزالة العرض');
}
function updateCustPromoBox(text){
  const box = $('custPromoBox');
  if(!box) return;
  const clean = String(text || '').trim();
  if(!clean || State.role !== 'customer' || State.customer.done){
    box.style.display = 'none';
    box.textContent = '';
    return;
  }
  box.textContent = '🎁 ' + clean;
  box.style.display = 'block';
}
function calcAutoEtaMins(){
  const list = Array.isArray(State.history) ? State.history : [];
  const valid = list
  .filter(o => o && o.readyAt && o.at && o.readyAt >= o.at)
  .slice(0, 10)
  .map(o => (o.readyAt - o.at) / 60000);
  if(!valid.length) return 0;
  return Math.max(1, Math.round(valid.reduce((a, b) => a + b, 0) / valid.length));
}
function computeDailyStats(){
  const todayKey = getDateKey(Date.now());
  const histToday = (State.history || []).filter(o => o && getDateKey(o.doneAt || o.at) === todayKey);
  const activeToday = (State.orders || []).filter(o => o && getDateKey(o.at) === todayKey);
  const allToday = histToday.concat(activeToday);
  const total = allToday.length;
  const prepTimes = histToday
  .filter(o => o.readyAt && o.at && o.readyAt >= o.at)
  .map(o => (o.readyAt - o.at) / 60000);
  const avgPrep = prepTimes.length
  ? Math.max(1, Math.round(prepTimes.reduce((a, b) => a + b, 0) / prepTimes.length)) + ' د'
  : '—';
  const hours = {
  };
  allToday.forEach(o => {
    if(!o.at) return;
    const h = new Date(o.at).getHours();
    hours[h] = (hours[h] || 0) + 1;
  });
  let peakHour = '—';
  let maxCnt = 0;
  Object.keys(hours).forEach(hStr => {
    if(hours[hStr] > maxCnt){
      maxCnt = hours[hStr];
      const h = parseInt(hStr, 10);
      const ampm = h >= 12 ? 'م' : 'ص';
      const h12 = h % 12 || 12;
      peakHour = `${h12}:00 ${ampm}`;
    }
  });
  const rated = histToday.filter(o => typeof o.rating === 'number' || (typeof o.rating === 'string' && /^[1-5]/.test(o.rating)));
  const ratingVals = rated.map(o => {
    const rm = String(o.rating).match(/[1-5]/);
    return parseFloat(rm ? rm[0] : '0');
  }).filter(v => v > 0);
  const ratingText = ratingVals.length
  ? `${(ratingVals.reduce((a, b) => a + b, 0) / ratingVals.length).toFixed(1)} ⭐`
  : '—';
  return {
    total,
    done: histToday.length,
    active: activeToday.length,
    avgPrep,
    peakHour,
    peakCount: maxCnt,
    ratingText,
    ratingCount: ratingVals.length
  };
}
function openDailyStats(){
  if(typeof getAppLang==='function'&&getAppLang()==='en'&&typeof setTimeout==='function')setTimeout(()=>_translateDomTree(true),20);
  const s = computeDailyStats();
  try{
    if(typeof updateJarresV1160DailyStats==='function') updateJarresV1160DailyStats();
  } catch(_){
  }
  if($('dsTotalOrders')) $('dsTotalOrders').textContent = String(s.total);
  if($('dsAvgPrep')) $('dsAvgPrep').textContent = s.avgPrep;
  if($('dsPeakHour')) $('dsPeakHour').textContent = s.peakHour;
  if($('dsRating')) $('dsRating').textContent = s.ratingText;
  if($('dsSubInfo')){
    $('dsSubInfo').textContent = `مكتملة: ${s.done} · نشطة: ${s.active}${s.ratingCount ? ` · عدد التقييمات: ${s.ratingCount}` : ''}`;
  }
  const m = $('dailyStatsModal');
  if(m) m.classList.add('on');
}
function closeDailyStats(){
  const m = $('dailyStatsModal');
  if(m) m.classList.remove('on');
}
/* === v11.7: Escalating Ready Alert + Call Mute/Counter + WhatsApp Share + OLED Idle Dim === */
let incomingCallCount = 0;
let readyEscalateTimer = null;
let oledIdleTimer = null;
const READY_ESCALATE_MS = 240000;
const OLED_IDLE_MS = 30000;
function isIncomingCallMuted(){
  return lsGet('jr3:callMuted', '') === '1';
}
function updateIncomingCallMuteBtn(){
  const btn = $('callMuteBtn');
  if(!btn) return;
  const muted = isIncomingCallMuted();
  btn.textContent = `${muted ? '🔕' : '🔔'} نداءات (${incomingCallCount})`;
  btn.title = muted ? 'رنين النداءات مكتوم — اضغط لإعادة التشغيل' : 'كتم رنين نداء العملاء مؤقتاً';
}
function toggleIncomingCallMute(){
  const next = !isIncomingCallMuted();
  lsSet('jr3:callMuted', next ? '1' : '');
  updateIncomingCallMuteBtn();
  toast(next ? '🔕 تم كتم رنين نداء العملاء (يبقى التنبيه البصري)' : '🔔 تم إعادة تشغيل رنين نداء العملاء');
}
function incrementIncomingCallCount(){
  incomingCallCount += 1;
  updateIncomingCallMuteBtn();
}
function shareOrderWhatsApp(num){
  if(!State.storeId) return toast('افتح لوحة المحل أولاً');
  const url = `${baseAppUrl()}?c=${encodeURIComponent(State.storeId)}/${num}&store=${encodeURIComponent(State.storeName || 'المحل')}`;
  const msg = `مرحباً! رقم طلبك لدى ${State.storeName || 'المحل'} هو #${num}.\nتابع حالة طلبك مباشرة من هنا:\n${url}`;
  const waUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  try {
    const win = window.open(waUrl, '_blank', 'noopener,noreferrer');
    if(!win){
      copyText(url, 'تعذر فتح نافذة واتساب تلقائياً — تم نسخ رابط الطلب، الصقه في واتساب');
    }
  } catch(_) {
    copyText(url, 'تم نسخ رابط الطلب');
  }
}
function clearEscalatedReadyAlert(){
  if(readyEscalateTimer){
    clearTimeout(readyEscalateTimer);
    readyEscalateTimer = null;
  }
}
function scheduleEscalatedReadyAlert(){
  clearEscalatedReadyAlert();
  readyEscalateTimer = setTimeout(() => {
    if(State.role !== 'customer' || !State.customer.ready || State.customer.done) return;
    const st = $('cstat');
    if(st){
      st.textContent = '🔔 تذكير: طلبك جاهز — تفضّل بالاستلام من الكاونتر';
      st.style.color = '#dc2626';
    }
    const ov = $('ov');
    if(ov) ov.style.background = 'linear-gradient(135deg,#dc2626,#991b1b)';
    vibrate([500, 150, 500, 150, 700]);
    if(!State.customer.muted){
      try {
        if(AC && AC.state === 'suspended') AC.resume();
      } catch(_) {
      }
      playCustomerAlert();
    }
    pushN(`🔔 تذكير: طلبك #${State.customer.num} جاهز للاستلام`, 'تفضّل بالاستلام من الكاونتر الآن', myOrderLink(), 'jarres-escalate-' + State.customer.num);
  }, READY_ESCALATE_MS);
}
function wakeOledDim(){
  try {
    document.body.classList.remove('oled-dim');
  } catch(_) {
  }
  if(oledIdleTimer){
    clearTimeout(oledIdleTimer);
    oledIdleTimer = null;
  }
  if(State.role === 'customer' && !State.customer.ready && !State.customer.done){
    oledIdleTimer = setTimeout(() => {
      if(State.role === 'customer' && !State.customer.ready && !State.customer.done){
        try {
          document.body.classList.add('oled-dim');
        } catch(_) {
        }
      }
    }, OLED_IDLE_MS);
  }
}
try {
  ['touchstart', 'pointerdown', 'keydown'].forEach(ev => {
    document.addEventListener(ev, () => {
      if(State.role === 'customer') wakeOledDim();
    }, {
      passive: true
    });
  });
} catch(_) {
}
/* === v11.8: AR/EN Language Toggle + 58mm/80mm Thermal Receipt + Daily CSV Export === */
function getAppLang(){
  return lsGet('jr3:lang', 'ar') === 'en' ? 'en' : 'ar';
}
const _jarresOrigText = new WeakMap();
const _jarresOrigPlaceholder = new WeakMap();
const JARRES_EN_MAP = {
  "⏳ أُرسل — بانتظار تأكيد وصوله للتاجر…": "⏳ Sent — waiting for store confirmation…",
  "✅ وصل رقمك للتاجر بنجاح": "✅ Your number reached the store",
  "✅ تم مسح رقمك عند التاجر": "✅ Your number was cleared at the store",
  "⚠️ لم يجد التاجر هذا الطلب بعد — أعد المحاولة": "⚠️ Store hasn't found this order yet — please retry",
  "⏳ جارٍ إرسال رقمك للتاجر…": "⏳ Sending your number to the store…",
  "v11.55 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.55 · Phone · Tablet · PC · TV",
  "📲 تثبيت التطبيق كامل (مستقل)": "📲 Install Full App (Standalone)",
  "🏠 إضافة عادية للشاشة الرئيسية (اختصار)": "🏠 Add Shortcut to Home Screen",
  "فتح": "Open",
  "أو الصق رابط طلبك الكامل (إذا الكاميرا لا تعمل)": "Or paste your full order link (if camera unavailable)",
  "لا يقبل رقماً مجرداً لحماية خصوصية العملاء — يقبل فقط رابط الطلب الكامل الخاص بك.": "Bare order numbers are blocked for privacy — paste your full order link only.",
  "اسم الحساب / المتجر (إجباري للتحويل البنكي)": "Account / Store Name (required for bank transfer)",
  "رقم الآيبان / البنك (إجباري للتحويل البنكي)": "IBAN / Bank Number (required for bank transfer)",
  "رابط الدفع لهذا الطلب (إجباري — يُسحب تلقائياً من الإعدادات أو تكتبه يدوياً)": "Payment link for this order (required — auto-filled from Settings or enter manually)",
  "رابط الدفع لهذا الطلب (اختياري — يظهر الرابط الافتراضي فقط عند اختيار «رابط دفع إلكتروني»)": "Payment link for this order (optional — default link is used only for Online Payment Link)",
  "✅ دفعت عبر الرابط — أبلغ التاجر": "✅ I Paid via Link — Notify Store",
  "💸 حوّلت المبلغ — أبلغ التاجر": "💸 I Transferred — Notify Store",
  "سيظهر للعميل تنبيه أن الدفع داخل المحل عند الاستلام (بدون أزرار تحويل بنكي أو إيصال واتساب).": "The customer will see an in-store payment note (no bank transfer or receipt buttons).",
  "🏪 الدفع عند الاستلام": "💵 Pay at Store",
  "💵 طلب تأكيد الدفع": "💵 Payment Check Requested",
  "💳 شبكة بالمحل": "💳 POS at Store",
  "💵 كاش بالاستلام": "💵 Cash at Store",
  "💬 تواصل مع المحل عبر واتساب": "💬 Contact Store via WhatsApp",
  "💳 الدفع بجهاز الشبكة (POS) داخل المحل عند الاستلام.": "💳 Pay by card machine (POS) at the store upon pickup.",
  "💵 الدفع نقداً (كاش) داخل المحل عند الاستلام.": "💵 Pay cash at the store upon pickup.",
  "💬 تنبيه احتياطي عبر واتساب أو اتصال (اختياري)": "💬 Backup WhatsApp or Call Alert (Optional)",
  "إرسال للتاجر": "Send to Store",
  "اختياري — يظهر للتاجر فقط للتواصل أو التنبيه عند جهوزية طلبك، ولا يظهر على التلفزيون ولا يُحفظ في أي سيرفر.": "Optional — shown only to the store to reach you when ready, never shown on TV or stored on any server.",
  "📱 رقم العميل — طلب #0": "📱 Customer Phone — Order #0",
  "إغلاق": "Close",
  "يُحفظ لهذا الطلب في متصفحك فقط ولا يظهر على شاشة التلفزيون.": "Saved only for this order in your browser and never shown on the TV screen.",
  "📱 رقم العميل": "📱 Customer #",
  "📱 إضافة رقم": "📱 Add Phone",
  "💬 واتساب": "💬 WhatsApp",
  "📞 اتصال": "📞 Call",
  "💬 تنبيه واتساب": "💬 WhatsApp Alert",
  "📞 اتصال بالعميل": "📞 Call Customer",
  "✅ تم إرسال رقمك للتاجر للتنبيه الاحتياطي فقط": "✅ Sent to store for backup alert only",
  "⚠️ تأكد من كتابة الرقم بشكل صحيح": "⚠️ Please enter a valid phone number",
  "05XXXXXXXX أو +9665...": "05XXXXXXXX or +9665...",
  "إعلان · عروض وكوبونات": "Sponsored · Offers & Coupons",
  "📢 إعلان · عروض وكوبونات": "📢 Sponsored · Offers & Coupons",
  "بواسطة جرّس · jarres.starsworld0.com": "Powered by Jarres · jarres.starsworld0.com",
  "✅ صمت تام — صوت التطبيقات الأخرى طبيعي 100%": "✅ Total silence — other apps' audio stays 100% steady",
  "v11.48 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.48 · Phone · Tablet · PC · TV",
  "↩️ لم يصل — أعد الإرسال": "↩️ Not Received — Resend",
  "💳 الدفع ورابط الدفع الخاص بالمتجر (اختياري)": "💳 Store Payment Options & Link (Optional)",
  "💾 حفظ إعدادات الدفع": "💾 Save Payment Settings",
  "🗑️ مسح": "🗑️ Clear",
  "تظهر حالة الدفع والرابط فقط إذا حددتها للطلب من زر «💳 دفع». الدفع يتم مباشرة للمتجر، جرّس وسيط تقني فقط.": "Payment status and link appear only when set via the 💳 Pay button. Payment goes directly to the store; Jarres is a technical intermediary only.",
  "عملية الدفع تتم مباشرة للمتجر، جرّس وسيط تقني فقط ولا يستلم أو يحتفظ بأي مبالغ.": "Payment goes directly to the store. Jarres is a technical UI intermediary only and never receives or holds funds.",
  "💳 حالة الدفع — طلب #0": "💳 Payment Status — Order #0",
  "— غير محدد": "— Not set",
  "⏳ غير مدفوع": "⏳ Unpaid",
  "✅ مدفوع": "✅ Paid",
  "المبلغ (اختياري — بالريال)": "Amount (Optional — SAR)",
  "طريقة الدفع (اختياري)": "Payment Method (Optional)",
  "رابط الدفع لهذا الطلب (اختياري — يترك فارغاً لاستخدام الرابط الافتراضي)": "Payment link for this order (Optional — leave blank for store default)",
  "💾 حفظ وإرسال للعميل": "💾 Save & Send to Customer",
  "— اختر طريقة الدفع —": "— Select Payment Method —",
  "💵 كاش عند الاستلام": "💵 Cash on Pickup",
  "💳 شبكة (POS) في المحل": "💳 Card / POS at Store",
  "🏦 تحويل بنكي": "🏦 Bank Transfer",
  "🔗 رابط دفع إلكتروني": "🔗 Online Payment Link",
  "🔗 رابط صورة الشعار المباشر (اختياري)": "🔗 Direct Logo Image URL (Optional)",
  "🖼️ أو اختر صورة من الاستوديو": "🖼️ Or choose from Gallery",
  "🖼️ من الاستوديو": "🖼️ From Gallery",
  "v11.43 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.43 · Mobile · iPad · Desktop · TV",
  "📲 سيرفر إشعارات الخلفية الخاص بك (Web Push — اختياري)": "📲 Your Own Background Push Server (Web Push — Optional)",
  "ملاحظة: يتيح جرّس للتاجر ربط سيرفر الإشعارات الخاص به ويتحمل إدارته بالكامل؛ جرّس وسيط واجهة تقنية فقط ولا يستضيف سيرفرات Push.": "Note: Jarres lets merchants connect and manage their own Web Push server; Jarres is strictly a UI intermediary and does not host Push servers.",
  "تظهر الهوية تلقائياً على شاشة العميل والتلفزيون وشاشة الكاونتر (QR) بدون قصّ الشعار. اختيار صورة من الاستوديو يضغطها تلقائياً لتبقى خفيفة وسريعة.": "Branding applies automatically to Customer, TV, and Counter (QR) screens without cropping. A lightweight direct image URL (<500KB) is recommended.",
  "🎨 هوية المحل (اللون والشعار — اختياري)": "🎨 Store Branding (Color & Logo — Optional)",
  "💾 حفظ الهوية": "💾 Save Branding",
  "🔄 افتراضي": "🔄 Reset Default",
  "برتقالي": "Orange",
  "أخضر": "Green",
  "أزرق": "Blue",
  "عنابي": "Burgundy",
  "ذهبي": "Gold",
  "💾 حفظ السيرفر": "💾 Save Server",
  "🗑️ مسح السيرفر": "🗑️ Clear Server",
  "📱 رابط شاشة الكاونتر (QR)": "📱 Counter QR Screen Link",
  "⏳ بانتظار طلب جديد…": "⏳ Waiting for next order…",
  "امسح الرمز بكاميرا جوالك لمتابعة طلبك": "Scan with your phone camera to track your order",
  "عرض الترحيب الآن": "Show Welcome Screen",
  "💛 يسعدنا تقييمك للمحل على خرائط Google!": "💛 We'd love a quick review on Google Maps!",
  "⭐ قيّمنا على Google": "⭐ Rate us on Google",
  "📷 مسح باركود الطلب": "📷 Scan Order QR",
  "🖥️ ملء الشاشة": "🖥️ Fullscreen",
  "✕ خروج من ملء الشاشة": "✕ Exit Fullscreen",
  "✅ التنبيهات مفعّلة": "✅ Alerts Enabled",
  "⚠️ مرفوضة — افتح الإعدادات": "⚠️ Blocked — Open Settings",
  "🍎 أضف للشاشة الرئيسية": "🍎 Add to Home Screen",
  "🔊 تفعيل الصوت داخل الصفحة": "🔊 Enable Sound Alerts",
  'جرّس': 'Jarres',
  'جرّس | نظام البيجر الذكي': 'Jarres | Smart Pager',
  'عندك طلب محفوظ!': 'You have a saved order!',
  '🔔 متابعة طلبي': '🔔 Track My Order',
  '↩️ الرجوع لآخر طلب': '↩️ Return to Last Order',
  '🏪 دخول لوحة التاجر': '🏪 Merchant Dashboard',
  '📺 شاشة عرض التلفزيون': '📺 TV Display Screen',
  '📲 تثبيت التطبيق': '📲 Install App',
  '📲 تثبيت كتطبيق': '📲 Install as App',
  '❓ دليل الاستخدام': '❓ User Guide',
  '❓ دليل': '❓ Guide',
  '⚙️ إعدادات': '⚙️ Settings',
  '📊 إحصائيات': '📊 Stats',
  '📊 إحصائيات اليوم': '📊 Daily Stats',
  '🏠 رئيسية': '🏠 Home',
  '← رجوع': '← Back',
  'إلغاء': 'Cancel',
  'إغلاق': 'Close',
  'حفظ': 'Save',
  'فتح طلبي': 'Open My Order',
  'امسح باركود الطلب بالكاميرا أو أدخل كود المحل ورقم طلبك': 'Scan your order QR code or enter store code and order number',
  '📷 مسح باركود الطلب بالكاميرا': '📷 Scan Order QR Code',
  '📷 مسح باركود الطلب': '📷 Scan Order QR Code',
  '🖼️ اختيار صورة باركود': '🖼️ Choose QR Image',
  'وجّه الكاميرا نحو باركود طلبك…': 'Point camera at your order QR code…',
  '🏪 لوحة التاجر': '🏪 Merchant Dashboard',
  'اسم المحل': 'Store Name',
  'بدء التشغيل': 'Start Session',
  '📋 الطلبات': '📋 Orders',
  '📜 السجل': '📜 History',
  '➕ جديد': '➕ New',
  'رقم طلبك': 'Your Order Number',
  '⏳ جاري تحضير طلبك…': '⏳ Preparing your order…',
  '✅ طلبك جاهز — تفضّل بالاستلام': '✅ Your order is ready — please pick up',
  '🔔 تفعيل التنبيهات والصوت': '🔔 Enable Alerts & Sound',
  'اضغط «تفعيل التنبيهات والصوت» لضمان وصول الجرس': 'Tap "Enable Alerts & Sound" so you do not miss the bell',
  'صمت تام — التنبيه عند الجهوزية فقط': 'Silent — alerts only when ready',
  '✅ تم الاستلام': '✅ Picked Up',
  '🔕 إيقاف الرنين': '🔕 Mute Ring',
  '🔔 جرس قوي': '🔔 Loud Bell',
  '🎵 نغمة هادئة': '🎵 Soft Chime',
  '🚨 رنين متواصل': '🚨 Continuous Ring',
  '🔊 جرّب الصوت والاهتزاز الآن': '🔊 Test Sound & Vibration',
  '📞 نداء التاجر': '📞 Ring Merchant',
  '💬 إبلاغ الكاشير بملاحظة أو تأخير': '💬 Send Note or Delay Alert',
  '📅 أُنشئ الطلب:': '📅 Created:',
  '✅ جَهَز الطلب:': '✅ Ready:',
  '🎁 تم الاستلام:': '🎁 Picked up:',
  'بانتظار…': 'Waiting…',
  'إنشاء': 'Created',
  'تحضير': 'Prep',
  'جاهز': 'Ready',
  'تسليم': 'Done',
  'تأخر الطلب ⏳': 'Order Delayed ⏳',
  'تعديل ملاحظة ✏️': 'Edit Note ✏️',
  'استفسار 💬': 'Question 💬',
  'إرسال': 'Send',
  '🔳 باركود طلبك': '🔳 Your Order QR',
  '📥 حفظ صورة': '📥 Save Image',
  '🖨️ طباعة': '🖨️ Print',
  '⭐ حفظ الطلب': '⭐ Save Order',
  '🔗 نسخ الرابط': '🔗 Copy Link',
  'طلبك جاهز!': 'Your Order is Ready!',
  'تفضّل بالاستلام من الكاونتر': 'Please pick up at the counter',
  'جاهز الآن': 'Ready Now',
  'قيد التحضير': 'Preparing',
  'نداء وارد من عميل!': 'Incoming Customer Call!',
  'العميل يطلب انتباهك من داخل التطبيق': 'The customer is ringing you from the app',
  '✅ اطّلعت / رد': '✅ Got It / Reply',
  '🎉 جاهز الآن': '🎉 Ready Now',
  'إجمالي الطلبات': 'Total Orders',
  'متوسط التحضير': 'Avg Prep',
  'ساعة الذروة': 'Peak Hour',
  'تقييم العملاء': 'Customer Rating',
  '⬇️ تصدير تقرير CSV اليوم': '⬇️ Export Daily CSV Report',
  'حفظ الاسم': 'Save Name',
  'حفظ الشريط': 'Save Ticker',
  'حفظ العرض': 'Save Promo',
  'حفظ إعدادات Push': 'Save Push Settings',
  '📋 نسخ الكود': '📋 Copy Code',
  '📺 نسخ رابط الشاشة': '📺 Copy TV Link',
  '🏪 باركود الكاشير الثابت': '🏪 Fixed Cashier QR',
  '🔄 توليد كود جديد': '🔄 Regenerate Code',
  '🔊 جرّب رنين التاجر': '🔊 Test Merchant Ring',
  '🔄 إعادة تحميل': '🔄 Reload',
  'مسح كل البيانات و الخروج': 'Clear Data & Log Out',
  'جاري الاتصال بالمحل': 'Connecting to store',
  'جارِ الاتصال…': 'Connecting…',
  'جوال عميلك يرن أول ما يجهز طلبه': 'Your customer phone rings when ready',
  'بدون تنزيل أي تطبيق': 'No app download required',
  'النسخ الاحتياطي': 'Backup',
  'إعادة تشغيل': 'Restart',
  'خروج كامل': 'Log Out',
  '✏️ تغيير اسم المحل': '✏️ Rename Store',
  '📢 شريط أخبار التلفزيون (اختياري)': '📢 TV News Ticker (Optional)',
  '🎁 عرض أو كوبون للعملاء أثناء الانتظار (اختياري)': '🎁 Customer Promo / Coupon (Optional)',
  '📲 إشعارات الخلفية المغلقة (Web Push — اختياري)': '📲 Closed-App Push Settings (Optional)',
  '🧾 عرض ورق الطابعة الحرارية': '🧾 Thermal Printer Width',
  '🔊 رنين التاجر': '🔊 Merchant Ring',
  '🔑 كود المحل (سري)': '🔑 Store Code (Secret)',
  '💾 النسخ الاحتياطي': '💾 Backup',
  '🔄 إعادة تشغيل': '🔄 Restart',
  '🗑️ جرد يومي / بدء يوم جديد': '🗑️ Daily Reset',
  '🚪 خروج كامل': '🚪 Full Log Out',
  '🗑️ جرد و بدء يوم جديد': '🗑️ Reset & Start New Day',
  '⚙️ خيارات إضافية — باركود الطلب، حفظ، طباعة، استرجاع': '⚙️ More Options — QR, Save, Print, Recover',
  'دقيقتين و يجهز': '2 min left',
  'تفضل للكاونتر': 'Come to counter',
  'نراجعك عند الكاشير': 'See cashier',
  'الكاونتر الجانبي': 'Side counter',
  'باقي دقيقة': '1 min left',
  '📲 واتساب': '📲 WhatsApp',
  '🧾 طباعة': '🧾 Print',
  "10 د": "10m",
  "15 د": "15m",
  "20 د": "20m",
  "5 د": "5m",
  "أدخل رقم طلبك أو فاتورتك": "Enter your order or receipt number",
  "أندرويد وكمبيوتر يدعمان التثبيت الكامل وإشعارات المتصفح؛ وفي آيفون/آيباد أضف التطبيق للشاشة الرئيسية ثم فعّل التنبيه (iOS 16.4+).": "Android & desktop support full install and browser notifications; on iPhone/iPad add to Home Screen first then enable alerts (iOS 16.4+).",
  "إيصال آخر طلب": "Last Order Receipt",
  "احفظ هذا الرابط أو شاركه لنفسك لترجع لطلبك بضغطة واحدة، وعند تثبيت التطبيق يفتح على طلبك مباشرة.": "Save or share this link to return to your order in one tap; when installed it opens directly.",
  "استرجاع": "Recover",
  "اطبع هذا الباركود وضعه على الكاونتر — يمسحه أي عميل ويكتب رقم طلبه أو فاتورته مباشرة": "Print this QR code for the counter — any customer scans it and enters their order number directly",
  "التالي": "Next",
  "السابق": "Back",
  "الكل": "All",
  "انتظار:": "Waiting:",
  "انتهى الطلب": "Order Completed",
  "بالريموت أو المس الشاشة مرة واحدة أول اليوم لتفعيل الصوت على تلفزيونات Samsung وLG.": "on the remote or tap the screen once to enable sound on Samsung & LG TVs.",
  "بالعافية! طلب #": "Enjoy! Order #",
  "تأكيد": "Confirm",
  "تخطي": "Skip",
  "تشغيل الشاشة": "Open Display",
  "تلقائي": "Auto",
  "تم استلامه": "picked up",
  "جاهز:": "Ready:",
  "ربط شاشة العرض": "Link Display Screen",
  "رقم الطلب التالي": "Next Order Number",
  "ستفتح صفحة طلبك فوراً ويصلك التنبيه أول ما يجهز": "Your order page will open immediately and alert you when ready",
  "صمت تام الآن — بيرن و يهتز أول ما يجهز طلبك فقط": "Silent now — rings & vibrates only when your order is ready",
  "طلباتك المستلمة اليوم": "Your Orders Picked Up Today",
  "كود المحل (من لوحة التاجر ⚙️)": "Store Code (from Merchant ⚙️)",
  "كيف كانت تجربتك؟ (اختياري)": "How was your experience? (Optional)",
  "ملاحظة / اسم (اختياري)": "Note / Name (Optional)",
  "ملاحظة: رمز المالك يعمل محلياً على هذا الجهاز لحماية أزرار الجرد والتصدير والخروج. حسابات الفروع السحابية تتطلب خادماً مستقلاً.": "Note: Owner PIN works locally on this device to protect reset, export & logout.",
  "→ رجوع": "→ Back",
  "⏱️ الانتظار التقديري:": "⏱️ Estimated Wait:",
  "⏳ بانتظار": "⏳ Waiting",
  "☀️ فاتح": "☀️ Light",
  "⚙️ إعدادات المحل": "⚙️ Store Settings",
  "⚠️ تأكيد الإجراء": "⚠️ Confirm Action",
  "✅ جاهز": "✅ Ready",
  "✏️ تعديل ملاحظة الطلب": "✏️ Edit Order Note",
  "⬆️ استيراد": "⬆️ Import",
  "⬇️ CSV اليوم": "⬇️ Daily CSV",
  "＋ إنشاء طلب جديد": "＋ Create New Order",
  "＋ طلب سريع #1": "＋ Quick Order #1",
  "＋ طلب جديد": "＋ New Order",
  "الطلبات النشطة": "Active Orders",
  "السجل اليومي": "Daily History",
  "مشاركة": "Share",
  "مسح": "Clear",
  "تصفير": "Reset",
  "تحديث": "Refresh",
  "حذف": "Delete",
  "تعديل": "Edit",
  "موافق": "OK",
  "نعم": "Yes",
  "لا": "No",
  "طباعة": "Print",
  "تثبيت": "Install",
  "متصل": "Online",
  "غير متصل": "Offline",
  "تم النسخ": "Copied",
  "الطلب": "Order",
  "المحل": "Store",
  "سفري": "Takeaway",
  "محلي": "Dine-in",
  "سيارة": "Car",
  "تطبيق": "App",
  "🛍️ سفري": "🛍️ Takeaway",
  "🍽️ محلي": "🍽️ Dine-in",
  "🚗 سيارة": "🚗 Car",
  "📱 تطبيق": "📱 App",
  "🗑️ مسح": "🗑️ Clear",
  "💾 حفظ": "💾 Save",
  "🤖 أندرويد": "🤖 Android",
  "🍎 آيفون": "🍎 iPhone",
  "📟 تابلت": "📟 Tablet",
  "💻 كمبيوتر": "💻 Desktop",
  "📺 تلفزيون": "📺 TV",
  "🟢 متصل": "🟢 Online",
  "🔔 نداءات (0)": "🔔 Calls (0)",
  "🔊 رنين التاجر: شغال": "🔊 Merchant Ring: ON",
  "🔊 رنين التاجر: مكتوم": "🔊 Merchant Ring: OFF",
  "🗣️ نطق اسم المحل: متوقف": "🗣️ Speak Store: OFF",
  "🗣️ نطق اسم المحل: شغال": "🗣️ Speak Store: ON",
  "🗣️ نطق: متوقف": "🗣️ Voice: OFF",
  "🗣️ نطق: شغال": "🗣️ Voice: ON",
  "🗓️ التصفير التلقائي يومياً: متوقف": "🗓️ Auto Daily Reset: OFF",
  "🗓️ التصفير التلقائي يومياً: شغال": "🗓️ Auto Daily Reset: ON",
  "🏢 الفرع وصلاحيات الموظفين (محلي)": "🏢 Branch & Staff PIN (Local)",
  "💾 حفظ الفرع ورمز المالك": "💾 Save Branch & PIN",
  "⬇️ حفظ الصورة": "⬇️ Save Image",
  "🖨️ طباعة الباركود": "🖨️ Print QR",
  "🖨️ طباعة للكونتر": "🖨️ Print for Counter",
  "💬 رسالة من المحل:": "💬 Message from store:",
  "🔢 هل أغلقت الصفحة بالخطأ؟ أدخل رقم طلبك:": "🔢 Closed the page by mistake? Enter your order number:",
  "📱 كيف تثبّت جرّس على جهازك؟": "📱 How to install Jarres?",
  "💡 ملاحظة: اضغط زر": "💡 Tip: Press",
  "🔊 اضغط مرة واحدة (أو OK بالريموت) لتفعيل صوت شاشة العرض": "🔊 Tap once (or press OK on remote) to enable TV sound",
  "👆 اضغط هنا لتفعيل صوت الجرس": "👆 Tap here to enable bell sound",
  "🌙 داكن": "🌙 Dark",
  "👨‍🍳 وضع المطبخ": "👨‍🍳 Kitchen Mode",
  "🔁 التذكير التلقائي: متوقف": "🔁 Auto Remind: OFF",
  "🔁 التذكير التلقائي: شغال": "🔁 Auto Remind: ON",
  "😍 ممتاز": "😍 Great",
  "🙂 جيد": "🙂 Good",
  "😕 ملاحظة": "😕 Feedback",
  "🧹 مسح السجل": "🧹 Clear History",
  "🧾 آخر طلب مستلم": "🧾 Last Picked-Up Order",
  "مسح الكود": "Clear Code",
  "دخول": "Enter",
  "v11.14 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.15 · Mobile · iPad · Desktop · TV",
  "v11.15 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.15 · Mobile · iPad · Desktop · TV",
  "🍎 آيفون و آيباد": "🍎 iPhone & iPad",
  "🏠 الرئيسية": "🏠 Home",
  "🏪 باركود الكاشير": "🏪 Cashier QR",
  "🏷️ باركود الكاشير الثابت": "🏷️ Fixed Cashier QR",
  "👁️ عرض للمطعم": "👁️ Store Preview",
  "👨‍🍳 شاشة مطبخ": "👨‍🍳 Kitchen Screen",
  "💾 حفظ صورة": "💾 Save Image",
  "📋 نسخ": "📋 Copy",
  "📋 نسخ الرابط": "📋 Copy Link",
  "📌 احفظ رابط طلبك": "📌 Save Your Order Link",
  "📌 انسخ كود المحل من التاجر → الصقه هنا → اضغط تشغيل": "📌 Copy store code from merchant → paste here → tap Open Display",
  "📲 دليل التثبيت على كل الأجهزة": "📲 Install Guide (All Devices)",
  "📲 شرح التثبيت لكل الأجهزة": "📲 Install Guide for All Devices",
  "📲 فتح دليل التثبيت": "📲 Open Install Guide",
  "📲 كيف أثبّت التطبيق؟": "📲 How to install the app?",
  "📸 احفظه أو اطبعه — إذا انقفلت الصفحة امسحه و ترجع لطلبك": "📸 Save or print it — scan if closed to return to your order",
  "📺 شاشة التلفزيون": "📺 TV Screen",
  "📺 عرض على شاشة": "📺 Show on TV",
  "🔢 رقم الطلب": "🔢 Order Number",
  "🖨️ طباعة الكاونتر": "🖨️ Print Counter QR",
  "🔔 متابعة الطلب": "🔔 Track Order",
  "🔔 جرّس": "🔔 Jarres",
  "📜 سجل اليوم": "📜 Today History",
  "🔒 دخول التاجر": "🔒 Merchant Login",
  "✅ متصل": "✅ Online",
  "⏳ جارِ الاتصال…": "⏳ Connecting…",
  "🔇 كتم": "🔇 Mute",
  "🔊 صوت": "🔊 Sound",
  "مسح سجل اليوم": "Clear Today History",
  "📥 تحميل": "📥 Download",
  "📺 فتح شاشة العرض": "📺 Open TV Display",
  "🔄 مسح الكل": "🔄 Clear All",
  "🗑️ حذف": "🗑️ Delete",
  "🔍 بحث": "🔍 Search",
  "🔒 لوحة التاجر": "🔒 Merchant Panel",
  "📱 شاشة العميل": "📱 Customer Screen",
  "📱 شاشة الكشك": "📱 Kiosk Screen",
  "✨ تطبيق ويب متكامل": "✨ Complete Web App",
  "بدون تسجيل": "No sign-up needed",
  "مجاناً": "Free",
  "📶 انقطع الاتصال — جارِ إعادة المحاولة…": "📶 Connection lost — retrying…",
  "📺 رابط الشاشة": "📺 Display Link",
  "📺 شاشة العرض (تلفزيون)": "📺 Display Screen (TV)",
  "🔁 نداء تلقائي: إيقاف": "🔁 Auto Call: OFF",
  "🔊 الصوت: يعمل": "🔊 Sound: ON",
  "🔊 تشغيل النطق": "🔊 Enable Voice",
  "🔊 جرّب الصوت": "🔊 Test Sound",
  "🔓 ارجع لطلبك": "🔓 Return to Order",
  "🔔 تنبيهات الأجهزة:": "🔔 Device Alerts:",
  "🖨️ طباعة للكاونتر": "🖨️ Print for Counter"
  ,
  "🚗 وصلت عند الباب (استلام من السيارة)": "🚗 Arrived Outside (Curbside)",
  "🚗 أبلغ الكاشير بوصولي": "🚗 Notify Cashier I Arrived",
  "📺 طريقة عرض الطلب على التلفزيون": "📺 TV Order Display Mode",
  "الرقم كامل": "Full #",
  "آخر رقمين": "Last 2 Digits",
  "الاسم الأول": "First Name",
  "v11.18 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.19 · Mobile · iPad · Desktop · TV",
  "v11.19 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.20 · Mobile · iPad · Desktop · TV",
  "v11.20 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.21 · Mobile · iPad · Desktop · TV",
  "v11.21 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.22 · Mobile · iPad · Desktop · TV",
  "v11.22 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.23 · Mobile · iPad · Desktop · TV",
  "v11.23 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.24 · Mobile · iPad · Desktop · TV",
  "v11.24 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.25 · Mobile · iPad · Desktop · TV",
  "v11.25 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.26 · Mobile · iPad · Desktop · TV",
  "v11.26 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.27 · Mobile · iPad · Desktop · TV",
  "v11.27 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.28 · Mobile · iPad · Desktop · TV",
  "v11.28 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.29 · Mobile · iPad · Desktop · TV",
  "v11.29 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.30 · Mobile · iPad · Desktop · TV",
  "v11.30 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.31 · Mobile · iPad · Desktop · TV",
  "v11.31 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.32 · Mobile · iPad · Desktop · TV",
  "v11.32 · جوال · آيباد · كمبيوتر · تلفزيون": "v11.32 · Mobile · iPad · Desktop · TV",
  "📞 التواصل والموقع والروابط (اختياري)": "📞 Contact, Map & Links (Optional)",
  "💾 حفظ البيانات": "💾 Save Info",
  "🔳 الباركودات": "🔳 QR Codes",
  "🔳 باركودات التواصل والروابط": "🔳 Contact & Links QR Codes",
  "📞 تواصل ومعلومات المحل": "📞 Store Contact & Info",
  "بيانات التواصل والروابط تخص المتجر مباشرة، جرّس وسيط تقني فقط.": "Contact details and links belong directly to the store. Jarres acts only as a technical intermediary.",
  "كيف كانت تجربتك معنا؟ (اختياري)": "How was your experience? (Optional)",
  "تم استلام طلبك بنجاح!": "Order received successfully!",
  "🏠 العودة للرئيسية": "🏠 Back to Home",
  "👨‍🍳 نسخ رابط المطبخ المقيد": "👨‍🍳 Copy Kitchen-Only Link",
  "👨‍🍳 وضع شاشة المطبخ (مقيد — عرض وتجهيز الطلبات فقط)": "👨‍🍳 Kitchen Mode (Locked — View & Ready Only)",
  "🧾 طباعة تقرير إغلاق يومي (Z-Report)": "🧾 Print End-of-Day Z-Report",
  "🕒 مواعيد العمل التلقائية (اختياري)": "🕒 Auto Business Hours (Optional)",
  "🕒 تنبيه خارج الدوام: متوقف": "🕒 Off-hours notice: OFF",
  "🕒 تنبيه خارج الدوام: شغال": "🕒 Off-hours notice: ON",
  "الفتح": "Open",
  "الإغلاق": "Close",
  "حفظ مواعيد العمل": "Save Business Hours",
  "🏷️ الملاحظات السريعة المخصصة": "🏷️ Custom Quick Note Presets",
  "حفظ الملاحظات السريعة": "Save Quick Notes",
  "🚗 استلام من السيارة (اختياري)": "🚗 Curbside Pickup (Optional)",
  "🚗 زر الاستلام من السيارة: متوقف": "🚗 Curbside button: OFF",
  "🚗 زر الاستلام من السيارة: شغال": "🚗 Curbside button: ON",
  "أي حقل تتركه فاضياً لن يظهر للعميل. بيانات التواصل والروابط تخص المتجر مباشرة، جرّس وسيط تقني فقط.": "Any field left blank will stay hidden from customers. Contact details and links belong directly to the store; Jarres acts only as a technical intermediary.",
  "تُنشأ تلقائياً للبيانات اللي أضفتها فقط — جاهزة للعرض أو الطباعة على الكاونتر.": "Automatically generated only for the info you added — ready to display or print at the counter.",
  "لخصوصية الطلبات ومنع إدخال أرقام خاطئة، امسح باركود طلبك بالكاميرا لفتحه مباشرة.": "For order privacy and to prevent wrong numbers, scan your order QR code with the camera to open it directly."
};
const JARRES_PH_MAP = {
  "رابط الدفع الافتراضي (سلة، زد، فاتورة مدى...)": "Default payment link (Salla, Zid, Mada invoice...)",
  "بيانات التحويل البنكي / الآيبان (اختياري)": "Bank transfer / IBAN details (Optional)",
  "مثال: 45": "e.g. 45",
  "https://...": "https://...",
  "رابط صورة الشعار (https://...)": "Logo image URL (https://...)",
  'كود المحل': 'Store Code',
  'رقم الطلب': 'Order Number',
  'مثال: محمصة القهوة': 'e.g. Coffee Roasters',
  'الاسم الجديد': 'New Name',
  'مثال: أهلاً بكم · خصم 15% اليوم': 'e.g. Welcome · 15% off today',
  'مثال: خصم 10% بكود JAR10 على طلبك القادم': 'e.g. 10% off with code JAR10',
  'اكتب رسالتك للكاشير…': 'Write a message to cashier…',
  'رسالة للعميل…': 'Message to customer…',
  'مثال: 15': 'e.g. 15',
  'مثلاً: طاولة 5، سيارة بيضاء...': 'e.g. Table 5, white car...',
  "اسم الفرع (مثال: فرع العليا)": "Branch name (e.g. Main Branch)",
  "الصق الكود هنا": "Paste code here",
  "رابط سيرفر Push (مثال: https://your-worker.workers.dev/subscribe)": "Push server URL (e.g. https://your-worker.workers.dev/subscribe)",
  "رقم الطلب (مثال: 505)": "Order number (e.g. 505)",
  "رمز المالك (اختياري لحماية الجرد والخروج)": "Owner PIN (optional, protects reset & logout)",
  "مثال: طاولة 3 أو سيارة بيضاء": "e.g. Table 3 or white car",
  "مفتاح VAPID العام (VAPID Public Key)": "VAPID Public Key",
  "ملاحظة (اختياري: طاولة، سيارة...)": "Note (optional: table, car...)",
  "🔍 ابحث برقم الطلب أو الملاحظة أو الرسالة...": "🔍 Search order #, note, or message...",
  "سفري, محلي, سيارة, تطبيق, VIP": "Takeaway, Dine-in, Car, App, VIP",
  "لون السيارة أو اللوحة أو الموقف…": "Car color, plate, or spot…",
  "رقم الجوال / واتساب (مثال: 9665XXXXXXXX)": "Phone / WhatsApp (e.g. 9665XXXXXXXX)",
  "رابط الموقع على الخريطة (Google Maps)": "Location link (Google Maps)",
  "رابط الموقع الإلكتروني أو المنيو (https://...)": "Website or menu URL (https://...)"
};
function _translateDomTree(isEn){
  try {
    if(document && document.body && typeof document.createTreeWalker === 'function'){
      const walker = document.createTreeWalker(document.body, 4 /* NodeFilter.SHOW_TEXT */);
      let node;
      while((node = walker.nextNode())){
        const parentTag = node.parentNode && node.parentNode.tagName;
        if(parentTag === 'SCRIPT' || parentTag === 'STYLE') continue;
        if(!_jarresOrigText.has(node)){
          _jarresOrigText.set(node, node.nodeValue);
        }
        const orig = _jarresOrigText.get(node);
        const trimmed = (orig || '').trim();
        if(!trimmed) continue;
        if(isEn){
          const tr = JARRES_EN_MAP[trimmed] || _jarresTranslateDynamic(trimmed);
          if(tr) node.nodeValue = orig.replace(trimmed, tr);
        } else {
          if(node.nodeValue !== orig) node.nodeValue = orig;
        }
      }
    }
    if(document && typeof document.querySelectorAll === 'function'){
      document.querySelectorAll('input[placeholder]').forEach(inp => {
        if(!_jarresOrigPlaceholder.has(inp)){
          _jarresOrigPlaceholder.set(inp, inp.getAttribute('placeholder') || '');
        }
        const orig = _jarresOrigPlaceholder.get(inp);
        inp.setAttribute('placeholder', isEn ? (JARRES_PH_MAP[orig] || orig) : orig);
      });
    }
  } catch(_) {
  }
}
function applyAppLang(lang){
  const isEn = lang === 'en';
  try {
    document.documentElement.lang = isEn ? 'en' : 'ar';
    document.documentElement.dir = isEn ? 'ltr' : 'rtl';
    if(document.title) document.title = isEn ? 'Jarres | Smart Pager' : 'جرّس | نظام البيجر الذكي';
  } catch(_) {
  }
  const btn = $('langToggleBtn');
  if(btn) btn.textContent = isEn ? 'AR' : 'EN';
  const ibar = $('ibar');
  if(ibar) ibar.textContent = isEn ? '📲 Install App' : '📲 تثبيت التطبيق';
  _translateDomTree(isEn);
  const callBtn = $('callMerchantBtn');
  if(callBtn && !callBtn.disabled) callBtn.textContent = isEn ? '📞 Ring Merchant' : '📞 نداء التاجر';
  const statEl = $('cstat');
  if(statEl && State.role === 'customer' && !State.customer.ready && !State.customer.done){
    statEl.textContent = isEn ? '⏳ Preparing your order…' : '⏳ جاري تحضير طلبك…';
  }
  if(typeof JarresAds !== 'undefined' && JarresAds && JarresAds.data){
    try {
      JarresAds.renderSlot('home');
      JarresAds.renderSlot('customer');
    } catch(_){
    }
  }
  if(typeof _lastCustomerPay !== 'undefined' && _lastCustomerPay && $('custPayBox')){
    try {
      renderCustomerPayBox(_lastCustomerPay);
    } catch(_){
    }
  }
}
function toggleAppLang(){
  try{
    if(window.JarresAnalytics)JarresAnalytics.track('lang_toggle');
  } catch(_){
  }
  const next = getAppLang() === 'ar' ? 'en' : 'ar';
  lsSet('jr3:lang', next);
  applyAppLang(next);
  toast(next === 'en' ? 'Language switched to English' : 'تم التحويل إلى العربية');
}
function getThermalWidth(){
  return lsGet('jr3:thermalWidth', '80') === '58' ? 58 : 80;
}
function updateThermalWidthBtns(){
  const w = getThermalWidth();
  const b58 = $('tw58Btn');
  const b80 = $('tw80Btn');
  if(b58) b58.style.borderColor = w === 58 ? '#f97316' : '';
  if(b80) b80.style.borderColor = w === 80 ? '#f97316' : '';
}
function setThermalWidth(mm){
  const w = mm === 58 ? 58 : 80;
  lsSet('jr3:thermalWidth', String(w));
  updateThermalWidthBtns();
  toast(`✅ تم ضبط عرض الطباعة الحرارية على ${w}mm`);
}
function buildThermalTicketHtml(ord, widthMm){
  const w = widthMm === 58 ? 58 : 80;
  const qrSize = w === 58 ? 170 : 220;
  const url = `${baseAppUrl()}?c=${encodeURIComponent(State.storeId)}/${ord.num}&store=${encodeURIComponent(State.storeName || 'المحل')}`;
  const imgEl = $('qi' + ord.num);
  const qrSrc = imgEl && imgEl.src ? imgEl.src : `https://api.qrserver.com/v1/create-qr-code/?size=${qrSize}x${qrSize}&data=${encodeURIComponent(url)}`;
  return `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>طلب #${ord.num}</title><style>@page{size:${w}mm auto;margin:2mm}*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;width:${w - 4}mm;margin:0 auto;text-align:center;color:#000;background:#fff;padding:4px}.store{font-size:${w === 58 ? 15 : 18}px;font-weight:900;margin-bottom:4px}.num{font-size:${w === 58 ? 42 : 54}px;font-weight:900;line-height:1.1;margin:4px 0}.note{font-size:12px;font-weight:700;margin-bottom:4px}.meta{font-size:11px;margin-bottom:6px}.qr{width:${qrSize}px;height:${qrSize}px;max-width:100%;margin:4px auto;display:block}.hint{font-size:10px;margin-top:6px;line-height:1.4}</style></head><body><div class="store">🔔 ${esc(State.storeName || 'جرّس')}</div><div class="num">#${ord.num}</div>${ord.note ? `<div class="note">${esc(ord.note)}</div>` : ''}<div class="meta">${fmtDate(ord.at || Date.now())}</div><img class="qr" src="${qrSrc}" alt="QR #${ord.num}"><div class="hint">امسح الباركود لمتابعة طلبك والتنبيه عند الجاهزية</div><div style="font-size:9px;color:#64748b;margin-top:6px;border-top:1px dotted #94a3b8;padding-top:4px;direction:ltr">بواسطة جرّس · jarres.starsworld0.com</div><script>window.onload=function(){window.print();setTimeout(function(){window.close()},400)}</script></body></html>`;
}
function printThermalOrderTicket(num){
  const ord = (State.orders || []).find(o => o.num === num) || (State.history || []).find(o => o.num === num);
  if(!ord) return toast('الطلب غير موجود');
  const html = buildThermalTicketHtml(ord, getThermalWidth());
  const w = window.open('', '_blank', 'width=420,height=640');
  if(!w) return toast('اسمح بالنوافذ المنبثقة للطباعة');
  w.document.open();
  w.document.write(html);
  w.document.close();
}
function buildDailyCsvContent(){
  const todayKey = getDateKey(Date.now());
  const rows = [
  ['رقم الطلب', 'الملاحظة', 'الحالة', 'وقت الإنشاء', 'وقت الجاهزية', 'وقت التسليم', 'مدة التحضير (دقيقة)', 'التقييم']
  ];
  const all = (State.history || []).filter(o => o && getDateKey(o.doneAt || o.at) === todayKey)
  .concat((State.orders || []).filter(o => o && getDateKey(o.at) === todayKey));
  const csvEsc = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
  all.forEach(o => {
    const statusAr = o.doneAt ? 'مسلّم' : (o.status === 'ready' ? 'جاهز' : 'قيد التحضير');
    const prepMins = (o.readyAt && o.at && o.readyAt >= o.at) ? Math.max(1, Math.round((o.readyAt - o.at) / 60000)) : '';
    rows.push([
      o.num,
      o.note || '',
      statusAr,
      o.at ? fmtDate(o.at) : '',
      o.readyAt ? fmtDate(o.readyAt) : '',
      o.doneAt ? fmtDate(o.doneAt) : '',
      prepMins,
      o.rating || ''
    ]);
  });
  return '\uFEFF' + rows.map(r => r.map(csvEsc).join(',')).join('\r\n');
}

function exportDailyCsv(){
  try {
    const csv = buildDailyCsvContent();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jarres-daily-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('✅ تم تصدير تقرير CSV اليوم');
  } catch(_) {
    toast('تعذر تصدير CSV');
  }
}

applyAppLang(getAppLang());
updateThermalWidthBtns();


/* === v11.16: Dynamic Regex EN Translator + EN Guide/Install Support === */
function _jarresTranslateDynamic(s){
  if(!s) return null;
  let m;
  if((m = /^(🔔|🔕)\s*نداءات\s*\((\d+)\)$/.exec(s))) return `${m[1]} Calls (${m[2]})`;
  if((m = /^＋\s*طلب سريع\s*#(\d+)$/.exec(s))) return `＋ Quick Order #${m[1]}`;
  if((m = /^⏱️?\s*وقت الانتظار:\s*(\d+)\s*دقيقة$/.exec(s))) return `⏱️ Wait time: ${m[1]} min`;
  if((m = /^⚡\s*جَهَز خلال\s*(\d+)\s*دقيقة$/.exec(s))) return `⚡ Ready in ${m[1]} min`;
  if((m = /^⏱\s*(\d+)\s*د$/.exec(s))) return `⏱ ${m[1]}m`;
  if((m = /^⏳\s*قبلك\s*(\d+)\s*(?:طلب|طلبات)$/.exec(s))) return `⏳ ${m[1]} ahead`;
  if((m = /^⏱️\s*التقديري\s*~(\d+)\s*د$/.exec(s))) return `⏱️ Est. ~${m[1]}m`;
  if((m = /^تم إنشاء الطلب\s*#(\d+)\s*✅$/.exec(s))) return `Order #${m[1]} created ✅`;
  if((m = /^✅\s*تم تنبيه العميل\s*#(\d+)$/.exec(s))) return `✅ Customer #${m[1]} notified`;
  if((m = /^🔔\s*تم نداء العميل\s*#(\d+)$/.exec(s))) return `🔔 Customer #${m[1]} called`;
  if((m = /^↩️\s*تم إرجاع الطلب\s*#(\d+)\s*للتحضير$/.exec(s))) return `↩️ Order #${m[1]} moved back to prep`;
  if((m = /^✖\s*تم إلغاء الطلب\s*#(\d+)$/.exec(s))) return `✖ Order #${m[1]} cancelled`;
  if((m = /^انتهى الطلب\s*#(\d+)$/.exec(s))) return `Order #${m[1]} completed`;
  if((m = /^📞\s*نداء التاجر\s*\((\d+)ث\)$/.exec(s))) return `📞 Ring Merchant (${m[1]}s)`;
  if((m = /^مكتملة:\s*(\d+)\s*·\s*نشطة:\s*(\d+)(?:\s*·\s*عدد التقييمات:\s*(\d+))?$/.exec(s))){
    return `Done: ${m[1]} · Active: ${m[2]}${m[3] ? ` · Ratings: ${m[3]}` : ''}`;
  }
  const toastMap = {
    'تم النسخ 📋': 'Copied 📋',
    'تم التحديث ✅': 'Updated ✅',
    'تم إرسال النداء': 'Call sent',
    '📞 تم نداء التاجر': '📞 Merchant rung',
    '✅ استلم التاجر نداءك': '✅ Merchant received your call',
    'أدخل كود المحل': 'Enter store code',
    'أدخل رقم طلب صحيح': 'Enter a valid order number',
    'الرقم مستخدم': 'Order number already in use',
    '✅ تم تصدير تقرير CSV اليوم': '✅ Daily CSV exported',
    '✅ تم التصدير': '✅ Exported',
    '✅ تم حفظ إعدادات Web Push': '✅ Web Push settings saved',
    '✅ تم حفظ عرض العملاء': '✅ Promo banner saved',
    'تم إزالة العرض': 'Promo banner removed',
    'تم التحويل إلى العربية': 'تم التحويل إلى العربية',
    'Language switched to English': 'Language switched to English',
    '⏱️ تم إرسال الطلب الآن': '⏱️ Order just sent',
    '🔥 طلبك التالي في التحضير!': '🔥 Your order is next!',
    '🔔 تذكير: طلبك جاهز — تفضّل بالاستلام من الكاونتر': '⚠️ Ready for 2 min — please pick up at the counter',
    '✅ تم إرسال تأكيد الاستلام للعميل': '✅ Acknowledgement sent',
    'تم مسح الكود': 'Code cleared'
  };
  return toastMap[s] || null;
}

const JARRES_GUIDE_EN = [
  {icon:'🎉',title:'Welcome to Jarres',text:'A quick 10-step guide. You can skip it and reopen anytime from the ❓ Guide button.'},
  {icon:'➕',title:'Quick Order + Notes',text:'Create an order in one tap from Quick Order, and add an optional note (e.g. Table 3 or Car).'},
  {icon:'🔍',title:'Fast Search',text:'Type order #, note, or message to filter instantly with a direct Ready button.'},
  {icon:'📱',title:'Customer Flow',text:'Customer scans QR → enables alerts → picks a ring style → tracks wait time until ready.'},
  {icon:'⏱️',title:'Merchant Controls',text:'Wait timer, average prep time, Undo button, and 58mm/80mm thermal receipt printing.'},
  {icon:'🔊',title:'Sounds & Alerts',text:'Each role has its own sound, and customers choose among 3 ring styles with background wake protection.'},
  {icon:'📲',title:'Install as App',text:'Install Jarres on your home screen or desktop for faster access and system notifications.'},
  {icon:'📺',title:'TV Display',text:'Highlights ready orders clearly with news ticker, dark/light modes, and voice announcements.'},
  {icon:'📜',title:'History & Ratings',text:'Tracks completed orders by date with customer ratings and daily CSV export.'},
  {icon:'💡',title:'Multi-Device Sync',text:'Open the merchant dashboard on multiple devices using the same store code to sync automatically.'}
];

const _origRenderGuide = typeof renderGuide === 'function' ? renderGuide : null;
if(_origRenderGuide){
  renderGuide = function(){
    if(typeof getAppLang === 'function' && getAppLang() === 'en'){
      const s = JARRES_GUIDE_EN[guideStep] || JARRES_GUIDE_EN[0];
      $('guideContent').innerHTML = `<div class="icon">${s.icon}</div><h4>${s.title}</h4><p>${s.text}</p>`;
      let d = '';
      for(let i = 0; i < JARRES_GUIDE_EN.length; i++) d += `<div class="d${i===guideStep?' on':''}"></div>`;
      $('guideDots').innerHTML = d;
      $('guidePrevBtn').disabled = guideStep === 0;
      $('guideNextBtn').textContent = guideStep === JARRES_GUIDE_EN.length - 1 ? 'Start Now ✓' : 'Next';
      return;
    }
    return _origRenderGuide();
  };
}


/* === v11.19: Web Push Ready Trigger + Curbside Pickup + TV Privacy Display Modes === */
let lastCurbsideAt = 0;

function toggleCurbsideBox(){
  const box = $('curbsideBox');
  if(!box) return;
  box.style.display = box.style.display === 'none' ? 'block' : 'none';
}

function sendCurbsideArrival(){
  if(State.role !== 'customer' || !State.customer || !State.customer.num){
    return toast('افتح طلبك أولاً');
  }
  const now = Date.now();
  if(now - lastCurbsideAt < 45000){
    const left = Math.ceil((45000 - (now - lastCurbsideAt)) / 1000);
    return toast(getAppLang() === 'en' ? `Wait ${left}s before sending again` : `انتظر ${left} ثانية قبل إعادة الإبلاغ`);
  }
  const carInfo = ($('curbsideInp') ? $('curbsideInp').value : '').trim().slice(0, 100);
  lastCurbsideAt = now;
  Transport.send({ t: 'curbside', num: State.customer.num, carInfo, ts: now });
  const box = $('curbsideBox');
  if(box) box.style.display = 'none';
  vibrate([100, 60, 100]);
  toast(getAppLang() === 'en' ? '🚗 Cashier notified of your arrival' : '🚗 تم إبلاغ الكاشير بوصولك');
}

function getTvDisplayMode(){
  const m = lsGet('jr3:tvDisplayMode', 'full');
  return (m === 'short' || m === 'name') ? m : 'full';
}

function updateTvModeBtns(){
  const m = getTvDisplayMode();
  const fm = $('tvModeFullBtn'), sm = $('tvModeShortBtn'), nm = $('tvModeNameBtn');
  if(fm) fm.style.borderColor = m === 'full' ? '#f97316' : '';
  if(sm) sm.style.borderColor = m === 'short' ? '#f97316' : '';
  if(nm) nm.style.borderColor = m === 'name' ? '#f97316' : '';
}

function setTvDisplayMode(mode){
  const m = (mode === 'short' || mode === 'name') ? mode : 'full';
  lsSet('jr3:tvDisplayMode', m);
  if(State.tv) State.tv.displayMode = m;
  updateTvModeBtns();
  Transport.send({ t: 'tv_mode', mode: m });
  Transport.announce();
  toast(getAppLang() === 'en' ? 'TV display mode updated' : '✅ تم تحديث طريقة عرض التلفزيون');
}

function formatTvLabel(num, note, mode){
  const m = mode || 'full';
  if(m === 'short'){
    const s = String(num || '');
    return s.length > 2 ? '#' + s.slice(-2) : '#' + s;
  }
  if(m === 'name'){
    const clean = String(note || '').trim();
    if(clean) return clean.split(/\s+/)[0].slice(0, 14);
  }
  return '#' + num;
}

function sendWebPushReady(num, note){
  try {
    const cfg = (typeof loadPushConfig === 'function' ? loadPushConfig() : window.JARRES_PUSH_CONFIG) || {};
    if(!cfg.subscribeUrl || typeof fetch !== 'function') return;
    const sendUrl = cfg.subscribeUrl.replace(/\/subscribe\/?$/i, '/send');
    fetch(sendUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        storeId: State.storeId || '',
        orderNum: num,
        title: `🔔 ${State.storeName || 'جرّس'} — #${num}`,
        body: note ? `طلبك جاهز (${note})` : 'طلبك جاهز للاستلام الآن'
      })
    }).catch(() => {});
  } catch(_) {}
}

updateTvModeBtns();

/* === v11.20: Kitchen-Only Link + Z-Report + Business Hours + Custom Note Presets + Curbside Toggle === */
const DEFAULT_NOTE_PRESETS = ['سفري', 'محلي', 'سيارة', 'تطبيق', 'VIP'];

function copyKitchenLink(){
  if(!State.storeId) return toast('افتح لوحة التاجر أولاً');
  const u = `${baseAppUrl()}#kitchen/${encodeURIComponent(State.storeId)}?store=${encodeURIComponent(State.storeName)}`;
  copyText(u, getAppLang()==='en' ? 'Kitchen-only link copied' : 'تم نسخ رابط المطبخ المقيد 👨‍🍳');
}

function enterKitchen(hash){
  const raw = String(hash || '').replace(/^#kitchen\//, '');
  const [idPart, qPart] = raw.split('?');
  const storeId = decodeURIComponent(idPart || '').trim();
  if(!storeId){ enterHome(); return; }
  const sp = new URLSearchParams(qPart || '');
  const storeName = sp.get('store') ? decodeURIComponent(sp.get('store')) : (State.storeName || 'جرّس');
  State.role = 'merchant';
  State.storeId = storeId;
  State.storeName = storeName;
  kitchenMode = true;
  kitchenLocked = true;
  Persist.load(storeId);
  stopTimers();
  show('v-merchant');
  document.body.classList.remove('cust');
  document.body.classList.add('kitchen', 'kitchen-locked');
  openDash();
  Transport.subscribe();
  setTimeout(() => { try { Transport.send({ t: 'm_sync_req', node: merchantNodeId }); } catch(_){} }, 500);
}

function getBusinessHours(){
  try {
    const raw = lsGet('jr3:hours', '');
    if(raw){
      const d = JSON.parse(raw);
      return {
        enabled: !!d.enabled,
        open: typeof d.open === 'string' && /^\d{2}:\d{2}$/.test(d.open) ? d.open : '09:00',
        close: typeof d.close === 'string' && /^\d{2}:\d{2}$/.test(d.close) ? d.close : '23:00'
      };
    }
  } catch(_) {}
  return { enabled: false, open: '09:00', close: '23:00' };
}

function isStoreOpenNow(cfg){
  const h = cfg || getBusinessHours();
  if(!h || !h.enabled) return true;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const [oh, om] = String(h.open || '09:00').split(':').map(n => parseInt(n, 10) || 0);
  const [ch, cm] = String(h.close || '23:00').split(':').map(n => parseInt(n, 10) || 0);
  const openM = oh * 60 + om;
  const closeM = ch * 60 + cm;
  if(openM === closeM) return true;
  if(openM < closeM) return cur >= openM && cur <= closeM;
  return cur >= openM || cur <= closeM; // overnight shift
}

function updateHoursToggleUI(){
  const btn = $('hoursToggleBtn');
  const h = getBusinessHours();
  if(btn){
    btn.textContent = getAppLang()==='en'
      ? (h.enabled ? '🕒 Off-hours notice: ON' : '🕒 Off-hours notice: OFF')
      : (h.enabled ? '🕒 تنبيه خارج الدوام: شغال' : '🕒 تنبيه خارج الدوام: متوقف');
    btn.style.borderColor = h.enabled ? '#f97316' : '';
  }
  if($('editHoursOpen')) $('editHoursOpen').value = h.open;
  if($('editHoursClose')) $('editHoursClose').value = h.close;
}

function toggleBusinessHours(){
  const h = getBusinessHours();
  h.enabled = !h.enabled;
  lsSet('jr3:hours', JSON.stringify(h));
  updateHoursToggleUI();
  Transport.send({ t: 'hours_cfg', hours: h });
  Transport.announce();
  toast(h.enabled ? '🕒 تم تفعيل مواعيد العمل' : '🕒 تم إيقاف مواعيد العمل');
}

function saveBusinessHours(){
  const h = getBusinessHours();
  const o = $('editHoursOpen') ? $('editHoursOpen').value : '09:00';
  const c = $('editHoursClose') ? $('editHoursClose').value : '23:00';
  h.open = /^\d{2}:\d{2}$/.test(o) ? o : '09:00';
  h.close = /^\d{2}:\d{2}$/.test(c) ? c : '23:00';
  lsSet('jr3:hours', JSON.stringify(h));
  updateHoursToggleUI();
  Transport.send({ t: 'hours_cfg', hours: h });
  Transport.announce();
  toast('✅ تم حفظ مواعيد العمل');
}

function updateCustHoursBanner(cfg){
  const el = $('custClosedBanner');
  if(!el) return;
  if(!cfg || !cfg.enabled || isStoreOpenNow(cfg)){
    el.style.display = 'none';
    el.textContent = '';
    return;
  }
  el.textContent = getAppLang()==='en'
    ? `🕒 Store is currently closed — Hours: ${cfg.open} – ${cfg.close}`
    : `🕒 المحل مغلق حالياً — أوقات العمل: ${cfg.open} – ${cfg.close}`;
  el.style.display = 'block';
}

function getNotePresets(){
  try {
    const raw = lsGet('jr3:notePresets', '');
    if(raw){
      const arr = JSON.parse(raw);
      if(Array.isArray(arr) && arr.length) return arr.map(x => String(x || '').trim()).filter(Boolean).slice(0, 12);
    }
  } catch(_) {}
  return DEFAULT_NOTE_PRESETS.slice();
}

function renderNotePresetChips(){
  const list = getNotePresets();
  const modal = $('noteModalChips');
  if(modal){
    modal.innerHTML = list.map(t =>
      `<button type="button" class="note-chip" data-note="${esc(t)}" onclick="$('noteModalInp').value=this.dataset.note">${esc(t)}</button>`
    ).join('') + `<button type="button" class="note-chip" onclick="$('noteModalInp').value=''">🗑️ مسح</button>`;
  }
  const quick = $('quickNoteChips');
  if(quick){
    quick.innerHTML = list.map(t =>
      `<button type="button" class="note-chip" data-note="${esc(t)}" onclick="setQuickNote(this.dataset.note)">${esc(t)}</button>`
    ).join('');
  }
  const nw = $('newNoteChips');
  if(nw){
    nw.innerHTML = list.map(t =>
      `<button type="button" class="note-chip" data-note="${esc(t)}" onclick="setNewNote(this.dataset.note)">${esc(t)}</button>`
    ).join('');
  }
}

function saveCustomNotePresets(){
  const raw = ($('editNotePresets') ? $('editNotePresets').value : '').trim();
  const list = raw
    ? raw.split(/[,،\n]+/).map(s => s.trim()).filter(Boolean).slice(0, 12)
    : DEFAULT_NOTE_PRESETS.slice();
  if(!list.length) return toast('أدخل ملاحظة واحدة على الأقل');
  lsSet('jr3:notePresets', JSON.stringify(list));
  renderNotePresetChips();
  toast('✅ تم حفظ الملاحظات السريعة');
}

function isCurbsideEnabled(){
  return lsGet('jr3:curbsideOn', '0') === '1';
}

function updateCurbsideCfgUI(){
  const btn = $('curbsideCfgBtn');
  const on = isCurbsideEnabled();
  if(btn){
    btn.textContent = getAppLang()==='en'
      ? (on ? '🚗 Curbside button: ON' : '🚗 Curbside button: OFF')
      : (on ? '🚗 زر الاستلام من السيارة: شغال' : '🚗 زر الاستلام من السيارة: متوقف');
    btn.style.borderColor = on ? '#f97316' : '';
  }
}

function toggleCurbsideEnabled(){
  const on = !isCurbsideEnabled();
  lsSet('jr3:curbsideOn', on ? '1' : '0');
  updateCurbsideCfgUI();
  Transport.send({ t: 'curbside_cfg', on });
  Transport.announce();
  toast(on ? '🚗 تم إظهار زر الاستلام من السيارة للعملاء' : '🚗 تم إخفاء زر الاستلام من السيارة');
}

function applyCurbsideVisibility(on){
  const btn = $('curbsideToggle');
  const box = $('curbsideBox');
  if(btn) btn.style.display = on ? 'block' : 'none';
  if(!on && box) box.style.display = 'none';
}

function syncV1120SettingsUI(){
  updateHoursToggleUI();
  updateCurbsideCfgUI();
  if($('editNotePresets')) $('editNotePresets').value = getNotePresets().join(', ');
  if(typeof populateStoreContactUI==='function') populateStoreContactUI();
}

function printDailyZReport(){
  const s = computeDailyStats();
  const widthMm = typeof getThermalWidth === 'function' ? getThermalWidth() : 80;
  const bodyW = widthMm === 58 ? '50mm' : '72mm';
  const branch = (lsGet('jr3:branchName', '') || '').trim();
  const nowStr = new Date().toLocaleString('en-US');
  const todayStart = new Date(); todayStart.setHours(0,0,0,0);
  const allToday = [
    ...State.history.filter(o => (o.doneAt || o.at || 0) >= todayStart.getTime()),
    ...State.orders.filter(o => (o.at || 0) >= todayStart.getTime())
  ];
  const byNote = {};
  allToday.forEach(o => {
    const k = (o.note || '').trim() || 'بدون ملاحظة';
    byNote[k] = (byNote[k] || 0) + 1;
  });
  const noteRows = Object.entries(byNote)
    .sort((a,b) => b[1]-a[1])
    .map(([k,v]) => `<div class="kv"><span>${esc(k)}</span><b>${v}</b></div>`)
    .join('') || '<div class="kv"><span>لا توجد طلبات</span><b>0</b></div>';

  const html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="UTF-8"><title>Z-Report — ${esc(State.storeName)}</title>
<style>
@page{size:${widthMm}mm auto;margin:2mm}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:Arial,sans-serif;width:${bodyW};margin:0 auto;padding:6px;color:#000;background:#fff;font-size:12px;line-height:1.5}
.hdr{text-align:center;border-bottom:1px dashed #000;padding-bottom:6px;margin-bottom:8px}
.hdr h2{font-size:16px;margin-bottom:2px}
.sec{font-weight:800;margin:8px 0 4px;border-bottom:1px solid #000;padding-bottom:2px;font-size:11px}
.kv{display:flex;justify-content:space-between;padding:2px 0;border-bottom:1px dotted #ccc}
.ftr{text-align:center;margin-top:10px;border-top:1px dashed #000;padding-top:6px;font-size:10px}
@media print{.no-print{display:none}}
</style></head><body>
<div class="hdr">
  <h2>🔔 ${esc(State.storeName || 'جرّس')}</h2>
  ${branch ? `<div>${esc(branch)}</div>` : ''}
  <div><strong>تقرير إغلاق يومي (Z-Report)</strong></div>
  <div style="font-size:10px">${esc(nowStr)}</div>
</div>
<div class="sec">الملخص العام</div>
<div class="kv"><span>إجمالي الطلبات</span><b>${s.total}</b></div>
<div class="kv"><span>طلبات مكتملة</span><b>${s.done}</b></div>
<div class="kv"><span>طلبات نشطة</span><b>${s.active}</b></div>
<div class="kv"><span>متوسط التحضير</span><b>${esc(s.avgPrep)}</b></div>
<div class="kv"><span>ساعة الذروة</span><b>${esc(s.peakHour)}</b></div>
<div class="kv"><span>تقييم العملاء</span><b>${esc(s.ratingText)}</b></div>
<div class="sec">توزيع حسب النوع / الملاحظة</div>
${noteRows}
<div class="ftr">جرّس | نظام البيجر الذكي v11.84</div>
<div class="no-print" style="text-align:center;margin-top:10px"><button onclick="window.print()" style="padding:8px 18px;font-weight:800">🖨️ طباعة</button></div>
</body></html>`;
  const w = window.open('', '_blank', 'width=360,height=640');
  if(!w) return toast('اسمح بالنوافذ المنبثقة للطباعة');
  w.document.open(); w.document.write(html); w.document.close();
  setTimeout(() => { try { w.focus(); w.print(); } catch(_){} }, 250);
}

renderNotePresetChips();

/* === v11.29: Optional Store Contact, Map & Website Links + Auto QR Codes === */
function _sanitizeSafeUrl(raw){
  const s = String(raw || '').trim();
  if(!s) return '';
  if(/^https?:\/\//i.test(s)) return s.slice(0, 400);
  if(/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(s)) return ('https://' + s).slice(0, 400);
  return '';
}

function _sanitizePhone(raw){
  const s = String(raw || '').trim().replace(/[^\d+]/g, '');
  return s.slice(0, 20);
}

function getStoreContact(){
  try{
    const raw = lsGet('jr3:storeContact', '');
    if(raw){
      const d = JSON.parse(raw);
      return {
        phone: _sanitizePhone(d.phone),
        mapUrl: _sanitizeSafeUrl(d.mapUrl),
        webUrl: _sanitizeSafeUrl(d.webUrl)
      };
    }
  }catch(_){}
  return { phone: '', mapUrl: '', webUrl: '' };
}

function populateStoreContactUI(){
  const c = getStoreContact();
  if($('editStorePhone')) $('editStorePhone').value = c.phone;
  if($('editStoreMapUrl')) $('editStoreMapUrl').value = c.mapUrl;
  if($('editStoreWebUrl')) $('editStoreWebUrl').value = c.webUrl;
}

function saveStoreContact(){
  const phone = _sanitizePhone($('editStorePhone') ? $('editStorePhone').value : '');
  const mapUrl = _sanitizeSafeUrl($('editStoreMapUrl') ? $('editStoreMapUrl').value : '');
  const webUrl = _sanitizeSafeUrl($('editStoreWebUrl') ? $('editStoreWebUrl').value : '');
  const contact = { phone: phone, mapUrl: mapUrl, webUrl: webUrl };
  lsSet('jr3:storeContact', JSON.stringify(contact));
  populateStoreContactUI();
  Transport.send({ t: 'contact_cfg', contact: contact });
  Transport.announce();
  toast(getAppLang()==='en' ? '✅ Store contact & links saved' : '✅ تم حفظ بيانات التواصل والروابط');
}

function _waDigits(phone){
  let d = String(phone || '').replace(/[^\d]/g, '');
  if(d.indexOf('00') === 0) d = d.slice(2);
  if(d.indexOf('05') === 0 && d.length === 10) d = '966' + d.slice(1);
  else if(d.indexOf('5') === 0 && d.length === 9) d = '966' + d;
  return d;
}

let _lastStoreMapUrl = '';
let _lastStoreContact = { phone: '', mapUrl: '', webUrl: '' };
function _buildContactBtnsHtml(c, isRatingModal){
  const isEn = (typeof getAppLang==='function' && getAppLang()==='en');
  const btns = [];
  if(c.mapUrl){
    const lbl = isRatingModal ? (isEn ? '⭐ Rate on Google' : '⭐ قيّمنا على Google') : (isEn ? '📍 Location' : '📍 الموقع');
    btns.push('<a href="' + esc(c.mapUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-ok sm" style="flex:1;min-width:110px;text-decoration:none">' + lbl + '</a>');
  }
  if(c.phone){
    const wa = _waDigits(c.phone);
    btns.push('<a href="tel:' + esc(c.phone) + '" class="btn btn-g sm" style="flex:1;min-width:95px;text-decoration:none">' + (isEn ? '📞 Call' : '📞 اتصال') + '</a>');
    if(wa) btns.push('<a href="https://wa.me/' + esc(wa) + '" target="_blank" rel="noopener noreferrer" class="btn btn-g sm" style="flex:1;min-width:95px;text-decoration:none">' + (isEn ? '💬 WhatsApp' : '💬 واتساب') + '</a>');
  }
  if(c.webUrl){
    btns.push('<a href="' + esc(c.webUrl) + '" target="_blank" rel="noopener noreferrer" class="btn btn-g sm" style="flex:1;min-width:110px;text-decoration:none">' + (isEn ? '🌐 Menu / Site' : '🌐 الموقع / المنيو') + '</a>');
  }
  return btns.join('');
}
function renderCustomerStoreContact(contact){
  if(contact && typeof contact === 'object'){
    _lastStoreContact = {
      phone: _sanitizePhone(contact.phone || ''),
      mapUrl: _sanitizeSafeUrl(contact.mapUrl || ''),
      webUrl: _sanitizeSafeUrl(contact.webUrl || '')
    };
    _lastStoreMapUrl = _lastStoreContact.mapUrl;
  }
  const box = $('custStoreContactBox');
  const btns = $('custStoreContactBtns');
  if(!box || !btns) return;
  const c = contact || {};
  const phone = _sanitizePhone(c.phone);
  const mapUrl = _sanitizeSafeUrl(c.mapUrl);
  const webUrl = _sanitizeSafeUrl(c.webUrl);
  const parts = [];
  const isEn = getAppLang() === 'en';
  if(phone){
    parts.push(`<a class="btn btn-g sm" style="background:#fff;color:#0f172a;border:1px solid #cbd5e1;text-decoration:none" href="tel:${esc(phone)}">${isEn ? '📞 Call' : '📞 اتصال'}</a>`);
    const wa = _waDigits(phone);
    if(wa){
      parts.push(`<a class="btn btn-ok sm" style="text-decoration:none" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener noreferrer">${isEn ? '💬 WhatsApp' : '💬 واتساب'}</a>`);
    }
  }
  if(mapUrl){
    parts.push(`<a class="btn btn-g sm" style="background:#eff6ff;color:#1e40af;border:1px solid #93c5fd;text-decoration:none" href="${esc(mapUrl)}" target="_blank" rel="noopener noreferrer">${isEn ? '📍 Map' : '📍 الموقع'}</a>`);
  }
  if(webUrl){
    parts.push(`<a class="btn btn-g sm" style="background:#fff7ed;color:#9a3412;border:1px solid #fed7aa;text-decoration:none" href="${esc(webUrl)}" target="_blank" rel="noopener noreferrer">${isEn ? '🌐 Website' : '🌐 المتجر'}</a>`);
  }
  if(!parts.length){
    box.style.display = 'none';
    btns.innerHTML = '';
    return;
  }
  btns.innerHTML = parts.join('');
  box.style.display = 'block';
}

function _makeQrImgUrl(data){
  return 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=' + encodeURIComponent(data);
}

function openStoreLinksQrModal(){
  const c = getStoreContact();
  const grid = $('storeLinksQrGrid');
  if(!grid) return;
  const items = [];
  const isEn = getAppLang() === 'en';
  if(c.phone){
    const wa = _waDigits(c.phone);
    if(wa) items.push({ title: isEn ? '💬 WhatsApp QR' : '💬 باركود واتساب', url: 'https://wa.me/' + wa, label: c.phone });
  }
  if(c.mapUrl){
    items.push({ title: isEn ? '📍 Location QR (Maps)' : '📍 باركود موقع المحل', url: c.mapUrl, label: c.mapUrl });
  }
  if(c.webUrl){
    items.push({ title: isEn ? '🌐 Website / Menu QR' : '🌐 باركود الموقع / المنيو', url: c.webUrl, label: c.webUrl });
  }
  if(!items.length){
    grid.innerHTML = `<div style="padding:18px;color:var(--muted);font-size:13px">${isEn ? 'Add a phone number, map link, or website link first and save.' : 'أضف رقم جوال أو رابط خريطة أو موقع إلكتروني أولاً واضغط حفظ.'}</div>`;
  }else{
    grid.innerHTML = items.map(it =>
      `<div style="background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:12px">
        <div style="font-weight:800;font-size:14px;margin-bottom:8px">${esc(it.title)}</div>
        <img src="${esc(_makeQrImgUrl(it.url))}" alt="${esc(it.title)}" style="width:180px;height:180px;background:#fff;padding:6px;border-radius:10px;display:block;margin:0 auto 8px">
        <div style="font-size:11px;color:var(--muted);word-break:break-all;direction:ltr">${esc(it.label)}</div>
      </div>`
    ).join('');
  }
  const m = $('storeLinksQrModal');
  if(m) m.classList.add('on');
}

function closeStoreLinksQrModal(){
  const m = $('storeLinksQrModal');
  if(m) m.classList.remove('on');
}

/* === v11.44 JarresAds: External ads.json Coupon & Affiliate Banner Engine === */
var JarresAds = {
  data: null,
  loaded: false,
  dismissed: false,
  paused: false,
  idx: { home: 0, customer: 0 },
  timer: null,
  _safeUrl: function(u){
    if(!u || typeof u !== 'string') return '';
    var s = u.trim();
    if(/^https?:\/\//i.test(s)) return s;
    return '';
  },
  _isExpired: function(exp){
    if(!exp || typeof exp !== 'string') return false;
    var m = exp.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if(!m) return false;
    var end = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 23, 59, 59).getTime();
    return Date.now() > end;
  },
  _isEn: function(){
    try { return (document.documentElement.getAttribute('lang') === 'en'); } catch(_){ return false; }
  },
  _itemsForSlot: function(slot){
    if(!this.data || !this.data.enabled || !Array.isArray(this.data.ads)) return [];
    if(this.data.show_on && this.data.show_on[slot] === false) return [];
    var self = this;
    return this.data.ads.filter(function(a){
      if(!a || a.enabled === false) return false;
      if(self._isExpired(a.expires)) return false;
      var pl = Array.isArray(a.placement) ? a.placement : ['home', 'customer'];
      if(pl.indexOf(slot) === -1) return false;
      if(!self._safeUrl(a.url) && !a.code) return false;
      return true;
    });
  },
  copyCode: function(code){
    if(!code) return;
    var msg = this._isEn() ? ('✅ Coupon copied: ' + code) : ('✅ تم نسخ الكود: ' + code);
    if(typeof copyText === 'function') copyText(code, msg);
  },
  step: function(slot, delta){
    var items = this._itemsForSlot(slot);
    if(!items.length) return;
    var cur = this.idx[slot] || 0;
    this.idx[slot] = (cur + delta + items.length) % items.length;
    this.paused = true;
    this.renderSlot(slot);
  },
  dismiss: function(){
    this.dismissed = true;
    if(this.timer){ clearInterval(this.timer); this.timer = null; }
    var h = $('homeAdsBox'), c = $('custAdsBox');
    if(h) h.style.display = 'none';
    if(c) c.style.display = 'none';
  },
  renderSlot: function(slot){
    var el = $(slot === 'home' ? 'homeAdsBox' : 'custAdsBox');
    if(!el) return;
    if(this.dismissed){ el.style.display = 'none'; return; }
    var items = this._itemsForSlot(slot);
    if(!items.length){ el.style.display = 'none'; return; }
    var en = this._isEn();
    var i = (this.idx[slot] || 0) % items.length;
    var ad = items[i];
    var accent = (ad.accent && /^#[0-9a-fA-F]{3,8}$/.test(ad.accent)) ? ad.accent : '#f97316';
    var label = en ? (this.data.label_en || 'Sponsored · Offers & Coupons') : (this.data.label_ar || 'إعلان · عروض وكوبونات');
    var brand = en ? (ad.brand_en || ad.brand || '') : (ad.brand || ad.brand_en || '');
    var badge = en ? (ad.badge_en || ad.badge || '') : (ad.badge || ad.badge_en || '');
    var title = en ? (ad.title_en || ad.title || '') : (ad.title || ad.title_en || '');
    var sub = en ? (ad.subtitle_en || ad.subtitle || '') : (ad.subtitle || ad.subtitle_en || '');
    var cta = en ? (ad.cta_en || ad.cta || 'Open Offer') : (ad.cta || ad.cta_en || 'افتح العرض');
    var url = this._safeUrl(ad.url);
    var code = ad.code ? String(ad.code).trim() : '';
    var codeAttr = code.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    var navHtml = '';
    if(items.length > 1){
      navHtml = '<button type="button" class="jarres-ad-navbtn" onclick="JarresAds.step(\'' + slot + '\',-1)" aria-label="السابق">‹</button>'
        + '<span style="font-size:10px;min-width:26px;text-align:center">' + (i + 1) + '/' + items.length + '</span>'
        + '<button type="button" class="jarres-ad-navbtn" onclick="JarresAds.step(\'' + slot + '\',1)" aria-label="التالي">›</button>';
    }
    var expHtml = ad.expires
      ? ('<span class="jarres-ad-exp">' + (en ? 'Ends ' : 'حتى ') + esc(ad.expires) + '</span>')
      : '';
    var codeBtn = code
      ? ('<button type="button" class="jarres-ad-code" onclick="JarresAds.copyCode(\'' + codeAttr + '\')">📋 <code>' + esc(code) + '</code></button>')
      : '';
    var ctaBtn = url
      ? ('<a class="jarres-ad-cta" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(cta) + ' ↗</a>')
      : '';
    var badgeHtml = badge ? ('<span class="jarres-ad-badge">' + esc(badge) + '</span>') : '';
    var subHtml = sub ? ('<div class="jarres-ad-sub">' + esc(sub) + '</div>') : '';
    el.innerHTML = ''
      + '<div class="jarres-ad-card" style="--ad-accent:' + accent + '" onmouseenter="JarresAds.paused=true" onmouseleave="JarresAds.paused=false">'
      + '  <div class="jarres-ad-top">'
      + '    <span class="jarres-ad-label">📢 ' + esc(label) + '</span>'
      + '    <span class="jarres-ad-top-actions">' + navHtml + '<button type="button" class="jarres-ad-navbtn" onclick="JarresAds.dismiss()" title="' + (en ? 'Hide' : 'إخفاء') + '">×</button></span>'
      + '  </div>'
      + '  <div class="jarres-ad-head"><span class="jarres-ad-brand">' + esc(brand) + '</span>' + badgeHtml + '</div>'
      + '  <div class="jarres-ad-title">' + esc(title) + '</div>'
      +    subHtml
      + '  <div class="jarres-ad-actions">' + codeBtn + ctaBtn + expHtml + '</div>'
      + '</div>';
    el.style.display = 'block';
  },
  renderAll: function(){
    this.renderSlot('home');
    this.renderSlot('customer');
  },
  startRotation: function(){
    if(this.timer){ clearInterval(this.timer); this.timer = null; }
    var secs = (this.data && Number(this.data.rotate_seconds)) || 12;
    if(secs < 5) secs = 5;
    var self = this;
    this.timer = setInterval(function(){
      if(self.dismissed || self.paused) return;
      var hItems = self._itemsForSlot('home');
      var cItems = self._itemsForSlot('customer');
      if(hItems.length > 1){ self.idx.home = (self.idx.home + 1) % hItems.length; self.renderSlot('home'); }
      if(cItems.length > 1){ self.idx.customer = (self.idx.customer + 1) % cItems.length; self.renderSlot('customer'); }
    }, secs * 1000);
  },
  init: function(){
    if(this.loaded) return;
    this.loaded = true;
    var self = this;
    if(typeof fetch !== 'function') return;
    fetch('./ads.json', { cache: 'no-store' })
      .then(function(r){ return (r && r.ok) ? r.json() : null; })
      .then(function(json){
        if(!json || typeof json !== 'object') return;
        self.data = json;
        self.renderAll();
        self.startRotation();
      })
      .catch(function(){});
  }
};
if(typeof window !== 'undefined'){
  window.addEventListener('load', function(){ try { JarresAds.init(); } catch(_){} });
  setTimeout(function(){ try { JarresAds.init(); } catch(_){} }, 600);
}


/* === v11.45 Smart Background Keep-Alive (Zero Audio Ducking While Inside Page) === */
var _kaPrimed = false;
function getBgKeepAliveMode(){
  try{
    var v = localStorage.getItem('jr3:bgKeepAliveMode');
    if(v === 'always' || v === 'off' || v === 'smart') return v;
  }catch(_){}
  return 'smart';
}
function updateBgModeBtn(){
  var btn = $('bgModeBtn');
  if(!btn) return;
  var m = getBgKeepAliveMode();
  if(m === 'smart') btn.textContent = '🛡️ حماية الخلفية: ذكي (لا يخفض الصوت داخل الصفحة)';
  else if(m === 'always') btn.textContent = '🛡️ حماية الخلفية: دائماً (قد يخفض صوت الجوال)';
  else btn.textContent = '🛡️ حماية الخلفية: متوقف (صوت الجوال طبيعي 100%)';
}
function pauseKeepAliveSoft(){
  try{
    if(keepAliveAudio){
      keepAliveAudio.pause();
      keepAliveAudio.currentTime = 0;
    }
  }catch(_){}
  if('mediaSession' in navigator){
    try{ navigator.mediaSession.playbackState = 'none'; }catch(_){}
  }
}
function primeKeepAlive(){ _kaPrimed = true; /* v11.47: no silent-audio focus grab */ }
function cycleBgKeepAliveMode(){
  var cur = getBgKeepAliveMode();
  var next = cur === 'smart' ? 'always' : (cur === 'always' ? 'off' : 'smart');
  try{ localStorage.setItem('jr3:bgKeepAliveMode', next); }catch(_){}
  updateBgModeBtn();
  if(next === 'always'){
    startBgKeepAlive(true);
    toast('🛡️ تم ضبط حماية الخلفية: دائماً');
  }else if(next === 'off'){
    pauseKeepAliveSoft();
    updateBgStatus('🔇 حماية الصوت الخفي متوقفة — صوت جوالك طبيعي 100%', false);
    toast('🔇 تم إيقاف الصوت الخفي — صوت جوالك طبيعي 100%');
  }else{
    if(document.visibilityState === 'visible'){
      pauseKeepAliveSoft();
      updateBgStatus('✅ صمت تام داخل الصفحة — يشتغل بالخلفية عند الخروج فقط', true);
    }else{
      startBgKeepAlive();
    }
    toast('✅ الوضع الذكي: لا يخفض الصوت داخل الصفحة');
  }
}
if(typeof window !== 'undefined'){
  window.addEventListener('load', function(){ try{ updateBgModeBtn(); }catch(_){} });
  setTimeout(function(){ try{ updateBgModeBtn(); }catch(_){} }, 500);
}


/* === v11.48 Optional Customer Backup Phone (WhatsApp wa.me + Direct Call — Privacy Safe) === */
var _custPhoneModalNum = 0;

function _cleanCustPhone(raw){
  if(!raw) return '';
  var s = String(raw).trim().replace(/[^\d+]/g, '');
  if(s.length < 7 || s.length > 16) return '';
  return s;
}

function _toWaIntlDigits(raw){
  var d = String(raw || '').replace(/\D/g, '');
  if(!d) return '';
  if(d.indexOf('00') === 0) d = d.slice(2);
  if(d.length === 10 && d.indexOf('05') === 0) d = '966' + d.slice(1);
  else if(d.length === 9 && d.indexOf('5') === 0) d = '966' + d;
  return d;
}

function _orderTrackingUrl(num){
  return baseAppUrl() + '?c=' + encodeURIComponent(State.storeId || '') + '/' + num + '&store=' + encodeURIComponent(State.storeName || '');
}

function _buildCustWaUrl(o){
  if(!o || !o.custPhone) return '';
  var waDigits = _toWaIntlDigits(o.custPhone);
  if(!waDigits) return '';
  var store = State.storeName || 'جرّس';
  var isReady = (o.status === 'ready');
  var msg = isReady
    ? ('🔔 ' + store + ' — طلبك رقم #' + o.num + ' جاهز للاستلام الآن!\n' + _orderTrackingUrl(o.num))
    : ('👋 ' + store + ' — لمتابعة حالة طلبك رقم #' + o.num + ':\n' + _orderTrackingUrl(o.num));
  return 'https://wa.me/' + waDigits + '?text=' + encodeURIComponent(msg);
}

function _buildCustPhoneChipsHtml(o){
  if(!o) return '';
  var btn = '<button type="button" class="note-chip" style="font-size:11px;padding:3px 9px" onclick="openCustPhoneModal(' + o.num + ')">📱 ' + (o.custPhone ? 'رقم العميل' : 'إضافة رقم') + '</button>';
  if(!o.custPhone) return btn;
  var waUrl = _buildCustWaUrl(o);
  var telUrl = 'tel:' + esc(o.custPhone);
  var waChip = waUrl
    ? '<a class="note-chip" href="' + esc(waUrl) + '" target="_blank" rel="noopener noreferrer" style="font-size:11px;padding:3px 9px;background:rgba(16,185,129,.16);color:#34d399;border-color:rgba(16,185,129,.45);text-decoration:none">💬 واتساب</a>'
    : '';
  var telChip = '<a class="note-chip" href="' + telUrl + '" style="font-size:11px;padding:3px 9px;background:rgba(59,130,246,.16);color:#93c5fd;border-color:rgba(59,130,246,.45);text-decoration:none">📞 اتصال</a>';
  return btn + waChip + telChip;
}

function toggleCustBackupPhone(){
  var box = $('custBackupPhoneBox');
  if(!box) return;
  box.style.display = (box.style.display === 'none' || !box.style.display) ? 'block' : 'none';
}

var _custPhoneAcked = false;
function sendCustBackupPhone(){
  if(State.role !== 'customer' || !State.customer || !State.customer.num) return;
  var inp = $('custBackupPhoneInp');
  var st = $('custBackupPhoneStatus');
  var ph = _cleanCustPhone(inp ? inp.value : '');
  if(!ph){
    toast('⚠️ اكتب رقم جوال صحيح مثل 05XXXXXXXX');
    if(st) st.textContent = '⚠️ تأكد من كتابة الرقم بشكل صحيح';
    return;
  }
  _custPhoneAcked = false;
  try{ State.customer.backupPhone = ph; }catch(_){}
  try{ if(Transport && typeof Transport.reconnectIfNeeded === 'function') Transport.reconnectIfNeeded(); }catch(_){}
  var onum = Number(State.customer.num);
  Transport.send({ t: 'cust_phone', num: onum, ph: ph, ts: Date.now() });
  if(st) st.textContent = '⏳ أُرسل — بانتظار تأكيد وصوله للتاجر…';
  toast('⏳ جارٍ إرسال رقمك للتاجر…');
  setTimeout(function(){
    if(!_custPhoneAcked && State.role === 'customer' && State.customer && Number(State.customer.num) === onum){
      Transport.send({ t: 'cust_phone', num: onum, ph: ph, ts: Date.now() });
    }
  }, 2200);
}

function openCustPhoneModal(num){
  var o = (State.orders || []).find(function(x){ return x.num === num; });
  if(!o) return toast('الطلب غير موجود');
  _custPhoneModalNum = num;
  var title = $('custPhoneModalTitle');
  if(title) title.textContent = '📱 رقم العميل — طلب #' + num;
  var inp = $('custPhoneModalInp');
  if(inp) inp.value = o.custPhone || '';
  var act = $('custPhoneModalActions');
  if(act){
    if(o.custPhone){
      var waUrl = _buildCustWaUrl(o);
      act.innerHTML = (waUrl ? '<a class="btn btn-ok sm" style="text-decoration:none" href="' + esc(waUrl) + '" target="_blank" rel="noopener noreferrer">💬 تنبيه واتساب</a>' : '')
        + '<a class="btn btn-p sm" style="text-decoration:none" href="tel:' + esc(o.custPhone) + '">📞 اتصال بالعميل</a>';
    }else{
      act.innerHTML = '';
    }
  }
  var m = $('custPhoneModal');
  if(m) m.classList.add('on');
}

function closeCustPhoneModal(){
  var m = $('custPhoneModal');
  if(m) m.classList.remove('on');
}

function saveCustPhoneFromModal(){
  var o = (State.orders || []).find(function(x){ return x.num === _custPhoneModalNum; });
  if(!o) return;
  var inp = $('custPhoneModalInp');
  var raw = inp ? inp.value.trim() : '';
  if(!raw){
    o.custPhone = '';
    Persist.save(); renderOrders(); closeCustPhoneModal();
    toast('🗑️ تم مسح رقم العميل');
    return;
  }
  var ph = _cleanCustPhone(raw);
  if(!ph) return toast('⚠️ اكتب رقم جوال صحيح');
  o.custPhone = ph;
  Persist.save(); renderOrders();
  openCustPhoneModal(_custPhoneModalNum);
  toast('✅ تم حفظ رقم العميل');
}

function clearCustPhoneFromModal(){
  var o = (State.orders || []).find(function(x){ return x.num === _custPhoneModalNum; });
  if(!o) return;
  o.custPhone = '';
  Persist.save(); renderOrders(); closeCustPhoneModal();
  toast('🗑️ تم مسح رقم العميل');
}


/* =========================================================
   Jarres v11.57 — Optional Client-Side Integrations
   (Telegram Bot, Discord Webhook, Generic Webhook, WhatsApp Cloud API)
   All keys stay strictly in merchant localStorage; never sent in customer URLs.
   ========================================================= */
const JarresIntegrations = (function () {
  const KEY = 'jr3:integrations:v1';
  function _get(k, d) { try { return (typeof lsGet === 'function') ? lsGet(k, d) : (localStorage.getItem(k) ?? d); } catch (_) { return d; } }
  function _set(k, v) { try { if (typeof lsSet === 'function') lsSet(k, v); else localStorage.setItem(k, v); } catch (_) {} }
  function _del(k) { try { localStorage.removeItem(k); } catch (_) {} }
  function load() {
    try {
      const raw = _get(KEY, '');
      const d = raw ? JSON.parse(raw) : {};
      return {
        autoReady: !!d.autoReady,
        waPhoneId: String(d.waPhoneId || '').trim(),
        waToken: String(d.waToken || '').trim(),
        waTemplate: String(d.waTemplate || '').trim(),
        waProxy: String(d.waProxy || '').trim(),
        tgToken: String(d.tgToken || '').trim(),
        tgChatId: String(d.tgChatId || '').trim(),
        discordUrl: String(d.discordUrl || '').trim(),
        webhookUrl: String(d.webhookUrl || '').trim()
      };
    } catch (_) {
      return { autoReady: false, waPhoneId: '', waToken: '', waTemplate: '', waProxy: '', tgToken: '', tgChatId: '', discordUrl: '', webhookUrl: '' };
    }
  }
  function save(cfg) { _set(KEY, JSON.stringify(cfg)); }
  function clear() { _del(KEY); }
  function populateForm() {
    const c = load();
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
    const ar = document.getElementById('intAutoReady'); if (ar) ar.checked = !!c.autoReady;
    setVal('intWaPhoneId', c.waPhoneId);
    setVal('intWaToken', c.waToken);
    setVal('intWaTemplate', c.waTemplate);
    setVal('intWaProxy', c.waProxy);
    setVal('intTgToken', c.tgToken);
    setVal('intTgChatId', c.tgChatId);
    setVal('intDiscordUrl', c.discordUrl);
    setVal('intWebhookUrl', c.webhookUrl);
  }
  function readForm() {
    const val = (id) => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
    const ar = document.getElementById('intAutoReady');
    return {
      autoReady: !!(ar && ar.checked),
      waPhoneId: val('intWaPhoneId'),
      waToken: val('intWaToken'),
      waTemplate: val('intWaTemplate'),
      waProxy: val('intWaProxy'),
      tgToken: val('intTgToken'),
      tgChatId: val('intTgChatId'),
      discordUrl: val('intDiscordUrl'),
      webhookUrl: val('intWebhookUrl')
    };
  }
  function setStatus(txt) {
    const el = document.getElementById('intStatusMsg');
    if (el) el.textContent = txt;
    if (typeof toast === 'function') toast(txt);
  }
  function _toIntlPhone(raw) {
    let p = String(raw || '').replace(/[^\d]/g, '');
    if (!p) return '';
    if (p.startsWith('00')) p = p.slice(2);
    if (p.startsWith('05') && p.length === 10) p = '966' + p.slice(1);
    else if (p.startsWith('5') && p.length === 9) p = '966' + p;
    return p;
  }
  async function sendTelegram(cfg, text) {
    if (!cfg.tgToken || !cfg.tgChatId) throw new Error('أدخل Bot Token و Chat ID أولاً');
    const res = await fetch(`https://api.telegram.org/bot${encodeURIComponent(cfg.tgToken)}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: cfg.tgChatId, text: text })
    });
    if (!res.ok) throw new Error('Telegram HTTP ' + res.status);
    return true;
  }
  async function sendDiscord(cfg, text) {
    if (!cfg.discordUrl || !/^https:\/\/(discord\.com|discordapp\.com)\/api\/webhooks\//i.test(cfg.discordUrl)) {
      throw new Error('أدخل رابط Discord Webhook صحيح');
    }
    const res = await fetch(cfg.discordUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: text })
    });
    if (!res.ok) throw new Error('Discord HTTP ' + res.status);
    return true;
  }
  async function sendWebhook(cfg, payload) {
    if (!cfg.webhookUrl || !/^https:\/\//i.test(cfg.webhookUrl)) throw new Error('أدخل رابط Webhook يبدأ بـ https://');
    const res = await fetch(cfg.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Webhook HTTP ' + res.status);
    return true;
  }
  async function sendWhatsAppCloud(cfg, toPhone, orderNum, storeName) {
    const intl = _toIntlPhone(toPhone);
    if (!intl || !cfg.waPhoneId || !cfg.waToken) return false;
    const url = cfg.waProxy && /^https:\/\//i.test(cfg.waProxy)
      ? cfg.waProxy
      : `https://graph.facebook.com/v20.0/${encodeURIComponent(cfg.waPhoneId)}/messages`;
    const body = cfg.waTemplate
      ? {
          messaging_product: 'whatsapp',
          to: intl,
          type: 'template',
          template: { name: cfg.waTemplate, language: { code: 'ar' } }
        }
      : {
          messaging_product: 'whatsapp',
          to: intl,
          type: 'text',
          text: { body: `🔔 طلبك رقم #${orderNum} من ${storeName || 'جرّس'} جاهز للاستلام الآن!` }
        };
    const headers = { 'Content-Type': 'application/json' };
    if (!cfg.waProxy) headers['Authorization'] = 'Bearer ' + cfg.waToken;
    const res = await fetch(url, { method: 'POST', headers: headers, body: JSON.stringify(body) });
    return res.ok;
  }
  function fireOrderReady(order) {
    try {
      const cfg = load();
      if (!cfg.autoReady || !order) return;
      const storeName = (typeof State !== 'undefined' && State.storeName) ? State.storeName : 'جرّس';
      const msg = `🔔 [${storeName}] الطلب رقم #${order.num} جاهز للاستلام الآن!` + (order.note ? `\nملاحظة: ${order.note}` : '');
      const payload = {
        event: 'order_ready',
        store: storeName,
        orderNum: order.num,
        note: order.note || '',
        payMethod: order.payMethod || '',
        ts: Date.now()
      };
      if (cfg.tgToken && cfg.tgChatId) sendTelegram(cfg, msg).catch(() => {});
      if (cfg.discordUrl) sendDiscord(cfg, msg).catch(() => {});
      if (cfg.webhookUrl) sendWebhook(cfg, payload).catch(() => {});
      const cPhone = order.phone || order.custPhone || '';
      if (cPhone && cfg.waPhoneId && cfg.waToken) sendWhatsAppCloud(cfg, cPhone, order.num, storeName).catch(() => {});
    } catch (_) {}
  }
  return { load, save, clear, populateForm, readForm, setStatus, sendTelegram, sendDiscord, sendWebhook, sendWhatsAppCloud, fireOrderReady };
})();

function saveJarresIntegrations() {
  JarresIntegrations.save(JarresIntegrations.readForm());
  JarresIntegrations.setStatus('✅ تم حفظ إعدادات الربط محلياً في جهازك فقط.');
}
function clearJarresIntegrations() {
  JarresIntegrations.clear();
  JarresIntegrations.populateForm();
  JarresIntegrations.setStatus('🗑️ تم مسح جميع مفاتيح الربط من هذا الجهاز.');
}
async function testJarresTelegram() {
  const cfg = JarresIntegrations.readForm();
  JarresIntegrations.save(cfg);
  try {
    await JarresIntegrations.sendTelegram(cfg, '✅ رسالة تجربة من تطبيق جرّس — ربط تليجرام شغال بنجاح!');
    JarresIntegrations.setStatus('✅ وصلت رسالة التجربة إلى تليجرام.');
  } catch (e) {
    JarresIntegrations.setStatus('⚠️ تعذر إرسال تجربة تليجرام: ' + (e && e.message ? e.message : 'تحقق من Token و Chat ID'));
  }
}
async function testJarresDiscord() {
  const cfg = JarresIntegrations.readForm();
  JarresIntegrations.save(cfg);
  try {
    await JarresIntegrations.sendDiscord(cfg, '✅ رسالة تجربة من تطبيق جرّس — ربط ديسكورد شغال بنجاح!');
    JarresIntegrations.setStatus('✅ وصلت رسالة التجربة إلى ديسكورد.');
  } catch (e) {
    JarresIntegrations.setStatus('⚠️ تعذر إرسال تجربة ديسكورد: ' + (e && e.message ? e.message : 'تحقق من الرابط'));
  }
}
async function testJarresWebhook() {
  const cfg = JarresIntegrations.readForm();
  JarresIntegrations.save(cfg);
  try {
    await JarresIntegrations.sendWebhook(cfg, { event: 'test', source: 'jarres', ts: Date.now() });
    JarresIntegrations.setStatus('✅ تم إرسال طلب التجربة إلى Webhook بنجاح.');
  } catch (e) {
    JarresIntegrations.setStatus('⚠️ تعذر الاتصال بالـ Webhook: ' + (e && e.message ? e.message : 'تحقق من الرابط و CORS'));
  }
}
(function () {
  if (typeof window.openSettings === 'function') {
    const _origOpen = window.openSettings;
    window.openSettings = function () {
      const r = _origOpen.apply(this, arguments);
      try { JarresIntegrations.populateForm(); } catch (_) {}
      return r;
    };
  }
  document.addEventListener('DOMContentLoaded', () => { try { JarresIntegrations.populateForm(); } catch (_) {} });
})();


/* === v11.58 helpers: openCustomerTab + EN footer sync === */
function openCustomerTab(num){
  try {
    const url = (typeof _orderTrackingUrl === 'function') ? _orderTrackingUrl(num) : ((document.getElementById('qu'+num)||{}).textContent||'').trim();
    if(!url){ if(typeof toast === 'function') toast('⚠️ تعذر تجهيز رابط العميل'); return; }
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if(!win && typeof copyText === 'function') copyText(url, 'تم نسخ رابط العميل — افتحه في تبويب جديد');
  } catch(_) {
    if(typeof toast === 'function') toast('⚠️ تعذر فتح شاشة العميل');
  }
}
(function(){
  if(typeof JARRES_EN_MAP !== 'undefined' && JARRES_EN_MAP){
    JARRES_EN_MAP['v11.60 · جوال · آيباد · كمبيوتر · تلفزيون'] = 'v11.60 · Phone · iPad · PC · TV';
    JARRES_EN_MAP['تثبيت التطبيق'] = 'Install App';
    JARRES_EN_MAP['تثبيت التطبيق الآن'] = 'Install App Now';
    JARRES_EN_MAP['📲 تثبيت التطبيق الآن'] = '📲 Install App Now';
    JARRES_EN_MAP['👤 فتح كعميل'] = '👤 Open as Customer';
    JARRES_EN_MAP['❓ شرح سريع للإعدادات وإخلاء المسؤولية'] = '❓ Quick Settings Guide & Disclaimer';
  }
})();


/* =========================================================
   Jarres v11.60 — 7 Lightweight Zero-Server Features
   1) Queue ahead count + estimated wait
   2) "I'm on my way" button
   3) Offline Coffee Catch mini-game (auto-closes on ready)
   4) Business type wording (cafe / queue / car)
   5) Google Maps review CTA after pickup
   6) Local Avg Prep Time & Pickup Rate in daily stats
   7) Enhanced Car Pickup details (model / color / plate)
   ========================================================= */
const JARRES_BIZ_WORDS = {
  cafe:  { ar: 'طلبك جاهز للاستلام!', en: 'Your order is ready for pickup!' },
  queue: { ar: 'حان دورك الآن!',      en: 'It is your turn now!' },
  car:   { ar: 'سيارتك جاهزة الآن!',  en: 'Your vehicle is ready now!' }
};

function _sanitizeGoogleReviewUrl(raw){
  const u = String(raw || '').trim();
  if(!u) return '';
  if(!/^https:\/\/[^\s]+$/i.test(u)) return '';
  return u;
}

function getJarresV1160Cfg(){
  try {
    const raw = (typeof lsGet === 'function') ? lsGet('jr3:v1160cfg', '') : localStorage.getItem('jr3:v1160cfg');
    const d = raw ? JSON.parse(raw) : {};
    return {
      bizType: JARRES_BIZ_WORDS[d.bizType] ? d.bizType : 'cafe',
      googleReviewUrl: _sanitizeGoogleReviewUrl(d.googleReviewUrl || '')
    };
  } catch(_) {
    return { bizType: 'cafe', googleReviewUrl: '' };
  }
}

function populateJarresV1160Cfg(){
  const c = getJarresV1160Cfg();
  const bt = document.getElementById('editBizType');
  const gu = document.getElementById('editGoogleReviewUrl');
  if(bt) bt.value = c.bizType;
  if(gu) gu.value = c.googleReviewUrl;
}

function saveJarresV1160Cfg(){
  const bt = document.getElementById('editBizType');
  const gu = document.getElementById('editGoogleReviewUrl');
  const cfg = {
    bizType: (bt && JARRES_BIZ_WORDS[bt.value]) ? bt.value : 'cafe',
    googleReviewUrl: _sanitizeGoogleReviewUrl(gu ? gu.value : '')
  };
  try {
    if(typeof lsSet === 'function') lsSet('jr3:v1160cfg', JSON.stringify(cfg));
    else localStorage.setItem('jr3:v1160cfg', JSON.stringify(cfg));
  } catch(_) {}
  try {
    if(typeof Transport !== 'undefined' && Transport.send){
      Transport.send({ t: 'tv_cfg', bizType: cfg.bizType, googleReviewUrl: cfg.googleReviewUrl });
    }
  } catch(_) {}
  if(typeof toast === 'function') toast('✅ تم حفظ نوع النشاط ورابط تقييم Google');
}

function computeJarresV1160Metrics(ordersArr){
  const list = Array.isArray(ordersArr) ? ordersArr : [];
  let prepTotalMs = 0, prepCount = 0, readyOrDone = 0, doneCount = 0;
  for(let i = 0; i < list.length; i++){
    const o = list[i];
    if(!o) continue;
    if(o.status === 'ready' || o.status === 'done') readyOrDone++;
    if(o.status === 'done') doneCount++;
    const start = Number(o.createdAt || o.ts || 0);
    const rdy = Number(o.readyAt || 0);
    if(start > 0 && rdy > start && (rdy - start) < 6 * 3600 * 1000){
      prepTotalMs += (rdy - start);
      prepCount++;
    }
  }
  const avgPrepMin = prepCount ? Math.max(1, Math.round((prepTotalMs / prepCount) / 60000)) : 0;
  const pickupRate = readyOrDone ? Math.round((doneCount / readyOrDone) * 100) : 0;
  return { avgPrepMin, pickupRate, prepCount, readyOrDone, doneCount };
}

function updateJarresV1160DailyStats(){
  const orders = (typeof State !== 'undefined' && Array.isArray(State.orders)) ? State.orders : [];
  const hist = (typeof State !== 'undefined' && Array.isArray(State.history)) ? State.history : [];
  const m = computeJarresV1160Metrics(orders.concat(hist));
  const avgEl = document.getElementById('dsAvgPrepV1160');
  const rateEl = document.getElementById('dsPickupRate');
  if(avgEl) avgEl.textContent = m.avgPrepMin ? (m.avgPrepMin + ' د') : '—';
  if(rateEl) rateEl.textContent = (m.readyOrDone > 0) ? (Math.round((m.doneCount / m.readyOrDone) * 100) + '%') : '—';
}

function updateCustAheadUI(aheadCount, estMinutes){
  const box = document.getElementById('v1160AheadBox');
  if(!box) return;
  const n = Number(aheadCount || 0);
  if(n <= 0){ box.style.display = 'none'; return; }
  const mins = Number(estMinutes || Math.max(2, n * 3));
  const isEn = (typeof getAppLang === 'function' && getAppLang() === 'en');
  box.textContent = isEn
    ? (`⏳ ${n} order(s) ahead of you · ~${mins} min est.`)
    : (`⏳ قبلك ${n} طلب · الوقت التقريبي ~${mins} دقيقة`);
  box.style.display = 'block';
}

function showCustOnMyWayBtn(show){
  const b = document.getElementById('v1160OnMyWayBtn');
  if(!b) return;
  b.style.display = show ? 'block' : 'none';
  if(show){ b.disabled = false; b.textContent = (typeof getAppLang === 'function' && getAppLang() === 'en') ? "🚶 I'm on my way" : '🚶 أنا في الطريق للاستلام'; }
}

function custOnMyWay(){
  try {
    const num = (typeof State !== 'undefined' && State.customer) ? State.customer.num : 0;
    if(!num) return;
    if(window.JarresAnalytics)JarresAnalytics.track('cust_on_my_way');
    if(typeof Transport !== 'undefined' && Transport.send){
      Transport.send({ t: 'cust_msg', num: Number(num), msg: '🚶 العميل في الطريق للاستلام!', ts: Date.now() });
    }
    const b = document.getElementById('v1160OnMyWayBtn');
    if(b){
      b.disabled = true;
      b.textContent = (typeof getAppLang === 'function' && getAppLang() === 'en') ? '✅ Store notified you are coming' : '✅ تم إبلاغ المحل أنك في الطريق';
    }
    if(typeof toast === 'function') toast('🚶 تم إبلاغ الكاشير أنك في الطريق!');
  } catch(_) {}
}

function sendV1160CarDetails(){
  try {
    const num = (typeof State !== 'undefined' && State.customer) ? State.customer.num : 0;
    if(!num) return;
    const model = (document.getElementById('v1160CarModel') || {}).value || '';
    const color = (document.getElementById('v1160CarColor') || {}).value || '';
    const plate = (document.getElementById('v1160CarPlate') || {}).value || '';
    const parts = [model.trim(), color.trim(), plate.trim() ? ('لوحة: ' + plate.trim()) : ''].filter(Boolean);
    const label = parts.length ? parts.join(' · ') : 'وصل عند السيارة';
    if(typeof Transport !== 'undefined' && Transport.send){
      Transport.send({ t: 'curbside', num: Number(num), car: label, ts: Date.now() });
      Transport.send({ t: 'cust_msg', num: Number(num), msg: '🚗 استلام سيارة: ' + label, ts: Date.now() });
    }
    if(typeof toast === 'function') toast('🚗 تم إرسال تفاصيل السيارة للمحل: ' + label);
  } catch(_) {}
}

function renderGoogleReviewCta(url){
  const box = document.getElementById('v1160GoogleReviewBox');
  if(!box) return;
  const safe = _sanitizeGoogleReviewUrl(url || getJarresV1160Cfg().googleReviewUrl);
  if(!safe){ box.style.display = 'none'; box.innerHTML = ''; return; }
  const isEn = (typeof getAppLang === 'function' && getAppLang() === 'en');
  box.innerHTML = `<a class="btn btn-ok" style="display:block;width:100%;text-decoration:none;text-align:center" href="${safe}" target="_blank" rel="noopener noreferrer">${isEn ? '⭐ Rate us on Google Maps' : '⭐ قيّمنا على خرائط Google'}</a>`;
  box.style.display = 'block';
}

/* === Offline Coffee Catch Mini-Game === */
let _wgTimer = null, _wgScore = 0, _wgCupX = 125, _wgDrops = [], _wgRunning = false;
function openWaitGame(){
  try{if(window.JarresAnalytics)JarresAnalytics.track('wait_game_open');}catch(_){}
  const m = document.getElementById('waitGameModal');
  if(m) m.classList.add('on');
  startWaitGame();
}
function closeWaitGame(){
  _wgRunning = false;
  if(_wgTimer){ clearInterval(_wgTimer); _wgTimer = null; }
  const m = document.getElementById('waitGameModal');
  if(m) m.classList.remove('on');
}
function startWaitGame(){
  const cv = document.getElementById('waitGameCanvas');
  if(!cv) return;
  const ctx = cv.getContext('2d');
  _wgScore = 0; _wgCupX = 125; _wgDrops = []; _wgRunning = true;
  const scEl = document.getElementById('wgScore');
  if(scEl) scEl.textContent = '0';
  const moveCup = (clientX) => {
    const r = cv.getBoundingClientRect();
    const rel = ((clientX - r.left) / r.width) * cv.width;
    _wgCupX = Math.max(22, Math.min(cv.width - 22, rel));
  };
  cv.onmousemove = (e) => moveCup(e.clientX);
  cv.ontouchmove = (e) => { if(e.touches && e.touches[0]){ e.preventDefault(); moveCup(e.touches[0].clientX); } };
  if(_wgTimer) clearInterval(_wgTimer);
  _wgTimer = setInterval(() => {
    if(!_wgRunning) return;
    if(Math.random() < 0.08) _wgDrops.push({ x: 18 + Math.random() * (cv.width - 36), y: -12, sp: 2.6 + Math.random() * 1.8 });
    ctx.fillStyle = '#0b1120';
    ctx.fillRect(0, 0, cv.width, cv.height);
    // draw drops
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    for(let i = _wgDrops.length - 1; i >= 0; i--){
      const d = _wgDrops[i];
      d.y += d.sp;
      if(d.y > cv.height - 44 && d.y < cv.height - 10 && Math.abs(d.x - _wgCupX) < 30){
        _wgScore++;
        if(scEl) scEl.textContent = String(_wgScore);
        _wgDrops.splice(i, 1);
        continue;
      }
      if(d.y > cv.height + 20){ _wgDrops.splice(i, 1); continue; }
      ctx.fillText('☕', d.x, d.y);
    }
    // draw cup/basket
    ctx.fillStyle = '#f97316';
    ctx.fillRect(_wgCupX - 24, cv.height - 30, 48, 12);
    ctx.font = '18px sans-serif';
    ctx.fillText('🥤', _wgCupX, cv.height - 32);
  }, 33);
}

// Broadcast ahead count periodically from merchant when orders change
function broadcastEstWait(){
  try {
    if(typeof State === 'undefined' || State.role !== 'merchant' || !Array.isArray(State.orders)) return;
    const waits = State.orders.filter(o => o && o.status === 'wait');
    const m = computeJarresV1160Metrics(State.orders.concat(State.history || []));
    const avgMin = m.avgPrepMin || 3;
    waits.forEach((o, idx) => {
      if(typeof Transport !== 'undefined' && Transport.send){
        Transport.send({ t: 'est_wait', num: Number(o.num), ahead: idx + 1, mins: Math.max(2, (idx + 1) * avgMin) });
      }
    });
  } catch(_) {}
}

// Safe init + hooks
(function(){
  if(typeof window.openSettings === 'function'){
    const _orig = window.openSettings;
    window.openSettings = function(){
      const r = _orig.apply(this, arguments);
      try { populateJarresV1160Cfg(); } catch(_) {}
      return r;
    };
  }
  if(typeof window.markReady === 'function'){
    const _origMr = window.markReady;
    window.markReady = function(){
      const r = _origMr.apply(this, arguments);
      try { setTimeout(broadcastEstWait, 250); } catch(_) {}
      return r;
    };
  }
  document.addEventListener('DOMContentLoaded', () => {
    try { populateJarresV1160Cfg(); } catch(_) {}
    try { renderGoogleReviewCta(); } catch(_) {}
  });
  if(typeof JARRES_EN_MAP !== 'undefined' && JARRES_EN_MAP){
    JARRES_EN_MAP['✨ نوع النشاط وتقييم Google (اختياري)'] = '✨ Business Type & Google Review (Optional)';
    JARRES_EN_MAP['🚶 أنا في الطريق للاستلام'] = "🚶 I'm on my way";
    JARRES_EN_MAP['🎮 العب لعبة خفيفة أثناء الانتظار'] = '🎮 Play a quick game while waiting';
    JARRES_EN_MAP['🚗 تفاصيل سيارتك للاستلام من السيارة (اختياري)'] = '🚗 Car details for curbside pickup (optional)';
  }
})();


/* ===== JarresAnalytics (v11.61) — مركز الإحصائيات المتعددة المجهولة =====
   يربط اختيارياً بين: GA4 + Cloudflare Web Analytics + Microsoft Clarity + Cloudflare Worker D1.
   لا يرسل أي بيانات شخصية أو أرقام طلبات أو أسماء متاجر أو روابط عملاء. */
const JarresAnalytics = (function(){
  const WORKER_EVENTS = new Set(['visit', 'merchant', 'customer', 'tv', 'install', 'order_create', 'order_ready', 'order_call', 'order_remind', 'cust_on_my_way', 'wait_game_open', 'promo_copy', 'promo_click', 'ref_share_merchant', 'ref_share_cust', 'loyalty_point_add', 'receipt_submit', 'notif_open', 'loyalty_open', 'qr_open', 'qr_image_scan', 'ad_click', 'ad_close', 'lang_toggle', 'install_open', 'tv_call']);
  const LOCAL_KEY = 'jarres_local_analytics_v1';
  let initialized = false;

  function cfg(){
    return (typeof window !== 'undefined' && window.JARRES_ANALYTICS) ? window.JARRES_ANALYTICS : {};
  }

  function todayKSA(){
    try {
      return new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10);
    } catch(_) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function bumpLocal(ev){
    try {
      const day = todayKSA();
      const raw = localStorage.getItem(LOCAL_KEY);
      const data = raw ? JSON.parse(raw) : {};
      if(!data[day] || typeof data[day] !== 'object') data[day] = {};
      data[day][ev] = (Number(data[day][ev]) || 0) + 1;
      // احتفاظ بآخر 365 يوم (سنة كاملة) محلياً
      const keys = Object.keys(data).sort();
      while(keys.length > 365){
        delete data[keys.shift()];
      }
      localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
    } catch(_) {}
  }

  function loadScript(src, attrs){
    try {
      const s = document.createElement('script');
      s.async = true;
      s.src = src;
      if(attrs){
        Object.keys(attrs).forEach(k => s.setAttribute(k, attrs[k]));
      }
      document.head.appendChild(s);
    } catch(_) {}
  }

  function init(){
    if(initialized) return;
    initialized = true;
    const c = cfg();

    // 1) Google Analytics 4 (بدون تكرار التحميل إذا كان مفعلاً في index.html)
    const ga4 = String(c.ga4Id || '').trim();
    if(/^G-[A-Z0-9]+$/i.test(ga4) && !window.__jarresGa4Init){
      window.__jarresGa4Init = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', ga4, { anonymize_ip: true });
      loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga4));
    }

    // 2) Cloudflare Web Analytics (بدون كوكيز — معزول)
    try {
      const cf = String(c.cfBeaconToken || '').trim();
      if(cf && /^[a-zA-Z0-9_-]+$/.test(cf)){
        loadScript('https://static.cloudflareinsights.com/beacon.min.js', {
          'data-cf-beacon': JSON.stringify({ token: cf })
        });
      }
    } catch(_) {}

    // 3) Microsoft Clarity (خريطة النقرات — معزول)
    try {
      const cl = String(c.clarityId || '').trim();
      if(cl && /^[a-zA-Z0-9]+$/.test(cl)){
        window.clarity = window.clarity || function(){ (window.clarity.q = window.clarity.q || []).push(arguments); };
        loadScript('https://www.clarity.ms/tag/' + encodeURIComponent(cl));
      }
    } catch(_) {}
  }

  function sendWorker(ev){
    const base = String(cfg().workerUrl || '').trim().replace(/\/+$/, '');
    if(!base || !/^https:\/\//i.test(base) || !WORKER_EVENTS.has(ev)) return;
    const url = base + '/hit?e=' + encodeURIComponent(ev);
    try {
      if(typeof fetch === 'function'){
        fetch(url, {
          method: 'POST',
          keepalive: true,
          mode: 'cors',
          cache: 'no-store'
        }).then(res => {
          if(!res || !res.ok){
            if(navigator.sendBeacon){ try { navigator.sendBeacon(url, ''); } catch(_) {} }
          }
        }).catch(() => {
          if(navigator.sendBeacon){ try { navigator.sendBeacon(url, ''); } catch(_) {} }
        });
      } else if(navigator.sendBeacon){
        navigator.sendBeacon(url, '');
      }
    } catch(_) {}
  }

  function track(eventName){
    const ev = String(eventName || '').trim().toLowerCase();
    if(!ev) return;
    init();
    bumpLocal(ev);

    // إرسال إلى GA4
    try {
      if(typeof window.gtag === 'function'){
        window.gtag('event', 'jarres_' + ev);
      }
    } catch(_) {}

    // إرسال إلى Microsoft Clarity
    try {
      if(typeof window.clarity === 'function'){
        window.clarity('event', 'jarres_' + ev);
      }
    } catch(_) {}

    // إرسال إلى Cloudflare Worker D1 (للأحداث الخمسة الأساسية)
    sendWorker(ev);
  }

  function getLocalSummary(){
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch(_) {
      return {};
    }
  }

  return { init, track, getLocalSummary };
})();

window.JarresAnalytics = JarresAnalytics;
try {
  JarresAnalytics.init();
  JarresAnalytics.track('visit');
} catch(_) {}


/* ===== v11.64 Developer Reports Helper (داخل dailyStatsModal) ===== */
function renderDevAnalyticsSummary(){
  const statusEl = document.getElementById('devReportsStatus');
  const gridEl = document.getElementById('devReportsGrid');
  if(!statusEl || !gridEl) return;
  const c = (typeof window !== 'undefined' && window.JARRES_ANALYTICS) ? window.JARRES_ANALYTICS : {};
  const badge = (label, val) => val
    ? `<span style="color:#4ade80">✅ ${label}</span>`
    : `<span style="color:#94a3b8">⚪ ${label} (غير مربوط)</span>`;
  statusEl.innerHTML = [
    badge('Google Analytics 4', c.ga4Id),
    badge('Cloudflare Web Analytics', c.cfBeaconToken),
    badge('Microsoft Clarity', c.clarityId),
    badge('Worker D1', c.workerUrl)
  ].join(' · ');

  const all = (window.JarresAnalytics && window.JarresAnalytics.getLocalSummary)
    ? window.JarresAnalytics.getLocalSummary()
    : {};
  const totals = {};
  Object.keys(all).forEach(day => {
    const row = all[day] || {};
    Object.keys(row).forEach(k => { totals[k] = (totals[k] || 0) + (Number(row[k]) || 0); });
  });
  const labels = [
    ['visit', '👥 الزيارات'],
    ['merchant', '🏪 التاجر'],
    ['customer', '🔔 العميل'],
    ['tv', '📺 شاشة TV'],
    ['install', '📲 التثبيت'],
    ['order_create', '➕ إنشاء طلب'],
    ['order_ready', '✅ طلب جاهز'],
    ['order_call', '📞 نداء / رنين'],
    ['order_remind', '🔁 تذكير'],
    ['cust_on_my_way', '🚶 في الطريق'],
    ['wait_game_open', '🎮 لعبة الانتظار']
  ];
  gridEl.innerHTML = labels.map(([k, lbl]) =>
    `<div style="background:rgba(30,41,59,.7);border-radius:8px;padding:6px 8px;display:flex;justify-content:space-between;align-items:center;font-size:11px"><span style="color:#cbd5e1">${lbl}</span><b style="color:#f8fafc">${totals[k] || 0}</b></div>`
  ).join('');
}
function copyDevAnalyticsJson(){
  try {
    const data = (window.JarresAnalytics && window.JarresAnalytics.getLocalSummary)
      ? window.JarresAnalytics.getLocalSummary() : {};
    const txt = JSON.stringify(data, null, 2);
    if(typeof copyText === 'function') copyText(txt, 'تم نسخ ملخص تقارير المطوّر ✅');
    else if(navigator.clipboard) navigator.clipboard.writeText(txt);
  } catch(_) {}
}
window.renderDevAnalyticsSummary = renderDevAnalyticsSummary;
window.copyDevAnalyticsJson = copyDevAnalyticsJson;

// v11.67 missing EN button translations
if (typeof JARRES_EN_MAP === 'object' && JARRES_EN_MAP) {
  JARRES_EN_MAP['🧪 تجربة تليجرام'] = '🧪 Test Telegram';
  JARRES_EN_MAP['🧪 تجربة ديسكورد'] = '🧪 Test Discord';
  JARRES_EN_MAP['🧪 تجربة Webhook'] = '🧪 Test Webhook';
  JARRES_EN_MAP['🔄 إعادة البدء'] = '🔄 Restart';
}

/* ===== v11.68 JarresGrowth: Loyalty, Tiers, Dual Referral & Platform Promo ===== */
const JarresGrowth = (function(){
  const CFG_KEY = 'jarres_loyalty_cfg_v1';
  const PTS_KEY = 'jarres_cust_loyalty_pts_v1';
  const RECEIPTS_KEY = 'jarres_loyalty_receipts_v1';
  const MREF_KEY = 'jarres_merchant_ref_code_v1';
  const MREF_DONE_KEY = 'jarres_merchant_ref_reward_unlocked_v1';
  const WELCOME_SHOWN_KEY = 'jarres_new_merchant_welcome_v1';

  const DEFAULT_PROMO = {
    enabled: true,
    brand: 'StarsWorld0.com',
    brand_ar: 'نجوم العالم زيرو',
    title_ar: 'هدية من جرّس × StarsWorld0.com',
    title_en: 'Gift from Jarres × StarsWorld0.com',
    code: 'S3848482',
    discount_ar: 'خصم 5%',
    discount_en: '5% OFF',
    terms_ar: 'خصم 5% (حتى 150 ر.س) • للطلبات من 500 ر.س فأعلى • باستثناء المنتجات المخفضة • مرة واحدة لكل عميل',
    terms_en: '5% off (up to 150 SAR) • Min order 500 SAR • Excludes discounted items • Once per customer',
    url: 'https://starsworld0.com/?utm_source=jarres'
  };

  const PTS_AT_KEY = 'jarres_loyalty_pts_at_v1';
  const DEFAULT_CFG = {
    enabled: true,
    mode: 'tiers',
    ptsPerOrder: 10,
    goalPts: 50,
    rewardText: 'مشروب مجاني أو خصم 15%',
    silverPts: 50,
    silverReward: 'خصم 10% على طلبك القادم',
    goldPts: 150,
    goldReward: 'هدية مجانية أو خصم 20%',
    expiryDays: 0,
    ptsToSar: 0,
    storeCoupon: '',
    storeRefGoal: 3,
    storeReward: ''
  };

  let platformPromo = Object.assign({}, DEFAULT_PROMO);

  function loadJson(k, fb){
    try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : fb; } catch(_){ return fb; }
  }
  function saveJson(k, v){
    try { localStorage.setItem(k, JSON.stringify(v)); } catch(_){}
  }
  function isEn(){ return (typeof getAppLang === 'function' && getAppLang() === 'en'); }
  function track(ev){
    try {
      if (window.JarresAnalytics && typeof window.JarresAnalytics.track === 'function') {
        window.JarresAnalytics.track(ev);
      }
    } catch(_){}
  }
  function notify(msg){
    if (typeof toast === 'function') toast(msg);
  }

  function getCfg(){ return Object.assign({}, DEFAULT_CFG, loadJson(CFG_KEY, {})); }
  function getPtsAt(){ return Number(loadJson(PTS_AT_KEY, 0)) || 0; }
  function getPts(){
    const cfg = getCfg();
    const pts = Number(loadJson(PTS_KEY, 0)) || 0;
    const days = Math.max(0, Number(cfg.expiryDays) || 0);
    const at = getPtsAt();
    if (days > 0 && pts > 0 && at > 0 && (Date.now() - at) > days * 86400000) {
      saveJson(PTS_KEY, 0);
      saveJson(PTS_AT_KEY, 0);
      try {
        if (window.JarresNotifs) window.JarresNotifs.push({
          id: 'pts-exp-' + new Date().toISOString().slice(0,10),
          type: 'info',
          title: isEn() ? 'Loyalty points expired' : 'انتهت صلاحية نقاط الولاء',
          body: isEn() ? `Points reset after ${days} days of inactivity.` : `تم تصفير الرصيد بعد مرور ${days} يوماً حسب سياسة المتجر.`
        });
      } catch(_){}
      return 0;
    }
    return pts;
  }
  function setPts(n){
    const v = Math.max(0, Math.round(Number(n) || 0));
    saveJson(PTS_KEY, v);
    if (v > 0) saveJson(PTS_AT_KEY, Date.now());
  }
  function getReceipts(){ return loadJson(RECEIPTS_KEY, []); }
  function setReceipts(arr){ saveJson(RECEIPTS_KEY, Array.isArray(arr) ? arr.slice(0, 50) : []); }

  function getMerchantRefCode(){
    let c = localStorage.getItem(MREF_KEY);
    if (!c) {
      c = 'M-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      try { localStorage.setItem(MREF_KEY, c); } catch(_){}
    }
    return c;
  }
  function getMerchantRefUrl(){
    const baseUrl = (location.origin + location.pathname).replace(/index\.html$/, '');
    return baseUrl + '?ref=' + encodeURIComponent(getMerchantRefCode());
  }

  function getTierInfo(pts, cfg){
    if (cfg.mode === 'simple') {
      const goal = Math.max(1, Number(cfg.goalPts) || 50);
      const pct = Math.min(100, Math.round((pts / goal) * 100));
      const rem = Math.max(0, goal - pts);
      return { name: isEn() ? 'Member' : 'عضو مميز', icon: '⭐', pct, nextPts: goal, rem, reward: cfg.rewardText || (isEn() ? 'Special reward' : 'مكافأة خاصة') };
    }
    const silver = Math.max(1, Number(cfg.silverPts) || 50);
    const gold = Math.max(silver + 1, Number(cfg.goldPts) || 150);
    const sRew = cfg.silverReward || (isEn() ? '10% off' : 'خصم 10%');
    const gRew = cfg.goldReward || (isEn() ? 'Free gift or 20% off' : 'هدية مجانية أو خصم 20%');
    if (pts >= gold) {
      return { name: isEn() ? 'Gold' : 'ذهبي', icon: '🥇', pct: 100, nextPts: gold, rem: 0, reward: gRew, currentReward: gRew, nextReward: '' };
    }
    if (pts >= silver) {
      const pct = Math.min(100, Math.round(((pts - silver) / (gold - silver)) * 100));
      return { name: isEn() ? 'Silver' : 'فضي', icon: '🥈', pct, nextPts: gold, rem: gold - pts, reward: gRew, currentReward: sRew, nextReward: gRew };
    }
    const pct = Math.min(100, Math.round((pts / silver) * 100));
    return { name: isEn() ? 'Bronze' : 'برونزي', icon: '🥉', pct, nextPts: silver, rem: silver - pts, reward: sRew, currentReward: '', nextReward: sRew };
  }

  const PROMO_UNLOCK_KEY = 'jarres_promo_unlocked_v1';
  function isPromoUnlocked(){
    try {
      const qs = new URLSearchParams(location.search || '');
      if (qs.get('ref')) {
        localStorage.setItem(PROMO_UNLOCK_KEY, '1');
        return true;
      }
      return localStorage.getItem(PROMO_UNLOCK_KEY) === '1';
    } catch(_){ return false; }
  }
  function unlockPromoNow(reason){
    const was = (() => { try { return localStorage.getItem(PROMO_UNLOCK_KEY) === '1'; } catch(_){ return false; } })();
    try { localStorage.setItem(PROMO_UNLOCK_KEY, '1'); } catch(_){}
    if (!was && window.JarresNotifs && platformPromo && platformPromo.code) {
      window.JarresNotifs.push({
        id: 'gift-' + platformPromo.code,
        type: 'gift',
        title: reason === 'ref'
          ? (isEn() ? '🎁 Welcome Gift from a Friend!' : '🎁 هدية لك من صديق شاركك جرّس!')
          : (isEn() ? '🎁 Your Gift Coupon is Unlocked!' : '🎁 تم فتح كوبون الهدية لك!'),
        body: isEn() ? (platformPromo.title_en + ' — ' + platformPromo.discount_en) : (platformPromo.title_ar + ' — ' + platformPromo.discount_ar),
        coupon: platformPromo.code,
        url: platformPromo.url,
        terms: isEn() ? platformPromo.terms_en : platformPromo.terms_ar
      });
    }
    renderCustomerBoxes();
  }
  function getGiftShareUrl(){
    return location.origin + location.pathname + '?ref=gift';
  }

  function renderPlatformPromoHtml(lockedNote){
    if (!platformPromo || !platformPromo.enabled) return '';
    const en = isEn();
    const title = en ? platformPromo.title_en : platformPromo.title_ar;
    const disc = en ? platformPromo.discount_en : platformPromo.discount_ar;
    const terms = en ? platformPromo.terms_en : platformPromo.terms_ar;
    const copyLbl = en ? '📋 Copy Code' : '📋 نسخ الكوبون';
    const shopLbl = en ? '🛍️ Shop Now' : '🛍️ تسوق الآن';
    const shareLbl = en ? '🤝 Share Jarres' : '🤝 شارك جرّس';
    const unlocked = !!lockedNote || isPromoUnlocked();
    const lockHtml = lockedNote
      ? `<div class="ly-terms" style="color:#fde68a">🔒 ${en ? 'Managed by Jarres platform — cannot be edited or hidden by merchants.' : 'مُدار من منصة جرّس مباشرة — ثابت ولا يمكن تعديله أو إخفاؤه من التاجر.'}</div>`
      : '';
    if (!unlocked) {
      return `
      <div class="ly-card promo">
        <div class="ly-head">
          <span class="ly-badge">🔒 ${en ? 'Share to Unlock' : 'مقفل — شارك لفتح الهدية'}</span>
        </div>
        <div class="ly-locked-box" style="margin-top:4px">
          <p class="ly-locked-title">${en ? 'Share Jarres to reveal your reward' : 'شارك تطبيق جرّس لتفتح لك الهدية والكوبون'}</p>
          <p class="ly-locked-sub">${en
            ? 'Tap Share or Copy Link below. Once shared, your coupon appears here and arrives inside Notifications for your friend.'
            : 'اضغط «شارك جرّس» أو «نسخ الرابط» بالأسفل. بعدها يظهر لك الكوبون فوراً مع زر النسخ والتسوق، ويصل للطرف الثاني داخل «🔔 الإشعارات».'}</p>
        </div>
        <div class="ly-ref-btns" style="margin-top:10px">
          <button type="button" class="ly-btn orange" onclick="JarresGrowth.shareCustRef()">${shareLbl}</button>
          <button type="button" class="ly-btn ghost" onclick="JarresGrowth.copyCustRef()">${en ? '📋 Copy Link' : '📋 نسخ الرابط'}</button>
        </div>
      </div>`;
    }
    return `
      <div class="ly-card promo">
        <div class="ly-head">
          <span class="ly-badge">⭐ ${en ? 'Platform Gift' : 'هدية من المنصة'}</span>
          <span class="ly-badge" style="background:rgba(249,115,22,.22);color:#fed7aa">${disc}</span>
        </div>
        <div class="ly-title">${title}</div>
        <div class="ly-code-row">
          <div class="ly-code">${platformPromo.code}</div>
          <button type="button" class="ly-btn amber" style="flex:0 0 auto" onclick="JarresGrowth.copyPromo()">${copyLbl}</button>
        </div>
        <div class="ly-actions">
          <a class="ly-btn orange" style="width:100%" href="${typeof esc==='function'?esc(platformPromo.url):platformPromo.url}" target="_blank" rel="noopener noreferrer" onclick="JarresGrowth.onPromoClick()">${shopLbl}</a>
        </div>
        <div class="ly-terms-chips">${
          String(terms || '').split('•').map(s => s.trim()).filter(Boolean)
            .map(s => `<span class="ly-tchip">${s}</span>`).join('')
        }</div>
        <div class="ly-ref-box">
          <p class="ly-ref-msg">${en
            ? 'Share Jarres with friends or café owners — both of you get the coupon unlocked.'
            : 'شارك جرّس مع أصحاب المطاعم والكافيهات أو أصدقائك — ويفتح لك ولهم كوبون الخصم.'}</p>
          <div class="ly-ref-btns">
            <button type="button" class="ly-btn orange" onclick="JarresGrowth.shareCustRef()">${shareLbl}</button>
            <button type="button" class="ly-btn ghost" onclick="JarresGrowth.copyCustRef()">${en ? '📋 Copy Link' : '📋 نسخ الرابط'}</button>
          </div>
        </div>
        ${lockHtml}
      </div>`;
  }

  function renderMerchantRefHtml(cfg){
    if (!cfg.storeCoupon && !cfg.storeReward) return '';
    const en = isEn();
    const unlocked = isPromoUnlocked();
    const goal = Math.max(1, Number(cfg.storeRefGoal) || 3);
    const title = cfg.storeReward || (en ? `Share with ${goal} friends for a reward` : `شارك مع ${goal} أصدقاء واحصل على مكافأة`);
    if (!unlocked) {
      return `
      <div class="ly-card mref">
        <div class="ly-head">
          <span class="ly-badge green">🔒 ${en ? 'Store Offer (Locked)' : 'عرض المتجر (مقفول)'}</span>
        </div>
        <p class="ly-sub">${en ? 'Share Jarres using the button below to unlock the store reward.' : 'شارك التطبيق عبر زر المشاركة بالأسفل لفتح عرض وكوبون المتجر.'}</p>
      </div>`;
    }
    return `
      <div class="ly-card mref">
        <div class="ly-head">
          <span class="ly-badge green">🎁 ${en ? 'Store Offer' : 'عرض من التاجر'}</span>
          <span class="ly-badge green">${goal} ${en ? 'referrals' : 'إحالات'}</span>
        </div>
        <div class="ly-title">${title}</div>
        ${cfg.storeCoupon ? `<div class="ly-code-row"><div class="ly-code green">${cfg.storeCoupon}</div><button type="button" class="ly-btn green" style="flex:0 0 auto" onclick="JarresGrowth.copyText('${String(cfg.storeCoupon).replace(/'/g,"")}', '${en ? 'Store coupon copied ✅' : 'تم نسخ كوبون المتجر ✅'}')">${en ? '📋 Copy' : '📋 نسخ'}</button></div>` : ''}
      </div>`;
  }

  function renderLoyaltyCardHtml(cfg, pts){
    if (!cfg.enabled) return '';
    const en = isEn();
    const ti = getTierInfo(pts, cfg);
    const tiersRow = cfg.mode === 'tiers'
      ? `<div class="ly-tiers">
          <span class="ly-tier-pill ${pts < (Number(cfg.silverPts)||50) ? 'active' : ''}">🥉 ${en ? 'Bronze' : 'برونزي'} (0)</span>
          <span class="ly-tier-pill ${pts >= (Number(cfg.silverPts)||50) && pts < (Number(cfg.goldPts)||150) ? 'active' : ''}">🥈 ${en ? 'Silver' : 'فضي'} (${cfg.silverPts||50})</span>
          <span class="ly-tier-pill ${pts >= (Number(cfg.goldPts)||150) ? 'active' : ''}">🥇 ${en ? 'Gold' : 'ذهبي'} (${cfg.goldPts||150}+)</span>
        </div>` : '';
    const remMsg = ti.rem > 0
      ? (en ? `${ti.rem} pts left for your next reward` : `باقي لك ${ti.rem} نقطة على المكافأة القادمة`)
      : (en ? 'Top tier unlocked! Claim your reward 🎉' : 'وصلت أعلى رتبة! استمتع بمكافأتك 🎉');

    return `
      <div class="ly-card">
        <div class="ly-head">
          <span class="ly-badge blue">🏆 ${en ? 'Loyalty Program' : 'برنامج نقاط الولاء'}</span>
          <span class="ly-badge blue">${ti.icon} ${ti.name}</span>
        </div>
        <div class="ly-title">${pts} ${en ? 'pts' : 'نقطة'}${
          (Number(cfg.ptsToSar) > 0 && pts > 0)
            ? ` <span style="font-size:13px;font-weight:700;color:#6ee7b7">≈ ${((pts / 100) * Number(cfg.ptsToSar)).toFixed(2)} ${en ? 'SAR' : 'ر.س'}</span>`
            : ''
        }</div>
        ${(Number(cfg.expiryDays) > 0 && pts > 0 && getPtsAt() > 0)
          ? `<div style="font-size:11px;color:#94a3b8;margin-top:2px">⏳ ${en ? 'Expires on:' : 'تنتهي النقاط في:'} <span dir="ltr" style="unicode-bidi:isolate">${new Date(getPtsAt() + Number(cfg.expiryDays)*86400000).toLocaleDateString('en-US')}</span></div>`
          : ''}
        ${ti.currentReward ? `<div class="ly-goal-line" style="color:#6ee7b7">✅ ${en ? 'Unlocked now:' : 'متاحة لك الآن:'} ${ti.currentReward}</div>` : ''}
        ${ti.rem > 0 ? `<div class="ly-goal-line">${en ? `Next goal at ${ti.nextPts} pts: ${ti.nextReward || ti.reward}` : `المكافأة القادمة عند ${ti.nextPts} نقطة: ${ti.nextReward || ti.reward}`}</div>` : ''}
        <div class="ly-bar-wrap"><div class="ly-bar-fill" style="width:${ti.pct}%"></div></div>
        <p class="ly-sub">${remMsg}</p>
        ${tiersRow}
        <details class="ly-details">
          <summary>🧾 ${en ? 'Attach receipt to request points' : 'إرفاق فاتورة لطلب نقاط (اختياري)'}</summary>
          <div style="margin-top:8px">
            <div class="ly-grid-2">
              <div class="ly-field"><label>${en ? 'Invoice #' : 'رقم الفاتورة'}</label><input class="ly-inp" id="custRecNum" placeholder="1042"></div>
              <div class="ly-field"><label>${en ? 'Amount (SAR)' : 'المبلغ (ر.س)'}</label><input class="ly-inp" id="custRecAmt" type="number" min="1" placeholder="75"></div>
            </div>
            <div class="ly-field"><label>${en ? 'Receipt photo (optional)' : 'صورة الفاتورة (اختياري)'}</label><input class="ly-inp" id="custRecFile" type="file" accept="image/*"></div>
            <button class="ly-btn orange" style="width:100%" onclick="JarresGrowth.submitReceipt()">📤 ${en ? 'Send for merchant review' : 'إرسال للمراجعة وكسب النقاط'}</button>
          </div>
        </details>
      </div>`;
  }

  function renderCustomerBoxes(){
    const cfg = getCfg();
    const pts = getPts();
    const htmlCust = renderLoyaltyCardHtml(cfg, pts) + renderMerchantRefHtml(cfg) + renderPlatformPromoHtml(false);
    const box1 = document.getElementById('jarresCustGrowthBox');
    if (box1) box1.innerHTML = htmlCust;
    const box2 = document.getElementById('jarresDoneGrowthBox');
    if (box2) box2.innerHTML = htmlCust;
    const box3 = document.getElementById('myLoyaltyModalBody');
    if (box3) box3.innerHTML = htmlCust;
  }

  function renderReceiptsList(){
    const list = getReceipts();
    const pending = list.filter(r => r.status === 'pending').length;
    const cntEl = document.getElementById('lyPendingCnt');
    if (cntEl) cntEl.textContent = String(pending);
    const box = document.getElementById('lyReceiptsList');
    if (!box) return;
    if (!list.length) {
      box.innerHTML = `<div class="ly-receipt-empty">لا توجد فواتير مرسلة للمراجعة حالياً.</div>`;
      return;
    }
    box.innerHTML = list.map((r, i) => `
      <div class="ly-receipt-item">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b>🧾 فاتورة #${r.num} — ${r.amt} ر.س</b>
          <span class="ly-badge ${r.status==='approved'?'green':(r.status==='rejected'?'':'blue')}">${r.status==='approved'?'مقبولة ✅':(r.status==='rejected'?'مرفوضة':'قيد المراجعة')}</span>
        </div>
        <div class="ly-receipt-meta">الوقت: ${r.time}${r.fileName ? ' • صورة: ' + r.fileName : ''}</div>
        ${r.status === 'pending' ? `
          <div class="ly-actions">
            <button class="ly-btn green" onclick="JarresGrowth.reviewReceipt(${i},'approved')">✅ موافقة (+نقاط)</button>
            <button class="ly-btn ghost" onclick="JarresGrowth.reviewReceipt(${i},'rejected')">❌ رفض</button>
          </div>` : ''}
      </div>`).join('');
  }

  function populateModal(){
    const cfg = getCfg();
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    const enEl = document.getElementById('lyEnabled'); if (enEl) enEl.checked = !!cfg.enabled;
    set('lyMode', cfg.mode || 'tiers');
    set('lyPtsPerOrder', cfg.ptsPerOrder || 10);
    set('lyGoalPts', cfg.goalPts || 50);
    set('lyRewardText', cfg.rewardText || '');
    set('lySilverPts', cfg.silverPts || 50);
    set('lySilverReward', cfg.silverReward || '');
    set('lyGoldPts', cfg.goldPts || 150);
    set('lyGoldReward', cfg.goldReward || '');
    set('lyExpiryDays', Number(cfg.expiryDays) || 0);
    set('lyPtsToSar', Number(cfg.ptsToSar) || 0);
    set('lyStoreCoupon', cfg.storeCoupon || '');
    set('lyStoreRefGoal', cfg.storeRefGoal || 3);
    set('lyStoreReward', cfg.storeReward || '');
    toggleTierInputs();
    const linkEl = document.getElementById('lyMerchantRefLink');
    if (linkEl) linkEl.textContent = getMerchantRefUrl();
    const pv = document.getElementById('lyPlatformLockedPreview');
    if (pv) pv.innerHTML = renderPlatformPromoHtml(true);
    renderReceiptsList();
  }

  function toggleTierInputs(){
    const m = (document.getElementById('lyMode') || {}).value || 'tiers';
    const s = document.getElementById('lySimpleFields');
    const t = document.getElementById('lyTierFields');
    if (s) s.style.display = (m === 'simple') ? 'block' : 'none';
    if (t) t.style.display = (m === 'tiers') ? 'block' : 'none';
  }

  function saveConfig(showToast){
    const val = (id, fb) => { const el = document.getElementById(id); return el ? el.value : fb; };
    const cfg = {
      enabled: !!(document.getElementById('lyEnabled') || {}).checked,
      mode: val('lyMode', 'tiers'),
      ptsPerOrder: Math.max(1, Number(val('lyPtsPerOrder', 10)) || 10),
      goalPts: Math.max(1, Number(val('lyGoalPts', 50)) || 50),
      rewardText: String(val('lyRewardText', '')).trim(),
      silverPts: Math.max(1, Number(val('lySilverPts', 50)) || 50),
      silverReward: String(val('lySilverReward', '')).trim(),
      goldPts: Math.max(2, Number(val('lyGoldPts', 150)) || 150),
      goldReward: String(val('lyGoldReward', '')).trim(),
      expiryDays: Math.max(0, Number(val('lyExpiryDays', 0)) || 0),
      ptsToSar: Math.max(0, Number(val('lyPtsToSar', 0)) || 0),
      storeCoupon: String(val('lyStoreCoupon', '')).trim(),
      storeRefGoal: Math.max(1, Number(val('lyStoreRefGoal', 3)) || 3),
      storeReward: String(val('lyStoreReward', '')).trim()
    };
    saveJson(CFG_KEY, cfg);
    renderCustomerBoxes();
    if (showToast) notify('تم حفظ إعدادات الولاء والإحالات ✅');
  }

  function copyTxt(txt, msg){
    if (typeof copyText === 'function') copyText(txt, msg);
    else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => notify(msg)).catch(() => {});
  }

  function copyPromo(){
    copyTxt(platformPromo.code, isEn() ? 'Coupon copied ✅' : 'تم نسخ كوبون ' + platformPromo.code + ' ✅');
    track('promo_copy');
  }
  function onPromoClick(){ track('promo_click'); }

  function awardDirectPoint(){
    const cfg = getCfg();
    const add = Math.max(1, Number(cfg.ptsPerOrder) || 10);
    setPts(getPts() + add);
    track('loyalty_point_add');
    renderCustomerBoxes();
    notify(`تمت إضافة ${add} نقطة مباشرة للولاء ✅`);
  }

  function submitReceipt(){
    const numEl = document.getElementById('custRecNum');
    const amtEl = document.getElementById('custRecAmt');
    const fEl = document.getElementById('custRecFile');
    const num = numEl ? numEl.value.trim() : '';
    const amt = amtEl ? Number(amtEl.value) : 0;
    if (!num || !(amt > 0)) { notify('أدخل رقم الفاتورة والمبلغ أولاً'); return; }
    const fileName = (fEl && fEl.files && fEl.files[0]) ? fEl.files[0].name : '';
    const arr = getReceipts();
    arr.unshift({ num, amt, fileName, status: 'pending', time: new Date().toLocaleTimeString('en-US', {hour:'2-digit',minute:'2-digit'}) });
    setReceipts(arr);
    if (numEl) numEl.value = '';
    if (amtEl) amtEl.value = '';
    if (fEl) fEl.value = '';
    track('receipt_submit');
    renderReceiptsList();
    notify('تم إرسال الفاتورة لصندوق مراجعة التاجر ✅');
  }

  function reviewReceipt(idx, status){
    const arr = getReceipts();
    if (!arr[idx] || arr[idx].status !== 'pending') return;
    arr[idx].status = status;
    setReceipts(arr);
    if (status === 'approved') {
      const cfg = getCfg();
      const add = Math.max(1, Number(cfg.ptsPerOrder) || 10);
      setPts(getPts() + add);
      track('loyalty_point_add');
      notify(`تمت الموافقة وإضافة ${add} نقطة ✅`);
    } else {
      notify('تم رفض الفاتورة');
    }
    renderReceiptsList();
    renderCustomerBoxes();
  }

  function shareCustRef(){
    unlockPromoNow("share");
    track('ref_share_cust');
    const url = (location.origin + location.pathname).replace(/index\.html$/, '') + '?ref=C-SHARE';
    const txt = 'جرّب نظام البيجر الذكي جرّس — بدون جهاز بيجر! ' + url;
    if (navigator.share) navigator.share({ title: 'جرّس', text: txt, url }).catch(() => {});
    else copyTxt(url, isEn() ? 'Share link copied & coupon unlocked ✅' : 'تم نسخ رابط مشاركة جرّس وفتح الكوبون ✅');
  }
  function copyCustRef(){
    unlockPromoNow("share");
    track('ref_share_cust');
    const url = (location.origin + location.pathname).replace(/index\.html$/, '') + '?ref=C-SHARE';
    copyTxt(url, isEn() ? 'Link copied & coupon unlocked ✅' : 'تم نسخ الرابط وفتح الكوبون لك ✅');
  }

  function shareMerchantRef(){
    track('ref_share_merchant');
    const url = getMerchantRefUrl();
    const txt = 'أنصحك بتجربة جرّس لإدارة طلباتك وتنبيه العملاء بدون أجهزة: ' + url;
    if (navigator.share) navigator.share({ title: 'جرّس للتجار', text: txt, url }).catch(() => {});
    else copyTxt(url, 'تم نسخ رابط إحالتك ✅');
    try { localStorage.setItem(MREF_DONE_KEY, '1'); } catch(_){}
    setTimeout(() => notify('🎁 شكراً لمشاركتك جرّس! كوبونك في StarsWorld0.com: ' + platformPromo.code), 800);
  }
  function copyMerchantRef(){
    track('ref_share_merchant');
    try { localStorage.setItem(MREF_DONE_KEY, '1'); } catch(_){}
    copyTxt(getMerchantRefUrl(), isEn() ? 'Referral link copied ✅' : 'تم نسخ رابط الإحالة ✅');
    setTimeout(() => notify(isEn()
      ? ('🎁 Thanks for sharing Jarres! StarsWorld0.com coupon: ' + platformPromo.code)
      : ('🎁 شكراً لمشاركتك جرّس! كوبونك في StarsWorld0.com: ' + platformPromo.code)), 600);
  }

  function maybeWelcomeNewMerchant(){
    try {
      const params = new URLSearchParams(location.search);
      if (params.get('ref') && !localStorage.getItem(WELCOME_SHOWN_KEY)) {
        localStorage.setItem(WELCOME_SHOWN_KEY, '1');
        setTimeout(() => notify('🎁 هدية ترحيب من جرّس × StarsWorld0.com — كوبون 5%: ' + platformPromo.code), 900);
      }
    } catch(_){}
  }

  function loadRemotePromo(){
    fetch('./ads.json?v=1168', { cache: 'no-cache' })
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (d && d.platformPromo && d.platformPromo.code) {
          platformPromo = Object.assign({}, DEFAULT_PROMO, d.platformPromo);
          renderCustomerBoxes();
        }
      })
      .catch(() => {});
  }

  function init(){
    renderCustomerBoxes();
    renderReceiptsList();
    loadRemotePromo();
    maybeWelcomeNewMerchant();
  }

  return {
    init, populateModal, toggleTierInputs, saveConfig, copyPromo, onPromoClick,
    copyText: copyTxt, awardDirectPoint, submitReceipt, reviewReceipt,
    shareCustRef, copyCustRef, shareMerchantRef, copyMerchantRef, renderCustomerBoxes, renderReceiptsList
  };
})();

function openLoyaltyModal(){
  try { JarresGrowth.populateModal(); } catch(_){}
  const m = document.getElementById('loyaltyModal');
  if (m) { m.style.display = ''; m.classList.add('on'); }
}
function closeLoyaltyModal(){
  const m = document.getElementById('loyaltyModal');
  if (m) { m.classList.remove('on'); m.style.display = ''; }
}
function switchLoyaltyTab(tab){
  ['loyalty','receipts','refs'].forEach(t => {
    const b = document.getElementById('lyTabBtn-' + t);
    const p = document.getElementById('lyPane-' + t);
    if (b) b.classList.toggle('on', t === tab);
    if (p) p.classList.toggle('on', t === tab);
  });
  if (tab === 'receipts') JarresGrowth.renderReceiptsList();
  if (tab === 'refs') JarresGrowth.populateModal();
}
function toggleLoyaltyTierInputs(){ JarresGrowth.toggleTierInputs(); }
function saveLoyaltyConfig(show){ JarresGrowth.saveConfig(show); }
function awardDirectLoyaltyPoint(){ JarresGrowth.awardDirectPoint(); }
function shareJarresMerchantRef(){ JarresGrowth.shareMerchantRef(); }
function copyJarresMerchantRef(){ JarresGrowth.copyMerchantRef(); }

if (typeof JARRES_EN_MAP === 'object' && JARRES_EN_MAP) {
  JARRES_EN_MAP['🎁 الولاء'] = '🎁 Loyalty';
  JARRES_EN_MAP['🎁 نقاط الولاء والإحالات'] = '🎁 Loyalty & Referrals';
  JARRES_EN_MAP['🏆 النقاط والرتب'] = '🏆 Points & Tiers';
  JARRES_EN_MAP['🔗 الإحالات'] = '🔗 Referrals';
  JARRES_EN_MAP['💾 حفظ الإعدادات'] = '💾 Save Settings';
  JARRES_EN_MAP['💾 حفظ عرض متجري'] = '💾 Save Store Offer';
  JARRES_EN_MAP['📤 مشاركة رابط الإحالة'] = '📤 Share Referral Link';
  JARRES_EN_MAP['📋 نسخ الرابط'] = '📋 Copy Link';
  JARRES_EN_MAP['صلاحية النقاط (أيام)'] = 'Points Expiry (days)';
  JARRES_EN_MAP['قيمة كل 100 نقطة (ر.س)'] = 'Value per 100 pts (SAR)';
  JARRES_EN_MAP['v11.84 · جوال · آيباد · كمبيوتر · تلفزيون'] = 'v11.84 · Phone · iPad · PC · TV';
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => JarresGrowth.init());
else setTimeout(() => JarresGrowth.init(), 120);

if (typeof JARRES_EN_MAP === 'object' && JARRES_EN_MAP) {
  JARRES_EN_MAP['➕ منح نقاط طلب مباشرة (بدون فاتورة)'] = '➕ Award order points (no receipt)';
}

/* ===== v11.70 Auto Button & Link Analytics ===== */
(function(){
  const BTN_KEY = 'jarres_btn_stats_v1';
  const LINK_KEY = 'jarres_link_stats_v1';

  function loadMap(k){
    try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch(_){ return {}; }
  }
  function saveMap(k, obj){
    try {
      const keys = Object.keys(obj);
      if (keys.length > 120) {
        keys.sort((a,b) => (obj[b]||0) - (obj[a]||0)).slice(120).forEach(x => delete obj[x]);
      }
      localStorage.setItem(k, JSON.stringify(obj));
    } catch(_){}
  }
  function cleanLabel(el){
    let t = (el.getAttribute('data-track') || el.getAttribute('title') || el.getAttribute('aria-label') || el.innerText || el.textContent || '').trim();
    t = t.replace(/\s+/g, ' ').slice(0, 42);
    // Strip order numbers / phone-like digits for privacy
    t = t.replace(/#\d+/g, '#N').replace(/\d{6,}/g, '****');
    return t || el.id || 'button';
  }
  function cleanLink(href){
    try {
      const u = new URL(href, location.href);
      if (u.protocol === 'tel:' || u.protocol === 'mailto:') return u.protocol;
      if (u.origin === location.origin) return u.pathname + (u.hash || '');
      return u.hostname + (u.pathname !== '/' ? u.pathname.slice(0, 28) : '');
    } catch(_){ return ''; }
  }
  function sendClickRemote(kind, name){
    try {
      const base = String((window.JARRES_ANALYTICS && window.JARRES_ANALYTICS.workerUrl) || '').trim().replace(/\/+$/, '');
      if (!base || !/^https:\/\//i.test(base)) return;
      const url = base + '/click';
      const payload = JSON.stringify({ kind, name });
      // Use text/plain to avoid CORS preflight OPTIONS (halves Worker requests & works on Safari/TVs)
      if (typeof fetch === 'function') {
        fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: payload,
          keepalive: true,
          mode: 'cors',
          cache: 'no-store'
        }).then(res => {
          if ((!res || !res.ok) && navigator.sendBeacon) {
            try { navigator.sendBeacon(url, new Blob([payload], { type: 'text/plain;charset=UTF-8' })); } catch(_) {}
          }
        }).catch(() => {
          if (navigator.sendBeacon) {
            try { navigator.sendBeacon(url, new Blob([payload], { type: 'text/plain;charset=UTF-8' })); } catch(_) {}
          }
        });
      } else if (navigator.sendBeacon) {
        navigator.sendBeacon(url, new Blob([payload], { type: 'text/plain;charset=UTF-8' }));
      }
    } catch(_){}
  }
  function bump(key, name){
    if (!name) return;
    const kind = key === LINK_KEY ? 'link' : 'btn';
    const m = loadMap(key);
    m[name] = (Number(m[name]) || 0) + 1;
    saveMap(key, m);
    sendClickRemote(kind, name);
    const cleanName = String(name).slice(0, 100);
    // إرسال اسم الزر أو الرابط إلى Google Analytics 4
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', kind === 'link' ? 'jarres_link_click' : 'jarres_btn_click', {
          item_name: cleanName,
          click_kind: kind
        });
      }
    } catch(_){}
    // إرسال اسم الزر أو الرابط إلى Microsoft Clarity
    try {
      if (typeof window.clarity === 'function') {
        window.clarity('event', kind === 'link' ? 'jarres_link_click' : 'jarres_btn_click');
        window.clarity('set', kind === 'link' ? 'clicked_link' : 'clicked_btn', cleanName);
      }
    } catch(_){}
  }

  document.addEventListener('click', function(ev){
    const target = ev.target && ev.target.closest ? ev.target.closest('button, a[href], [role="button"]') : null;
    if (!target) return;
    try {
      if (target.closest && target.closest('.jarres-ad-box, .jarres-ad-card, #jarresAdBox')) {
        const isClose = /close|إغلاق|إخفاء|×/i.test((target.textContent || '') + ' ' + (target.className || ''));
        if (window.JarresAnalytics) JarresAnalytics.track(isClose ? 'ad_close' : 'ad_click');
      }
    } catch(_){}
    if (target.tagName === 'A' && target.getAttribute('href')) {
      const lk = cleanLink(target.getAttribute('href'));
      if (lk) bump(LINK_KEY, lk);
      return;
    }
    const lbl = cleanLabel(target);
    if (lbl) bump(BTN_KEY, lbl);
  }, true);

  window.JarresClickStats = {
    getButtons: () => loadMap(BTN_KEY),
    getLinks: () => loadMap(LINK_KEY),
    clear: () => { try { localStorage.removeItem(BTN_KEY); localStorage.removeItem(LINK_KEY); } catch(_){} }
  };
})();

function openMyLoyalty(){
  try{if(window.JarresAnalytics)JarresAnalytics.track('loyalty_open');}catch(_){}
  try { JarresGrowth.renderCustomerBoxes(); } catch(_){}
  const m = document.getElementById('myLoyaltyModal');
  if (m) { m.style.display = ''; m.classList.add('on'); }
}
function closeMyLoyalty(){
  const m = document.getElementById('myLoyaltyModal');
  if (m) { m.classList.remove('on'); m.style.display = ''; }
}
if (typeof JARRES_EN_MAP === 'object' && JARRES_EN_MAP) {
  JARRES_EN_MAP['🏆 نقاطي وولائي'] = '🏆 My Loyalty & Rewards';
  JARRES_EN_MAP['رصيدك، مكافآتك، ومشاركة جرّس'] = 'Your points, rewards & sharing';
}

/* ===== v11.82 In-App Notifications Center (localStorage + ?ref= ready for future server) ===== */
(function(){
  const KEY = 'jarres_inapp_notifs_v1';
  const UNREAD_KEY = 'jarres_inapp_unread_v1';

  function isEnN(){ return typeof getAppLang === 'function' && getAppLang() === 'en'; }
  function load(){
    try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch(_){ return []; }
  }
  function save(arr){
    try { localStorage.setItem(KEY, JSON.stringify(arr.slice(0, 30))); } catch(_){}
  }
  function getUnread(){
    try { return Math.max(0, Number(localStorage.getItem(UNREAD_KEY)) || 0); } catch(_){ return 0; }
  }
  function setUnread(n){
    try { localStorage.setItem(UNREAD_KEY, String(Math.max(0, n))); } catch(_){}
    updateBadge();
  }
  function updateBadge(){
    const b = document.getElementById('notifBadge');
    if (!b) return;
    const n = getUnread();
    b.textContent = String(n);
    b.style.display = n > 0 ? 'inline-flex' : 'none';
  }
  function escN(s){
    return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function render(){
    const box = document.getElementById('notifsList');
    const clr = document.getElementById('notifsClearBtn');
    if (!box) return;
    const list = load();
    const en = isEnN();
    if (clr) clr.style.display = list.length ? '' : 'none';
    if (!list.length) {
      box.innerHTML = `<div class="nf-empty">${en ? 'No notifications yet.<br>Share Jarres or open a referral link to receive your gift coupon here.' : 'لا توجد إشعارات حالياً.<br>شارك جرّس أو افتح رابط إحالة لتصلك الهدايا والكوبونات هنا.'}</div>`;
      return;
    }
    box.innerHTML = list.map(item => {
      const t = item.at ? new Date(item.at).toLocaleDateString('en-US') : '';
      const chips = item.terms
        ? `<div class="ly-terms-chips">${String(item.terms).split('•').map(s => s.trim()).filter(Boolean).map(s => `<span class="ly-tchip">${escN(s)}</span>`).join('')}</div>`
        : '';
      const couponHtml = item.coupon
        ? `<div class="ly-code-row">
            <div class="ly-code">${escN(item.coupon)}</div>
            <button type="button" class="ly-btn amber" style="flex:0 0 auto" onclick="JarresGrowth.copyText('${escN(item.coupon)}','${en ? 'Coupon copied ✅' : 'تم نسخ الكوبون ✅'}')">${en ? '📋 Copy' : '📋 نسخ'}</button>
          </div>`
        : '';
      const linkHtml = item.url
        ? `<div class="ly-actions" style="margin-top:8px"><a class="ly-btn orange" style="width:100%" href="${escN(item.url)}" target="_blank" rel="noopener" onclick="try{if(window.JarresAnalytics)JarresAnalytics.track('promo_click');}catch(_){}">${en ? '🛍️ Visit Store & Shop' : '🛍️ تسوق الآن'}</a></div>`
        : '';
      return `<div class="nf-item ${item.type === 'gift' ? 'gift' : ''}">
        <div class="nf-head"><p class="nf-title">${escN(item.title)}</p><span class="nf-time">${escN(t)}</span></div>
        <p class="nf-body">${escN(item.body)}</p>
        ${couponHtml}
        ${linkHtml}
        ${chips}
      </div>`;
    }).join('');
  }
  function push(item){
    if (!item || !item.title) return;
    const list = load().filter(x => !(item.id && x.id === item.id));
    list.unshift({
      id: item.id || ('n-' + Date.now()),
      type: item.type || 'info',
      title: item.title,
      body: item.body || '',
      coupon: item.coupon || '',
      url: item.url || '',
      terms: item.terms || '',
      at: Date.now()
    });
    save(list);
    setUnread(getUnread() + 1);
    render();
  }
  function clearAll(){
    save([]);
    setUnread(0);
    render();
  }
  function checkRefArrival(){
    try {
      const qs = new URLSearchParams(location.search || '');
      if (qs.get('ref')) {
        localStorage.setItem('jarres_promo_unlocked_v1', '1');
        const list = load();
        if (!list.some(x => x.id === 'gift-S3848482')) {
          push({
            id: 'gift-S3848482',
            type: 'gift',
            title: isEnN() ? '🎁 Welcome Gift from a Friend!' : '🎁 هدية لك من صديق شاركك جرّس!',
            body: isEnN() ? 'Jarres x StarsWorld0.com — 5% off (up to 150 SAR)' : 'هدية من جرّس × StarsWorld0.com — خصم 5% (حتى 150 ر.س)',
            coupon: 'S3848482',
            url: 'https://starsworld0.com/?utm_source=jarres',
            terms: isEnN()
              ? '5% off (max 150 SAR) • Min order 500 SAR • Excludes discounted items • 1 use/customer'
              : 'خصم 5% (حتى 150 ر.س) • للطلبات من 500 ر.س فأعلى • باستثناء المنتجات المخفضة • مرة واحدة لكل عميل'
          });
        }
      }
    } catch(_){}
    updateBadge();
  }

  window.JarresNotifs = { push, render, clearAll, updateBadge, markRead: () => setUnread(0), getAll: load };
  window.openNotifsModal = function(){
    try{if(window.JarresAnalytics)JarresAnalytics.track('notif_open');}catch(_){}
    setUnread(0);
    render();
    const m = document.getElementById('notifModal');
    if (m) { m.style.display = ''; m.classList.add('on'); }
  };
  window.closeNotifsModal = function(){
    const m = document.getElementById('notifModal');
    if (m) { m.classList.remove('on'); m.style.display = ''; }
  };

  if (typeof JARRES_EN_MAP === 'object' && JARRES_EN_MAP) {
    JARRES_EN_MAP['🔔 الإشعارات'] = '🔔 Notifications';
    JARRES_EN_MAP['هدايا الإحالة، الكوبونات، والتنبيهات'] = 'Referral gifts, coupons & alerts';
    JARRES_EN_MAP['🗑️ مسح الإشعارات'] = '🗑️ Clear notifications';
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', checkRefArrival);
  else setTimeout(checkRefArrival, 150);
})();


// ===== Auto-convert Arabic-Indic & Persian digits to Western (0-9) =====
(function(){
  function toEnDigits(v){
    return String(v == null ? '' : v)
      .replace(/[\u0660-\u0669]/g, function(ch){ return String(ch.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function(ch){ return String(ch.charCodeAt(0) - 0x06F0); });
  }
  window.toEnDigits = toEnDigits;
  document.addEventListener('input', function(ev){
    var el = ev.target;
    if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
    var tp = (el.type || '').toLowerCase();
    if (tp === 'password' || tp === 'file' || tp === 'checkbox' || tp === 'radio' || tp === 'color' || tp === 'range') return;
    var orig = el.value;
    var conv = toEnDigits(orig);
    if (conv !== orig) {
      var s = null, e = null;
      try { s = el.selectionStart; e = el.selectionEnd; } catch(_){}
      el.value = conv;
      if (s !== null && e !== null) { try { el.setSelectionRange(s, e); } catch(_){} }
    }
  }, true);
})();

// ===== Complete AR -> EN Button & UI Translations (v12.1 Audit) =====
(function(){
  if (typeof JARRES_EN_MAP === 'object' && JARRES_EN_MAP) {
    Object.assign(JARRES_EN_MAP, {
      '📋 نسخ JSON': '📋 Copy JSON',
      'نسخ JSON': 'Copy JSON',
      '💾 حفظ نوع النشاط وتقييم Google': '💾 Save Business Type & Google Review',
      'حفظ نوع النشاط وتقييم Google': 'Save Business Type & Google Review',
      '🧪 تجربة تليجرام': '🧪 Test Telegram',
      'تجربة تليجرام': 'Test Telegram',
      '🧪 تجربة ديسكورد': '🧪 Test Discord',
      'تجربة ديسكورد': 'Test Discord',
      '🧪 تجربة Webhook': '🧪 Test Webhook',
      'تجربة Webhook': 'Test Webhook',
      '💾 حفظ إعدادات الربط': '💾 Save Integration Settings',
      'حفظ إعدادات الربط': 'Save Integration Settings',
      'مسح المفاتيح': 'Clear Keys',
      '🏆 نقاطي وولائي': '🏆 My Loyalty & Points',
      'نقاطي وولائي': 'My Loyalty & Points',
      '🔔 الإشعارات': '🔔 Notifications',
      '🎁 الولاء': '🎁 Loyalty',
      'الولاء': 'Loyalty',
      '⏳ بانتظار': '⏳ Waiting',
      '🟢 متصل': '🟢 Online',
      '✅ جاهز': '✅ Ready',
      '🚶 أنا في الطريق للاستلام': '🚶 I am on my way to pick up',
      'أنا في الطريق للاستلام': 'I am on my way to pick up',
      '🎮 العب لعبة خفيفة أثناء الانتظار': '🎮 Play a quick game while waiting',
      'العب لعبة خفيفة أثناء الانتظار': 'Play a quick game while waiting',
      '🚗 أرسل تفاصيل السيارة / وصلت عند السيارة': '🚗 Send car details / Arrived at car',
      'أرسل تفاصيل السيارة / وصلت عند السيارة': 'Send car details / Arrived at car',
      '🔄 إعادة البدء': '🔄 Restart',
      'إعادة البدء': 'Restart',
      '🏆 النقاط والرتب': '🏆 Points & Ranks',
      'النقاط والرتب': 'Points & Ranks',
      '🧾 الفواتير': '🧾 Receipts',
      'الفواتير': 'Receipts',
      '🔗 الإحالات': '🔗 Referrals',
      'الإحالات': 'Referrals',
      '💾 حفظ الإعدادات': '💾 Save Settings',
      'حفظ الإعدادات': 'Save Settings',
      '➕ منح نقاط طلب مباشرة (بدون فاتورة)': '➕ Grant Order Points Directly (No Receipt)',
      'منح نقاط طلب مباشرة (بدون فاتورة)': 'Grant Order Points Directly (No Receipt)',
      '💾 حفظ عرض متجري': '💾 Save My Store Promo',
      'حفظ عرض متجري': 'Save My Store Promo',
      '📤 مشاركة الرابط': '📤 Share Link',
      'مشاركة الرابط': 'Share Link',
      '🗑️ مسح الإشعارات': '🗑️ Clear Notifications',
      'مسح الإشعارات': 'Clear Notifications'
    });
  }
})();

// ===== Live QA Fix: Remaining Merchant Dashboard EN Translations (v12.2) =====
(function(){
  if (typeof JARRES_EN_MAP === 'object' && JARRES_EN_MAP) {
    Object.assign(JARRES_EN_MAP, {
      'محلي': 'Local',
      'نشطة': 'Active',
      'متصلون': 'Online',
      'جاهزون': 'Ready',
      'متأخرة': 'Delayed',
      'متأخر': 'Delayed',
      'منتهية': 'Completed',
      'إضافة ملاحظة +': '+ Add Note',
      'إضافة ملاحظة': 'Add Note',
      'دفع': 'Push',
      'نداء تلقائي': 'Auto-call',
      'نداء تلقائي: 3 د': 'Auto-call: 3m',
      'السبت': 'Sat', 'الأحد': 'Sun', 'الإثنين': 'Mon', 'الاثنين': 'Mon',
      'الثلاثاء': 'Tue', 'الأربعاء': 'Wed', 'الخميس': 'Thu', 'الجمعة': 'Fri'
    });
  }
})();
