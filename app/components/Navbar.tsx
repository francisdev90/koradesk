'use client';

import Image from 'next/image';
import Link from 'next/link';
import InstallButton from './InstallPrompt';
import { useState } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import { authClient } from '@/lib/auth-client';
import { isSuperAdminEmail } from '@/lib/admin-access';

const sectorLinks = [
  { href: '/sectors/estate', name: 'Estate management', note: 'Properties, residents & operations' },
  { href: '/sectors/church', name: 'Church', note: 'Members, attendance & ministries' },
  { href: '/sectors/hotel', name: 'Hotel', note: 'Rooms, guests & service' },
  { href: '/sectors/restaurant', name: 'Restaurant', note: 'Menu, orders & stock' },
  { href: '/sectors/pharmacy', name: 'Pharmacy', note: 'Medicines, expiry & dispensing' },
  { href: '/sectors/schools', name: 'Schools & academies', note: 'Learners, classes & attendance' },
  { href: '/sectors/security', name: 'Security & fleet', note: 'Shifts, sites & vehicles' },
  { href: '/sectors/business', name: 'General business', note: 'Customers, stock & sales' },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sectorsOpen, setSectorsOpen] = useState(false);
  const { data: session } = authClient.useSession();
  const isPlatformOwner = isSuperAdminEmail(session?.user.email);

  return (
    <header className="invlyra-navbar fixed top-0 left-0 right-0 z-50 px-4 sm:px-8 py-4 flex justify-between items-center bg-black/80 dark:bg-black/90 backdrop-blur-md border-b border-white/10">
      <div className="flex items-center gap-2">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/icons/invlyra-mark.svg" alt="Invlyra Logo" width={32} height={32} className="rounded-lg shadow-md" />
          <span className="text-xl sm:text-2xl font-semibold tracking-tighter text-white">Invlyra</span>
        </Link>
      </div>

      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-white/90">
        <div className="relative group">
          <button 
            onClick={() => setSectorsOpen(!sectorsOpen)}
            onMouseEnter={() => setSectorsOpen(true)}
            aria-expanded={sectorsOpen}
            className="flex items-center gap-1 hover:text-white transition-colors py-2"
          >
            Sectors <ChevronDown className="w-4 h-4" />
          </button>
          <div 
            onMouseLeave={() => setSectorsOpen(false)}
            className={`absolute top-full left-0 w-72 max-h-[min(70vh,480px)] overflow-y-auto bg-black/95 backdrop-blur-xl border border-white/15 rounded-2xl p-3 shadow-2xl transition-all duration-200 ${
              sectorsOpen ? 'opacity-100 translate-y-1 pointer-events-auto' : 'opacity-0 translate-y-2 pointer-events-none'
            }`}
          >
            <div className="space-y-1">
              {sectorLinks.map((sector) => <Link key={sector.href} href={sector.href} onClick={() => setSectorsOpen(false)} className="block rounded-xl px-3 py-2 text-white/90 transition-colors hover:bg-white/10 hover:text-white"><div className="font-bold">{sector.name}</div><div className="text-xs text-white/50">{sector.note}</div></Link>)}
            </div>
          </div>
        </div>

        <Link href="/domains" className="hover:text-white transition-colors">Domains</Link>
        <Link href="/about" className="hover:text-white transition-colors">About</Link>
        <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
        <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
        {isPlatformOwner && <Link href="/platform-admin/enter" className="rounded-full border border-emerald-200/40 px-3 py-1.5 font-semibold text-emerald-100">Admin dashboard</Link>}
      </nav>

      <div className="hidden md:flex items-center gap-4">
        <InstallButton className="bg-white/10 hover:bg-white/20 text-white border border-white/25" />
        <Link href="/sign-up" className="bg-white text-black px-5 py-2.5 rounded-full font-bold hover:bg-white/90 transition-colors shadow-lg text-sm">
          Get Started
        </Link>
      </div>

      {/* Mobile Menu Button */}
      <InstallButton className="md:hidden bg-white/10 text-white border border-white/25" />
      <button 
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="md:hidden p-2 text-white bg-white/10 rounded-xl"
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="navbar-mobile-menu absolute top-full left-0 right-0 bg-black/95 backdrop-blur-2xl border-b border-white/15 p-6 flex flex-col gap-4 md:hidden shadow-2xl">
          <div className="font-bold text-xs uppercase tracking-widest text-white/40 mb-1">Platform Sectors</div>
          {sectorLinks.map((sector) => <Link key={sector.href} href={sector.href} onClick={() => setMobileMenuOpen(false)} className="text-white text-lg font-medium hover:pl-2 transition-all">{sector.name}</Link>)}
          
          <div className="h-px bg-white/15 my-2" />
          
          <Link href="/domains" onClick={() => setMobileMenuOpen(false)} className="text-white text-lg font-bold">Domains</Link>
          <Link href="/about" onClick={() => setMobileMenuOpen(false)} className="text-white text-lg font-bold">About Company</Link>
          <Link href="/pricing" onClick={() => setMobileMenuOpen(false)} className="text-white text-lg font-bold">Pricing Plans</Link>
          <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="text-white text-lg font-bold">Contact & Support</Link>
          {isPlatformOwner && <Link href="/platform-admin/enter" onClick={() => setMobileMenuOpen(false)} className="text-emerald-200 text-lg font-bold">Admin dashboard</Link>}
          <Link href="/sign-in" onClick={() => setMobileMenuOpen(false)} className="text-white text-lg font-bold">Sign in</Link>

          <div className="pt-4 flex flex-col gap-3">
            <Link href="/sign-up" onClick={() => setMobileMenuOpen(false)} className="w-full text-center bg-white text-black py-3 rounded-xl font-bold">
              Get Started Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
