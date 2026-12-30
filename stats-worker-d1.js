
// جرّس — Cloudflare Worker للإحصائيات الحية (D1) — نسخة محسّنة v11.84
// يدعم جميع الأحداث الـ 17 المجهولة + نقرات الأزرار والروابط (/click) + /hit + /summary + /stats + /health + تقرير تليجرام يومي اختياري.
// الإعدادات المطلوبة في Cloudflare Worker:
//   1) ربط D1 Database باسم: DB  (الجدول ينشأ تلقائياً من أول طلب)
//   2) Secrets اختيارية/مهمة:
//      - ADMIN_KEY      (مفتاح سري لحماية قراءة لوحة الإحصائيات)
//      - ALLOWED_ORIGIN (الافتراضي: https://jarres.starsworld0.com)
//      - TG_BOT_TOKEN   (اختياري لتقرير تليجرام اليومي)
//      - TG_CHAT_ID     (اختياري لتقرير تليجرام اليومي)
//   3) Cron Trigger اختياري: 55 20 * * * (11:55 مساءً بتوقيت السعودية)

const VALID_EVENTS = new Set(["visit", "merchant", "customer", "tv", "install", "order_create", "order_ready", "order_call", "order_remind", "cust_on_my_way", "wait_game_open", "promo_copy", "promo_click", "ref_share_merchant", "ref_share_cust", "loyalty_point_add", "receipt_submit", "notif_open", "loyalty_open", "qr_open", "qr_image_scan", "ad_click", "ad_close", "lang_toggle", "install_open", "tv_call"]);

let schemaReady = false;

function todayKeyKSA(date = new Date()) {
  const ksa = new Date(date.getTime() + 3 * 3600 * 1000);
  return ksa.toISOString().slice(0, 10);
}

function dayKeyOffsetKSA(daysAgo) {
  return todayKeyKSA(new Date(Date.now() - daysAgo * 86400 * 1000));
}

function corsHeaders(env) {
  const allowed = (env.ALLOWED_ORIGIN || "https://jarres.starsworld0.com").trim();
  return {
    "Access-Control-Allow-Origin": allowed,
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

async function ensureSchema(db) {
  if (schemaReady) return;
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS daily_stats (
        day TEXT NOT NULL,
        event TEXT NOT NULL,
        count INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (day, event)
      )`
    )
    .run();
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS daily_clicks (
        day TEXT NOT NULL,
        kind TEXT NOT NULL,
        name TEXT NOT NULL,
        count INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (day, kind, name)
      )`
    )
    .run();
  schemaReady = true;
}

async function readDayStats(db, day) {
  const stats = emptyStats();
  const { results } = await db
    .prepare("SELECT event, count FROM daily_stats WHERE day = ?")
    .bind(day)
    .all();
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
  const { results } = await db
    .prepare(
      `SELECT name, SUM(count) AS total
       FROM daily_clicks
       WHERE kind = ? AND day >= ? AND day <= ?
       GROUP BY name
       ORDER BY total DESC
       LIMIT ?`
    )
    .bind(kind, startDay, endDay, limit)
    .all();
  const obj = {};
  for (const row of results || []) {
    if (row.name) obj[row.name] = Number(row.total) || 0;
  }
  return obj;
}

function sanitizeClickName(s) {
  return String(s || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60)
    .replace(/#\d+/g, "#N")
    .replace(/\d{6,}/g, "****");
}

async function sendTelegramReport(env, day, stats) {
  if (!env.TG_BOT_TOKEN || !env.TG_CHAT_ID) return { ok: false, skipped: true };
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
    `📋 نسخ كوبون S3848482: ${stats.promo_copy}\n` +
    `🛍️ نقرات StarsWorld0: ${stats.promo_click}\n` +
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
    `━━━━━━━━━━━━━━\n` +
    `jarres.starsworld0.com`;
  const res = await fetch(`https://api.telegram.org/bot${env.TG_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: env.TG_CHAT_ID, text }),
  });
  return { ok: res.ok, status: res.status };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const headers = corsHeaders(env);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

    // فحص صحة السيرفر: GET /health أو GET /
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      return jsonRes({ ok: true, service: "jarres-stats-d1", version: "11.84", hasDB: !!env.DB, events: VALID_EVENTS.size }, 200, headers);
    }

    if (!env.DB) return jsonRes({ ok: false, error: "missing_d1_binding_DB" }, 500, headers);
    await ensureSchema(env.DB);

    // تسجيل حدث مجهول: POST /hit?e=visit
    if (request.method === "POST" && url.pathname === "/hit") {
      let ev = (url.searchParams.get("e") || "").trim().toLowerCase();
      if (!VALID_EVENTS.has(ev)) {
        try {
          const body = await request.json();
          ev = String(body.e || "").trim().toLowerCase();
        } catch (_) {}
      }
      if (!VALID_EVENTS.has(ev)) return jsonRes({ ok: false, error: "invalid_event" }, 400, headers);
      const day = todayKeyKSA();
      await env.DB.prepare(
        `INSERT INTO daily_stats (day, event, count) VALUES (?, ?, 1)
         ON CONFLICT(day, event) DO UPDATE SET count = count + 1`
      ).bind(day, ev).run();
      return jsonRes({ ok: true, day, event: ev }, 200, headers);
    }

    // تسجيل نقرة زر أو رابط مجهول: POST /click  { kind: "btn"|"link", name: "..." }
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

    // قراءة الملخص: GET /summary?days=14&key=... أو GET /stats?days=14&key=...
    if (request.method === "GET" && (url.pathname === "/summary" || url.pathname === "/stats")) {
      const key = request.headers.get("X-Admin-Key") || url.searchParams.get("key") || "";
      if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return jsonRes({ ok: false, error: "unauthorized" }, 401, headers);
      const daysCount = Math.min(365, Math.max(1, Number(url.searchParams.get("days") || 14)));
      const { days, totals } = await readRangeStats(env.DB, daysCount);
      const startDay = days[0]?.day || todayKeyKSA();
      const endDay = days[days.length - 1]?.day || startDay;
      const topButtons = await readTopClicks(env.DB, startDay, endDay, "btn", 12);
      const topLinks = await readTopClicks(env.DB, startDay, endDay, "link", 12);
      return jsonRes({ ok: true, today: days[days.length - 1], totals, days, topButtons, topLinks }, 200, headers);
    }

    return jsonRes({ ok: false, error: "not_found" }, 404, headers);
  },

  async scheduled(event, env, ctx) {
    if (!env.DB) return;
    await ensureSchema(env.DB);
    const day = todayKeyKSA();
    const stats = await readDayStats(env.DB, day);
    ctx.waitUntil(sendTelegramReport(env, day, stats));
  },
};
