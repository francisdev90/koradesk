import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { getPlatformRole } from "@/lib/platform-admin";
import { isSuperAdminEmail } from "@/lib/admin-access";

export const runtime = "edge";

export default async function DashboardRouter() {
  const env = getCloudflareEnv();
  const auth = createAuth(env);
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) redirect("/sign-in");

  if (isSuperAdminEmail(session.user.email)) redirect("/platform-admin/enter");
  if (await getPlatformRole(env.DB, session.user.email)) redirect("/platform-admin");

  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, requestHeaders);
  if (!organization) redirect("/sign-up");

  redirect(`/dashboard/${organization.sector}`);
}
