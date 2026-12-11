"use client";

import { cloneElement, useState, type FormEvent, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import TurnstileWidget from "./TurnstileWidget";

const sectorOptions = [
  ["estate", "Estate management"],
  ["pharmacy", "Pharmacy"],
  ["security", "Security services"],
  ["schools", "School or academy"],
  ["business", "Business"],
] as const;

export default function AccountAccessForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const isSignUp = mode === "sign-up";
  const previewMode = process.env.NEXT_PUBLIC_ACCOUNT_PREVIEW_MODE === "true";
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaVersion, setCaptchaVersion] = useState(0);
  const [verificationRecipient, setVerificationRecipient] = useState("");

  if (verificationRecipient) {
    return (
      <div className="w-full max-w-md">
        <Link href="/" className="mb-10 inline-flex items-center gap-3 text-sm font-semibold tracking-tight text-[#16271b] dark:text-white"><span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#173c27] text-sm font-bold text-white shadow-lg shadow-[#173c27]/20">KD</span>KoraDesk</Link>
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e5f2e8] text-[#234f30] dark:bg-[#193121] dark:text-[#bce4c5]"><CheckCircle2 className="h-6 w-6" /></span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[.18em] text-emerald-800 dark:text-emerald-300">One quick step</p>
        <h1 className="mt-3 text-3xl font-medium tracking-tight text-[#17231a] dark:text-white">Check your email</h1>
        <p className="mt-3 text-sm leading-6 text-black/55 dark:text-white/55">We sent a verification link to <strong className="font-semibold text-black dark:text-white">{verificationRecipient}</strong>. Open it to verify your address and finish setting up your dashboard.</p>
        <p className="mt-4 rounded-xl bg-black/[.03] p-4 text-xs leading-5 text-black/50 dark:bg-white/[.04] dark:text-white/50">The link expires in one hour. If it does not arrive, check your spam folder. You can try signing in to request another verification email.</p>
        <Link href="/sign-in" className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#173c27] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#225636]">Continue to sign in<ArrowRight className="h-4 w-4" /></Link>
      </div>
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const values = new FormData(event.currentTarget);
    const email = String(values.get("email") ?? "").trim().toLowerCase();
    const password = String(values.get("password") ?? "");

    try {
      if (isSignUp) {
        const result = await authClient.signUp.email({
          name: String(values.get("name") ?? "").trim(),
          email,
          password,
          organizationName: String(values.get("organizationName") ?? "").trim(),
          sector: String(values.get("sector") ?? "") as "estate" | "pharmacy" | "security" | "schools" | "business",
          callbackURL: "/dashboard",
        }, { fetchOptions: { headers: { "x-captcha-response": captchaToken } } });

        if (result.error) throw new Error(result.error.message || "We couldn't create your account.");
        if (previewMode) {
          router.replace("/dashboard");
          router.refresh();
          return;
        }
        setVerificationRecipient(email);
        return;
      } else {
        const result = await authClient.signIn.email({ email, password, callbackURL: "/dashboard" }, { fetchOptions: { headers: { "x-captcha-response": captchaToken } } });
        if (result.error) {
          if (result.error.status === 403) throw new Error("Please verify your email address first. We sent a fresh verification link if one was needed.");
          throw new Error(result.error.message || "That email and password do not match.");
        }
      }

      router.replace("/dashboard");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
      setCaptchaToken("");
      setCaptchaVersion((version) => version + 1);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <Link href="/" className="mb-10 inline-flex items-center gap-3 text-sm font-semibold tracking-tight text-[#16271b] dark:text-white">
        <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#173c27] text-sm font-bold text-white shadow-lg shadow-[#173c27]/20">KD</span>
        KoraDesk
      </Link>
      <p className="text-xs font-semibold uppercase tracking-[.18em] text-emerald-800 dark:text-emerald-300">{isSignUp ? "A clearer way to work" : "Welcome back"}</p>
      <h1 className="mt-3 text-3xl font-medium tracking-tight text-[#17231a] dark:text-white sm:text-4xl">{isSignUp ? "Create your account" : "Sign in to KoraDesk"}</h1>
      <p className="mt-3 text-sm leading-6 text-black/55 dark:text-white/55">
        {isSignUp ? "Set up your organization account. Your private dashboard will be ready when you sign in." : "Your organization tools and records are waiting in your dashboard."}
      </p>
      {previewMode && <p className="mt-5 rounded-xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950 dark:border-amber-200/20 dark:bg-amber-200/10 dark:text-amber-100">Preview mode: accounts are saved in KoraDesk’s Cloudflare database. Email verification is paused until the sender is configured, and Turnstile is using Cloudflare’s test key.</p>}

      <form onSubmit={submit} className="mt-8 space-y-4">
        {isSignUp && <>
          <Field label="Your name" icon={<UserRound className="h-4 w-4" />}>
            <input name="name" autoComplete="name" required minLength={2} maxLength={80} placeholder="Full name" />
          </Field>
          <Field label="Organization name" icon={<UserRound className="h-4 w-4" />}>
            <input name="organizationName" autoComplete="organization" required minLength={2} maxLength={100} placeholder="For example, Greenfield Academy" />
          </Field>
          <label className="block text-sm font-medium text-[#253229] dark:text-white/85">
            What do you manage?
            <select name="sector" required defaultValue="" className="mt-2 min-h-12 w-full rounded-xl border border-black/10 bg-white px-3 text-sm text-black outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-800/10 dark:border-white/15 dark:bg-[#101612] dark:text-white">
              <option value="" disabled>Choose your sector</option>
              {sectorOptions.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </>}
        <Field label="Email address" icon={<Mail className="h-4 w-4" />}>
          <input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" />
        </Field>
        <Field label="Password" icon={<LockKeyhole className="h-4 w-4" />}>
          <input name="password" type="password" autoComplete={isSignUp ? "new-password" : "current-password"} required minLength={isSignUp ? 10 : 1} maxLength={128} placeholder={isSignUp ? "At least 10 characters" : "Enter your password"} />
        </Field>

        <TurnstileWidget key={captchaVersion} onToken={setCaptchaToken} />

        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800 dark:border-red-900/70 dark:bg-red-950/30 dark:text-red-200">{error}</p>}

        <button type="submit" disabled={busy || !captchaToken} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#173c27] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#173c27]/15 transition hover:bg-[#225636] disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Please wait</> : <>{isSignUp ? "Create account" : "Sign in"}<ArrowRight className="h-4 w-4" /></>}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-black/55 dark:text-white/55">
        {isSignUp ? "Already have an account? " : "New to KoraDesk? "}
        <Link href={isSignUp ? "/sign-in" : "/sign-up"} className="font-semibold text-emerald-800 underline-offset-4 hover:underline dark:text-emerald-300">{isSignUp ? "Sign in" : "Create an account"}</Link>
      </p>
      <p className="mt-8 text-center text-xs leading-5 text-black/40 dark:text-white/40">Your account and organization records stay private to your sign-in.</p>
    </div>
  );
}

function Field({ label, icon, children }: { label: string; icon: ReactNode; children: ReactElement<{ className?: string }> }) {
  return (
    <label className="block text-sm font-medium text-[#253229] dark:text-white/85">
      {label}
      <span className="mt-2 flex min-h-12 items-center gap-3 rounded-xl border border-black/10 bg-white px-3 transition focus-within:border-emerald-700 focus-within:ring-4 focus-within:ring-emerald-800/10 dark:border-white/15 dark:bg-[#101612]">
        <span className="shrink-0 text-black/35 dark:text-white/35">{icon}</span>
        {cloneElement(children, { className: "min-w-0 flex-1 border-0 bg-transparent text-sm text-black outline-none placeholder:text-black/35 dark:text-white dark:placeholder:text-white/35" })}
      </span>
    </label>
  );
}
