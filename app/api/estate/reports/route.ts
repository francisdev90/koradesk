import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

function cell(value: unknown) {
  let text = value == null ? "" : String(value);
  if (/^\s*[=+@\-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  const env = getCloudflareEnv();
  const session = await createAuth(env).api.getSession({ headers: request.headers });
  if (!session) return Response.json({ error: "Sign in to export estate reports." }, { status: 401 });
  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, request.headers);
  if (!organization || organization.sector !== "estate") return Response.json({ error: "This account does not have an estate workspace." }, { status: 403 });
  if (organization.plan !== "growth") return Response.json({ error: "Estate reports and exports are part of Growth: ₦15,000 monthly, or ₦150,000 for the account's first annual year then ₦180,000 yearly." }, { status: 403 });

  const { results } = await env.DB.prepare(
    `SELECT r.module_type, r.title, r.status, r.details, r.created_at, r.updated_at, p.name AS property_name
     FROM module_records r
     LEFT JOIN estate_properties p ON p.id = json_extract(r.details, '$.propertyId') AND p.organization_id = r.organization_id
     WHERE r.organization_id = ? AND r.module_type IN ('estate_unit', 'estate_visitor', 'estate_levy', 'estate_maintenance', 'estate_expense')
     ORDER BY p.name, r.created_at DESC`,
  ).bind(organization.id).all<{ module_type: string; title: string; status: string; details: string; created_at: number; updated_at: number; property_name: string | null }>();

  const rows: unknown[][] = [["Type", "Property", "Record", "Unit", "Status", "Category", "Amount (NGN)", "Due date", "Created"]];
  for (const row of results) {
    let details: Record<string, unknown> = {};
    try { details = JSON.parse(row.details) as Record<string, unknown>; } catch { /* keep the report row */ }
    const amount = Number(details.amountKobo || 0) / 100;
    const type = row.module_type.replace("estate_", "").replaceAll("_", " ");
    rows.push([
      type,
      row.property_name || "",
      row.title,
      details.unitNumber || details.hostUnit || "",
      row.status,
      details.category || details.chargeType || "",
      amount ? amount.toFixed(2) : "",
      details.dueDate || "",
      new Date(row.created_at).toISOString().slice(0, 10),
    ]);
  }
  const csv = rows.map((row) => row.map(cell).join(",")).join("\r\n");
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=invlyra-estate-report.csv",
      "Cache-Control": "private, no-store",
    },
  });
}
