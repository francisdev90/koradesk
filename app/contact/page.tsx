'use client';

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HeroMotionPanel from '../components/HeroMotionPanel';
import { Mail, Phone, MapPin, MessageSquare } from 'lucide-react';

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-black text-black dark:text-white">
      <Navbar />

      <section className="premium-page-hero relative overflow-hidden px-6 pb-12 pt-32 text-white sm:pb-16">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-[1fr_.9fr] lg:gap-12">
          <div className="max-w-2xl text-center lg:text-left">
            <span className="mb-3 block text-xs font-semibold uppercase tracking-widest text-white/55">Get in Touch</span>
            <h1 className="mb-4 text-4xl font-light italic tracking-tight sm:text-5xl md:text-6xl">We Are Here to Help Your Business Grow</h1>
            <p className="mx-auto max-w-2xl text-base leading-7 text-white/70 sm:text-lg sm:leading-8 lg:mx-0">Reach out to our Lagos & Abuja support teams for onboarding, custom enterprise setups, or technical assistance.</p>
          </div>
          <HeroMotionPanel kind="contact" />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16 sm:py-20">

        <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Contact Details */}
          <div className="space-y-8">
            <div className="p-8 rounded-3xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 space-y-6">
              <h3 className="text-2xl font-bold">Direct Channels</h3>
              
              <div className="flex items-start gap-4">
                <div className="p-3 bg-black dark:bg-white text-white dark:text-black rounded-2xl">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-sm text-black/50 dark:text-white/50 uppercase">Email Support</div>
                  <a href="mailto:support@koradesk.app" className="text-lg font-bold hover:underline">support@koradesk.app</a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-black dark:bg-white text-white dark:text-black rounded-2xl">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-sm text-black/50 dark:text-white/50 uppercase">Phone & WhatsApp</div>
                  <a href="tel:+23480056723375" className="text-lg font-bold hover:underline">+234 800 KORADESK</a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-black dark:bg-white text-white dark:text-black rounded-2xl">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-sm text-black/50 dark:text-white/50 uppercase">Nigerian Offices</div>
                  <p className="text-base font-medium mt-1">
                    • Lagos: Admiralty Way, Lekki Phase 1 & Victoria Island<br />
                    • Abuja: Central Business District, Wuse 2
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="p-8 sm:p-10 rounded-3xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] flex flex-col justify-between">
            <div className="space-y-6">
              <h3 className="text-2xl font-bold">Send Us a Message</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-black/70 dark:text-white/70">Full Name</label>
                  <input type="text" placeholder="e.g. Dr. Ngozi Adeleke" className="w-full px-4 py-3 rounded-xl border border-black/20 dark:border-white/20 bg-transparent text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-black/70 dark:text-white/70">Email or Phone Number</label>
                  <input type="text" placeholder="e.g. ngozi@clinic.ng or 08030000000" className="w-full px-4 py-3 rounded-xl border border-black/20 dark:border-white/20 bg-transparent text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-black/70 dark:text-white/70">Selected Sector</label>
                  <select className="w-full px-4 py-3 rounded-xl border border-black/20 dark:border-white/20 bg-transparent text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white">
                    <option value="estate" className="bg-white dark:bg-black">Estate & Facility Management</option>
                    <option value="pharmacy" className="bg-white dark:bg-black">Pharmacy & Clinic Records</option>
                    <option value="security" className="bg-white dark:bg-black">Security & Fleet Tracking</option>
                    <option value="schools" className="bg-white dark:bg-black">Schools & Academies</option>
                    <option value="business" className="bg-white dark:bg-black">General Business & SME</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-2 text-black/70 dark:text-white/70">Message</label>
                  <textarea rows={4} placeholder="How can KoraDesk help your institution?" className="w-full px-4 py-3 rounded-xl border border-black/20 dark:border-white/20 bg-transparent text-black dark:text-white focus:outline-none focus:border-black dark:focus:border-white"></textarea>
                </div>
              </div>
            </div>
            <button onClick={() => alert('Thank you! Your message has been sent to KoraDesk Support.')} className="w-full mt-8 py-4 rounded-2xl bg-black dark:bg-white text-white dark:text-black font-bold hover:opacity-90 transition-all shadow-lg">
              Send Message
            </button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
