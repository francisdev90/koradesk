import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Link from 'next/link';
import HeroMotionPanel from '../components/HeroMotionPanel';

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-black text-black dark:text-white">
      <Navbar />

      <section className="premium-page-hero relative overflow-hidden px-6 pb-12 pt-32 text-white sm:pb-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1fr_.9fr] lg:gap-12">
          <div className="max-w-2xl text-center lg:text-left">
            <span className="mb-3 block text-xs font-semibold uppercase tracking-widest text-white/55">Transparent Naira Pricing</span>
            <h1 className="mb-4 text-4xl font-light italic tracking-tight sm:text-5xl md:text-6xl">Choose the Plan That Powers Your Growth</h1>
            <p className="mx-auto max-w-2xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8 lg:mx-0">Start free, then grow into a plan that gives your team more capacity and clearer reporting. Pay monthly or save with yearly billing.</p>
          </div>
          <HeroMotionPanel kind="pricing" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-20">

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-20">
          {/* Free Plan */}
          <div className="p-8 sm:p-10 rounded-3xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-2">Free Starter</h3>
              <p className="text-black/60 dark:text-white/60 mb-6">For one small team getting its records organized.</p>
              <div className="text-5xl font-bold mb-8">₦0 <span className="text-lg font-normal text-black/40 dark:text-white/40">/mo</span></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3"><CheckIcon /> Set up around your organization</li>
                <li className="flex items-center gap-3"><CheckIcon /> Core records and tools for your work</li>
                <li className="flex items-center gap-3"><CheckIcon /> Installable website on phone or computer</li>
                <li className="flex items-center gap-3"><CheckIcon /> KoraDesk web address for your website</li>
              </ul>
            </div>
            <Link href="/sign-up" className="w-full py-4 rounded-2xl border-2 border-black dark:border-white font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all text-center block">
              Get Started Free
            </Link>
          </div>

          {/* Pro Plan */}
          <div className="p-8 sm:p-10 rounded-3xl border-2 border-black dark:border-white bg-white dark:bg-black flex flex-col justify-between shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-black text-white dark:bg-white dark:text-black px-4 py-1 text-[10px] font-bold uppercase tracking-widest rounded-bl-2xl">
              Most Popular
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-2">Growth</h3>
              <p className="text-black/60 dark:text-white/60 mb-6">For teams that need more capacity, staff access, and reporting.</p>
              <div className="mb-2 text-5xl font-bold">₦15,000 <span className="text-lg font-normal text-black/40 dark:text-white/40">/mo</span></div>
              <p className="mb-8 text-sm text-black/55 dark:text-white/55">Or <strong className="font-semibold text-black dark:text-white">₦150,000 billed yearly</strong> <span className="text-emerald-700 dark:text-emerald-300">· save ₦30,000</span></p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3"><CheckIcon /> Higher capacity for your sector</li>
                <li className="flex items-center gap-3"><CheckIcon /> Team roles and permissions</li>
                <li className="flex items-center gap-3"><CheckIcon /> More detailed records and reports</li>
                <li className="flex items-center gap-3"><CheckIcon /> Website customization and export tools</li>
                <li className="flex items-center gap-3"><CheckIcon /> Connect a custom domain (domain billed separately)</li>
              </ul>
            </div>
            <Link href="/sign-up" className="w-full py-4 rounded-2xl bg-black dark:bg-white text-white dark:text-black font-bold hover:opacity-90 transition-all shadow-lg text-center block">
              Choose Pro Plan
            </Link>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto space-y-8">
          <h2 className="text-3xl font-bold text-center mb-10">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
              <h3 className="font-bold text-lg mb-2">How will I pay for a plan?</h3>
              <p className="text-black/60 dark:text-white/60 text-sm">Paid plans will be processed through Paystack. Choose monthly or yearly billing and review the amount before confirming payment.</p>
            </div>
            <div className="p-6 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
              <h3 className="font-bold text-lg mb-2">Can my customers install my website?</h3>
              <p className="text-black/60 dark:text-white/60 text-sm">Yes. Websites built in KoraDesk are designed to be installable from supported mobile and desktop browsers, so customers can add them to their home screen.</p>
            </div>
            <div className="p-6 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
              <h3 className="font-bold text-lg mb-2">Is a domain included in my plan?</h3>
              <p className="text-black/60 dark:text-white/60 text-sm">A KoraDesk web address is included. Your own domain is optional, purchased inside KoraDesk, and billed separately each year at the price shown before purchase.</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function CheckIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-black dark:text-white flex-shrink-0"><polyline points="20 6 9 17 4 12"/></svg>
  );
}
