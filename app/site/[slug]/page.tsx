import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import PublicOrganizationWebsite from "../PublicOrganizationWebsite";
import type { PublicOrganizationSiteData } from "../site-types";

export const runtime = "edge";

async function loadSite(slug: string) {
  const row = await getCloudflareEnv().DB.prepare(
    `SELECT o.id AS organization_id, o.slug, o.sector, o.plan, w.title, w.description, w.updated_at,
            CASE WHEN w.show_email = 1 THEN w.contact_email ELSE '' END AS contact_email,
            CASE WHEN w.show_phone = 1 THEN w.contact_phone ELSE '' END AS contact_phone,
            w.logo_data_url, w.pwa_icon_data_url, w.hero_image_data_url, w.theme_color,
            CASE WHEN w.show_address = 1 THEN w.business_address ELSE '' END AS business_address,
            CASE WHEN w.show_address = 1 THEN w.location_url ELSE '' END AS location_url,
            w.show_address, w.show_email, w.show_phone, w.published
     FROM organizations o INNER JOIN organization_websites w ON w.organization_id = o.id
     WHERE o.slug = ? AND o.suspended_at IS NULL LIMIT 1`,
  ).bind(slug).first<PublicOrganizationSiteData & { published: number }>();
  return row?.published ? row : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const site = await loadSite(slug);
  if (!site) return { title: "Website unavailable | Invlyra" };
  const icon = `/site/${encodeURIComponent(slug)}/icon?v=${site.updated_at}`;
  return { title: site.title, description: site.description || `${site.title} on Invlyra`, manifest: `/site/${encodeURIComponent(slug)}/manifest.webmanifest`, themeColor: site.theme_color, icons: { icon, apple: [{ url: icon, sizes: "180x180" }] }, appleWebApp: { capable: true, title: site.title, statusBarStyle: "default" } };
}

export default async function PublicOrganizationSite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await loadSite(slug);
  if (!site) notFound();
  return <PublicOrganizationWebsite site={site} />;
}
