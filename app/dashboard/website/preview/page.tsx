import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import PublicOrganizationWebsite from "../../../site/PublicOrganizationWebsite";
import type { PublicOrganizationSiteData } from "../../../site/site-types";

export const runtime = "edge";

export default async function OrganizationWebsitePreviewPage() {
  const env = getCloudflareEnv();
  const requestHeaders = await headers();
  const session = await createAuth(env).api.getSession({ headers: requestHeaders });
  if (!session) redirect("/sign-in");
  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, requestHeaders);
  if (!organization) redirect("/sign-up");

  const website = await env.DB.prepare(
    "SELECT title, description, contact_email, contact_phone, logo_data_url, hero_image_data_url, theme_color, business_address, location_url, show_address, show_email, show_phone FROM organization_websites WHERE organization_id = ? LIMIT 1",
  ).bind(organization.id).first<Omit<PublicOrganizationSiteData, "slug" | "sector" | "organization_id">>();

  const site: PublicOrganizationSiteData = {
    slug: organization.slug,
    organization_id: organization.id,
    sector: organization.sector,
    title: website?.title || organization.name,
    description: website?.description || "",
    contact_email: website?.contact_email || "",
    contact_phone: website?.contact_phone || "",
    logo_data_url: website?.logo_data_url || null,
    hero_image_data_url: website?.hero_image_data_url || null,
    theme_color: website?.theme_color || "#173c27",
    business_address: website?.business_address || "",
    location_url: website?.location_url || "",
    show_address: website?.show_address ?? 0,
    show_email: website?.show_email ?? 1,
    show_phone: website?.show_phone ?? 1,
  };

  return <>
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-900/10 bg-amber-50 px-5 py-3 text-sm text-amber-950 dark:border-amber-200/10 dark:bg-amber-200/[.08] dark:text-amber-100">
      <p><strong>Private preview</strong> · Only signed-in members of {organization.name} can open this draft.</p>
      <Link href="/dashboard/website" className="font-semibold underline underline-offset-4">Back to website settings</Link>
    </div>
    <PublicOrganizationWebsite site={site} previewMode />
  </>;
}
