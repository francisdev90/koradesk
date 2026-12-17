import { isSuperAdminEmail } from "./admin-access";

export type PlatformStaffRole = "analyst" | "support" | "operations";
export type PlatformRole = "owner" | PlatformStaffRole;

export async function getPlatformRole(db: D1Database, email: string | null | undefined): Promise<PlatformRole | null> {
  if (!email) return null;
  if (isSuperAdminEmail(email)) return "owner";
  const row = await db.prepare(
    "SELECT role FROM platform_staff WHERE email = ? COLLATE NOCASE AND revoked_at IS NULL LIMIT 1",
  ).bind(email.trim()).first<{ role: PlatformStaffRole }>();
  return row?.role || null;
}

export function canViewPlatformPeople(role: PlatformRole) {
  return role === "owner" || role === "support";
}

export function canViewPlatformOrganizations(role: PlatformRole) {
  return role === "owner" || role === "support" || role === "operations";
}

export function canManagePlatformStaff(role: PlatformRole) {
  return role === "owner";
}
