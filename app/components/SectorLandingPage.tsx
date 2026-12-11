import Navbar from './Navbar';
import Footer from './Footer';
import HeroMotionPanel from './HeroMotionPanel';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, CheckCircle2, Globe2 } from 'lucide-react';

type Feature = { icon: LucideIcon; title: string; description: string };

const SECTOR_COPY = {
  pharmacy: { benefitKicker: 'Medicine stock & dispensing', plansKicker: 'Plans for pharmacy teams', closingLine: 'Start tracking medicine stock, expiry dates, and sales on the free plan.' },
  security: { benefitKicker: 'Duty rosters & site cover', plansKicker: 'Plans for guarding teams', closingLine: 'Try guard rosters and incident logs with the free plan.' },
  schools: { benefitKicker: 'Learners, classes & fees', plansKicker: 'Plans for schools and academies', closingLine: 'Begin organizing learner records and attendance for free.' },
  business: { benefitKicker: 'Stock, sales & suppliers', plansKicker: 'Plans for shops and services', closingLine: 'Start recording products, sales, and costs on the free plan.' },
};

export type SectorLandingConfig = {
  kind: 'pharmacy' | 'security' | 'schools' | 'business';
  category: string;
  title: string;
  intro: string;
  benefitHeading: string;
  benefitIntro: string;
  features: Feature[];
  freeAudience: string;
  freeLimits: string[];
  growthLimits: string[];
  cta: string;
};

export default function SectorLandingPage({ sector }: { sector: SectorLandingConfig }) {
  const copy = SECTOR_COPY[sector.kind];
  return (
    <main className="min-h-screen bg-white text-black dark:bg-black dark:text-white">
      <Navbar />

      <section className="relative overflow-hidden bg-[#08100b] px-6 pb-16 pt-32 text-white sm:pb-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_40%,rgba(69,128,91,.3),transparent_45%)]" />
        <div className="absolute right-6 top-1/2 z-10 hidden w-[min(34vw,430px)] -translate-y-1/2 xl:block">
          <HeroMotionPanel kind={sector.kind} />
        </div>
        <div className="relative z-10 mx-auto max-w-6xl xl:mx-0">
          <div className="max-w-2xl xl:max-w-[calc(100%-460px)]">
            <span className="mb-5 inline-flex rounded-full border border-white/15 bg-white/[.07] px-4 py-2 text-xs font-semibold uppercase tracking-[.18em] text-white/70">
              KoraDesk for {sector.category}
            </span>
            <h1 className="text-4xl font-light italic tracking-tight sm:text-6xl">{sector.title}</h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8">{sector.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/sign-up" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 font-semibold text-black transition hover:bg-white/90">
                Start free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="#plans" className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-white/25 bg-white/[.07] px-6 py-3 font-medium text-white transition hover:bg-white/[.13]">
                Compare plans
              </Link>
            </div>
          </div>
        </div>
        <div className="relative z-10 mx-auto mt-10 max-w-6xl xl:hidden">
          <HeroMotionPanel kind={sector.kind} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="mb-10 max-w-2xl sm:mb-14">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-emerald-700 dark:text-emerald-300">{copy.benefitKicker}</p>
          <h2 className="text-3xl font-light tracking-tight sm:text-5xl">{sector.benefitHeading}</h2>
          <p className="mt-4 text-base leading-7 text-black/60 dark:text-white/60">{sector.benefitIntro}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {sector.features.map(({ icon: Icon, title, description }, index) => (
            <article key={title} className="rounded-3xl border border-black/10 bg-black/[.02] p-6 dark:border-white/10 dark:bg-white/[.03] sm:p-8">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e5f2e8] text-[#234f30] dark:bg-[#193121] dark:text-[#bce4c5]">
                <Icon className="h-5 w-5" />
              </div>
              <p className="mb-2 text-xs font-medium tracking-widest text-black/35 dark:text-white/35">0{index + 1}</p>
              <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
              <p className="mt-3 max-w-lg text-sm leading-6 text-black/60 dark:text-white/60">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="plans" className="scroll-mt-24 bg-[#f5f7f4] px-6 py-16 dark:bg-[#0d120f] sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-emerald-700 dark:text-emerald-300">{copy.plansKicker}</p>
            <h2 className="text-3xl font-light tracking-tight sm:text-5xl">Start free. Add room as you grow.</h2>
            <p className="mt-4 text-base leading-7 text-black/60 dark:text-white/60">{sector.freeAudience} Begin with core tools, then add capacity as your operation grows.</p>
          </div>

          <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-2">
            <article className="flex flex-col rounded-3xl border border-black/10 bg-white p-7 dark:border-white/10 dark:bg-black sm:p-9">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[.16em] text-black/45 dark:text-white/45">Free</span>
                <h3 className="mt-3 text-2xl font-semibold">Starter</h3>
                <p className="mt-2 text-sm leading-6 text-black/60 dark:text-white/60">Get the essentials organized without a monthly subscription.</p>
                <p className="mt-6 text-4xl font-light">₦0 <span className="text-base text-black/45 dark:text-white/45">/ month</span></p>
                <ul className="mt-7 space-y-3">{sector.freeLimits.map((item) => <PlanFeature key={item}>{item}</PlanFeature>)}</ul>
              </div>
              <Link href="/sign-up" className="mt-8 inline-flex min-h-12 items-center justify-center rounded-2xl border border-black/15 px-5 py-3 text-sm font-semibold transition hover:bg-black hover:text-white dark:border-white/20 dark:hover:bg-white dark:hover:text-black">Get started free</Link>
            </article>

            <article className="flex flex-col rounded-3xl border border-[#244c30] bg-[#112017] p-7 text-white shadow-xl shadow-black/10 sm:p-9">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-[.16em] text-white/55">Paid plan</span>
                  <span className="rounded-full bg-[#d9efde] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#193b22]">More capacity</span>
                </div>
                <h3 className="mt-3 text-2xl font-semibold">Growth</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-white/65">For teams that need more capacity, clearer oversight, and better reporting.</p>
                <p className="mt-6 text-4xl font-light">₦15,000 <span className="text-base text-white/50">/ month</span></p>
                <p className="mt-2 text-sm text-white/65">Or <strong className="font-semibold text-white">₦150,000 billed yearly</strong> <span className="text-[#bce4c5]">· save ₦30,000</span></p>
                <ul className="mt-7 space-y-3">{sector.growthLimits.map((item) => <PlanFeature key={item} dark>{item}</PlanFeature>)}</ul>
              </div>
              <Link href="/contact" className="mt-8 inline-flex min-h-12 items-center justify-center rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-[#142319] transition hover:bg-white/90">Ask about Growth</Link>
            </article>
          </div>

          <div className="mx-auto mt-5 flex max-w-5xl items-start gap-3 rounded-2xl border border-black/10 bg-white/70 p-5 text-sm leading-6 text-black/60 dark:border-white/10 dark:bg-white/[.04] dark:text-white/60">
            <Globe2 className="mt-1 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-300" />
            <p><strong className="font-semibold text-black dark:text-white">A custom domain is optional and purchased separately each year.</strong> Choose and connect an available domain inside KoraDesk; its price and renewal date will be clear before purchase.</p>
          </div>
          <p className="mx-auto mt-4 max-w-5xl text-center text-xs leading-5 text-black/45 dark:text-white/40">These recommended capacity limits help us keep the free plan useful and the paid plan predictable. We can refine them as we build and validate each workflow.</p>
        </div>
      </section>

      <section className="px-6 py-16 sm:py-24">
        <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#0b130e] p-8 text-white sm:p-12 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-light italic tracking-tight sm:text-4xl">{sector.cta}</h2>
            <p className="mt-3 text-sm leading-6 text-white/60">{copy.closingLine}</p>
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
