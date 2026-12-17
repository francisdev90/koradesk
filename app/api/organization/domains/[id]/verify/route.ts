import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const env = getCloudflareEnv();
  const session = await createAuth(env).api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "Sign in to verify this domain." }, { status: 401 });
  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, request.headers);
  if (!organization || organization.role === "member") return Response.json({ error: "Only organization owners and admins can verify domains." }, { status: 403 });
  const { id } = await params;
  const domain = await env.DB.prepare("SELECT domain, verification_token, verified_at FROM organization_domains WHERE id = ? AND organization_id = ?")
    .bind(id, organization.id).first<{ domain: string; verification_token: string; verified_at: number | null }>();
  if (!domain) return Response.json({ error: "That domain is not in this workspace." }, { status: 404 });
  if (domain.verified_at) return Response.json({ verified: true, verifiedAt: domain.verified_at });

  const name = `_invlyra-verify.${domain.domain}`;
  let dns: { Answer?: Array<{ data: string }> };
  try {
    const response = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=TXT`, { headers: { Accept: "application/dns-json" } });
    if (!response.ok) throw new Error("DNS lookup failed.");
    dns = await response.json() as { Answer?: Array<{ data: string }> };
  } catch {
    return Response.json({ error: "We could not check DNS right now. Try again shortly." }, { status: 502 });
  }
  const found = (dns.Answer || []).some((answer) => answer.data.replaceAll('"', "").replaceAll(" ", "") === domain.verification_token);
  if (!found) return Response.json({ error: `The TXT record was not found yet. Add ${domain.verification_token} at _invlyra-verify.${domain.domain}, then try again.` }, { status: 422 });
  const verifiedAt = Date.now();
  await env.DB.prepare("UPDATE organization_domains SET verified_at = ? WHERE id = ? AND organization_id = ?")
    .bind(verifiedAt, id, organization.id).run();
  return Response.json({ verified: true, verifiedAt }, { headers: { "Cache-Control": "private, no-store" } });
}
