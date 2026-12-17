import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser, getOrganizationsForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

type RecordRow = {
  id: string;
  module_type: "estate_unit" | "estate_visitor" | "estate_levy" | "estate_maintenance" | "estate_expense";
  title: string;
  status: string;
  details: string;
  created_at: number;
  updated_at: number;
};
type PropertyRow = { id: string; name: string; address: string | null; created_at: number };

export async function getEstateDashboardData() {
  const env = getCloudflareEnv();
  const requestHeaders = await headers();
  const session = await createAuth(env).api.getSession({ headers: requestHeaders });
  if (!session) redirect("/sign-in");

  const [organization, organizations] = await Promise.all([
    getCurrentOrganizationForUser(env.DB, session.user.id, requestHeaders),
    getOrganizationsForUser(env.DB, session.user.id, requestHeaders),
  ]);
  if (!organization) redirect("/sign-up");
  if (organization.sector !== "estate") redirect(`/dashboard/${organization.sector}`);

  const [{ results }, properties] = await Promise.all([
    env.DB.prepare(
      `SELECT id, module_type, title, status, details, created_at, updated_at
       FROM module_records
       WHERE organization_id = ? AND module_type IN ('estate_unit', 'estate_visitor', 'estate_levy', 'estate_maintenance', 'estate_expense')
       ORDER BY created_at DESC`,
    ).bind(organization.id).all<RecordRow>(),
    env.DB.prepare(
      "SELECT id, name, address, created_at FROM estate_properties WHERE organization_id = ? ORDER BY created_at ASC",
    ).bind(organization.id).all<PropertyRow>(),
  ]);

  const initialRecords = results.map((record) => {
    let details: Record<string, unknown> = {};
    try {
      details = JSON.parse(record.details) as Record<string, unknown>;
    } catch {
      // An invalid record stays out of the interface without interrupting other records.
    }
    return {
      id: record.id,
      type: record.module_type,
      title: record.title,
      status: record.status,
      details,
      createdAt: record.created_at,
      updatedAt: record.updated_at,
    };
  });

  const [managerCount, introOfferClaim] = await Promise.all([
    env.DB.prepare(
      "SELECT COUNT(*) AS count FROM memberships WHERE organization_id = ? AND role IN ('owner', 'admin')",
    ).bind(organization.id).first<{ count: number }>(),
    env.DB.prepare("SELECT user_id FROM annual_offer_accounts WHERE user_id = ? LIMIT 1")
      .bind(session.user.id).first<{ user_id: string }>(),
  ]);

  return {
    organizationName: organization.name,
    organizationId: organization.id,
    organizations,
    userName: session.user.name,
    initialRecords,
    initialProperties: properties.results,
    plan: organization.plan,
    role: organization.role,
    managerCount: managerCount?.count || 1,
    introOfferEligible: !introOfferClaim,
  };
}
