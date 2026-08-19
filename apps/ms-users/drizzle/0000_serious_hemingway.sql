CREATE TABLE "user" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"name" varchar(255) NOT NULL,
	"picture" varchar(500),
	"role" varchar(50) DEFAULT 'staff' NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
