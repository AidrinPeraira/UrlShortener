CREATE TYPE "link_status_enum" AS ENUM('active', 'inactive');--> statement-breakpoint
CREATE TABLE "links" (
	"id" bigserial PRIMARY KEY,
	"user_id" uuid NOT NULL,
	"long_url" varchar(2048) NOT NULL,
	"short_code" varchar(7) UNIQUE,
	"status" "link_status_enum" DEFAULT 'active'::"link_status_enum" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "links_user_id_idx" ON "links" ("user_id");--> statement-breakpoint
CREATE INDEX "links_expires_at_idx" ON "links" ("expires_at") WHERE deleted_at IS NULL;--> statement-breakpoint
ALTER TABLE "links" ADD CONSTRAINT "links_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;