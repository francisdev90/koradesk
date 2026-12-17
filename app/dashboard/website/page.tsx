import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser, getOrganizationsForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import WebsiteManager from "./WebsiteManager";
import type { ManagedDomain, WebsiteSettings } from "./types";

export const runtime = "edge";

export default async function OrganizationWebsitePage() {
  const env = getCloudflareEnv();
  const requestHeaders = await headers();
  const session = await createAuth(env).api.getSession({ headers: requestHeaders });
  if (!session) redirect("/sign-in");
  const [organization, organizations] = await Promise.all([
    getCurrentOrganizationForUser(env.DB, session.user.id, requestHeaders),
      getOrganizationsForUser(env.DB, session.user.id, requestHeaders),
  ]);
  if (!organization) redirect("/sign-up");
  const [website, domainRows, domainCredit] = await Promise.all([
    env.DB.prepare("SELECT title, description, contact_email, contact_phone, logo_data_url, pwa_icon_data_url, hero_image_data_url, theme_color, business_address, location_url, show_address, show_email, show_phone, subdomain, published FROM organization_websites WHERE organization_id = ?")
      .bind(organization.id).first<WebsiteSettings>(),
    env.DB.prepare("SELECT id, domain, verification_token, verified_at, created_at FROM organization_domains WHERE organization_id = ? ORDER BY created_at DESC")
      .bind(organization.id).all<ManagedDomain>(),
    env.DB.prepare("SELECT expires_at FROM organization_domain_credits WHERE organization_id = ? AND status = 'available' AND expires_at > ? LIMIT 1")
      .bind(organization.id, Date.now()).first<{ expires_at: number }>(),
  ]);
  return <WebsiteManager organizationId={organization.id} organizationName={organization.name} organizationSlug={organization.slug} role={organization.role} organizations={organizations} initialWebsite={website || null} initialDomains={domainRows.results} domainCreditExpiresAt={domainCredit?.expires_at || null} />;
}

