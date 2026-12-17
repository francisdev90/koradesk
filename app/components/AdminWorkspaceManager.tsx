"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, LoaderCircle, Plus, ShieldCheck } from "lucide-react";
import OrganizationSwitcher from "./OrganizationSwitcher";
import { sectorLabels, sectors, type Sector } from "@/lib/sectors";
import type { Organization } from "@/lib/organization-access";

export default function AdminWorkspaceManager({ organizations, currentOrganizationId }: {
  organizations: Organization[];
  currentOrganizationId: string;
}) {
  const [name, setName] = useState("");
  const [sector, setSector] = useState<Sector>("estate");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function openWorkspace(organizationId: string, targetSector: string) {
    const switched = await fetch("/api/organizations/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organizationId }),
    });
    const result = await switched.json().catch(() => ({})) as { error?: string };
    if (!switched.ok) throw new Error(result.error || "The workspace could not be opened.");
    window.location.assign(`/dashboard/${targetSector}`);
  }

  async function createWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, sector }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string; organizationId?: string; sector?: string };
      if (!response.ok || !result.organizationId || !result.sector) throw new Error(result.error || "The workspace could not be created.");
      await openWorkspace(result.organizationId, result.sector);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The workspace could not be created.");
      setBusy(false);
    }
  }

  async function selectWorkspace(organization: Organization) {
    setBusy(true);
    setError("");
    try { await openWorkspace(organization.id, organization.sector); }
    catch (cause) {
      setError(cause instanceof Error ? cause.message : "The workspace could not be opened.");
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7f4] px-4 py-6 text-[#18241b] dark:bg-[#0b100d] dark:text-white sm:px-8 sm:py-10">
      <div className="mx-auto max-w-4xl">
        <header className="flex items-center justify-between gap-3"><Link href="/dashboard" className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-black/55 hover:text-black dark:text-white/55 dark:hover:text-white"><ArrowLeft className="h-4 w-4" />Back to workspace</Link><OrganizationSwitcher organizations={organizations} currentOrganizationId={currentOrganizationId} /></header>
        <section className="mt-6 rounded-3xl bg-[#102218] p-6 text-white sm:p-9">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.15em] text-white/70"><ShieldCheck className="h-4 w-4" />Administrator access</span>
          <h1 className="mt-5 text-3xl font-light tracking-tight sm:text-4xl">Preview a sector workspace</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/65">This admin account can create Growth workspaces in every sector without subscription checkout. Each workspace stays separate and can be opened from the workspace switcher.</p>
        </section>
        {error && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/70 dark:bg-red-950/30 dark:text-red-200">{error}</p>}
        <form onSubmit={(event) => void createWorkspace(event)} className="mt-5 grid gap-4 rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-6">
          <label className="text-xs font-medium text-black/60 dark:text-white/60">Workspace name<input className="mt-1.5 min-h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-emerald-700 dark:border-white/15 dark:bg-[#0e1510]" required minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} placeholder="For example, Demo Hotel" /></label>
          <label className="text-xs font-medium text-black/60 dark:text-white/60">Sector<select className="mt-1.5 min-h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm outline-none focus:border-emerald-700 dark:border-white/15 dark:bg-[#0e1510]" value={sector} onChange={(event) => setSector(event.target.value as Sector)}>{sectors.map((item) => <option key={item} value={item}>{sectorLabels[item]}</option>)}</select></label>
          <button disabled={busy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#173c27] px-4 text-sm font-semibold text-white disabled:opacity-60">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}Create & open</button>
        </form>
        <section className="mt-6 rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6">
          <h2 className="text-lg font-semibold">Your workspaces <span className="text-sm font-normal text-black/40 dark:text-white/40">{organizations.length}</span></h2>
          <div className="mt-3 divide-y divide-black/[.06] dark:divide-white/[.08]">{organizations.map((organization) => <article key={organization.id} className="flex flex-wrap items-center gap-3 py-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{organization.name}</p><p className="mt-1 text-xs text-black/45 dark:text-white/45">{sectorLabels[organization.sector]} · {organization.plan === "growth" ? "Growth" : "Free"} · {organization.role}</p></div><button disabled={busy} onClick={() => void selectWorkspace(organization)} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-black/10 px-3 text-xs font-semibold dark:border-white/15">Open<ArrowRight className="h-3.5 w-3.5" /></button></article>)}</div>
        </section>
      </div>
    </main>
  );
}
