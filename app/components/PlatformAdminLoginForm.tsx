"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, LockKeyhole, Mail, ShieldCheck } from "lucide-react";

export default function PlatformAdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("henryfrancis238@gmail.com");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/platform-admin/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(data.get("email") || ""), password: String(data.get("password") || "") }),
      });
      const result = await response.json().catch(() => ({})) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Sign-in failed. Check your details and try again.");
      router.replace("/platform-admin"); router.refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Sign-in failed. Check your details and try again."); }
    finally { setBusy(false); }
  }

  return <main className="grid min-h-screen place-items-center bg-[#f4f6f3] px-4 py-8 text-[#17251b] dark:bg-[#090e0b] dark:text-white"><section className="w-full max-w-md rounded-3xl border border-black/[.07] bg-white p-6 shadow-xl shadow-black/[.04] dark:border-white/[.08] dark:bg-[#101612] sm:p-9"><Link href="/" className="inline-flex min-h-10 items-center gap-2 text-xs font-semibold text-black/50 hover:text-black dark:text-white/50 dark:hover:text-white"><ArrowLeft className="h-4 w-4" />Invlyra</Link><span className="mt-8 grid h-12 w-12 place-items-center rounded-2xl bg-[#173c27] text-white"><ShieldCheck className="h-6 w-6" /></span><p className="mt-6 text-[10px] font-semibold uppercase tracking-[.18em] text-emerald-800 dark:text-emerald-300">Platform administrator</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Admin sign in</h1><p className="mt-2 text-sm leading-6 text-black/50 dark:text-white/50">This uses your platform admin password. Your regular Invlyra account keeps its separate password.</p><form onSubmit={(event) => void submit(event)} className="mt-7 space-y-4"><label className="block text-xs font-medium">Admin email<span className="mt-2 flex min-h-12 items-center gap-3 rounded-xl border border-black/10 bg-white px-3 dark:border-white/15 dark:bg-[#0e1510]"><Mail className="h-4 w-4 text-black/35 dark:text-white/35" /><input name="email" type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="w-full bg-transparent text-sm outline-none" /></span></label><label className="block text-xs font-medium">Admin password<span className="mt-2 flex min-h-12 items-center gap-3 rounded-xl border border-black/10 bg-white px-3 dark:border-white/15 dark:bg-[#0e1510]"><LockKeyhole className="h-4 w-4 text-black/35 dark:text-white/35" /><input name="password" type="password" autoComplete="current-password" required maxLength={128} className="w-full bg-transparent text-sm outline-none" /></span></label>{error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-xs text-red-800 dark:bg-red-950/30 dark:text-red-200">{error}</p>}<button disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#173c27] px-4 text-sm font-semibold text-white disabled:opacity-60">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}Sign in to platform admin</button></form><Link href="/platform-admin/staff-sign-in" className="mt-5 inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-black/10 text-xs font-semibold dark:border-white/15">Platform staff sign in</Link><p className="mt-3 text-center text-[10px] leading-5 text-black/40 dark:text-white/40">Staff use their regular Invlyra account. The platform admin password is separate.</p></section></main>;
}
