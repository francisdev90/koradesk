import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { isSuperAdminEmail } from "@/lib/admin-access";
import { getAuthSecret, getPlatformOwnerSession } from "@/lib/platform-admin-auth";

export const runtime = "edge";
const roles = ["analyst", "support", "operations"] as const;

async function requireOwner(request: Request) {
  const env = getCloudflareEnv();
  const owner = await getPlatformOwnerSession(env.DB, request.headers, getAuthSecret(env));
  if (!owner) return { response: Response.json({ error: "Sign in to the platform admin console." }, { status: 401 }) };
  if (!isSuperAdminEmail(owner.email)) return { response: Response.json({ error: "Platform owner access is required." }, { status: 403 }) };
  return { env, owner };
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const context = await requireOwner(request);
  if (context.response) return context.response;
  const body = await request.json().catch(() => null) as { email?: unknown; role?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const role = typeof body?.role === "string" ? body.role : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return Response.json({ error: "Enter a valid staff email." }, { status: 400 });
  if (!(roles as readonly string[]).includes(role)) return Response.json({ error: "Choose a valid staff role." }, { status: 400 });
  if (isSuperAdminEmail(email)) return Response.json({ error: "The platform owner already has full access." }, { status: 400 });
  const existing = await context.env.DB.prepare('SELECT id FROM "user" WHERE lower(email) = ? LIMIT 1').bind(email).first<{ id: string }>();
  if (!existing) return Response.json({ error: "That person must create an Invlyra account before staff access can be granted." }, { status: 404 });

  const now = Date.now();
  await context.env.DB.batch([
    context.env.DB.prepare(
      `INSERT INTO platform_staff (email, role, added_by, created_at, revoked_at) VALUES (?, ?, ?, ?, NULL)
       ON CONFLICT(email) DO UPDATE SET role = excluded.role, added_by = excluded.added_by, created_at = excluded.created_at, revoked_at = NULL`,
    ).bind(email, role, context.owner.userId, now),
    context.env.DB.prepare(
      "INSERT INTO platform_audit_log (id, actor_user_id, action, target_type, target_id, details, created_at) VALUES (?, ?, 'grant_staff_access', 'staff', ?, ?, ?)",
    ).bind(crypto.randomUUID(), context.owner.userId, email, JSON.stringify({ role }), now),
  ]);
  return Response.json({ success: true }, { status: 201, headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const context = await requireOwner(request);
  if (context.response) return context.response;
  const body = await request.json().catch(() => null) as { email?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email || isSuperAdminEmail(email)) return Response.json({ error: "Choose a staff account to remove." }, { status: 400 });
  const now = Date.now();
  const result = await context.env.DB.batch([
    context.env.DB.prepare("UPDATE platform_staff SET revoked_at = ? WHERE email = ? COLLATE NOCASE AND revoked_at IS NULL").bind(now, email),
    context.env.DB.prepare(
      "INSERT INTO platform_audit_log (id, actor_user_id, action, target_type, target_id, details, created_at) VALUES (?, ?, 'revoke_staff_access', 'staff', ?, '{}', ?)",
    ).bind(crypto.randomUUID(), context.owner.userId, email, now),
  ]);
  return Response.json({ success: true, revoked: Number(result[0].meta.changes || 0) > 0 }, { headers: { "Cache-Control": "no-store" } });
}
