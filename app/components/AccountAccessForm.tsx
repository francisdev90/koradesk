"use client";

import { cloneElement, useEffect, useRef, useState, type FormEvent, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { sectorLabels, sectors, type Sector } from "@/lib/sectors";
import { isSuperAdminEmail } from "@/lib/admin-access";

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: { sitekey: string; callback: (token: string) => void; "expired-callback": () => void; "error-callback": () => void }) => string;
      remove: (widgetId: string) => void;
    };
  }
}

export default function AccountAccessForm({ mode, turnstileSiteKey, nextPath, joinOrganization, brandedSite }: {
  mode: "sign-in" | "sign-up";
  turnstileSiteKey?: string;
  nextPath?: string;
  joinOrganization?: { name: string; sector: Sector };
  brandedSite?: { title: string; logo: string | null };
}) {
  const isSignUp = mode === "sign-up";
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const turnstileContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isSignUp || !turnstileSiteKey || !turnstileContainer.current) return;
    let widgetId: string | undefined;
    let cancelled = false;
    const mount = () => {
      if (cancelled || !window.turnstile || !turnstileContainer.current) return;
      widgetId = window.turnstile.render(turnstileContainer.current, {
        sitekey: turnstileSiteKey,
        callback: setTurnstileToken,
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => setTurnstileToken(""),
      });
    };
    const existing = document.querySelector<HTMLScriptElement>('script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]');
    if (existing) {
      if (window.turnstile) mount();
      else existing.addEventListener("load", mount, { once: true });
    } else {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.addEventListener("load", mount, { once: true });
      document.head.appendChild(script);
    }
    return () => {
      cancelled = true;
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [isSignUp, turnstileSiteKey]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const values = new FormData(event.currentTarget);
    if (isSignUp && values.get("legalAgreement") !== "on") {
      setError("Please accept the Terms of Service and Privacy Policy to create your account.");
      return;
    }
    setBusy(true);
    const email = String(values.get("email") ?? "").trim().toLowerCase();
    const password = String(values.get("password") ?? "");
    const requestedNext = new URLSearchParams(window.location.search).get("next");
    const candidateNext = nextPath || requestedNext;
    const callbackURL = brandedSite ? `${window.location.origin}/app` : candidateNext?.startsWith("/") && !candidateNext.startsWith("//") ? candidateNext : "/dashboard";

    try {
      if (isSignUp) {
        const result = await authClient.signUp.email({
          name: String(values.get("name") ?? "").trim(),
          email,
          password,
          organizationName: joinOrganization?.name || String(values.get("organizationName") ?? "").trim(),
          sector: joinOrganization?.sector || String(values.get("sector") ?? "") as Sector,
          callbackURL,
        }, { headers: { "x-turnstile-token": turnstileToken, "x-invlyra-terms-accepted": "true" } });

        if (result.error) throw new Error(result.error.message || "We couldn't create your account.");
      } else {
        const result = await authClient.signIn.email({ email, password, callbackURL });
        if (result.error) {
          throw new Error(result.error.message || "That email and password do not match.");
        }
      }

      router.replace(callbackURL);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-9 flex items-center justify-between gap-3">
        <Link href="/" aria-label={brandedSite ? `Back to ${brandedSite.title} website` : "Back to the Invlyra homepage"} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold tracking-tight text-[#16271b] transition hover:-translate-x-0.5 dark:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {brandedSite?.logo ? <img src={brandedSite.logo} alt="" className="h-[34px] w-[34px] rounded-xl object-contain" /> : <Image src="/icons/invlyra-mark.svg" alt="" width={34} height={34} className="rounded-xl shadow-lg shadow-[#173c27]/20" />}
          <span>{brandedSite?.title || "Invlyra"}</span>
        </Link>
        {!brandedSite && <Link href={isSignUp ? "/sign-in" : "/sign-up"} className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-black/10 px-3 text-xs font-semibold text-[#173c27] transition hover:-translate-y-0.5 hover:bg-white dark:border-white/15 dark:text-emerald-200 dark:hover:bg-white/10 sm:px-4 sm:text-sm">
          <span className="hidden sm:inline">{isSignUp ? "Already have an account? " : "New to Invlyra? "}</span>{isSignUp ? "Sign in" : "Get started"}
        </Link>}
      </div>
      <p className="text-xs font-semibold uppercase tracking-[.18em] text-emerald-800 dark:text-emerald-300">{isSignUp ? "A clearer way to work" : "Welcome back"}</p>
      <h1 className="mt-3 text-3xl font-medium tracking-tight text-[#17231a] dark:text-white sm:text-4xl">{isSignUp ? "Create your account" : brandedSite ? `Sign in to ${brandedSite.title}` : "Sign in to Invlyra"}</h1>
      <p className="mt-3 text-sm leading-6 text-black/55 dark:text-white/55">
        {brandedSite ? `Use your Invlyra account to securely access ${brandedSite.title}.` : joinOrganization ? `Create an account to join ${joinOrganization.name}.` : isSignUp ? "Estate management is open now. Other sector workspaces are in progress." : "Your organization tools and records are waiting in your dashboard."}
      </p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {isSignUp && !joinOrganization && <>
          <Field label="Your name" icon={<UserRound className="h-4 w-4" />}>
            <input name="name" autoComplete="name" required minLength={2} maxLength={80} placeholder="Full name" />
          </Field>
          <Field label="Organization name" icon={<UserRound className="h-4 w-4" />}>
            <input name="organizationName" autoComplete="organization" required minLength={2} maxLength={100} placeholder="For example, Greenfield Academy" />
          </Field>
        </>}
        <Field label="Email address" icon={<Mail className="h-4 w-4" />}>
          <input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" value={signupEmail} onChange={(event) => setSignupEmail(event.target.value)} />
        </Field>
        {isSignUp && !joinOrganization && (isSuperAdminEmail(signupEmail) ? <label className="block text-sm font-medium text-[#253229] dark:text-white/85">
          Create test workspace in
          <select name="sector" required defaultValue="estate" className="mt-2 min-h-12 w-full rounded-xl border border-black/10 bg-white px-3 text-sm text-black outline-none transition focus:border-emerald-700 focus:ring-4 focus:ring-emerald-800/10 dark:border-white/15 dark:bg-[#101612] dark:text-white">
            {sectors.map((sector) => <option key={sector} value={sector}>{sectorLabels[sector]}</option>)}
          </select>
          <span className="mt-2 block text-xs leading-5 text-emerald-800 dark:text-emerald-300">Admin access: all sectors and Growth features, with no subscription checkout.</span>
        </label> : <>
          <input type="hidden" name="sector" value="estate" />
          <div className="rounded-2xl border border-emerald-900/10 bg-[#edf5ee] p-4 dark:border-emerald-200/10 dark:bg-emerald-200/[.06]">
            <p className="text-sm font-semibold text-[#173c27] dark:text-emerald-200">Estate management · Available now</p>
            <p className="mt-1 text-xs leading-5 text-black/55 dark:text-white/55">Church, hotel, restaurant, pharmacy, schools, security, and business workspaces are in progress.</p>
          </div>
        </>)}
        <Field label="Password" icon={<LockKeyhole className="h-4 w-4" />} trailing={<button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-black/45 transition hover:bg-black/[.05] hover:text-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 dark:text-white/50 dark:hover:bg-white/[.08] dark:hover:text-white"><span className="sr-only">{showPassword ? "Hide password" : "Show password"}</span>{showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}</button>}>
          <input name="password" type={showPassword ? "text" : "password"} autoComplete={isSignUp ? "new-password" : "current-password"} required minLength={isSignUp ? 10 : 1} maxLength={128} placeholder={isSignUp ? "At least 10 characters" : "Enter your password"} />
        </Field>

        {isSignUp && <>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-black/65 dark:text-white/65">
            <input name="legalAgreement" type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-[#173c27]" />
            <span>I agree to Invlyra&apos;s <Link href="/terms" target="_blank" rel="noreferrer" className="font-semibold text-emerald-800 underline underline-offset-4 dark:text-emerald-300">Terms of Service</Link> and <Link href="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-emerald-800 underline underline-offset-4 dark:text-emerald-300">Privacy Policy</Link>.</span>
          </label>
          <div className="min-h-[65px]" ref={turnstileContainer} aria-label="Security verification" />
        </>}

        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800 dark:border-red-900/70 dark:bg-red-950/30 dark:text-red-200">{error}</p>}

        <button type="submit" disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--site-brand,#173c27)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#173c27]/15 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Please wait</> : <>{isSignUp ? "Create account" : "Sign in"}<ArrowRight className="h-4 w-4" /></>}
        </button>
      </form>

      {!brandedSite && !isSignUp && isSuperAdminEmail(signupEmail) && <p className="mt-5 rounded-xl border border-emerald-900/10 bg-[#edf5ee] px-4 py-3 text-sm leading-6 text-[#173c27] dark:border-emerald-200/10 dark:bg-emerald-200/[.06] dark:text-emerald-200">This email has two separate sign-ins: use your normal password for Invlyra organizations, or the <Link href="/platform-admin/sign-in" className="font-semibold underline underline-offset-4">platform admin login</Link> for platform management.</p>}

      <p className="mt-8 text-center text-xs leading-5 text-black/40 dark:text-white/40">Your account and organization records stay private to your sign-in.</p>
    </div>
  );
}

function Field({ label, icon, trailing, children }: { label: string; icon: ReactNode; trailing?: ReactNode; children: ReactElement<{ className?: string }> }) {
  return (
    <label className="block text-sm font-medium text-[#253229] dark:text-white/85">
      {label}
      <span className="mt-2 flex min-h-12 items-center gap-3 rounded-xl border border-black/10 bg-white px-3 transition focus-within:border-emerald-700 focus-within:ring-4 focus-within:ring-emerald-800/10 dark:border-white/15 dark:bg-[#101612]">
        <span className="shrink-0 text-black/35 dark:text-white/35">{icon}</span>
        {cloneElement(children, { className: "min-w-0 flex-1 border-0 bg-transparent text-sm text-black outline-none placeholder:text-black/35 dark:text-white dark:placeholder:text-white/35" })}
        {trailing}
      </span>
    </label>
  );
}
