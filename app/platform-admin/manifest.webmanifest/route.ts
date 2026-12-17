export const runtime = "edge";

export async function GET() {
  return Response.json({
    id: "/platform-admin",
    name: "Invlyra Platform Admin",
    short_name: "Invlyra Admin",
    description: "Private platform administration for Invlyra",
    start_url: "/platform-admin",
    scope: "/platform-admin/",
    display: "standalone",
    background_color: "#090e0b",
    theme_color: "#173c27",
    icons: [
      { src: "/icons/invlyra-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/invlyra-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  }, { headers: { "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
