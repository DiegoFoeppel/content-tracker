CREATE TYPE "public"."content_status" AS ENUM('backlog', 'in_progress', 'completed', 'paused');--> statement-breakpoint
CREATE TABLE "content_types" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"name" text NOT NULL,
	"icon" text NOT NULL,
	"default_unit" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "content_types_id_user_unique" UNIQUE("id","user_id")
);
--> statement-breakpoint
CREATE TABLE "study_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"type_id" integer NOT NULL,
	"title" text NOT NULL,
	"status" "content_status" DEFAULT 'backlog' NOT NULL,
	"category" text NOT NULL,
	"platform" text,
	"original_url" text,
	"description" text,
	"notes" text,
	"progress_current" numeric(10, 2) DEFAULT 0 NOT NULL,
	"progress_total" numeric(10, 2),
	"unit" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "study_items_progress_check" CHECK ("study_items"."progress_current" >= 0 and ("study_items"."progress_total" is null or ("study_items"."progress_total" > 0 and "study_items"."progress_current" <= "study_items"."progress_total")))
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "content_types" ADD CONSTRAINT "content_types_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "study_items" ADD CONSTRAINT "study_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "study_items" ADD CONSTRAINT "study_items_type_owner_fk" FOREIGN KEY ("type_id","user_id") REFERENCES "public"."content_types"("id","user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "content_types_user_name_idx" ON "content_types" USING btree ("user_id",lower("name"));--> statement-breakpoint
CREATE INDEX "study_items_user_idx" ON "study_items" USING btree ("user_id","updated_at");