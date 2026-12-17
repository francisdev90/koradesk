import { getCloudflareEnv } from "@/lib/cloudflare-context";

type BillingTransaction = { id: string; organization_id: string; user_id: string; reference: string; amount_kobo: number; currency: string; billing_cycle: "monthly" | "yearly"; pricing_key: string; status: string };

function addCycle(from: number, cycle: BillingTransaction["billing_cycle"]) {
  const date = new Date(from);
  const originalDay = date.getUTCDate();
  date.setUTCDate(1);
  if (cycle === "yearly") date.setUTCFullYear(date.getUTCFullYear() + 1);
  else date.setUTCMonth(date.getUTCMonth() + 1);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(originalDay, lastDay));
  return date.getTime();
}

export async function verifyAndApplyPaystackPayment(reference: string) {
  const env = getCloudflareEnv();
  const key = env.PAYSTACK_SECRET_KEY;
  if (!key || !/^(sk|rk)_(test|live)_/.test(key)) return { ok: false, error: "Billing is not configured." };
  const transaction = await env.DB.prepare(
    "SELECT id, organization_id, user_id, reference, amount_kobo, currency, billing_cycle, pricing_key, status FROM billing_transactions WHERE reference = ? LIMIT 1",
  ).bind(reference).first<BillingTransaction>();
  if (!transaction) return { ok: false, error: "Payment reference was not found." };
  if (transaction.status === "paid") return { ok: true, cycle: transaction.billing_cycle };

  const verification = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${key}` },
  });
  const result = await verification.json() as { status?: boolean; data?: { status?: string; amount?: number; requested_amount?: number; fees?: number | null; currency?: string; reference?: string; customer?: { customer_code?: string }; authorization?: { authorization_code?: string; reusable?: boolean }; subscription_code?: string; subscription?: { subscription_code?: string; status?: string; next_payment_date?: string } } };
  const data = result.data;
  const amountMatches = data?.requested_amount === transaction.amount_kobo
    ? Number.isSafeInteger(data.amount) && Number.isSafeInteger(data.fees) && data.amount === transaction.amount_kobo + (data.fees ?? -1)
    : data?.amount === transaction.amount_kobo;
  if (!verification.ok || !result.status || data?.status !== "success" || data.reference !== reference || !amountMatches || data.currency !== transaction.currency) {
    return { ok: false, error: "Paystack has not confirmed the expected payment." };
  }

  const now = Date.now();
  const expiresAt = addCycle(now, transaction.billing_cycle);
  const paymentUpdate = await env.DB.prepare("UPDATE billing_transactions SET status = 'paid', paid_at = ?, expires_at = ? WHERE id = ? AND status = 'pending'")
    .bind(now, expiresAt, transaction.id).run();
  if (!paymentUpdate.meta.changes) return { ok: true, cycle: transaction.billing_cycle };
  await env.DB.batch([
    env.DB.prepare("UPDATE organizations SET plan = 'growth', plan_expires_at = ? WHERE id = ?").bind(expiresAt, transaction.organization_id),
    env.DB.prepare("INSERT OR IGNORE INTO annual_offer_accounts (user_id, organization_id, billing_transaction_id, consumed_at) VALUES (?, ?, ?, ?)")
      .bind(transaction.user_id, transaction.organization_id, transaction.id, now),
  ]);
  if (transaction.pricing_key === "yearly_intro") await env.DB.prepare(
    `INSERT OR IGNORE INTO organization_domain_credits (id, organization_id, billing_transaction_id, eligible_extensions, status, created_at, expires_at)
     VALUES (?, ?, ?, '.com,.app,.site', 'available', ?, ?)`,
  ).bind(crypto.randomUUID(), transaction.organization_id, transaction.id, now, addCycle(now, "yearly")).run();

  const subscriptionCode = data.subscription_code || data.subscription?.subscription_code;
  const plan = await env.DB.prepare("SELECT plan_code FROM paystack_plan_catalog WHERE pricing_key = ? LIMIT 1")
    .bind(transaction.pricing_key).first<{ plan_code: string }>();
  const renewalAmount = transaction.billing_cycle === "monthly" ? 1_500_000 : 18_000_000;
  if (plan && data.customer?.customer_code) {
    await env.DB.prepare(
      `INSERT INTO organization_billing_subscriptions (organization_id, user_id, transaction_id, subscription_code, renewal_subscription_code, customer_code, plan_code, billing_cycle, pricing_key, amount_kobo, status, next_payment_date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NULL, ?, ?)
       ON CONFLICT(organization_id) DO UPDATE SET transaction_id = excluded.transaction_id, subscription_code = COALESCE(excluded.subscription_code, organization_billing_subscriptions.subscription_code), renewal_subscription_code = COALESCE(excluded.renewal_subscription_code, organization_billing_subscriptions.renewal_subscription_code), customer_code = excluded.customer_code, plan_code = excluded.plan_code, billing_cycle = excluded.billing_cycle, pricing_key = excluded.pricing_key, amount_kobo = excluded.amount_kobo, status = CASE WHEN organization_billing_subscriptions.status = 'non-renewing' THEN 'non-renewing' ELSE organization_billing_subscriptions.status END, updated_at = excluded.updated_at`,
    ).bind(transaction.organization_id, transaction.user_id, transaction.id, subscriptionCode || null, transaction.pricing_key === "yearly_intro" ? null : subscriptionCode || null, data.customer.customer_code, plan.plan_code, transaction.billing_cycle, transaction.pricing_key, renewalAmount, now, now).run();
    if (transaction.pricing_key === "yearly_intro") {
      const authorizationCode = data.authorization?.reusable ? data.authorization.authorization_code : undefined;
      const scheduledCode = authorizationCode ? await scheduleAnnualRenewal(data.customer.customer_code, authorizationCode, addCycle(now, "yearly")) : null;
      if (scheduledCode) await env.DB.prepare("UPDATE organization_billing_subscriptions SET renewal_subscription_code = ?, plan_code = ?, status = 'active', next_payment_date = ?, updated_at = ? WHERE organization_id = ?")
        .bind(scheduledCode.code, scheduledCode.planCode, new Date(addCycle(now, "yearly")).toISOString(), Date.now(), transaction.organization_id).run();
      else await env.DB.prepare("UPDATE organization_billing_subscriptions SET status = 'non-renewing', updated_at = ? WHERE organization_id = ?")
        .bind(Date.now(), transaction.organization_id).run();
    } else if (subscriptionCode) {
      await env.DB.prepare("UPDATE organization_billing_subscriptions SET status = 'active', next_payment_date = ?, updated_at = ? WHERE organization_id = ?")
        .bind(new Date(expiresAt).toISOString(), now, transaction.organization_id).run();
    }
  }
  return { ok: true, cycle: transaction.billing_cycle };
}

async function scheduleAnnualRenewal(customerCode: string, authorizationCode: string, startAt: number) {
  const env = getCloudflareEnv();
  const key = env.PAYSTACK_SECRET_KEY;
  if (!key) return null;
  let plan = await env.DB.prepare("SELECT plan_code FROM paystack_plan_catalog WHERE pricing_key = 'yearly_standard' LIMIT 1")
    .first<{ plan_code: string }>();
  if (!plan) {
    const response = await fetch("https://api.paystack.co/plan", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Invlyra Estate Growth yearly renewal", amount: 18_000_000, interval: "annually", currency: "NGN" }),
    });
    const result = await response.json() as { status?: boolean; data?: { plan_code?: string } };
    if (!response.ok || !result.status || !result.data?.plan_code) return null;
    plan = { plan_code: result.data.plan_code };
    await env.DB.prepare("INSERT OR IGNORE INTO paystack_plan_catalog (pricing_key, billing_cycle, plan_code, amount_kobo, created_at) VALUES ('yearly_standard', 'yearly', ?, 18000000, ?)")
      .bind(plan.plan_code, Date.now()).run();
  }
  const response = await fetch("https://api.paystack.co/subscription", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ customer: customerCode, plan: plan.plan_code, authorization: authorizationCode, start_date: new Date(startAt).toISOString() }),
  });
  const result = await response.json() as { status?: boolean; data?: { subscription_code?: string } };
  return response.ok && result.status && result.data?.subscription_code ? { code: result.data.subscription_code, planCode: plan.plan_code } : null;
}

export async function applyPaystackSubscriptionEvent(event: string, data: Record<string, unknown>) {
  const env = getCloudflareEnv();
  const rawPlan = data.plan as { plan_code?: string } | string | undefined;
  const planCode = typeof rawPlan === "string" ? rawPlan : rawPlan?.plan_code;
  const rawCustomer = data.customer as { customer_code?: string; email?: string } | string | undefined;
  const customerCode = typeof rawCustomer === "string" ? rawCustomer : rawCustomer?.customer_code;
  const email = typeof rawCustomer === "object" && rawCustomer ? rawCustomer.email : undefined;
  const rawSubscription = data.subscription as { subscription_code?: string } | string | undefined;
  const subscriptionCode = String(data.subscription_code ?? data.subscriptionCode ?? (typeof rawSubscription === "object" && rawSubscription ? rawSubscription.subscription_code : rawSubscription) ?? "");
  if (!subscriptionCode) return;

  const current = await env.DB.prepare("SELECT organization_id FROM organization_billing_subscriptions WHERE subscription_code = ? OR renewal_subscription_code = ? LIMIT 1")
    .bind(subscriptionCode, subscriptionCode).first<{ organization_id: string }>();
  if (!current && planCode && email) {
    const cycle = await env.DB.prepare("SELECT billing_cycle, pricing_key, amount_kobo FROM paystack_plan_catalog WHERE plan_code = ? LIMIT 1")
      .bind(planCode).first<{ billing_cycle: "monthly" | "yearly"; pricing_key: string; amount_kobo: number }>();
    if (!cycle) return;
    const transaction = await env.DB.prepare(
      `SELECT bt.id, bt.organization_id, bt.user_id FROM billing_transactions bt
       JOIN "user" u ON u.id = bt.user_id
       WHERE u.email = ? AND bt.billing_cycle = ? AND bt.status = 'paid'
       ORDER BY bt.paid_at DESC LIMIT 1`,
    ).bind(email, cycle.billing_cycle).first<{ id: string; organization_id: string; user_id: string }>();
    if (!transaction) return;
    await env.DB.prepare(
      `INSERT INTO organization_billing_subscriptions (organization_id, user_id, transaction_id, subscription_code, renewal_subscription_code, customer_code, plan_code, billing_cycle, pricing_key, amount_kobo, status, next_payment_date, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)
       ON CONFLICT(organization_id) DO UPDATE SET subscription_code = excluded.subscription_code, renewal_subscription_code = CASE WHEN excluded.pricing_key = 'yearly_intro' THEN organization_billing_subscriptions.renewal_subscription_code ELSE excluded.renewal_subscription_code END, customer_code = excluded.customer_code, plan_code = excluded.plan_code, billing_cycle = excluded.billing_cycle, pricing_key = excluded.pricing_key, amount_kobo = excluded.amount_kobo, status = 'active', next_payment_date = excluded.next_payment_date, updated_at = excluded.updated_at`,
    ).bind(transaction.organization_id, transaction.user_id, transaction.id, subscriptionCode, subscriptionCode, customerCode || null, planCode, cycle.billing_cycle, cycle.pricing_key, cycle.pricing_key === "yearly_intro" ? 18_000_000 : cycle.amount_kobo, String(data.next_payment_date ?? "") || null, Date.now(), Date.now()).run();
  }

  const status = event === "subscription.not_renew" ? "non-renewing"
    : event === "subscription.disable" ? "cancelled"
    : event === "invoice.payment_failed" ? "attention"
    : event === "subscription.create" || event === "subscription.enable" ? "active"
    : null;
  if (!status) return;
  await env.DB.prepare(
    "UPDATE organization_billing_subscriptions SET status = ?, next_payment_date = COALESCE(?, next_payment_date), updated_at = ? WHERE subscription_code = ? OR renewal_subscription_code = ?",
  ).bind(status, String(data.next_payment_date ?? "") || null, Date.now(), subscriptionCode, subscriptionCode).run();
}

export async function applyPaystackRenewal(reference: string, subscriptionCode: string) {
  const env = getCloudflareEnv();
  const key = env.PAYSTACK_SECRET_KEY;
  if (!key || !/^(sk|rk)_(test|live)_/.test(key)) return { ok: false };
  const existing = await env.DB.prepare("SELECT id FROM billing_transactions WHERE reference = ? LIMIT 1").bind(reference).first<{ id: string }>();
  if (existing) return verifyAndApplyPaystackPayment(reference);
  const subscription = await env.DB.prepare(
    `SELECT organization_id, user_id, billing_cycle, amount_kobo, pricing_key FROM organization_billing_subscriptions
     WHERE (subscription_code = ? OR renewal_subscription_code = ?) AND status IN ('active', 'non-renewing') LIMIT 1`,
  ).bind(subscriptionCode, subscriptionCode).first<{ organization_id: string; user_id: string; billing_cycle: "monthly" | "yearly"; amount_kobo: number; pricing_key: string }>();
  if (!subscription) return { ok: false };
  const amount = subscription.amount_kobo;
  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, { headers: { Authorization: `Bearer ${key}` } });
  const result = await response.json() as { status?: boolean; data?: { status?: string; amount?: number; currency?: string; reference?: string } };
  if (!response.ok || !result.status || result.data?.status !== "success" || result.data.reference !== reference || result.data.amount !== amount || result.data.currency !== "NGN") return { ok: false };
  const now = Date.now();
  const transactionId = crypto.randomUUID();
  const existingExpiry = await env.DB.prepare("SELECT plan_expires_at FROM organizations WHERE id = ? LIMIT 1").bind(subscription.organization_id).first<{ plan_expires_at: number | null }>();
  const expiresAt = addCycle(Math.max(now, existingExpiry?.plan_expires_at ?? now), subscription.billing_cycle);
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO billing_transactions (id, organization_id, user_id, reference, amount_kobo, currency, billing_cycle, status, created_at, paid_at, expires_at)
       VALUES (?, ?, ?, ?, ?, 'NGN', ?, 'paid', ?, ?, ?)`,
    ).bind(transactionId, subscription.organization_id, subscription.user_id, reference, amount, subscription.billing_cycle, now, now, expiresAt),
    env.DB.prepare("UPDATE organizations SET plan = 'growth', plan_expires_at = ? WHERE id = ?").bind(expiresAt, subscription.organization_id),
    env.DB.prepare("UPDATE organization_billing_subscriptions SET transaction_id = ?, pricing_key = CASE WHEN billing_cycle = 'yearly' THEN 'yearly_standard' ELSE pricing_key END, next_payment_date = NULL, updated_at = ? WHERE organization_id = ?")
      .bind(transactionId, now, subscription.organization_id),
  ]);
  return { ok: true };
}

async function hmacHex(secret: string, message: string) {
  const cryptoKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(message)));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function constantTimeEqual(expected: string, actual: string) {
  if (expected.length !== actual.length) return false;
  let difference = 0;
  for (let index = 0; index < expected.length; index++) difference |= expected.charCodeAt(index) ^ actual.charCodeAt(index);
  return difference === 0;
}

export async function verifyPaystackSignature(body: string, signatureHeader: string | null, legacySignature: string | null) {
  const env = getCloudflareEnv();
  if (env.PAYSTACK_WEBHOOK_SECRET?.startsWith("whsec_") && signatureHeader) {
    const fields = signatureHeader.split(",").map((field) => field.trim());
    const timestamp = fields.find((field) => field.startsWith("t="))?.slice(2);
    const timestampSeconds = Number(timestamp);
    if (!timestamp || !Number.isFinite(timestampSeconds) || Math.abs(Date.now() / 1000 - timestampSeconds) > 300) return false;
    const signatures = fields.filter((field) => field.startsWith("v1=")).map((field) => field.slice(3).split(":").at(-1) ?? "");
    if (!signatures.length || signatures.some((signature) => !/^[0-9a-f]{128}$/.test(signature))) return false;
    const expected = await hmacHex(env.PAYSTACK_WEBHOOK_SECRET, `${timestamp}.${body}`);
    return signatures.some((signature) => constantTimeEqual(expected, signature));
  }

  const key = env.PAYSTACK_SECRET_KEY;
  if (!key?.startsWith("sk_test_") || !legacySignature || !/^[0-9a-f]{128}$/.test(legacySignature)) return false;
  return constantTimeEqual(await hmacHex(key, body), legacySignature);
}
