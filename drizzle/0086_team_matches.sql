CREATE TABLE "team_match_plays" (
	"challenge_id" text NOT NULL,
	"org_id" uuid NOT NULL,
	"actor_id" text NOT NULL,
	"right" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "team_match_plays_challenge_id_actor_id_pk" PRIMARY KEY("challenge_id","actor_id")
);
--> statement-breakpoint
CREATE TABLE "team_matches" (
	"challenge_id" text PRIMARY KEY NOT NULL,
	"org_id" uuid NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "team_match_plays" ADD CONSTRAINT "team_match_plays_challenge_id_team_matches_challenge_id_fk" FOREIGN KEY ("challenge_id") REFERENCES "public"."team_matches"("challenge_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_match_plays" ADD CONSTRAINT "team_match_plays_org_id_organisations_id_fk" FOREIGN KEY ("org_id") REFERENCES "public"."organisations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_matches" ADD CONSTRAINT "team_matches_challenge_id_play_challenges_id_fk" FOREIGN KEY ("challenge_id") REFERENCES "public"."play_challenges"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "team_matches" ADD CONSTRAINT "team_matches_org_id_organisations_id_fk" FOREIGN KEY ("org_id") REFERENCES "public"."organisations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "team_match_plays_org_idx" ON "team_match_plays" USING btree ("org_id");--> statement-breakpoint
CREATE INDEX "team_matches_org_idx" ON "team_matches" USING btree ("org_id","created_at");