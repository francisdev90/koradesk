import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/lib/auth";
import { getCloudflareEnv } from "@/lib/cloudflare-context";
import { getPlatformOwnerSession } from "@/lib/platform-admin-auth";
import { isSuperAdminEmail } from "@/lib/admin-access";
import { getPlatformRole, canManagePlatformStaff, canViewPlatformPeople, canViewPlatformOrganizations } from "@/lib/platform-admin";
import PlatformAdminDashboard from "../components/PlatformAdminDashboard";

export const runtime = "edge";

export default async function PlatformAdminPage() {
  const env = getCloudflareEnv();
  const requestHeaders = await headers();
  const ownerSession = await getPlatformOwnerSession(env.DB, requestHeaders, env.AUTH_SECRET);
  const regularSession = ownerSession ? null : await createAuth(env).api.getSession({ headers: requestHeaders });
  if (!ownerSession && !regularSession) redirect("/platform-admin/sign-in");
  if (!ownerSession && regularSession && isSuperAdminEmail(regularSession.user.email)) redirect("/platform-admin/enter");
  const role = ownerSession ? "owner" : await getPlatformRole(env.DB, regularSession?.user.email);
  if (!role) redirect("/dashboard");

  const [userCount, orgCount, membershipCount, planCounts, sectorCounts, monthlyUsers, monthlyOrganizations, dailyMetrics, popularPaths, organizations, users, staff, audit] = await Promise.all([
    env.DB.prepare('SELECT COUNT(*) AS count FROM "user"').first<{ count: number }>(),
    env.DB.prepare("SELECT COUNT(*) AS count FROM organizations").first<{ count: number }>(),
    env.DB.prepare("SELECT COUNT(DISTINCT user_id) AS count FROM memberships").first<{ count: number }>(),
    env.DB.prepare("SELECT plan, COUNT(*) AS count FROM organizations GROUP BY plan").all<{ plan: string; count: number }>(),
    env.DB.prepare("SELECT sector, COUNT(*) AS count FROM organizations GROUP BY sector ORDER BY count DESC").all<{ sector: string; count: number }>(),
    env.DB.prepare('SELECT COUNT(*) AS count FROM "user" WHERE createdAt >= unixepoch(\'now\', \'-30 days\') * 1000').first<{ count: number }>(),
    env.DB.prepare("SELECT COUNT(*) AS count FROM organizations WHERE created_at >= unixepoch('now', '-30 days') * 1000").first<{ count: number }>(),
    env.DB.prepare("SELECT day, page_views, unique_visitors, pwa_installs, offline_sessions FROM site_daily_metrics WHERE day >= date('now', '-29 days') ORDER BY day ASC").all<{ day: string; page_views: number; unique_visitors: number; pwa_installs: number; offline_sessions: number }>(),
    env.DB.prepare("SELECT path, SUM(page_views) AS views FROM site_path_daily_metrics WHERE day >= date('now', '-29 days') GROUP BY path ORDER BY views DESC LIMIT 8").all<{ path: string; views: number }>(),
    canViewPlatformOrganizations(role) ? env.DB.prepare(
      `SELECT o.id, o.name, o.sector, o.plan, o.created_at,
              CASE WHEN ? = 'operations' THEN 'Private' ELSE u.name END AS owner_name,
              CASE WHEN ? = 'operations' THEN '' ELSE u.email END AS owner_email,
              (SELECT COUNT(*) FROM memberships m WHERE m.organization_id = o.id) AS members,
              o.suspended_at, o.suspension_reason
       FROM organizations o INNER JOIN "user" u ON u.id = o.owner_id ORDER BY o.created_at DESC LIMIT 100`,
    ).bind(role, role).all<{ id: string; name: string; sector: string; plan: "free" | "growth"; created_at: number; owner_name: string; owner_email: string; members: number; suspended_at: number | null; suspension_reason: string | null }>() : Promise.resolve({ results: [] }),
    canViewPlatformPeople(role) ? env.DB.prepare(
      `SELECT u.id, u.name, u.email, u.createdAt AS created_at, u.banned, u.banReason AS ban_reason,
              (SELECT COUNT(*) FROM memberships m WHERE m.user_id = u.id) AS organizations,
              (SELECT COUNT(*) FROM organizations o WHERE o.owner_id = u.id) AS owned_organizations
       FROM "user" u ORDER BY u.createdAt DESC LIMIT 100`,
    ).all<{ id: string; name: string; email: string; created_at: number; banned: number; ban_reason: string | null; organizations: number; owned_organizations: number }>() : Promise.resolve({ results: [] }),
    canManagePlatformStaff(role) ? env.DB.prepare(
      "SELECT email, role, created_at FROM platform_staff WHERE revoked_at IS NULL ORDER BY created_at DESC",
    ).all<{ email: string; role: "analyst" | "support" | "operations"; created_at: number }>() : Promise.resolve({ results: [] }),
    canManagePlatformStaff(role) ? env.DB.prepare(
      "SELECT a.action, a.target_type, a.target_id, a.details, a.created_at, u.name AS actor_name FROM platform_audit_log a INNER JOIN \"user\" u ON u.id = a.actor_user_id ORDER BY a.created_at DESC LIMIT 12",
    ).all<{ action: string; target_type: string; target_id: string; details: string; created_at: number; actor_name: string }>() : Promise.resolve({ results: [] }),
  ]);

  const days = dailyMetrics.results;
  const byPlan = { free: 0, growth: 0 };
  for (const row of planCounts.results) if (row.plan === "free" || row.plan === "growth") byPlan[row.plan] = row.count;

  return <PlatformAdminDashboard
    role={role}
    metrics={{
      users: userCount?.count || 0,
      organizations: orgCount?.count || 0,
      members: membershipCount?.count || 0,
      freeOrganizations: byPlan.free,
      growthOrganizations: byPlan.growth,
      newUsers30d: monthlyUsers?.count || 0,
      newOrganizations30d: monthlyOrganizations?.count || 0,
      pageViews30d: days.reduce((sum, row) => sum + row.page_views, 0),
      dailyVisitors30d: days.reduce((sum, row) => sum + row.unique_visitors, 0),
      installs30d: days.reduce((sum, row) => sum + row.pwa_installs, 0),
      offlineSessions30d: days.reduce((sum, row) => sum + row.offline_sessions, 0),
    }}
    sectorCounts={sectorCounts.results}
    dailyMetrics={days}
    popularPaths={popularPaths.results}
    organizations={organizations.results}
    users={users.results}
    staff={staff.results}
    audit={audit.results}
    canManageStaff={canManagePlatformStaff(role)}
  />;
}
