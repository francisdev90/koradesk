import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HeroMotionPanel from '../components/HeroMotionPanel';
import Link from 'next/link';
import { Sparkles, ArrowRight, ShieldCheck, Zap, Globe, Cpu, CheckCircle2 } from 'lucide-react';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-black text-black dark:text-white">
      <Navbar />

      {/* Hero Section */}
      <section className="premium-page-hero relative overflow-hidden px-6 pb-14 pt-32 text-white sm:pb-20">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1fr_.9fr] lg:gap-12">
          <div className="max-w-2xl text-center lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.07] px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-white/80">
              <Sparkles className="h-3.5 w-3.5" /> About KoraDesk
            </div>
            <h1 className="mb-6 text-4xl font-light italic leading-tight tracking-tight sm:text-6xl">
              Engineered for African Excellence
            </h1>
            <p className="mx-auto max-w-xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8 lg:mx-0">
              KoraDesk is a multi-sector installable web platform built to empower African businesses, schools, clinics, and estates with lightning-fast modular tools and Zyctra AI intelligence.
            </p>
          </div>
          <HeroMotionPanel kind="about" />
        </div>
      </section>

      {/* Founder & Origin Story */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight">
              The Vision Behind KoraDesk
            </h2>
            <p className="text-black/70 dark:text-white/70 text-base sm:text-lg leading-relaxed">
              KoraDesk was conceptualized and engineered by <Link href="https://francisshakur.com" target="_blank" className="font-bold underline hover:text-black dark:hover:text-white">Francis Shakur</Link>, an exceptional software engineer and digital innovator. Operating independently of legacy constraints, Francis designed KoraDesk to solve real-world fragmentation in African commerce and institutional management.
            </p>
            <p className="text-black/70 dark:text-white/70 text-base sm:text-lg leading-relaxed">
              Rather than relying on bloated foreign software or complicated enterprise deployments, KoraDesk provides lightweight, installable Progressive Web Apps (PWAs) that run effortlessly on any mobile phone, tablet, or desktop computer—even on fluctuating network bandwidth.
            </p>
            <div className="pt-4">
              <Link href="https://francisshakur.com" target="_blank" className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-black text-white dark:bg-white dark:text-black font-bold text-sm hover:opacity-90 transition-all shadow-lg">
                Visit Founder's Portfolio (francisshakur.com) <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Animated Graphic / Feature Card Grid instead of founder photo */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 rounded-3xl bg-gradient-to-br from-black/5 to-black/10 dark:from-white/5 dark:to-white/10 border border-black/10 dark:border-white/10 flex flex-col justify-between hover:scale-105 transition-transform duration-300">
              <Cpu className="w-8 h-8 mb-4 text-black dark:text-white" />
              <div>
                <h3 className="font-bold text-lg mb-1">Zyctra AI Core</h3>
                <p className="text-xs text-black/60 dark:text-white/60">Helpful business insights & chat widgets.</p>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-gradient-to-br from-black/5 to-black/10 dark:from-white/5 dark:to-white/10 border border-black/10 dark:border-white/10 flex flex-col justify-between hover:scale-105 transition-transform duration-300 mt-6">
              <Zap className="w-8 h-8 mb-4 text-black dark:text-white" />
              <div>
                <h3 className="font-bold text-lg mb-1">PWA Speed</h3>
                <p className="text-xs text-black/60 dark:text-white/60">Installable on Android, iOS & PC instantly.</p>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-gradient-to-br from-black/5 to-black/10 dark:from-white/5 dark:to-white/10 border border-black/10 dark:border-white/10 flex flex-col justify-between hover:scale-105 transition-transform duration-300">
              <ShieldCheck className="w-8 h-8 mb-4 text-black dark:text-white" />
              <div>
                <h3 className="font-bold text-lg mb-1">Secure Ledger</h3>
                <p className="text-xs text-black/60 dark:text-white/60">Encrypted records & Naira invoicing.</p>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-gradient-to-br from-black/5 to-black/10 dark:from-white/5 dark:to-white/10 border border-black/10 dark:border-white/10 flex flex-col justify-between hover:scale-105 transition-transform duration-300 mt-6">
              <Globe className="w-8 h-8 mb-4 text-black dark:text-white" />
              <div>
                <h3 className="font-bold text-lg mb-1">Multi-Sector</h3>
                <p className="text-xs text-black/60 dark:text-white/60">Estates, Pharmacies, Schools & SMEs.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values & Mission */}
      <section className="py-24 px-6 bg-black/5 dark:bg-white/[0.02] border-y border-black/10 dark:border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-medium mb-4 tracking-tight">Our Core Principles</h2>
            <p className="text-black/60 dark:text-white/60 text-lg max-w-xl mx-auto">Built on uncompromising standards of reliability, transparency, and speed.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-white dark:bg-black border border-black/10 dark:border-white/10 shadow-sm">
              <div className="text-2xl font-black mb-4">01</div>
              <h3 className="text-xl font-bold mb-3">Radical Simplicity</h3>
              <p className="text-black/60 dark:text-white/60 text-sm leading-relaxed">
                Software should never get in the way of daily work. Every form and button on KoraDesk is crafted for intuitive, zero-training adoption.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white dark:bg-black border border-black/10 dark:border-white/10 shadow-sm">
              <div className="text-2xl font-black mb-4">02</div>
              <h3 className="text-xl font-bold mb-3">Offline Resilience</h3>
              <p className="text-black/60 dark:text-white/60 text-sm leading-relaxed">
                Built with advanced PWA caching so gate guards, shop cashiers, and school administrators can continue working seamlessly even when internet connectivity drops.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-white dark:bg-black border border-black/10 dark:border-white/10 shadow-sm">
              <div className="text-2xl font-black mb-4">03</div>
              <h3 className="text-xl font-bold mb-3">African Economic Growth</h3>
              <p className="text-black/60 dark:text-white/60 text-sm leading-relaxed">
                By equipping local businesses with world-class digital bookkeeping and AI assistance, we accelerate productivity across the continent.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-5xl font-medium tracking-tight">Ready to Experience KoraDesk?</h2>
          <p className="text-black/60 dark:text-white/60 text-lg">Explore our sector solutions or choose a pricing plan today.</p>
          <div className="pt-4 flex flex-wrap justify-center gap-4">
            <Link href="/pricing" className="bg-black text-white dark:bg-white dark:text-black px-8 py-4 rounded-2xl font-bold hover:opacity-90 transition-all shadow-xl">
              View Pricing ₦
            </Link>
            <Link href="/contact" className="border-2 border-black dark:border-white px-8 py-4 rounded-2xl font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all">
              Contact Support
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
