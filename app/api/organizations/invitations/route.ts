import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { hashInvitationToken } from "@/lib/organization-invites";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

async function getContext(request: Request) {
  const env = getCloudflareEnv();
  const auth = createAuth(env);
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return { response: Response.json({ error: "Sign in to manage organization access." }, { status: 401 }) } as const;
  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, request.headers);
  if (!organization) return { response: Response.json({ error: "No organization workspace is available." }, { status: 404 }) } as const;
  return { env, session, organization } as const;
}

export async function GET(request: Request) {
  const context = await getContext(request);
  if ("response" in context) return context.response;

  const [members, invitations] = await Promise.all([
    context.env.DB.prepare(
      `SELECT u.id, u.name, u.email, m.role, m.created_at
       FROM memberships m INNER JOIN "user" u ON u.id = m.user_id
       WHERE m.organization_id = ?
       ORDER BY CASE m.role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, u.name`,
    ).bind(context.organization.id).all<{ id: string; name: string; email: string; role: string; created_at: number }>(),
    context.env.DB.prepare(
      `SELECT id, email, role, expires_at, created_at
       FROM organization_invitations
       WHERE organization_id = ? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > ?
       ORDER BY created_at DESC`,
    ).bind(context.organization.id, Date.now()).all<{ id: string; email: string; role: string; expires_at: number; created_at: number }>(),
  ]);

  return Response.json({
    organization: { id: context.organization.id, name: context.organization.name, role: context.organization.role },
    canManage: context.organization.role !== "member",
    members: members.results,
    invitations: invitations.results,
  }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "The invitation could not be created." }, { status: 403 });
  }
  const context = await getContext(request);
  if ("response" in context) return context.response;
  if (context.organization.role === "member") return Response.json({ error: "Only organization admins can invite members." }, { status: 403 });

  let body: { email?: unknown; role?: unknown };
  try {
    body = await request.json() as { email?: unknown; role?: unknown };
  } catch {
    return Response.json({ error: "Enter an email address and try again." }, { status: 400 });
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const role = body.role === "admin" ? "admin" : body.role === "member" ? "member" : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !role) {
    return Response.json({ error: "Enter a valid email and access role." }, { status: 400 });
  }
  if (role === "admin" && context.organization.role !== "owner") {
    return Response.json({ error: "Only the organization owner can invite another admin." }, { status: 403 });
  }
  if (role === "admin" && context.organization.sector === "estate") {
    const managerLimit = context.organization.plan === "growth" ? 5 : 2;
    const managers = await context.env.DB.prepare(
      `SELECT
         (SELECT COUNT(*) FROM memberships WHERE organization_id = ? AND role IN ('owner', 'admin')) +
         (SELECT COUNT(*) FROM organization_invitations
          WHERE organization_id = ? AND role = 'admin' AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > ?) AS count`,
    ).bind(context.organization.id, context.organization.id, Date.now()).first<{ count: number }>();
    if ((managers?.count || 0) >= managerLimit) {
      return Response.json({ error: context.organization.plan === "growth"
        ? "Your Growth plan allows up to 5 managers."
        : "Your Free plan includes 2 managers. Growth supports up to 5 at ₦15,000 monthly, or ₦150,000 for the account's first annual year then ₦180,000 yearly." }, { status: 403 });
    }
  }

  const existingMember = await context.env.DB.prepare(
    `SELECT m.user_id FROM memberships m INNER JOIN "user" u ON u.id = m.user_id
     WHERE m.organization_id = ? AND lower(u.email) = ? LIMIT 1`,
  ).bind(context.organization.id, email).first<{ user_id: string }>();
  if (existingMember) return Response.json({ error: "That email already belongs to this organization." }, { status: 409 });

  const activeInvite = await context.env.DB.prepare(
    `SELECT id FROM organization_invitations
     WHERE organization_id = ? AND email = ? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > ? LIMIT 1`,
  ).bind(context.organization.id, email, Date.now()).first<{ id: string }>();
  if (activeInvite) return Response.json({ error: "An active invitation already exists for that email." }, { status: 409 });

  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join("");
  const tokenHash = await hashInvitationToken(token);
  const now = Date.now();
  const id = crypto.randomUUID();
  const expiresAt = now + 7 * 24 * 60 * 60 * 1000;
  await context.env.DB.prepare(
    `INSERT INTO organization_invitations
       (id, organization_id, email, role, token_hash, invited_by, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(id, context.organization.id, email, role, tokenHash, context.session.user.id, expiresAt, now).run();

  return Response.json({
    invitation: { id, email, role, expires_at: expiresAt, created_at: now, url: new URL(`/join/${token}`, request.url).toString() },
  }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "The invitation could not be revoked." }, { status: 403 });
  }
  const context = await getContext(request);
  if ("response" in context) return context.response;
  if (context.organization.role === "member") return Response.json({ error: "Only organization admins can revoke invitations." }, { status: 403 });

  let body: { id?: unknown };
  try {
    body = await request.json() as { id?: unknown };
  } catch {
    return Response.json({ error: "Choose an invitation and try again." }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id.slice(0, 80) : "";
  const result = await context.env.DB.prepare(
    `UPDATE organization_invitations SET revoked_at = ?
     WHERE id = ? AND organization_id = ? AND accepted_at IS NULL AND revoked_at IS NULL`,
  ).bind(Date.now(), id, context.organization.id).run();
  if (!result.meta.changes) return Response.json({ error: "That pending invitation could not be found." }, { status: 404 });
  return Response.json({ success: true });
}
