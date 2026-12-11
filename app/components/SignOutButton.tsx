"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function SignOutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    await authClient.signOut();
    router.replace("/sign-in");
    router.refresh();
  }

  return (
    <button onClick={signOut} disabled={busy} aria-label={compact ? "Sign out" : undefined} className={`flex items-center gap-3 rounded-xl text-sm font-medium text-black/55 transition hover:bg-black/[.04] hover:text-black disabled:opacity-60 dark:text-white/55 dark:hover:bg-white/[.06] dark:hover:text-white ${compact ? "h-9 w-9 justify-center" : "w-full px-3 py-2.5"}`}>
      <LogOut className="h-4 w-4" />{compact ? <span className="sr-only">{busy ? "Signing out" : "Sign out"}</span> : busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
