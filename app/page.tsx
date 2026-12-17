import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HeroShowcase from './components/HeroShowcase';
import HospitalityFilm from './components/HospitalityFilm';
import ProductTour from './components/ProductTour';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { Metadata } from 'next';
import { getSiteForCurrentHost } from './site/site-data';
import PublicOrganizationWebsite from './site/PublicOrganizationWebsite';

export const runtime = 'edge';

export async function generateMetadata(): Promise<Metadata> {
  const tenant = await getSiteForCurrentHost();
  if (!tenant) return {};
  return {
    title: tenant.site.title,
    description: tenant.site.description || `${tenant.site.title} organization website`,
    manifest: `/site/${encodeURIComponent(tenant.site.slug)}/manifest.webmanifest`,
    themeColor: tenant.site.theme_color,
    icons: {
      icon: `/site/${encodeURIComponent(tenant.site.slug)}/icon?v=${tenant.site.updated_at}`,
      apple: [{ url: `/site/${encodeURIComponent(tenant.site.slug)}/icon?v=${tenant.site.updated_at}`, sizes: "180x180" }],
    },
    appleWebApp: { capable: true, title: tenant.site.title, statusBarStyle: "default" },
  };
}

export default async function LandingPage() {
  const tenant = await getSiteForCurrentHost();
  if (tenant) return <PublicOrganizationWebsite site={tenant.site} domainRoot />;
  return (
    <main className="min-h-screen bg-white dark:bg-black text-black dark:text-white">
      {/* Navbar */}
      <Navbar />

      {/* Hero Showcase */}
      <div id="sectors"><HeroShowcase /></div>
      <ProductTour />
      <HospitalityFilm />

      {/* Pricing Teaser Section */}
      <section id="pricing" className="home-plan-section">
        <div className="home-plan-inner">
          <div><span className="home-sector-eyebrow"><span /> Plans shaped by sector</span><h2>Start with what you need.<br /><em>Grow on your terms.</em></h2></div>
          <div className="home-plan-copy"><p>Each workspace has its own benefits and pricing. Domain services are separate, with an annual-plan offer on selected extensions.</p><div><Link href="/pricing">How plans work <ArrowRight aria-hidden="true" /></Link><Link href="/domains">Explore domains <ArrowRight aria-hidden="true" /></Link></div></div>
        </div>
      </section>


      {/* Short Story Teaser with Arrow Link to About Page */}
      <section className="home-story-section">
        <div className="home-story-inner">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/10 dark:bg-white/10 text-xs font-bold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> Company Story & Vision
            </div>
            <h2 className="text-3xl sm:text-5xl font-medium tracking-tight leading-tight">
              A clearer way to run <em className="font-normal">your organization.</em>
            </h2>
            <p className="text-black/70 dark:text-white/70 text-base sm:text-lg leading-relaxed">
              Invlyra brings the people, records, and daily work of your organization into one private, sector-specific workspace.
            </p>
            <p className="text-black/70 dark:text-white/70 text-base sm:text-lg leading-relaxed">
              Build around the way you work, give your organization its own brand, and keep every team's information separate.
            </p>
            <div className="pt-2">
              <Link href="/about" className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-black text-white dark:bg-white dark:text-black font-bold text-base hover:opacity-90 transition-all shadow-xl group">
                Discover Invlyra <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
          <div className="home-story-visual" aria-hidden="true">
            <Image src="/images/invlyra-global/company-story.jpg" alt="A team collaborating around a laptop in a bright office" fill sizes="(min-width: 900px) 48vw, 100vw" className="home-story-photo" />
            <span className="home-story-image-shade" />
            <span className="home-story-image-caption"><span>Built around your work</span><strong>One considered workspace.<br />Room to grow.</strong><ArrowRight aria-hidden="true" /></span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </main>
  );
}
