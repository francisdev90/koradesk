import { createAuth } from "@/lib/auth";
import { getCurrentOrganizationForUser } from "@/lib/organization-access";
import { getCloudflareEnv } from "@/lib/cloudflare-context";

export const runtime = "edge";

type EstateRecordType = "estate_unit" | "estate_visitor" | "estate_levy" | "estate_maintenance" | "estate_expense";
type RecordRow = {
  id: string;
  module_type: EstateRecordType;
  title: string;
  status: string;
  details: string;
  created_at: number;
  updated_at: number;
};

function jsonError(error: string, status = 400) {
  return Response.json({ error }, { status });
}

function text(value: unknown, maxLength: number) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function parseRecord(row: RecordRow) {
  let details: Record<string, unknown> = {};
  try {
    details = JSON.parse(row.details) as Record<string, unknown>;
  } catch {
    // Keep a malformed legacy row visible without failing the rest of the list.
  }
  return {
    id: row.id,
    type: row.module_type,
    title: row.title,
    status: row.status,
    details,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getAccess(request: Request) {
  const env = getCloudflareEnv();
  const auth = createAuth(env);
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return { response: jsonError("Sign in to open your estate workspace.", 401) } as const;

  const organization = await getCurrentOrganizationForUser(env.DB, session.user.id, request.headers);
  if (!organization || organization.sector !== "estate") {
    return { response: jsonError("This account does not have an estate workspace.", 403) } as const;
  }

  return { env, session, organization } as const;
}

export async function GET(request: Request) {
  const access = await getAccess(request);
  if ("response" in access) return access.response;

  const { results } = await access.env.DB.prepare(
    `SELECT id, module_type, title, status, details, created_at, updated_at
     FROM module_records
     WHERE organization_id = ? AND module_type IN ('estate_unit', 'estate_visitor', 'estate_levy', 'estate_maintenance', 'estate_expense')
     ORDER BY created_at DESC`,
  ).bind(access.organization.id).all<RecordRow>();

  return Response.json({ records: results.map(parseRecord) }, {
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function POST(request: Request) {
  const access = await getAccess(request);
  if ("response" in access) return access.response;
  if (access.organization.role === "member") return jsonError("Only estate managers can change these records.", 403);

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return jsonError("Enter the record details and try again.");
  }

  const type = body.type;
  const id = crypto.randomUUID();
  const now = Date.now();
  const propertyId = text(body.propertyId, 80);
  const property = propertyId ? await access.env.DB.prepare(
    "SELECT id FROM estate_properties WHERE id = ? AND organization_id = ? LIMIT 1",
  ).bind(propertyId, access.organization.id).first<{ id: string }>() : null;
  if (!property) return jsonError("Choose a property in this estate workspace.");
  let title = "";
  let status = "active";
  let details: Record<string, unknown> = {};

  if (type === "estate_unit") {
    const unitNumber = text(body.unitNumber, 40);
    const residentName = text(body.residentName, 100);
    const phone = text(body.phone, 40);
    if (!unitNumber || !residentName || !phone) return jsonError("Enter the unit number, resident name, and phone number.");

    const unitCount = await access.env.DB.prepare(
      "SELECT COUNT(*) AS count FROM module_records WHERE organization_id = ? AND module_type = 'estate_unit'",
    ).bind(access.organization.id).first<{ count: number }>();
    const unitLimit = access.organization.plan === "growth" ? 100 : 20;
    if ((unitCount?.count || 0) >= unitLimit) {
      return jsonError(access.organization.plan === "growth"
        ? "This estate has reached its 100-unit plan limit. Contact support to discuss the next capacity tier."
        : "Your Free plan includes 20 units. Growth supports up to 100 units and more properties at ₦15,000 monthly, or ₦150,000 for the account's first annual year then ₦180,000 yearly.", 403);
    }

    const duplicate = await access.env.DB.prepare(
      `SELECT id FROM module_records
       WHERE organization_id = ? AND module_type = 'estate_unit'
         AND json_extract(details, '$.propertyId') = ?
         AND json_extract(details, '$.unitNumber') = ? LIMIT 1`,
    ).bind(access.organization.id, propertyId, unitNumber).first<{ id: string }>();
    if (duplicate) return jsonError("That unit number is already on the property register.", 409);

    title = unitNumber;
    details = { propertyId, unitNumber, residentName, phone, email: text(body.email, 254), notes: text(body.notes, 500) };
  } else if (type === "estate_visitor") {
    const guestName = text(body.guestName, 100);
    const hostUnit = text(body.hostUnit, 40);
    const phone = text(body.phone, 40);
    const purpose = text(body.purpose, 160);
    if (!guestName || !hostUnit || !phone) return jsonError("Enter the visitor's name, host unit, and phone number.");

    const unit = await access.env.DB.prepare(
      `SELECT id FROM module_records
       WHERE organization_id = ? AND module_type = 'estate_unit'
         AND json_extract(details, '$.propertyId') = ?
         AND json_extract(details, '$.unitNumber') = ? LIMIT 1`,
    ).bind(access.organization.id, propertyId, hostUnit).first<{ id: string }>();
    if (!unit) return jsonError("Choose a unit from the resident register first.");

    const random = new Uint32Array(1);
    crypto.getRandomValues(random);
    const passCode = String(100000 + (random[0] % 900000));
    title = guestName;
    status = "expected";
    details = {
      guestName,
      propertyId,
      hostUnit,
      phone,
      purpose,
      visitDate: text(body.visitDate, 10) || new Date(now).toISOString().slice(0, 10),
      passCode,
    };
  } else if (type === "estate_levy") {
    const unitNumber = text(body.unitNumber, 40);
    const period = text(body.period, 60);
    const dueDate = access.organization.plan === "growth" ? text(body.dueDate, 10) : "";
    const chargeType = body.chargeType === "diesel_levy" ? "diesel_levy" : body.chargeType === "service_charge" ? "service_charge" : "";
    const amountNaira = Number(body.amountNaira);
    if (!unitNumber || !period || !chargeType || !Number.isFinite(amountNaira) || amountNaira <= 0 || amountNaira > 100_000_000) {
      return jsonError("Choose a charge type and enter a unit, billing period, and valid amount in naira.");
    }
    if (dueDate && (Number.isNaN(Date.parse(`${dueDate}T00:00:00Z`)) || new Date(`${dueDate}T00:00:00Z`).toISOString().slice(0, 10) !== dueDate)) {
      return jsonError("Enter a valid due date.");
    }
    if (chargeType !== "service_charge" && access.organization.plan !== "growth") {
      return jsonError("Additional charge types are part of Estate Growth. Basic service charge tracking is included in Free.", 403);
    }

    const resident = await access.env.DB.prepare(
      `SELECT details FROM module_records
       WHERE organization_id = ? AND module_type = 'estate_unit'
         AND json_extract(details, '$.propertyId') = ?
         AND json_extract(details, '$.unitNumber') = ? LIMIT 1`,
    ).bind(access.organization.id, propertyId, unitNumber).first<{ details: string }>();
    if (!resident) return jsonError("Choose a unit from the resident register first.");

    const residentDetails = JSON.parse(resident.details) as { residentName?: string };
    title = `${unitNumber} · ${period}`;
    status = "unpaid";
    details = {
      chargeType,
      propertyId,
      unitNumber,
      residentName: residentDetails.residentName || "Resident",
      period,
      dueDate,
      amountKobo: Math.round(amountNaira * 100),
      paidAt: null,
    };
  } else if (type === "estate_maintenance") {
    const unitNumber = text(body.unitNumber, 40);
    const summary = text(body.summary, 120);
    const description = text(body.description, 1000);
    if (!unitNumber || !summary || !description) return jsonError("Choose a unit and describe the maintenance request.");
    const resident = await access.env.DB.prepare(
      `SELECT details FROM module_records WHERE organization_id = ? AND module_type = 'estate_unit'
       AND json_extract(details, '$.propertyId') = ?
       AND json_extract(details, '$.unitNumber') = ? LIMIT 1`,
    ).bind(access.organization.id, propertyId, unitNumber).first<{ details: string }>();
    if (!resident) return jsonError("Choose a unit from the resident register first.");
    const residentDetails = JSON.parse(resident.details) as { residentName?: string };
    title = summary;
    status = "logged";
    details = {
      unitNumber,
      propertyId,
      residentName: residentDetails.residentName || "Resident",
      description,
      assignedTo: access.organization.plan === "growth" ? text(body.assignedTo, 100) : "",
    };
  } else if (type === "estate_expense") {
    if (access.organization.plan !== "growth") return jsonError("Estate expense records are part of Growth: ₦15,000 monthly, or ₦150,000 for the account's first annual year then ₦180,000 yearly.", 403);
    const expenseTitle = text(body.expenseTitle, 120);
    const category = text(body.category, 80);
    const amountNaira = Number(body.amountNaira);
    const date = text(body.date, 10) || new Date(now).toISOString().slice(0, 10);
    if (!expenseTitle || !category || !Number.isFinite(amountNaira) || amountNaira <= 0 || amountNaira > 100_000_000) {
      return jsonError("Enter an expense name, category, and valid amount in naira.");
    }
    title = expenseTitle;
    status = "recorded";
    details = { propertyId, category, amountKobo: Math.round(amountNaira * 100), date, notes: text(body.notes, 500) };
  } else {
    return jsonError("Choose a valid estate record type.");
  }

  await access.env.DB.prepare(
    `INSERT INTO module_records (id, organization_id, module_type, title, status, details, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(id, access.organization.id, type as EstateRecordType, title, status, JSON.stringify(details), now, now).run();

  return Response.json({ record: { id, type, title, status, details, createdAt: now, updatedAt: now } }, { status: 201 });
}

export async function PATCH(request: Request) {
  const access = await getAccess(request);
  if ("response" in access) return access.response;
  if (access.organization.role === "member") return jsonError("Only estate managers can change these records.", 403);

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return jsonError("The record update could not be read.");
  }

  const id = text(body.id, 80);
  const row = await access.env.DB.prepare(
    `SELECT module_type, details FROM module_records WHERE id = ? AND organization_id = ? LIMIT 1`,
  ).bind(id, access.organization.id).first<{ module_type: EstateRecordType; details: string }>();
  if (!row) return jsonError("That estate record could not be found.", 404);

  if (row.module_type === "estate_unit") {
    const unitNumber = text(body.unitNumber, 40);
    const residentName = text(body.residentName, 100);
    const phone = text(body.phone, 40);
    if (!unitNumber || !residentName || !phone) return jsonError("Enter the unit number, resident name, and phone number.");
    const old = JSON.parse(row.details) as Record<string, unknown>;
    const duplicate = await access.env.DB.prepare(
      `SELECT id FROM module_records
       WHERE organization_id = ? AND module_type = 'estate_unit' AND id != ?
         AND json_extract(details, '$.propertyId') = ?
         AND json_extract(details, '$.unitNumber') = ? LIMIT 1`,
    ).bind(access.organization.id, id, String(old.propertyId || ""), unitNumber).first<{ id: string }>();
    if (duplicate) return jsonError("That unit number is already on the property register.", 409);

    const details = { ...old, unitNumber, residentName, phone, email: text(body.email, 254), notes: text(body.notes, 500) };
    await access.env.DB.prepare(
      `UPDATE module_records SET title = ?, details = ?, updated_at = ?
       WHERE id = ? AND organization_id = ? AND module_type = 'estate_unit'`,
    ).bind(unitNumber, JSON.stringify(details), Date.now(), id, access.organization.id).run();
    return Response.json({ success: true, details });
  }

  const status = text(body.status, 30);
  if (row.module_type === "estate_maintenance") {
    if (access.organization.plan !== "growth") return jsonError("Maintenance assignment and progress tracking are part of Estate Growth.", 403);
    if (!["open", "in_progress", "resolved"].includes(status)) return jsonError("Choose a valid maintenance status.");
    const details = JSON.parse(row.details) as Record<string, unknown>;
    details.assignedTo = text(body.assignedTo, 100);
    await access.env.DB.prepare(
      "UPDATE module_records SET status = ?, details = ?, updated_at = ? WHERE id = ? AND organization_id = ?",
    ).bind(status, JSON.stringify(details), Date.now(), id, access.organization.id).run();
    return Response.json({ success: true, status, details });
  }
  const allowed = row.module_type === "estate_visitor"
    ? ["expected", "checked_in", "checked_out", "cancelled"]
    : row.module_type === "estate_levy" ? ["unpaid", "paid"] : [];
  if (!allowed.includes(status)) return jsonError("Choose a valid status for this record.");

  const details = JSON.parse(row.details) as Record<string, unknown>;
  if (row.module_type === "estate_levy") details.paidAt = status === "paid" ? Date.now() : null;
  await access.env.DB.prepare(
    `UPDATE module_records SET status = ?, details = ?, updated_at = ? WHERE id = ? AND organization_id = ?`,
  ).bind(status, JSON.stringify(details), Date.now(), id, access.organization.id).run();
  return Response.json({ success: true, status, details });
}

export async function DELETE(request: Request) {
  const access = await getAccess(request);
  if ("response" in access) return access.response;
  if (access.organization.role === "member") return jsonError("Only estate managers can change these records.", 403);

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return jsonError("The record could not be read.");
  }
  const id = text(body.id, 80);
  const record = await access.env.DB.prepare(
    "SELECT module_type, details FROM module_records WHERE id = ? AND organization_id = ? LIMIT 1",
  ).bind(id, access.organization.id).first<{ module_type: EstateRecordType; details: string }>();
  if (!record) return jsonError("That estate record could not be found.", 404);
  if (record.module_type === "estate_unit") {
    const unitDetails = JSON.parse(record.details) as { unitNumber?: string; propertyId?: string };
    const unitNumber = unitDetails.unitNumber;
    const linked = await access.env.DB.prepare(
      `SELECT id FROM module_records
       WHERE organization_id = ? AND json_extract(details, '$.propertyId') = ? AND (
         (module_type = 'estate_visitor' AND json_extract(details, '$.hostUnit') = ?)
         OR (module_type IN ('estate_levy', 'estate_maintenance') AND json_extract(details, '$.unitNumber') = ?)
       ) LIMIT 1`,
    ).bind(access.organization.id, unitDetails.propertyId || "", unitNumber || "", unitNumber || "").first<{ id: string }>();
    if (linked) return jsonError("This unit has visitor or charge history. Keep it on the register so those records stay connected.", 409);
  }
  const result = await access.env.DB.prepare(
    "DELETE FROM module_records WHERE id = ? AND organization_id = ? AND module_type IN ('estate_unit', 'estate_visitor', 'estate_levy', 'estate_maintenance', 'estate_expense')",
  ).bind(id, access.organization.id).run();
  if (!result.meta.changes) return jsonError("That estate record could not be found.", 404);
  return Response.json({ success: true });
}
