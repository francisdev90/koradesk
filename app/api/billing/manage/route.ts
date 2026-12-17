import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

export async function POST(request: Request) {
  const env = getCloudflareEnv();
  const key = env.PAYSTACK_SECRET_KEY;
  if (!key || !/^(sk|rk)_(test|live)_/.test(key)) return Response.json({ error: "Billing is not configured." }, { status: 503 });
  const session = await createAuth(env).api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "Sign in to manage billing." }, { status: 401 });
  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, request.headers);
  if (!organization || organization.sector !== "estate") return Response.json({ error: "Choose an Estate organization first." }, { status: 403 });
  if (organization.role === "member") return Response.json({ error: "Only an owner or admin can manage billing." }, { status: 403 });
  const subscription = await env.DB.prepare("SELECT subscription_code, renewal_subscription_code FROM organization_billing_subscriptions WHERE organization_id = ? LIMIT 1")
    .bind(organization.id).first<{ subscription_code: string | null; renewal_subscription_code: string | null }>();
  const subscriptionCode = subscription?.renewal_subscription_code || subscription?.subscription_code;
  if (!subscriptionCode) return Response.json({ error: "The Paystack subscription is still being linked. Refresh in a moment." }, { status: 409 });
  const response = await fetch(`https://api.paystack.co/subscription/${encodeURIComponent(subscriptionCode)}/manage/link`, { headers: { Authorization: `Bearer ${key}` } });
  const result = await response.json() as { status?: boolean; message?: string; data?: { link?: string } };
  if (!response.ok || !result.status || !result.data?.link) return Response.json({ error: result.message || "Paystack could not open subscription management." }, { status: 502 });
  return Response.json({ url: result.data.link });
}
