import { index, integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const sectors = ["estate", "church", "hotel", "restaurant", "pharmacy", "security", "schools", "business"] as const;

export const organizationProfiles = sqliteTable("organization_profiles", {
  id: text("id").primaryKey(),
  ownerUserId: text("owner_user_id").notNull().unique(),
  name: text("name").notNull(),
  sector: text("sector", { enum: [...sectors] }).notNull(),
  createdAt: integer("created_at").notNull(),
});

export const organizations = sqliteTable("organizations", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  sector: text("sector", { enum: [...sectors] }).notNull(),
  activeModules: text("active_modules").notNull().default("[]"),
  plan: text("plan", { enum: ["free", "growth"] }).notNull().default("free"),
  planExpiresAt: integer("plan_expires_at"),
  zyctraEnabled: integer("zyctra_enabled", { mode: "boolean" }).notNull().default(false),
  zyctraWidgetCode: text("zyctra_widget_code"),
  ownerId: text("owner_id").notNull(),
  suspendedAt: integer("suspended_at"),
  suspensionReason: text("suspension_reason"),
  createdAt: integer("created_at").notNull(),
});

export const platformStaff = sqliteTable("platform_staff", {
  email: text("email").primaryKey(),
  role: text("role", { enum: ["analyst", "support", "operations"] }).notNull(),
  addedBy: text("added_by").notNull(),
  createdAt: integer("created_at").notNull(),
  revokedAt: integer("revoked_at"),
});

export const memberships = sqliteTable("memberships", {
  userId: text("user_id").notNull(),
  organizationId: text("organization_id").notNull(),
  role: text("role", { enum: ["owner", "admin", "member"] }).notNull().default("owner"),
  createdAt: integer("created_at").notNull(),
}, (table) => [
  uniqueIndex("memberships_user_org_idx").on(table.userId, table.organizationId),
  index("memberships_org_idx").on(table.organizationId),
]);

export const organizationInvitations = sqliteTable("organization_invitations", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull(),
  email: text("email").notNull(),
  role: text("role", { enum: ["admin", "member"] }).notNull(),
  tokenHash: text("token_hash").notNull().unique(),
  invitedBy: text("invited_by").notNull(),
  expiresAt: integer("expires_at").notNull(),
  acceptedAt: integer("accepted_at"),
  revokedAt: integer("revoked_at"),
  createdAt: integer("created_at").notNull(),
}, (table) => [
  index("organization_invitations_org_idx").on(table.organizationId, table.createdAt),
  index("organization_invitations_email_idx").on(table.email, table.expiresAt),
]);

export const estateProperties = sqliteTable("estate_properties", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull(),
  name: text("name").notNull(),
  address: text("address"),
  createdAt: integer("created_at").notNull(),
}, (table) => [index("estate_properties_org_idx").on(table.organizationId)]);

export const organizationWebsites = sqliteTable("organization_websites", {
  organizationId: text("organization_id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  contactEmail: text("contact_email").notNull().default(""),
  contactPhone: text("contact_phone").notNull().default(""),
  logoDataUrl: text("logo_data_url"),
  pwaIconDataUrl: text("pwa_icon_data_url"),
  heroImageDataUrl: text("hero_image_data_url"),
  businessAddress: text("business_address").notNull().default(""),
  locationUrl: text("location_url").notNull().default(""),
  showAddress: integer("show_address", { mode: "boolean" }).notNull().default(false),
  showEmail: integer("show_email", { mode: "boolean" }).notNull().default(true),
  showPhone: integer("show_phone", { mode: "boolean" }).notNull().default(true),
  themeColor: text("theme_color").notNull().default("#173c27"),
  subdomain: text("subdomain").unique(),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  updatedAt: integer("updated_at").notNull(),
});

export const organizationDomains = sqliteTable("organization_domains", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull(),
  domain: text("domain").notNull().unique(),
  verificationToken: text("verification_token").notNull(),
  verifiedAt: integer("verified_at"),
  createdAt: integer("created_at").notNull(),
}, (table) => [index("organization_domains_org_idx").on(table.organizationId, table.createdAt)]);

export const inventoryItems = sqliteTable("inventory_items", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull(),
  name: text("name").notNull(),
  sku: text("sku"),
  quantity: integer("quantity").notNull().default(0),
  unit: text("unit").notNull().default("item"),
  reorderLevel: integer("reorder_level").notNull().default(0),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
}, (table) => [index("inventory_items_org_idx").on(table.organizationId)]);

export const stockMovements = sqliteTable("stock_movements", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull(),
  inventoryItemId: text("inventory_item_id").notNull(),
  movementType: text("movement_type", { enum: ["stock_in", "stock_out", "adjustment"] }).notNull(),
  quantity: integer("quantity").notNull(),
  note: text("note"),
  createdAt: integer("created_at").notNull(),
}, (table) => [index("stock_movements_org_idx").on(table.organizationId)]);

export const invoices = sqliteTable("invoices", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull(),
  invoiceNumber: text("invoice_number").notNull(),
  customerName: text("customer_name").notNull(),
  amount: integer("amount").notNull(),
  status: text("status", { enum: ["draft", "issued", "paid", "overdue"] }).notNull().default("draft"),
  dueAt: integer("due_at"),
  createdAt: integer("created_at").notNull(),
}, (table) => [
  uniqueIndex("invoices_org_number_idx").on(table.organizationId, table.invoiceNumber),
  index("invoices_org_idx").on(table.organizationId),
]);

export const moduleRecords = sqliteTable("module_records", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull(),
  moduleType: text("module_type").notNull(),
  title: text("title").notNull(),
  status: text("status").notNull().default("active"),
  details: text("details").notNull().default("{}"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
}, (table) => [
  index("module_records_org_type_idx").on(table.organizationId, table.moduleType),
  index("module_records_org_status_idx").on(table.organizationId, table.status),
]);
