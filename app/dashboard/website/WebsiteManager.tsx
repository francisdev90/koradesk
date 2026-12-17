"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ExternalLink, Globe2, ImagePlus, Save, Trash2 } from "lucide-react";
import OrganizationSwitcher from "../../components/OrganizationSwitcher";
import type { Organization } from "@/lib/organization-access";
import type { ManagedDomain, WebsiteSettings } from "./types";
import { defaultOrganizationSubdomain } from "@/lib/organization-subdomain";

const inputClass = "mt-1.5 min-h-11 w-full rounded-xl border border-black/10 bg-white px-3 text-sm text-[#18241b] outline-none placeholder:text-black/35 focus:border-emerald-700 focus:ring-4 focus:ring-emerald-800/10 dark:border-white/15 dark:bg-[#0e1510] dark:text-white";
const defaultWebsite = (name: string, slug: string): WebsiteSettings => ({ title: name, description: "", contact_email: "", contact_phone: "", logo_data_url: null, pwa_icon_data_url: null, hero_image_data_url: null, theme_color: "#173c27", business_address: "", location_url: "", show_address: 0, show_email: 1, show_phone: 1, subdomain: defaultOrganizationSubdomain(slug), published: 0 });

async function createPwaIcon(file: File) {
  const image = await createImageBitmap(file);
  try {
    for (const size of [512, 384, 256, 192]) {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("This browser cannot prepare the app icon.");
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, size, size);
      const scale = Math.min((size * 0.78) / image.width, (size * 0.78) / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) continue;
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not prepare the app icon."));
        reader.onerror = () => reject(new Error("Could not prepare the app icon."));
        reader.readAsDataURL(blob);
      });
      if (dataUrl.length <= 480_000) return dataUrl;
    }
  } finally {
    image.close();
  }
  throw new Error("This image is too detailed for a clear app icon. Please choose a simpler logo.");
}

export default function WebsiteManager({ organizationId, organizationName, organizationSlug, role, organizations, initialWebsite, initialDomains, domainCreditExpiresAt }: {
  organizationId: string; organizationName: string; organizationSlug: string; role: "owner" | "admin" | "member"; organizations: Organization[]; initialWebsite: WebsiteSettings | null; initialDomains: ManagedDomain[]; domainCreditExpiresAt: number | null;
}) {
  const [website, setWebsite] = useState<WebsiteSettings>(initialWebsite
    ? { ...initialWebsite, pwa_icon_data_url: initialWebsite.pwa_icon_data_url || null, subdomain: initialWebsite.subdomain || defaultOrganizationSubdomain(organizationSlug) }
    : defaultWebsite(organizationName, organizationSlug));
  const [liveSubdomain, setLiveSubdomain] = useState<string | null>(initialWebsite?.published
    ? initialWebsite.subdomain || defaultOrganizationSubdomain(organizationSlug)
    : null);
  const [domains, setDomains] = useState(initialDomains);
  const [domainInput, setDomainInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const canManage = role !== "member";
  const previewUrl = "/dashboard/website/preview";
  const liveSiteUrl = liveSubdomain ? `https://${liveSubdomain}.invlyra.com` : null;

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/organization/website", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        title: website.title, subdomain: website.subdomain, description: website.description, contactEmail: website.contact_email, contactPhone: website.contact_phone,
        logoDataUrl: website.logo_data_url, pwaIconDataUrl: website.pwa_icon_data_url, themeColor: website.theme_color, published: Boolean(website.published),
        heroImageDataUrl: website.hero_image_data_url, businessAddress: website.business_address, locationUrl: website.location_url,
        showAddress: Boolean(website.show_address), showEmail: Boolean(website.show_email), showPhone: Boolean(website.show_phone),
      }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not save the website.");
      setLiveSubdomain(website.published ? website.subdomain : null);
      setNotice("Website settings saved.");
    } catch (cause) { setNotice(cause instanceof Error ? cause.message : "Could not save the website."); }
    finally { setBusy(false); }
  }

  async function uploadLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 350 * 1024) { setNotice("Choose a PNG, JPG, or WebP image under 350 KB."); event.target.value = ""; return; }
    try {
      const [logoDataUrl, pwaIconDataUrl] = await Promise.all([
        new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Could not read this logo.")); reader.onerror = () => reject(new Error("Could not read this logo.")); reader.readAsDataURL(file); }),
        createPwaIcon(file),
      ]);
      setWebsite((current) => ({ ...current, logo_data_url: logoDataUrl, pwa_icon_data_url: pwaIconDataUrl }));
      setNotice("Logo and mobile app icon are ready. Choose Save website to publish them.");
    } catch (cause) { setNotice(cause instanceof Error ? cause.message : "Could not prepare this logo."); }
  }

  function uploadHero(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 1024 * 1024) { setNotice("Choose a PNG, JPG, or WebP cover image under 1 MB."); event.target.value = ""; return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") setWebsite((current) => ({ ...current, hero_image_data_url: reader.result as string })); };
    reader.readAsDataURL(file);
  }

  async function addDomain(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/organization/domains", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ domain: domainInput }) });
      const result = await response.json() as { domain?: ManagedDomain; error?: string };
      if (!response.ok || !result.domain) throw new Error(result.error || "Could not add this domain.");
      setDomains((current) => [result.domain!, ...current]); setDomainInput(""); setNotice("Domain added. Follow its ownership verification instructions below.");
    } catch (cause) { setNotice(cause instanceof Error ? cause.message : "Could not add this domain."); }
    finally { setBusy(false); }
  }

  async function removeDomain(domain: ManagedDomain) {
    if (!window.confirm(`Remove ${domain.domain} from this organization?`)) return;
    setBusy(true); setNotice("");
    try {
      const response = await fetch("/api/organization/domains", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: domain.id }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not remove the domain.");
      setDomains((current) => current.filter((item) => item.id !== domain.id)); setNotice("Domain removed from this organization.");
    } catch (cause) { setNotice(cause instanceof Error ? cause.message : "Could not remove the domain."); }
    finally { setBusy(false); }
  }

  async function verifyDomain(domain: ManagedDomain) {
    setBusy(true); setNotice("");
    try {
      const response = await fetch(`/api/organization/domains/${encodeURIComponent(domain.id)}/verify`, { method: "POST" });
      const result = await response.json() as { verified?: boolean; verifiedAt?: number; error?: string };
      if (!response.ok || !result.verified) throw new Error(result.error || "Domain ownership could not be verified.");
      setDomains((current) => current.map((item) => item.id === domain.id ? { ...item, verified_at: result.verifiedAt || Date.now() } : item));
      setNotice("Domain ownership verified. Cloudflare still needs to be configured to route live traffic to this website.");
    } catch (cause) { setNotice(cause instanceof Error ? cause.message : "Domain ownership could not be verified."); }
    finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-[#f5f7f4] px-4 py-5 text-[#18241b] dark:bg-[#0b100d] dark:text-white sm:px-7 sm:py-8">
    <div className="mx-auto max-w-5xl">
      <header className="mb-7 flex flex-wrap items-center justify-between gap-3"><Link href="/dashboard" className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-black/60 dark:text-white/60"><ArrowLeft className="h-4 w-4" />Back to workspace</Link><OrganizationSwitcher organizations={organizations} currentOrganizationId={organizationId} /></header>
      <div className="mb-7"><p className="text-xs font-semibold uppercase tracking-[.16em] text-emerald-800 dark:text-emerald-300">{organizationName}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Website & domains</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-black/55 dark:text-white/55">Create your organization’s public website, add your logo, and manage domains from this workspace.</p></div>
      {notice && <p role="status" className="mb-5 rounded-xl border border-emerald-900/10 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-200/10 dark:bg-emerald-200/[.06] dark:text-emerald-200">{notice}</p>}
      {domainCreditExpiresAt && <p className="mb-5 rounded-xl border border-emerald-900/15 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-950 dark:border-emerald-200/15 dark:bg-emerald-200/[.06] dark:text-emerald-100"><strong>Annual domain offer recorded.</strong> One .com, .app, or .site first-year domain is included with this organization&apos;s first annual Growth payment. Domain registration is not connected in this workspace yet; the free year runs from the payment date and this offer expires {new Date(domainCreditExpiresAt).toLocaleDateString()}.</p>}

      <section className="rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-xl font-semibold">Your website</h2><p className="mt-1 text-sm text-black/50 dark:text-white/50">Set up your organization page and preview it before publishing.</p></div><Link href={previewUrl} target="_blank" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-black/10 px-3 text-xs font-semibold dark:border-white/15"><ExternalLink className="h-4 w-4" />Preview website</Link></div>
        <form onSubmit={save} className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-medium">Website name<input className={inputClass} maxLength={100} required value={website.title} onChange={(e) => setWebsite({ ...website, title: e.target.value })} /></label>
          <label className="text-sm font-medium">Invlyra subdomain<span className="mt-1.5 flex min-h-11 items-center rounded-xl border border-black/10 bg-white px-3 focus-within:border-emerald-700 dark:border-white/15 dark:bg-[#0e1510]"><input className="min-w-0 flex-1 bg-transparent text-sm outline-none" maxLength={40} required value={website.subdomain} onChange={(e) => setWebsite({ ...website, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} aria-label="Invlyra subdomain" /><span className="shrink-0 text-xs text-black/45 dark:text-white/45">.invlyra.com</span></span></label>
          <label className="text-sm font-medium">Brand color<span className="mt-1.5 flex min-h-11 items-center gap-3 rounded-xl border border-black/10 bg-white px-3 dark:border-white/15 dark:bg-[#0e1510]"><input type="color" className="h-8 w-10 cursor-pointer border-0 bg-transparent" value={website.theme_color} onChange={(e) => setWebsite({ ...website, theme_color: e.target.value })} /><span className="text-sm text-black/55 dark:text-white/55">{website.theme_color}</span></span></label>
          <label className="text-sm font-medium sm:col-span-2">About your organization<textarea className={`${inputClass} min-h-28 py-3`} maxLength={600} value={website.description} onChange={(e) => setWebsite({ ...website, description: e.target.value })} placeholder="Describe your property management and services." /></label>
          <label className="text-sm font-medium">Public contact email<input className={inputClass} type="email" maxLength={254} value={website.contact_email} onChange={(e) => setWebsite({ ...website, contact_email: e.target.value })} placeholder="hello@example.com" /></label>
          <label className="text-sm font-medium">Public contact phone<input className={inputClass} type="tel" maxLength={40} value={website.contact_phone} onChange={(e) => setWebsite({ ...website, contact_phone: e.target.value })} placeholder="+234 ..." /></label>
          <label className="text-sm font-medium sm:col-span-2">Business address<textarea className={`${inputClass} min-h-20 py-3`} maxLength={300} value={website.business_address} onChange={(e) => setWebsite({ ...website, business_address: e.target.value })} placeholder="Street, city, region" /></label>
          <label className="text-sm font-medium sm:col-span-2">Map or location link<input className={inputClass} type="url" maxLength={500} value={website.location_url} onChange={(e) => setWebsite({ ...website, location_url: e.target.value })} placeholder="https://maps.google.com/..." /></label>
          <div className="grid gap-2 sm:col-span-2 sm:grid-cols-3">{([['show_address', 'Show address'], ['show_email', 'Show email'], ['show_phone', 'Show phone']] as const).map(([key, label]) => <label key={key} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-[#f5f7f4] px-3 text-xs font-medium dark:bg-white/[.04]"><input type="checkbox" className="h-4 w-4 accent-[#173c27]" checked={Boolean(website[key])} onChange={(e) => setWebsite({ ...website, [key]: e.target.checked ? 1 : 0 })} />{label} on public website</label>)}</div>
          <div className="sm:col-span-2"><p className="text-sm font-medium">Organization logo</p><div className="mt-2 flex flex-wrap items-center gap-4">{website.logo_data_url ? <img src={website.logo_data_url} alt="Organization logo preview" className="h-16 w-16 rounded-2xl border border-black/10 object-contain p-1 dark:border-white/15" /> : <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#edf5ee] text-emerald-800 dark:bg-emerald-200/[.08] dark:text-emerald-200"><ImagePlus className="h-6 w-6" /></span>}<label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-black/10 px-3 text-xs font-semibold dark:border-white/15"><ImagePlus className="h-4 w-4" />Upload PNG, JPG or WebP<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => void uploadLogo(e)} /></label>{website.logo_data_url && <button type="button" onClick={() => { setWebsite({ ...website, logo_data_url: null, pwa_icon_data_url: null }); setNotice("Logo removal ready. Choose Save website to publish it."); }} className="text-xs font-semibold text-red-700 dark:text-red-300">Remove logo</button>}<span className="text-xs text-black/45 dark:text-white/45">Maximum 350 KB</span></div><p className="mt-2 text-xs text-black/45 dark:text-white/45">Save website to update the logo on your public website and installed app. A square app icon is prepared for Android and iPhone home screens.</p></div>
          <div className="sm:col-span-2"><p className="text-sm font-medium">Website cover image</p><div className="mt-2 flex flex-wrap items-center gap-4">{website.hero_image_data_url ? <img src={website.hero_image_data_url} alt="Website cover preview" className="h-24 w-40 rounded-xl border border-black/10 object-cover dark:border-white/15" /> : <span className="grid h-24 w-40 place-items-center rounded-xl bg-[#edf5ee] text-xs text-black/45 dark:bg-white/[.05] dark:text-white/45">Sector cover image</span>}<label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-black/10 px-3 text-xs font-semibold dark:border-white/15"><ImagePlus className="h-4 w-4" />Upload cover<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={uploadHero} /></label>{website.hero_image_data_url && <button type="button" onClick={() => setWebsite({ ...website, hero_image_data_url: null })} className="text-xs font-semibold text-red-700 dark:text-red-300">Use sector cover</button>}<span className="text-xs text-black/45 dark:text-white/45">Maximum 1 MB. Sector artwork appears until you add your own.</span></div></div>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-[#f5f7f4] p-4 text-sm dark:bg-white/[.04] sm:col-span-2"><input type="checkbox" className="mt-1 h-4 w-4 accent-[#173c27]" checked={Boolean(website.published)} onChange={(e) => setWebsite({ ...website, published: e.target.checked ? 1 : 0 })} /><span><strong className="block">Publish this website</strong><span className="mt-1 block text-xs leading-5 text-black/50 dark:text-white/50">Anyone with your hosted page link can view your organization’s public details.</span></span></label>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2"><button disabled={busy || !canManage} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#173c27] px-4 text-sm font-semibold text-white disabled:opacity-50"><Save className="h-4 w-4" />{busy ? "Saving…" : "Save website"}</button>{liveSiteUrl && <a href={liveSiteUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-black/10 px-4 text-sm font-semibold dark:border-white/15"><ExternalLink className="h-4 w-4" />Open live website</a>}<span className="text-xs text-black/45 dark:text-white/45">Organization URL: {website.subdomain}.invlyra.com</span></div>
        </form>
      </section>

      <section className="mt-6 rounded-2xl border border-black/[.07] bg-white p-5 dark:border-white/[.08] dark:bg-[#101612] sm:p-7">
        <div className="flex items-start gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#edf5ee] text-emerald-800 dark:bg-emerald-200/[.08] dark:text-emerald-200"><Globe2 className="h-5 w-5" /></span><div><h2 className="text-xl font-semibold">Organization domains</h2><p className="mt-1 text-sm leading-6 text-black/50 dark:text-white/50">Add a domain you own elsewhere. It stays private to this organization.</p></div></div>
        <form onSubmit={addDomain} className="mt-5 flex flex-col gap-2 sm:flex-row"><input className={`${inputClass} mt-0 min-w-0 flex-1`} required value={domainInput} onChange={(e) => setDomainInput(e.target.value)} placeholder="yourorganization.com" aria-label="Domain name" /><button disabled={busy || !canManage} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-black/10 px-4 text-sm font-semibold disabled:opacity-50 dark:border-white/15"><Check className="h-4 w-4" />Add domain</button></form>
        <div className="mt-4 rounded-xl bg-[#f5f7f4] p-4 text-xs leading-5 text-black/55 dark:bg-white/[.04] dark:text-white/55">Domain ownership can be verified here. Live custom-domain routing still requires Cloudflare custom-hostname setup, and domain registration requires a registrar connection. This workspace records and verifies domains; Invlyra domain purchasing is not connected yet.</div>
        {domains.length > 0 && <div className="mt-5 divide-y divide-black/[.07] dark:divide-white/[.08]">{domains.map((domain) => <article key={domain.id} className="py-4"><div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><p className="break-all text-sm font-semibold">{domain.domain}</p><p className="mt-1 text-xs text-amber-800 dark:text-amber-200">{domain.verified_at ? "Ownership verified · custom routing setup pending" : "Ownership not verified"}</p></div><div className="flex gap-2">{!domain.verified_at && <button type="button" disabled={busy || !canManage} onClick={() => void verifyDomain(domain)} className="min-h-9 rounded-lg border border-black/10 px-3 text-xs font-semibold disabled:opacity-50 dark:border-white/15">Verify DNS</button>}<button type="button" disabled={busy || !canManage} onClick={() => void removeDomain(domain)} aria-label={`Remove ${domain.domain}`} className="grid h-9 w-9 place-items-center rounded-lg text-red-700 hover:bg-red-50 disabled:opacity-50 dark:text-red-300 dark:hover:bg-red-300/10"><Trash2 className="h-4 w-4" /></button></div></div><p className="mt-3 text-xs text-black/50 dark:text-white/50">Add this TXT record at your domain provider, then choose Verify DNS:</p><code className="mt-2 block break-all rounded-lg bg-[#f5f7f4] p-3 text-xs dark:bg-white/[.05]">_invlyra-verify.{domain.domain} TXT {domain.verification_token}</code></article>)}</div>}
        <div className="mt-6 border-t border-black/[.07] pt-5 dark:border-white/[.08]"><h3 className="text-sm font-semibold">Buy a domain through Invlyra</h3><p className="mt-1 text-xs leading-5 text-black/50 dark:text-white/50">Domain search and registration will appear here after a registrar is connected. You can add a domain purchased elsewhere above.</p></div>
      </section>
      <p className="mt-5 text-center text-xs text-black/40 dark:text-white/40">Changes are saved to {organizationName} only. Organization members without manager access can view these settings.</p>
    </div>
  </main>;
}
