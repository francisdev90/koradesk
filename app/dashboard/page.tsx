import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { getPlatformRole } from "@/lib/platform-admin";
import { isSuperAdminEmail } from "@/lib/admin-access";
import { getPlatformOwnerSession } from "@/lib/platform-admin-auth";

export const runtime = "edge";

export default async function DashboardRouter() {
  const env = getCloudflareEnv();
  const auth = createAuth(env);
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) redirect("/sign-in");

  const platformOwner = isSuperAdminEmail(session.user.email);
  if (platformOwner && !await getPlatformOwnerSession(env.DB, requestHeaders, env.AUTH_SECRET)) redirect("/platform-admin/enter");
  if (!platformOwner && await getPlatformRole(env.DB, session.user.email)) redirect("/platform-admin");

  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, requestHeaders);
  if (!organization) redirect(platformOwner ? "/dashboard/admin-workspaces" : "/sign-up");

  redirect(`/dashboard/${organization.sector}`);
}
