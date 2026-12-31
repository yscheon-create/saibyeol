CREATE TYPE "public"."edge_origin" AS ENUM('invite', 'open');--> statement-breakpoint
ALTER TABLE "relationship_edge" ADD COLUMN "origin" "edge_origin" DEFAULT 'invite' NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "open_token" text;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "show_classic_terms" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD CONSTRAINT "user_open_token_unique" UNIQUE("open_token");