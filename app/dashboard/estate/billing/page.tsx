import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import EstateBillingManager from "./EstateBillingManager";

export const runtime = "edge";

export default async function EstateBillingPage() {
  const env = getCloudflareEnv();
  const requestHeaders = await headers();
  const session = await createAuth(env).api.getSession({ headers: requestHeaders });
  if (!session) redirect("/sign-in?next=%2Fdashboard%2Festate%2Fbilling");
  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, requestHeaders);
  if (!organization) redirect("/sign-up");
  if (organization.sector !== "estate") redirect(`/dashboard/${organization.sector}`);

  const [subscription, transactions, domainCredit, planExpiry, offer] = await Promise.all([
    env.DB.prepare("SELECT billing_cycle, pricing_key, amount_kobo, status, next_payment_date, subscription_code, renewal_subscription_code FROM organization_billing_subscriptions WHERE organization_id = ? LIMIT 1")
      .bind(organization.id).first<{ billing_cycle: "monthly" | "yearly"; pricing_key: string; amount_kobo: number; status: string; next_payment_date: string | null; subscription_code: string | null; renewal_subscription_code: string | null }>(),
    env.DB.prepare("SELECT reference, amount_kobo, billing_cycle, status, created_at, paid_at FROM billing_transactions WHERE organization_id = ? ORDER BY created_at DESC LIMIT 20")
      .bind(organization.id).all<{ reference: string; amount_kobo: number; billing_cycle: "monthly" | "yearly"; status: string; created_at: number; paid_at: number | null }>(),
    env.DB.prepare("SELECT eligible_extensions, status, expires_at FROM organization_domain_credits WHERE organization_id = ? LIMIT 1")
      .bind(organization.id).first<{ eligible_extensions: string; status: string; expires_at: number }>(),
    env.DB.prepare("SELECT plan_expires_at FROM organizations WHERE id = ? LIMIT 1").bind(organization.id).first<{ plan_expires_at: number | null }>(),
    env.DB.prepare("SELECT user_id FROM annual_offer_accounts WHERE user_id = ? LIMIT 1").bind(session.user.id).first<{ user_id: string }>(),
  ]);

  return <main className="min-h-screen bg-[#f5f7f4] px-4 py-8 text-[#17221a] dark:bg-[#0b110d] dark:text-white sm:px-6 lg:px-8"><div className="mx-auto max-w-4xl">
    <Link href="/dashboard/estate" className="text-sm font-semibold text-emerald-800 hover:underline dark:text-emerald-300">← Estate dashboard</Link>
    <header className="mt-6"><p className="text-xs font-bold uppercase tracking-[.18em] text-emerald-800 dark:text-emerald-300">{organization.name}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Billing</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-black/55 dark:text-white/55">View your plan and payments, and manage or cancel automatic card renewal.</p></header>
    <EstateBillingManager plan={organization.plan} planExpiresAt={planExpiry?.plan_expires_at ?? null} role={organization.role} subscription={subscription ?? null} transactions={transactions.results} domainCredit={domainCredit ?? null} introOfferEligible={!offer} />
  </div></main>;
}
