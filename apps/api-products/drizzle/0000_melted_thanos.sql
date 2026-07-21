CREATE TABLE "product" (
	"id" serial PRIMARY KEY NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"description" varchar(500) NOT NULL,
	"unit" varchar(255) NOT NULL
);
