import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const organizationProfiles = sqliteTable("organization_profiles", {
  id: text("id").primaryKey(),
  ownerUserId: text("owner_user_id").notNull().unique(),
  name: text("name").notNull(),
  sector: text("sector", {
    enum: ["estate", "pharmacy", "security", "schools", "business"],
  }).notNull(),
  createdAt: integer("created_at").notNull(),
});
