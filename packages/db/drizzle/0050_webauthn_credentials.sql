-- WebAuthn / Passkeys credentials for passwordless authentication.
CREATE TABLE IF NOT EXISTS "webauthn_credentials" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "credential_id" text NOT NULL,
  "public_key" text NOT NULL,
  "counter" integer NOT NULL DEFAULT 0,
  "transports" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "device_name" varchar(120) NOT NULL DEFAULT 'Passkey',
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "last_used_at" timestamp with time zone
);

CREATE UNIQUE INDEX IF NOT EXISTS "webauthn_credentials_cred_id_uniq"
  ON "webauthn_credentials" ("credential_id");

CREATE INDEX IF NOT EXISTS "webauthn_credentials_user_idx"
  ON "webauthn_credentials" ("user_id");
