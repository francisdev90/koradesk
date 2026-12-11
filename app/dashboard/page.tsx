import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Building2, CreditCard, Globe2, LayoutDashboard,
  ShieldCheck, Pill, GraduationCap, Store,
} from "lucide-react";
import SignOutButton from "../components/SignOutButton";
import { createAuth, type Sector } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

const sectorDetails: Record<Sector, { title: string; nav: string; icon: typeof Building2; note: string; tools: { title: string; text: string }[] }> = {
  estate: {
    title: "Estate management", nav: "Property register", icon: Building2,
    note: "Resident, visitor, maintenance, and service charge records for your community.",
    tools: [{ title: "Units and residents", text: "Keep unit details and resident contacts together." }, { title: "Visitor check-ins", text: "Keep a clear record of arrivals and departures." }, { title: "Repairs and service charges", text: "Follow maintenance requests and estate costs." }],
  },
  pharmacy: {
    title: "Pharmacy", nav: "Dispensary", icon: Pill,
    note: "A dedicated place for medicine stock, expiry dates, dispensing, and sales.",
    tools: [{ title: "Medicine register", text: "Organize products, quantities, and expiry dates." }, { title: "Counter sales", text: "Keep a record of medicines dispensed and sold." }, { title: "Suppliers", text: "Keep supplier details and purchase records close by." }],
  },
  security: {
    title: "Security services", nav: "Duty roster", icon: ShieldCheck,
    note: "Guard assignments, shift handovers, incidents, and vehicle records for your team.",
    tools: [{ title: "Guard roster", text: "Organize personnel, sites, and shift assignments." }, { title: "Incident register", text: "Record reports and the next supervisor follow-up." }, { title: "Fleet records", text: "Keep fuel, maintenance, and vehicle costs visible." }],
  },
  schools: {
    title: "School or academy", nav: "School office", icon: GraduationCap,
    note: "Learner records, classes, attendance, fees, and family contacts in one school account.",
    tools: [{ title: "Learner register", text: "Organize student details and family contacts." }, { title: "Classes and attendance", text: "Keep class lists and daily attendance together." }, { title: "Fees and reports", text: "Keep fee records and school summaries in view." }],
  },
  business: {
    title: "Business", nav: "Sales desk", icon: Store,
    note: "Product records, sales, customer details, and expenses for your business.",
    tools: [{ title: "Product catalogue", text: "Organize stock and product details." }, { title: "Daily sales", text: "Keep sales and expenses in a clear record." }, { title: "Customers and suppliers", text: "Keep useful business contacts easy to find." }],
  },
};

export const runtime = "edge";

export default async function DashboardPage() {
  const env = getCloudflareEnv();
  const auth = createAuth(env);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in");

  const user = session.user as typeof session.user & { organizationName?: string; sector?: string };
  let organizationName = user.organizationName || "Your organization";
  let sectorValue = user.sector;
  const profile = await env.DB.prepare(
    "SELECT name, sector FROM organization_profiles WHERE owner_user_id = ? LIMIT 1",
  ).bind(session.user.id).first<{ name: string; sector: string }>();
  if (profile) {
    organizationName = profile.name;
    sectorValue = profile.sector;
  }

  if (!sectorValue || !(sectorValue in sectorDetails)) redirect("/sign-up");
  const sector = sectorDetails[sectorValue as Sector];
  const SectorIcon = sector.icon;

  return (
    <main className="min-h-screen bg-[#f5f7f4] text-[#18241b] dark:bg-[#0b100d] dark:text-white">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-black/[.07] bg-white/75 px-4 py-6 dark:border-white/[.08] dark:bg-[#0e1510] lg:flex">
          <Link href="/" className="mb-9 flex items-center gap-3 px-3">
            <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#173c27] text-sm font-bold text-white">KD</span>
            <span className="text-sm font-semibold tracking-tight">KoraDesk</span>
          </Link>
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[.17em] text-black/35 dark:text-white/35">Your account</p>
          <nav className="space-y-1">
            <a href="#overview" className="flex items-center gap-3 rounded-xl bg-[#eaf2eb] px-3 py-2.5 text-sm font-semibold text-[#173c27] dark:bg-[#1a2a1e] dark:text-[#c1e6c9]"><LayoutDashboard className="h-4 w-4" />Overview</a>
            <a href="#sector-tools" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-black/55 transition hover:bg-black/[.04] dark:text-white/55 dark:hover:bg-white/[.06]"><SectorIcon className="h-4 w-4" />{sector.nav}</a>
            <a href="#website" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-black/55 transition hover:bg-black/[.04] dark:text-white/55 dark:hover:bg-white/[.06]"><Globe2 className="h-4 w-4" />Website</a>
            <a href="#domains" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-black/55 transition hover:bg-black/[.04] dark:text-white/55 dark:hover:bg-white/[.06]"><Globe2 className="h-4 w-4" />Domains</a>
            <a href="#plan" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-black/55 transition hover:bg-black/[.04] dark:text-white/55 dark:hover:bg-white/[.06]"><CreditCard className="h-4 w-4" />Plan and billing</a>
          </nav>
          <div className="mt-auto border-t border-black/[.07] pt-4 dark:border-white/[.08]">
            <p className="truncate px-3 pb-3 text-xs text-black/45 dark:text-white/45">{session.user.email}</p>
            <SignOutButton />
          </div>
        </aside>

        <section className="min-w-0 flex-1 px-5 py-5 sm:px-8 sm:py-8 lg:px-10">
          <header className="mb-8 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2 text-sm font-semibold lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#173c27] text-xs font-bold text-white">KD</span>KoraDesk</Link>
            <div className="hidden text-xs text-black/45 dark:text-white/45 lg:block">Your organization account</div>
            <div className="ml-auto flex items-center gap-3">
              <div className="lg:hidden"><SignOutButton compact /></div>
              <span className="hidden max-w-64 truncate text-xs text-black/50 dark:text-white/50 sm:block">{organizationName}</span>
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#dceade] text-xs font-bold text-[#173c27] dark:bg-[#1c3022] dark:text-[#c1e6c9]">{session.user.name.slice(0, 1).toUpperCase()}</span>
            </div>
          </header>

          <div id="overview" className="mx-auto max-w-6xl">
            <div className="mb-8 flex flex-col justify-between gap-5 rounded-[28px] bg-[#102218] p-6 text-white sm:p-9 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.14em] text-white/65"><SectorIcon className="h-3.5 w-3.5" />{sector.title}</span>
                <h1 className="mt-5 text-3xl font-light tracking-tight sm:text-4xl">Welcome, {session.user.name.split(" ")[0]}.</h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-white/60">{organizationName} · {sector.note}</p>
              </div>
              <a href="#sector-tools" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#142319] transition hover:bg-white/90">Explore your tools<ArrowRight className="h-4 w-4" /></a>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <SummaryCard title="Your website" value="Not created yet" note="Create and publish a site for your organization." icon={Globe2} href="#website" action="Set up website" />
              <SummaryCard title="Custom domain" value="No domain connected" note="Search, purchase, or connect a domain when you're ready." icon={Globe2} href="#domains" action="Explore domains" />
              <SummaryCard title="Current plan" value="Starter · Free" note="Start with the free tools and upgrade as you grow." icon={CreditCard} href="#plan" action="View plan" />
            </div>

            <section id="sector-tools" className="scroll-mt-8 pt-11">
              <div className="mb-5 flex items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.15em] text-emerald-800 dark:text-emerald-300">Made for {sector.title.toLowerCase()}</p><h2 className="mt-2 text-2xl font-medium tracking-tight">Your {sector.nav.toLowerCase()}</h2></div><span className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-[10px] text-black/45 dark:border-white/10 dark:bg-white/[.04] dark:text-white/45">Ready for your records</span></div>
              <div className="grid gap-4 md:grid-cols-3">{sector.tools.map((tool, index) => <article key={tool.title} className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612]"><span className="text-[10px] font-semibold tracking-[.16em] text-emerald-800/60 dark:text-emerald-300/60">0{index + 1}</span><h3 className="mt-4 text-base font-semibold">{tool.title}</h3><p className="mt-2 text-sm leading-6 text-black/50 dark:text-white/50">{tool.text}</p><p className="mt-5 border-t border-black/[.06] pt-4 text-xs text-black/35 dark:border-white/[.08] dark:text-white/35">Your records will appear here.</p></article>)}</div>
            </section>

            <div className="mt-9 grid gap-4 lg:grid-cols-2">
              <section id="website" className="scroll-mt-8 rounded-2xl border border-black/[.07] bg-white p-6 dark:border-white/[.08] dark:bg-[#101612]"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf2eb] text-[#244f30] dark:bg-[#1a2a1e] dark:text-[#c1e6c9]"><Globe2 className="h-4 w-4" /></span><div><h2 className="font-semibold">Website</h2><p className="text-xs text-black/45 dark:text-white/45">Built and managed inside KoraDesk</p></div></div><p className="mt-5 text-sm leading-6 text-black/55 dark:text-white/55">Your organization site will be built here, then published as an installable website.</p><button disabled className="mt-5 inline-flex min-h-10 cursor-not-allowed items-center gap-2 rounded-xl bg-black/[.05] px-4 text-xs font-semibold text-black/40 dark:bg-white/[.07] dark:text-white/40">Website builder is next <ArrowRight className="h-3.5 w-3.5" /></button></section>
              <section id="domains" className="scroll-mt-8 rounded-2xl border border-black/[.07] bg-white p-6 dark:border-white/[.08] dark:bg-[#101612]"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf2eb] text-[#244f30] dark:bg-[#1a2a1e] dark:text-[#c1e6c9]"><Globe2 className="h-4 w-4" /></span><div><h2 className="font-semibold">Your domains</h2><p className="text-xs text-black/45 dark:text-white/45">KoraDesk websites and external sites</p></div></div><p className="mt-5 text-sm leading-6 text-black/55 dark:text-white/55">Purchased, transferred, and connected domains will be listed here for renewal and DNS management.</p><Link href="/domains" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-xl border border-black/10 px-4 text-xs font-semibold transition hover:bg-black/[.03] dark:border-white/15 dark:hover:bg-white/[.06]">Explore domain options<ArrowUpRight className="h-3.5 w-3.5" /></Link></section>
            </div>

            <section id="plan" className="scroll-mt-8 mb-8 mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-black/[.07] bg-white p-6 dark:border-white/[.08] dark:bg-[#101612] sm:flex-row sm:items-center"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#eaf2eb] text-[#244f30] dark:bg-[#1a2a1e] dark:text-[#c1e6c9]"><CreditCard className="h-4 w-4" /></span><div><h2 className="font-semibold">Starter plan</h2><p className="text-xs text-black/45 dark:text-white/45">Free plan · no payment details needed</p></div></div><Link href="/pricing" className="inline-flex min-h-10 items-center gap-2 self-start rounded-xl border border-black/10 px-4 text-xs font-semibold transition hover:bg-black/[.03] dark:border-white/15 dark:hover:bg-white/[.06] sm:self-auto">See plan options<ArrowUpRight className="h-3.5 w-3.5" /></Link></section>

            <div className="flex items-center justify-between border-t border-black/[.07] py-5 text-[11px] text-black/40 dark:border-white/[.08] dark:text-white/40"><span>Signed in as {session.user.email}</span><div className="flex items-center gap-3"><Link href="/contact" className="hover:text-black dark:hover:text-white">Help</Link><span className="hidden sm:inline">·</span><span className="hidden sm:inline">Private organization dashboard</span></div></div>
          </div>
        </section>
      </div>
    </main>
  );
}

function SummaryCard({ title, value, note, icon: Icon, href, action }: { title: string; value: string; note: string; icon: typeof Globe2; href: string; action: string }) {
  return <article className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612]"><div className="flex items-center justify-between"><p className="text-xs font-medium text-black/45 dark:text-white/45">{title}</p><Icon className="h-4 w-4 text-emerald-800/60 dark:text-emerald-300/60" /></div><p className="mt-4 text-lg font-semibold tracking-tight">{value}</p><p className="mt-1 min-h-10 text-xs leading-5 text-black/45 dark:text-white/45">{note}</p><a href={href} className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">{action}<ArrowRight className="h-3.5 w-3.5" /></a></article>;
}
