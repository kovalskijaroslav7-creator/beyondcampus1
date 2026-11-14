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

export const sourceSyncState = sqliteTable("source_sync_state", {
  sourceKey: text("source_key").primaryKey(),
  cursor: text("cursor"),
  runId: text("run_id").notNull(),
  pages: integer("pages").notNull().default(0),
  imported: integer("imported").notNull().default(0),
  finishedAt: text("finished_at"),
  updatedAt: text("updated_at").notNull(),
});
export const externalSourceItems = sqliteTable("external_source_items", {
  opportunityId: text("opportunity_id").primaryKey().references(()=>opportunities.id,{onDelete:"cascade"}),
  sourceKey: text("source_key").notNull(),
  externalId: text("external_id").notNull(),
  lastSeenRun: text("last_seen_run").notNull(),
  lastSeenAt: text("last_seen_at").notNull(),
},t=>[index("source_external_unique").on(t.sourceKey,t.externalId)]);
export const applications = sqliteTable("applications", {
  userId:text("user_id").notNull().references(()=>profiles.userId,{onDelete:"cascade"}),
  opportunityId:text("opportunity_id").notNull(),
  status:text("status").notNull().default("Interested"),
  notes:text("notes").notNull().default(""),
  title:text("title").notNull(),
  provider:text("provider").notNull(),
  updatedAt:text("updated_at").notNull(),
},t=>[primaryKey({columns:[t.userId,t.opportunityId]}),index("applications_user_status").on(t.userId,t.status)]);

export const notificationPreferences = sqliteTable("notification_preferences", {
  userId:text("user_id").primaryKey().references(()=>profiles.userId,{onDelete:"cascade"}),
  newMatches:integer("new_matches").notNull().default(0),
  deadlineAlerts:integer("deadline_alerts").notNull().default(0),
  fundingAlerts:integer("funding_alerts").notNull().default(0),
  lastViewedAt:text("last_viewed_at"),
});
