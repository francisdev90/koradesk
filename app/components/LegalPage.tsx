import Link from "next/link";
import Navbar from "./Navbar";
import Footer from "./Footer";

export type LegalSection = { heading: string; paragraphs?: string[]; bullets?: string[] };

export default function LegalPage({ title, description, sections }: { title: string; description: string; sections: LegalSection[] }) {
  return (
    <main className="min-h-screen bg-white text-[#17231a] dark:bg-black dark:text-white">
      <Navbar />
      <section className="premium-page-hero px-6 pb-14 pt-32 text-white sm:pb-20">
        <div className="mx-auto max-w-5xl">
          <Link href="/" className="text-xs font-medium text-white/55 transition hover:text-white">KoraDesk home</Link>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[.18em] text-emerald-200/80">Legal information</p>
          <h1 className="mt-3 text-4xl font-light italic tracking-tight sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-3xl text-base leading-7 text-white/65">{description}</p>
          <p className="mt-7 inline-flex rounded-full border border-amber-200/20 bg-amber-100/10 px-4 py-2 text-xs leading-5 text-amber-100/80">Preview draft · business and contact details must be confirmed before public launch.</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-5xl gap-10 px-6 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_220px]">
        <article className="min-w-0">
          <p className="mb-8 text-xs text-black/40 dark:text-white/40">Draft updated 11 December 2026</p>
          <div className="space-y-9">
            {sections.map((section, index) => (
              <section key={section.heading} id={`section-${index + 1}`} className="scroll-mt-24">
                <h2 className="text-xl font-semibold tracking-tight">{section.heading}</h2>
                {section.paragraphs?.map((paragraph) => <p key={paragraph} className="mt-3 text-sm leading-7 text-black/65 dark:text-white/65">{paragraph}</p>)}
                {section.bullets && <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-black/65 dark:text-white/65">{section.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>}
              </section>
            ))}
          </div>
          <div className="mt-12 rounded-2xl border border-black/10 bg-black/[.025] p-5 text-sm leading-6 text-black/60 dark:border-white/10 dark:bg-white/[.035] dark:text-white/60">
          The operator’s contact details are still being prepared and must be added before public launch.
          </div>
        </article>

        <aside className="h-fit rounded-2xl border border-black/[.07] bg-[#f7f8f6] p-5 dark:border-white/[.08] dark:bg-white/[.035] lg:sticky lg:top-28">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.16em] text-black/40 dark:text-white/40">Related policies</p>
          <nav className="space-y-1 text-sm">
            <PolicyLink href="/terms" label="Terms of service" />
            <PolicyLink href="/privacy" label="Privacy notice" />
            <PolicyLink href="/cookies" label="Cookie notice" />
          </nav>
          <p className="mt-5 border-t border-black/[.07] pt-4 text-xs leading-5 text-black/40 dark:border-white/[.08] dark:text-white/40">These draft pages explain the current platform direction. Review the details before accepting customers.</p>
        </aside>
      </div>
      <Footer />
    </main>
  );
}

function PolicyLink({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="block rounded-lg px-3 py-2 text-black/60 transition hover:bg-black/[.04] hover:text-black dark:text-white/60 dark:hover:bg-white/[.06] dark:hover:text-white">{label}</Link>;
}
