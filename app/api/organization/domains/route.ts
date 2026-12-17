import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

async function access(request: Request) {
  const env = getCloudflareEnv();
  const session = await createAuth(env).api.getSession({ headers: request.headers });
  if (!session) return { response: Response.json({ error: "Sign in to manage domains." }, { status: 401 }) } as const;
  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, request.headers);
  if (!organization) return { response: Response.json({ error: "Choose an organization workspace." }, { status: 403 }) } as const;
  if (organization.role === "member") return { response: Response.json({ error: "Only organization owners and admins can manage domains." }, { status: 403 }) } as const;
  return { env, organization } as const;
}

export async function GET(request: Request) {
  const result = await access(request);
  if ("response" in result) return result.response;
  const { results } = await result.env.DB.prepare(
    "SELECT id, domain, verification_token, verified_at, created_at FROM organization_domains WHERE organization_id = ? ORDER BY created_at DESC",
  ).bind(result.organization.id).all();
  return Response.json({ domains: results }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const result = await access(request);
  if ("response" in result) return result.response;
  let body: { domain?: unknown };
  try { body = await request.json() as { domain?: unknown }; }
  catch { return Response.json({ error: "Enter a domain name." }, { status: 400 }); }
  const domain = typeof body.domain === "string" ? body.domain.trim().toLowerCase().replace(/\.$/, "") : "";
  if (domain.length > 253 || !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain)) {
    return Response.json({ error: "Enter a domain such as example.com without https:// or a path." }, { status: 400 });
  }
  if (domain === "invlyra.com" || domain.endsWith(".invlyra.com")) return Response.json({ error: "This Invlyra domain is already managed by the platform." }, { status: 400 });
  const id = crypto.randomUUID();
  const token = `invlyra-verify=${crypto.randomUUID().replaceAll("-", "")}`;
  try {
    await result.env.DB.prepare(
      "INSERT INTO organization_domains (id, organization_id, domain, verification_token, created_at) VALUES (?, ?, ?, ?, ?)",
    ).bind(id, result.organization.id, domain, token, Date.now()).run();
  } catch {
    return Response.json({ error: "That domain is already listed in an Invlyra workspace." }, { status: 409 });
  }
  return Response.json({ domain: { id, domain, verification_token: token, verified_at: null, created_at: Date.now() } }, { status: 201, headers: { "Cache-Control": "private, no-store" } });
}

export async function DELETE(request: Request) {
  const result = await access(request);
  if ("response" in result) return result.response;
  let body: { id?: unknown };
  try { body = await request.json() as { id?: unknown }; }
  catch { return Response.json({ error: "Choose a domain to remove." }, { status: 400 }); }
  const id = typeof body.id === "string" ? body.id.slice(0, 80) : "";
  const deleted = await result.env.DB.prepare("DELETE FROM organization_domains WHERE id = ? AND organization_id = ?")
    .bind(id, result.organization.id).run();
  if (!deleted.meta.changes) return Response.json({ error: "That domain was not found in this workspace." }, { status: 404 });
  return Response.json({ deleted: true });
}
