import { headers } from "next/headers";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { getOrganizationSiteForHost, hostnameFromHeaders } from "@/lib/organization-sites";
import type { PublicOrganizationSiteData } from "./site-types";

export async function getSiteForCurrentHost() {
  const hostname = hostnameFromHeaders(await headers());
  const row = await getOrganizationSiteForHost(getCloudflareEnv().DB, hostname);
  return row ? { hostname, site: row as PublicOrganizationSiteData } : null;
}
