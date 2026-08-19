CREATE TABLE "client" (
	"id" serial PRIMARY KEY NOT NULL,
	"companyName" varchar(255) NOT NULL,
	"email" varchar(255),
	"address" varchar(500),
	"city" varchar(255),
	"contact" varchar(255),
	"phoneNumber" varchar(50),
	"taxId" varchar(50),
	"personType" varchar(50) DEFAULT 'company' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"deletedAt" timestamp
);
