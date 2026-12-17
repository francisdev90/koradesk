import { createAuth } from "@/lib/auth";
import { selectedOrganizationCookie } from "@/lib/organization-access";
import { hashInvitationToken } from "@/lib/organization-invites";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

async function findInvitation(token: string) {
  if (!/^[a-f0-9]{64}$/i.test(token)) return null;
  const env = getCloudflareEnv();
  const tokenHash = await hashInvitationToken(token);
  const invitation = await env.DB.prepare(
    `SELECT i.id, i.organization_id, i.email, i.role, i.expires_at, i.accepted_at, i.revoked_at,
            o.name AS organization_name, o.sector
     FROM organization_invitations i
     INNER JOIN organizations o ON o.id = i.organization_id
     WHERE i.token_hash = ? AND o.suspended_at IS NULL LIMIT 1`,
  ).bind(tokenHash).first<{
    id: string; organization_id: string; email: string; role: "admin" | "member";
    expires_at: number; accepted_at: number | null; revoked_at: number | null;
    organization_name: string; sector: string;
  }>();
  if (!invitation || invitation.revoked_at || invitation.expires_at <= Date.now()) return null;
  return { env, invitation };
}

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const result = await findInvitation(token);
  if (!result) return Response.json({ error: "This invitation is invalid, expired, or revoked." }, { status: 404 });
  return Response.json({
    invitation: {
      email: result.invitation.email,
      role: result.invitation.role,
      organizationName: result.invitation.organization_name,
      sector: result.invitation.sector,
      expiresAt: result.invitation.expires_at,
      alreadyAccepted: Boolean(result.invitation.accepted_at),
    },
  }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const result = await findInvitation(token);
  if (!result) return Response.json({ error: "This invitation is invalid, expired, or revoked." }, { status: 404 });

  const auth = createAuth(result.env);
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "Sign in with the invited email to join this organization." }, { status: 401 });
  if (session.user.email.trim().toLowerCase() !== result.invitation.email.trim().toLowerCase()) {
    return Response.json({ error: `This invitation was sent to ${result.invitation.email}. Sign in with that email to accept it.` }, { status: 403 });
  }

  const existing = await result.env.DB.prepare(
    "SELECT user_id FROM memberships WHERE user_id = ? AND organization_id = ? LIMIT 1",
  ).bind(session.user.id, result.invitation.organization_id).first<{ user_id: string }>();
  if (result.invitation.accepted_at && !existing) {
    return Response.json({ error: "This invitation has already been accepted." }, { status: 409 });
  }

  if (!existing) {
    await result.env.DB.prepare(
      `INSERT INTO memberships (user_id, organization_id, role, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(user_id, organization_id) DO NOTHING`,
    ).bind(session.user.id, result.invitation.organization_id, result.invitation.role, Date.now()).run();
  }
  if (!result.invitation.accepted_at) {
    await result.env.DB.prepare(
      `UPDATE organization_invitations SET accepted_at = ?
       WHERE id = ? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > ?`,
    ).bind(Date.now(), result.invitation.id, Date.now()).run();
  }

  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return Response.json({ success: true, sector: result.invitation.sector }, {
    headers: {
      "Cache-Control": "private, no-store",
      "Set-Cookie": `${selectedOrganizationCookie}=${result.invitation.organization_id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${secure}`,
    },
  });
}
