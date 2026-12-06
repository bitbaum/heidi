ALTER TABLE "stammtisch_people" ADD COLUMN "meet" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "stammtisch_people" ADD COLUMN "interests" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "stammtisch_people" ADD COLUMN "level" integer;--> statement-breakpoint
ALTER TABLE "stammtisch_people" ADD COLUMN "handle" text;