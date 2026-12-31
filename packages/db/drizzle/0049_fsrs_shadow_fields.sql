-- FSRS shadow-mode scheduling fields on flashcard_states and exercise_reviews.
ALTER TABLE "flashcard_states"
  ADD COLUMN IF NOT EXISTS "fsrs_stability" real,
  ADD COLUMN IF NOT EXISTS "fsrs_difficulty" real,
  ADD COLUMN IF NOT EXISTS "fsrs_due_at" timestamp with time zone,
  ADD COLUMN IF NOT EXISTS "scheduler" varchar(16) NOT NULL DEFAULT 'sm2';

ALTER TABLE "exercise_reviews"
  ADD COLUMN IF NOT EXISTS "fsrs_stability" real,
  ADD COLUMN IF NOT EXISTS "fsrs_difficulty" real,
  ADD COLUMN IF NOT EXISTS "fsrs_due_at" timestamp with time zone,
  ADD COLUMN IF NOT EXISTS "scheduler" varchar(16) NOT NULL DEFAULT 'sm2';
