import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import ServiceWorkerRegister from "./components/ServiceWorkerRegister";
import ScrollMotion from "./components/ScrollMotion";
import SiteAnalyticsTracker from "./components/SiteAnalyticsTracker";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Invlyra | Simple tools for everyday operations",
  description: "One clear workspace for invoices, records, and daily operations across growing organizations.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#10172b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

const resetHomepageScrollOnReload = `(() => {
  const navigation = performance.getEntriesByType('navigation')[0];
  if (window.location.pathname !== '/' || navigation?.type !== 'reload') return;
  window.history.scrollRestoration = 'manual';
  if (window.location.hash) {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }
  const reset = () => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.style.removeProperty('scroll-behavior');
    });
  };
  reset();
  window.addEventListener('pageshow', reset, { once: true });
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: resetHomepageScrollOnReload }} />
      </head>
      <body className={`${inter.className} antialiased bg-white dark:bg-black text-black dark:text-white`}>
        <ServiceWorkerRegister />
        <ScrollMotion />
        <SiteAnalyticsTracker />
        {children}
      </body>
    </html>
  );
}
