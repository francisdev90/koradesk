import { hashPassword, verifyPassword } from "better-auth/crypto";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { getAuthSecret, getPlatformOwnerSession, platformAdminCookie, signPlatformAdminSession } from "@/lib/platform-admin-auth";

export const runtime = "edge";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const env = getCloudflareEnv();
  const owner = await getPlatformOwnerSession(env.DB, request.headers, getAuthSecret(env));
  if (!owner) return Response.json({ error: "Sign in to the platform admin console." }, { status: 401 });
  const body = await request.json().catch(() => null) as { currentPassword?: unknown; newPassword?: unknown } | null;
  const currentPassword = typeof body?.currentPassword === "string" ? body.currentPassword : "";
  const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
  if (newPassword.length < 8 || newPassword.length > 128) return Response.json({ error: "The admin password must be 8 to 128 characters." }, { status: 400 });
  const credential = await env.DB.prepare("SELECT password_hash, token_version FROM platform_admin_credentials WHERE user_id = ? LIMIT 1")
    .bind(owner.userId).first<{ password_hash: string; token_version: number }>();
  if (!credential || !await verifyPassword({ hash: credential.password_hash, password: currentPassword }).catch(() => false)) {
    return Response.json({ error: "The current admin password is incorrect." }, { status: 403 });
  }
  const passwordHash = await hashPassword(newPassword);
  const tokenVersion = credential.token_version + 1;
  await env.DB.batch([
    env.DB.prepare("UPDATE platform_admin_credentials SET password_hash = ?, token_version = ?, failed_attempts = 0, locked_until = NULL, updated_at = ? WHERE user_id = ?")
      .bind(passwordHash, tokenVersion, Date.now(), owner.userId),
    env.DB.prepare("INSERT INTO platform_audit_log (id, actor_user_id, action, target_type, target_id, details, created_at) VALUES (?, ?, 'change_admin_password', 'platform_admin', ?, '{}', ?)")
      .bind(crypto.randomUUID(), owner.userId, owner.email, Date.now()),
  ]);
  const token = await signPlatformAdminSession(getAuthSecret(env), { userId: owner.userId, email: owner.email, tokenVersion });
  return Response.json({ success: true }, { headers: { "Cache-Control": "no-store", "Set-Cookie": platformAdminCookie(token) } });
}
