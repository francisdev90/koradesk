"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";

export default function EstateGrowthCheckoutButton({ cycle, label, dark = false }: { cycle: "monthly" | "yearly"; label: string; dark?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function checkout() {
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/billing/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cycle }) });
      const result = await response.json() as { authorizationUrl?: string; error?: string };
      if (response.status === 401) { window.location.assign("/sign-in?next=%2Fpricing"); return; }
      if (!response.ok || !result.authorizationUrl) throw new Error(result.error || "Checkout could not start.");
      window.location.assign(result.authorizationUrl);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Checkout could not start."); setBusy(false); }
  }
  return <div><button type="button" onClick={() => void checkout()} disabled={busy} className={`inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition disabled:opacity-60 ${dark ? "bg-white text-black hover:bg-white/85" : "border-2 border-black text-black hover:bg-black hover:text-white dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-black"}`}>
    {busy && <LoaderCircle className="h-4 w-4 animate-spin" />}{busy ? "Opening secure checkout…" : label}
  </button>{error && <p role="alert" className="mt-2 text-xs leading-5 text-red-700 dark:text-red-300">{error}</p>}</div>;
}
