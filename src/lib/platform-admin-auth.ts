import { SignJWT, jwtVerify } from "jose";
import { isSuperAdminEmail } from "./admin-access";

export const platformAdminCookieName = "invlyra_platform_admin";
const issuer = "https://invlyra.com/platform-admin";
const sessionSeconds = 60 * 60 * 12;
export type PlatformOwnerSession = { userId: string; email: string; tokenVersion: number };

function key(secret: string) {
  return new TextEncoder().encode(secret);
}

export async function signPlatformAdminSession(secret: string, session: PlatformOwnerSession) {
  return new SignJWT({ email: session.email, tokenVersion: session.tokenVersion, kind: "platform_owner" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(issuer)
    .setSubject(session.userId)
    .setIssuedAt()
    .setExpirationTime(`${sessionSeconds}s`)
    .sign(key(secret));
}

export async function getPlatformOwnerSession(db: D1Database, headers: Headers, secret?: string): Promise<PlatformOwnerSession | null> {
  if (!secret || secret.length < 32) return null;
  const cookieHeader = headers.get("cookie") || "";
  const cookie = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${platformAdminCookieName}=`));
  if (!cookie) return null;
  const token = cookie.slice(platformAdminCookieName.length + 1);
  try {
    const verified = await jwtVerify(token, key(secret), { issuer, algorithms: ["HS256"] });
    const { sub, email, tokenVersion, kind } = verified.payload;
    if (!sub || typeof email !== "string" || !isSuperAdminEmail(email) || kind !== "platform_owner" || typeof tokenVersion !== "number") return null;
    const current = await db.prepare(
      `SELECT c.token_version, u.email, u.banned
       FROM platform_admin_credentials c INNER JOIN "user" u ON u.id = c.user_id
       WHERE c.user_id = ? AND lower(c.email) = lower(?) LIMIT 1`,
    ).bind(sub, email).first<{ token_version: number; email: string; banned: number }>();
    if (!current || current.token_version !== tokenVersion || current.banned || !isSuperAdminEmail(current.email)) return null;
    return { userId: sub, email: current.email, tokenVersion };
  } catch {
    return null;
  }
}

export function platformAdminCookie(token: string) {
  return `${platformAdminCookieName}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${sessionSeconds}`;
}

export function clearPlatformAdminCookie() {
  return `${platformAdminCookieName}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

export function getAuthSecret(env: CloudflareEnv) {
  const secret = env.AUTH_SECRET || (process.env.NODE_ENV === "development" ? "invlyra-local-development-secret-change-before-deploy" : undefined);
  if (!secret || secret.length < 32) throw new Error("Set AUTH_SECRET to a private value of at least 32 characters.");
  return secret;
}
