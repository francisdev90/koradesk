import { applyPaystackRenewal, applyPaystackSubscriptionEvent, verifyAndApplyPaystackPayment, verifyPaystackSignature } from "@/lib/paystack-billing";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("paystack-signature");
  const legacySignature = request.headers.get("x-paystack-signature");
  if (!await verifyPaystackSignature(rawBody, signature, legacySignature)) return new Response("Invalid signature", { status: 401 });
  let event: { event?: string; data?: Record<string, unknown> };
  try { event = JSON.parse(rawBody) as typeof event; }
  catch { return new Response("Invalid event", { status: 400 }); }
  const data = event.data;
  if (event.event === "charge.success" && data?.reference) {
    const reference = String(data.reference);
    const existing = await getCloudflareEnv().DB.prepare("SELECT id FROM billing_transactions WHERE reference = ? LIMIT 1").bind(reference).first<{ id: string }>();
    let result: { ok: boolean };
    if (existing) result = await verifyAndApplyPaystackPayment(reference);
    else {
      const subscription = data.subscription as { subscription_code?: string } | string | undefined;
      const subscriptionCode = String(data.subscription_code ?? (typeof subscription === "object" && subscription ? subscription.subscription_code : subscription) ?? "");
      result = subscriptionCode ? await applyPaystackRenewal(reference, subscriptionCode) : { ok: false };
    }
    if (!result.ok) return new Response("Payment not verified", { status: 409 });
  }
  if (data && event.event?.startsWith("subscription.")) await applyPaystackSubscriptionEvent(event.event, data);
  if (data && event.event === "invoice.payment_failed") await applyPaystackSubscriptionEvent(event.event, data);
  return new Response("ok", { status: 200 });
}
