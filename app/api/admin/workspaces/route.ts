import { createAuth } from "@/lib/auth";
import { createOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { isSuperAdminEmail } from "@/lib/admin-access";
import { sectorLabels, sectors, type Sector } from "@/lib/sectors";

export const runtime = "edge";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "The workspace could not be created." }, { status: 403 });
  }

  const env = getCloudflareEnv();
  const session = await createAuth(env).api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "Sign in to create a workspace." }, { status: 401 });
  if (!isSuperAdminEmail(session.user.email)) return Response.json({ error: "Admin access is required." }, { status: 403 });

  let body: { name?: unknown; sector?: unknown };
  try {
    body = await request.json() as { name?: unknown; sector?: unknown };
  } catch {
    return Response.json({ error: "Enter the workspace details and try again." }, { status: 400 });
  }
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  const sector = typeof body.sector === "string" ? body.sector : "";
  if (name.length < 2) return Response.json({ error: "Enter a workspace name with at least two characters." }, { status: 400 });
  if (!(sectors as readonly string[]).includes(sector)) return Response.json({ error: "Choose a valid sector." }, { status: 400 });

  const organizationId = await createOrganizationForUser(env.DB, {
    ownerUserId: session.user.id,
    ownerEmail: session.user.email,
    name,
    sector: sector as Sector,
    superAdmin: true,
  });
  return Response.json({
    success: true,
    organizationId,
    name,
    sector,
    sectorLabel: sectorLabels[sector as Sector],
    plan: "growth",
  }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
}
