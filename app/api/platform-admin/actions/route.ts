import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { isSuperAdminEmail } from "@/lib/admin-access";
import { getAuthSecret, getPlatformOwnerSession } from "@/lib/platform-admin-auth";

export const runtime = "edge";

async function audit(db: D1Database, actorId: string, action: string, targetType: string, targetId: string, details: Record<string, unknown>) {
  await db.prepare(
    "INSERT INTO platform_audit_log (id, actor_user_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)",
  ).bind(crypto.randomUUID(), actorId, action, targetType, targetId, JSON.stringify(details), Date.now()).run();
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const env = getCloudflareEnv();
  const owner = await getPlatformOwnerSession(env.DB, request.headers, getAuthSecret(env));
  if (!owner) return Response.json({ error: "Sign in to the platform admin console." }, { status: 401 });
  if (!isSuperAdminEmail(owner.email)) return Response.json({ error: "Platform owner access is required." }, { status: 403 });

  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const action = typeof body?.action === "string" ? body.action : "";
  if (!body) return Response.json({ error: "Invalid admin action." }, { status: 400 });
  const id = typeof body.id === "string" ? body.id : "";
  const confirm = typeof body.confirm === "string" ? body.confirm : "";
  const reason = typeof body.reason === "string" ? body.reason.trim().slice(0, 240) : "";

  if (["suspend_user", "restore_user", "delete_user"].includes(action)) {
    if (!id || id === owner.userId) return Response.json({ error: "This account cannot be changed." }, { status: 400 });
    const target = await env.DB.prepare('SELECT id, email FROM "user" WHERE id = ? LIMIT 1').bind(id).first<{ id: string; email: string }>();
    if (!target) return Response.json({ error: "User account not found." }, { status: 404 });
    if (isSuperAdminEmail(target.email)) return Response.json({ error: "The platform owner account is protected." }, { status: 403 });
    if (action === "suspend_user") {
      if (!reason) return Response.json({ error: "Add a reason for suspending this account." }, { status: 400 });
      const now = Date.now();
      await env.DB.batch([
        env.DB.prepare('UPDATE "user" SET banned = 1, banReason = ?, banExpires = NULL, updatedAt = ? WHERE id = ?').bind(reason, now, id),
        env.DB.prepare('DELETE FROM "session" WHERE userId = ?').bind(id),
        env.DB.prepare("UPDATE platform_staff SET revoked_at = ? WHERE email = ? COLLATE NOCASE AND revoked_at IS NULL").bind(now, target.email),
        env.DB.prepare("INSERT INTO platform_audit_log (id, actor_user_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, 'user', ?, ?, ?)").bind(crypto.randomUUID(), owner.userId, action, id, JSON.stringify({ email: target.email, reason }), now),
      ]);
    } else if (action === "restore_user") {
      const now = Date.now();
      await env.DB.batch([
        env.DB.prepare('UPDATE "user" SET banned = 0, banReason = NULL, banExpires = NULL, updatedAt = ? WHERE id = ?').bind(now, id),
        env.DB.prepare("INSERT INTO platform_audit_log (id, actor_user_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, 'user', ?, ?, ?)").bind(crypto.randomUUID(), owner.userId, action, id, JSON.stringify({ email: target.email }), now),
      ]);
    } else {
      if (confirm !== target.email) return Response.json({ error: "Enter the account email exactly to confirm permanent deletion." }, { status: 400 });
      const owned = await env.DB.prepare("SELECT COUNT(*) AS count FROM organizations WHERE owner_id = ?").bind(id).first<{ count: number }>();
      if ((owned?.count || 0) > 0) return Response.json({ error: "Transfer or delete this user's organizations before deleting the account." }, { status: 409 });
      const now = Date.now();
      await env.DB.batch([
        env.DB.prepare("UPDATE platform_staff SET revoked_at = ? WHERE email = ? COLLATE NOCASE AND revoked_at IS NULL").bind(now, target.email),
        env.DB.prepare('DELETE FROM "user" WHERE id = ?').bind(id),
        env.DB.prepare("INSERT INTO platform_audit_log (id, actor_user_id, action, target_type, target_id, details, created_at) VALUES (?, ?, ?, 'user', ?, ?, ?)").bind(crypto.randomUUID(), owner.userId, action, id, JSON.stringify({ email: target.email }), now),
      ]);
    }
    return Response.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  }

  if (action.startsWith("organization_")) {
    if (!id) return Response.json({ error: "Choose an organization." }, { status: 400 });
    const org = await env.DB.prepare("SELECT id, name, owner_id FROM organizations WHERE id = ? LIMIT 1").bind(id).first<{ id: string; name: string; owner_id: string }>();
    if (!org) return Response.json({ error: "Organization not found." }, { status: 404 });

    if (action === "organization_suspend") {
      if (!reason) return Response.json({ error: "Add a reason for suspending this organization." }, { status: 400 });
      await env.DB.prepare("UPDATE organizations SET suspended_at = ?, suspension_reason = ? WHERE id = ?").bind(Date.now(), reason, id).run();
      await audit(env.DB, owner.userId, action, "organization", id, { name: org.name, reason });
    } else if (action === "organization_restore") {
      await env.DB.prepare("UPDATE organizations SET suspended_at = NULL, suspension_reason = NULL WHERE id = ?").bind(id).run();
      await audit(env.DB, owner.userId, action, "organization", id, { name: org.name });
    } else if (action === "organization_delete") {
      if (confirm !== org.name) return Response.json({ error: "Enter the organization name exactly to confirm permanent deletion." }, { status: 400 });
      await audit(env.DB, owner.userId, action, "organization", id, { name: org.name });
      await env.DB.prepare("DELETE FROM organizations WHERE id = ?").bind(id).run();
    } else if (action === "organization_plan") {
      const plan = body.plan;
      if (plan !== "free" && plan !== "growth") return Response.json({ error: "Choose a valid plan tier." }, { status: 400 });
      await env.DB.prepare("UPDATE organizations SET plan = ? WHERE id = ?").bind(plan, id).run();
      await audit(env.DB, owner.userId, action, "organization", id, { name: org.name, plan });
    } else if (action === "organization_grant") {
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const role = body.role === "admin" ? "admin" : body.role === "member" ? "member" : "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !role) return Response.json({ error: "Enter a valid email and organization role." }, { status: 400 });
      const user = await env.DB.prepare('SELECT id FROM "user" WHERE lower(email) = ? LIMIT 1').bind(email).first<{ id: string }>();
      if (!user) return Response.json({ error: "That person must create an Invlyra account first." }, { status: 404 });
      await env.DB.prepare("INSERT INTO memberships (user_id, organization_id, role, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, organization_id) DO NOTHING").bind(user.id, id, role, Date.now()).run();
      await audit(env.DB, owner.userId, action, "organization", id, { name: org.name, email, role });
    } else if (action === "organization_transfer") {
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      const user = await env.DB.prepare('SELECT id FROM "user" WHERE lower(email) = ? LIMIT 1').bind(email).first<{ id: string }>();
      if (!user) return Response.json({ error: "The new owner must have an Invlyra account." }, { status: 404 });
      const member = await env.DB.prepare("SELECT role FROM memberships WHERE user_id = ? AND organization_id = ? LIMIT 1").bind(user.id, id).first<{ role: string }>();
      if (!member) return Response.json({ error: "Add the new owner to this organization first." }, { status: 409 });
      await env.DB.batch([
        env.DB.prepare("UPDATE memberships SET role = 'admin' WHERE organization_id = ? AND role = 'owner'").bind(id),
        env.DB.prepare("UPDATE memberships SET role = 'owner' WHERE user_id = ? AND organization_id = ?").bind(user.id, id),
        env.DB.prepare("UPDATE organizations SET owner_id = ? WHERE id = ?").bind(user.id, id),
      ]);
      await audit(env.DB, owner.userId, action, "organization", id, { name: org.name, newOwnerEmail: email });
    } else {
      return Response.json({ error: "Unsupported organization action." }, { status: 400 });
    }
    return Response.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  }

  return Response.json({ error: `Unsupported action: ${action}.` }, { status: 400 });
}
