export type OrganizationSite = {
  organization_id: string;
  slug: string;
  sector: string;
  plan: string;
  title: string;
  description: string;
  contact_email: string;
  contact_phone: string;
  logo_data_url: string | null;
  pwa_icon_data_url: string | null;
  updated_at: number;
  hero_image_data_url: string | null;
  theme_color: string;
  business_address: string;
  location_url: string;
  show_address: number;
  show_email: number;
  show_phone: number;
};

export function isInvlyraHost(hostname: string) {
  const host = hostname.toLowerCase().replace(/:\d+$/, "");
  return host === "invlyra.com" || host === "www.invlyra.com" || host === "localhost" || host === "127.0.0.1";
}

export function hostnameFromHeaders(headers: Headers) {
  const forwarded = headers.get("x-forwarded-host") || headers.get("host") || "";
  return forwarded.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
}

function applyPublicVisibility(site: OrganizationSite | null) {
  if (!site) return null;
  return {
    ...site,
    contact_email: site.show_email ? site.contact_email : "",
    contact_phone: site.show_phone ? site.contact_phone : "",
    business_address: site.show_address ? site.business_address : "",
    location_url: site.show_address ? site.location_url : "",
  };
}

export async function getOrganizationSiteForHost(db: D1Database, hostname: string) {
  const host = hostname.toLowerCase().replace(/:\d+$/, "");
  if (!host || isInvlyraHost(host)) return null;
  const subdomain = host.endsWith(".invlyra.com") ? host.slice(0, -".invlyra.com".length) : "";

  if (subdomain && !subdomain.includes(".")) {
    const site = await db.prepare(
      `SELECT o.id AS organization_id, o.slug, o.sector, o.plan, w.title, w.description, w.contact_email, w.contact_phone,
              w.logo_data_url, w.pwa_icon_data_url, w.updated_at, w.hero_image_data_url, w.theme_color, w.business_address, w.location_url,
              w.show_address, w.show_email, w.show_phone
       FROM organizations o INNER JOIN organization_websites w ON w.organization_id = o.id
       WHERE w.subdomain = ? AND o.suspended_at IS NULL AND w.published = 1 LIMIT 1`,
    ).bind(subdomain).first<OrganizationSite>();
    return applyPublicVisibility(site);
  }

  const site = await db.prepare(
    `SELECT o.id AS organization_id, o.slug, o.sector, o.plan, w.title, w.description, w.contact_email, w.contact_phone,
            w.logo_data_url, w.pwa_icon_data_url, w.updated_at, w.hero_image_data_url, w.theme_color, w.business_address, w.location_url,
            w.show_address, w.show_email, w.show_phone
     FROM organization_domains d INNER JOIN organizations o ON o.id = d.organization_id
     INNER JOIN organization_websites w ON w.organization_id = o.id
     WHERE d.domain = ? AND d.verified_at IS NOT NULL AND o.suspended_at IS NULL AND w.published = 1 LIMIT 1`,
  ).bind(host).first<OrganizationSite>();
  return applyPublicVisibility(site);
}
