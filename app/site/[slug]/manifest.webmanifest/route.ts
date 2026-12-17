import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getCloudflareEnv().DB.prepare(
    `SELECT w.title, w.theme_color, w.logo_data_url, w.pwa_icon_data_url, w.updated_at FROM organizations o INNER JOIN organization_websites w ON w.organization_id = o.id
     WHERE o.slug = ? AND o.suspended_at IS NULL AND w.published = 1 LIMIT 1`,
  ).bind(slug).first<{ title: string; theme_color: string; logo_data_url: string | null; pwa_icon_data_url: string | null; updated_at: number }>();
  if (!site) return new Response("Not found", { status: 404 });
  const base = `/site/${encodeURIComponent(slug)}`;
  const host = new URL(request.url).hostname.toLowerCase();
  const atDomainRoot = host !== "invlyra.com" && host !== "www.invlyra.com" && host !== "localhost" && host !== "127.0.0.1";
  const startUrl = atDomainRoot ? "/app" : base;
  const iconData = site.pwa_icon_data_url || site.logo_data_url;
  const logoType = iconData?.match(/^data:image\/(png|jpeg|webp);base64,/)?.[1] || "png";
  const iconUrl = iconData ? `${base}/icon?v=${site.updated_at}` : "/icons/invlyra-icon-512.png";
  return Response.json({ id: startUrl, name: site.title, short_name: site.title.slice(0, 24), description: `${site.title} organization app`, start_url: startUrl, scope: atDomainRoot ? "/" : base, display: "standalone", background_color: "#ffffff", theme_color: site.theme_color, icons: [{ src: iconUrl, sizes: "512x512", type: `image/${logoType}` as string, purpose: "any maskable" }] }, {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "no-cache, no-store, must-revalidate" },
  });
}
