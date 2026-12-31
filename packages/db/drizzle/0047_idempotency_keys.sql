-- Durable idempotency keys for mutating learning endpoints (lesson submit, reviews, offline sync).
CREATE TABLE IF NOT EXISTS "idempotency_keys" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "scope" varchar(64) NOT NULL,
  "key" varchar(64) NOT NULL,
  "request_hash" varchar(64) NOT NULL,
  "response_status" integer NOT NULL DEFAULT 200,
  "response_body" jsonb NOT NULL,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "expires_at" timestamp with time zone NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "idempotency_keys_user_scope_key_uniq"
  ON "idempotency_keys" ("user_id", "scope", "key");

CREATE INDEX IF NOT EXISTS "idempotency_keys_expires_idx"
  ON "idempotency_keys" ("expires_at");
