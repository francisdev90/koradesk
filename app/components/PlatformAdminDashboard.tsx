"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Activity, Building2, ChartNoAxesCombined, ChevronRight, CircleDollarSign, Clock3, Download, Eye, KeyRound, LoaderCircle, Plus, Shield, ShieldCheck, Trash2, UsersRound, WifiOff } from "lucide-react";
import type { PlatformRole } from "@/lib/platform-admin";
import { sectorLabels } from "@/lib/sectors";
import SignOutButton from "./SignOutButton";

type DailyMetric = { day: string; page_views: number; unique_visitors: number; pwa_installs: number; offline_sessions: number };
type OrganizationRow = { id: string; name: string; sector: string; plan: "free" | "growth"; created_at: number; owner_name: string; owner_email: string; members: number; suspended_at: number | null; suspension_reason: string | null };
type UserRow = { id: string; name: string; email: string; created_at: number; banned: number; ban_reason: string | null; organizations: number; owned_organizations: number };
type StaffRow = { email: string; role: "analyst" | "support" | "operations"; created_at: number };
type AuditRow = { action: string; target_type: string; target_id: string; details: string; created_at: number; actor_name: string };

const allTabs = ["Overview", "Organizations", "Users", "Traffic", "Staff & access", "Audit log", "Account access"] as const;
type Tab = (typeof allTabs)[number];
const roleInfo = {
  analyst: { title: "Analyst", description: "Platform totals, plan mix, traffic, and sector trends. No names or account actions." },
  support: { title: "Support", description: "Look up user and organization contact records to help with requests. Read-only; no password or access changes." },
  operations: { title: "Operations", description: "Review organization records and plan distribution. No user contact details, deletions, or billing changes." },
};

export default function PlatformAdminDashboard({
  role, metrics, sectorCounts, dailyMetrics, popularPaths, organizations, users, staff, audit, canManageStaff,
}: {
  role: PlatformRole;
  metrics: { users: number; organizations: number; members: number; freeOrganizations: number; growthOrganizations: number; newUsers30d: number; newOrganizations30d: number; pageViews30d: number; dailyVisitors30d: number; installs30d: number; offlineSessions30d: number };
  sectorCounts: { sector: string; count: number }[];
  dailyMetrics: DailyMetric[];
  popularPaths: { path: string; views: number }[];
  organizations: OrganizationRow[];
  users: UserRow[];
  staff: StaffRow[];
  audit: AuditRow[];
  canManageStaff: boolean;
}) {
  const [tab, setTab] = useState<Tab>("Overview");
  const [query, setQuery] = useState("");
  const [email, setEmail] = useState("");
  const [staffRole, setStaffRole] = useState<"analyst" | "support" | "operations">("analyst");
  const [working, setWorking] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const visibleTabs = role === "owner" ? allTabs : role === "analyst" ? ["Overview", "Traffic"] as const : role === "support" ? ["Overview", "Organizations", "Users", "Traffic"] as const : ["Overview", "Organizations", "Traffic"] as const;

  const filteredOrganizations = useMemo(() => organizations.filter((row) => `${row.name} ${row.owner_name} ${row.owner_email} ${row.sector} ${row.plan}`.toLowerCase().includes(query.trim().toLowerCase())), [organizations, query]);
  const filteredUsers = useMemo(() => users.filter((row) => `${row.name} ${row.email}`.toLowerCase().includes(query.trim().toLowerCase())), [users, query]);
  const maxViews = Math.max(1, ...dailyMetrics.map((row) => row.page_views));

  async function addStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setWorking(true); setNotice(""); setError("");
    try {
      const response = await fetch("/api/platform-admin/staff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, role: staffRole }) });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Staff access could not be granted.");
      setNotice("Staff access granted. They can sign in with this email to open the console."); setEmail(""); window.location.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Staff access could not be granted."); }
    finally { setWorking(false); }
  }

  async function revokeStaff(target: string) {
    if (!window.confirm(`Remove platform staff access for ${target}?`)) return;
    setWorking(true); setNotice(""); setError("");
    try {
      const response = await fetch("/api/platform-admin/staff", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: target }) });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Staff access could not be removed.");
      setNotice("Platform staff access removed."); window.location.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Staff access could not be removed."); }
    finally { setWorking(false); }
  }

  async function runAdminAction(action: string, id: string, details: Record<string, string> = {}) {
    setWorking(true); setNotice(""); setError("");
    try {
      const response = await fetch("/api/platform-admin/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, id, ...details }) });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(result.error || "The admin action could not be completed.");
      setNotice("The change was saved and added to the audit log."); window.location.reload();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The admin action could not be completed."); }
    finally { setWorking(false); }
  }

  function suspendOrganization(row: OrganizationRow) {
    const reason = window.prompt(`Reason for suspending ${row.name}:`);
    if (reason?.trim()) void runAdminAction("organization_suspend", row.id, { reason: reason.trim() });
  }

  function deleteOrganization(row: OrganizationRow) {
    const answer = window.prompt(`This permanently deletes ${row.name} and its records. Type the organization name to confirm:`);
    if (answer === row.name) void runAdminAction("organization_delete", row.id, { confirm: answer });
  }

  function transferOrganization(row: OrganizationRow) {
    const email = window.prompt(`Enter an existing member's account email to transfer ownership of ${row.name}:`);
    if (!email?.trim()) return;
    if (window.confirm(`Transfer ${row.name} to ${email}? The new owner must already be a member.`)) void runAdminAction("organization_transfer", row.id, { email: email.trim() });
  }

  function grantOrganizationAccess(row: OrganizationRow) {
    const email = window.prompt(`Enter the existing Invlyra account email to add to ${row.name}:`);
    if (!email?.trim()) return;
    const roleChoice = window.prompt("Enter member or admin:", "member")?.trim().toLowerCase();
    if (roleChoice !== "member" && roleChoice !== "admin") return;
    void runAdminAction("organization_grant", row.id, { email: email.trim(), role: roleChoice });
  }

  function exportOrganizations() {
    const rows = [["Organization", "Sector", "Plan tier", "Status", "Owner", "Owner email", "Members", "Created"], ...organizations.map((row) => [row.name, row.sector, row.plan, row.suspended_at ? "suspended" : "active", row.owner_name, row.owner_email, String(row.members), new Date(row.created_at).toISOString()])];
    const csv = rows.map((row) => row.map((value) => {
      const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
      return `"${safe.replaceAll('"', '""')}"`;
    }).join(",")).join("\n");
    const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); link.download = "invlyra-organizations.csv"; link.click(); URL.revokeObjectURL(link.href);
  }

  return <main className="min-h-screen bg-[#f4f6f3] text-[#17251b] dark:bg-[#090e0b] dark:text-white">
    <div className="mx-auto max-w-[1480px] lg:flex">
      <aside className="border-b border-black/[.07] bg-white px-4 py-4 dark:border-white/[.08] dark:bg-[#101612] lg:min-h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:px-5 lg:py-7">
        <div className="flex items-center justify-between gap-3 lg:block"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#153b26] text-white"><ShieldCheck className="h-5 w-5" /></span><div><p className="text-sm font-bold">Invlyra</p><p className="text-[10px] uppercase tracking-[.15em] text-black/40 dark:text-white/40">Platform admin</p></div></div><span className="text-[10px] font-semibold uppercase text-emerald-800 dark:text-emerald-300">{role}</span></div>
        <nav className="mt-4 flex gap-1 overflow-x-auto lg:mt-10 lg:block lg:space-y-1">{visibleTabs.map((item) => <button key={item} onClick={() => { setTab(item); setQuery(""); }} className={`min-h-10 shrink-0 rounded-lg px-3 text-xs font-semibold transition lg:flex lg:w-full lg:items-center lg:gap-3 lg:text-left ${tab === item ? "bg-[#eaf2eb] text-[#173c27] dark:bg-emerald-300/10 dark:text-emerald-200" : "text-black/50 hover:bg-black/[.04] dark:text-white/55 dark:hover:bg-white/[.05]"}`}><span className="hidden lg:block">{item === "Overview" ? <ChartNoAxesCombined className="h-4 w-4" /> : item === "Organizations" ? <Building2 className="h-4 w-4" /> : item === "Users" ? <UsersRound className="h-4 w-4" /> : item === "Traffic" ? <Activity className="h-4 w-4" /> : item === "Staff & access" ? <Shield className="h-4 w-4" /> : <Clock3 className="h-4 w-4" />}</span>{item}</button>)}</nav>
        <div className="hidden lg:mt-10 lg:block"><Link href="/dashboard" className="text-xs font-semibold text-black/50 hover:text-black dark:text-white/50 dark:hover:text-white">← Open organization app</Link><div className="mt-5"><PlatformAdminSignOut owner={role === "owner"} /></div></div>
      </aside>

      <section className="min-w-0 flex-1 px-4 py-6 sm:px-7 lg:px-10 lg:py-9">
        <header className="mb-7 flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-emerald-800 dark:text-emerald-300">Platform operations</p><h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{tab}</h1><p className="mt-1 text-xs text-black/45 dark:text-white/45">Invlyra platform-wide view · Updated when this page loads</p></div><PlatformAdminSignOut owner={role === "owner"} compact /></header>
        {notice && <p role="status" className="mb-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:bg-emerald-300/10 dark:text-emerald-100">{notice}</p>}{error && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950/30 dark:text-red-200">{error}</p>}
        {tab === "Overview" && <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4"> <Metric icon={<UsersRound className="h-4 w-4" />} label="Total users" value={metrics.users} note={`+${metrics.newUsers30d} in 30 days`} /><Metric icon={<Building2 className="h-4 w-4" />} label="Organizations" value={metrics.organizations} note={`+${metrics.newOrganizations30d} in 30 days`} /><Metric icon={<Eye className="h-4 w-4" />} label="Site visitors" value={metrics.dailyVisitors30d} note="Daily unique visitor counts, last 30 days" /><Metric icon={<Activity className="h-4 w-4" />} label="Page views" value={metrics.pageViews30d} note="Public pages, last 30 days" /></div>
          <div className="mt-4 grid gap-4 xl:grid-cols-[1.45fr_1fr]">
            <section className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-sm font-semibold">Site activity</h2><p className="mt-1 text-xs text-black/45 dark:text-white/45">Approximate daily traffic · last 30 days</p></div><button onClick={() => setTab("Traffic")} className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Details</button></div><div className="mt-6 flex h-36 items-end gap-1.5 sm:gap-2">{dailyMetrics.map((day) => <div key={day.day} className="group relative flex h-full flex-1 items-end" title={`${day.day}: ${day.page_views} views`}><div className="w-full rounded-t bg-emerald-700/70 transition group-hover:bg-emerald-600" style={{ height: `${Math.max(day.page_views ? 8 : 2, (day.page_views / maxViews) * 100)}%` }} /></div>)}</div><div className="mt-2 flex justify-between text-[10px] text-black/35 dark:text-white/35"><span>{dailyMetrics[0]?.day || "No traffic data yet"}</span><span>{dailyMetrics.at(-1)?.day || ""}</span></div></section>
            <section className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6"><h2 className="text-sm font-semibold">Plan mix</h2><p className="mt-1 text-xs text-black/45 dark:text-white/45">Organization plan tiers</p><div className="mt-5 space-y-4"><PlanBar title="Free" count={metrics.freeOrganizations} total={metrics.organizations} /><PlanBar title="Growth" count={metrics.growthOrganizations} total={metrics.organizations} /></div><div className="mt-5 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-950 dark:bg-amber-300/10 dark:text-amber-100"><CircleDollarSign className="mr-1 inline h-3.5 w-3.5" />Growth is a plan tier, not confirmed payment. Revenue reporting will become available after Paystack billing is connected.</div></section>
          </div>
          <div className="mt-4 grid gap-4 xl:grid-cols-2"><section className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6"><h2 className="text-sm font-semibold">Organizations by sector</h2><div className="mt-3 divide-y divide-black/[.06] dark:divide-white/[.08]">{sectorCounts.map((row) => <div key={row.sector} className="flex items-center justify-between py-3 text-xs"><span>{sectorLabels[row.sector as keyof typeof sectorLabels] || row.sector}</span><span className="font-semibold">{row.count}</span></div>)}{sectorCounts.length === 0 && <p className="py-5 text-xs text-black/45">No organizations yet.</p>}</div></section><section className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6"><h2 className="text-sm font-semibold">Product signals</h2><p className="mt-1 text-xs text-black/45 dark:text-white/45">Last 30 days</p><div className="mt-3 divide-y divide-black/[.06] dark:divide-white/[.08]"><Signal icon={<Download className="h-4 w-4" />} label="PWA installations" value={metrics.installs30d} /><Signal icon={<WifiOff className="h-4 w-4" />} label="Offline sessions observed" value={metrics.offlineSessions30d} /><Signal icon={<UsersRound className="h-4 w-4" />} label="Unique users in organizations" value={metrics.members} /></div></section></div>
        </>}

        {tab === "Organizations" && <section className="rounded-2xl border border-black/[.07] bg-white p-4 dark:border-white/[.08] dark:bg-[#101612] sm:p-6"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-semibold">Organizations</h2><p className="mt-1 text-xs text-black/45 dark:text-white/45">Showing up to 100 most recently created {role === "owner" ? "· plan changes apply immediately" : "· view only"}</p></div><div className="flex gap-2"><SearchInput value={query} onChange={setQuery} placeholder="Search organizations" />{role === "owner" && <button onClick={exportOrganizations} className="grid h-10 w-10 place-items-center rounded-xl border border-black/10 dark:border-white/15" title="Export visible directory"><Download className="h-4 w-4" /></button>}</div></div><div className="space-y-3">{filteredOrganizations.map((row) => <article key={row.id} className="rounded-xl border border-black/[.06] p-3 dark:border-white/[.08] sm:p-4"><div className="flex flex-wrap items-start gap-3"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold">{row.name}</h3><span className={`rounded-full px-2 py-1 text-[9px] ${row.suspended_at ? "bg-red-50 text-red-800 dark:bg-red-300/10 dark:text-red-200" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-300/10 dark:text-emerald-200"}`}>{row.suspended_at ? "Suspended" : "Active"}</span></div><p className="mt-1 text-[10px] leading-5 text-black/45 dark:text-white/45">{sectorLabels[row.sector as keyof typeof sectorLabels] || row.sector} · owner {row.owner_name} ({row.owner_email}) · {row.members} members · created {new Date(row.created_at).toLocaleDateString()}</p>{row.suspension_reason && <p className="mt-1 text-[10px] text-red-800 dark:text-red-200">Reason: {row.suspension_reason}</p>}</div>{role === "owner" && <select aria-label={`Plan for ${row.name}`} disabled={working} value={row.plan} onChange={(event) => void runAdminAction("organization_plan", row.id, { plan: event.target.value })} className="min-h-9 rounded-lg border border-black/10 bg-white px-2 text-[10px] dark:border-white/15 dark:bg-[#0e1510]"><option value="free">Free</option><option value="growth">Growth</option></select>}</div>{role === "owner" && <div className="mt-3 flex flex-wrap gap-2"><button disabled={working} onClick={() => grantOrganizationAccess(row)} className="min-h-8 rounded-lg border border-black/10 px-2.5 text-[10px] font-semibold dark:border-white/15">Grant access</button><button disabled={working} onClick={() => transferOrganization(row)} className="min-h-8 rounded-lg border border-black/10 px-2.5 text-[10px] font-semibold dark:border-white/15">Transfer owner</button><button disabled={working} onClick={() => row.suspended_at ? void runAdminAction("organization_restore", row.id) : suspendOrganization(row)} className="min-h-8 rounded-lg border border-amber-900/10 px-2.5 text-[10px] font-semibold text-amber-900 dark:border-amber-200/15 dark:text-amber-200">{row.suspended_at ? "Restore" : "Suspend"}</button><button disabled={working} onClick={() => deleteOrganization(row)} className="min-h-8 rounded-lg border border-red-900/10 px-2.5 text-[10px] font-semibold text-red-800 dark:border-red-200/15 dark:text-red-200">Delete</button></div>}</article>)}{filteredOrganizations.length === 0 && <p className="py-8 text-center text-xs text-black/40">No matching organizations.</p>}</div></section>}

        {tab === "Users" && <section className="rounded-2xl border border-black/[.07] bg-white p-4 dark:border-white/[.08] dark:bg-[#101612] sm:p-6"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-sm font-semibold">User accounts</h2><p className="mt-1 text-xs text-black/45 dark:text-white/45">Showing up to 100 most recently created · {role === "owner" ? "owner controls enabled" : "view only"}</p></div><SearchInput value={query} onChange={setQuery} placeholder="Search by name or email" /></div><div className="space-y-3">{filteredUsers.map((row) => <article key={row.id} className="rounded-xl border border-black/[.06] p-3 dark:border-white/[.08] sm:p-4"><div className="flex flex-wrap items-start gap-3"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold">{row.name}</h3><span className={`rounded-full px-2 py-1 text-[9px] ${row.banned ? "bg-red-50 text-red-800 dark:bg-red-300/10 dark:text-red-200" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-300/10 dark:text-emerald-200"}`}>{row.banned ? "Suspended" : "Active"}</span></div><p className="mt-1 break-all text-[10px] text-black/45 dark:text-white/45">{row.email}</p><p className="mt-1 text-[10px] text-black/40 dark:text-white/40">{row.organizations} memberships · {row.owned_organizations} owned organizations · joined {new Date(row.created_at).toLocaleDateString()}</p>{row.ban_reason && <p className="mt-1 text-[10px] text-red-800 dark:text-red-200">Reason: {row.ban_reason}</p>}</div></div>{role === "owner" && <div className="mt-3 flex flex-wrap gap-2"><button disabled={working} onClick={() => row.banned ? void runAdminAction("restore_user", row.id) : (() => { const reason = window.prompt(`Reason for suspending ${row.email}:`); if (reason?.trim()) void runAdminAction("suspend_user", row.id, { reason: reason.trim() }); })()} className="min-h-8 rounded-lg border border-amber-900/10 px-2.5 text-[10px] font-semibold text-amber-900 dark:border-amber-200/15 dark:text-amber-200">{row.banned ? "Restore account" : "Suspend account"}</button><button disabled={working} onClick={() => { const answer = window.prompt(`This permanently deletes ${row.email}. Organizations owned by this person must be deleted or transferred first. Type their email to confirm:`); if (answer === row.email) void runAdminAction("delete_user", row.id, { confirm: answer }); }} className="min-h-8 rounded-lg border border-red-900/10 px-2.5 text-[10px] font-semibold text-red-800 dark:border-red-200/15 dark:text-red-200">Delete account</button></div>}</article>)}{filteredUsers.length === 0 && <p className="py-8 text-center text-xs text-black/40">No matching users.</p>}</div><p className="mt-4 rounded-xl bg-[#f5f7f4] p-3 text-xs leading-5 text-black/55 dark:bg-white/[.04] dark:text-white/55"><KeyRound className="mr-1 inline h-3.5 w-3.5" />Secure password reset is waiting for the email integration. Admins cannot view users&apos; current passwords.</p></section>}

        {tab === "Traffic" && <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]"><section className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6"><h2 className="text-sm font-semibold">Daily page views and visitors</h2><div className="mt-6 space-y-3">{dailyMetrics.slice(-14).map((row) => <div key={row.day} className="grid grid-cols-[82px_1fr_65px] items-center gap-2 text-[10px] sm:grid-cols-[94px_1fr_110px]"><span className="text-black/50 dark:text-white/50">{row.day}</span><div className="h-2 overflow-hidden rounded-full bg-black/[.05] dark:bg-white/[.08]"><div className="h-full rounded-full bg-emerald-700" style={{ width: `${Math.min(100, (row.page_views / maxViews) * 100)}%` }} /></div><span className="text-right">{row.page_views} views · {row.unique_visitors} visitors</span></div>)}{dailyMetrics.length === 0 && <p className="py-8 text-xs text-black/45">Traffic appears here after tracking is deployed.</p>}</div><p className="mt-5 text-[10px] leading-5 text-black/40 dark:text-white/40">Traffic counts are approximate, browser-based, and exclude organization dashboards. No IP addresses or page query strings are stored.</p></section><section className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6"><h2 className="text-sm font-semibold">Most viewed pages</h2><p className="mt-1 text-xs text-black/45">Last 30 days</p><div className="mt-3 divide-y divide-black/[.06] dark:divide-white/[.08]">{popularPaths.map((row) => <div key={row.path} className="flex items-center justify-between gap-3 py-3 text-xs"><span className="truncate">{row.path}</span><span className="shrink-0 font-semibold">{row.views}</span></div>)}{popularPaths.length === 0 && <p className="py-6 text-xs text-black/45">No page data yet.</p>}</div></section></div>}

        {tab === "Staff & access" && <div className="grid gap-4 xl:grid-cols-[.8fr_1.2fr]"><section className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6"><h2 className="text-sm font-semibold">Staff access levels</h2><div className="mt-3 space-y-3">{Object.entries(roleInfo).map(([key, info]) => <article key={key} className="rounded-xl bg-[#f5f7f4] p-3 dark:bg-white/[.04]"><p className="text-xs font-semibold">{info.title}</p><p className="mt-1 text-[11px] leading-5 text-black/50 dark:text-white/50">{info.description}</p></article>)}</div><p className="mt-4 text-[10px] leading-5 text-black/40 dark:text-white/40">Only the platform owner can add or remove staff. New staff must already have an Invlyra account. Every staff change is recorded.</p></section><section className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6">{canManageStaff && <><h2 className="text-sm font-semibold">Grant platform staff access</h2><form onSubmit={(event) => void addStaff(event)} className="mt-3 grid gap-2 sm:grid-cols-[1.2fr_.8fr_auto]"><input className="min-h-10 rounded-xl border border-black/10 bg-white px-3 text-xs outline-none focus:border-emerald-700 dark:border-white/15 dark:bg-[#0e1510]" type="email" required maxLength={254} placeholder="staff@example.com" value={email} onChange={(event) => setEmail(event.target.value)} /><select className="min-h-10 rounded-xl border border-black/10 bg-white px-3 text-xs dark:border-white/15 dark:bg-[#0e1510]" value={staffRole} onChange={(event) => setStaffRole(event.target.value as typeof staffRole)}><option value="analyst">Analyst</option><option value="support">Support</option><option value="operations">Operations</option></select><button disabled={working} className="inline-flex min-h-10 items-center justify-center gap-1 rounded-xl bg-[#173c27] px-3 text-xs font-semibold text-white disabled:opacity-60">{working ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}Grant</button></form><p className="mt-2 text-[10px] leading-5 text-black/40 dark:text-white/40">They must already have an Invlyra account; no invitation email is sent.</p></>}
          <h3 className="mt-6 text-xs font-semibold">Active staff <span className="font-normal text-black/40">{staff.length}</span></h3><div className="mt-2 divide-y divide-black/[.06] dark:divide-white/[.08]">{staff.map((member) => <div key={member.email} className="flex flex-wrap items-center gap-2 py-3"><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{member.email}</p><p className="mt-1 text-[10px] text-black/40 dark:text-white/40">{roleInfo[member.role].title} · added {new Date(member.created_at).toLocaleDateString()}</p></div>{canManageStaff && <button disabled={working} onClick={() => void revokeStaff(member.email)} className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-red-900/10 px-2 text-[10px] font-semibold text-red-800 dark:border-red-300/15 dark:text-red-200"><Trash2 className="h-3 w-3" />Remove</button>}</div>)}{staff.length === 0 && <p className="py-5 text-xs text-black/45">No additional platform staff yet.</p>}</div></section></div>}

        {tab === "Audit log" && <section className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-6"><h2 className="text-sm font-semibold">Recent platform actions</h2><p className="mt-1 text-xs text-black/45 dark:text-white/45">Latest 12 administrative changes</p><div className="mt-3 divide-y divide-black/[.06] dark:divide-white/[.08]">{audit.map((row, index) => <article key={`${row.created_at}-${index}`} className="flex flex-wrap items-center gap-3 py-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#eaf2eb] text-[#173c27] dark:bg-emerald-300/10 dark:text-emerald-200"><Clock3 className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="text-xs font-semibold">{row.action.replaceAll("_", " ")}</p><p className="mt-1 break-all text-[10px] text-black/45 dark:text-white/45">{row.target_id} · by {row.actor_name}</p></div><time className="text-[10px] text-black/40 dark:text-white/40">{new Date(row.created_at).toLocaleString()}</time></article>)}{audit.length === 0 && <p className="py-6 text-xs text-black/45">Platform admin actions will appear here.</p>}</div></section>}
        {tab === "Account access" && <section className="max-w-2xl rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-7"><h2 className="text-base font-semibold">One Invlyra sign-in</h2><p className="mt-2 text-sm leading-6 text-black/55 dark:text-white/55">Platform administrators and staff use the same email and password as their regular Invlyra account. Your assigned platform role controls which admin pages and actions are available.</p><p className="mt-3 text-sm leading-6 text-black/55 dark:text-white/55">To change your password, use your Invlyra account sign-in and password recovery. This admin console does not have a separate password.</p></section>}
        <footer className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-black/[.07] py-4 text-[10px] text-black/40 dark:border-white/[.08] dark:text-white/40"><span>Revenue and payment status require Paystack. Plan labels show entitlements only.</span><Link href="/dashboard/admin-workspaces" className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300">Preview sector workspaces<ChevronRight className="h-3 w-3" /></Link></footer>
      </section>
    </div>
  </main>;
}

function Metric({ icon, label, value, note }: { icon: ReactNode; label: string; value: number; note: string }) {
  return <article className="rounded-2xl border border-black/[.07] bg-white p-4 dark:border-white/[.08] dark:bg-[#101612] sm:p-5"><div className="flex items-center justify-between"><p className="text-[10px] font-medium text-black/45 dark:text-white/45 sm:text-xs">{label}</p><span className="text-emerald-800/70 dark:text-emerald-200/70">{icon}</span></div><p className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{value.toLocaleString()}</p><p className="mt-1 text-[9px] leading-4 text-black/40 dark:text-white/40 sm:text-[10px]">{note}</p></article>;
}
function PlanBar({ title, count, total }: { title: string; count: number; total: number }) {
  return <div><div className="mb-2 flex justify-between text-xs"><span>{title}</span><span className="font-semibold">{count} <span className="font-normal text-black/40">({total ? Math.round(count / total * 100) : 0}%)</span></span></div><div className="h-2 rounded-full bg-black/[.05] dark:bg-white/[.08]"><div className="h-full rounded-full bg-emerald-700" style={{ width: `${total ? count / total * 100 : 0}%` }} /></div></div>;
}
function Signal({ icon, label, value }: { icon: ReactNode; label: string; value: number }) {
  return <div className="flex items-center gap-3 py-3"><span className="text-emerald-800/70 dark:text-emerald-200/70">{icon}</span><span className="flex-1 text-xs">{label}</span><span className="text-sm font-semibold">{value.toLocaleString()}</span></div>;
}
function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <input value={value} onChange={(event) => onChange(event.target.value)} className="min-h-10 w-full max-w-64 rounded-xl border border-black/10 bg-white px-3 text-xs outline-none focus:border-emerald-700 dark:border-white/15 dark:bg-[#0e1510]" placeholder={placeholder} />;
}

function PlatformAdminSignOut({ owner, compact }: { owner: boolean; compact?: boolean }) {
  if (!owner) return <SignOutButton compact={compact} />;
  return <button type="button" onClick={async () => { await fetch("/api/platform-admin/logout", { method: "POST" }); window.location.assign("/platform-admin/sign-in"); }} className={`inline-flex min-h-9 items-center justify-center rounded-lg border border-black/10 px-3 text-xs font-semibold text-black/55 hover:bg-black/[.04] dark:border-white/15 dark:text-white/60 dark:hover:bg-white/[.06] ${compact ? "" : "w-full"}`}>Sign out of platform admin</button>;
}
