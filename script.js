<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="robots" content="noindex,nofollow">
  <title>إحصائيات جرّس</title>
  <meta name="theme-color" content="#0b1120">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="إحصائيات جرّس">
  <link rel="icon" type="image/png" sizes="192x192" href="/icon-192.png">
  <link rel="icon" type="image/png" sizes="512x512" href="/icon-512.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/icon-192.png">
  <link rel="manifest" href="/stats/manifest.json">
  <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&display=swap" rel="stylesheet">
  <style>
    :root{
      --bg:#0b1120;--surface:#131c31;--surface2:#19253f;--line:rgba(148,163,184,.16);
      --txt:#f8fafc;--muted:#cbd5e1;--brand:#f97316;--brand-dark:#c2410c;
      --ok:#10b981;--ok-dark:#047857;--warn:#f59e0b;--radius:16px;
    }
    *{box-sizing:border-box;font-family:'Tajawal',system-ui,-apple-system,sans-serif;-webkit-tap-highlight-color:transparent}
    html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
    button,[role="button"],a,input,select,textarea{touch-action:manipulation}
    button{-webkit-user-select:none;user-select:none}
    body{margin:0;background:var(--bg);color:var(--txt);padding:calc(14px + env(safe-area-inset-top)) calc(14px + env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) calc(14px + env(safe-area-inset-left));min-height:100vh;min-height:100dvh;overscroll-behavior-y:contain}
    .wrap{max-width:760px;margin:0 auto}
 
    /* Header */
    .hdr{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:14px;flex-wrap:wrap}
    .brand{display:flex;align-items:center;gap:10px;min-width:0}
    .logo{width:42px;height:42px;border-radius:12px;overflow:hidden;flex:0 0 auto;box-shadow:0 6px 18px rgba(0,0,0,.35)}
    .logo img{width:100%;height:100%;object-fit:cover;display:block}
    .brand h1{margin:0;font-size:18px;font-weight:900;line-height:1.2;white-space:nowrap}
    .brand p{margin:2px 0 0;font-size:12px;color:var(--muted);line-height:1.3;white-space:nowrap}
    .hdr-right{display:flex;align-items:center;gap:6px;flex:0 0 auto}
    .dot-pill{display:inline-flex;align-items:center;gap:5px;padding:5px 9px;border-radius:999px;font-size:11px;font-weight:800;border:1px solid var(--line);background:var(--surface);color:var(--muted);white-space:nowrap}
    .dot-pill .d{width:7px;height:7px;border-radius:50%;background:var(--warn)}
    .dot-pill.live{color:#d1fae5;border-color:rgba(16,185,129,.4);background:rgba(4,120,87,.2)}
    .dot-pill.live .d{background:#34d399}
    .lang-btn{border:1px solid rgba(148,163,184,.35);background:var(--surface2);color:var(--txt);border-radius:10px;padding:7px 10px;font-size:12px;font-weight:900;cursor:pointer;min-width:38px;white-space:nowrap}
    .icon-btn{border:1px solid rgba(245,158,11,.45);background:rgba(245,158,11,.14);color:#fde68a;border-radius:10px;padding:7px 10px;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap}
 
    /* Segmented Tabs */
    .seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--surface);border:1px solid var(--line);border-radius:13px;padding:4px;margin-bottom:14px}
    .seg button{border:0;background:transparent;color:var(--muted);padding:10px 8px;border-radius:9px;font-size:13px;font-weight:800;cursor:pointer;transition:.18s}
    .seg button.on{background:var(--brand-dark);color:#fff;box-shadow:0 4px 12px rgba(194,65,12,.35)}
 
    .panel{display:none}.panel.on{display:block}
 
    /* KPI Grid */
    .kpis{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:14px}
    @media (min-width:560px){.kpis{grid-template-columns:repeat(4,1fr)}}
    .kpi{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px 13px}
    .kpi.wide{grid-column:1 / -1;display:flex;align-items:center;justify-content:space-between;background:linear-gradient(135deg,#19253f,#131c31)}
    @media (min-width:560px){.kpi.wide{grid-column:auto;display:block}}
    .kpi .lbl{font-size:12px;color:var(--muted);font-weight:700}
    .kpi .val{font-size:26px;font-weight:900;margin-top:3px;color:var(--txt);line-height:1.1}
    .kpi.wide .val{font-size:30px;color:#fde68a}
 
    /* External Analytics Cards */
    .ext-grid{display:grid;grid-template-columns:1fr;gap:10px;margin-bottom:12px}
    @media (min-width:560px){.ext-grid{grid-template-columns:repeat(3,1fr)}}
    .ext-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:13px}
    .ext-card h3{margin:0 0 6px;font-size:13px;font-weight:900;color:#fde68a;display:flex;align-items:center;justify-content:space-between;gap:6px}
    .ext-val{font-size:24px;font-weight:900;color:var(--txt);line-height:1.2}
    .ext-sub{font-size:11px;color:var(--muted);margin-top:4px;line-height:1.4}
    .ext-badge{font-size:10px;padding:2px 7px;border-radius:999px;background:var(--bg);color:var(--muted);border:1px solid var(--line)}
    .ext-badge.ok{background:rgba(16,185,129,.15);color:#6ee7b7;border-color:rgba(16,185,129,.4)}
 
    /* Cards */
    .card{background:var(--surface);border:1px solid var(--line);border-radius:var(--radius);padding:14px;margin-bottom:12px}
    .card-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap}
    .card-hd h2{margin:0;font-size:14px;font-weight:900}
    .sub-tag{font-size:11px;font-weight:800;color:var(--muted);background:var(--bg);border:1px solid var(--line);padding:2px 8px;border-radius:999px;white-space:nowrap}
    .upd-txt{font-size:11px;color:var(--muted);font-weight:700;margin-top:8px;text-align:center}
    .ranges{display:flex;gap:4px;background:var(--bg);padding:3px;border-radius:999px;border:1px solid var(--line)}
    .rbtn{border:0;background:transparent;color:var(--muted);padding:4px 10px;border-radius:999px;font-size:11px;font-weight:800;cursor:pointer}
    .rbtn.on{background:var(--warn);color:#0f172a}
 
    /* Chart */
    .bars{display:flex;align-items:flex-end;gap:6px;height:128px;padding:10px 4px 2px;border-bottom:1px solid var(--line)}
    .bcol{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}
    .bar{width:100%;max-width:28px;border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,#f59e0b,#c2410c);min-height:4px;transition:height .25s}
    .bval{font-size:11px;font-weight:800;color:var(--txt);margin-bottom:3px}
    .blbl{font-size:11px;color:var(--muted);margin-top:5px;white-space:nowrap}
    .empty{text-align:center;width:100%;color:var(--muted);font-size:12px;line-height:1.7;padding:24px 10px}
 
    /* Action Row */
    .acts{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
    .btn{border:0;border-radius:10px;padding:9px 13px;font-size:12px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap}
    .btn-p{background:var(--brand-dark);color:#fff}
    .btn-ok{background:var(--ok-dark);color:#fff}
    .btn-a{background:var(--warn);color:#0f172a}
    .btn-g{background:var(--surface2);color:var(--txt);border:1px solid var(--line)}
 
    /* Conversion Cards */
    .conv-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
    .conv{background:var(--surface2);border:1px solid var(--line);border-radius:12px;padding:11px 12px;display:flex;flex-direction:column;gap:6px}
    .conv-top{display:flex;align-items:center;justify-content:space-between;gap:6px}
    .conv-lbl{font-size:12px;color:var(--muted);font-weight:700;line-height:1.25}
    .conv-pct{font-size:19px;font-weight:900;color:#fde68a;line-height:1}
    .conv.ok .conv-pct{color:#6ee7b7}
    .conv-sub{font-size:11px;color:var(--muted);font-weight:700}
    .conv-bar{height:4px;background:rgba(148,163,184,.16);border-radius:999px;overflow:hidden}
    .conv-fill{height:100%;background:linear-gradient(90deg,#f59e0b,#f97316);border-radius:999px;transition:width .25s}
    .conv.ok .conv-fill{background:linear-gradient(90deg,#10b981,#34d399)}
 
    /* Compact 2-col Event Grid */
    .grp{font-size:12px;font-weight:800;color:#fde68a;margin:12px 0 6px}
    .grp:first-of-type{margin-top:4px}
    .ev-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
    .ev{background:var(--surface2);border:1px solid var(--line);border-radius:11px;padding:10px 12px;min-height:46px;display:flex;align-items:center;justify-content:space-between;gap:8px}
    html[dir="rtl"] .ev{flex-direction:row-reverse}
    .ev b{font-size:18px;font-weight:900;color:var(--txt);line-height:1;flex:0 0 auto}
    .ev span{font-size:12px;color:var(--muted);font-weight:700;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .ev-grid .ev:last-child:nth-child(odd){grid-column:1 / -1}
 
    /* Table */
    .tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}
    table{width:100%;border-collapse:collapse;font-size:12px}
    th,td{padding:9px 6px;border-bottom:1px solid var(--line);text-align:center;white-space:nowrap}
    th{color:var(--muted);font-weight:800;font-size:11px}
    td.dt{text-align:start;direction:ltr;color:var(--muted)}
 
    /* Forms */
    label{display:block;font-size:12px;font-weight:800;color:var(--muted);margin:10px 0 4px}
    .inp{width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--txt);font-size:16px;direction:ltr;text-align:left}
    .fgrid{display:grid;grid-template-columns:1fr;gap:4px}
    @media (min-width:560px){.fgrid{grid-template-columns:1fr 1fr;gap:10px}}
    .hint{font-size:12px;color:var(--muted);line-height:1.65;background:rgba(56,189,248,.1);border:1px solid rgba(56,189,248,.26);border-radius:12px;padding:10px 12px;margin-top:10px}
    pre{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:12px;font-size:12px;color:#e2e8f0;overflow-x:auto;direction:ltr;text-align:left;line-height:1.55;margin:0}
    .status{font-size:12px;font-weight:800;margin-top:8px;min-height:18px;color:#a7f3d0}
 
    /* Modals & Toast */
    .mb{display:none;position:fixed;inset:0;background:rgba(2,6,23,.72);z-index:99;align-items:flex-end;justify-content:center;padding:12px}
    @media (min-width:560px){.mb{align-items:center}}
    .mb.on{display:flex}
    .ms{width:100%;max-width:420px;background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.5)}
    .ms h3{margin:0 0 8px;font-size:16px;font-weight:900}
    .step{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px solid var(--line);font-size:13px;color:var(--muted);line-height:1.5}
    .step:last-of-type{border-bottom:0}
    .snum{width:24px;height:24px;border-radius:50%;background:var(--brand-dark);color:#fff;font-size:12px;font-weight:900;display:flex;align-items:center;justify-content:center;flex:0 0 auto;margin-top:1px}
    .step b{color:var(--txt)}
    .toast{position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#0f172a;border:1px solid rgba(16,185,129,.45);color:#d1fae5;padding:9px 16px;border-radius:999px;font-size:12px;font-weight:800;display:none;z-index:120;box-shadow:0 10px 25px rgba(0,0,0,.4);white-space:nowrap}
    .toast.on{display:block}
  </style>
</head>
<body>
<div class="wrap">
  <header class="hdr">
    <div class="brand">
      <div class="logo"><img src="/icon-192.png" alt="Jarres"></div>
      <div>
        <h1 id="tAppTitle">إحصائيات جرّس</h1>
        <p id="tAppSub">متابعة الزيارات والنمو (جميع الأجهزة)</p>
      </div>
    </div>
    <div class="hdr-right">
      <span class="dot-pill" id="modePill"><span class="d"></span><span id="modeTxt">محلي</span></span>
      <button type="button" class="lang-btn" id="langBtn" onclick="toggleLang()" title="AR / EN">EN</button>
      <button type="button" class="icon-btn" id="installStatsBtn" onclick="installStatsApp()">📲 تثبيت</button>
    </div>
  </header>
 
  <nav class="seg">
    <button type="button" class="on" id="tabBtn-dash" onclick="switchTab('dash')">📊 الملخص</button>
    <button type="button" id="tabBtn-conn" onclick="switchTab('conn')">🔗 الربط</button>
  </nav>
 
  <!-- Dashboard Tab -->
  <section class="panel on" id="panel-dash">
    <!-- External Integrations Live Cards -->
    <div class="ext-grid">
      <div class="ext-card">
        <h3>Google Analytics <span class="ext-badge" id="gaBadge">غير مربوط</span></h3>
        <div class="ext-val" id="gaVal">—</div>
        <div class="ext-sub" id="gaSub">أضف GA4 في إعدادات Worker</div>
      </div>
      <div class="ext-card">
        <h3>Cloudflare Analytics <span class="ext-badge" id="cfBadge">غير مربوط</span></h3>
        <div class="ext-val" id="cfVal">—</div>
        <div class="ext-sub" id="cfSub">أضف CF_API_TOKEN في Worker</div>
      </div>
      <div class="ext-card">
        <h3>Microsoft Clarity <span class="ext-badge" id="clBadge">غير مربوط</span></h3>
        <div class="ext-val" id="clVal">—</div>
        <div class="ext-sub" id="clSub">أضف CLARITY_API_TOKEN في Worker</div>
      </div>
    </div>
 
    <div class="kpis">
      <div class="kpi wide">
        <div class="lbl" id="tKVisit">زيارات اليوم</div>
        <div class="val" id="kVisit">0</div>
      </div>
      <div class="kpi"><div class="lbl" id="tKMerch">التاجر</div><div class="val" id="kMerch">0</div></div>
      <div class="kpi"><div class="lbl" id="tKCust">العميل</div><div class="val" id="kCust">0</div></div>
      <div class="kpi"><div class="lbl" id="tKTv">شاشة العرض</div><div class="val" id="kTv">0</div></div>
      <div class="kpi"><div class="lbl" id="tKInst">التثبيت</div><div class="val" id="kInst">0</div></div>
    </div>
 
    <div class="card">
      <div class="card-hd">
        <h2 id="tDailyTitle">الزيارات اليومية</h2>
        <div class="ranges">
          <button type="button" class="rbtn" id="r7" onclick="setRange(7)">7 أيام</button>
          <button type="button" class="rbtn on" id="r14" onclick="setRange(14)">14 يوم</button>
          <button type="button" class="rbtn" id="r30" onclick="setRange(30)">30 يوم</button>
        </div>
      </div>
      <div id="barsBox" class="bars"></div>
      <div class="acts">
        <button type="button" class="btn btn-p" id="tRefreshBtn" onclick="loadStats()" style="flex:1">🔄 تحديث</button>
        <button type="button" class="btn btn-g" id="tExportBtn" onclick="exportCsv()">⬇️ تصدير</button>
      </div>
      <div class="upd-txt" id="lastUpdated">آخر تحديث: —</div>
    </div>
 
    <div class="card">
      <div class="card-hd">
        <h2 id="tConvTitle">نسب التحويل</h2>
        <span class="sub-tag" id="tConvSub">خلال المدة المختارة</span>
      </div>
      <div class="conv-grid" id="convGrid"></div>
    </div>
 
    <div class="card">
      <div class="card-hd">
        <h2 id="tDetailsTitle">التفاصيل</h2>
        <button type="button" class="btn btn-g" id="tClearLocalBtn" onclick="openConfirmClear()" style="padding:6px 10px;font-size:11px">تصفير الجهاز</button>
      </div>
      <div class="grp" id="tGrpCore">الزيارات والشاشات</div>
      <div class="ev-grid" id="evCore"></div>
      <div class="grp" id="tGrpOrders">الطلبات والتنبيهات</div>
      <div class="ev-grid" id="evOrders"></div>
      <div class="grp" id="tGrpGrowth">النمو والولاء والكوبون</div>
      <div class="ev-grid" id="evGrowth"></div>
    </div>
 
    <div class="card">
      <div class="card-hd">
        <h2 id="tTopBtnsTitle">الأزرار الأكثر استخداماً</h2>
        <span class="sub-tag" id="topBtnsSrc">محلي</span>
      </div>
      <div id="topBtnsBox" class="ev-grid"></div>
    </div>
 
    <div class="card">
      <div class="card-hd">
        <h2 id="tTopLinksTitle">الروابط الأكثر نقراً</h2>
        <span class="sub-tag" id="topLinksSrc">محلي</span>
      </div>
      <div id="topLinksBox" class="ev-grid"></div>
    </div>
 
    <div class="card">
      <div class="card-hd"><h2 id="tLogTitle">السجل اليومي</h2></div>
      <div class="tbl-wrap">
        <table>
          <thead id="tblHead"><tr><th>التاريخ</th><th>زيارات</th><th>تاجر</th><th>عميل</th><th>عرض</th><th>تثبيت</th><th>طلبات</th><th>ولاء</th></tr></thead>
          <tbody id="daysBody"></tbody>
        </table>
      </div>
    </div>
  </section>
 
  <!-- Connections Tab -->
  <section class="panel" id="panel-conn">
    <div class="card">
      <div class="card-hd"><h2 id="tConnTitle">ربط الحسابات</h2></div>
      <p id="tConnDesc" style="font-size:12px;color:var(--muted);margin:0 0 8px;line-height:1.6">أدخل رابط Cloudflare Worker وكلمة سر الإدارة ليتم سحب إحصائيات جميع الأجهزة، بالإضافة لأرقام Google Analytics و Cloudflare Analytics و Clarity.</p>
      <div class="fgrid">
        <div>
          <label for="workerUrl" id="tLblWorker">رابط Cloudflare Worker</label>
          <input class="inp" id="workerUrl" placeholder="https://jarres-stats.workers.dev">
        </div>
        <div>
          <label for="adminKey" id="tLblKey">كلمة سر الإدارة</label>
          <input class="inp" id="adminKey" type="password" placeholder="••••••••">
        </div>
        <div>
          <label for="ga4Id" id="tLblGa4">Google Analytics ID (للكود)</label>
          <input class="inp" id="ga4Id" placeholder="G-XXXXXXXXXX">
        </div>
        <div>
          <label for="cfBeaconToken" id="tLblCf">Cloudflare Beacon Token (للكود)</label>
          <input class="inp" id="cfBeaconToken" placeholder="token">
        </div>
      </div>
      <label for="clarityId" id="tLblClarity">Microsoft Clarity Project ID (للكود)</label>
      <input class="inp" id="clarityId" placeholder="Project ID">
      <div class="acts" style="margin-top:12px">
        <button type="button" class="btn btn-ok" id="tSaveBtn" onclick="saveConn()" style="flex:1">💾 حفظ وتحديث</button>
        <button type="button" class="btn btn-a" id="tHealthBtn" onclick="testWorkerHealth()">فحص الربط</button>
        <button type="button" class="btn btn-g" id="tClearBtn" onclick="clearConn()">مسح</button>
      </div>
      <div class="status" id="connStatus"></div>
    </div>
 
    <div class="card">
      <div class="card-hd">
        <h2 id="tSnippetTitle">كود الربط لـ app.js في موقع جرّس الرئيسي</h2>
        <button type="button" class="btn btn-p" id="tCopyBtn" onclick="copySnippet()" style="padding:6px 12px;font-size:11px">📋 نسخ</button>
      </div>
      <pre id="snippetBox"></pre>
      <div class="hint" id="tSnippetHint">انسخ هذا الكود وضعه في أول ملف <b>app.js</b> بموقع جرّس الرسمي، عشان أي جهاز يدخل الموقع يرسل الإحصائيات مباشرة إلى Cloudflare D1 وتظهر هنا.</div>
    </div>
  </section>
</div>
 
<!-- Install Sheet -->
<div class="mb" id="installSheet" onclick="if(event.target===this)closeModal('installSheet')">
  <div class="ms">
    <h3 id="tInstModalTitle">📲 تثبيت «إحصائيات جرّس» منفصلاً</h3>
    <div class="step"><span class="snum">1</span><div id="tInstStep1">تأكد إنك فاتح رابط <b><span dir="ltr">/stats/</span></b> حالياً.</div></div>
    <div class="step"><span class="snum">2</span><div id="tInstStep2">في <b>Android / Chrome</b>: اضغط قائمة <b>(⋮)</b> أعلى الشاشة. وفي <b>iPhone / Safari</b>: اضغط زر المشاركة <b>(↑)</b> أسفل الشاشة.</div></div>
    <div class="step"><span class="snum">3</span><div id="tInstStep3">اختر <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.</div></div>
    <div class="acts" style="margin-top:12px">
      <button type="button" class="btn btn-p" id="tInstOk" style="width:100%" onclick="closeModal('installSheet')">فهمت</button>
    </div>
  </div>
</div>
 
<!-- Confirm Clear Modal -->
<div class="mb" id="clearSheet" onclick="if(event.target===this)closeModal('clearSheet')">
  <div class="ms">
    <h3 id="tClrModalTitle">تصفير بيانات هذا الجهاز؟</h3>
    <p id="tClrModalDesc" style="font-size:13px;color:var(--muted);margin:0 0 12px;line-height:1.6">سيتم مسح العدادات المحلية المحفوظة في هذا المتصفح فقط، ولن يؤثر على بيانات السيرفر.</p>
    <div class="acts">
      <button type="button" class="btn btn-a" id="tClrConfirm" style="flex:1" onclick="confirmClearLocal()">نعم، تصفير</button>
      <button type="button" class="btn btn-g" id="tClrCancel" style="flex:1" onclick="closeModal('clearSheet')">إلغاء</button>
    </div>
  </div>
</div>
 
<div class="toast" id="toast"></div>
 
<script>
const CONN_KEY = 'jarres_stats_conn_v1';
const LOCAL_KEY = 'jarres_local_analytics_v1';
const LANG_KEY = 'jr3:lang';
 
const I18N = {
  ar: {
    appTitle: 'إحصائيات جرّس', appSub: 'متابعة الزيارات والنمو (جميع الأجهزة)', live: 'مباشر', local: 'محلي', install: '📲 تثبيت',
    tabDash: '📊 الملخص', tabConn: '🔗 الربط', kVisit: 'زيارات اليوم', kMerch: 'التاجر', kCust: 'العميل', kTv: 'شاشة العرض', kInst: 'التثبيت',
    dailyTitle: 'الزيارات اليومية', r7: '7 أيام', r14: '14 يوم', r30: '30 يوم', refresh: '🔄 تحديث', exportBtn: '⬇️ تصدير', lastUpd: 'آخر تحديث:',
    convTitle: 'نسب التحويل', convSub: 'خلال المدة المختارة', convOrder: 'تحويل الطلب', convInst: 'نسبة التثبيت', convPromo: 'تفاعل الكوبون', convWay: 'في الطريق', ofWord: 'من',
    detailsTitle: 'التفاصيل', clearLocalBtn: 'تصفير الجهاز', grpCore: 'الزيارات والشاشات', grpOrders: 'الطلبات والتنبيهات', grpGrowth: 'النمو والولاء والكوبون',
    topBtnsTitle: 'الأزرار الأكثر استخداماً', topLinksTitle: 'الروابط الأكثر نقراً', noBtns: 'لا توجد نقرات أزرار مسجّلة بعد', noLinks: 'لا توجد نقرات روابط مسجّلة بعد',
    logTitle: 'السجل اليومي', th: ['التاريخ', 'زيارات', 'تاجر', 'عميل', 'عرض', 'تثبيت', 'طلبات', 'ولاء'], noDays: 'لا توجد بيانات بعد',
    emptyBars: 'لا توجد زيارات مسجّلة بعد.<br>تأكد من ربط Cloudflare Worker في تبويب «الربط».',
    connTitle: 'ربط الحسابات', connDesc: 'أدخل رابط Cloudflare Worker وكلمة سر الإدارة ليتم سحب إحصائيات جميع الأجهزة، بالإضافة لأرقام Google Analytics و Cloudflare Analytics و Clarity.',
    lblWorker: 'رابط Cloudflare Worker', lblKey: 'كلمة سر الإدارة', lblGa4: 'Google Analytics ID (للكود)', lblCf: 'Cloudflare Beacon Token (للكود)', lblClarity: 'Microsoft Clarity Project ID (للكود)',
    saveBtn: '💾 حفظ وتحديث', healthBtn: 'فحص الربط', clearBtn: 'مسح', snippetTitle: 'كود الربط لـ app.js في موقع جرّس الرئيسي', copyBtn: '📋 نسخ',
    snippetHint: 'انسخ هذا الكود وضعه في أول ملف <b>app.js</b> بموقع جرّس الرسمي، عشان أي جهاز يدخل الموقع يرسل الإحصائيات مباشرة إلى Cloudflare D1 وتظهر هنا.',
    instModalTitle: '📲 تثبيت «إحصائيات جرّس» منفصلاً', instStep1: 'تأكد إنك فاتح رابط <b><span dir="ltr">/stats/</span></b> حالياً.',
    instStep2: 'في <b>Android / Chrome</b>: اضغط قائمة <b>(⋮)</b> أعلى الشاشة. وفي <b>iPhone / Safari</b>: اضغط زر المشاركة <b>(↑)</b> أسفل الشاشة.',
    instStep3: 'اختر <b>«تثبيت التطبيق»</b> أو <b>«إضافة إلى الشاشة الرئيسية»</b>.', instOk: 'فهمت',
    clrModalTitle: 'تصفير بيانات هذا الجهاز؟', clrModalDesc: 'سيتم مسح العدادات المحلية المحفوظة في هذا المتصفح فقط، ولن يؤثر على بيانات السيرفر.', clrConfirm: 'نعم، تصفير', clrCancel: 'إلغاء',
    tCleared: 'تم تصفير البيانات المحلية', tInstalled: 'تم التثبيت بنجاح ✅', tSaved: 'تم الحفظ ✅', tConnCleared: 'تم مسح الربط',
    tNeedUrl: 'اكتب رابط Cloudflare Worker أولاً', tBadUrl: 'الرابط يجب أن يبدأ بـ https://', tChecking: 'جاري الفحص...',
    tHealthOk: (ev, db) => `يعمل بنجاح ✅ (${ev} حدث • قاعدة البيانات: ${db ? 'متصلة' : 'غير متصلة'})`,
    tHealthErr: (st) => `خطأ في السيرفر (HTTP ${st})`, tHealthFail: 'تعذر الوصول للرابط — تأكد من الرابط أو CORS',
    tCopied: 'تم نسخ الكود ✅', tCopyManual: 'انسخ الكود يدوياً', tServerErr: (st) => `تعذر جلب السيرفر (${st}) — عرض المحلي`, tServerOff: 'لا يوجد اتصال بالسيرفر — عرض المحلي',
    connected: 'متصل', notConnected: 'غير مربوط',
    ev: {
      visit: 'الزيارات', merchant: 'دخول التاجر', customer: 'دخول العميل', tv: 'شاشة العرض', install: 'التثبيتات',
      order_create: 'إنشاء طلب', order_ready: 'طلب جاهز', order_call: 'نداء / رنين', order_remind: 'تذكير', cust_on_my_way: 'في الطريق', wait_game_open: 'لعبة الانتظار', qr_open: 'فتح الباركود', qr_image_scan: 'صورة باركود', tv_call: 'نداء شاشة',
      promo_copy: 'نسخ الكوبون', promo_click: 'فتح المتجر', ref_share_merchant: 'إحالة تاجر', ref_share_cust: 'إحالة عميل', loyalty_point_add: 'نقاط ولاء', receipt_submit: 'فواتير مرسلة', notif_open: 'فتح الإشعارات', loyalty_open: 'فتح الولاء', ad_click: 'نقر إعلان', ad_close: 'إغلاق إعلان', lang_toggle: 'تغيير اللغة', install_open: 'دليل التثبيت'
    }
  },
  en: {
    appTitle: 'Jarres Stats', appSub: 'Visits & Growth (All Devices)', live: 'Live', local: 'Local', install: '📲 Install',
    tabDash: '📊 Summary', tabConn: '🔗 Connect', kVisit: 'Visits Today', kMerch: 'Merchant', kCust: 'Customer', kTv: 'TV Display', kInst: 'Installs',
    dailyTitle: 'Daily Visits', r7: '7d', r14: '14d', r30: '30d', refresh: '🔄 Refresh', exportBtn: '⬇️ Export', lastUpd: 'Updated:',
    convTitle: 'Conversion Rates', convSub: 'Selected period', convOrder: 'Order Conv.', convInst: 'Install Rate', convPromo: 'Coupon Rate', convWay: 'On My Way', ofWord: 'of',
    detailsTitle: 'Event Details', clearLocalBtn: 'Reset Device', grpCore: 'Visits & Screens', grpOrders: 'Orders & Alerts', grpGrowth: 'Growth, Loyalty & Coupon',
    topBtnsTitle: 'Most Used Buttons', topLinksTitle: 'Most Clicked Links', noBtns: 'No button clicks recorded yet', noLinks: 'No link clicks recorded yet',
    logTitle: 'Daily Log', th: ['Date', 'Visits', 'Merchant', 'Customer', 'TV', 'Installs', 'Orders', 'Loyalty'], noDays: 'No data yet',
    emptyBars: 'No visits recorded yet.<br>Connect Cloudflare Worker in the Connect tab.',
    connTitle: 'Connections', connDesc: 'Enter your Cloudflare Worker URL and Admin Key to pull live data from all devices, plus Google Analytics, Cloudflare, and Clarity.',
    lblWorker: 'Cloudflare Worker URL', lblKey: 'Admin Secret Key', lblGa4: 'Google Analytics ID', lblCf: 'Cloudflare Beacon Token', lblClarity: 'Microsoft Clarity Project ID',
    saveBtn: '💾 Save & Refresh', healthBtn: 'Check', clearBtn: 'Clear', snippetTitle: 'Snippet for app.js', copyBtn: '📋 Copy',
    snippetHint: 'Paste this snippet at the top of <b>app.js</b> in the main Jarres app so every device sends stats directly to Cloudflare D1.',
    instModalTitle: '📲 Install Jarres Stats Separately', instStep1: 'Make sure you are on <b><span dir="ltr">/stats/</span></b>.',
    instStep2: 'On <b>Android / Chrome</b>: tap menu <b>(⋮)</b>. On <b>iPhone / Safari</b>: tap Share <b>(↑)</b>.',
    instStep3: 'Choose <b>Install app</b> or <b>Add to Home screen</b>.', instOk: 'Got it',
    clrModalTitle: 'Reset this device?', clrModalDesc: 'Clears only local counters in this browser.', clrConfirm: 'Yes, Reset', clrCancel: 'Cancel',
    tCleared: 'Local data reset', tInstalled: 'Installed ✅', tSaved: 'Saved ✅', tConnCleared: 'Connection cleared',
    tNeedUrl: 'Enter Cloudflare Worker URL first', tBadUrl: 'URL must start with https://', tChecking: 'Checking...',
    tHealthOk: (ev, db) => `Healthy ✅ (${ev} events • DB: ${db ? 'connected' : 'missing'})`,
    tHealthErr: (st) => `Server error (HTTP ${st})`, tHealthFail: 'Could not reach URL — check address or CORS',
    tCopied: 'Copied ✅', tCopyManual: 'Copy manually', tServerErr: (st) => `Server error (${st}) — showing local`, tServerOff: 'Server unreachable — showing local',
    connected: 'Live', notConnected: 'Offline',
    ev: {
      visit: 'Visits', merchant: 'Merchant', customer: 'Customer', tv: 'TV Display', install: 'Installs',
      order_create: 'Orders Created', order_ready: 'Order Ready', order_call: 'Call / Ring', order_remind: 'Reminder', cust_on_my_way: 'On My Way', wait_game_open: 'Wait Game', qr_open: 'QR Camera', qr_image_scan: 'QR Image', tv_call: 'TV Call',
      promo_copy: 'Coupon Copy', promo_click: 'Store Click', ref_share_merchant: 'Merchant Ref', ref_share_cust: 'Customer Ref', loyalty_point_add: 'Loyalty Pts', receipt_submit: 'Receipts Sent', notif_open: 'Notifications', loyalty_open: 'My Loyalty', ad_click: 'Ad Click', ad_close: 'Ad Close', lang_toggle: 'Language', install_open: 'Install Help'
    }
  }
};
 
const EV_CORE = ['visit', 'merchant', 'customer', 'tv', 'install'];
const EV_ORDERS = ['order_create', 'order_ready', 'order_call', 'order_remind', 'cust_on_my_way', 'wait_game_open', 'qr_open', 'qr_image_scan', 'tv_call'];
const EV_GROWTH = ['promo_copy', 'promo_click', 'ref_share_merchant', 'ref_share_cust', 'loyalty_point_add', 'receipt_submit', 'notif_open', 'loyalty_open', 'ad_click', 'ad_close', 'lang_toggle', 'install_open'];
const EV_ALL = EV_CORE.concat(EV_ORDERS, EV_GROWTH);
 
let CUR_LANG = (localStorage.getItem(LANG_KEY) === 'en') ? 'en' : 'ar';
let LAST_STATE = { days: [], totals: {}, isLive: false, remoteClicks: null, external: null };
let CUR_RANGE = 14;
let deferredPrompt = null;
let toastTimer = null;
 
function T(){ return I18N[CUR_LANG] || I18N.ar; }
 
function applyLang(){
  const t = T();
  const isEn = CUR_LANG === 'en';
  document.documentElement.lang = isEn ? 'en' : 'ar';
  document.documentElement.dir = isEn ? 'ltr' : 'rtl';
  document.title = t.appTitle;
  const set = (id, v, html) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (html) el.innerHTML = v; else el.textContent = v;
  };
  set('tAppTitle', t.appTitle); set('tAppSub', t.appSub); set('langBtn', isEn ? 'ع' : 'EN');
  set('installStatsBtn', t.install); set('tabBtn-dash', t.tabDash); set('tabBtn-conn', t.tabConn);
  set('tKVisit', t.kVisit); set('tKMerch', t.kMerch); set('tKCust', t.kCust); set('tKTv', t.kTv); set('tKInst', t.kInst);
  set('tDailyTitle', t.dailyTitle); set('r7', t.r7); set('r14', t.r14); set('r30', t.r30);
  set('tRefreshBtn', t.refresh); set('tExportBtn', t.exportBtn);
  set('tConvTitle', t.convTitle); set('tConvSub', t.convSub);
  set('tDetailsTitle', t.detailsTitle); set('tClearLocalBtn', t.clearLocalBtn);
  set('tGrpCore', t.grpCore); set('tGrpOrders', t.grpOrders); set('tGrpGrowth', t.grpGrowth);
  set('tTopBtnsTitle', t.topBtnsTitle); set('tTopLinksTitle', t.topLinksTitle); set('tLogTitle', t.logTitle);
  set('tblHead', '<tr>' + t.th.map(h => `<th>${h}</th>`).join('') + '</tr>', true);
  set('tConnTitle', t.connTitle); set('tConnDesc', t.connDesc);
  set('tLblWorker', t.lblWorker); set('tLblKey', t.lblKey); set('tLblGa4', t.lblGa4); set('tLblCf', t.lblCf); set('tLblClarity', t.lblClarity);
  set('tSaveBtn', t.saveBtn); set('tHealthBtn', t.healthBtn); set('tClearBtn', t.clearBtn);
  set('tSnippetTitle', t.snippetTitle); set('tCopyBtn', t.copyBtn); set('tSnippetHint', t.snippetHint, true);
  set('tInstModalTitle', t.instModalTitle); set('tInstStep1', t.instStep1, true); set('tInstStep2', t.instStep2, true); set('tInstStep3', t.instStep3, true); set('tInstOk', t.instOk);
  set('tClrModalTitle', t.clrModalTitle); set('tClrModalDesc', t.clrModalDesc); set('tClrConfirm', t.clrConfirm); set('tClrCancel', t.clrCancel);
  renderAll(LAST_STATE.days, LAST_STATE.totals, LAST_STATE.isLive, LAST_STATE.remoteClicks, LAST_STATE.external);
}
 
function toggleLang(){
  CUR_LANG = CUR_LANG === 'en' ? 'ar' : 'en';
  try { localStorage.setItem(LANG_KEY, CUR_LANG); } catch(_){}
  applyLang();
}
function showToast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2400);
}
function closeModal(id){ document.getElementById(id).classList.remove('on'); }
function openConfirmClear(){ document.getElementById('clearSheet').classList.add('on'); }
function confirmClearLocal(){
  try { localStorage.removeItem(LOCAL_KEY); localStorage.removeItem('jarres_btn_stats_v1'); localStorage.removeItem('jarres_link_stats_v1'); } catch(_){}
  closeModal('clearSheet'); showToast(T().tCleared); loadStats();
}
 
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; });
window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  const btn = document.getElementById('installStatsBtn');
  if (btn) btn.style.display = 'none';
  showToast(T().tInstalled);
});
function installStatsApp(){
  if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.finally(() => { deferredPrompt = null; }); }
  else document.getElementById('installSheet').classList.add('on');
}
 
function getConn(){ try { return JSON.parse(localStorage.getItem(CONN_KEY) || '{}') || {}; } catch(_){ return {}; } }
function saveConn(){
  const obj = {
    url: (document.getElementById('workerUrl').value || '').trim().replace(/\/+$/,''),
    key: (document.getElementById('adminKey').value || '').trim(),
    ga4Id: (document.getElementById('ga4Id').value || '').trim(),
    cfBeaconToken: (document.getElementById('cfBeaconToken').value || '').trim(),
    clarityId: (document.getElementById('clarityId').value || '').trim()
  };
  try { localStorage.setItem(CONN_KEY, JSON.stringify(obj)); } catch(_){}
  updateSnippet();
  document.getElementById('connStatus').textContent = T().tSaved;
  showToast(T().tSaved);
  loadStats();
}
function clearConn(){
  localStorage.removeItem(CONN_KEY);
  ['workerUrl','adminKey','ga4Id','cfBeaconToken','clarityId'].forEach(id => { document.getElementById(id).value = ''; });
  updateSnippet();
  document.getElementById('connStatus').textContent = T().tConnCleared;
  loadStats();
}
async function testWorkerHealth(){
  const url = (document.getElementById('workerUrl').value || '').trim().replace(/\/+$/,'');
  const st = document.getElementById('connStatus');
  if (!url) { st.textContent = T().tNeedUrl; return; }
  if (!/^https?:\/\//i.test(url)) { st.textContent = T().tBadUrl; return; }
  st.textContent = T().tChecking;
  try {
    const r = await fetch(url + '/health', { cache: 'no-store' });
    const j = await r.json().catch(() => ({}));
    st.textContent = (r.ok && j.ok) ? T().tHealthOk(j.events || 0, !!j.hasDB) : T().tHealthErr(r.status);
  } catch(_){ st.textContent = T().tHealthFail; }
}
function updateSnippet(){
  const c = getConn();
  document.getElementById('snippetBox').textContent =
`window.JARRES_ANALYTICS = {
  ga4Id: "${c.ga4Id || ''}",
  cfBeaconToken: "${c.cfBeaconToken || ''}",
  clarityId: "${c.clarityId || ''}",
  workerUrl: "${c.url || ''}"
};
 
function trackJarresEvent(eventName, meta = {}) {
  const w = (window.JARRES_ANALYTICS && window.JARRES_ANALYTICS.workerUrl || '').replace(/\\/+$/, '');
  if (!w) return;
  try {
    fetch(w + '/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({ event: eventName, meta, ts: Date.now() })
    }).catch(() => {});
  } catch (_) {}
}
// تسجيل زيارة تلقائية عند فتح الموقع:
trackJarresEvent('visit', { path: location.pathname });`;
}
function copySnippet(){
  const t = document.getElementById('snippetBox').textContent;
  const fallback = () => {
    const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); showToast(T().tCopied); } catch(_){ showToast(T().tCopyManual); }
    document.body.removeChild(ta);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => showToast(T().tCopied)).catch(fallback);
  else fallback();
}
function switchTab(id){
  ['dash','conn'].forEach(t => {
    document.getElementById('tabBtn-' + t).classList.toggle('on', t === id);
    document.getElementById('panel-' + t).classList.toggle('on', t === id);
  });
}
function setRange(n){
  CUR_RANGE = n;
  [7, 14, 30].forEach(d => document.getElementById('r' + d).classList.toggle('on', d === n));
  loadStats();
}
function readLocal(){ try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}') || {}; } catch(_){ return {}; } }
function escHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function renderGroup(id, keys, totals){
  const evNames = T().ev;
  document.getElementById(id).innerHTML = keys.map((k) =>
    `<div class="ev"><b>${Number(totals[k]) || 0}</b><span>${escHtml(evNames[k] || k)}</span></div>`
  ).join('');
}
function renderTopMap(boxId, srcId, key, emptyMsg, remoteObj){
  const box = document.getElementById(boxId), srcEl = document.getElementById(srcId);
  if (!box) return;
  const hasRemote = remoteObj && typeof remoteObj === 'object' && Object.keys(remoteObj).length > 0;
  let obj = {};
  if (hasRemote) { obj = remoteObj; if (srcEl) srcEl.textContent = T().live; }
  else { try { obj = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch(_){} if (srcEl) srcEl.textContent = T().local; }
  const items = Object.entries(obj).sort((a,b) => (Number(b[1])||0) - (Number(a[1])||0)).slice(0, 12);
  if (!items.length) {
    box.innerHTML = `<div class="ev" style="grid-column:1 / -1;justify-content:center"><span style="text-align:center">${escHtml(emptyMsg)}</span></div>`;
    return;
  }
  box.innerHTML = items.map(([k, v]) => `<div class="ev"><b>${Number(v)||0}</b><span dir="auto">${escHtml(k)}</span></div>`).join('');
}
function fmtPct(num, den){ if (!den || den <= 0) return '0%'; const p = (num / den) * 100; return (p >= 10 || p === 0 ? Math.round(p) : p.toFixed(1)) + '%'; }
function barWidth(num, den){ if (!den || den <= 0 || num <= 0) return 0; return Math.min(100, Math.round((num / den) * 100)); }
 
function renderExternal(ext){
  const t = T();
  const ga = ext && ext.google, cf = ext && ext.cloudflare, cl = ext && ext.clarity;
 
  document.getElementById('gaBadge').textContent = (ga && ga.connected) ? t.connected : t.notConnected;
  document.getElementById('gaBadge').classList.toggle('ok', !!(ga && ga.connected));
  document.getElementById('gaVal').textContent = (ga && ga.connected) ? (ga.active_users ?? 0) : '—';
  document.getElementById('gaSub').textContent = (ga && ga.connected) ? `مشاهدات: ${ga.page_views ?? 0}` : (ga && ga.note || 'أضف GA_PROPERTY_ID و GA_ACCESS_TOKEN في Worker');
 
  document.getElementById('cfBadge').textContent = (cf && cf.connected) ? t.connected : t.notConnected;
  document.getElementById('cfBadge').classList.toggle('ok', !!(cf && cf.connected));
  document.getElementById('cfVal').textContent = (cf && cf.connected) ? (cf.requests_24h ?? 0) : '—';
  document.getElementById('cfSub').textContent = (cf && cf.connected) ? `مشاهدات الصفحة: ${cf.pageviews_24h ?? 0}` : (cf && cf.note || 'أضف CF_API_TOKEN و CF_ZONE_ID في Worker');
 
  document.getElementById('clBadge').textContent = (cl && cl.connected) ? t.connected : t.notConnected;
  document.getElementById('clBadge').classList.toggle('ok', !!(cl && cl.connected));
  document.getElementById('clVal').textContent = (cl && cl.connected) ? (cl.sessions ?? 'متصل') : '—';
  document.getElementById('clSub').textContent = (cl && cl.connected) ? 'تم جلب البيانات من Clarity' : (cl && cl.note || 'أضف CLARITY_API_TOKEN في Worker');
}
 
function renderAll(days, totals, isLive, remoteClicks, external){
  LAST_STATE = { days: days || [], totals: totals || {}, isLive: !!isLive, remoteClicks: remoteClicks || null, external: external || null };
  const t = T();
  const pill = document.getElementById('modePill'), mtxt = document.getElementById('modeTxt');
  pill.classList.toggle('live', !!isLive); mtxt.textContent = isLive ? t.live : t.local;
 
  renderExternal(external);
 
  const upd = document.getElementById('lastUpdated');
  if (upd) {
    try { upd.textContent = t.lastUpd + ' ' + new Date().toLocaleTimeString(CUR_LANG === 'en' ? 'en-US' : 'ar-SA', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
    catch(_){ upd.textContent = t.lastUpd + ' —'; }
  }
 
  const today = (days && days.length) ? days[days.length - 1] : {};
  document.getElementById('kVisit').textContent = Number(today.visit) || 0;
  document.getElementById('kMerch').textContent = Number(totals.merchant) || 0;
  document.getElementById('kCust').textContent = Number(totals.customer) || 0;
  document.getElementById('kTv').textContent = Number(totals.tv) || 0;
  document.getElementById('kInst').textContent = Number(totals.install) || 0;
 
  const vSum = Number(totals.visit) || 0, oSum = Number(totals.order_create) || 0, iSum = Number(totals.install) || 0;
  const pSum = (Number(totals.promo_copy) || 0) + (Number(totals.promo_click) || 0), wSum = Number(totals.cust_on_my_way) || 0;
  const convGrid = document.getElementById('convGrid');
  if (convGrid) {
    const cards = [
      { lbl: t.convOrder, num: oSum, den: vSum, cls: '' },
      { lbl: t.convInst, num: iSum, den: vSum, cls: 'ok' },
      { lbl: t.convPromo, num: pSum, den: vSum, cls: '' },
      { lbl: t.convWay, num: wSum, den: oSum, cls: 'ok' }
    ];
    convGrid.innerHTML = cards.map(c =>
      `<div class="conv ${c.cls}"><div class="conv-top"><span class="conv-lbl">${escHtml(c.lbl)}</span><span class="conv-pct">${fmtPct(c.num, c.den)}</span></div><div class="conv-sub">${c.num} ${escHtml(t.ofWord)} ${c.den}</div><div class="conv-bar"><div class="conv-fill" style="width:${barWidth(c.num, c.den)}%"></div></div></div>`
    ).join('');
  }
 
  renderGroup('evCore', EV_CORE, totals);
  renderGroup('evOrders', EV_ORDERS, totals);
  renderGroup('evGrowth', EV_GROWTH, totals);
  renderTopMap('topBtnsBox', 'topBtnsSrc', 'jarres_btn_stats_v1', t.noBtns, remoteClicks && remoteClicks.topButtons);
  renderTopMap('topLinksBox', 'topLinksSrc', 'jarres_link_stats_v1', t.noLinks, remoteClicks && remoteClicks.topLinks);
 
  const barsBox = document.getElementById('barsBox');
  if (!days || !days.length) { barsBox.innerHTML = `<div class="empty">${t.emptyBars}</div>`; }
  else {
    const show = days.slice(-CUR_RANGE), maxV = Math.max(1, ...show.map(d => Number(d.visit) || 0));
    barsBox.innerHTML = show.map(d => {
      const v = Number(d.visit) || 0, pct = v > 0 ? Math.max(10, Math.round((v / maxV) * 100)) : 4;
      return `<div class="bcol"><span class="bval">${v}</span><div class="bar" style="height:${pct}%;opacity:${v>0?1:.28}"></div><span class="blbl">${String(d.day).slice(5)}</span></div>`;
    }).join('');
  }
 
  document.getElementById('daysBody').innerHTML = (days || []).slice().reverse().map(d =>
    `<tr><td class="dt">${escHtml(d.day)}</td><td><b>${Number(d.visit)||0}</b></td><td>${Number(d.merchant)||0}</td><td>${Number(d.customer)||0}</td><td>${Number(d.tv)||0}</td><td>${Number(d.install)||0}</td><td>${Number(d.order_create)||0}</td><td>${Number(d.loyalty_point_add)||0}</td></tr>`
  ).join('') || `<tr><td colspan="8" style="color:#cbd5e1;padding:16px">${escHtml(t.noDays)}</td></tr>`;
}
 
async function loadStats(){
  const c = getConn();
  if (c.url && c.key) {
    try {
      const res = await fetch(c.url + '/summary?days=' + CUR_RANGE, { cache: 'no-store', headers: { 'X-Admin-Key': c.key } });
      if (res.ok) {
        const data = await res.json();
        const days = Array.isArray(data.days) ? data.days : [];
        const totals = data.totals || {};
        if (!data.totals) EV_ALL.forEach((k) => { totals[k] = days.reduce((s, d) => s + (Number(d[k]) || 0), 0); });
        renderAll(days, totals, true, { topButtons: data.topButtons, topLinks: data.topLinks }, data.external || null);
        return;
      }
      showToast(T().tServerErr(res.status));
    } catch(_){ showToast(T().tServerOff); }
  }
  const local = readLocal(), keys = Object.keys(local).sort().slice(-CUR_RANGE);
  const days = keys.map(day => Object.assign({ day }, local[day] || {}));
  const totals = {}; EV_ALL.forEach((k) => { totals[k] = days.reduce((s, d) => s + (Number(d[k]) || 0), 0); });
  renderAll(days, totals, false, null, null);
}
 
function exportCsv(){
  const cols = ['day'].concat(EV_ALL);
  const escCsv = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const lines = LAST_STATE.days.map(d => cols.map(c => c === 'day' ? escCsv(d.day) : (Number(d[c]) || 0)).join(','));
  const csv = '\uFEFF' + [cols.join(',')].concat(lines).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'jarres-stats-' + CUR_RANGE + 'd.csv';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
 
(function init(){
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/stats/sw.js', { scope: '/stats/', updateViaCache: 'none' }).catch(() => {});
  }
  window.addEventListener('hashchange', () => { switchTab(location.hash === '#connect' ? 'conn' : 'dash'); });
  if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone) {
    const btn = document.getElementById('installStatsBtn');
    if (btn) btn.style.display = 'none';
  }
  const c = getConn();
  document.getElementById('workerUrl').value = c.url || '';
  document.getElementById('adminKey').value = c.key || '';
  document.getElementById('ga4Id').value = c.ga4Id || '';
  document.getElementById('cfBeaconToken').value = c.cfBeaconToken || '';
  document.getElementById('clarityId').value = c.clarityId || '';
  updateSnippet();
  if (location.hash === '#connect') switchTab('conn');
  applyLang();
  loadStats();
})();
</script>
</body>
</html>
