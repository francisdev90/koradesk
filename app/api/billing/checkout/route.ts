import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

export async function POST(request: Request) {
  const env = getCloudflareEnv();
  const key = env.PAYSTACK_SECRET_KEY;
  if (!key || !/^(sk|rk)_(test|live)_/.test(key)) return Response.json({ error: "Estate Growth checkout is not configured yet." }, { status: 503 });
  const session = await createAuth(env).api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "Sign in to continue." }, { status: 401 });
  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, request.headers);
  if (!organization || organization.sector !== "estate") return Response.json({ error: "Choose an Estate organization to continue." }, { status: 403 });
  if (organization.role === "member") return Response.json({ error: "Only an owner or admin can change the plan." }, { status: 403 });
  const body = await request.json().catch(() => null) as { cycle?: unknown } | null;
  if (body?.cycle !== "monthly" && body?.cycle !== "yearly") return Response.json({ error: "Choose monthly or yearly billing." }, { status: 400 });
  if (organization.plan === "growth") return Response.json({ error: "This organization already has the Growth plan." }, { status: 409 });

  const cycle = body.cycle;
  const now = Date.now();
  const pendingPayment = await env.DB.prepare(
    "SELECT id FROM billing_transactions WHERE user_id = ? AND status = 'pending' AND created_at > ? LIMIT 1",
  ).bind(session.user.id, now - 30 * 60 * 1000).first<{ id: string }>();
  if (pendingPayment) return Response.json({ error: "Finish or wait for your existing Paystack checkout before starting another." }, { status: 409 });
  const priorPayment = await env.DB.prepare("SELECT user_id FROM annual_offer_accounts WHERE user_id = ? LIMIT 1")
    .bind(session.user.id).first<{ user_id: string }>();
  const pricingKey = cycle === "monthly" ? "monthly_standard" : priorPayment ? "yearly_standard" : "yearly_intro";
  const amount = pricingKey === "monthly_standard" ? 1_500_000 : pricingKey === "yearly_intro" ? 15_000_000 : 18_000_000;
  let plan = await env.DB.prepare("SELECT plan_code, amount_kobo FROM paystack_plan_catalog WHERE pricing_key = ? LIMIT 1")
    .bind(pricingKey).first<{ plan_code: string; amount_kobo: number }>();
  if (!plan || plan.amount_kobo !== amount) {
    const planResponse = await fetch("https://api.paystack.co/plan", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ name: `Invlyra Estate Growth ${pricingKey}`, amount, interval: cycle === "monthly" ? "monthly" : "annually", currency: "NGN", ...(pricingKey === "yearly_intro" ? { invoice_limit: 1 } : {}) }),
    });
    const planResult = await planResponse.json() as { status?: boolean; message?: string; data?: { plan_code?: string } };
    if (!planResponse.ok || !planResult.status || !planResult.data?.plan_code) {
      return Response.json({ error: planResult.message || "Paystack could not set up card billing. Check the key's Plans permission." }, { status: 502 });
    }
    plan = { plan_code: planResult.data.plan_code, amount_kobo: amount };
    await env.DB.prepare("INSERT INTO paystack_plan_catalog (pricing_key, billing_cycle, plan_code, amount_kobo, created_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(pricing_key) DO UPDATE SET plan_code = excluded.plan_code, amount_kobo = excluded.amount_kobo")
      .bind(pricingKey, cycle, plan.plan_code, amount, now).run();
  }
  const reference = `invlyra_estate_${crypto.randomUUID().replaceAll("-", "")}`;
  const id = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO billing_transactions (id, organization_id, user_id, reference, amount_kobo, currency, billing_cycle, pricing_key, status, created_at)
     VALUES (?, ?, ?, ?, ?, 'NGN', ?, ?, 'pending', ?)`,
  ).bind(id, organization.id, session.user.id, reference, amount, cycle, pricingKey, now).run();

  const origin = new URL(request.url).origin;
  const response = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: session.user.email,
      amount,
      currency: "NGN",
      reference,
      callback_url: `${origin}/api/billing/paystack/callback`,
      plan: plan.plan_code,
      channels: ["card"],
      metadata: { organization_id: organization.id, billing_transaction_id: id, product: "estate_growth", cycle, pricing_key: pricingKey, first_year_domain_credit: pricingKey === "yearly_intro" },
    }),
  });
  const result = await response.json() as { status?: boolean; message?: string; data?: { authorization_url?: string } };
  const checkoutUrl = result.data?.authorization_url;
  if (!response.ok || !result.status || !checkoutUrl) {
    await env.DB.prepare("UPDATE billing_transactions SET status = 'failed' WHERE id = ? AND status = 'pending'").bind(id).run();
    return Response.json({ error: result.message || "Paystack could not start checkout." }, { status: 502 });
  }
  await env.DB.prepare("UPDATE billing_transactions SET authorization_url = ? WHERE id = ?").bind(checkoutUrl, id).run();
  return Response.json({ authorizationUrl: checkoutUrl });
}
