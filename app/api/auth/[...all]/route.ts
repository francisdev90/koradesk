import { createAuth } from "@/lib/auth";
import { isSuperAdminEmail } from "@/lib/admin-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { getOrganizationSiteForHost } from "@/lib/organization-sites";

export const runtime = "edge";

async function handleAuthRequest(request: Request) {
  const env = getCloudflareEnv();
  const url = new URL(request.url);
  if (request.method === "POST" && url.pathname.endsWith("/sign-up/email")) {
    const signup = await request.clone().json().catch(() => null) as { email?: unknown; organizationName?: unknown; sector?: unknown } | null;
    const email = typeof signup?.email === "string" ? signup.email.trim().toLowerCase() : "";
    if (signup?.sector !== "estate" && !isSuperAdminEmail(email)) {
      const organizationName = typeof signup?.organizationName === "string" ? signup.organizationName.trim() : "";
      const sector = typeof signup?.sector === "string" ? signup.sector : "";
      const invitation = email && organizationName && sector
        ? await env.DB.prepare(
            `SELECT i.id FROM organization_invitations i
             INNER JOIN organizations o ON o.id = i.organization_id
             WHERE lower(i.email) = ? AND o.name = ? AND o.sector = ? AND o.suspended_at IS NULL
               AND i.accepted_at IS NULL AND i.revoked_at IS NULL AND i.expires_at > ?
             LIMIT 1`,
          ).bind(email, organizationName, sector, Date.now()).first<{ id: string }>()
        : null;
      if (!invitation) {
        return Response.json({ message: "Estate is the only workspace open for new organizations. Other sectors are in progress." }, { status: 403 });
      }
    }
    if (request.headers.get("x-invlyra-terms-accepted") !== "true") {
      return Response.json({ message: "Accept the Terms of Service and Privacy Policy before creating an account." }, { status: 400 });
    }
    if (!env.TURNSTILE_SECRET_KEY) {
      return Response.json({ message: "Account creation is temporarily unavailable." }, { status: 503 });
    }
    const token = request.headers.get("x-turnstile-token");
    if (!token) return Response.json({ message: "Please complete the security check." }, { status: 400 });

    const verification = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token });
    const ip = request.headers.get("CF-Connecting-IP");
    if (ip) verification.set("remoteip", ip);
    const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: verification,
    });
    if (!result.ok) return Response.json({ message: "Security verification failed. Please try again." }, { status: 400 });
    const validation = await result.json() as { success?: boolean; hostname?: string };
    if (!validation.success || !["invlyra.com", "www.invlyra.com"].includes(validation.hostname ?? "")) {
      return Response.json({ message: "Security verification failed. Please try again." }, { status: 400 });
    }
  }
  const tenant = await getOrganizationSiteForHost(env.DB, url.hostname);
  const baseUrl = tenant ? `${url.protocol}//${url.host}` : undefined;
  return createAuth(env, baseUrl).handler(request);
}

export const GET = handleAuthRequest;
export const POST = handleAuthRequest;
export const PUT = handleAuthRequest;
export const PATCH = handleAuthRequest;
export const DELETE = handleAuthRequest;
