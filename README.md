# Arshad Sami Co

A modern, classy stationery storefront with a fully password-protected admin portal for managing the catalog, orders, and cash flow.

## Tech Stack

- **TanStack Start** (React 19, TanStack Router) — full-stack framework
- **Tailwind CSS 4** — styling
- **Netlify Database** (managed Postgres) via **Drizzle ORM** — products, orders, cash accounts, site settings
- **Netlify Blobs** — product photo storage
- Deployed on **Netlify**

## Features

- Public storefront showing the collection, a Sale section, and a Featured section, all driven entirely by admin data — no preset content.
- Product ordering flow (name, phone, shipping address, quantity) that decrements stock automatically.
- Contact page with information set by the admin.
- Password-gated admin portal (`/admin/login`) — enter the portal password to manage the site.
- Admin product manager: create/edit/delete products with name, price, a free-form category (no presets), description, photo, stock, a "Featured" toggle, and a "Sale" toggle with sale price.
- Admin Order Matrix: view every order with its shipping address, and manually change status between pending, paid, delivered, or cancelled.
- Admin Cash Flow page: add JazzCash (or other) accounts to track where payments should be routed, with running balances.
- Admin Dashboard: total stock, total products, units sold, order counts by status, revenue, and low-stock alerts.
- Admin Settings: company name, tagline, and contact page content, all editable without touching code.

## Running Locally

```bash
npm install
npm run dev
```

Or use the Netlify CLI for the full local emulation (database, blobs):

```bash
netlify dev
```

The admin portal password is `newlaunch`, entered at `/admin/login`.
