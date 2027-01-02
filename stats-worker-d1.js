

// جرّس — Cloudflare Worker للإحصائيات (v12.0)
// يسحب من: Google Analytics 4 + Cloudflare Web Analytics + Microsoft Clarity
// مع حد أمان يومي (DAILY_WRITE_LIMIT — افتراضياً 80000) وشهري (MONTHLY_WRITE_LIMIT — افتراضياً 2400000)
// صفر استهلاك D1 عند قراءة الخدمات الخارجية (/external و /ga4)
//
// المتغيرات في Cloudflare -> Settings -> Variables and Secrets:
//   ADMIN_KEY (إلزامي للقراءة)
//   DAILY_WRITE_LIMIT (اختياري — الافتراضي 80000 كتابة يومياً)
//   MONTHLY_WRITE_LIMIT (اختياري — الافتراضي 2400000 كتابة شهرياً)
//   DB (ربط D1 - اختياري للعداد الداخلي)
//   STATS_CACHE (ربط KV - اختياري لحماية حد كلارتي)
//   GA4_PROPERTY_ID + GA4_CLIENT_EMAIL + GA4_PRIVATE_KEY
//   CF_API_TOKEN + CF_ACCOUNT_ID + CF_SITE_TAG (أو CF_ZONE_ID)
//   CLARITY_API_TOKEN
//   ALLOWED_ORIGIN / SITE_LABEL / PROMO_LABEL / TG_BOT_TOKEN + TG_CHAT_ID (اختياري)

const VALID_EVENTS = new Set([
  "visit", "merchant", "customer", "tv", "install",
  "order_create", "order_ready", "order_call", "order_remind",
  "cust_on_my_way", "wait_game_open", "promo_copy", "promo_click",
  "ref_share_merchant", "ref_share_cust", "loyalty_point_add",
  "receipt_submit", "notif_open", "loyalty_open", "qr_open",
  "qr_image_scan", "ad_click", "ad_close", "lang_toggle",
  "install_open", "tv_call"
]);

let schemaReady = false;
const MEM_CACHE = new Map();
const INFLIGHT = new Map();
const EXT_TTL_SEC = { google: 600, cloudflare: 300, clarity: 10800, gaToken: 3000 };
const CLARITY_KV_KEY = "clarity_live_v1";

// عدّاد أمان يومي وشهري بالذاكرة (بدون أي استهلاك D1 إضافي)
const DEFAULT_DAILY_WRITE_LIMIT = 80000;
const DEFAULT_MONTHLY_WRITE_LIMIT = 2400000;
let dailyWriteState = { day: "", count: 0 };
let monthlyWriteState = { month: "", count: 0 };

function getDailyLimit(env) {
  const n = Number(env.DAILY_WRITE_LIMIT);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : DEFAULT_DAILY_WRITE_LIMIT;
}
function getMonthlyLimit(env) {
  const n = Number(env.MONTHLY_WRITE_LIMIT);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : DEFAULT_MONTHLY_WRITE_LIMIT;
}
function checkWriteCaps(env) {
  const day = todayKeyKSA();
  const month = day.slice(0, 7);
  if (dailyWriteState.day !== day) dailyWriteState = { day, count: 0 };
  if (monthlyWriteState.month !== month) monthlyWriteState = { month, count: 0 };
  const dailyLimit = getDailyLimit(env);
  const monthlyLimit = getMonthlyLimit(env);
  const daily = { day, used: dailyWriteState.count, limit: dailyLimit, capped: dailyWriteState.count >= dailyLimit };
  const monthly = { month, used: monthlyWriteState.count, limit: monthlyLimit, capped: monthlyWriteState.count >= monthlyLimit };
  const reason = monthly.capped ? "monthly_limit_reached" : daily.capped ? "daily_limit_reached" : "";
  return { capped: !!(daily.capped || monthly.capped), reason, daily, monthly };
}
function bumpWriteCaps() {
  const day = todayKeyKSA();
  const month = day.slice(0, 7);
  if (dailyWriteState.day !== day) dailyWriteState = { day, count: 0 };
  if (monthlyWriteState.month !== month) monthlyWriteState = { month, count: 0 };
  dailyWriteState.count += 1;
  monthlyWriteState.count += 1;
}

async function readRealWriteCaps(db, env) {
  const day = todayKeyKSA();
  const month = day.slice(0, 7);
  const monthPrefix = month + "%";
  const dailyLimit = getDailyLimit(env);
  const monthlyLimit = getMonthlyLimit(env);
  try {
    const [dEv, dCl, mEv, mCl] = await Promise.all([
      db.prepare("SELECT COALESCE(SUM(count), 0) AS total FROM daily_stats WHERE day = ?").bind(day).first(),
      db.prepare("SELECT COALESCE(SUM(count), 0) AS total FROM daily_clicks WHERE day = ?").bind(day).first(),
      db.prepare("SELECT COALESCE(SUM(count), 0) AS total FROM daily_stats WHERE day LIKE ?").bind(monthPrefix).first(),
      db.prepare("SELECT COALESCE(SUM(count), 0) AS total FROM daily_clicks WHERE day LIKE ?").bind(monthPrefix).first()
    ]);
    // Each hit/click performs 2 D1 writes: daily_* and bucket_*
    const dUsed = ((Number(dEv && dEv.total) || 0) + (Number(dCl && dCl.total) || 0)) * 2;
    const mUsed = ((Number(mEv && mEv.total) || 0) + (Number(mCl && mCl.total) || 0)) * 2;
    dailyWriteState = { day, count: Math.max(dailyWriteState.day === day ? dailyWriteState.count : 0, dUsed) };
    monthlyWriteState = { month, count: Math.max(monthlyWriteState.month === month ? monthlyWriteState.count : 0, mUsed) };
    const daily = { day, used: dUsed, limit: dailyLimit, capped: dUsed >= dailyLimit };
    const monthly = { month, used: mUsed, limit: monthlyLimit, capped: mUsed >= monthlyLimit };
    const reason = monthly.capped ? "monthly_limit_reached" : daily.capped ? "daily_limit_reached" : "";
    return { capped: !!(daily.capped || monthly.capped), reason, daily, monthly, source: "d1_live" };
  } catch (_) {
    return checkWriteCaps(env);
  }
}


function memGet(key, ttlSec) {
  const item = MEM_CACHE.get(key);
  if (!item) return null;
  if ((Date.now() - item.ts) > ttlSec * 1000) { MEM_CACHE.delete(key); return null; }
  return item.val;
}
function memSet(key, val) { MEM_CACHE.set(key, { val, ts: Date.now() }); }
function memPeek(key) { const item = MEM_CACHE.get(key); return item ? item.val : null; }

function dedup(key, fn) {
  if (INFLIGHT.has(key)) return INFLIGHT.get(key);
  const p = Promise.resolve().then(fn).finally(() => INFLIGHT.delete(key));
  INFLIGHT.set(key, p);
  return p;
}
async function fetchWithTimeout(url, opts = {}, ms = 4000) {
  const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const t = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
  try {
    return await fetch(url, { ...opts, signal: ctrl ? ctrl.signal : undefined });
  } finally { if (t) clearTimeout(t); }
}

async function clarityRead(env) {
  let fresh = null, stale = null;
  try {
    if (env.STATS_CACHE) {
      const raw = await env.STATS_CACHE.get(CLARITY_KV_KEY);
      if (raw) {
        const o = JSON.parse(raw);
        if (o && o.val) {
          stale = o.val;
          if (Date.now() - Number(o.ts || 0) < EXT_TTL_SEC.clarity * 1000) fresh = o.val;
        }
      }
    }
  } catch (_) {}
  if (!fresh) fresh = memGet("clarity", EXT_TTL_SEC.clarity);
  if (!stale) stale = memPeek("clarity");
  return { fresh, stale };
}
async function clarityWrite(env, val) {
  memSet("clarity", val);
  try {
    if (env.STATS_CACHE) await env.STATS_CACHE.put(CLARITY_KV_KEY, JSON.stringify({ val, ts: Date.now() }));
  } catch (_) {}
}

function todayKeyKSA(date = new Date()) {
  const ksa = new Date(date.getTime() + 3 * 3600 * 1000);
  return ksa.toISOString().slice(0, 10);
}
function dayKeyOffsetKSA(daysAgo) {
  return todayKeyKSA(new Date(Date.now() - daysAgo * 86400 * 1000));
}
function bucketKeyKSA(date = new Date()) {
  const ksa = new Date(date.getTime() + 3 * 3600 * 1000);
  const mins = Math.floor(ksa.getUTCMinutes() / 5) * 5;
  const hh = String(ksa.getUTCHours()).padStart(2, "0");
  const mm = String(mins).padStart(2, "0");
  return `${ksa.toISOString().slice(0, 10)}T${hh}:${mm}`;
}
function bucketKeyOffsetKSA(minsAgo) {
  return bucketKeyKSA(new Date(Date.now() - minsAgo * 60 * 1000));
}

function getAllowedOrigins(env) {
  const rawAllowed = (env.ALLOWED_ORIGIN || "").trim();
  if (rawAllowed === "*") return ["*"];
  if (rawAllowed) {
    const list = rawAllowed.split(",").map(s => s.trim().replace(/\/+$/, "")).filter(Boolean);
    if (list.length) return list;
  }
  return ["https://jarres.starsworld0.com"];
}
function isAllowedWriteOrigin(request, env) {
  const list = getAllowedOrigins(env);
  if (list.includes("*")) return true;
  const origin = (request?.headers?.get("Origin") || "").trim().replace(/\/+$/, "");
  if (origin) return list.includes(origin);
  const referer = (request?.headers?.get("Referer") || "").trim();
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin.replace(/\/+$/, "");
      return list.includes(refOrigin);
    } catch (_) {
      return false;
    }
  }
  return String(env.STRICT_ORIGIN || "").trim() !== "1";
}
function corsHeaders(env, request) {
  const origin = (request?.headers?.get("Origin") || "").trim().replace(/\/+$/, "");
  const list = getAllowedOrigins(env);
  let allowOrigin = list[0] || "https://jarres.starsworld0.com";
  if (list.includes("*")) {
    allowOrigin = "*";
  } else if (origin && list.includes(origin)) {
    allowOrigin = origin;
  }
  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-Admin-Key",
    "Vary": "Origin"
  };
}
function jsonRes(obj, status, headers) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8" }
  });
}
function emptyStats() {
  const o = {};
  for (const k of VALID_EVENTS) o[k] = 0;
  return o;
}
function gaCfg(env) {
  return {
    propertyId: String(env.GA4_PROPERTY_ID || env.GA_PROPERTY_ID || "").replace(/[^0-9]/g, ""),
    clientEmail: String(env.GA4_CLIENT_EMAIL || env.GA_CLIENT_EMAIL || "").trim(),
    privateKey: String(env.GA4_PRIVATE_KEY || env.GA_PRIVATE_KEY || "").trim(),
    accessToken: String(env.GA4_ACCESS_TOKEN || env.GA_ACCESS_TOKEN || "").trim()
  };
}

async function ensureSchema(db) {
  if (schemaReady) return;
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS daily_stats (
      day TEXT NOT NULL, event TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (day, event)
    )`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS daily_clicks (
      day TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, kind, name)
    )`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS bucket_stats (
      bucket TEXT NOT NULL, event TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (bucket, event)
    )`
  ).run();
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS bucket_clicks (
      bucket TEXT NOT NULL, kind TEXT NOT NULL, name TEXT NOT NULL,
      count INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (bucket, kind, name)
    )`
  ).run();
  schemaReady = true;
}
async function readDayStats(db, day) {
  const stats = emptyStats();
  const { results } = await db.prepare("SELECT event, count FROM daily_stats WHERE day = ?").bind(day).all();
  for (const row of results || []) if (VALID_EVENTS.has(row.event)) stats[row.event] = Number(row.count) || 0;
  return stats;
}
async function readRangeStats(db, daysCount) {
  const dayKeys = [];
  for (let i = daysCount - 1; i >= 0; i--) dayKeys.push(dayKeyOffsetKSA(i));
  const map = new Map();
  for (const d of dayKeys) map.set(d, { day: d, ...emptyStats() });
  const { results } = await db
    .prepare("SELECT day, event, count FROM daily_stats WHERE day >= ? AND day <= ?")
    .bind(dayKeys[0], dayKeys[dayKeys.length - 1]).all();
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
async function readTopClicks(db, startDay, endDay, kind, limit = 250) {
  const { results } = await db.prepare(
    `SELECT name, SUM(count) AS total FROM daily_clicks
     WHERE kind = ? AND day >= ? AND day <= ?
     GROUP BY name ORDER BY total DESC LIMIT ?`
  ).bind(kind, startDay, endDay, limit).all();
  const obj = {};
  for (const row of results || []) if (row.name) obj[row.name] = Number(row.total) || 0;
  return obj;
}
async function readBucketStats(db, startBucket, endBucket) {
  const { results } = await db
    .prepare("SELECT bucket, event, count FROM bucket_stats WHERE bucket >= ? AND bucket <= ?")
    .bind(startBucket, endBucket).all();
  return results || [];
}
async function readBucketClicks(db, startBucket, endBucket, kind, limit = 250) {
  const { results } = await db.prepare(
    `SELECT name, SUM(count) AS total FROM bucket_clicks
     WHERE kind = ? AND bucket >= ? AND bucket <= ?
     GROUP BY name ORDER BY total DESC LIMIT ?`
  ).bind(kind, startBucket, endBucket, limit).all();
  const obj = {};
  for (const row of results || []) if (row.name) obj[row.name] = Number(row.total) || 0;
  return obj;
}
async function readAllTimeStats(db) {
  const stats = emptyStats();
  const { results } = await db
    .prepare("SELECT event, SUM(count) AS total FROM daily_stats GROUP BY event")
    .all();
  for (const row of results || []) if (VALID_EVENTS.has(row.event)) stats[row.event] = Number(row.total) || 0;
  return stats;
}
async function readAllTimeClicks(db, kind, limit = 250) {
  const { results } = await db.prepare(
    `SELECT name, SUM(count) AS total FROM daily_clicks
     WHERE kind = ? GROUP BY name ORDER BY total DESC LIMIT ?`
  ).bind(kind, limit).all();
  const obj = {};
  for (const row of results || []) if (row.name) obj[row.name] = Number(row.total) || 0;
  return obj;
}
function sumBuckets(rows, allowedSet) {
  const totals = emptyStats();
  const byBucket = new Map();
  for (const b of allowedSet) byBucket.set(b, { day: b.slice(11), label: b.slice(11), bucket: b, ...emptyStats() });
  for (const row of rows) {
    if (!allowedSet.has(row.bucket) || !VALID_EVENTS.has(row.event)) continue;
    const n = Number(row.count) || 0;
    totals[row.event] = (totals[row.event] || 0) + n;
    const e = byBucket.get(row.bucket);
    if (e) e[row.event] = (e[row.event] || 0) + n;
  }
  return { totals, rows: Array.from(byBucket.values()) };
}
async function readWindowsBundle(db, days30) {
  const today = todayKeyKSA();
  const bNow = bucketKeyKSA();
  const b5m = [bNow];
  const b10m = [bucketKeyOffsetKSA(5), bNow];
  const b1h = [];
  for (let i = 11; i >= 0; i--) b1h.push(bucketKeyOffsetKSA(i * 5));
  const start1h = b1h[0];
  const start10m = b10m[0];
  const start5m = b5m[0];
  const start30 = days30[0]?.day || today;
  const end30 = days30[days30.length - 1]?.day || today;

  const [
    bRows,
    allTotals,
    btn5m, lnk5m,
    btn10m, lnk10m,
    btn1h, lnk1h,
    btn1d, lnk1d,
    btn30d, lnk30d,
    btnAll, lnkAll
  ] = await Promise.all([
    readBucketStats(db, start1h, bNow),
    readAllTimeStats(db),
    readBucketClicks(db, start5m, bNow, "btn", 250),
    readBucketClicks(db, start5m, bNow, "link", 250),
    readBucketClicks(db, start10m, bNow, "btn", 250),
    readBucketClicks(db, start10m, bNow, "link", 250),
    readBucketClicks(db, start1h, bNow, "btn", 250),
    readBucketClicks(db, start1h, bNow, "link", 250),
    readTopClicks(db, today, today, "btn", 250),
    readTopClicks(db, today, today, "link", 250),
    readTopClicks(db, start30, end30, "btn", 250),
    readTopClicks(db, start30, end30, "link", 250),
    readAllTimeClicks(db, "btn", 250),
    readAllTimeClicks(db, "link", 250)
  ]);

  const s5m = sumBuckets(bRows, new Set(b5m));
  const s10m = sumBuckets(bRows, new Set(b10m));
  const s1h = sumBuckets(bRows, new Set(b1h));
  const d1 = days30.find(d => d.day === today) || { day: today, ...emptyStats() };
  const t1d = emptyStats();
  for (const k of VALID_EVENTS) t1d[k] = Number(d1[k]) || 0;
  const t30d = emptyStats();
  for (const d of days30) for (const k of VALID_EVENTS) t30d[k] = (t30d[k] || 0) + (Number(d[k]) || 0);

  return {
    "5m":  { label: "5m",  totals: s5m.totals,  rows: s5m.rows,  topButtons: btn5m,  topLinks: lnk5m },
    "10m": { label: "10m", totals: s10m.totals, rows: s10m.rows, topButtons: btn10m, topLinks: lnk10m },
    "1h":  { label: "1h",  totals: s1h.totals,  rows: s1h.rows,  topButtons: btn1h,  topLinks: lnk1h },
    "1d":  { label: "1d",  totals: t1d,         rows: [d1],      topButtons: btn1d,  topLinks: lnk1d },
    "30d": { label: "30d", totals: t30d,        rows: days30,    topButtons: btn30d, topLinks: lnk30d },
    "all": { label: "all", totals: allTotals,   rows: days30,    topButtons: btnAll, topLinks: lnkAll }
  };
}
function sanitizeClickName(s) {
  return String(s || "").replace(/\s+/g, " ").trim().slice(0, 60).replace(/#\d+/g, "#N").replace(/\d{6,}/g, "****");
}

function b64urlBytes(buf) {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function b64urlText(s) { return b64urlBytes(new TextEncoder().encode(s)); }
function pemToDer(pem) {
  const clean = String(pem || "").replace(/\\n/g, "\n")
    .replace(/-----BEGIN [^-]+-----/g, "")
    .replace(/-----END [^-]+-----/g, "")
    .replace(/\s+/g, "");
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

async function getGaAccessToken(cfg) {
  if (cfg.accessToken) return cfg.accessToken;
  const cached = memGet("ga_token", EXT_TTL_SEC.gaToken);
  if (cached) return cached;
  const now = Math.floor(Date.now() / 1000);
  const header = b64urlText(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64urlText(JSON.stringify({
    iss: cfg.clientEmail,
    scope: "https://www.googleapis.com/auth/analytics.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now, exp: now + 3600
  }));
  const key = await crypto.subtle.importKey(
    "pkcs8", pemToDer(cfg.privateKey),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(header + "." + claim));
  const jwt = header + "." + claim + "." + b64urlBytes(sig);
  const res = await fetchWithTimeout("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + encodeURIComponent(jwt)
  }, 3500);
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.access_token) throw new Error(j.error_description || j.error || ("OAuth HTTP " + res.status));
  memSet("ga_token", j.access_token);
  return j.access_token;
}

async function fetchGoogle(env, daysCount, forceRefresh = false) {
  const cfg = gaCfg(env);
  if (!cfg.propertyId) return { connected: false, configured: false, note: "أضف GA4_PROPERTY_ID في Worker" };
  if (!cfg.accessToken && !(cfg.clientEmail && cfg.privateKey)) {
    return { connected: false, configured: false, note: "أضف GA4_CLIENT_EMAIL و GA4_PRIVATE_KEY في Worker" };
  }
  const cacheKey = `google_${cfg.propertyId}_${daysCount}`;
  if (!forceRefresh) {
    const cached = memGet(cacheKey, EXT_TTL_SEC.google);
    if (cached) return cached;
  }
  return dedup(cacheKey, async () => {
    try {
      const token = await getGaAccessToken(cfg);
      const range = [{ startDate: (daysCount - 1) + "daysAgo", endDate: "today" }];
      const base = `https://analyticsdata.googleapis.com/v1beta/properties/${cfg.propertyId}:runReport`;
      const rtUrl = `https://analyticsdata.googleapis.com/v1beta/properties/${cfg.propertyId}:runRealtimeReport`;
      const hdr = { "Authorization": "Bearer " + token, "Content-Type": "application/json" };
      const [r1, r0, r2, rt] = await Promise.all([
        fetchWithTimeout(base, {
          method: "POST", headers: hdr,
          body: JSON.stringify({
            dateRanges: range, dimensions: [{ name: "date" }],
            metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }, { name: "sessions" }],
            orderBys: [{ dimension: { dimensionName: "date" } }]
          })
        }),
        fetchWithTimeout(base, {
          method: "POST", headers: hdr,
          body: JSON.stringify({ dateRanges: range, metrics: [{ name: "activeUsers" }] })
        }).catch(() => null),
        fetchWithTimeout(base, {
          method: "POST", headers: hdr,
          body: JSON.stringify({
            dateRanges: range, dimensions: [{ name: "eventName" }],
            metrics: [{ name: "eventCount" }],
            dimensionFilter: { filter: { fieldName: "eventName", stringFilter: { matchType: "BEGINS_WITH", value: "jarres_" } } }
          })
        }).catch(() => null),
        fetchWithTimeout(rtUrl, {
          method: "POST", headers: hdr,
          body: JSON.stringify({ metrics: [{ name: "activeUsers" }] })
        }).catch(() => null)
      ]);
      const j1 = await r1.json().catch(() => ({}));
      if (!r1.ok) throw new Error((j1.error && j1.error.message) || ("HTTP " + r1.status));
      const byDay = {};
      let views = 0, sessions = 0;
      for (const row of (j1.rows || [])) {
        const raw = row.dimensionValues?.[0]?.value || "";
        const day = raw.length === 8 ? `${raw.slice(0,4)}-${raw.slice(4,6)}-${raw.slice(6,8)}` : raw;
        const mv = row.metricValues || [];
        const u = Number(mv[0]?.value) || 0;
        const p = Number(mv[1]?.value) || 0;
        const s = Number(mv[2]?.value) || 0;
        byDay[day] = { day, active_users: u, page_views: p, sessions: s };
        views += p; sessions += s;
      }
      let users = 0;
      if (r0 && r0.ok) {
        const j0 = await r0.json().catch(() => ({}));
        users = Number(j0.rows?.[0]?.metricValues?.[0]?.value || j0.totals?.[0]?.metricValues?.[0]?.value) || 0;
      }
      if (!users) users = Object.keys(byDay).reduce((sum, d) => sum + (byDay[d].active_users || 0), 0);
      let jarresEvents = 0;
      if (r2 && r2.ok) {
        const j2 = await r2.json().catch(() => ({}));
        for (const row of (j2.rows || [])) jarresEvents += Number(row.metricValues?.[0]?.value) || 0;
      }
      let realtimeUsers = 0;
      if (rt && rt.ok) {
        const jrt = await rt.json().catch(() => ({}));
        realtimeUsers = Number(jrt.rows?.[0]?.metricValues?.[0]?.value) || 0;
      }
      // Fetch Devices+OS, Browsers, and Countries breakdowns in parallel (graceful fallback, zero D1 writes)
      let devices = [], browsers = [], countries = [];
      try {
        const [rDev, rBr, rCo] = await Promise.all([
          fetchWithTimeout(base, { method: "POST", headers: hdr, body: JSON.stringify({
            dateRanges: range,
            dimensions: [{ name: "deviceCategory" }, { name: "operatingSystem" }],
            metrics: [{ name: "activeUsers" }],
            orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
            limit: 30
          }) }, 4000).catch(() => null),
          fetchWithTimeout(base, { method: "POST", headers: hdr, body: JSON.stringify({
            dateRanges: range,
            dimensions: [{ name: "browser" }],
            metrics: [{ name: "activeUsers" }],
            orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
            limit: 20
          }) }, 4000).catch(() => null),
          fetchWithTimeout(base, { method: "POST", headers: hdr, body: JSON.stringify({
            dateRanges: range,
            dimensions: [{ name: "country" }],
            metrics: [{ name: "activeUsers" }],
            orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
            limit: 15
          }) }, 4000).catch(() => null)
        ]);
        if (rDev && rDev.ok) {
          const j = await rDev.json().catch(() => ({}));
          devices = (j.rows || []).map(row => ({
            category: String(row.dimensionValues?.[0]?.value || "other").toLowerCase(),
            os: String(row.dimensionValues?.[1]?.value || "Unknown"),
            users: Number(row.metricValues?.[0]?.value) || 0
          })).filter(x => x.users > 0);
        }
        if (rBr && rBr.ok) {
          const j = await rBr.json().catch(() => ({}));
          browsers = (j.rows || []).map(row => ({
            name: String(row.dimensionValues?.[0]?.value || "Unknown"),
            users: Number(row.metricValues?.[0]?.value) || 0
          })).filter(x => x.users > 0);
        }
        if (rCo && rCo.ok) {
          const j = await rCo.json().catch(() => ({}));
          countries = (j.rows || []).map(row => ({
            name: String(row.dimensionValues?.[0]?.value || "Unknown"),
            users: Number(row.metricValues?.[0]?.value) || 0
          })).filter(x => x.users > 0);
        }
      } catch (_) {}

      const out = {
        connected: true, configured: true, propertyId: cfg.propertyId,
        realtime_users: realtimeUsers, active_users: users, page_views: views,
        sessions, jarres_events: jarresEvents,
        devices, browsers, countries,
        days: Object.keys(byDay).sort().map(d => byDay[d]),
        range_days: daysCount, note: ""
      };
      memSet(cacheKey, out);
      return out;
    } catch (e) {
      const stale = memPeek(cacheKey);
      if (stale && stale.connected) return { ...stale, stale: true, note: "جوجل: عرض آخر قراءة محفوظة" };
      return { connected: false, configured: true, note: "جوجل: " + String(e?.message || e).slice(0, 140) };
    }
  });
}

async function fetchCloudflare(env, daysCount, forceRefresh = false) {
  const token = String(env.CF_API_TOKEN || "").replace(/\s+/g, "");
  const accountId = String(env.CF_ACCOUNT_ID || "").replace(/\s+/g, "");
  const siteTag = String(env.CF_SITE_TAG || env.CF_BEACON_TOKEN || "").replace(/\s+/g, "");
  const zoneId = String(env.CF_ZONE_ID || "").replace(/\s+/g, "");
  if (!token || (!accountId && !zoneId)) {
    return { connected: false, configured: false, note: "أضف CF_API_TOKEN + CF_ACCOUNT_ID + CF_SITE_TAG (أو CF_ZONE_ID)" };
  }
  if (accountId && !siteTag && !zoneId) {
    return { connected: false, configured: false, note: "أضف CF_SITE_TAG (نفس توكن البيكون في موقعك)" };
  }
  const cacheKey = `cf_${(accountId || zoneId).slice(0, 12)}_${siteTag.slice(0, 8)}_${daysCount}`;
  if (!forceRefresh) {
    const cached = memGet(cacheKey, EXT_TTL_SEC.cloudflare);
    if (cached) return cached;
  }
  return dedup(cacheKey, async () => {
    const gql = async (query, variables) => {
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const t = ctrl ? setTimeout(() => ctrl.abort(), 5000) : null;
      let res;
      try {
        res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
          method: "POST",
          headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json" },
          body: JSON.stringify({ query, variables }),
          signal: ctrl ? ctrl.signal : undefined
        });
      } finally { if (t) clearTimeout(t); }
      const j = await res.json().catch(() => ({}));
      if (!res.ok || j.errors) throw new Error((j.errors && j.errors[0] && j.errors[0].message) || ("HTTP " + res.status));
      return j;
    };
    try {
      let days = [], req = 0, pv = 0;
      let pageviews_1h = 0, visits_1h = 0, pageviews_5m = 0, visits_5m = 0;
      if (accountId && siteTag) {
        const nowMs = Date.now();
        const since = dayKeyOffsetKSA(daysCount - 1) + "T00:00:00Z";
        const until = new Date(nowMs).toISOString();
        const lim = Math.min(400, Math.max(1, daysCount));
        const buildDaily = (withVisits) => `query($acc:String!,$site:String!,$since:Time!,$until:Time!){viewer{accounts(filter:{accountTag:$acc}){rumPageloadEventsAdaptiveGroups(limit:${lim},filter:{siteTag:$site,datetime_geq:$since,datetime_lt:$until}){count ${withVisits ? "sum{visits}" : ""} dimensions{date}}}}}`;
        let j;
        try { j = await gql(buildDaily(true), { acc: accountId, site: siteTag, since, until }); }
        catch (_) { j = await gql(buildDaily(false), { acc: accountId, site: siteTag, since, until }); }
        const groups = j.data?.viewer?.accounts?.[0]?.rumPageloadEventsAdaptiveGroups || [];
        let visitsTotal = 0;
        days = groups.map(g => {
          const p = Number(g.count) || 0;
          const v = Number(g.sum?.visits) || 0;
          pv += p; visitsTotal += v;
          return { day: g.dimensions?.date || "", requests: v || p, pageviews: p };
        }).sort((a, b) => String(a.day).localeCompare(String(b.day)));
        req = visitsTotal || pv;
      } else {
        const start = dayKeyOffsetKSA(daysCount - 1);
        const lim = Math.min(365, Math.max(1, daysCount));
        const query = `query($zone:String!,$since:Date!){viewer{zones(filter:{zoneTag:$zone}){httpRequests1dGroups(limit:${lim},filter:{date_geq:$since},orderBy:[date_ASC]){dimensions{date}sum{requests pageViews}}}}}`;
        const j = await gql(query, { zone: zoneId, since: start });
        const groups = j.data?.viewer?.zones?.[0]?.httpRequests1dGroups || [];
        days = groups.map(g => {
          const r = Number(g.sum?.requests) || 0;
          const p = Number(g.sum?.pageViews) || 0;
          req += r; pv += p;
          return { day: g.dimensions?.date || "", requests: r, pageviews: p };
        });
      }

      const last = days.length ? days[days.length - 1] : { requests: 0, pageviews: 0 };
      let cfDevices = [], cfBrowsers = [], cfCountries = [];
      if (accountId && siteTag) {
        try {
          const bq = `query($acc:String!,$site:String!,$since:Time!,$until:Time!){viewer{accounts(filter:{accountTag:$acc}){rumPageloadEventsAdaptiveGroups(limit:100,filter:{siteTag:$site,datetime_geq:$since,datetime_leq:$until}){count dimensions{deviceType userAgentOS userAgentBrowser countryName}}}}}`;
          const br = await fetchWithTimeout("https://api.cloudflare.com/client/v4/graphql", {
            method: "POST",
            headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json" },
            body: JSON.stringify({ query: bq, variables: { acc: accountId, site: siteTag, since, until } })
          }, 4000).catch(() => null);
          if (br && br.ok) {
            const bj = await br.json().catch(() => ({}));
            const bGroups = bj.data?.viewer?.accounts?.[0]?.rumPageloadEventsAdaptiveGroups || [];
            const dMap = new Map(), brMap = new Map(), cMap = new Map();
            for (const g of bGroups) {
              const cnt = Number(g.count) || 0;
              if (!cnt) continue;
              const dm = g.dimensions || {};
              const cat = String(dm.deviceType || "other").toLowerCase();
              const os = String(dm.userAgentOS || "Unknown");
              const dk = cat + "||" + os;
              dMap.set(dk, (dMap.get(dk) || 0) + cnt);
              const bn = String(dm.userAgentBrowser || "Unknown");
              brMap.set(bn, (brMap.get(bn) || 0) + cnt);
              const cn = String(dm.countryName || "Unknown");
              cMap.set(cn, (cMap.get(cn) || 0) + cnt);
            }
            cfDevices = [...dMap.entries()].map(([k, users]) => { const [category, os] = k.split("||"); return { category, os, users }; }).sort((a,b) => b.users - a.users).slice(0, 20);
            cfBrowsers = [...brMap.entries()].map(([name, users]) => ({ name, users })).sort((a,b) => b.users - a.users).slice(0, 15);
            cfCountries = [...cMap.entries()].map(([name, users]) => ({ name, users })).sort((a,b) => b.users - a.users).slice(0, 15);
          }
        } catch (_) {}
      }

      const out = {
        connected: true, configured: true,
        source: (accountId && siteTag) ? "web-analytics" : "zone",
        requests_24h: last.requests || 0, pageviews_24h: last.pageviews || 0,
        requests_total: req, pageviews_total: pv,
        pageviews_1h, visits_1h, pageviews_5m, visits_5m,
        devices: cfDevices, browsers: cfBrowsers, countries: cfCountries,
        days, range_days: daysCount, note: ""
      };
      memSet(cacheKey, out);
      return out;
    } catch (e) {
      const stale = memPeek(cacheKey);
      if (stale && stale.connected) return { ...stale, stale: true, note: "كلاودفلير: عرض آخر قراءة محفوظة" };
      return { connected: false, configured: true, note: "كلاودفلير: " + String(e?.message || e).slice(0, 140) };
    }
  });
}

async function fetchClarity(env, forceRefresh = false) {
  const token = String(env.CLARITY_API_TOKEN || "").replace(/\s+/g, "");
  if (!token) return { connected: false, configured: false, note: "أضف CLARITY_API_TOKEN في Worker" };
  const { fresh, stale } = await clarityRead(env);
  if (fresh && !forceRefresh) return fresh;
  return dedup("clarity", async () => {
    try {
      const res = await fetchWithTimeout("https://www.clarity.ms/export-data/api/v1/project-live-insights?numOfDays=1", {
        headers: { "Authorization": "Bearer " + token }
      }, 3500);
      if (res.status === 429) {
        if (stale) return { ...stale, stale: true, note: "حد كلارتي اليومي (10 طلبات) — عرض آخر قراءة محفوظة" };
        return { connected: false, configured: true, note: "حد كلارتي اليومي استُنفد — أعد المحاولة غداً" };
      }
      const j = await res.json().catch(() => null);
      if (!res.ok) throw new Error("HTTP " + res.status);
      let sessions = 0, users = 0;
      const clDevMap = new Map(), clBrMap = new Map(), clCoMap = new Map();
      const arr = Array.isArray(j) ? j : (j && Array.isArray(j.data) ? j.data : []);
      for (const block of arr) {
        const mn = String(block.metricName || "").toLowerCase();
        const infos = Array.isArray(block.information) ? block.information : [];
        if (mn === "traffic") {
          for (const info of infos) {
            sessions += Number(info.totalSessionCount || 0) || 0;
            users += Number(info.distinctUserCount || 0) || 0;
          }
        } else if (mn === "device" || mn === "os") {
          for (const info of infos) {
            const cnt = Number(info.sessionsCount || info.totalSessionCount || info.distinctUserCount || 0) || 0;
            const nm = String(info.name || info.Name || "Unknown");
            if (cnt > 0) clDevMap.set(nm, (clDevMap.get(nm) || 0) + cnt);
          }
        } else if (mn === "browser") {
          for (const info of infos) {
            const cnt = Number(info.sessionsCount || info.totalSessionCount || info.distinctUserCount || 0) || 0;
            const nm = String(info.name || info.Name || "Unknown");
            if (cnt > 0) clBrMap.set(nm, (clBrMap.get(nm) || 0) + cnt);
          }
        } else if (mn === "country") {
          for (const info of infos) {
            const cnt = Number(info.sessionsCount || info.totalSessionCount || info.distinctUserCount || 0) || 0;
            const nm = String(info.name || info.Name || "Unknown");
            if (cnt > 0) clCoMap.set(nm, (clCoMap.get(nm) || 0) + cnt);
          }
        }
      }
      const clDevices = [...clDevMap.entries()].map(([os, u]) => ({ category: /mobile|phone|android|ios/i.test(os) ? "mobile" : /tablet|ipad/i.test(os) ? "tablet" : "desktop", os, users: u })).sort((a,b) => b.users - a.users).slice(0, 20);
      const clBrowsers = [...clBrMap.entries()].map(([name, u]) => ({ name, users: u })).sort((a,b) => b.users - a.users).slice(0, 15);
      const clCountries = [...clCoMap.entries()].map(([name, u]) => ({ name, users: u })).sort((a,b) => b.users - a.users).slice(0, 15);
      const out = { connected: true, configured: true, sessions, users, devices: clDevices, browsers: clBrowsers, countries: clCountries, window: "24h", note: "" };
      await clarityWrite(env, out);
      return out;
    } catch (e) {
      if (stale) return { ...stale, stale: true, note: "كلارتي: " + String(e?.message || e).slice(0, 100) + " — عرض آخر قراءة" };
      return { connected: false, configured: true, note: "كلارتي: " + String(e?.message || e).slice(0, 140) };
    }
  });
}

async function buildExternal(env, daysCount, forceRefresh = false) {
  const g = gaCfg(env);
  const hasGA4 = !!(g.propertyId && (g.accessToken || (g.clientEmail && g.privateKey)));
  const hasCF = !!(env.CF_API_TOKEN && (env.CF_ZONE_ID || (env.CF_ACCOUNT_ID && (env.CF_SITE_TAG || env.CF_BEACON_TOKEN))));
  const hasClarity = !!env.CLARITY_API_TOKEN;
  const withCap = (p, fallback) => Promise.race([
    p.catch(() => fallback),
    new Promise(resolve => setTimeout(() => resolve(fallback), 5500))
  ]);
  const [google, cloudflare, clarity] = await Promise.all([
    hasGA4
      ? withCap(fetchGoogle(env, daysCount, forceRefresh), { connected: false, configured: true, note: "جوجل: بطء مؤقت" })
      : Promise.resolve({ connected: false, configured: false, skipped: true, note: "غير مضاف في Worker" }),
    hasCF
      ? withCap(fetchCloudflare(env, daysCount, forceRefresh), { connected: false, configured: true, note: "كلاودفلير: بطء مؤقت" })
      : Promise.resolve({ connected: false, configured: false, skipped: true, note: "غير مضاف في Worker" }),
    hasClarity
      ? withCap(fetchClarity(env, forceRefresh), { connected: false, configured: true, note: "كلارتي: بطء مؤقت" })
      : Promise.resolve({ connected: false, configured: false, skipped: true, note: "غير مضاف في Worker" })
  ]);
  return { google, cloudflare, clarity, ts: Date.now() };
}

async function sendTelegramReport(env, day, stats) {
  if (!env.TG_BOT_TOKEN || !env.TG_CHAT_ID) return { ok: false, skipped: true };
  const site = String(env.SITE_LABEL || "موقعك").trim();
  const promo = String(env.PROMO_LABEL || "الكوبون").trim();
  const text =
    `📊 تقرير إحصائيات جرّس اليومي (${day})\n━━━━━━━━━━━━━━\n` +
    `👥 الزيارات: ${stats.visit}\n🏪 دخول التاجر: ${stats.merchant}\n🔔 دخول العميل: ${stats.customer}\n` +
    `📺 شاشة التلفاز: ${stats.tv}\n📲 التثبيت: ${stats.install}\n━━━━━━━━━━━━━━\n` +
    `➕ إنشاء طلب: ${stats.order_create}\n✅ طلب جاهز: ${stats.order_ready}\n📞 نداء: ${stats.order_call}\n` +
    `🔁 تذكير: ${stats.order_remind}\n🚶 في الطريق: ${stats.cust_on_my_way}\n🎮 لعبة الانتظار: ${stats.wait_game_open}\n━━━━━━━━━━━━━━\n` +
    `📋 نسخ ${promo}: ${stats.promo_copy}\n🛍️ نقرات المتجر: ${stats.promo_click}\n🤝 إحالة تاجر: ${stats.ref_share_merchant}\n` +
    `📤 إحالة عميل: ${stats.ref_share_cust}\n🏆 نقاط ولاء: ${stats.loyalty_point_add}\n🧾 فواتير: ${stats.receipt_submit}\n━━━━━━━━━━━━━━\n` +
    site;
  const res = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/sendMessage`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: env.TG_CHAT_ID, text })
  });
  return { ok: res.ok, status: res.status };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = corsHeaders(env, request);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      const g = gaCfg(env);
      const hasGA4 = !!(g.propertyId && (g.accessToken || (g.clientEmail && g.privateKey)));
      const hasCF = !!(env.CF_API_TOKEN && (env.CF_ZONE_ID || (env.CF_ACCOUNT_ID && (env.CF_SITE_TAG || env.CF_BEACON_TOKEN))));
      const hasClarity = !!env.CLARITY_API_TOKEN;
      return jsonRes({
        ok: true, service: "jarres-stats-d1", version: "12.0",
        hasDB: !!env.DB, hasAdminKey: !!env.ADMIN_KEY, hasGA4,
        ...(await (async () => { const c = env.DB ? await readRealWriteCaps(env.DB, env) : checkWriteCaps(env); return { dailyWrites: c.daily, monthlyWrites: c.monthly, writesSource: c.source || "mem" }; })()),
        integrations: { google: hasGA4, cloudflare: hasCF, clarity: hasClarity },
        events: VALID_EVENTS.size
      }, 200, headers);
    }

    // قراءة المنصات الرسمية — تعمل دائماً بدون استهلاك D1 وحتى لو وصل الحد اليومي
    if (request.method === "GET" && (url.pathname === "/external" || url.pathname === "/ga4")) {
      const key = request.headers.get("X-Admin-Key") || url.searchParams.get("key") || "";
      if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return jsonRes({ ok: false, error: "unauthorized" }, 401, headers);
      const daysCount = Math.min(365, Math.max(1, Number(url.searchParams.get("days") || 14)));
      const force = url.searchParams.get("fresh") === "1";
      if (url.pathname === "/ga4") {
        const g = await fetchGoogle(env, daysCount, force);
        return jsonRes({ ok: !!g.connected, ...g }, 200, headers);
      }
      const external = await buildExternal(env, daysCount, force);
      return jsonRes({ ok: true, external }, 200, headers);
    }

    if (!env.DB) return jsonRes({ ok: false, error: "missing_d1_binding_DB" }, 500, headers);
    await ensureSchema(env.DB);

    if (request.method === "POST" && url.pathname === "/hit") {
      if (!isAllowedWriteOrigin(request, env)) return jsonRes({ ok: false, error: "forbidden_origin" }, 403, headers);
      const cap = checkWriteCaps(env);
      if (cap.capped) return jsonRes({ ok: false, error: cap.reason, ...cap }, 429, headers);
      let ev = (url.searchParams.get("e") || "").trim().toLowerCase();
      if (!VALID_EVENTS.has(ev)) {
        try { const body = await request.json(); ev = String(body.e || "").trim().toLowerCase(); } catch (_) {}
      }
      if (!VALID_EVENTS.has(ev)) return jsonRes({ ok: false, error: "invalid_event" }, 400, headers);
      const day = todayKeyKSA();
      const bucket = bucketKeyKSA();
      await Promise.all([
        env.DB.prepare(
          `INSERT INTO daily_stats (day, event, count) VALUES (?, ?, 1)
           ON CONFLICT(day, event) DO UPDATE SET count = count + 1`
        ).bind(day, ev).run(),
        env.DB.prepare(
          `INSERT INTO bucket_stats (bucket, event, count) VALUES (?, ?, 1)
           ON CONFLICT(bucket, event) DO UPDATE SET count = count + 1`
        ).bind(bucket, ev).run()
      ]);
      bumpWriteCaps();
      bumpWriteCaps();
      return jsonRes({ ok: true, day, bucket, event: ev }, 200, headers);
    }

    if (request.method === "POST" && url.pathname === "/click") {
      if (!isAllowedWriteOrigin(request, env)) return jsonRes({ ok: false, error: "forbidden_origin" }, 403, headers);
      const cap = checkWriteCaps(env);
      if (cap.capped) return jsonRes({ ok: false, error: cap.reason, ...cap }, 429, headers);
      let body = {};
      try { body = await request.json(); } catch (_) {}
      const kind = body.kind === "link" ? "link" : body.kind === "btn" ? "btn" : "";
      const name = sanitizeClickName(body.name);
      if (!kind || !name) return jsonRes({ ok: false, error: "invalid_click" }, 400, headers);
      const day = todayKeyKSA();
      const bucket = bucketKeyKSA();
      await Promise.all([
        env.DB.prepare(
          `INSERT INTO daily_clicks (day, kind, name, count) VALUES (?, ?, ?, 1)
           ON CONFLICT(day, kind, name) DO UPDATE SET count = count + 1`
        ).bind(day, kind, name).run(),
        env.DB.prepare(
          `INSERT INTO bucket_clicks (bucket, kind, name, count) VALUES (?, ?, ?, 1)
           ON CONFLICT(bucket, kind, name) DO UPDATE SET count = count + 1`
        ).bind(bucket, kind, name).run()
      ]);
      bumpWriteCaps();
      bumpWriteCaps();
      return jsonRes({ ok: true, day, bucket, kind, name }, 200, headers);
    }

    if (request.method === "GET" && (url.pathname === "/summary" || url.pathname === "/stats")) {
      const key = request.headers.get("X-Admin-Key") || url.searchParams.get("key") || "";
      if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return jsonRes({ ok: false, error: "unauthorized" }, 401, headers);
      const daysCount = Math.min(365, Math.max(1, Number(url.searchParams.get("days") || 14)));
      const { days, totals } = await readRangeStats(env.DB, Math.max(30, daysCount));
      const days30 = days.slice(-30);
      const windows = await readWindowsBundle(env.DB, days30);
      const topButtons = windows["30d"].topButtons;
      const topLinks = windows["30d"].topLinks;
      let external = null;
      if (url.searchParams.get("ext") !== "0") {
        try { external = await buildExternal(env, 30, url.searchParams.get("fresh") === "1"); }
        catch (_) { external = null; }
      }
      const caps = await readRealWriteCaps(env.DB, env);
      return jsonRes({ ok: true, today: days30[days30.length - 1], totals, days: days30, topButtons, topLinks, windows, external, dailyWrites: caps.daily, monthlyWrites: caps.monthly }, 200, headers);
    }

    return jsonRes({ ok: false, error: "not_found" }, 404, headers);
  },

  async scheduled(event, env, ctx) {
    if (!env.DB) return;
    await ensureSchema(env.DB);
    const day = todayKeyKSA();
    const stats = await readDayStats(env.DB, day);
    const cutoff = bucketKeyOffsetKSA(48 * 60);
    ctx.waitUntil(Promise.all([
      sendTelegramReport(env, day, stats),
      env.DB.prepare("DELETE FROM bucket_stats WHERE bucket < ?").bind(cutoff).run().catch(() => {}),
      env.DB.prepare("DELETE FROM bucket_clicks WHERE bucket < ?").bind(cutoff).run().catch(() => {})
    ]));
  }
};
