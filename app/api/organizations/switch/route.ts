import { createAuth } from "@/lib/auth";
import { getOrganizationForUser, selectedOrganizationCookie } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "The organization could not be changed." }, { status: 403 });
  }

  const env = getCloudflareEnv();
  const auth = createAuth(env);
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "Sign in to switch organizations." }, { status: 401 });

  let body: { organizationId?: unknown };
  try {
    body = await request.json() as { organizationId?: unknown };
  } catch {
    return Response.json({ error: "Choose an organization and try again." }, { status: 400 });
  }

  const organizationId = typeof body.organizationId === "string" ? body.organizationId.trim() : "";
  if (!organizationId || organizationId.length > 80) {
    return Response.json({ error: "Choose a valid organization." }, { status: 400 });
  }

  const organization = await getOrganizationForUser(env.DB, session.user.id, organizationId);
  if (!organization) {
    return Response.json({ error: "You do not have access to that organization." }, { status: 403 });
  }

  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return Response.json({ success: true, sector: organization.sector }, {
    headers: {
      "Cache-Control": "private, no-store",
      "Set-Cookie": `${selectedOrganizationCookie}=${organization.id}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${secure}`,
    },
  });
}
