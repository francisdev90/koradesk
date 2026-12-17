import Navbar from './Navbar';
import Footer from './Footer';
import SectorHeroVideo from './SectorHeroVideo';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { ArrowRight, CheckCircle2, Globe2 } from 'lucide-react';

type Feature = { icon: LucideIcon; title: string; description: string };

const SECTOR_COPY = {
  church: { benefitKicker: 'Members, attendance & ministry', plansKicker: 'Church workspace · in progress', closingLine: 'The Church workspace is in progress. Estate is available now.' },
  hotel: { benefitKicker: 'Rooms, guests & service', plansKicker: 'Hotel workspace · in progress', closingLine: 'The Hotel workspace is in progress. Estate is available now.' },
  restaurant: { benefitKicker: 'Menu, orders & stock', plansKicker: 'Restaurant workspace · in progress', closingLine: 'The Restaurant workspace is in progress. Estate is available now.' },
  pharmacy: { benefitKicker: 'Medicine stock & dispensing', plansKicker: 'Pharmacy workspace · in progress', closingLine: 'The Pharmacy workspace is in progress. Estate is available now.' },
  security: { benefitKicker: 'Duty rosters & site cover', plansKicker: 'Security workspace · in progress', closingLine: 'The Security workspace is in progress. Estate is available now.' },
  schools: { benefitKicker: 'Learners, classes & fees', plansKicker: 'Schools workspace · in progress', closingLine: 'The Schools workspace is in progress. Estate is available now.' },
  business: { benefitKicker: 'Stock, sales & suppliers', plansKicker: 'Business workspace · in progress', closingLine: 'The Business workspace is in progress. Estate is available now.' },
};

export type SectorLandingConfig = {
  kind: 'church' | 'hotel' | 'restaurant' | 'pharmacy' | 'security' | 'schools' | 'business';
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

      <SectorHeroVideo kind={sector.kind} category={sector.category} title={sector.title} intro={sector.intro} comingSoon />

      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <div className="mb-10 max-w-2xl sm:mb-14">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[.18em] text-emerald-700 dark:text-emerald-300">{copy.benefitKicker}</p>
          <h2 className="text-3xl font-light tracking-tight sm:text-5xl">{sector.benefitHeading}</h2>
          <p className="mt-4 text-base leading-7 text-black/60 dark:text-white/60">{sector.benefitIntro}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {sector.features.map(({ icon: Icon, title, description }, index) => (
            <article key={title} className="rounded-3xl border border-black/10 bg-black/[.02] p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5 dark:border-white/10 dark:bg-white/[.03] dark:hover:shadow-black/20 sm:p-8">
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
            <h2 className="text-3xl font-light tracking-tight sm:text-5xl">This workspace is in progress.</h2>
            <p className="mt-4 text-base leading-7 text-black/60 dark:text-white/60">{sector.freeAudience} These features are a preview; signup and plan activation are not open yet.</p>
          </div>

          <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-2">
            <article className="flex flex-col rounded-3xl border border-black/10 bg-white p-7 dark:border-white/10 dark:bg-black sm:p-9">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[.16em] text-black/45 dark:text-white/45">Planned free plan</span>
                <h3 className="mt-3 text-2xl font-semibold">Starter</h3>
                <p className="mt-2 text-sm leading-6 text-black/60 dark:text-white/60">Get the essentials organized without a monthly subscription.</p>
                <p className="mt-6 text-4xl font-light">â‚¦0 <span className="text-base text-black/45 dark:text-white/45">/ month</span></p>
                <ul className="mt-7 space-y-3">{sector.freeLimits.map((item) => <PlanFeature key={item}>{item}</PlanFeature>)}</ul>
              </div>
              <span className="mt-8 inline-flex min-h-12 items-center justify-center rounded-2xl border border-black/10 px-5 py-3 text-sm font-semibold text-black/40 dark:border-white/10 dark:text-white/40">Opens when this sector launches</span>
            </article>

            <article className="flex flex-col rounded-3xl border border-[#244c30] bg-[#112017] p-7 text-white shadow-xl shadow-black/10 sm:p-9">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-[.16em] text-white/55">Planned paid plan</span>
                  <span className="rounded-full bg-[#d9efde] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#193b22]">More capacity</span>
                </div>
                <h3 className="mt-3 text-2xl font-semibold">Growth</h3>
                <p className="mt-2 max-w-sm text-sm leading-6 text-white/65">For teams that need more capacity, clearer oversight, and better reporting.</p>
                <p className="mt-6 text-xl font-medium">Sector-specific pricing</p>
                <p className="mt-2 text-sm text-white/65">Benefits and prices are set separately for this sector.</p>
                <ul className="mt-7 space-y-3">{sector.growthLimits.map((item) => <PlanFeature key={item} dark>{item}</PlanFeature>)}</ul>
              </div>
              <span className="mt-8 inline-flex min-h-12 items-center justify-center rounded-2xl bg-white/10 px-5 py-3 text-sm font-semibold text-white/55">Plan details coming soon</span>
            </article>
          </div>

          <div className="mx-auto mt-5 flex max-w-5xl items-start gap-3 rounded-2xl border border-black/10 bg-white/70 p-5 text-sm leading-6 text-black/60 dark:border-white/10 dark:bg-white/[.04] dark:text-white/60">
            <Globe2 className="mt-1 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-300" />
            <p><strong className="font-semibold text-black dark:text-white">Domains are a separate service.</strong> Connect, buy, or transfer a domain through Invlyra. Domain purchase, renewals, and the annual-plan domain offer are separate from this sector's subscription.</p>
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
          <Link href="/sectors/estate" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-white/90">Explore Estate <ArrowRight className="h-4 w-4" /></Link>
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
