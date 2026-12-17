import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

async function getAccess(request: Request) {
  const env = getCloudflareEnv();
  const session = await createAuth(env).api.getSession({ headers: request.headers });
  if (!session) return { response: Response.json({ error: "Sign in to manage estate properties." }, { status: 401 }) } as const;
  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, request.headers);
  if (!organization || organization.sector !== "estate") {
    return { response: Response.json({ error: "This account does not have an estate workspace." }, { status: 403 }) } as const;
  }
  return { env, organization } as const;
}

export async function GET(request: Request) {
  const access = await getAccess(request);
  if ("response" in access) return access.response;
  const { results } = await access.env.DB.prepare(
    "SELECT id, name, address, created_at FROM estate_properties WHERE organization_id = ? ORDER BY created_at ASC",
  ).bind(access.organization.id).all<{ id: string; name: string; address: string | null; created_at: number }>();
  return Response.json({ properties: results }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json({ error: "The property could not be added." }, { status: 403 });
  }
  const access = await getAccess(request);
  if ("response" in access) return access.response;
  if (access.organization.role === "member") return Response.json({ error: "Only estate managers can add properties." }, { status: 403 });
  if (access.organization.plan !== "growth") {
    return Response.json({ error: "Your Free plan includes one property. Multiple properties are part of Estate Growth at ₦15,000 monthly, or ₦150,000 for the account's first annual year then ₦180,000 yearly." }, { status: 403 });
  }

  let body: { name?: unknown; address?: unknown };
  try {
    body = await request.json() as { name?: unknown; address?: unknown };
  } catch {
    return Response.json({ error: "Enter the property details and try again." }, { status: 400 });
  }
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  const address = typeof body.address === "string" ? body.address.trim().slice(0, 300) : "";
  if (name.length < 2) return Response.json({ error: "Enter a property name with at least two characters." }, { status: 400 });
  const duplicate = await access.env.DB.prepare(
    "SELECT id FROM estate_properties WHERE organization_id = ? AND lower(name) = lower(?) LIMIT 1",
  ).bind(access.organization.id, name).first<{ id: string }>();
  if (duplicate) return Response.json({ error: "A property with that name already exists in this estate." }, { status: 409 });

  const property = { id: crypto.randomUUID(), name, address: address || null, created_at: Date.now() };
  await access.env.DB.prepare(
    "INSERT INTO estate_properties (id, organization_id, name, address, created_at) VALUES (?, ?, ?, ?, ?)",
  ).bind(property.id, access.organization.id, property.name, property.address, property.created_at).run();
  return Response.json({ property }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
}
