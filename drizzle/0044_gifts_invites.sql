CREATE TABLE "entitlement_grants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" text NOT NULL,
	"source" text NOT NULL,
	"ref" text NOT NULL,
	"days" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invite_attributions" (
	"invitee_id" text PRIMARY KEY NOT NULL,
	"inviter_id" text NOT NULL,
	"outcome" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"qualified_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "invite_links" (
	"code" text PRIMARY KEY NOT NULL,
	"inviter_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "pass_codes" ADD COLUMN "source" text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE "pass_codes" ADD COLUMN "buyer_id" text;--> statement-breakpoint
ALTER TABLE "pass_codes" ADD COLUMN "checkout_id" text;--> statement-breakpoint
ALTER TABLE "pass_codes" ADD COLUMN "recipient_email" text;--> statement-breakpoint
ALTER TABLE "pass_codes" ADD COLUMN "message" text;--> statement-breakpoint
ALTER TABLE "pass_codes" ADD COLUMN "deliver_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "pass_codes" ADD COLUMN "delivered_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "pass_codes" ADD COLUMN "redeem_by" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "pass_codes" ADD COLUMN "refunded_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "pay_checkouts" ADD COLUMN "kind" text DEFAULT 'self' NOT NULL;--> statement-breakpoint
ALTER TABLE "pay_checkouts" ADD COLUMN "gift" jsonb;--> statement-breakpoint
CREATE UNIQUE INDEX "entitlement_grants_once_idx" ON "entitlement_grants" USING btree ("actor_id","source","ref");--> statement-breakpoint
CREATE INDEX "entitlement_grants_actor_idx" ON "entitlement_grants" USING btree ("actor_id","created_at");--> statement-breakpoint
CREATE INDEX "invite_attributions_inviter_idx" ON "invite_attributions" USING btree ("inviter_id","qualified_at");--> statement-breakpoint
CREATE UNIQUE INDEX "invite_links_inviter_idx" ON "invite_links" USING btree ("inviter_id");--> statement-breakpoint
CREATE UNIQUE INDEX "pass_codes_checkout_idx" ON "pass_codes" USING btree ("checkout_id");--> statement-breakpoint
CREATE INDEX "pass_codes_buyer_idx" ON "pass_codes" USING btree ("buyer_id","created_at");