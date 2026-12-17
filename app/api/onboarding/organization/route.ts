import { createAuth, sectors } from "@/lib/auth";
import { createOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { isSuperAdminEmail } from "@/lib/admin-access";

export const runtime = "edge";

export async function POST(request: Request) {
  const env = getCloudflareEnv();
  const auth = createAuth(env);
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session) {
    return Response.json({ error: "Sign in to finish setting up your account." }, { status: 401 });
  }

  const user = session.user as typeof session.user & {
    organizationName?: string;
    sector?: string;
  };
  const organizationName = user.organizationName?.trim();
  const sector = user.sector;

  const superAdmin = isSuperAdminEmail(session.user.email);
  if (!organizationName || (!superAdmin && sector !== "estate") || !sectors.includes(sector as (typeof sectors)[number])) {
    return Response.json({ error: "Your organization details are incomplete. Please contact support." }, { status: 400 });
  }

  await createOrganizationForUser(env.DB, {
    ownerUserId: session.user.id,
    ownerEmail: session.user.email,
    name: organizationName,
    sector: sector as (typeof sectors)[number],
    superAdmin,
  });

  return Response.json({ success: true });
}
