"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, LoaderCircle, UsersRound } from "lucide-react";
import { sectorLabels } from "@/lib/sectors";
import type { Sector } from "@/lib/sectors";

type InvitationPreview = {
  email: string;
  role: "admin" | "member";
  organizationName: string;
  sector: Sector;
  expiresAt: number;
  alreadyAccepted: boolean;
};

export default function JoinOrganizationPage({ params }: { params: Promise<{ token: string }> }) {
  const [token, setToken] = useState("");
  const [invitation, setInvitation] = useState<InvitationPreview | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void params.then(async ({ token: invitationToken }) => {
      if (!active) return;
      setToken(invitationToken);
      const response = await fetch(`/api/organization-invitations/${encodeURIComponent(invitationToken)}`, { cache: "no-store" });
      const result = await response.json().catch(() => ({})) as { invitation?: InvitationPreview; error?: string };
      if (!active) return;
      if (!response.ok || !result.invitation) setError(result.error || "This invitation is unavailable.");
      else setInvitation(result.invitation);
    }).catch(() => setError("This invitation is unavailable."));
    return () => { active = false; };
  }, [params]);

  async function accept() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/organization-invitations/${encodeURIComponent(token)}`, { method: "POST" });
      const result = await response.json().catch(() => ({})) as { sector?: string; error?: string };
      if (response.status === 401) {
        setError("Sign in with the invited email to continue. If you are new to Invlyra, create an account with that email, then return to this invitation.");
        return;
      }
      if (!response.ok || !result.sector) throw new Error(result.error || "The invitation could not be accepted.");
      window.location.assign(`/dashboard/${result.sector}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The invitation could not be accepted.");
    } finally {
      setBusy(false);
    }
  }

  const next = `/join/${token}`;

  return (
    <main className="grid min-h-screen place-items-center bg-[#f5f7f4] px-5 py-10 text-[#18241b] dark:bg-[#0b100d] dark:text-white">
      <section className="w-full max-w-lg rounded-3xl border border-black/[.07] bg-white p-7 shadow-xl shadow-black/[.04] dark:border-white/[.08] dark:bg-[#101612] sm:p-9">
        <Link href="/" className="mb-8 flex items-center gap-3 text-sm font-semibold"><Image src="/icons/invlyra-mark.svg" alt="" width={38} height={38} className="rounded-xl" />Invlyra</Link>
        {!invitation && !error && <div className="flex items-center gap-3 text-sm text-black/55 dark:text-white/55"><LoaderCircle className="h-4 w-4 animate-spin" />Checking invitation…</div>}
        {invitation && <>
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#eaf2eb] text-[#244f30] dark:bg-[#1a2a1e] dark:text-[#c1e6c9]"><UsersRound className="h-5 w-5" /></span>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[.15em] text-emerald-800 dark:text-emerald-300">Organization invitation</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Join {invitation.organizationName}</h1>
          <p className="mt-3 text-sm leading-6 text-black/55 dark:text-white/55">You have been invited as {invitation.role === "admin" ? "an admin" : "a member"} in the {sectorLabels[invitation.sector]} workspace. This invitation is for <strong className="font-semibold text-[#18241b] dark:text-white">{invitation.email}</strong>.</p>
          <p className="mt-3 text-xs text-black/40 dark:text-white/40">Expires {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(invitation.expiresAt)}.</p>
          {invitation.alreadyAccepted && <p className="mt-6 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:bg-emerald-200/10 dark:text-emerald-100">This invitation has already been accepted by your account.</p>}
          <button disabled={busy} onClick={() => void accept()} className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#173c27] px-4 text-sm font-semibold text-white disabled:opacity-60">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}{invitation.alreadyAccepted ? "Open organization" : "Accept invitation"}<ArrowRight className="h-4 w-4" /></button>
        </>}
        {error && <p role="alert" className="mt-5 rounded-xl border border-amber-900/10 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-950 dark:border-amber-200/10 dark:bg-amber-200/[.07] dark:text-amber-100">{error}</p>}
        {error.includes("Sign in with the invited email") && token && <div className="mt-4 flex gap-3"><Link href={`/sign-in?next=${encodeURIComponent(next)}`} className="inline-flex min-h-10 flex-1 items-center justify-center rounded-xl border border-black/10 px-3 text-sm font-semibold dark:border-white/15">Sign in</Link><Link href={`/sign-up?invite=${encodeURIComponent(token)}&next=${encodeURIComponent(next)}`} className="inline-flex min-h-10 flex-1 items-center justify-center rounded-xl bg-[#173c27] px-3 text-sm font-semibold text-white">Create account</Link></div>}
      </section>
    </main>
  );
}
