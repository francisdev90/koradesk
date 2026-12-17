import Image from 'next/image';
import Link from 'next/link';
import { Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-black/5 dark:bg-white/[0.02] border-t border-black/10 dark:border-white/10 pt-16 pb-12 px-6 text-black dark:text-white">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
        <div className="space-y-4 md:col-span-1">
          <div className="flex items-center gap-2">
            <Image src="/icons/invlyra-mark.svg" alt="Invlyra logo" width={28} height={28} className="rounded-lg" />
            <span className="text-xl font-bold tracking-tight">Invlyra</span>
          </div>
          <p className="text-sm text-black/60 dark:text-white/60 leading-relaxed">A clear workspace for invoices, records, and everyday operations across growing organizations.</p>
        </div>
        <div className="space-y-3">
          <h4 className="font-bold text-sm uppercase tracking-wider">Platform Sectors</h4>
          <ul className="space-y-2 text-sm text-black/60 dark:text-white/60">
            <li><Link href="/domains" className="hover:underline">Domains: search, purchase & manage</Link></li>
            <li><Link href="/sectors/estate" className="hover:underline">Estate & Facility Management</Link></li>
            <li><Link href="/sectors/pharmacy" className="hover:underline">Pharmacy & Clinic Records</Link></li>
            <li><Link href="/sectors/security" className="hover:underline">Security & Fleet Tracking</Link></li>
            <li><Link href="/sectors/schools" className="hover:underline">Schools & Academies</Link></li>
            <li><Link href="/sectors/business" className="hover:underline">General Business</Link></li>
          </ul>
        </div>
        <div className="space-y-3">
          <h4 className="font-bold text-sm uppercase tracking-wider">Contact & Support</h4>
          <ul className="space-y-2.5 text-sm text-black/60 dark:text-white/60">
            <li className="flex items-center gap-2"><Mail className="w-4 h-4" /><a href="mailto:support@invlyra.com" className="hover:underline">support@invlyra.com</a></li>
            <li><Link href="/contact" className="inline-block mt-1 font-bold text-xs underline">Visit Contact Hub â†’</Link></li>
          </ul>
        </div>
        <div className="space-y-3 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider mb-2">Built for everyday work</h4>
            <p className="text-sm text-black/60 dark:text-white/60 mb-4">Bring your team's records and workflows together in one installable workspace.</p>
            <Link href="/about" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity">Discover Invlyra</Link>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto pt-8 border-t border-black/10 dark:border-white/10 flex flex-col sm:flex-row justify-between items-center text-xs text-black/50 dark:text-white/50 gap-4">
        <p>Â© 2026 Invlyra. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <Link href="/terms" className="hover:text-black dark:hover:text-white">Terms</Link>
          <Link href="/privacy" className="hover:text-black dark:hover:text-white">Privacy</Link>
          <Link href="/cookies" className="hover:text-black dark:hover:text-white">Cookies</Link>
          <a href="https://zyctra.com" target="_blank" rel="noreferrer" className="font-semibold text-black dark:text-white hover:underline">Powered by Zyctra AI â†—</a>
        </div>
      </div>
    </footer>
  );
}

