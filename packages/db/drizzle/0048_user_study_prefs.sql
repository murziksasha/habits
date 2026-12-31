-- Per-user study schedule, IANA timezone, planned rest days, and quiet hours.
CREATE TABLE IF NOT EXISTS "user_study_prefs" (
  "user_id" uuid PRIMARY KEY NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "timezone" varchar(64) NOT NULL DEFAULT 'UTC',
  "study_days" jsonb NOT NULL DEFAULT '[1,2,3,4,5,6,7]'::jsonb,
  "reminder_time" varchar(5),
  "quiet_hours_start" varchar(5) DEFAULT '22:00',
  "quiet_hours_end" varchar(5) DEFAULT '07:00',
  "reminders_enabled" boolean NOT NULL DEFAULT false,
  "last_reminded_date" varchar(10),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "user_study_prefs_reminders_idx"
  ON "user_study_prefs" ("reminders_enabled");
