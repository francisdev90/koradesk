"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Globe2, LoaderCircle, MailPlus, Shield, Trash2, UsersRound } from "lucide-react";
import OrganizationSwitcher from "./OrganizationSwitcher";
import type { Organization } from "@/lib/organization-access";

type Member = { id: string; name: string; email: string; role: string; created_at: number };
type Invitation = { id: string; email: string; role: string; expires_at: number; created_at: number; url?: string };

export default function OrganizationTeamManager({
  organizationName,
  organizationId,
  organizations,
  organizationRole,
  plan,
  initialMembers,
  initialInvitations,
}: {
  organizationName: string;
  organizationId: string;
  organizations: Organization[];
  organizationRole: string;
  plan: "free" | "growth";
  initialMembers: Member[];
  initialInvitations: Invitation[];
}) {
  const [members, setMembers] = useState(initialMembers);
  const [invitations, setInvitations] = useState(initialInvitations);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("member");
  const [inviteUrl, setInviteUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const canManage = organizationRole !== "member";
  const canInviteAdmin = organizationRole === "owner";
  const managerLimit = plan === "growth" ? 5 : 2;
  const managerCount = members.filter((member) => member.role === "owner" || member.role === "admin").length
    + invitations.filter((invitation) => invitation.role === "admin").length;

  async function submitInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setInviteUrl("");
    try {
      const response = await fetch("/api/organizations/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, role }),
      });
      const result = await response.json().catch(() => ({})) as { invitation?: Invitation; error?: string };
      if (!response.ok || !result.invitation) throw new Error(result.error || "The invitation could not be created.");
      setInvitations((current) => [result.invitation!, ...current]);
      setInviteUrl(result.invitation.url || "");
      setEmail("");
      setMessage("Invitation created. Share the link with the invited person.");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "The invitation could not be created.");
    } finally {
      setBusy(false);
    }
  }

  async function revoke(invitation: Invitation) {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/organizations/invitations", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: invitation.id }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(result.error || "The invitation could not be revoked.");
      setInvitations((current) => current.filter((item) => item.id !== invitation.id));
      if (inviteUrl.includes(`/join/`)) setInviteUrl("");
      setMessage("Invitation revoked.");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "The invitation could not be revoked.");
    } finally {
      setBusy(false);
    }
  }

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setMessage("Invitation link copied.");
    } catch {
      setMessage("Copy failed. Select and copy the invitation link.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7f4] px-4 py-6 text-[#18241b] dark:bg-[#0b100d] dark:text-white sm:px-8 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/dashboard" className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-black/55 hover:text-black dark:text-white/55 dark:hover:text-white"><ArrowLeft className="h-4 w-4" />Back to workspace</Link><div className="flex items-center gap-2"><Link href="/dashboard/website" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-black/10 px-3 text-xs font-semibold dark:border-white/15"><Globe2 className="h-4 w-4" />Website & domains</Link><OrganizationSwitcher organizations={organizations} currentOrganizationId={organizationId} /></div></div>
        <header className="mt-6 rounded-3xl bg-[#102218] p-6 text-white sm:p-8">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.15em] text-white/60"><UsersRound className="h-4 w-4" />Organization team</span>
          <h1 className="mt-3 text-3xl font-medium tracking-tight">{organizationName}</h1>
          <p className="mt-2 text-sm leading-6 text-white/60">Invite people to this organization. Their access stays limited to this workspace unless they are also members of another organization.</p>
        </header>

        {message && <p role="status" className="mt-5 rounded-xl border border-emerald-900/10 bg-emerald-50 px-4 py-3 text-sm text-emerald-950 dark:border-emerald-200/10 dark:bg-emerald-200/[.07] dark:text-emerald-100">{message}</p>}

        {canManage && <section className="mt-5 rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6">
          <h2 className="text-lg font-semibold">Invite someone</h2>
          <p className="mt-1 text-sm text-black/50 dark:text-white/50">Invitations are tied to an email address and expire after seven days. The invited person must sign in with that email. {organizationRole === "owner" ? `${managerCount}/${managerLimit} manager accounts used on the ${plan === "growth" ? "Growth" : "Free"} plan.` : ""}</p>
          <form onSubmit={submitInvite} className="mt-5 grid gap-3 sm:grid-cols-[1fr_12rem_auto]">
            <label className="text-xs font-medium text-black/60 dark:text-white/60">Email address<input className="mt-1.5 min-h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-emerald-700 dark:border-white/15 dark:bg-[#0e1510]" type="email" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="person@example.com" /></label>
            <label className="text-xs font-medium text-black/60 dark:text-white/60">Access<select className="mt-1.5 min-h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-emerald-700 dark:border-white/15 dark:bg-[#0e1510]" value={role} onChange={(event) => setRole(event.target.value)}><option value="member">Member</option>{canInviteAdmin && <option value="admin">Admin</option>}</select></label>
            <button disabled={busy} className="mt-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#173c27] px-4 text-sm font-semibold text-white disabled:opacity-60">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <MailPlus className="h-4 w-4" />}Create invite</button>
          </form>
          {inviteUrl && <div className="mt-4 rounded-xl bg-[#f5f7f4] p-3 dark:bg-white/[.05]"><p className="mb-2 text-xs font-semibold">Share this invitation link</p><div className="flex flex-col gap-2 sm:flex-row"><input readOnly value={inviteUrl} className="min-h-10 min-w-0 flex-1 rounded-lg border border-black/10 bg-white px-3 text-xs dark:border-white/15 dark:bg-[#0e1510]" /><button type="button" onClick={() => void copyInvite()} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-black/10 px-3 text-xs font-semibold dark:border-white/15"><Copy className="h-3.5 w-3.5" />Copy link</button></div></div>}
        </section>}

        <section className="mt-5 rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold"><UsersRound className="h-4 w-4" />Members <span className="text-sm font-normal text-black/40 dark:text-white/40">{members.length}</span></h2>
          <div className="mt-4 divide-y divide-black/[.06] dark:divide-white/[.08]">{members.map((member) => <article key={member.id} className="flex items-center gap-3 py-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#eaf2eb] text-sm font-semibold text-[#244f30] dark:bg-[#1a2a1e] dark:text-[#c1e6c9]">{member.name.slice(0, 1).toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{member.name}</p><p className="truncate text-xs text-black/45 dark:text-white/45">{member.email}</p></div><span className="inline-flex items-center gap-1 rounded-full bg-black/[.04] px-2.5 py-1 text-xs capitalize text-black/60 dark:bg-white/[.07] dark:text-white/60"><Shield className="h-3 w-3" />{member.role}</span></article>)}</div>
        </section>

        {canManage && <section className="mt-5 rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6">
          <h2 className="text-lg font-semibold">Pending invitations</h2>
          {invitations.length === 0 ? <p className="mt-3 text-sm text-black/45 dark:text-white/45">No pending invitations.</p> : <div className="mt-3 divide-y divide-black/[.06] dark:divide-white/[.08]">{invitations.map((invitation) => <article key={invitation.id} className="flex flex-wrap items-center gap-3 py-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{invitation.email}</p><p className="mt-1 text-xs capitalize text-black/45 dark:text-white/45">{invitation.role} · expires {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(invitation.expires_at)}</p></div><button disabled={busy} onClick={() => void revoke(invitation)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-black/10 px-3 text-xs font-semibold text-red-700 dark:border-white/15 dark:text-red-300"><Trash2 className="h-3.5 w-3.5" />Revoke</button></article>)}</div>}
        </section>}
      </div>
    </main>
  );
}
