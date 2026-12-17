import { clearPlatformAdminCookie } from "@/lib/platform-admin-auth";

export const runtime = "edge";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  return Response.json({ success: true }, { headers: { "Cache-Control": "no-store", "Set-Cookie": clearPlatformAdminCookie() } });
}
