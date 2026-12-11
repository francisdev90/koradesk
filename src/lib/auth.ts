import { betterAuth } from "better-auth";
import { captcha } from "better-auth/plugins";
import { sendVerificationEmail, sendWelcomeEmail } from "./email";

export const sectors = ["estate", "pharmacy", "security", "schools", "business"] as const;
export type Sector = (typeof sectors)[number];

export function createAuth(env: CloudflareEnv) {
  const previewMode = env.ACCOUNT_MODE === "preview";
  const secret = env.AUTH_SECRET ||
    (process.env.NODE_ENV === "development"
      ? "koradesk-local-development-secret-change-before-deploy"
      : undefined);

  if (!secret || secret.length < 32) {
    throw new Error("Set AUTH_SECRET to a private value of at least 32 characters.");
  }

  const turnstileSecret = env.TURNSTILE_SECRET_KEY ||
    (process.env.NODE_ENV === "development" || previewMode ? "1x0000000000000000000000000000000AA" : undefined);
  if (!turnstileSecret) {
    throw new Error("Set TURNSTILE_SECRET_KEY before enabling sign-in and sign-up.");
  }
  if (process.env.NODE_ENV === "production" && !previewMode && (!env.RESEND_API_KEY || !env.EMAIL_FROM)) {
    throw new Error("Set RESEND_API_KEY and EMAIL_FROM before enabling production accounts.");
  }

  return betterAuth({
    appName: "KoraDesk",
    baseURL: env.BETTER_AUTH_URL || process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    secret,
    database: env.DB,
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: !previewMode,
      minPasswordLength: 10,
      maxPasswordLength: 128,
    },
    emailVerification: {
      sendOnSignUp: !previewMode,
      sendOnSignIn: !previewMode,
      autoSignInAfterVerification: true,
      expiresIn: 60 * 60,
      sendVerificationEmail: async ({ user, url }) => {
        await sendVerificationEmail(env, user.email, user.name, url);
      },
      afterEmailVerification: async (user) => {
        const profile = await env.DB.prepare(
          "SELECT name FROM organization_profiles WHERE owner_user_id = ? LIMIT 1",
        ).bind(user.id).first<{ name: string }>();
        await sendWelcomeEmail(env, user.email, user.name, profile?.name || "your organization");
      },
    },
    user: {
      additionalFields: {
        organizationName: { type: "string", required: true },
        sector: { type: [...sectors], required: true },
      },
    },
    databaseHooks: {
      user: {
        create: {
          after: async (user) => {
            const organization = user as typeof user & { organizationName?: string; sector?: string };
            if (!organization.organizationName || !organization.sector) return;
            await env.DB.prepare(
              `INSERT INTO organization_profiles (id, owner_user_id, name, sector, created_at)
               VALUES (?, ?, ?, ?, ?)
               ON CONFLICT(owner_user_id) DO NOTHING`,
            ).bind(crypto.randomUUID(), user.id, organization.organizationName, organization.sector, Date.now()).run();
          },
        },
      },
    },
    plugins: [captcha({ provider: "cloudflare-turnstile", secretKey: turnstileSecret })],
    trustedOrigins: [
      "http://localhost:3000",
      "https://koradesk-preview.koradesk.workers.dev",
      env.BETTER_AUTH_URL,
      process.env.NEXT_PUBLIC_APP_URL || "https://koradesk.app",
    ].filter((origin): origin is string => Boolean(origin)),
  });
}
