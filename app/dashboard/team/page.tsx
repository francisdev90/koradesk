import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser, getOrganizationsForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import OrganizationTeamManager from "../../components/OrganizationTeamManager";

export const runtime = "edge";

export default async function OrganizationTeamPage() {
  const env = getCloudflareEnv();
  const auth = createAuth(env);
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) redirect("/sign-in");

  const [organization, organizations] = await Promise.all([
    getCurrentOrganizationForUser(env.DB, session.user.id, requestHeaders),
      getOrganizationsForUser(env.DB, session.user.id, requestHeaders),
  ]);
  if (!organization) redirect("/sign-up");

  const [members, invitations] = await Promise.all([
    env.DB.prepare(
      `SELECT u.id, u.name, u.email, m.role, m.created_at
       FROM memberships m INNER JOIN "user" u ON u.id = m.user_id
       WHERE m.organization_id = ?
       ORDER BY CASE m.role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, u.name`,
    ).bind(organization.id).all<{ id: string; name: string; email: string; role: string; created_at: number }>(),
    env.DB.prepare(
      `SELECT id, email, role, expires_at, created_at
       FROM organization_invitations
       WHERE organization_id = ? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > ?
       ORDER BY created_at DESC`,
    ).bind(organization.id, Date.now()).all<{ id: string; email: string; role: string; expires_at: number; created_at: number }>(),
  ]);

  return <OrganizationTeamManager organizationName={organization.name} organizationId={organization.id} organizations={organizations} organizationRole={organization.role} plan={organization.plan} initialMembers={members.results} initialInvitations={invitations.results} />;
}
