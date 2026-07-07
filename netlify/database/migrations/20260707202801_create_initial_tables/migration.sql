CREATE TABLE "cash_accounts" (
	"id" serial PRIMARY KEY,
	"label" text NOT NULL,
	"provider" text DEFAULT 'JazzCash' NOT NULL,
	"account_number" text NOT NULL,
	"account_title" text DEFAULT '' NOT NULL,
	"balance" numeric(12,2) DEFAULT '0' NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY,
	"customer_name" text NOT NULL,
	"customer_phone" text DEFAULT '' NOT NULL,
	"shipping_address" text NOT NULL,
	"items" jsonb NOT NULL,
	"total" numeric(10,2) NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"price" numeric(10,2) NOT NULL,
	"sale_price" numeric(10,2),
	"on_sale" boolean DEFAULT false NOT NULL,
	"category" text NOT NULL,
	"image_key" text,
	"stock" integer DEFAULT 0 NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY,
	"value" text DEFAULT '' NOT NULL
);
