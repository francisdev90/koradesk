"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

type AnalyticsEvent = { type: "page_view" | "pwa_install" | "offline_session"; path?: string };
const visitorKey = "invlyra_analytics_visitor";
const pendingKey = "invlyra_analytics_pending";

function analyticsDisabled() {
  try { return localStorage.getItem("invlyra_analytics_optout") === "true"; }
  catch { return true; }
}

function visitorId() {
  let value = localStorage.getItem(visitorKey);
  if (!value) {
    value = crypto.randomUUID();
    localStorage.setItem(visitorKey, value);
  }
  return value;
}

function record(event: AnalyticsEvent) {
  try {
    if (analyticsDisabled()) return;
    const payload = { ...event, visitorId: visitorId() };
    if (!navigator.onLine) {
      const pending = JSON.parse(localStorage.getItem(pendingKey) || "[]") as AnalyticsEvent[];
      localStorage.setItem(pendingKey, JSON.stringify([...pending.slice(-19), event]));
      return;
    }
    void fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Analytics is optional; a storage restriction must not interrupt the app.
  }
}

export default function SiteAnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    if (analyticsDisabled()) return;
    const isPrivate = pathname.startsWith("/dashboard") || pathname.startsWith("/platform-admin") || pathname.startsWith("/api") || pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up") || pathname.startsWith("/join");
    if (!isPrivate) record({ type: "page_view", path: pathname });

    const flush = () => {
      try {
        const pending = JSON.parse(localStorage.getItem(pendingKey) || "[]") as AnalyticsEvent[];
        localStorage.removeItem(pendingKey);
        for (const event of pending) record(event);
      } catch { /* Ignore unavailable local storage. */ }
    };
    if (!navigator.onLine) record({ type: "offline_session" });
    window.addEventListener("online", flush);
    const installed = () => record({ type: "pwa_install" });
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("online", flush);
      window.removeEventListener("appinstalled", installed);
    };
  }, [pathname]);

  return null;
}
