import { pgTable, serial, text, integer, boolean, timestamp, numeric, jsonb } from "drizzle-orm/pg-core";

export const products = pgTable("products", {
  id: serial().primaryKey(),
  name: text().notNull(),
  description: text().notNull().default(""),
  price: numeric({ precision: 10, scale: 2 }).notNull(),
  salePrice: numeric("sale_price", { precision: 10, scale: 2 }),
  onSale: boolean("on_sale").notNull().default(false),
  category: text().notNull(),
  imageKey: text("image_key"),
  stock: integer().notNull().default(0),
  featured: boolean().notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial().primaryKey(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull().default(""),
  shippingAddress: text("shipping_address").notNull(),
  items: jsonb().$type<Array<{ productId: number; name: string; price: number; quantity: number }>>().notNull(),
  total: numeric({ precision: 10, scale: 2 }).notNull(),
  status: text().notNull().default("pending"),
  stockDeducted: boolean("stock_deducted").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cashAccounts = pgTable("cash_accounts", {
  id: serial().primaryKey(),
  label: text().notNull(),
  provider: text().notNull().default("JazzCash"),
  accountNumber: text("account_number").notNull(),
  accountTitle: text("account_title").notNull().default(""),
  balance: numeric({ precision: 12, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const settings = pgTable("settings", {
  key: text().primaryKey(),
  value: text().notNull().default(""),
});
