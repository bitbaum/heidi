CREATE TABLE "group_challenges" (
	"group_id" uuid NOT NULL,
	"challenge_id" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "group_challenges_group_id_challenge_id_pk" PRIMARY KEY("group_id","challenge_id")
);
--> statement-breakpoint
ALTER TABLE "group_challenges" ADD CONSTRAINT "group_challenges_group_id_study_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."study_groups"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "group_challenges" ADD CONSTRAINT "group_challenges_challenge_id_play_challenges_id_fk" FOREIGN KEY ("challenge_id") REFERENCES "public"."play_challenges"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "group_challenges_group_idx" ON "group_challenges" USING btree ("group_id","created_at");