import { sqliteTable, text, integer, primaryKey, index } from "drizzle-orm/sqlite-core";

export const opportunities = sqliteTable("opportunities", {
  id: text("id").primaryKey(), category: integer("category").notNull(),
  country: text("country").notNull(), funding: text("funding").notNull(),
  route: text("route").notNull(), deadline: text("deadline"),
  details: text("details").notNull(), version: integer("version").notNull().default(1),
}, t => [index("listing_filter").on(t.category,t.country,t.funding), index("listing_deadline").on(t.deadline)]);
export const imports = sqliteTable("catalogue_imports", { id: text("id").primaryKey() });
export const profiles = sqliteTable("profiles", {
  userId: text("user_id").primaryKey(), age: integer("age"), level: text("level"),
  interests: text("interests").notNull().default("[]"),
});
export const saved = sqliteTable("saved", {
  userId: text("user_id").notNull().references(() => profiles.userId, {onDelete:"cascade"}),
  opportunityId: text("opportunity_id").notNull().references(() => opportunities.id, {onDelete:"cascade"}),
  reminder: text("reminder"), created: text("created").notNull(),
}, t => [primaryKey({columns:[t.userId,t.opportunityId]})]);
export const editors = sqliteTable("editors", {userId: text("user_id").primaryKey()});

export const studentPassports = sqliteTable("student_passports", {
  userId: text("user_id").primaryKey().references(() => profiles.userId, {onDelete:"cascade"}),
  details: text("details").notNull(),
});
