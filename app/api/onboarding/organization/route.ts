import { createAuth, sectors } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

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

  if (!organizationName || !sector || !sectors.includes(sector as (typeof sectors)[number])) {
    return Response.json({ error: "Your organization details are incomplete. Please contact support." }, { status: 400 });
  }

  await env.DB.prepare(
    `INSERT INTO organization_profiles (id, owner_user_id, name, sector, created_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(owner_user_id) DO NOTHING`,
  ).bind(crypto.randomUUID(), session.user.id, organizationName, sector, Date.now()).run();

  return Response.json({ success: true });
}
