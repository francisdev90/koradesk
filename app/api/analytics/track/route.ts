import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";
const eventTypes = ["page_view", "pwa_install", "offline_session"] as const;

async function hashVisitor(day: string, visitorId: string) {
  const bytes = new TextEncoder().encode(`${day}:${visitorId}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function POST(request: Request) {
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 2048) return Response.json({ error: "Analytics event is too large." }, { status: 413 });
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const env = getCloudflareEnv();
  const body = await request.json().catch(() => null) as { type?: unknown; path?: unknown; visitorId?: unknown } | null;
  if (!body || typeof body.type !== "string" || !(eventTypes as readonly string[]).includes(body.type)) {
    return Response.json({ error: "Invalid analytics event." }, { status: 400 });
  }
  if (typeof body.visitorId !== "string" || !/^[0-9a-f-]{36}$/i.test(body.visitorId)) {
    return Response.json({ error: "Invalid visitor identifier." }, { status: 400 });
  }

  const day = new Date().toISOString().slice(0, 10);
  if (body.type === "page_view") {
    const path = typeof body.path === "string" && /^\/[a-zA-Z0-9/_-]{0,119}$/.test(body.path) ? body.path : "/";
    if (path.startsWith("/dashboard") || path.startsWith("/platform-admin")) return Response.json({ success: true });
    const digest = await hashVisitor(day, body.visitorId);
    const inserted = await env.DB.prepare(
      "INSERT OR IGNORE INTO site_visitor_days (day, visitor_hash) VALUES (?, ?)",
    ).bind(day, digest).run();
    const uniqueVisitor = Number(inserted.meta.changes || 0) > 0 ? 1 : 0;
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO site_daily_metrics (day, page_views, unique_visitors) VALUES (?, 1, ?)
         ON CONFLICT(day) DO UPDATE SET page_views = page_views + 1, unique_visitors = unique_visitors + excluded.unique_visitors`,
      ).bind(day, uniqueVisitor),
      env.DB.prepare(
        `INSERT INTO site_path_daily_metrics (day, path, page_views) VALUES (?, ?, 1)
         ON CONFLICT(day, path) DO UPDATE SET page_views = page_views + 1`,
      ).bind(day, path),
    ]);
  } else {
    const column = body.type === "pwa_install" ? "pwa_installs" : "offline_sessions";
    const digest = await hashVisitor(day, body.visitorId);
    const inserted = await env.DB.prepare(
      "INSERT OR IGNORE INTO site_event_days (day, event_type, visitor_hash) VALUES (?, ?, ?)",
    ).bind(day, body.type, digest).run();
    if (Number(inserted.meta.changes || 0) > 0) {
      await env.DB.prepare(
        `INSERT INTO site_daily_metrics (day, ${column}) VALUES (?, 1)
         ON CONFLICT(day) DO UPDATE SET ${column} = ${column} + 1`,
      ).bind(day).run();
    }
  }

  if (new Date().getUTCDay() === 0 && new Date().getUTCHours() === 0) {
    await env.DB.batch([
      env.DB.prepare("DELETE FROM site_visitor_days WHERE day < date('now', '-90 days')"),
      env.DB.prepare("DELETE FROM site_event_days WHERE day < date('now', '-90 days')"),
      env.DB.prepare("DELETE FROM site_daily_metrics WHERE day < date('now', '-90 days')"),
      env.DB.prepare("DELETE FROM site_path_daily_metrics WHERE day < date('now', '-90 days')"),
    ]);
  }
  return Response.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
}
