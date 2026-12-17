"use client";

import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight, Building2, Check, CheckCheck, CirclePlus, DoorOpen, Globe2, KeyRound,
  Pencil, Phone, ReceiptText, Trash2, UsersRound, Wrench,
} from "lucide-react";
import OrganizationSwitcher from "../../components/OrganizationSwitcher";
import type { Organization } from "@/lib/organization-access";
import SignOutButton from "../../components/SignOutButton";
import EstateGrowthCheckoutButton from "../../components/EstateGrowthCheckoutButton";

  type EstateRecordType = "estate_unit" | "estate_visitor" | "estate_levy" | "estate_maintenance" | "estate_expense";
type EstateRecord = {
  id: string;
  type: EstateRecordType;
  title: string;
  status: string;
  details: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
};
type EstateProperty = { id: string; name: string; address: string | null; created_at: number };
export type EstateDashboardView = "overview" | "units" | "visitors" | "maintenance" | "charges" | "expenses";

const fieldClass = "mt-1.5 min-h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm text-[#18241b] outline-none placeholder:text-black/35 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-800/10 dark:border-white/15 dark:bg-[#0e1510] dark:text-white";
const cardClass = "rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612]";
const naira = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 });

function value(record: EstateRecord, key: string) {
  return String(record.details[key] ?? "");
}

function formatDate(value: string | number) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("en-NG", { dateStyle: "medium" }).format(date);
}

export default function EstateDashboard({
  organizationName,
  organizationId,
  organizations,
  userName,
  initialRecords,
  initialProperties,
  plan,
  role,
  managerCount,
  introOfferEligible,
  view,
  billingNotice,
}: {
  organizationName: string;
  organizationId: string;
  organizations: Organization[];
  userName: string;
  initialRecords: EstateRecord[];
  initialProperties: EstateProperty[];
  plan: "free" | "growth";
  role: "owner" | "admin" | "member";
  managerCount: number;
  introOfferEligible: boolean;
  view: EstateDashboardView;
  billingNotice?: "success" | "failed";
}) {
  const canManage = role !== "member";
  const [records, setRecords] = useState(initialRecords);
  const [properties, setProperties] = useState(initialProperties);
  const [activePropertyId, setActivePropertyId] = useState(initialProperties[0]?.id || "");
  const [newPropertyOpen, setNewPropertyOpen] = useState(false);
  const [visitorQuery, setVisitorQuery] = useState("");
  const [overdueOnly, setOverdueOnly] = useState(false);
  const [editingUnit, setEditingUnit] = useState<EstateRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const propertyRecords = records.filter((record) => record.details.propertyId === activePropertyId);
  const units = propertyRecords.filter((record) => record.type === "estate_unit");
  const visitors = propertyRecords.filter((record) => record.type === "estate_visitor");
  const visibleVisitors = plan === "growth" && visitorQuery.trim()
    ? visitors.filter((visitor) => `${visitor.title} ${value(visitor, "hostUnit")} ${value(visitor, "phone")} ${value(visitor, "purpose")} ${value(visitor, "passCode")}`.toLowerCase().includes(visitorQuery.trim().toLowerCase()))
    : visitors;
  const levies = propertyRecords.filter((record) => record.type === "estate_levy");
  const today = new Date().toISOString().slice(0, 10);
  const visibleLevies = overdueOnly
    ? levies.filter((record) => record.status === "unpaid" && value(record, "dueDate") && value(record, "dueDate") < today)
    : levies;
  const maintenance = propertyRecords.filter((record) => record.type === "estate_maintenance");
  const expenses = propertyRecords.filter((record) => record.type === "estate_expense");
  const totalUnitCount = records.filter((record) => record.type === "estate_unit").length;
  const unitLimit = plan === "growth" ? 100 : 20;
  const managerLimit = plan === "growth" ? 5 : 2;
  const isOverview = view === "overview";
  const navClass = (active: boolean) => `flex min-h-10 items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${active ? "bg-[#eaf2eb] font-semibold text-[#173c27] dark:bg-[#1a2a1e] dark:text-[#c1e6c9]" : "text-black/55 hover:bg-black/[.04] dark:text-white/55 dark:hover:bg-white/[.06]"}`;

  async function addProperty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canManage) return;
    setBusy(true);
    setMessage("");
    const values = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/estate/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: values.get("propertyName"), address: values.get("propertyAddress") }),
      });
      const result = await response.json().catch(() => ({})) as { property?: EstateProperty; error?: string };
      if (!response.ok || !result.property) throw new Error(result.error || "The property could not be added.");
      setProperties((current) => [...current, result.property!]);
      setActivePropertyId(result.property.id);
      setNewPropertyOpen(false);
      setMessage("Property added.");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "The property could not be added.");
    } finally {
      setBusy(false);
    }
  }
  const unpaidTotal = useMemo(() => levies
    .filter((record) => record.status === "unpaid")
    .reduce((total, record) => total + Number(record.details.amountKobo ?? 0), 0), [levies]);
  const expectedVisitors = visitors.filter((record) => record.status === "expected").length;

  async function readError(response: Response) {
    const result = await response.json().catch(() => ({})) as { error?: string };
    if (!response.ok) throw new Error(result.error || "The change could not be saved. Please try again.");
    return result;
  }

  async function submitRecord(event: FormEvent<HTMLFormElement>, type: EstateRecordType, edit?: EstateRecord) {
    event.preventDefault();
    if (!canManage) return;
    const formElement = event.currentTarget;
    setBusy(true);
    setMessage("");
    const form = new FormData(formElement);
    const payload: Record<string, unknown> = { type };
    for (const [key, raw] of form.entries()) payload[key] = String(raw).trim();
    if (type === "estate_levy") payload.amountNaira = Number(payload.amountNaira);

    try {
      if (edit) {
        const response = await fetch("/api/estate/records", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: edit.id, ...payload }),
        });
        const result = await readError(response) as { details: Record<string, unknown> };
        setRecords((current) => current.map((record) => record.id === edit.id
          ? { ...record, title: String(payload.unitNumber), details: result.details, updatedAt: Date.now() }
          : record));
        setEditingUnit(null);
        setMessage("Resident details updated.");
      } else {
        const response = await fetch("/api/estate/records", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await readError(response) as { record: EstateRecord };
        setRecords((current) => [result.record, ...current]);
        formElement.reset();
        setMessage(type === "estate_unit" ? "Unit added to the property register." : type === "estate_visitor" ? "Visitor pass created." : type === "estate_maintenance" ? "Maintenance request logged." : type === "estate_expense" ? "Expense recorded." : "Service charge added.");
      }
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "The change could not be saved. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function updateStatus(record: EstateRecord, status: string) {
    if (!canManage) return;
    setMessage("");
    try {
      const response = await fetch("/api/estate/records", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: record.id, status }),
      });
      const result = await readError(response) as { status: string; details: Record<string, unknown> };
      setRecords((current) => current.map((row) => row.id === record.id
        ? { ...row, status: result.status, details: result.details, updatedAt: Date.now() }
        : row));
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "The status could not be updated.");
    }
  }

  async function removeRecord(record: EstateRecord) {
    if (!canManage) return;
    if (!window.confirm(`Delete ${record.title} from this estate workspace?`)) return;
    setMessage("");
    try {
      const response = await fetch("/api/estate/records", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: record.id }),
      });
      await readError(response);
      setRecords((current) => current.filter((row) => row.id !== record.id));
      if (editingUnit?.id === record.id) setEditingUnit(null);
      setMessage("Record deleted.");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "The record could not be deleted.");
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7f4] text-[#18241b] dark:bg-[#0b100d] dark:text-white">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-black/[.07] bg-white/75 px-4 py-6 dark:border-white/[.08] dark:bg-[#0e1510] lg:flex">
          <Link href="/" className="mb-9 flex items-center gap-3 px-3">
            <Image src="/icons/invlyra-mark.svg" alt="" width={40} height={40} className="rounded-[14px]" />
            <span className="text-sm font-semibold tracking-tight">Invlyra</span>
          </Link>
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[.17em] text-black/35 dark:text-white/35">Estate workspace</p>
          <nav className="space-y-1 text-sm">
            <Link href="/dashboard/estate" className={navClass(isOverview)}><Building2 className="h-4 w-4" />Overview</Link>
            <Link href="/dashboard/estate/units" className={navClass(view === "units")}><UsersRound className="h-4 w-4" />Units & residents</Link>
            <Link href="/dashboard/estate/visitors" className={navClass(view === "visitors")}><KeyRound className="h-4 w-4" />Visitor gate</Link>
            <Link href="/dashboard/estate/maintenance" className={navClass(view === "maintenance")}><Wrench className="h-4 w-4" />Maintenance</Link>
            <Link href="/dashboard/estate/charges" className={navClass(view === "charges")}><ReceiptText className="h-4 w-4" />Service charges</Link>
            {plan === "growth" && <Link href="/dashboard/estate/expenses" className={navClass(view === "expenses")}><ReceiptText className="h-4 w-4" />Expenses & reports</Link>}
            <Link href="/dashboard/team" className={navClass(false)}><UsersRound className="h-4 w-4" />Team access</Link>
            <Link href="/dashboard/website" className={navClass(false)}><Globe2 className="h-4 w-4" />Website & domains</Link>
          </nav>
          <div className="mt-auto border-t border-black/[.07] pt-4 dark:border-white/[.08]">
            <p className="truncate px-3 pb-3 text-xs text-black/45 dark:text-white/45">{organizationName}</p>
            <SignOutButton />
          </div>
        </aside>

        <section className="min-w-0 flex-1 px-4 py-5 sm:px-7 sm:py-8 lg:px-10">
          <header className="mb-7 flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2 text-sm font-semibold lg:hidden"><Image src="/icons/invlyra-mark.svg" alt="" width={36} height={36} className="rounded-xl" />Invlyra</Link>
            <span className="hidden text-xs text-black/45 dark:text-white/45 lg:block">Estate & facility management</span>
            <div className="ml-auto flex items-center gap-2 sm:gap-3"><OrganizationSwitcher organizations={organizations} currentOrganizationId={organizationId} /><Link href="/dashboard/website" className="inline-flex h-9 items-center gap-2 rounded-xl border border-black/10 px-2.5 text-xs font-semibold text-black/60 hover:bg-black/[.04] dark:border-white/15 dark:text-white/60 dark:hover:bg-white/[.06]" aria-label="Website and domains"><Globe2 className="h-4 w-4" /><span className="hidden sm:inline">Website</span></Link><Link href="/dashboard/team" className="grid h-9 w-9 place-items-center rounded-xl border border-black/10 text-black/50 hover:bg-black/[.04] dark:border-white/15 dark:text-white/55 dark:hover:bg-white/[.06]" aria-label="Organization team access"><UsersRound className="h-4 w-4" /></Link><span className="hidden h-9 w-9 place-items-center rounded-full bg-[#dceade] text-xs font-bold text-[#173c27] dark:bg-[#1c3022] dark:text-emerald-200 sm:grid">{userName.slice(0, 1).toUpperCase()}</span><span className="lg:hidden"><SignOutButton compact /></span></div>
          </header>

          <nav aria-label="Estate dashboard sections" className="mb-5 flex gap-2 overflow-x-auto pb-2 lg:hidden">
            <Link href="/dashboard/estate" className={`min-h-10 shrink-0 rounded-full border px-4 py-2 text-xs font-semibold ${isOverview ? "border-[#173c27] bg-[#173c27] text-white" : "border-black/10 bg-white text-black/60 dark:border-white/15 dark:bg-[#101612] dark:text-white/60"}`}>Overview</Link>
            <Link href="/dashboard/estate/units" className={`min-h-10 shrink-0 rounded-full border px-4 py-2 text-xs font-semibold ${view === "units" ? "border-[#173c27] bg-[#173c27] text-white" : "border-black/10 bg-white text-black/60 dark:border-white/15 dark:bg-[#101612] dark:text-white/60"}`}>Units</Link>
            <Link href="/dashboard/estate/visitors" className={`min-h-10 shrink-0 rounded-full border px-4 py-2 text-xs font-semibold ${view === "visitors" ? "border-[#173c27] bg-[#173c27] text-white" : "border-black/10 bg-white text-black/60 dark:border-white/15 dark:bg-[#101612] dark:text-white/60"}`}>Visitors</Link>
            <Link href="/dashboard/estate/maintenance" className={`min-h-10 shrink-0 rounded-full border px-4 py-2 text-xs font-semibold ${view === "maintenance" ? "border-[#173c27] bg-[#173c27] text-white" : "border-black/10 bg-white text-black/60 dark:border-white/15 dark:bg-[#101612] dark:text-white/60"}`}>Maintenance</Link>
            <Link href="/dashboard/estate/charges" className={`min-h-10 shrink-0 rounded-full border px-4 py-2 text-xs font-semibold ${view === "charges" ? "border-[#173c27] bg-[#173c27] text-white" : "border-black/10 bg-white text-black/60 dark:border-white/15 dark:bg-[#101612] dark:text-white/60"}`}>Charges</Link>
            {plan === "growth" && <Link href="/dashboard/estate/expenses" className={`min-h-10 shrink-0 rounded-full border px-4 py-2 text-xs font-semibold ${view === "expenses" ? "border-[#173c27] bg-[#173c27] text-white" : "border-black/10 bg-white text-black/60 dark:border-white/15 dark:bg-[#101612] dark:text-white/60"}`}>Expenses</Link>}
            <Link href="/dashboard/estate/billing" className="min-h-10 shrink-0 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-black/60 dark:border-white/15 dark:bg-[#101612] dark:text-white/60">Billing</Link>
            <Link href="/dashboard/team" className="min-h-10 shrink-0 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-black/60 dark:border-white/15 dark:bg-[#101612] dark:text-white/60">Team</Link>
            <Link href="/dashboard/website" className="min-h-10 shrink-0 rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-semibold text-black/60 dark:border-white/15 dark:bg-[#101612] dark:text-white/60">Website</Link>
          </nav>

          {billingNotice === "success" && <p role="status" className="mb-5 rounded-xl border border-emerald-900/10 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">Payment confirmed. Estate Growth is now active for this organization.</p>}
          {billingNotice === "failed" && <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">Payment was not confirmed. No Growth access was added. You can retry checkout when ready.</p>}
          <div className="mb-5 flex justify-end"><Link href="/dashboard/estate/billing" className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-black/10 bg-white px-3 text-xs font-semibold dark:border-white/15 dark:bg-[#101612]"><ReceiptText className="h-3.5 w-3.5" />Billing and payments</Link></div>
          {plan === "free" && canManage && isOverview && <section className="mb-6 grid gap-3 rounded-2xl border border-emerald-900/10 bg-white p-4 dark:border-emerald-200/10 dark:bg-[#101612] sm:grid-cols-[1fr_auto_auto] sm:items-center"><div><p className="text-sm font-semibold">Upgrade Estate to Growth</p><p className="mt-1 text-xs leading-5 text-black/55 dark:text-white/55">Monthly is ₦15,000. {introOfferEligible ? "Your first annual plan is ₦150,000 for year one and includes one .com, .app, or .site domain for that year; renewal is ₦180,000." : "Annual billing is ₦180,000 per year; this account has used its first-plan offer."} Plans renew automatically by card until cancelled.</p></div><EstateGrowthCheckoutButton cycle="monthly" label="Monthly · ₦15,000" /><EstateGrowthCheckoutButton cycle="yearly" label={introOfferEligible ? "First year · ₦150,000" : "Yearly · ₦180,000"} /></section>}

          <div id="overview" className="mx-auto max-w-6xl">
            <section className={isOverview ? "mb-6 overflow-hidden rounded-[28px] bg-[#102218] p-6 text-white sm:p-9" : "hidden"}>
              <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                <div className="max-w-2xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.14em] text-white/65"><Building2 className="h-3.5 w-3.5" />Estate & Facility · {plan === "growth" ? "Growth" : "Free"} plan</span><h1 className="mt-5 text-3xl font-light tracking-tight sm:text-4xl">Welcome, {userName.split(" ")[0]}.</h1><p className="mt-2 text-sm leading-6 text-white/60">{organizationName} · manage your residents, visitors, and estate charges in one place.</p></div>
                <Link href="/dashboard/estate/units" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#142319] transition hover:bg-white/90">Open property register<ArrowRight className="h-4 w-4" /></Link>
              </div>
            </section>

            <section className={isOverview ? "mb-6 rounded-2xl border border-black/[.07] bg-white p-4 dark:border-white/[.08] dark:bg-[#101612] sm:flex sm:items-center sm:justify-between sm:gap-5" : "hidden"}>
              <div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-3 text-xs"><span className="font-semibold">Estate {plan === "growth" ? "Growth" : "Free"} plan</span><span className="text-black/50 dark:text-white/50">{totalUnitCount}/{unitLimit} units · {managerCount}/{managerLimit} managers</span></div><div className="mt-2 h-2 overflow-hidden rounded-full bg-black/[.06] dark:bg-white/[.08]"><div className="h-full rounded-full bg-emerald-700 transition-all" style={{ width: `${Math.min(100, (totalUnitCount / unitLimit) * 100)}%` }} /></div></div>
              {plan === "free" && <p className="mt-3 text-xs leading-5 text-black/50 dark:text-white/50 sm:mt-0 sm:max-w-xs">Growth supports up to 100 units and 5 managers. Paid activation will open with billing.</p>}
            </section>
            {!canManage && <p className="mb-6 rounded-xl border border-black/[.07] bg-white px-4 py-3 text-sm text-black/55 dark:border-white/[.08] dark:bg-[#101612] dark:text-white/55">You have view-only access to this estate. Contact an organization owner or admin to change records.</p>}

            <section className="mb-6 rounded-2xl border border-black/[.07] bg-white p-4 dark:border-white/[.08] dark:bg-[#101612]">
              <div className="flex flex-wrap items-center gap-3"><label className="min-w-[14rem] flex-1 text-xs font-medium text-black/55 dark:text-white/55">Property<select className={fieldClass} value={activePropertyId} onChange={(event) => { setActivePropertyId(event.target.value); setEditingUnit(null); }}><option value="" disabled>Select a property</option>{properties.map((property) => <option key={property.id} value={property.id}>{property.name}</option>)}</select></label>{plan === "growth" && canManage ? <button type="button" onClick={() => setNewPropertyOpen((open) => !open)} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-black/10 px-4 text-xs font-semibold dark:border-white/15"><CirclePlus className="h-3.5 w-3.5" />Add property</button> : plan === "growth" ? <p className="mt-5 text-xs text-black/45 dark:text-white/45">Only owners and admins can add properties.</p> : <p className="mt-5 text-xs text-black/45 dark:text-white/45">Free includes one property. Multiple properties are part of Growth.</p>}</div>
              {newPropertyOpen && canManage && <form onSubmit={(event) => void addProperty(event)} className="mt-4 grid gap-3 border-t border-black/[.06] pt-4 dark:border-white/[.08] sm:grid-cols-2"><label className="text-xs font-medium text-black/60 dark:text-white/60">Property name<input className={fieldClass} name="propertyName" minLength={2} maxLength={100} required placeholder="North Estate" /></label><label className="text-xs font-medium text-black/60 dark:text-white/60">Address (optional)<input className={fieldClass} name="propertyAddress" maxLength={300} placeholder="Street, city" /></label><div><button disabled={busy} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#173c27] px-4 text-xs font-semibold text-white disabled:opacity-60"><CirclePlus className="h-3.5 w-3.5" />Save property</button></div></form>}
            </section>

            <div className={isOverview ? "mb-8 grid gap-3 sm:grid-cols-3" : "hidden"}>
              <Metric icon={<UsersRound className="h-4 w-4" />} label="Registered units" value={units.length.toLocaleString("en-NG")} />
              <Metric icon={<DoorOpen className="h-4 w-4" />} label="Visitors expected" value={expectedVisitors.toLocaleString("en-NG")} />
              <Metric icon={<ReceiptText className="h-4 w-4" />} label="Unpaid estate charges" value={naira.format(unpaidTotal / 100)} />
            </div>

            {message && <p role="status" className="mb-5 rounded-xl border border-emerald-900/10 bg-emerald-50 px-4 py-3 text-sm text-emerald-950 dark:border-emerald-200/10 dark:bg-emerald-200/[.07] dark:text-emerald-100">{message}</p>}

            <div className={isOverview ? "grid gap-5 xl:grid-cols-2" : "space-y-5"}>
              <section className={view === "overview" || view === "units" ? cardClass : "hidden"}>
                <SectionHeading icon={<UsersRound className="h-4 w-4" />} eyebrow="Property register" title="Units & residents" description="Keep each unit’s primary resident and phone number easy to find." />
                {canManage && <form key={editingUnit?.id || "new-unit"} onSubmit={(event) => submitRecord(event, "estate_unit", editingUnit || undefined)} className="mt-5 grid gap-3 sm:grid-cols-2">
                  <input type="hidden" name="propertyId" value={editingUnit ? value(editingUnit, "propertyId") : activePropertyId} />
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Unit number<input className={fieldClass} name="unitNumber" required maxLength={40} defaultValue={editingUnit ? value(editingUnit, "unitNumber") : ""} placeholder="A-12" /></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Resident name<input className={fieldClass} name="residentName" required maxLength={100} defaultValue={editingUnit ? value(editingUnit, "residentName") : ""} placeholder="Resident's full name" /></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Phone number<input className={fieldClass} name="phone" type="tel" required maxLength={40} defaultValue={editingUnit ? value(editingUnit, "phone") : ""} placeholder="080…" /></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Email (optional)<input className={fieldClass} name="email" type="email" maxLength={254} defaultValue={editingUnit ? value(editingUnit, "email") : ""} placeholder="resident@example.com" /></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60 sm:col-span-2">Notes (optional)<input className={fieldClass} name="notes" maxLength={500} defaultValue={editingUnit ? value(editingUnit, "notes") : ""} placeholder="Building, block, or useful access notes" /></label>
                  <div className="flex gap-2 sm:col-span-2"><button disabled={busy || (!editingUnit && units.length >= unitLimit)} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#173c27] px-4 text-xs font-semibold text-white disabled:opacity-60">{editingUnit ? <Pencil className="h-3.5 w-3.5" /> : <CirclePlus className="h-3.5 w-3.5" />}{editingUnit ? "Save changes" : units.length >= unitLimit ? "Unit limit reached" : "Add resident"}</button>{editingUnit && <button type="button" onClick={() => setEditingUnit(null)} className="min-h-10 rounded-xl border border-black/10 px-4 text-xs font-semibold dark:border-white/15">Cancel</button>}</div>
                </form>}
                <div className="mt-5 divide-y divide-black/[.06] dark:divide-white/[.08]">
                  {units.length === 0 ? <EmptyState title="No residents added yet" text="Add your first unit and resident above to start the property register." /> : units.map((unit) => <article key={unit.id} className="flex items-center gap-3 py-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eaf2eb] text-xs font-semibold text-[#244f30] dark:bg-[#1a2a1e] dark:text-[#c1e6c9]">{value(unit, "unitNumber").slice(0, 4)}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{value(unit, "residentName")}</p><p className="mt-0.5 flex items-center gap-1.5 text-xs text-black/45 dark:text-white/45"><Phone className="h-3 w-3" />{value(unit, "phone")} · Unit {value(unit, "unitNumber")}</p></div>{canManage && <><button onClick={() => setEditingUnit(unit)} aria-label={`Edit ${value(unit, "unitNumber")}`} className="grid h-9 w-9 place-items-center rounded-lg text-black/45 hover:bg-black/[.04] dark:text-white/45 dark:hover:bg-white/[.06]"><Pencil className="h-4 w-4" /></button><button onClick={() => removeRecord(unit)} aria-label={`Delete ${value(unit, "unitNumber")}`} className="grid h-9 w-9 place-items-center rounded-lg text-black/35 hover:bg-red-50 hover:text-red-700 dark:text-white/35 dark:hover:bg-red-950/30 dark:hover:text-red-300"><Trash2 className="h-4 w-4" /></button></>}</article>)}
                </div>
              </section>

              <section className={view === "overview" || view === "visitors" ? cardClass : "hidden"}>
                <SectionHeading icon={<KeyRound className="h-4 w-4" />} eyebrow="Gate desk" title="Visitor passes" description="Create a six-digit gate pass and record arrivals and departures." />
                {units.length === 0 ? <div className="mt-5"><EmptyState title="Add a resident first" text="Visitor passes are linked to a host unit. Add the unit in the property register to get started." /></div> : canManage ? <form onSubmit={(event) => submitRecord(event, "estate_visitor")} className="mt-5 grid gap-3 sm:grid-cols-2">
                  <input type="hidden" name="propertyId" value={activePropertyId} />
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Visitor name<input className={fieldClass} name="guestName" required maxLength={100} placeholder="Visitor's full name" /></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Host unit<select className={fieldClass} name="hostUnit" required defaultValue=""><option value="" disabled>Select a unit</option>{units.map((unit) => <option key={unit.id} value={value(unit, "unitNumber")}>Unit {value(unit, "unitNumber")} · {value(unit, "residentName")}</option>)}</select></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Visitor phone<input className={fieldClass} name="phone" type="tel" required maxLength={40} placeholder="080…" /></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Visit date<input className={fieldClass} name="visitDate" type="date" defaultValue={new Date().toISOString().slice(0, 10)} /></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60 sm:col-span-2">Purpose (optional)<input className={fieldClass} name="purpose" maxLength={160} placeholder="Delivery, family visit…" /></label>
                  <button disabled={busy} className="inline-flex min-h-10 w-fit items-center gap-2 rounded-xl bg-[#173c27] px-4 text-xs font-semibold text-white disabled:opacity-60"><CirclePlus className="h-3.5 w-3.5" />Create gate pass</button>
                </form> : null}
                {plan === "growth" && visitors.length > 0 && <input className={`${fieldClass} mt-5`} value={visitorQuery} onChange={(event) => setVisitorQuery(event.target.value)} placeholder="Search visitor name, unit, phone, or pass code" aria-label="Search visitor history" />}
                <div className="mt-5 space-y-3">
                  {visitors.length === 0 ? <EmptyState title="No visitor passes today" text="New gate passes will appear here for the gate team." /> : visibleVisitors.length === 0 ? <EmptyState title="No matching visitors" text="Try another name, unit, phone number, or pass code." /> : visibleVisitors.map((visitor) => <article key={visitor.id} className="rounded-xl border border-black/[.06] p-4 dark:border-white/[.08]"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold">{value(visitor, "guestName")}</p><p className="mt-1 text-xs text-black/45 dark:text-white/45">Host: Unit {value(visitor, "hostUnit")} · {formatDate(value(visitor, "visitDate"))}</p><p className="mt-1 text-xs text-black/45 dark:text-white/45">{value(visitor, "phone")}{value(visitor, "purpose") ? ` · ${value(visitor, "purpose")}` : ""}</p></div><div className="text-right"><p className="font-mono text-xl font-semibold tracking-[.2em] text-[#173c27] dark:text-[#c1e6c9]">{value(visitor, "passCode")}</p><StatusBadge status={visitor.status} /></div></div><div className="mt-3 flex flex-wrap gap-2">{canManage && visitor.status === "expected" && <ActionButton onClick={() => updateStatus(visitor, "checked_in")}><DoorOpen className="h-3.5 w-3.5" />Check in</ActionButton>}{canManage && visitor.status === "checked_in" && <ActionButton onClick={() => updateStatus(visitor, "checked_out")}><CheckCheck className="h-3.5 w-3.5" />Check out</ActionButton>}{canManage && visitor.status === "expected" && <ActionButton onClick={() => updateStatus(visitor, "cancelled")}>Cancel pass</ActionButton>}{canManage && <ActionButton onClick={() => removeRecord(visitor)}><Trash2 className="h-3.5 w-3.5" />Delete</ActionButton>}</div></article>)}
                </div>
              </section>

              <section className={`${view === "overview" || view === "charges" ? cardClass : "hidden"} xl:col-span-2`}>
                <div className="flex flex-wrap items-start justify-between gap-3"><SectionHeading icon={<ReceiptText className="h-4 w-4" />} eyebrow="Estate accounts" title="Service charges & levies" description="Record a charge for a unit, track payment, and see the outstanding balance." />{plan === "growth" && <button type="button" onClick={() => setOverdueOnly((current) => !current)} className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-black/10 px-3 text-xs font-semibold dark:border-white/15">{overdueOnly ? "Show all charges" : "Overdue view"}</button>}</div>
                {units.length === 0 ? <div className="mt-5"><EmptyState title="Add a resident first" text="Charges are assigned to a registered unit. Add the unit in the property register to begin." /></div> : canManage ? <form onSubmit={(event) => submitRecord(event, "estate_levy")} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <input type="hidden" name="propertyId" value={activePropertyId} />
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Unit<select className={fieldClass} name="unitNumber" required defaultValue=""><option value="" disabled>Select a unit</option>{units.map((unit) => <option key={unit.id} value={value(unit, "unitNumber")}>Unit {value(unit, "unitNumber")} · {value(unit, "residentName")}</option>)}</select></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Charge type<select className={fieldClass} name="chargeType" required defaultValue="service_charge"><option value="service_charge">Service charge</option>{plan === "growth" && <option value="diesel_levy">Diesel levy</option>}</select></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Charge period<input className={fieldClass} name="period" required maxLength={60} placeholder="December 2026" /></label>
                  {plan === "growth" && <label className="text-xs font-medium text-black/60 dark:text-white/60">Due date (optional)<input className={fieldClass} name="dueDate" type="date" /></label>}
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Amount (₦)<input className={fieldClass} name="amountNaira" type="number" min="0.01" step="0.01" required placeholder="25000" /></label>
                  <div className="flex items-end"><button disabled={busy} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#173c27] px-4 text-xs font-semibold text-white disabled:opacity-60"><CirclePlus className="h-3.5 w-3.5" />Add charge</button></div>
                </form> : null}
                <div className="mt-5 overflow-hidden rounded-xl border border-black/[.06] dark:border-white/[.08]">
                  {levies.length === 0 ? <EmptyState title="No estate charges recorded" text="Charges you create will show their type, unit, billing period, payment status, and amount here." /> : visibleLevies.length === 0 ? <EmptyState title="No overdue charges" text="There are no unpaid charges past their due date." /> : <div className="divide-y divide-black/[.06] dark:divide-white/[.08]">{visibleLevies.map((levy) => { const isOverdue = levy.status === "unpaid" && Boolean(value(levy, "dueDate")) && value(levy, "dueDate") < today; return <article key={levy.id} className="flex flex-wrap items-center gap-3 px-4 py-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f2f4f1] text-[#4d5a50] dark:bg-white/[.06] dark:text-white/65"><ReceiptText className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{levy.details.chargeType === "diesel_levy" ? "Diesel levy" : "Service charge"} · Unit {value(levy, "unitNumber")} · {value(levy, "period")}</p><p className="mt-0.5 text-xs text-black/45 dark:text-white/45">{value(levy, "residentName")}{value(levy, "dueDate") ? ` · Due ${formatDate(value(levy, "dueDate"))}` : ""}{levy.status === "paid" && levy.details.paidAt ? ` · Paid ${formatDate(Number(levy.details.paidAt))}` : ""}</p></div><StatusBadge status={isOverdue ? "overdue" : levy.status} /><p className="min-w-28 text-right text-sm font-semibold">{naira.format(Number(levy.details.amountKobo ?? 0) / 100)}</p><div className="flex gap-2">{canManage && (levy.status === "unpaid" ? <ActionButton onClick={() => updateStatus(levy, "paid")}><Check className="h-3.5 w-3.5" />Mark paid</ActionButton> : <ActionButton onClick={() => updateStatus(levy, "unpaid")}>Mark unpaid</ActionButton>)}{canManage && <ActionButton onClick={() => removeRecord(levy)}><Trash2 className="h-3.5 w-3.5" />Delete</ActionButton>}</div></article>; })}</div>}
                </div>
              </section>
              <section className={`${view === "overview" || view === "maintenance" ? cardClass : "hidden"} xl:col-span-2`}>
                <SectionHeading icon={<Wrench className="h-4 w-4" />} eyebrow="Property care" title="Maintenance requests" description={plan === "growth" ? "Assign responsibility and move each repair through to completion." : "Keep a clear log of repair needs. Growth adds assignment and progress tracking."} />
                {units.length === 0 ? <div className="mt-5"><EmptyState title="Add a resident first" text="Maintenance requests are linked to a property unit. Add a unit to begin." /></div> : canManage ? <form onSubmit={(event) => submitRecord(event, "estate_maintenance")} className="mt-5 grid gap-3 sm:grid-cols-2">
                  <input type="hidden" name="propertyId" value={activePropertyId} />
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Unit<select className={fieldClass} name="unitNumber" required defaultValue=""><option value="" disabled>Select a unit</option>{units.map((unit) => <option key={unit.id} value={value(unit, "unitNumber")}>Unit {value(unit, "unitNumber")} · {value(unit, "residentName")}</option>)}</select></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60">Request title<input className={fieldClass} name="summary" required maxLength={120} placeholder="Leaking kitchen tap" /></label>
                  <label className="text-xs font-medium text-black/60 dark:text-white/60 sm:col-span-2">What needs attention?<textarea className={`${fieldClass} min-h-20 py-3`} name="description" required maxLength={1000} placeholder="Describe the issue and any helpful details." /></label>
                  {plan === "growth" && <label className="text-xs font-medium text-black/60 dark:text-white/60">Assign to<input className={fieldClass} name="assignedTo" maxLength={100} placeholder="Team member" /></label>}
                  <div className="flex items-end"><button disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#173c27] px-4 text-xs font-semibold text-white disabled:opacity-60"><CirclePlus className="h-3.5 w-3.5" />Log request</button></div>
                </form> : null}
                <div className="mt-5 space-y-3">
                  {maintenance.length === 0 ? <EmptyState title="No maintenance requests yet" text="New repair needs will appear here for the management team." /> : maintenance.map((item) => <article key={item.id} className="flex flex-wrap items-start gap-3 rounded-xl border border-black/[.06] p-4 dark:border-white/[.08]"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#f2f4f1] text-[#4d5a50] dark:bg-white/[.06] dark:text-white/65"><Wrench className="h-4 w-4" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold">{item.title}</p><StatusBadge status={item.status} /></div><p className="mt-1 text-xs text-black/45 dark:text-white/45">Unit {value(item, "unitNumber")} · {value(item, "residentName")}{value(item, "assignedTo") ? ` · Assigned to ${value(item, "assignedTo")}` : ""}</p><p className="mt-2 text-sm leading-5 text-black/65 dark:text-white/65">{value(item, "description")}</p><div className="mt-3 flex flex-wrap gap-2">{canManage && plan === "growth" && item.status !== "resolved" && <><ActionButton onClick={() => updateStatus(item, item.status === "in_progress" ? "open" : "in_progress")}>{item.status === "in_progress" ? "Reopen" : "Mark in progress"}</ActionButton><ActionButton onClick={() => updateStatus(item, "resolved")}><Check className="h-3.5 w-3.5" />Resolve</ActionButton></>}{canManage && <ActionButton onClick={() => removeRecord(item)}><Trash2 className="h-3.5 w-3.5" />Delete</ActionButton>}</div></div></article>)}
                </div>
              </section>
              <section className={`${view === "overview" || view === "expenses" ? cardClass : "hidden"} xl:col-span-2`}>
                <div className="flex flex-wrap items-start justify-between gap-3"><SectionHeading icon={<ReceiptText className="h-4 w-4" />} eyebrow="Growth tools" title="Property expenses" description="Keep operating costs with the property records and export a complete estate report." />{plan === "growth" && <a href="/api/estate/reports" className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-black/10 px-3 text-xs font-semibold dark:border-white/15"><ArrowRight className="h-3.5 w-3.5" />Download CSV report</a>}</div>
                {plan === "growth" ? <>
                  {canManage && <form onSubmit={(event) => submitRecord(event, "estate_expense")} className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <input type="hidden" name="propertyId" value={activePropertyId} />
                    <label className="text-xs font-medium text-black/60 dark:text-white/60">Expense<input className={fieldClass} name="expenseTitle" required maxLength={120} placeholder="Generator servicing" /></label>
                    <label className="text-xs font-medium text-black/60 dark:text-white/60">Category<input className={fieldClass} name="category" required maxLength={80} placeholder="Repairs" /></label>
                    <label className="text-xs font-medium text-black/60 dark:text-white/60">Amount (₦)<input className={fieldClass} name="amountNaira" type="number" min="0.01" step="0.01" required placeholder="25000" /></label>
                    <label className="text-xs font-medium text-black/60 dark:text-white/60">Date<input className={fieldClass} name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} /></label>
                    <label className="text-xs font-medium text-black/60 dark:text-white/60 sm:col-span-2 lg:col-span-3">Notes (optional)<input className={fieldClass} name="notes" maxLength={500} placeholder="Supplier, receipt reference, or details" /></label>
                    <div className="flex items-end"><button disabled={busy} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#173c27] px-4 text-xs font-semibold text-white disabled:opacity-60"><CirclePlus className="h-3.5 w-3.5" />Record expense</button></div>
                  </form>}
                  <div className="mt-5 divide-y divide-black/[.06] dark:divide-white/[.08]">{expenses.length === 0 ? <EmptyState title="No property expenses recorded" text="Add operating costs to include them in the estate report." /> : expenses.map((expense) => <article key={expense.id} className="flex flex-wrap items-center gap-3 py-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f2f4f1] text-[#4d5a50] dark:bg-white/[.06] dark:text-white/65"><ReceiptText className="h-4 w-4" /></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{expense.title} · {value(expense, "category")}</p><p className="mt-1 text-xs text-black/45 dark:text-white/45">{formatDate(value(expense, "date"))}{value(expense, "notes") ? ` · ${value(expense, "notes")}` : ""}</p></div><p className="text-sm font-semibold">{naira.format(Number(expense.details.amountKobo || 0) / 100)}</p>{canManage && <ActionButton onClick={() => removeRecord(expense)}><Trash2 className="h-3.5 w-3.5" />Delete</ActionButton>}</article>)}</div>
                </> : <div className="mt-5 rounded-xl bg-[#f5f7f4] p-4 text-sm leading-6 text-black/55 dark:bg-white/[.04] dark:text-white/55">Expense tracking and report exports unlock on Estate Growth at ₦15,000 monthly, or ₦150,000 for the account's first annual year then ₦180,000 yearly.</div>}
              </section>
            </div>

            <footer className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-black/[.07] py-5 text-xs text-black/40 dark:border-white/[.08] dark:text-white/40"><span>Private estate workspace · {organizationName}</span><Link href="/contact" className="hover:text-black dark:hover:text-white">Get help</Link></footer>
          </div>
        </section>
      </div>
    </main>
  );
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return <article className={cardClass}><div className="flex items-center justify-between"><p className="text-xs font-medium text-black/45 dark:text-white/45">{label}</p><span className="text-emerald-800/65 dark:text-emerald-300/65">{icon}</span></div><p className="mt-4 text-xl font-semibold tracking-tight">{value}</p></article>;
}

function SectionHeading({ icon, eyebrow, title, description }: { icon: ReactNode; eyebrow: string; title: string; description: string }) {
  return <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eaf2eb] text-[#244f30] dark:bg-[#1a2a1e] dark:text-[#c1e6c9]">{icon}</span><div><p className="text-[10px] font-semibold uppercase tracking-[.15em] text-emerald-800 dark:text-emerald-300">{eyebrow}</p><h2 className="mt-1 text-lg font-semibold tracking-tight">{title}</h2><p className="mt-1 text-xs leading-5 text-black/45 dark:text-white/45">{description}</p></div></div>;
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return <div className="px-4 py-6 text-center"><p className="text-sm font-medium">{title}</p><p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-black/45 dark:text-white/45">{text}</p></div>;
}

function StatusBadge({ status }: { status: string }) {
  const label: Record<string, string> = { expected: "Expected", checked_in: "Checked in", checked_out: "Checked out", cancelled: "Cancelled", paid: "Paid", unpaid: "Unpaid", overdue: "Overdue", logged: "Logged", open: "Open", in_progress: "In progress", resolved: "Resolved" };
  const active = status === "paid" || status === "checked_in" || status === "checked_out" || status === "resolved";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-medium ${active ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-300/10 dark:text-emerald-200" : status === "cancelled" ? "bg-black/[.05] text-black/45 dark:bg-white/[.07] dark:text-white/45" : "bg-amber-50 text-amber-900 dark:bg-amber-300/10 dark:text-amber-200"}`}>{label[status] || status}</span>;
}

function ActionButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button onClick={onClick} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-black/10 px-2.5 text-[10px] font-semibold transition hover:bg-black/[.03] dark:border-white/15 dark:hover:bg-white/[.06]">{children}</button>;
}
