CREATE TABLE "usage_meter" (
	"actor_id" text NOT NULL,
	"kind" text NOT NULL,
	"period" text NOT NULL,
	"amount" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "usage_meter_actor_id_kind_period_pk" PRIMARY KEY("actor_id","kind","period")
);
