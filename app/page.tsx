import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HeroShowcase from './components/HeroShowcase';
import ProductTour from './components/ProductTour';
import Link from 'next/link';
import { Building2, Pill, ShieldCheck, GraduationCap, Briefcase, ArrowRight, Sparkles, Cpu, Zap, Globe, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-black text-black dark:text-white">
      {/* Navbar */}
      <Navbar />

      {/* Hero Showcase */}
      <HeroShowcase />

      {/* 5 Sectors Overview Grid with Links */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-black/50 dark:text-white/50 mb-3 block">Multi-Sector Architecture</span>
          <h2 className="text-4xl md:text-5xl font-medium mb-4 tracking-tight">Built for <em className="font-normal">Every African Institution</em></h2>
          <p className="text-xl text-black/60 dark:text-white/60 max-w-2xl mx-auto">Each sector has its own tools, records, and Naira billing features. Choose a sector below to see how it fits your team.</p>
        </div>

        <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-6">
          {[
            { title: 'Estate & Facility', desc: 'Gate passes & levy tracking.', icon: Building2, href: '/sectors/estate' },
            { title: 'Pharmacy & Clinic', desc: 'Drug inventory & patient visits.', icon: Pill, href: '/sectors/pharmacy' },
            { title: 'Security & Fleet', desc: 'Guard shift logs & fuel expenses.', icon: ShieldCheck, href: '/sectors/security' },
            { title: 'Schools & Academies', desc: 'Student directory & fee tracking.', icon: GraduationCap, href: '/sectors/schools' },
            { title: 'General Business', desc: 'Universal inventory & invoices.', icon: Briefcase, href: '/sectors/business' },
          ].map((sector, i) => (
            <Link key={i} href={sector.href} className="group p-6 rounded-3xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] hover:border-black dark:hover:border-white hover:bg-black/[0.05] dark:hover:bg-white/[0.05] transition-all flex flex-col justify-between shadow-sm">
              <div>
                <div className="p-3 w-fit bg-black dark:bg-white text-white dark:text-black rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                  <sector.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold mb-2 group-hover:underline">{sector.title}</h3>
                <p className="text-sm text-black/60 dark:text-white/60 mb-4">{sector.desc}</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-black dark:text-white">
                Explore <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <ProductTour />

      {/* Short Story Teaser with Arrow Link to About Page */}
      <section className="py-24 px-6 bg-black/5 dark:bg-white/[0.02] border-y border-black/10 dark:border-white/10">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/10 dark:bg-white/10 text-xs font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> Company Story & Vision
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight leading-tight">
              Bridging <em className="font-normal">Operational Gaps</em> Across African Enterprises
            </h2>
            <p className="text-black/70 dark:text-white/70 text-base sm:text-lg leading-relaxed">
              KoraDesk brings everyday records, payments, and team tasks into a simple set of tools for schools, clinics, estates, and growing businesses.
            </p>
            <p className="text-black/70 dark:text-white/70 text-base sm:text-lg leading-relaxed">
              Powered by Zyctra AI integration, our platform empowers teams to automate records, streamline billing in Nigerian Naira, and operate offline-first without missing a beat.
            </p>
            <div className="pt-2">
              <Link href="/about" className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-black text-white dark:bg-white dark:text-black font-bold text-base hover:opacity-90 transition-all shadow-xl group">
                Read Full About Story & Company Mission <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Animated Visual Grid Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-6 rounded-3xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:border-black dark:hover:border-white transition-all transform hover:-translate-y-1">
              <Cpu className="w-8 h-8 mb-4 text-black dark:text-white" />
              <h3 className="font-bold text-lg mb-1">Zyctra AI</h3>
              <p className="text-xs text-black/60 dark:text-white/60">Automated assistant widgets.</p>
            </div>
            <div className="p-6 rounded-3xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:border-black dark:hover:border-white transition-all transform hover:-translate-y-1 mt-6">
              <Zap className="w-8 h-8 mb-4 text-black dark:text-white" />
              <h3 className="font-bold text-lg mb-1">PWA Speed</h3>
              <p className="text-xs text-black/60 dark:text-white/60">Install on phone or PC.</p>
            </div>
            <div className="p-6 rounded-3xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:border-black dark:hover:border-white transition-all transform hover:-translate-y-1">
              <ShieldCheck className="w-8 h-8 mb-4 text-black dark:text-white" />
              <h3 className="font-bold text-lg mb-1">Secure Ledger</h3>
              <p className="text-xs text-black/60 dark:text-white/60">Encrypted data records.</p>
            </div>
            <div className="p-6 rounded-3xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:border-black dark:hover:border-white transition-all transform hover:-translate-y-1 mt-6">
              <Globe className="w-8 h-8 mb-4 text-black dark:text-white" />
              <h3 className="font-bold text-lg mb-1">Naira Billing</h3>
              <p className="text-xs text-black/60 dark:text-white/60">Seamless local payments.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Badge Section */}
      <section className="py-12 bg-white dark:bg-black border-b border-black/10 dark:border-white/10 flex justify-center">
        <div className="flex items-center gap-3 px-8 py-3 bg-black/5 dark:bg-white/5 rounded-full border border-black/10 dark:border-white/10 shadow-sm">
          <span className="text-xs font-bold text-black/60 dark:text-white/60 uppercase tracking-widest">Powered by</span>
          <Link href="https://zyctra.com" target="_blank" className="text-xs font-black text-black dark:text-white hover:underline flex items-center gap-1">
            ZYCTRA AI ↗
          </Link>
          <span className="text-black/30 dark:text-white/30">·</span>
        </div>
      </section>

      {/* Pricing Teaser Section */}
      <section id="pricing" className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-medium mb-4 tracking-tight">Simple, <em className="font-normal">Transparent Pricing.</em></h2>
          <p className="text-xl text-black/60 dark:text-white/60">Choose the plan that powers your growth. Fully optimized in Nigerian Naira (₦).</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Free Plan */}
          <div className="p-8 sm:p-10 rounded-3xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-2">Free Starter</h3>
              <p className="text-black/60 dark:text-white/60 mb-6">For a small team getting its records organized.</p>
              <div className="text-5xl font-bold mb-8">₦0 <span className="text-lg font-normal text-black/40 dark:text-white/40">/mo</span></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3"><CheckIcon /> Tools matched to your sector</li>
                <li className="flex items-center gap-3"><CheckIcon /> Core records and tools for your work</li>
                <li className="flex items-center gap-3"><CheckIcon /> Installable website and KoraDesk address</li>
              </ul>
            </div>
            <Link href="/pricing" className="w-full py-4 rounded-2xl border-2 border-black dark:border-white font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all text-center block">
              Choose Free Starter
            </Link>
          </div>

          {/* Pro Plan */}
          <div className="p-8 sm:p-10 rounded-3xl border-2 border-black dark:border-white bg-white dark:bg-black flex flex-col justify-between shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-black text-white dark:bg-white dark:text-black px-4 py-1 text-[10px] font-bold uppercase tracking-widest rounded-bl-2xl">
              Most Popular
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-2">Growth</h3>
              <p className="text-black/60 dark:text-white/60 mb-6">For teams that need more capacity and reporting.</p>
              <div className="text-5xl font-bold">₦15,000 <span className="text-lg font-normal text-black/40 dark:text-white/40">/mo</span></div>
              <p className="mb-8 mt-2 text-sm text-black/55 dark:text-white/55">Or ₦150,000 billed yearly <span className="text-emerald-700 dark:text-emerald-300">· save ₦30,000</span></p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3"><CheckIcon /> Higher capacity for your sector</li>
                <li className="flex items-center gap-3"><CheckIcon /> Team roles and permissions</li>
                <li className="flex items-center gap-3"><CheckIcon /> More detailed records and reports</li>
                <li className="flex items-center gap-3"><CheckIcon /> Custom domain connection option</li>
              </ul>
            </div>
            <Link href="/pricing" className="w-full py-4 rounded-2xl bg-black dark:bg-white text-white dark:text-black font-bold hover:opacity-90 transition-all shadow-lg text-center block">
              View Pro Plan
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </main>
  );
}

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-black dark:text-white flex-shrink-0"><polyline points="20 6 9 17 4 12"/></svg>
  );
}
