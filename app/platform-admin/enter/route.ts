import { createAuth } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { isSuperAdminEmail } from "@/lib/admin-access";
import { getAuthSecret, platformAdminCookie, signPlatformAdminSession } from "@/lib/platform-admin-auth";

export const runtime = "edge";

export async function GET(request: Request) {
  const env = getCloudflareEnv();
  const session = await createAuth(env).api.getSession({ headers: request.headers });
  if (!session || !isSuperAdminEmail(session.user.email)) {
    return Response.redirect(new URL("/sign-in?next=%2Fdashboard", request.url), 303);
  }

  const email = session.user.email.trim().toLowerCase();
  await env.DB.prepare(
    `INSERT OR IGNORE INTO platform_admin_credentials
       (email, user_id, password_hash, token_version, failed_attempts, created_at, updated_at)
     VALUES (?, ?, ?, 1, 0, ?, ?)`,
  ).bind(email, session.user.id, `account-session-only:${crypto.randomUUID()}`, Date.now(), Date.now()).run();

  const credential = await env.DB.prepare(
    `SELECT c.user_id, c.token_version, u.banned
     FROM platform_admin_credentials c INNER JOIN "user" u ON u.id = c.user_id
     WHERE c.user_id = ? AND lower(c.email) = ? LIMIT 1`,
  ).bind(session.user.id, email)
    .first<{ user_id: string; token_version: number; banned: number }>();

  if (!credential || credential.banned) {
    return new Response("Platform admin access is not ready for this account.", {
      status: 403,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const token = await signPlatformAdminSession(getAuthSecret(env), {
    userId: credential.user_id,
    email: session.user.email,
    tokenVersion: credential.token_version,
  });
  return new Response(null, {
    status: 303,
    headers: {
      Location: new URL("/platform-admin", request.url).toString(),
      "Cache-Control": "no-store",
      "Set-Cookie": platformAdminCookie(token),
    },
  });
}
