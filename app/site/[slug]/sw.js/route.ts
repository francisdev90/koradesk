export const runtime = "edge";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const base = `/site/${encodeURIComponent(slug)}/`;
  const script = `const CACHE = ${JSON.stringify(`invlyra-site-${slug}`)}; const ROOT = ${JSON.stringify(base)}; const SITE = ROOT.slice(0, -1); self.addEventListener('install', (event) => event.waitUntil((async () => { const cache = await caches.open(CACHE); await cache.addAll([ROOT, ROOT + 'manifest.webmanifest']); await cache.put(SITE, await cache.match(ROOT)); await self.skipWaiting(); })())); self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim())); self.addEventListener('fetch', (event) => { const request = event.request; const url = new URL(request.url); if (request.method !== 'GET' || url.origin !== self.location.origin || (url.pathname !== SITE && !url.pathname.startsWith(ROOT))) return; event.respondWith((async () => { const cache = await caches.open(CACHE); const cached = await cache.match(request, { ignoreSearch: true }); if (cached) return cached; try { const response = await fetch(request); if (response.ok) await cache.put(request, response.clone()); return response; } catch { return cached || (url.pathname === SITE ? await cache.match(ROOT) : null) || Response.error(); } })()); });`;
  return new Response(script, { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "public, max-age=3600", "Service-Worker-Allowed": base.slice(0, -1) } });
}
