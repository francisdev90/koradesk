import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser, getOrganizationsForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { isSuperAdminEmail } from "@/lib/admin-access";
import AdminWorkspaceManager from "../../components/AdminWorkspaceManager";

export const runtime = "edge";

export default async function AdminWorkspacesPage() {
  const env = getCloudflareEnv();
  const session = await createAuth(env).api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");
  if (!isSuperAdminEmail(session.user.email)) redirect("/dashboard");

  const requestHeaders = await headers();
  const [organizations, currentOrganization] = await Promise.all([
    getOrganizationsForUser(env.DB, session.user.id),
    getCurrentOrganizationForUser(env.DB, session.user.id, requestHeaders),
  ]);
  return <AdminWorkspaceManager organizations={organizations} currentOrganizationId={currentOrganization?.id || ""} />;
}
