import { getRequestContext } from "@cloudflare/next-on-pages";

export function getCloudflareEnv(): CloudflareEnv {
  return getRequestContext().env as CloudflareEnv;
}
