import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { defaultOrganizationSubdomain } from "@/lib/organization-subdomain";

export const runtime = "edge";

async function access(request: Request) {
  const env = getCloudflareEnv();
  const session = await createAuth(env).api.getSession({ headers: request.headers });
  if (!session) return { response: Response.json({ error: "Sign in to manage this website." }, { status: 401 }) } as const;
  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, request.headers);
  if (!organization) return { response: Response.json({ error: "Choose an organization workspace." }, { status: 403 }) } as const;
  return { env, organization } as const;
}

export async function GET(request: Request) {
  const result = await access(request);
  if ("response" in result) return result.response;
  const website = await result.env.DB.prepare(
    "SELECT title, description, contact_email, contact_phone, logo_data_url, pwa_icon_data_url, hero_image_data_url, theme_color, business_address, location_url, show_address, show_email, show_phone, subdomain, published, updated_at FROM organization_websites WHERE organization_id = ?",
  ).bind(result.organization.id).first();
  return Response.json({ website: website ? { ...website, subdomain: website.subdomain || defaultOrganizationSubdomain(result.organization.slug) } : {
    title: result.organization.name, description: "", contact_email: "", contact_phone: "",
    logo_data_url: null, pwa_icon_data_url: null, hero_image_data_url: null, theme_color: "#173c27", business_address: "", location_url: "", show_address: 0, show_email: 1, show_phone: 1, subdomain: defaultOrganizationSubdomain(result.organization.slug), published: 0, updated_at: null,
  } }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function PUT(request: Request) {
  const result = await access(request);
  if ("response" in result) return result.response;
  if (result.organization.role === "member") return Response.json({ error: "Only organization owners and admins can change the website." }, { status: 403 });
  let body: Record<string, unknown>;
  try { body = await request.json() as Record<string, unknown>; }
  catch { return Response.json({ error: "Enter valid website details." }, { status: 400 }); }

  const title = typeof body.title === "string" ? body.title.trim().slice(0, 100) : "";
  const subdomain = typeof body.subdomain === "string" ? body.subdomain.trim().toLowerCase() : "";
  const description = typeof body.description === "string" ? body.description.trim().slice(0, 600) : "";
  const contactEmail = typeof body.contactEmail === "string" ? body.contactEmail.trim().slice(0, 254) : "";
  const contactPhone = typeof body.contactPhone === "string" ? body.contactPhone.trim().slice(0, 40) : "";
  const themeColor = typeof body.themeColor === "string" && /^#[0-9a-fA-F]{6}$/.test(body.themeColor) ? body.themeColor : "#173c27";
  const logoDataUrl = typeof body.logoDataUrl === "string" ? body.logoDataUrl : null;
  const pwaIconDataUrl = typeof body.pwaIconDataUrl === "string" ? body.pwaIconDataUrl : null;
  const heroImageDataUrl = typeof body.heroImageDataUrl === "string" ? body.heroImageDataUrl : null;
  const businessAddress = typeof body.businessAddress === "string" ? body.businessAddress.trim().slice(0, 300) : "";
  const locationUrl = typeof body.locationUrl === "string" ? body.locationUrl.trim().slice(0, 500) : "";
  const showAddress = body.showAddress === true ? 1 : 0;
  const showEmail = body.showEmail === false ? 0 : 1;
  const showPhone = body.showPhone === false ? 0 : 1;
  if (title.length < 2) return Response.json({ error: "Website name must have at least two characters." }, { status: 400 });
  if (!/^(?=.{3,40}$)[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(subdomain)) return Response.json({ error: "Choose a subdomain with 3-40 letters, numbers, or hyphens. It must start and end with a letter or number." }, { status: 400 });
  if (["www", "app", "api", "admin", "mail", "invlyra", "sites", "domains", "dashboard", "sign-in", "sign-up"].includes(subdomain)) return Response.json({ error: "That subdomain is reserved. Choose another name." }, { status: 400 });
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) return Response.json({ error: "Enter a valid contact email." }, { status: 400 });
  if (logoDataUrl && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(logoDataUrl) || logoDataUrl.length > 480_000)) {
    return Response.json({ error: "Use a PNG, JPG, or WebP logo smaller than 350 KB." }, { status: 400 });
  }
  if (pwaIconDataUrl && (!/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/.test(pwaIconDataUrl) || pwaIconDataUrl.length > 480_000)) return Response.json({ error: "The app icon must be a PNG image smaller than 350 KB." }, { status: 400 });
  if (heroImageDataUrl && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(heroImageDataUrl) || heroImageDataUrl.length > 1_400_000)) return Response.json({ error: "Use a PNG, JPG, or WebP cover image smaller than 1 MB." }, { status: 400 });
  if (locationUrl) { try { const parsed = new URL(locationUrl); if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error(); } catch { return Response.json({ error: "Enter a valid map or location link." }, { status: 400 }); } }
  const now = Date.now();
  try {
    await result.env.DB.prepare(
    `INSERT INTO organization_websites (organization_id, title, description, contact_email, contact_phone, logo_data_url, pwa_icon_data_url, hero_image_data_url, theme_color, business_address, location_url, show_address, show_email, show_phone, subdomain, published, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(organization_id) DO UPDATE SET title = excluded.title, description = excluded.description,
       contact_email = excluded.contact_email, contact_phone = excluded.contact_phone, logo_data_url = excluded.logo_data_url, pwa_icon_data_url = excluded.pwa_icon_data_url,
       hero_image_data_url = excluded.hero_image_data_url, theme_color = excluded.theme_color, business_address = excluded.business_address,
       location_url = excluded.location_url, show_address = excluded.show_address, show_email = excluded.show_email,
       show_phone = excluded.show_phone, subdomain = excluded.subdomain, published = excluded.published, updated_at = excluded.updated_at`,
    ).bind(result.organization.id, title, description, contactEmail, contactPhone, logoDataUrl, pwaIconDataUrl, heroImageDataUrl, themeColor, businessAddress, locationUrl, showAddress, showEmail, showPhone, subdomain, body.published === true ? 1 : 0, now).run();
  } catch {
    return Response.json({ error: "That subdomain is already in use. Choose another." }, { status: 409 });
  }
  return Response.json({ saved: true, updatedAt: now }, { headers: { "Cache-Control": "private, no-store" } });
}
