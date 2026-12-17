import type { Sector } from "./sectors";
import { isSuperAdminEmail } from "./admin-access";
import { getOrganizationSiteForHost, hostnameFromHeaders } from "./organization-sites";

export type Organization = {
  id: string;
  name: string;
  slug: string;
  sector: Sector;
  plan: "free" | "growth";
  role: "owner" | "admin" | "member";
};

export const selectedOrganizationCookie = "invlyra_organization";

export async function getOrganizationsForUser(db: D1Database, userId: string, headers?: Headers) {
  if (headers) {
    const site = await getOrganizationSiteForHost(db, hostnameFromHeaders(headers));
    if (site) {
      const organization = await getOrganizationForUser(db, userId, site.organization_id);
      return organization ? [organization] : [];
    }
  }
  const { results } = await db.prepare(
    `SELECT o.id, o.name, o.slug, o.sector,
            CASE WHEN o.plan = 'growth' AND o.plan_expires_at IS NOT NULL AND o.plan_expires_at <= ? THEN 'free' ELSE o.plan END AS plan,
            m.role
     FROM memberships m
     INNER JOIN organizations o ON o.id = m.organization_id
     WHERE m.user_id = ? AND o.suspended_at IS NULL
     ORDER BY CASE m.role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, o.created_at`,
  ).bind(Date.now(), userId).all<Organization>();
  return results;
}

export async function getOrganizationForUser(db: D1Database, userId: string, organizationId?: string | null) {
  if (organizationId) {
    return db.prepare(
      `SELECT o.id, o.name, o.slug, o.sector,
              CASE WHEN o.plan = 'growth' AND o.plan_expires_at IS NOT NULL AND o.plan_expires_at <= ? THEN 'free' ELSE o.plan END AS plan,
              m.role
       FROM memberships m
       INNER JOIN organizations o ON o.id = m.organization_id
       WHERE m.user_id = ? AND o.id = ? AND o.suspended_at IS NULL
       LIMIT 1`,
    ).bind(Date.now(), userId, organizationId).first<Organization>();
  }

  return db.prepare(
    `SELECT o.id, o.name, o.slug, o.sector,
            CASE WHEN o.plan = 'growth' AND o.plan_expires_at IS NOT NULL AND o.plan_expires_at <= ? THEN 'free' ELSE o.plan END AS plan,
            m.role
     FROM memberships m
     INNER JOIN organizations o ON o.id = m.organization_id
     WHERE m.user_id = ? AND o.suspended_at IS NULL
     ORDER BY CASE m.role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, o.created_at
     LIMIT 1`,
  ).bind(Date.now(), userId).first<Organization>();
}

export function getSelectedOrganizationId(headers: Headers) {
  const cookieHeader = headers.get("cookie") || "";
  const cookie = cookieHeader.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${selectedOrganizationCookie}=`));
  if (!cookie) return null;
  const value = cookie.slice(selectedOrganizationCookie.length + 1);
  return /^[A-Za-z0-9_-]{1,80}$/.test(value) ? value : null;
}

export async function getCurrentOrganizationForUser(db: D1Database, userId: string, headers: Headers) {
  const site = await getOrganizationSiteForHost(db, hostnameFromHeaders(headers));
  if (site) return getOrganizationForUser(db, userId, site.organization_id);
  const selectedId = getSelectedOrganizationId(headers);
  if (selectedId) return getOrganizationForUser(db, userId, selectedId);
  return getOrganizationForUser(db, userId);
}

export async function createOrganizationForUser(
  db: D1Database,
  input: { ownerUserId: string; ownerEmail?: string; name: string; sector: Sector; superAdmin?: boolean },
) {
  const superAdmin = input.superAdmin === true && isSuperAdminEmail(input.ownerEmail);
  if (!superAdmin) {
    const existing = await db.prepare("SELECT id FROM organizations WHERE owner_id = ? LIMIT 1")
      .bind(input.ownerUserId).first<{ id: string }>();
    if (existing) return existing.id;
  }

  const profile = superAdmin ? null : await db.prepare(
    "SELECT id, name, sector FROM organization_profiles WHERE owner_user_id = ? LIMIT 1",
  ).bind(input.ownerUserId).first<{ id: string; name: string; sector: Sector }>();
  const id = profile?.id || crypto.randomUUID();
  const name = profile?.name || input.name.trim();
  const sector = profile?.sector || input.sector;
  if (sector !== "estate" && !superAdmin) throw new Error("Only estate workspaces are open for new organizations right now.");
  const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "organization"}-${id.slice(0, 8)}`;
  const createdAt = Date.now();

  const statements = [];
  if (!superAdmin) statements.push(db.prepare(
      `INSERT INTO organization_profiles (id, owner_user_id, name, sector, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(owner_user_id) DO NOTHING`,
    ).bind(id, input.ownerUserId, name, sector, createdAt));
  statements.push(db.prepare(
      `INSERT INTO organizations (id, name, slug, sector, active_modules, plan, zyctra_enabled, zyctra_widget_code, owner_id, created_at)
       VALUES (?, ?, ?, ?, '[]', ?, 0, NULL, ?, ?)
       ON CONFLICT(id) DO NOTHING`,
    ).bind(id, name, slug, sector, superAdmin ? "growth" : "free", input.ownerUserId, createdAt));
  statements.push(db.prepare(
      `INSERT INTO memberships (user_id, organization_id, role, created_at)
       VALUES (?, ?, 'owner', ?)
       ON CONFLICT(user_id, organization_id) DO NOTHING`,
    ).bind(input.ownerUserId, id, createdAt));
  if (sector === "estate") statements.push(db.prepare(
      `INSERT INTO estate_properties (id, organization_id, name, address, created_at)
       SELECT ?, ?, 'Main property', NULL, ?
       WHERE NOT EXISTS (SELECT 1 FROM estate_properties WHERE organization_id = ?)`,
    ).bind(crypto.randomUUID(), id, createdAt, id));
  await db.batch(statements);

  return id;
}
