import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import AccountAccessForm from "../../components/AccountAccessForm";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { getSiteForCurrentHost } from "../../site/site-data";
import { createAuth } from "@/lib/auth";

export const runtime = "edge";

export async function generateMetadata(): Promise<Metadata> {
  const tenant = await getSiteForCurrentHost();
  return { title: tenant ? `Sign in | ${tenant.site.title}` : "Organization sign in | Invlyra", manifest: tenant ? `/site/${encodeURIComponent(tenant.site.slug)}/manifest.webmanifest` : undefined, themeColor: tenant?.site.theme_color };
}

export default async function OrganizationAppSignIn() {
  const tenant = await getSiteForCurrentHost();
  if (!tenant) notFound();
  const session = await createAuth(getCloudflareEnv()).api.getSession({ headers: await headers() });
  if (session) redirect("/app");
  return <main className="min-h-screen bg-[#f5f7f4] px-5 py-10 dark:bg-[#0c110e] sm:grid sm:place-items-center sm:px-8" style={{ "--site-brand": tenant.site.theme_color } as React.CSSProperties}><div className="w-full max-w-md rounded-[2rem] border border-black/[.06] bg-white p-6 shadow-xl dark:border-white/10 dark:bg-[#111813] sm:p-9"><AccountAccessForm mode="sign-in" nextPath="/app" brandedSite={{ title: tenant.site.title, logo: tenant.site.logo_data_url }} /></div></main>;
}
