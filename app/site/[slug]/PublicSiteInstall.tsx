"use client";

import { useEffect, useState } from "react";
import { Download, Share } from "lucide-react";

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

export default function PublicSiteInstall({ slug, siteName, domainRoot = false }: { slug: string; siteName: string; domainRoot?: boolean }) {
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [isAppleMobile, setIsAppleMobile] = useState(false);

  useEffect(() => {
    const onPrompt = (event: Event) => { event.preventDefault(); setPrompt(event as InstallPromptEvent); };
    const onInstalled = () => setInstalled(true);
    const standalone = window.matchMedia("(display-mode: standalone)");
    const updateInstalled = () => {
      const safari = window.navigator as Navigator & { standalone?: boolean };
      setInstalled(standalone.matches || safari.standalone === true);
    };
    const userAgent = navigator.userAgent;
    setIsAppleMobile(/iPhone|iPad|iPod/i.test(userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
    updateInstalled();
    standalone.addEventListener("change", updateInstalled);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    if ("serviceWorker" in navigator && window.isSecureContext) {
      const encodedSlug = encodeURIComponent(slug);
      const workerUrl = domainRoot ? `/site/${encodedSlug}/root-sw.js` : `/site/${encodedSlug}/sw.js`;
      const scope = domainRoot ? "/" : `/site/${encodedSlug}`;
      void navigator.serviceWorker.register(workerUrl, { scope }).catch((error: unknown) => {
        console.error("This organization website could not finish offline setup.", error);
      });
    }
    return () => {
      standalone.removeEventListener("change", updateInstalled);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, [domainRoot, slug]);

  async function install() {
    if (!prompt) { setHelpOpen(true); return; }
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
    } catch {
      setHelpOpen(true);
    } finally {
      setPrompt(null);
    }
  }

  return <>
    {installed ? <span className="text-xs font-medium text-black/50">{siteName} installed</span> : <button type="button" onClick={() => void install()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-black/10 px-3 text-xs font-semibold dark:border-white/15" aria-label={`Install ${siteName} website`}><Download className="h-4 w-4" />{prompt ? `Install ${siteName}` : "Install website"}</button>}
    {helpOpen && <div className="fixed inset-0 z-[100] grid place-items-center bg-black/55 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setHelpOpen(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="install-website-title" className="w-full max-w-md rounded-2xl bg-white p-5 text-[#18241b] shadow-2xl dark:bg-[#101612] dark:text-white">
        <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.14em] text-emerald-800 dark:text-emerald-300">Your organization app</p><h2 id="install-website-title" className="mt-1 text-xl font-semibold">Install {siteName}</h2></div><button type="button" onClick={() => setHelpOpen(false)} className="rounded-lg px-2 py-1 text-sm text-black/55 hover:bg-black/5 dark:text-white/60 dark:hover:bg-white/10" aria-label="Close install instructions">Close</button></div>
        {isAppleMobile ? <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-black/65 dark:text-white/65"><li>Open this page in Safari.</li><li>Tap the Share button <Share className="inline h-4 w-4 align-[-3px]" />.</li><li>Choose <strong className="text-black dark:text-white">Add to Home Screen</strong>, then tap Add.</li></ol> : <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-black/65 dark:text-white/65"><li>Open this page in your browser.</li><li>Open the browser menu, or use the install icon in the address bar.</li><li>Choose <strong className="text-black dark:text-white">Install app</strong> or <strong className="text-black dark:text-white">Add to Home screen</strong>.</li></ol>}
        <p className="mt-4 rounded-xl bg-[#f5f7f4] p-3 text-xs leading-5 text-black/55 dark:bg-white/[.05] dark:text-white/55">The installed app opens {siteName}&apos;s branded website.</p>
      </section>
    </div>}
  </>;
}
