CREATE TABLE IF NOT EXISTS source_sync_state (
  source_key TEXT PRIMARY KEY NOT NULL,
  cursor TEXT,
  run_id TEXT NOT NULL,
  pages INTEGER NOT NULL DEFAULT 0,
  imported INTEGER NOT NULL DEFAULT 0,
  finished_at TEXT,
  updated_at TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS external_source_items (
  opportunity_id TEXT PRIMARY KEY NOT NULL,
  source_key TEXT NOT NULL,
  external_id TEXT NOT NULL,
  last_seen_run TEXT NOT NULL,
  last_seen_at TEXT NOT NULL,
  FOREIGN KEY(opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS source_external_unique ON external_source_items(source_key,external_id);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS applications (
  user_id TEXT NOT NULL,
  opportunity_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Interested',
  notes TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL,
  PRIMARY KEY(user_id,opportunity_id),
  FOREIGN KEY(user_id) REFERENCES profiles(user_id) ON DELETE CASCADE,
  FOREIGN KEY(opportunity_id) REFERENCES opportunities(id) ON DELETE CASCADE
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS applications_user_status ON applications(user_id,status);
