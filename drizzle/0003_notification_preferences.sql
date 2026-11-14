CREATE TABLE IF NOT EXISTS notification_preferences (
  user_id TEXT PRIMARY KEY NOT NULL,
  new_matches INTEGER NOT NULL DEFAULT 0,
  deadline_alerts INTEGER NOT NULL DEFAULT 0,
  funding_alerts INTEGER NOT NULL DEFAULT 0,
  last_viewed_at TEXT,
  FOREIGN KEY(user_id) REFERENCES profiles(user_id) ON DELETE CASCADE
);
