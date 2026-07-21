CREATE TABLE "adjustments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(255) NOT NULL,
	"type" varchar(50) NOT NULL,
	"calculationType" varchar(50) NOT NULL,
	"value" numeric NOT NULL,
	"amount" numeric,
	"order" integer NOT NULL,
	"description" varchar(1000),
	"quoteId" varchar(50) NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"deletedAt" timestamp
);
--> statement-breakpoint
CREATE TABLE "attachment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" varchar(50) NOT NULL,
	"category" varchar(100) NOT NULL,
	"name" varchar(500) NOT NULL,
	"link" varchar(2000) NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"userId" integer NOT NULL,
	"quoteId" varchar(50) NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	"deletedAt" timestamp
);
--> statement-breakpoint
CREATE TABLE "quote_item" (
	"id" serial PRIMARY KEY NOT NULL,
	"quantity" integer NOT NULL,
	"price" numeric,
	"category" varchar(100) DEFAULT 'General' NOT NULL,
	"annotations" varchar(2000),
	"productId" integer NOT NULL,
	"productDescription" varchar(500) NOT NULL,
	"productUnit" varchar(100),
	"quoteId" varchar(50) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quote" (
	"id" varchar(50) PRIMARY KEY NOT NULL,
	"companyId" integer DEFAULT 1 NOT NULL,
	"expireDate" timestamp,
	"deliveryDate" timestamp,
	"annotations" varchar(2000),
	"observations" varchar(2000),
	"paymentType" varchar(100),
	"deliverySite" varchar(500),
	"totalPrice" numeric NOT NULL,
	"priority" varchar(20) DEFAULT 'medium' NOT NULL,
	"currency" varchar(10) DEFAULT 'COP' NOT NULL,
	"status" varchar(20) DEFAULT 'draft' NOT NULL,
	"approvedAt" timestamp,
	"approvedById" integer,
	"clientId" integer,
	"authorId" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "adjustments" ADD CONSTRAINT "adjustments_quoteId_quote_id_fk" FOREIGN KEY ("quoteId") REFERENCES "public"."quote"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attachment" ADD CONSTRAINT "attachment_quoteId_quote_id_fk" FOREIGN KEY ("quoteId") REFERENCES "public"."quote"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote_item" ADD CONSTRAINT "quote_item_quoteId_quote_id_fk" FOREIGN KEY ("quoteId") REFERENCES "public"."quote"("id") ON DELETE cascade ON UPDATE no action;