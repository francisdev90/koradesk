'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Building2, Check, ChevronRight, GraduationCap, Pill, ShieldCheck, Briefcase } from 'lucide-react';
import Link from 'next/link';

const SECTORS = [
  { id: 'estate', title: 'Estate & Facility', short: 'Estate', description: 'Make visitor check-ins, resident records, and service-charge tracking easier to manage.', image: '/images/estate-desktop.webp', mobileImage: '/images/estate-mobile.webp', icon: Building2, href: '/sectors/estate' },
  { id: 'pharmacy', title: 'Pharmacy & Clinic', short: 'Pharmacy', description: 'Keep medicine stock, expiry dates, and patient visit records in one clear place.', image: '/images/pharmacy-desktop.webp', mobileImage: '/images/pharmacy-mobile.webp', icon: Pill, href: '/sectors/pharmacy' },
  { id: 'security', title: 'Security & Fleet', short: 'Security', description: 'Record guard shifts, incidents, and vehicle expenses without scattered paperwork.', image: '/images/security-desktop.webp', mobileImage: '/images/security-mobile.webp', icon: ShieldCheck, href: '/sectors/security' },
  { id: 'schools', title: 'Schools & Academies', short: 'Schools', description: 'Track students, term fees, and parent reminders in one clear system.', image: '/images/schools-desktop.webp', mobileImage: '/images/schools-mobile.webp', icon: GraduationCap, href: '/sectors/schools' },
  { id: 'business', title: 'General Business', short: 'Business', description: 'Bring stock, customer invoices, and everyday expenses together for your business.', image: '/images/business-desktop.webp', mobileImage: '/images/business-mobile.webp', icon: Briefcase, href: '/sectors/business' },
];

const CYCLE_DURATION = 6000;

export default function HeroShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timerRef.current = setInterval(() => {
      progressRef.current += 100 / (CYCLE_DURATION / 100);
      if (progressRef.current >= 100) {
        progressRef.current = 0;
        setActiveIdx((previous) => (previous + 1) % SECTORS.length);
      }
      setProgress(progressRef.current);
    }, 100);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const selectSector = (index: number) => {
    setActiveIdx(index);
    setProgress(0);
    progressRef.current = 0;
  };

  const sector = SECTORS[activeIdx];
  const SectorIcon = sector.icon;

  return (
    <section className="hero-reel relative isolate flex min-h-[min(760px,100svh)] flex-col justify-center overflow-hidden bg-[#080a0a] px-5 pb-7 pt-24 sm:min-h-[780px] sm:px-10 sm:pb-10 sm:pt-28">
      {SECTORS.map((item, index) => (
        <div key={item.id} aria-hidden="true" className={`absolute inset-0 -z-10 overflow-hidden transition-opacity duration-1000 ${index === activeIdx ? 'opacity-100' : 'opacity-0'}`}>
          <picture className="absolute inset-0 block h-full w-full">
            <source media="(max-width: 640px)" srcSet={item.mobileImage} />
            <img src={item.image} alt="" className={`hero-reel-image hero-reel-image-${item.id} h-full w-full object-cover`} />
          </picture>
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,8,8,.86)_0%,rgba(5,8,8,.55)_56%,rgba(5,8,8,.12)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(5,8,8,.8)_0%,transparent_48%,rgba(5,8,8,.18)_100%)]" />
        </div>
      ))}

      <div key={sector.id} className="hero-copy mx-auto w-full max-w-6xl pb-10 sm:pb-16">
        <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-black/25 py-1.5 pl-1.5 pr-4 text-[10px] font-semibold uppercase tracking-[.18em] text-white/90 shadow-lg backdrop-blur-md sm:mb-7 sm:text-xs">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#101513]"><SectorIcon className="h-4 w-4" /></span>
          Made for the work you do
        </div>
        <p className="mb-2 text-xs font-medium tracking-wide text-white/65 sm:text-sm">Practical tools for Nigerian teams</p>
        <h1 className="max-w-3xl text-[clamp(2.55rem,6.5vw,5rem)] font-light italic leading-[1.02] tracking-[-.045em] text-white [text-wrap:balance] drop-shadow-lg">
          {sector.title.split(' ').map((word, index) => (
            <span key={`${word}-${index}`} className={index === sector.title.split(' ').length - 1 ? 'text-white/65' : ''}>{word}{index < sector.title.split(' ').length - 1 ? ' ' : ''}</span>
          ))}
        </h1>
        <p className="mt-5 max-w-xl text-[15px] leading-7 text-white/80 sm:mt-6 sm:text-lg sm:leading-8">{sector.description}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-4">
          <Link href={sector.href} className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#111513] shadow-xl transition hover:-translate-y-0.5 hover:bg-[#dff4ec] sm:px-6 sm:text-base">
            Explore this sector <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <Link href="/pricing" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20 sm:px-6 sm:text-base">
            See how pricing works <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-6xl grid-cols-5 gap-2 sm:gap-4" role="group" aria-label="Choose a business sector">
        {SECTORS.map((item, index) => (
          <button key={item.id} onClick={() => selectSector(index)} aria-label={`Show ${item.title}`} aria-pressed={index === activeIdx} className="group min-w-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            <span className="mb-2 block h-[3px] overflow-hidden rounded-full bg-white/25">
              <span className="block h-full rounded-full bg-white transition-[width] duration-100 ease-linear" style={{ width: `${index === activeIdx ? progress : index < activeIdx ? 100 : 0}%` }} />
            </span>
            <span className={`block truncate text-[9px] font-semibold uppercase tracking-[.08em] sm:text-xs ${index === activeIdx ? 'text-white' : 'text-white/55 group-hover:text-white/90'}`}>{item.short}</span>
          </button>
        ))}
      </div>
      <div className="sr-only" aria-live="polite">Now showing {sector.title}: {sector.description}</div>
    </section>
  );
}
