CREATE TABLE IF NOT EXISTS "identity_links" (
  "identity_user_id" text PRIMARY KEY NOT NULL,
  "holder_user_id" text NOT NULL,
  "life_id" text NOT NULL UNIQUE,
  "kind" text DEFAULT 'human' NOT NULL,
  "note" text,
  "disclosed" boolean DEFAULT false NOT NULL,
  "lost_circle_at" timestamp with time zone,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "identity_links_holder_idx" ON "identity_links" USING btree ("holder_user_id");
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "identity_handovers" (
  "token_hash" text PRIMARY KEY NOT NULL,
  "identity_user_id" text NOT NULL UNIQUE,
  "offered_by" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "expires_at" timestamp with time zone NOT NULL
);
