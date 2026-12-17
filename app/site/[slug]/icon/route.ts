import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = await getCloudflareEnv().DB.prepare(
    `SELECT w.logo_data_url, w.pwa_icon_data_url, w.updated_at FROM organizations o INNER JOIN organization_websites w ON w.organization_id = o.id
     WHERE o.slug = ? AND o.suspended_at IS NULL AND w.published = 1 LIMIT 1`,
  ).bind(slug).first<{ logo_data_url: string | null; pwa_icon_data_url: string | null; updated_at: number }>();
  const match = (site?.pwa_icon_data_url || site?.logo_data_url)?.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+=*)$/);
  if (!match) return new Response("Logo not found", { status: 404 });
  const bytes = Uint8Array.from(atob(match[2]), (char) => char.charCodeAt(0));
  return new Response(bytes, { headers: { "Content-Type": `image/${match[1]}`, "Cache-Control": "no-cache, no-store, must-revalidate" } });
}
