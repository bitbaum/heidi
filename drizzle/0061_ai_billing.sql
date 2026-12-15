-- AI07: passes, grants, checkouts and organisations name the courses they cover.
-- Additive only: every new column is nullable or has the default course, and a
-- null list reads as the row's single `course`, so no existing pass widens.
ALTER TABLE "entitlements" ADD COLUMN "courses" text[];--> statement-breakpoint
ALTER TABLE "entitlement_grants" ADD COLUMN "courses" text[];--> statement-breakpoint
ALTER TABLE "pay_checkouts" ADD COLUMN "course" text DEFAULT 'gsw-zh' NOT NULL;--> statement-breakpoint
ALTER TABLE "organisations" ADD COLUMN "courses" text[];--> statement-breakpoint
-- AI07: the organisation admin's usage control, enforced in the spend meter.
ALTER TABLE "organisations" ADD COLUMN "monthly_cap_micro" bigint;--> statement-breakpoint
ALTER TABLE "spend_ledger" ADD COLUMN "org_id" uuid;--> statement-breakpoint
CREATE INDEX "spend_ledger_org_idx" ON "spend_ledger" USING btree ("org_id","created_at");
--> statement-breakpoint
-- X01: the Stammtisch asks a date of birth with the adult statement, as the exchange does.
ALTER TABLE "stammtisch_people" ADD COLUMN "born" text;
