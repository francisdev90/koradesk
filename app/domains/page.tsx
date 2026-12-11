import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Link from 'next/link';
import DomainHeroVisual from '../components/DomainHeroVisual';
import {
  ArrowRight,
  ArrowLeftRight,
  Search,
  RefreshCw,
  Settings2,
  Waypoints,
} from 'lucide-react';

const domainTools = [
  {
    icon: Search,
    title: 'Search and buy a domain',
    text: 'Look up available names, compare registration and renewal prices, then purchase under your own account.',
  },
  {
    icon: Waypoints,
    title: 'Connect any website',
    text: 'Use your domain with a KoraDesk website or point its DNS records to a website hosted somewhere else.',
  },
  {
    icon: RefreshCw,
    title: 'Manage renewals in one place',
    text: 'See renewal dates and prices, manage auto-renewal, and receive reminders before a domain expires.',
  },
  {
    icon: ArrowLeftRight,
    title: 'Move domains when you need to',
    text: 'Bring a domain to KoraDesk or transfer it to another registrar. Transfer steps depend on the extension and current registrar.',
  },
];

export default function DomainsPage() {
  return (
    <main className="min-h-screen bg-white text-black dark:bg-black dark:text-white">
      <Navbar />

      <section className="relative overflow-hidden bg-[#08100b] px-6 pb-16 pt-32 text-white sm:pb-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_42%,rgba(69,128,91,.3),transparent_43%)]" />
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div className="max-w-2xl">
            <span className="mb-5 inline-flex rounded-full border border-white/15 bg-white/[.07] px-4 py-2 text-xs font-semibold uppercase tracking-[.18em] text-white/70">
              Domains, managed in KoraDesk
            </span>
            <h1 className="text-4xl font-light italic tracking-tight sm:text-6xl">Your domain, your website, all in one place.</h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
              Buy a domain on its own, connect it to a KoraDesk site or another website, and manage renewals and transfers from one account.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#domain-tools" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 font-semibold text-black transition hover:bg-white/90">
                Explore domain tools <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-white/25 bg-white/[.07] px-6 py-3 font-medium text-white transition hover:bg-white/[.13]">
                Ask us about domains
              </Link>
            </div>
            <p className="mt-5 text-xs leading-5 text-white/45">A domain is optional. You do not need a KoraDesk software plan to buy one.</p>
          </div>

          <DomainHeroVisual />
        </div>
      </section>

      <section id="domain-tools" className="scroll-mt-24 mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="mb-10 max-w-2xl sm:mb-14">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-emerald-700 dark:text-emerald-300">One account for the whole domain</p>
          <h2 className="text-3xl font-light tracking-tight sm:text-5xl">Buy it here. Use it wherever you need.</h2>
          <p className="mt-4 text-base leading-7 text-black/60 dark:text-white/60">KoraDesk domain tools are designed to work independently of the website plan, with clear pricing before checkout.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {domainTools.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-3xl border border-black/10 bg-black/[.02] p-6 dark:border-white/10 dark:bg-white/[.03] sm:p-8">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e5f2e8] text-[#234f30] dark:bg-[#193121] dark:text-[#bce4c5]"><Icon className="h-5 w-5" /></div>
              <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-3 max-w-lg text-sm leading-6 text-black/60 dark:text-white/60">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-[#f5f7f4] px-6 py-16 dark:bg-[#0d120f] sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-emerald-700 dark:text-emerald-300">Simple steps, clear choices</p>
            <h2 className="text-3xl font-light tracking-tight sm:text-5xl">The domain remains yours to manage.</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <FlowStep number="01" title="Find the name" text="Search available names and compare the first-year and renewal costs before you buy." />
            <FlowStep number="02" title="Choose where it points" text="Connect it to your KoraDesk website or enter records for a website hosted elsewhere." />
            <FlowStep number="03" title="Manage or move it" text="Review renewals and DNS settings, or start a transfer in or out when you choose." />
          </div>
          <div className="mx-auto mt-6 flex max-w-5xl items-start gap-3 rounded-2xl border border-black/10 bg-white/75 p-5 text-sm leading-6 text-black/60 dark:border-white/10 dark:bg-white/[.04] dark:text-white/60">
            <Settings2 className="mt-1 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-300" />
            <p><strong className="font-semibold text-black dark:text-white">Domain prices are separate from KoraDesk plans and renew yearly.</strong> The exact registration and renewal price depends on the domain ending and provider. Some Nigerian endings have eligibility rules; for example, <code>.edu.ng</code> is reserved for approved degree-awarding institutions under NiRA’s policy. <a href="https://nira.org.ng/pdf/NIRA-Domain-Names-Policy.pdf" target="_blank" rel="noreferrer" className="underline underline-offset-2">See domain eligibility rules</a>.</p>
          </div>
        </div>
      </section>

      <section className="px-6 py-16 sm:py-24">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#0b130e] p-8 text-white sm:p-12 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-light italic tracking-tight sm:text-4xl">A domain should stay simple to manage.</h2>
            <p className="mt-3 text-sm leading-6 text-white/60">KoraDesk brings search, purchase, DNS, renewal, and transfer tools into one account.</p>
          </div>
          <Link href="/contact" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-white/90">
            Get domain updates <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function FlowStep({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <article className="rounded-3xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-black sm:p-8">
      <span className="text-xs font-semibold tracking-widest text-emerald-700 dark:text-emerald-300">{number}</span>
      <h3 className="mt-4 text-xl font-semibold">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-black/60 dark:text-white/60">{text}</p>
    </article>
  );
}
