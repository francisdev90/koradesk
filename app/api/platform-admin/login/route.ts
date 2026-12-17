import { verifyPassword } from "better-auth/crypto";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { isSuperAdminEmail } from "@/lib/admin-access";
import { getAuthSecret, platformAdminCookie, signPlatformAdminSession } from "@/lib/platform-admin-auth";

export const runtime = "edge";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return Response.json({ error: "Sign-in failed. Check your details and try again." }, { status: 403 });
  const body = await request.json().catch(() => null) as { email?: unknown; password?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!isSuperAdminEmail(email) || password.length < 1 || password.length > 128) return Response.json({ error: "Sign-in failed. Check your details and try again." }, { status: 401 });

  const env = getCloudflareEnv();
  const credential = await env.DB.prepare(
    `SELECT c.user_id, c.password_hash, c.token_version, c.failed_attempts, c.locked_until, u.banned
     FROM platform_admin_credentials c INNER JOIN "user" u ON u.id = c.user_id
     WHERE lower(c.email) = ? LIMIT 1`,
  ).bind(email).first<{ user_id: string; password_hash: string; token_version: number; failed_attempts: number; locked_until: number | null; banned: number }>();
  if (!credential || credential.banned || (credential.locked_until && credential.locked_until > Date.now())) {
    return Response.json({ error: "Sign-in failed. Check your details and try again." }, { status: 401 });
  }

  const valid = await verifyPassword({ hash: credential.password_hash, password }).catch(() => false);
  if (!valid) {
    const attempts = credential.failed_attempts + 1;
    const lockedUntil = attempts >= 5 ? Date.now() + 15 * 60 * 1000 : null;
    await env.DB.prepare("UPDATE platform_admin_credentials SET failed_attempts = ?, locked_until = ? WHERE user_id = ?")
      .bind(lockedUntil ? 0 : attempts, lockedUntil, credential.user_id).run();
    return Response.json({ error: "Sign-in failed. Check your details and try again." }, { status: 401 });
  }

  await env.DB.prepare("UPDATE platform_admin_credentials SET failed_attempts = 0, locked_until = NULL WHERE user_id = ?").bind(credential.user_id).run();
  const secret = getAuthSecret(env);
  const token = await signPlatformAdminSession(secret, { userId: credential.user_id, email, tokenVersion: credential.token_version });
  return Response.json({ success: true }, { headers: { "Cache-Control": "no-store", "Set-Cookie": platformAdminCookie(token) } });
}
