'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Boxes, Check, ClipboardList, FileText, GraduationCap, Landmark, ShieldCheck, Sparkles } from 'lucide-react';

const TOUR_STEPS = [
  { label: 'Choose your sector', title: 'One home for your daily work.', body: 'Start with the kind of organization you run. KoraDesk shapes the tools around your team.', icon: Landmark, detail: 'Tools shaped around your team', tag: 'SET UP IN MINUTES', bullets: ['Pick a sector', 'Invite your team', 'Keep work in one place'] },
  { label: 'Keep things organized', title: 'Find the details you need.', body: 'Keep useful records together, from student lists and medicine stock to visitors and work shifts.', icon: ClipboardList, detail: 'Records stay easy to find', tag: 'LESS PAPERWORK', bullets: ['Simple records', 'Updates from each team', 'Easy team handover'] },
  { label: 'Follow the money', title: 'See what has been paid.', body: 'Track fees, invoices, expenses, and outstanding balances with a clearer view of your day.', icon: FileText, detail: 'Payments at a glance', tag: 'CLEARER RECORDS', bullets: ['Track payments', 'Review expenses', 'Know what is outstanding'] },
  { label: 'Work from anywhere', title: 'Your tools go with you.', body: 'Open KoraDesk on a phone or computer, and install it for quick access when you need it.', icon: ShieldCheck, detail: 'Ready when your team is', tag: 'MADE FOR EVERYDAY', bullets: ['Phone-friendly screens', 'Installable app', 'Tools for your sector'] },
];

const SECTOR_ICONS = [Landmark, Boxes, ShieldCheck, GraduationCap];

export default function ProductTour() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setActiveStep((step) => (step + 1) % TOUR_STEPS.length), 6000);
    return () => window.clearInterval(timer);
  }, []);

  const step = TOUR_STEPS[activeStep];
  const StepIcon = step.icon;

  return (
    <section className="overflow-hidden bg-[#f5f5f1] px-5 py-20 text-[#161b19] dark:bg-[#111413] dark:text-white sm:px-8 sm:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.17em] text-[#47725e] dark:text-[#a8d8bd]"><Sparkles className="h-4 w-4" /> A quick look around</p>
          <h2 className="max-w-lg text-4xl font-normal leading-[1.06] tracking-[-.045em] sm:text-5xl">A calmer way to run the <em>busy parts</em> of your day.</h2>
          <p className="mt-5 max-w-lg text-base leading-7 text-black/60 dark:text-white/60">KoraDesk brings everyday records and tasks into one simple system, shaped around what your organization does.</p>

          <div className="mt-9 space-y-2" role="tablist" aria-label="Product tour chapters">
            {TOUR_STEPS.map((item, index) => (
              <button key={item.label} role="tab" aria-selected={index === activeStep} onClick={() => setActiveStep(index)} className={`flex w-full items-center gap-4 rounded-2xl p-3 text-left transition ${index === activeStep ? 'bg-white shadow-sm dark:bg-white/10' : 'hover:bg-white/60 dark:hover:bg-white/5'}`}>
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${index === activeStep ? 'bg-[#13251c] text-white dark:bg-[#b9e1ca] dark:text-[#13251c]' : 'bg-black/5 text-black/50 dark:bg-white/10 dark:text-white/50'}`}>
                  <item.icon className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-semibold ${index === activeStep ? '' : 'text-black/65 dark:text-white/65'}`}>{item.label}</span>
                  <span className="mt-0.5 block text-xs text-black/45 dark:text-white/45">{item.title}</span>
                </span>
                {index === activeStep && <span className="h-1 w-8 overflow-hidden rounded-full bg-black/10 dark:bg-white/15"><span className="tour-progress block h-full rounded-full bg-[#508267]" /></span>}
              </button>
            ))}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[580px]">
          <div className="absolute -inset-5 rounded-[2rem] bg-[#dfe6dd] blur-2xl dark:bg-[#25372d]" />
          <div className="tour-frame relative overflow-hidden rounded-[1.6rem] border border-black/10 bg-white shadow-[0_35px_90px_-35px_rgba(16,30,22,.32)] dark:border-white/10 dark:bg-[#181d1a]">
            <div className="flex items-center justify-between border-b border-black/[.06] px-5 py-4 dark:border-white/[.08]">
              <div className="flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-xl bg-[#13251c] text-white"><StepIcon className="h-4 w-4" /></span><span className="text-sm font-semibold">KoraDesk <span className="font-normal text-black/40 dark:text-white/40">/ operations</span></span></div>
              <span className="flex items-center gap-1.5 rounded-full bg-[#eaf4ed] px-2.5 py-1 text-[10px] font-semibold text-[#316449] dark:bg-[#22372a] dark:text-[#b9e1ca]"><span className="h-1.5 w-1.5 rounded-full bg-[#5d9b73]" /> All caught up</span>
            </div>
            <div key={activeStep} className="tour-screen p-5 sm:p-7">
              <div className="flex items-end justify-between gap-4">
                <div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#59806a] dark:text-[#a8d8bd]">{step.tag}</p><h3 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{step.detail}</h3></div>
                <span className="hidden rounded-xl bg-[#f5f6f3] px-3 py-2 text-xs font-medium text-black/50 dark:bg-white/5 dark:text-white/50 sm:block">This week <span aria-hidden="true">⌄</span></span>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-3">
                {['In progress', 'Completed', 'For review'].map((label, index) => (
                  <div key={label} className="rounded-2xl border border-black/[.06] p-3 dark:border-white/[.08] sm:p-4"><p className="text-[10px] leading-4 text-black/45 dark:text-white/45 sm:text-xs">{label}</p><p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{[12, 28, 3][(index + activeStep) % 3]}</p><div className="mt-3 h-1 overflow-hidden rounded bg-black/[.05] dark:bg-white/10"><span className="block h-full rounded bg-[#76a588]" style={{ width: `${[58, 78, 36][(index + activeStep) % 3]}%` }} /></div></div>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-black/[.06] dark:border-white/[.08]">
                <div className="flex items-center justify-between border-b border-black/[.06] px-4 py-3 dark:border-white/[.08]"><span className="text-xs font-semibold">Today&apos;s overview</span><span className="text-[10px] text-black/40 dark:text-white/40">Updated just now</span></div>
                {step.bullets.map((bullet, index) => {
                  const RowIcon = SECTOR_ICONS[(index + activeStep) % SECTOR_ICONS.length];
                  return <div key={bullet} className="tour-row flex items-center gap-3 border-b border-black/[.04] px-4 py-3 last:border-0 dark:border-white/[.06]" style={{ animationDelay: `${index * 120}ms` }}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#f2f5f0] text-[#4b7258] dark:bg-white/5 dark:text-[#a8d8bd]"><RowIcon className="h-4 w-4" /></span><span className="flex-1 text-xs font-medium">{bullet}</span><span className="flex items-center gap-1 text-[10px] font-medium text-[#4b7258] dark:text-[#a8d8bd]"><Check className="h-3 w-3" /> Ready</span>
                  </div>;
                })}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl bg-[#f5f6f3] px-4 py-3 dark:bg-white/5"><div className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#dcebe0] text-[#315f45] dark:bg-[#284433] dark:text-[#b9e1ca]"><Sparkles className="h-3.5 w-3.5" /></span><span className="text-[11px] text-black/60 dark:text-white/60">Helpful tools, chosen for your team</span></div><ArrowRight className="h-4 w-4 text-black/35 dark:text-white/35" /></div>
            </div>
          </div>
          <div className="relative mt-5 flex justify-center gap-1.5" aria-label={`Tour step ${activeStep + 1} of ${TOUR_STEPS.length}`}>
            {TOUR_STEPS.map((item, index) => <button key={item.label} aria-label={`Go to ${item.label}`} aria-pressed={index === activeStep} onClick={() => setActiveStep(index)} className={`h-1.5 rounded-full transition-all ${index === activeStep ? 'w-8 bg-[#548568]' : 'w-1.5 bg-black/20 dark:bg-white/25'}`} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
