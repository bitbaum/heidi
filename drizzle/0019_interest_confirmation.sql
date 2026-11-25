ALTER TABLE "language_interest" ADD COLUMN "confirmed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "language_interest" ADD COLUMN "confirm_token" text;--> statement-breakpoint
ALTER TABLE "language_interest" ADD COLUMN "confirm_sent_at" timestamp with time zone;--> statement-breakpoint
CREATE UNIQUE INDEX "language_interest_confirm_token_idx" ON "language_interest" USING btree ("confirm_token");