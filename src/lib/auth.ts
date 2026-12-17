import { betterAuth } from "better-auth";
import { createOrganizationForUser } from "./organization-access";
import { isSuperAdminEmail } from "./admin-access";
import { sectors } from "./sectors";

export { sectors } from "./sectors";
export type { Sector } from "./sectors";

export function createAuth(env: CloudflareEnv, requestBaseUrl?: string) {
  const secret = env.AUTH_SECRET ||
    (process.env.NODE_ENV === "development"
      ? "invlyra-local-development-secret-change-before-deploy"
      : undefined);

  if (!secret || secret.length < 32) {
    throw new Error("Set AUTH_SECRET to a private value of at least 32 characters.");
  }

  return betterAuth({
    appName: "Invlyra",
    baseURL: requestBaseUrl || env.BETTER_AUTH_URL || process.env.BETTER_AUTH_URL || "http://localhost:3000",
    secret,
    database: env.DB,
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      minPasswordLength: 10,
      maxPasswordLength: 128,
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
            const account = user as typeof user & { organizationName?: string; sector?: string };
            if (!account.organizationName || !account.sector || !sectors.includes(account.sector as (typeof sectors)[number])) return;

            const invitations = await env.DB.prepare(
              `SELECT i.id, i.organization_id, i.role
               FROM organization_invitations i
               INNER JOIN organizations o ON o.id = i.organization_id
               WHERE lower(i.email) = lower(?) AND o.name = ? AND o.sector = ? AND o.suspended_at IS NULL
                 AND i.accepted_at IS NULL AND i.revoked_at IS NULL AND i.expires_at > ?
               LIMIT 2`,
            ).bind(user.email, account.organizationName, account.sector, Date.now()).all<{ id: string; organization_id: string; role: "admin" | "member" }>();

            if (invitations.results.length === 1) {
              const invitation = invitations.results[0];
              const now = Date.now();
              await env.DB.batch([
                env.DB.prepare(
                  `INSERT INTO memberships (user_id, organization_id, role, created_at)
                   VALUES (?, ?, ?, ?) ON CONFLICT(user_id, organization_id) DO NOTHING`,
                ).bind(user.id, invitation.organization_id, invitation.role, now),
                env.DB.prepare(
                  `UPDATE organization_invitations SET accepted_at = ?
                   WHERE id = ? AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > ?`,
                ).bind(now, invitation.id, now),
              ]);
              return;
            }

            await createOrganizationForUser(env.DB, {
              ownerUserId: user.id,
              ownerEmail: user.email,
              name: account.organizationName,
              sector: account.sector as (typeof sectors)[number],
              superAdmin: isSuperAdminEmail(user.email),
            });
          },
        },
      },
    },
    trustedOrigins: ["http://localhost:3000", "https://www.invlyra.com", env.BETTER_AUTH_URL, requestBaseUrl].filter((origin): origin is string => Boolean(origin)),
  });
}
