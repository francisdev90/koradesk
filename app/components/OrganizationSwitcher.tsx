"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, LoaderCircle } from "lucide-react";
import type { Organization } from "@/lib/organization-access";
import { sectorLabels } from "@/lib/sectors";

export default function OrganizationSwitcher({
  organizations,
  currentOrganizationId,
}: {
  organizations: Organization[];
  currentOrganizationId: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function switchOrganization(organizationId: string) {
    if (!organizationId || organizationId === currentOrganizationId) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/organizations/switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string; sector?: string };
      if (!response.ok || !result.sector) throw new Error(result.error || "The organization could not be changed.");
      window.location.assign(`/dashboard/${result.sector}`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The organization could not be changed.");
      setBusy(false);
    }
  }

  if (organizations.length < 2) {
    return <span className="hidden max-w-64 truncate text-xs text-black/50 dark:text-white/50 sm:block">{organizations[0]?.name || "Organization"}</span>;
  }

  return (
    <div className="relative min-w-0">
      <label className="sr-only" htmlFor="organization-switcher">Switch organization</label>
      <select
        id="organization-switcher"
        value={currentOrganizationId}
        disabled={busy}
        onChange={(event) => void switchOrganization(event.target.value)}
        className="h-10 max-w-[min(48vw,18rem)] appearance-none rounded-xl border border-black/10 bg-white py-2 pl-3 pr-9 text-xs font-medium text-[#18241b] outline-none focus:border-emerald-700 focus:ring-4 focus:ring-emerald-800/10 disabled:opacity-60 dark:border-white/15 dark:bg-[#101612] dark:text-white"
      >
        {organizations.map((organization) => (
          <option key={organization.id} value={organization.id}>
            {organization.name} · {sectorLabels[organization.sector]}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-black/45 dark:text-white/45">
        {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </span>
      {error && <span role="status" className="absolute right-0 top-full z-20 mt-2 w-64 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800 shadow-lg dark:bg-red-950 dark:text-red-200">{error}</span>}
    </div>
  );
}
