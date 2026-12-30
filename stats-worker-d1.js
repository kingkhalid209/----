// جرّس — سيرفر الإحصائيات (Cloudflare Worker + D1) — v11.84
// يجمع: أحداث جرّس + جوجل أناليتكس + كلاود فلير أناليتكس + كلارتي + تقرير تليجرام يومي
// كل المفاتيح تُحط في لوحة Cloudflare (Settings → Variables and Secrets)، و لا تُكتب هنا أبداً.
//
//   إلزامي:
//     DB                = ربط D1 (Bindings → D1)
//     ADMIN_KEY         = كلمة سر الإدارة (اختيارية بس موصى فيها)
//   اختياري — جوجل أناليتكس (من السيرفر):
//     GA_PROPERTY_ID    = رقم خاصية GA4 (أرقام فقط، مثال 123456789)
//     GA_CLIENT_EMAIL   = client_email من ملف مفتاح الخدمة
//     GA_PRIVATE_KEY    = private_key من نفس الملف (مع BEGIN/END)
//     GA_ACCESS_TOKEN   = بديل مؤقت (ساعة) بدل الاثنين فوق
//   اختياري — كلاود فلير أناليتكس:
//     CF_API_TOKEN      = توكن بصلاحية Zone Analytics Read
//     CF_ZONE_ID        = Zone ID من صفحة موقعك
//   اختياري — كلارتي:
//     CLARITY_API_TOKEN = توكن Clarity Data Export
//   اختياري — تليجرام:
//     TG_BOT_TOKEN + TG_CHAT_ID + TG_TIME (ساعة الإرسال، افتراضي 21)
//   اختياري — هوية:
//     ALLOWED_ORIGIN    = رابط موقعك (افتراضي *)
//     SITE_LABEL        = اسم موقعك بتقرير تليجرام
//     PROMO_LABEL       = اسم الكوبون بتقرير تليجرام

const VALID_EVENTS = new Set([
  "visit","merchant","customer","tv","install",
  "order_create","order_ready","order_call","order_remind",
  "cust_on_my_way","wait_game_open","promo_copy","promo_click",
  "ref_share_merchant","ref_share_cust","loyalty_point_add",
  "receipt_submit","notif_open","loyalty_open","qr_open",
  "qr_image_scan","ad_click","ad_close","lang_toggle",
  "install_open","tv_call"
]);

let schemaReady = false;

/* ---------- أدوات عامة ---------- */
function todayKeyKSA(date = new Date()) {
  const ksa = new Date(date.getTime() + 3 * 3600 * 1000);
  return ksa.toISOString().slice(0, 10);
}
function dayKeyOffsetKSA(daysAgo) {
  return todayKeyKSA(new Date(Date.now() - daysAgo * 86400 * 1000));
}
function corsHeaders(env, request) {
  const origin = request?.headers?.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGIN || "*").trim();
  const allowOrigin = allowed === "*" || !allowed ? "*" : (origin === allowed ? origin : allowed);
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Admin-Key",
  };
}
function jsonRes(obj, status, headers) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
  });
}
function emptyStats() {
  const o = {};
  for (const k of VALID_EVENTS) o[k] = 0;
  return o;
}

/* ---------- قاعدة البيانات ---------- */
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS daily_stats (
      day TEXT NOT NULL,
      event TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, event)
    )`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS daily_clicks (
      day TEXT NOT NULL,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, kind, name)
    )`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS ext_cache (
      k TEXT PRIMARY KEY,
      v TEXT NOT NULL,
      ts INTEGER NOT NULL
    )`
  ).run();
  schemaReady = true;
}
async function readDayStats(db, day) {
  const stats = emptyStats();
  const { results } = await db.prepare("SELECT event, count FROM daily_stats WHERE day = ?").bind(day).all();
  for (const row of results || []) {
    if (VALID_EVENTS.has(row.event)) stats[row.event] = Number(row.count) || 0;
  }
  return stats;
}
async function readRangeStats(db, daysCount) {
  const dayKeys = [];
  for (let i = daysCount - 1; i >= 0; i--) dayKeys.push(dayKeyOffsetKSA(i));
  const map = new Map();
  for (const d of dayKeys) map.set(d, { day: d, ...emptyStats() });
  const { results } = await db
    .prepare("SELECT day, event, count FROM daily_stats WHERE day >= ? AND day <= ?")
    .bind(dayKeys[0], dayKeys[dayKeys.length - 1])
    .all();
  const totals = emptyStats();
  for (const row of results || []) {
    const entry = map.get(row.day);
    if (entry && VALID_EVENTS.has(row.event)) {
      const n = Number(row.count) || 0;
      entry[row.event] = n;
      totals[row.event] = (totals[row.event] || 0) + n;
    }
  }
  return { days: dayKeys.map((d) => map.get(d)), totals };
}
async function readTopClicks(db, startDay, endDay, kind, limit = 12) {
  const { results } = await db.prepare(
    `SELECT name, SUM(count) AS total FROM daily_clicks
     WHERE kind = ? AND day >= ? AND day <= ?
     GROUP BY name ORDER BY total DESC LIMIT ?`
  ).bind(kind, startDay, endDay, limit).all();
  const obj = {};
  for (const row of results || []) if (row.name) obj[row.name] = Number(row.total) || 0;
  return obj;
}
function sanitizeClickName(s) {
  return String(s || "").replace(/\s+/g, " ").trim().slice(0, 60).replace(/#\d+/g, "#N").replace(/\d{6,}/g, "****");
}

/* ---------- كاش الربط الخارجي ---------- */
const EXT_TTL = { google: 900, cloudflare: 900, clarity: 10800, gaToken: 3000 };
async function cacheRead(db, k, ttl) {
  try {
    const row = await db.prepare("SELECT v, ts FROM ext_cache WHERE k = ?").bind(k).first();
    if (!row) return null;
    if (Math.floor(Date.now() / 1000) - Number(row.ts) > ttl) return null;
    return JSON.parse(row.v);
  } catch (_) { return null; }
}
async function cacheWrite(db, k, obj) {
  try {
    await db.prepare(
      `INSERT INTO ext_cache (k, v, ts) VALUES (?, ?, ?)
       ON CONFLICT(k) DO UPDATE SET v = excluded.v, ts = excluded.ts`
    ).bind(k, JSON.stringify(obj), Math.floor(Date.now() / 1000)).run();
  } catch (_) {}
}

/* ---------- جوجل أناليتكس (من السيرفر عبر مفتاح خدمة) ---------- */
function b64urlBytes(buf) {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlText(s) { return b64urlBytes(new TextEncoder().encode(s)); }
function pemToDer(pem) {
  const clean = String(pem || "")
    .replace(/\\n/g, "\n")
    .replace(/-----BEGIN [^-]+-----/g, "")
    .replace(/-----END [^-]+-----/g, "")
    .replace(/\s+/g, "");
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}
async function gaAccessToken(env) {
  if (env.GA_ACCESS_TOKEN) return String(env.GA_ACCESS_TOKEN).trim();
  const cached = await cacheRead(env.DB, "ga_token", EXT_TTL.gaToken);
  if (cached && cached.token) return cached.token;
  const now = Math.floor(Date.now() / 1000);
  const header = b64urlText(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64urlText(JSON.stringify({
    iss: String(env.GA_CLIENT_EMAIL).trim(),
    scope: "https://www.googleapis.com/auth/analytics.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now, exp: now + 3600
  }));
  const key = await crypto.subtle.importKey(
    "pkcs8", pemToDer(env.GA_PRIVATE_KEY),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(header + "." + claim));
  const jwt = header + "." + claim + "." + b64urlBytes(sig);
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + encodeURIComponent(jwt)
  });
  const j = await res.json().catch(() => ({}));
  if (!j.access_token) throw new Error(j.error_description || j.error || ("HTTP " + res.status));
  await cacheWrite(env.DB, "ga_token", { token: j.access_token });
  return j.access_token;
}
async function fetchGoogle(env, daysCount) {
  const pid = String(env.GA_PROPERTY_ID || "").replace(/[^0-9]/g, "");
  if (!pid) return { connected: false, note: "أضف GA_PROPERTY_ID في Worker" };
  if (!env.GA_ACCESS_TOKEN && !(env.GA_CLIENT_EMAIL && env.GA_PRIVATE_KEY)) {
    return { connected: false, note: "أضف GA_CLIENT_EMAIL و GA_PRIVATE_KEY في Worker" };
  }
  const cacheKey = "google_" + pid + "_" + daysCount;
  const cached = await cacheRead(env.DB, cacheKey, EXT_TTL.google);
  if (cached) return cached;
  try {
    const token = await gaAccessToken(env);
    const range = [{ startDate: (daysCount - 1) + "daysAgo", endDate: "today" }];
    const base = "https://analyticsdata.googleapis.com/v1beta/properties/" + pid + ":runReport";
    const hdr = { "Authorization": "Bearer " + token, "Content-Type": "application/json" };
    const r1 = await fetch(base, {
      method: "POST", headers: hdr,
      body: JSON.stringify({
        dateRanges: range,
        dimensions: [{ name: "date" }],
        metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }, { name: "sessions" }]
      })
    });
    const j1 = await r1.json().catch(() => ({}));
    if (!r1.ok) throw new Error((j1.error && j1.error.message) || ("HTTP " + r1.status));
    const byDay = {};
    let views = 0, sessions = 0;
    for (const row of (j1.rows || [])) {
      const raw = (row.dimensionValues && row.dimensionValues[0] && row.dimensionValues[0].value) || "";
      const day = raw.length === 8 ? raw.slice(0,4) + "-" + raw.slice(4,6) + "-" + raw.slice(6,8) : raw;
      const mv = row.metricValues || [];
      const u = Number(mv[0] && mv[0].value) || 0;
      const p = Number(mv[1] && mv[1].value) || 0;
      const s = Number(mv[2] && mv[2].value) || 0;
      byDay[day] = { day, active_users: u, page_views: p, sessions: s };
      views += p; sessions += s;
    }
    let users = 0;
    try {
      const r0 = await fetch(base, {
        method: "POST", headers: hdr,
        body: JSON.stringify({ dateRanges: range, metrics: [{ name: "activeUsers" }] })
      });
      const j0 = await r0.json().catch(() => ({}));
      users = Number(j0.totals && j0.totals[0] && j0.totals[0].metricValues && j0.totals[0].metricValues[0] && j0.totals[0].metricValues[0].value) || 0;
    } catch (_) {}
    if (!users) users = Object.keys(byDay).reduce((s, d) => s + (byDay[d].active_users || 0), 0);
    let jarresEvents = 0;
    try {
      const r2 = await fetch(base, {
        method: "POST", headers: hdr,
        body: JSON.stringify({
          dateRanges: range,
          dimensions: [{ name: "eventName" }],
          metrics: [{ name: "eventCount" }],
          dimensionFilter: { filter: { fieldName: "eventName", stringFilter: { matchType: "BEGINS_WITH", value: "jarres_" } } }
        })
      });
      const j2 = await r2.json().catch(() => ({}));
      for (const row of (j2.rows || [])) {
        jarresEvents += Number(row.metricValues && row.metricValues[0] && row.metricValues[0].value) || 0;
      }
    } catch (_) {}
    const out = {
      connected: true, active_users: users, page_views: views, sessions,
      jarres_events: jarresEvents,
      days: Object.keys(byDay).sort().map((d) => byDay[d]),
      range_days: daysCount, note: ""
    };
    await cacheWrite(env.DB, cacheKey, out);
    return out;
  } catch (e) {
    return { connected: false, note: "جوجل: " + String(e && e.message ? e.message : e).slice(0, 140) };
  }
}

/* ---------- كلاود فلير أناليتكس ---------- */
async function fetchCloudflare(env, daysCount) {
  if (!env.CF_API_TOKEN || !env.CF_ZONE_ID) return { connected: false, note: "أضف CF_API_TOKEN و CF_ZONE_ID في Worker" };
  const cacheKey = "cf_" + String(env.CF_ZONE_ID).slice(0, 12) + "_" + daysCount;
  const cached = await cacheRead(env.DB, cacheKey, EXT_TTL.cloudflare);
  if (cached) return cached;
  try {
    const start = dayKeyOffsetKSA(daysCount - 1);
    const query = "query($zone:String!,$since:Date!){viewer{zones(filter:{zoneTag:$zone}){httpRequests1dGroups(limit:60,filter:{date_geq:$since},orderBy:[date_ASC]){dimensions{date}sum{requests pageViews}}}}}";
    const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST",
      headers: { "Authorization": "Bearer " + String(env.CF_API_TOKEN).trim(), "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { zone: String(env.CF_ZONE_ID).trim(), since: start } })
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok || j.errors) {
      const msg = (j.errors && j.errors[0] && j.errors[0].message) || ("HTTP " + res.status);
      throw new Error(msg);
    }
    const zones = (j.data && j.data.viewer && j.data.viewer.zones) || [];
    const groups = (zones[0] && zones[0].httpRequests1dGroups) || [];
    let req = 0, pv = 0;
    const days = groups.map((g) => {
      const r = Number(g.sum && g.sum.requests) || 0;
      const p = Number(g.sum && g.sum.pageViews) || 0;
      req += r; pv += p;
      return { day: (g.dimensions && g.dimensions.date) || "", requests: r, pageviews: p };
    });
    const last = days.length ? days[days.length - 1] : { requests: 0, pageviews: 0 };
    const out = {
      connected: true,
      requests_24h: last.requests || 0, pageviews_24h: last.pageviews || 0,
      requests_total: req, pageviews_total: pv,
      days, range_days: daysCount, note: ""
    };
    await cacheWrite(env.DB, cacheKey, out);
    return out;
  } catch (e) {
    return { connected: false, note: "كلاود فلير: " + String(e && e.message ? e.message : e).slice(0, 140) };
  }
}

/* ---------- كلارتي ---------- */
async function fetchClarity(env) {
  if (!env.CLARITY_API_TOKEN) return { connected: false, note: "أضف CLARITY_API_TOKEN في Worker" };
  const cached = await cacheRead(env.DB, "clarity", EXT_TTL.clarity);
  if (cached) return cached;
  try {
    const res = await fetch("https://www.clarity.ms/export-data/api/v1/project-live-insights?numOfDays=1", {
      headers: { "Authorization": "Bearer " + String(env.CLARITY_API_TOKEN).trim() }
    });
    const j = await res.json().catch(() => null);
    if (!res.ok) throw new Error("HTTP " + res.status);
    let sessions = 0, users = 0;
    const arr = Array.isArray(j) ? j : (j && Array.isArray(j.data) ? j.data : []);
    for (const block of arr) {
      if (String(block.metricName || "").toLowerCase() !== "traffic") continue;
      for (const info of (block.information || [])) {
        sessions += Number(info.totalSessionCount || 0) || 0;
        users += Number(info.distinctUserCount || 0) || 0;
      }
    }
    const out = { connected: true, sessions, users, note: "" };
    await cacheWrite(env.DB, "clarity", out);
    return out;
  } catch (e) {
    return { connected: false, note: "كلارتي: " + String(e && e.message ? e.message : e).slice(0, 140) };
  }
}
async function buildExternal(env, daysCount) {
  const [google, cloudflare, clarity] = await Promise.all([
    fetchGoogle(env, daysCount).catch(() => ({ connected: false, note: "جوجل: خطأ" })),
    fetchCloudflare(env, daysCount).catch(() => ({ connected: false, note: "كلاود فلير: خطأ" })),
    fetchClarity(env).catch(() => ({ connected: false, note: "كلارتي: خطأ" }))
  ]);
  return { google, cloudflare, clarity, ts: Date.now() };
}

/* ---------- تقرير تليجرام اليومي ---------- */
async function sendTelegramReport(env, day, stats) {
  if (!env.TG_BOT_TOKEN || !env.TG_CHAT_ID) return { ok: false, skipped: true };
  const site  = String(env.SITE_LABEL  || 'موقعك').trim();
  const promo = String(env.PROMO_LABEL || 'الكوبون').trim();
  const text =
    `📊 تقرير إحصائيات جرّس اليومي (${day})\n` +
    `━━━━━━━━━━━━━━\n` +
    `👥 الزيارات: ${stats.visit}\n` +
    `🏪 دخول التاجر: ${stats.merchant}\n` +
    `🔔 دخول العميل: ${stats.customer}\n` +
    `📺 شاشة التلفاز (TV): ${stats.tv}\n` +
    `📲 ضغطات التثبيت: ${stats.install}\n` +
    `━━━━━━━━━━━━━━\n` +
    `➕ إنشاء طلب: ${stats.order_create}\n` +
    `✅ طلب جاهز: ${stats.order_ready}\n` +
    `📞 نداء / رنين: ${stats.order_call}\n` +
    `🔁 تذكير عميل: ${stats.order_remind}\n` +
    `🚶 أنا في الطريق: ${stats.cust_on_my_way}\n` +
    `🎮 لعبة الانتظار: ${stats.wait_game_open}\n` +
    `━━━━━━━━━━━━━━\n` +
    `📋 نسخ ${promo}: ${stats.promo_copy}\n` +
    `🛍️ نقرات المتجر: ${stats.promo_click}\n` +
    `🤝 إحالة تاجر: ${stats.ref_share_merchant}\n` +
    `📤 إحالة عميل: ${stats.ref_share_cust}\n` +
    `🏆 نقاط ولاء مضافة: ${stats.loyalty_point_add}\n` +
    `🧾 فواتير مرسلة: ${stats.receipt_submit}\n` +
    `━━━━━━━━━━━━━━\n` +
    `🔔 فتح الإشعارات: ${stats.notif_open || 0}\n` +
    `🏆 فتح نقاطي وولائي: ${stats.loyalty_open || 0}\n` +
    `📷 كاميرا الباركود: ${stats.qr_open || 0}\n` +
    `🖼️ صورة الباركود: ${stats.qr_image_scan || 0}\n` +
    `📣 نقر إعلان: ${stats.ad_click || 0} | إغلاق: ${stats.ad_close || 0}\n` +
    `🌐 تغيير اللغة: ${stats.lang_toggle || 0}\n` +
    `📲 دليل التثبيت: ${stats.install_open || 0}\n` +
    `📺 نداء شاشة العرض: ${stats.tv_call || 0}\n` +
    `━━━━━━━━━━━━━━\n` + site;
  const res = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: env.TG_CHAT_ID, text }),
  });
  return { ok: res.ok, status: res.status };
}

/* ---------- المعالج الرئيسي ---------- */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = corsHeaders(env, request);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

    // فحص الصحة
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      return jsonRes({
        ok: true, service: "jarres-stats-d1", version: "11.84",
        hasDB: !!env.DB, hasAdminKey: !!env.ADMIN_KEY, events: VALID_EVENTS.size,
        integrations: {
          google: !!(env.GA_PROPERTY_ID && (env.GA_ACCESS_TOKEN || (env.GA_CLIENT_EMAIL && env.GA_PRIVATE_KEY))),
          cloudflare: !!(env.CF_API_TOKEN && env.CF_ZONE_ID),
          clarity: !!env.CLARITY_API_TOKEN
        }
      }, 200, headers);
    }

    if (!env.DB) return jsonRes({ ok: false, error: "missing_d1_binding_DB" }, 500, headers);
    await ensureSchema(env.DB);

    // تسجيل حدث
    if (request.method === "POST" && url.pathname === "/hit") {
      let ev = (url.searchParams.get("e") || "").trim().toLowerCase();
      if (!VALID_EVENTS.has(ev)) {
        try { const body = await request.json(); ev = String(body.e || "").trim().toLowerCase(); } catch (_) {}
      }
      if (!VALID_EVENTS.has(ev)) return jsonRes({ ok: false, error: "invalid_event" }, 400, headers);
      const day = todayKeyKSA();
      await env.DB.prepare(
        `INSERT INTO daily_stats (day, event, count) VALUES (?, ?, 1)
         ON CONFLICT(day, event) DO UPDATE SET count = count + 1`
      ).bind(day, ev).run();
      return jsonRes({ ok: true, day, event: ev }, 200, headers);
    }

    // تسجيل نقرة زر أو رابط
    if (request.method === "POST" && url.pathname === "/click") {
      let body = {};
      try { body = await request.json(); } catch (_) {}
      const kind = body.kind === "link" ? "link" : body.kind === "btn" ? "btn" : "";
      const name = sanitizeClickName(body.name);
      if (!kind || !name) return jsonRes({ ok: false, error: "invalid_click" }, 400, headers);
      const day = todayKeyKSA();
      await env.DB.prepare(
        `INSERT INTO daily_clicks (day, kind, name, count) VALUES (?, ?, ?, 1)
         ON CONFLICT(day, kind, name) DO UPDATE SET count = count + 1`
      ).bind(day, kind, name).run();
      return jsonRes({ ok: true, day, kind, name }, 200, headers);
    }

    // قراءة الملخص + الربط الخارجي
    if (request.method === "GET" && (url.pathname === "/summary" || url.pathname === "/stats")) {
      const key = request.headers.get("X-Admin-Key") || url.searchParams.get("key") || "";
      if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return jsonRes({ ok: false, error: "unauthorized" }, 401, headers);
      const daysCount = Math.min(365, Math.max(1, Number(url.searchParams.get("days") || 14)));
      const { days, totals } = await readRangeStats(env.DB, daysCount);
      const startDay = days[0]?.day || todayKeyKSA();
      const endDay = days[days.length - 1]?.day || startDay;
      const topButtons = await readTopClicks(env.DB, startDay, endDay, "btn", 12);
      const topLinks = await readTopClicks(env.DB, startDay, endDay, "link", 12);
      let external = null;
      if (url.searchParams.get("ext") !== "0") {
        try { external = await buildExternal(env, daysCount); }
        catch (_) { external = { google: { connected: false }, cloudflare: { connected: false }, clarity: { connected: false } }; }
      }
      return jsonRes({ ok: true, today: days[days.length - 1], totals, days, topButtons, topLinks, external }, 200, headers);
    }

    return jsonRes({ ok: false, error: "not_found" }, 404, headers);
  },

  // تقرير تليجرام اليومي المجدول
  async scheduled(event, env, ctx) {
    if (!env.DB) return;
    await ensureSchema(env.DB);
    const day = todayKeyKSA();
    const stats = await readDayStats(env.DB, day);
    ctx.waitUntil(sendTelegramReport(env, day, stats));
  },
};
