import Image from 'next/image';
import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-black/5 dark:bg-white/[0.02] border-t border-black/10 dark:border-white/10 pt-16 pb-12 px-6 text-black dark:text-white">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        {/* Brand Info */}
        <div className="space-y-4 md:col-span-1">
          <div className="flex items-center gap-2">
            <Image src="/icons/logo-mark.svg" alt="KoraDesk Logo" width={28} height={28} className="rounded-lg" />
            <span className="text-xl font-bold tracking-tight">KoraDesk</span>
          </div>
          <p className="text-sm text-black/60 dark:text-white/60 leading-relaxed">
            All-in-One Installable Web App Platform for Nigerian Businesses, Institutions & Enterprises. Powered by Zyctra AI.
          </p>
        </div>

        {/* Quick Links */}
        <div className="space-y-3">
          <h4 className="font-bold text-sm uppercase tracking-wider">Platform Sectors</h4>
          <ul className="space-y-2 text-sm text-black/60 dark:text-white/60">
            <li><Link href="/domains" className="hover:underline hover:text-black dark:hover:text-white transition-colors">Domains: search, purchase & manage</Link></li>
            <li><Link href="/sectors/estate" className="hover:underline hover:text-black dark:hover:text-white transition-colors">Estate & Facility Management</Link></li>
            <li><Link href="/sectors/pharmacy" className="hover:underline hover:text-black dark:hover:text-white transition-colors">Pharmacy & Clinic Records</Link></li>
            <li><Link href="/sectors/security" className="hover:underline hover:text-black dark:hover:text-white transition-colors">Security & Fleet Tracking</Link></li>
            <li><Link href="/sectors/schools" className="hover:underline hover:text-black dark:hover:text-white transition-colors">Schools & Academies</Link></li>
            <li><Link href="/sectors/business" className="hover:underline hover:text-black dark:hover:text-white transition-colors">General Retail & SME</Link></li>
          </ul>
        </div>

        {/* Contact & Support */}
        <div className="space-y-3">
          <h4 className="font-bold text-sm uppercase tracking-wider">Contact & Support</h4>
          <ul className="space-y-2.5 text-sm text-black/60 dark:text-white/60">
            <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-black/40 dark:text-white/40" /> <a href="mailto:support@koradesk.app" className="hover:underline">support@koradesk.app</a></li>
            <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-black/40 dark:text-white/40" /> <span>+234 800 KORADESK</span></li>
            <li className="flex items-start gap-2"><MapPin className="w-4 h-4 text-black/40 dark:text-white/40 mt-0.5" /> <span>Victoria Island, Lagos & Central Area, Abuja, Nigeria</span></li>
            <li><Link href="/contact" className="inline-block mt-1 font-bold text-xs underline">Visit Contact Hub →</Link></li>
          </ul>
        </div>

        {/* Zyctra AI / Right Column */}
        <div className="space-y-3 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider mb-2">AI Integration</h4>
            <p className="text-sm text-black/60 dark:text-white/60 mb-4">
              Powered by Zyctra AI tools for automated customer engagement and business insights.
            </p>
            <Link href="https://zyctra.com" target="_blank" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity">
              Visit Zyctra.com ↗
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto pt-8 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row justify-between items-center text-xs text-black/50 dark:text-white/50 gap-4">
        <p>© 2026 KoraDesk. All rights reserved.</p>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <div className="flex items-center gap-4">
            <Link href="/terms" className="transition hover:text-black dark:hover:text-white">Terms</Link>
            <Link href="/privacy" className="transition hover:text-black dark:hover:text-white">Privacy</Link>
            <Link href="/cookies" className="transition hover:text-black dark:hover:text-white">Cookies</Link>
          </div>
          <span className="flex items-center gap-1 font-semibold text-black dark:text-white">Powered by <Link href="https://zyctra.com" target="_blank" className="hover:underline">Zyctra AI</Link></span>
        </div>
      </div>
    </footer>
  );
}
