import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Link from 'next/link';
import HeroMotionPanel from '../components/HeroMotionPanel';
import EstateGrowthCheckoutButton from '../components/EstateGrowthCheckoutButton';

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-black text-black dark:text-white">
      <Navbar />

      <section className="premium-page-hero relative overflow-hidden px-6 pb-12 pt-32 text-white sm:pb-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1fr_.9fr] lg:gap-12">
          <div className="max-w-2xl text-center lg:text-left">
            <span className="mb-3 block text-xs font-semibold uppercase tracking-widest text-white/55">Sector-specific plans</span>
            <h1 className="mb-4 text-4xl font-light italic tracking-tight sm:text-5xl md:text-6xl">Plans shaped around your work.</h1>
            <p className="mx-auto max-w-2xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8 lg:mx-0">Estate management is the first workspace available. Other sector workspaces are in progress; their plan details will open as each sector is built.</p>
          </div>
          <HeroMotionPanel kind="pricing" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-20">

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-20">
          {/* Free Plan */}
          <div className="p-8 sm:p-10 rounded-3xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl font-bold mb-2">Estate Starter</h3>
              <p className="text-black/60 dark:text-white/60 mb-6">Estate management is open now with the core tools for a small community.</p>
              <div className="text-5xl font-bold mb-8">₦0 <span className="text-lg font-normal text-black/40 dark:text-white/40">/mo</span></div>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3"><CheckIcon /> One estate property</li>
                <li className="flex items-center gap-3"><CheckIcon /> Up to 20 units and 2 managers</li>
                <li className="flex items-center gap-3"><CheckIcon /> Residents, visitors, charges, and maintenance log</li>
                <li className="flex items-center gap-3"><CheckIcon /> Installable Invlyra-branded workspace</li>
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
              <h3 className="text-2xl font-bold mb-2">Estate Growth</h3>
              <p className="text-black/60 dark:text-white/60 mb-6">More capacity and controls for growing estates.</p>
              <div className="mb-2 text-2xl font-semibold">₦15,000 <span className="text-sm font-normal text-black/50 dark:text-white/50">/ month</span></div>
              <p className="mb-8 text-sm text-black/55 dark:text-white/55">Monthly is ₦15,000. An account whose first paid plan is annual pays ₦150,000 for year one and gets one .com, .app, or .site domain for that year. Annual renewal is ₦180,000. Starting monthly uses the one-time offer, so it cannot be claimed later.</p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-center gap-3"><CheckIcon /> Multiple properties, up to 100 units, and 5 managers</li>
                <li className="flex items-center gap-3"><CheckIcon /> Maintenance assignment and progress tracking</li>
                <li className="flex items-center gap-3"><CheckIcon /> Expense records and exportable reports</li>
                <li className="flex items-center gap-3"><CheckIcon /> Estate-specific operational controls</li>
                <li className="flex items-center gap-3"><CheckIcon /> One eligible domain included with first annual payment</li>
                <li className="flex items-center gap-3"><CheckIcon /> Other extensions, extra domains, and renewals are separate</li>
              </ul>
            </div>
            <div className="space-y-3"><EstateGrowthCheckoutButton cycle="monthly" label="Choose monthly · ₦15,000" dark /><EstateGrowthCheckoutButton cycle="yearly" label="Choose annual · ₦150,000 first year*" dark /><Link href="/sign-in?next=%2Fpricing" className="block py-2 text-center text-xs font-semibold text-black/50 underline underline-offset-4 dark:text-white/55">Sign in before checkout</Link></div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto space-y-8">
          <h2 className="text-3xl font-bold text-center mb-10">Frequently Asked Questions</h2>
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
              <h3 className="font-bold text-lg mb-2">How will I pay for a plan?</h3>
              <p className="text-black/60 dark:text-white/60 text-sm">Estate Growth is ₦15,000 monthly. Accounts that choose annual billing as their first paid plan pay ₦150,000 for year one, then ₦180,000 each annual renewal. The first-year annual offer and one .com, .app, or .site domain are available once per account. Starting monthly uses that offer. This billing rule applies across sectors as they launch.</p>
            </div>
            <div className="p-6 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
              <h3 className="font-bold text-lg mb-2">Can my customers install my website?</h3>
              <p className="text-black/60 dark:text-white/60 text-sm">Yes. Websites built in Invlyra are designed to be installable from supported mobile and desktop browsers, so customers can add them to their home screen.</p>
            </div>
            <div className="p-6 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
              <h3 className="font-bold text-lg mb-2">Is a domain included in my plan?</h3>
              <p className="text-black/60 dark:text-white/60 text-sm">Only an account's first annual plan payment includes one .com, .app, or .site domain for its first year. Monthly-first accounts and later annual renewals do not get the domain offer. Other extensions, extra domains, and renewals can be purchased separately.</p>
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
