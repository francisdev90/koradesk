"use client";

import { useState } from "react";
import EstateGrowthCheckoutButton from "../../../components/EstateGrowthCheckoutButton";

type Subscription = { billing_cycle: "monthly" | "yearly"; pricing_key: string; amount_kobo: number; status: string; next_payment_date: string | null; subscription_code: string | null; renewal_subscription_code: string | null };
type Transaction = { reference: string; amount_kobo: number; billing_cycle: "monthly" | "yearly"; status: string; created_at: number; paid_at: number | null };
type DomainCredit = { eligible_extensions: string; status: string; expires_at: number };

const money = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
const date = (value: number | string | null) => value ? new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(new Date(value)) : "Not yet available";

export default function EstateBillingManager({ plan, planExpiresAt, role, subscription, transactions, domainCredit, introOfferEligible }: {
  plan: "free" | "growth"; planExpiresAt: number | null; role: "owner" | "admin" | "member";
  subscription: Subscription | null; transactions: Transaction[]; domainCredit: DomainCredit | null; introOfferEligible: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const canManage = role !== "member";
  async function manageSubscription() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/billing/manage", { method: "POST" });
      const result = await response.json() as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error || "Could not open billing management.");
      window.location.assign(result.url);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not open billing management."); setBusy(false); }
  }

  return <div className="mt-7 space-y-5">
    <section className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#101612] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wide text-black/45 dark:text-white/45">Current plan</p><h2 className="mt-2 text-xl font-semibold">Estate {plan === "growth" ? "Growth" : "Free"}</h2><p className="mt-1 text-sm text-black/55 dark:text-white/55">{plan === "growth" ? subscription?.pricing_key === "yearly_intro" ? "₦150,000 first year · then ₦180,000 yearly" : `${money.format((subscription?.amount_kobo ?? 1_500_000) / 100)} / ${subscription?.billing_cycle === "yearly" ? "year" : "month"}` : "No active paid plan"}</p></div>{subscription && <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold capitalize text-emerald-900 dark:bg-emerald-300/10 dark:text-emerald-100">{subscription.status}</span>}</div>
      {plan === "growth" && <div className="mt-5 grid gap-3 rounded-xl bg-[#f5f7f4] p-4 text-sm dark:bg-white/[.04] sm:grid-cols-2"><p><span className="block text-xs text-black/45 dark:text-white/45">Next plan renewal</span><span className="mt-1 block font-medium">{date(subscription?.next_payment_date ?? planExpiresAt)}</span></p><p><span className="block text-xs text-black/45 dark:text-white/45">Payment method</span><span className="mt-1 block font-medium">Card through Paystack</span></p></div>}
      {canManage && (subscription?.renewal_subscription_code || subscription?.subscription_code ? <button type="button" onClick={() => void manageSubscription()} disabled={busy} className="mt-5 min-h-11 rounded-xl border border-black/15 px-4 text-sm font-semibold disabled:opacity-60 dark:border-white/15">{busy ? "Opening Paystack…" : "Manage card or cancel renewal"}</button> : plan === "free" && <div className="mt-5 grid gap-3 sm:grid-cols-2"><EstateGrowthCheckoutButton cycle="monthly" label="Start monthly · ₦15,000" /><EstateGrowthCheckoutButton cycle="yearly" label={introOfferEligible ? "First year · ₦150,000" : "Yearly · ₦180,000"} /></div>)}
      {error && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">{error}</p>}
      {plan === "growth" && subscription?.status === "non-renewing" && <p className="mt-3 text-sm text-amber-800 dark:text-amber-200">Renewal is cancelled. Growth stays active through {date(planExpiresAt)}.</p>}
      <p className="mt-4 text-xs leading-5 text-black/45 dark:text-white/45">Monthly is ₦15,000. The ₦150,000 annual first-year offer and free first-year domain are for accounts whose first paid plan is annual. If an account starts monthly, annual billing is ₦180,000 and the offer does not become available later. Renewals charge automatically by card until cancelled.</p>
    </section>

    {domainCredit && <section className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#101612] sm:p-6"><h2 className="text-base font-semibold">Annual domain benefit</h2><p className="mt-2 text-sm leading-6 text-black/55 dark:text-white/55">{domainCredit.status === "available" ? `One ${domainCredit.eligible_extensions.replaceAll(",", ", ")} domain for the first year is available until ${date(domainCredit.expires_at)}.` : `The first-year domain benefit has been used for ${domainCredit.eligible_extensions}.`}</p></section>}

    <section className="rounded-2xl border border-black/10 bg-white p-5 dark:border-white/10 dark:bg-[#101612] sm:p-6"><h2 className="text-base font-semibold">Payment history</h2>{transactions.length ? <div className="mt-4 divide-y divide-black/[.07] dark:divide-white/[.08]">{transactions.map((item) => <article key={item.reference} className="flex flex-wrap items-center gap-3 py-3"><div className="min-w-0 flex-1"><p className="text-sm font-medium">Estate Growth · {item.billing_cycle}</p><p className="mt-1 text-xs text-black/45 dark:text-white/45">{date(item.paid_at ?? item.created_at)} · {item.reference}</p></div><span className="text-sm font-semibold">{money.format(item.amount_kobo / 100)}</span><span className="rounded-full bg-black/[.05] px-2.5 py-1 text-xs capitalize dark:bg-white/[.07]">{item.status}</span></article>)}</div> : <p className="mt-3 text-sm text-black/50 dark:text-white/50">No payments yet.</p>}</section>
  </div>;
}
