import { createAuth } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

async function handleAuthRequest(request: Request) {
  const env = getCloudflareEnv();
  return createAuth(env).handler(request);
}

export const GET = handleAuthRequest;
export const POST = handleAuthRequest;
export const PUT = handleAuthRequest;
export const PATCH = handleAuthRequest;
export const DELETE = handleAuthRequest;
