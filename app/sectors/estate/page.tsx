import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import HeroMotionPanel from '../../components/HeroMotionPanel';
import Link from 'next/link';
import type { ReactNode } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  Globe2,
  KeyRound,
  Users,
  Wrench,
} from 'lucide-react';

const estateTools = [
  {
    icon: Building2,
    title: 'Know every unit and resident',
    text: 'Keep unit details, resident contacts, and occupancy records together so managers can find the right information quickly.',
  },
  {
    icon: KeyRound,
    title: 'Keep a clear visitor record',
    text: 'Log visitor arrivals and departures, who they are visiting, and the staff member who checked them in.',
  },
  {
    icon: Wrench,
    title: 'Follow maintenance from report to fix',
    text: 'Record repair requests, assign a responsible person, and track progress until the issue is resolved.',
  },
  {
    icon: ClipboardList,
    title: 'Make estate charges easier to follow',
    text: 'Set out service charges and record payments, balances, and operating expenses in one organized place.',
  },
];

const freeFeatures = [
  'One estate account',
  'Up to 20 units and 2 manager accounts',
  'Resident and unit directory',
  'Visitor and maintenance logs',
  'Installable KoraDesk website with a KoraDesk web address',
];

const growthFeatures = [
  'One estate, up to 100 units and 5 manager accounts',
  'Service charge and expense records',
  'Maintenance assignment and progress tracking',
  'Exportable reports and staff permissions',
  'Custom domain connection available as a separate annual purchase',
];

export default function EstateSectorPage() {
  return (
    <main className="min-h-screen bg-white text-black dark:bg-black dark:text-white">
      <Navbar />

      <section className="relative overflow-hidden bg-[#08100b] px-6 pb-16 pt-32 text-white sm:pb-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_40%,rgba(69,128,91,.3),transparent_45%)]" />
        <div className="absolute right-6 top-1/2 z-10 hidden w-[min(34vw,430px)] -translate-y-1/2 xl:block">
          <HeroMotionPanel kind="estate" />
        </div>
        <div className="relative z-10 mx-auto max-w-6xl xl:mx-0">
          <div className="max-w-2xl xl:max-w-[calc(100%-460px)]">
            <span className="mb-5 inline-flex rounded-full border border-white/15 bg-white/[.07] px-4 py-2 text-xs font-semibold uppercase tracking-[.18em] text-white/70">
              KoraDesk for estates
            </span>
            <h1 className="text-4xl font-light italic tracking-tight sm:text-6xl">
              A calmer way to run your estate.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">
              Keep resident details, visitor check-ins, maintenance requests, and service charge records together for the management team.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/sign-up" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 font-semibold text-black transition hover:bg-white/90">
                Start free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="#estate-plans" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-white/25 bg-white/[.07] px-6 py-3 font-medium text-white transition hover:bg-white/[.13]">
                Compare plans
              </Link>
            </div>
          </div>
        </div>
        <div className="relative z-10 mx-auto mt-10 max-w-6xl xl:hidden">
          <HeroMotionPanel kind="estate" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="mb-10 max-w-2xl sm:mb-14">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-emerald-700 dark:text-emerald-300">A clearer view of daily operations</p>
          <h2 className="text-3xl font-light tracking-tight sm:text-5xl">The daily work, made easier to follow.</h2>
          <p className="mt-4 text-base leading-7 text-black/60 dark:text-white/60">See what has been handled, what needs a follow-up, and who is responsible for the next step.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {estateTools.map(({ icon: Icon, title, text }, index) => (
            <article key={title} className="rounded-3xl border border-black/10 bg-black/[.02] p-6 dark:border-white/10 dark:bg-white/[.03] sm:p-8">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e5f2e8] text-[#234f30] dark:bg-[#193121] dark:text-[#bce4c5]">
                <Icon className="h-5 w-5" />
              </div>
              <p className="mb-2 text-xs font-medium tracking-widest text-black/35 dark:text-white/35">0{index + 1}</p>
              <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-3 max-w-lg text-sm leading-6 text-black/60 dark:text-white/60">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="estate-plans" className="scroll-mt-24 bg-[#f5f7f4] px-6 py-16 dark:bg-[#0d120f] sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-emerald-700 dark:text-emerald-300">Start small, grow when ready</p>
            <h2 className="text-3xl font-light tracking-tight sm:text-5xl">A useful free plan. More room when you need it.</h2>
            <p className="mt-4 text-base leading-7 text-black/60 dark:text-white/60">Start with the essentials for one community. Upgrade when your estate needs more units, managers, and reporting.</p>
          </div>

          <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-2">
            <article className="flex flex-col rounded-3xl border border-black/10 bg-white p-7 dark:border-white/10 dark:bg-black sm:p-9">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[.16em] text-black/45 dark:text-white/45">Free</span>
                <h3 className="mt-3 text-2xl font-semibold">Estate Starter</h3>
                <p className="mt-2 text-sm leading-6 text-black/60 dark:text-white/60">For a small community that wants to move beyond scattered notes and spreadsheets.</p>
                <p className="mt-6 text-4xl font-light">₦0 <span className="text-base text-black/45 dark:text-white/45">/ month</span></p>
                <ul className="mt-7 space-y-3">
                  {freeFeatures.map((feature) => <PlanFeature key={feature}>{feature}</PlanFeature>)}
                </ul>
              </div>
              <Link href="/sign-up" className="mt-8 inline-flex min-h-12 items-center justify-center rounded-2xl border border-black/15 px-5 py-3 text-sm font-semibold transition hover:bg-black hover:text-white dark:border-white/20 dark:hover:bg-white dark:hover:text-black">
                Get started free
              </Link>
            </article>

            <article className="relative flex flex-col overflow-hidden rounded-3xl border border-[#244c30] bg-[#112017] p-7 text-white shadow-xl shadow-black/10 sm:p-9">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-[.16em] text-white/55">Paid plan</span>
                  <span className="rounded-full bg-[#d9efde] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#193b22]">For growing estates</span>
                </div>
                <h3 className="mt-3 text-2xl font-semibold">Estate Growth</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-white/65">For communities with a larger team and more operations to coordinate.</p>
                <p className="mt-6 text-4xl font-light">₦15,000 <span className="text-base text-white/50">/ month</span></p>
                <p className="mt-2 text-sm text-white/65">Or <strong className="font-semibold text-white">₦150,000 billed yearly</strong> <span className="text-[#bce4c5]">· save ₦30,000</span></p>
                <ul className="mt-7 space-y-3">
                  {growthFeatures.map((feature) => <PlanFeature key={feature} dark>{feature}</PlanFeature>)}
                </ul>
              </div>
              <Link href="/contact" className="mt-8 inline-flex min-h-12 items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#142319] transition hover:bg-white/90">
                Talk to us about Growth
              </Link>
            </article>
          </div>

          <div className="mx-auto mt-5 flex max-w-5xl items-start gap-3 rounded-2xl border border-black/10 bg-white/70 p-5 text-sm leading-6 text-black/60 dark:border-white/10 dark:bg-white/[.04] dark:text-white/60">
            <Globe2 className="mt-1 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-300" />
            <p><strong className="font-semibold text-black dark:text-white">Your own domain is optional and billed separately each year.</strong> Search for and buy an available domain inside KoraDesk, then connect it to your estate website from the same account. The domain’s yearly price and renewal date will be shown before purchase.</p>
          </div>
          <p className="mx-auto mt-4 max-w-5xl text-center text-xs leading-5 text-black/45 dark:text-white/40">The unit and account limits above are our recommended starting point for these plans. We can adjust them as we validate real estate needs and operating costs.</p>
        </div>
      </section>

      <section className="px-6 py-16 sm:py-24">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#0b130e] p-8 text-white sm:p-12 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10"><Users className="h-5 w-5" /></div>
            <h2 className="text-3xl font-light italic tracking-tight sm:text-4xl">Give your estate team a clearer view of the day.</h2>
            <p className="mt-3 text-sm leading-6 text-white/60">Start free, then add capacity and your own domain as the community grows.</p>
          </div>
          <Link href="/sign-up" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-white/90">
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function PlanFeature({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <li className={`flex items-start gap-3 text-sm leading-6 ${dark ? 'text-white/75' : 'text-black/70 dark:text-white/70'}`}>
      <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? 'text-[#bce4c5]' : 'text-emerald-700 dark:text-emerald-300'}`} />
      <span>{children}</span>
    </li>
  );
}
