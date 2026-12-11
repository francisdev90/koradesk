"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: {
        sitekey: string;
        theme: "auto";
        callback: (token: string) => void;
        "expired-callback": () => void;
        "error-callback": () => void;
      }) => string;
      remove: (widgetId: string) => void;
    };
  }
}

const localTestSiteKey = "1x00000000000000000000AA";

export default function TurnstileWidget({ onToken }: { onToken: (token: string) => void }) {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
    (process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_ACCOUNT_PREVIEW_MODE === "true" ? localTestSiteKey : "");
  const containerRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [widgetError, setWidgetError] = useState(false);

  useEffect(() => {
    if (!scriptReady || !siteKey || !containerRef.current || !window.turnstile) return;
    const widgetId = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      theme: "auto",
      callback: (token) => { setWidgetError(false); onToken(token); },
      "expired-callback": () => onToken(""),
      "error-callback": () => { onToken(""); setWidgetError(true); },
    });

    return () => window.turnstile?.remove(widgetId);
  }, [onToken, scriptReady, siteKey]);

  return (
    <div className="rounded-xl border border-black/[.08] bg-black/[.02] p-3 dark:border-white/[.1] dark:bg-white/[.03]">
      {siteKey ? <>
        <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={() => setScriptReady(true)} />
        <div ref={containerRef} className="min-h-[65px]" />
        {widgetError && <p role="alert" className="px-1 pb-1 text-xs text-red-700 dark:text-red-300">Verification could not load. Please refresh and try again.</p>}
      </> : <p className="px-1 py-2 text-xs leading-5 text-red-700 dark:text-red-300">Bot verification is not configured yet. Please try again later.</p>}
      <p className="px-1 pt-1 text-[10px] leading-4 text-black/40 dark:text-white/40">Protected by Cloudflare Turnstile.</p>
    </div>
  );
}
