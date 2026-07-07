# AGENTS.md

## Project Overview

Arshad Sami Co is a stationery storefront built with TanStack Start. It has a public shop plus a password-gated admin portal for managing products, orders, cash accounts, and site settings. There are no preset product categories — the admin defines categories freely per product.

### Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| Database | Netlify Database (Postgres) via Drizzle ORM |
| File storage | Netlify Blobs (product photos) |
| Language | TypeScript 5.9 (strict mode) |
| Deployment | Netlify |

## Directory Structure

```
├── db/
│   ├── schema.ts        # Drizzle schema: products, orders, cashAccounts, settings
│   └── index.ts         # Drizzle client (Netlify Database adapter)
├── drizzle.config.ts    # out set to netlify/database/migrations (required for auto-apply)
├── netlify/database/migrations/   # Generated SQL migrations — never hand-edit applied ones
├── src
│   ├── components/
│   │   ├── Header.tsx, Footer.tsx     # Site chrome, pull siteName/tagline from settings
│   │   ├── ProductCard.tsx            # Storefront product tile + Order Now button
│   │   ├── OrderModal.tsx             # Order form (name, phone, address, quantity)
│   │   └── admin/AdminShell.tsx       # Admin sidebar layout + logout
│   ├── lib/
│   │   ├── admin-guard.ts             # requireAdminPage() — redirect to /admin/login if unauthenticated
│   │   └── blobs.server.ts            # Netlify Blobs helpers for product photos
│   ├── server/
│   │   ├── auth.functions.ts          # Password login/logout via signed HttpOnly cookie
│   │   ├── products.functions.ts      # CRUD + image upload (FormData based)
│   │   ├── orders.functions.ts        # createOrder (public), getOrders/updateOrderStatus (admin)
│   │   ├── cash.functions.ts          # Cash/JazzCash account CRUD (admin)
│   │   ├── settings.functions.ts      # Site name/tagline/contact info (admin-writable, public-readable)
│   │   └── dashboard.functions.ts     # Aggregated stats for the admin dashboard
│   └── routes/
│       ├── index.tsx                  # Storefront home: hero, Sale, Featured, full collection
│       ├── products.$productId.tsx    # Product detail + order flow
│       ├── contact.tsx                # Contact info page (admin-controlled content)
│       ├── api.product-image.$key.tsx # Serves product photos out of Netlify Blobs
│       └── admin.*.tsx                # Flat-file admin routes (login, index=dashboard, products, orders, cashflow, settings)
```

## Key Concepts

### Admin authentication

There is a single shared admin password (`newlaunch`, checked in `src/server/auth.functions.ts`). On success it sets an HttpOnly cookie. Every protected admin route calls `requireAdminPage()` (from `src/lib/admin-guard.ts`) in its `beforeLoad`, which redirects to `/admin/login` if the cookie is missing. The login page itself has no guard, so there is no redirect loop.

### Categories are not preset

`products.category` is a free-text field. The admin product form offers a `<datalist>` of previously used categories (from `getCategories()`) as a convenience, but any new text is accepted — there is no enum or lookup table to keep in sync.

### Orders and stock

`createOrder` (public, called from the storefront) validates stock availability and decrements `products.stock` in the same request. Order status (`pending` / `paid` / `delivered` / `cancelled`) is changed only by the admin via `updateOrderStatus`.

### Cash flow

`cashAccounts` rows represent payment destinations (e.g. a JazzCash account) with a manually-maintained balance. This is bookkeeping metadata the admin edits directly — it is not wired to any payment gateway.

### Product photos

Uploaded via `multipart/form-data` server functions straight into a Netlify Blobs store named `product-images`, keyed by a timestamp+random+filename string stored on the product row as `imageKey`. Served back through `/api/product-image/$key`.

## Conventions

- Server functions live in `src/server/*.functions.ts` and use `.inputValidator(...)` (never `.validator(...)`).
- Admin-only server functions call `await requireAdmin()` (from `auth.functions.ts`) at the top of the handler as defense in depth, even though the route-level guard already redirects unauthenticated users.
- Money columns are Postgres `numeric`, so Drizzle returns them as strings — convert with `Number(...)` before formatting/arithmetic.
- Routes use TanStack Router flat-file naming (`admin.products.tsx` → `/admin/products`), not directory-style, to keep the admin section in one place.
- `@/*` resolves to `src/*`.

## Development Commands

```bash
npm run dev      # Start dev server
npm run build    # Production build
```

Schema changes require running `npx drizzle-kit generate` to produce a migration in `netlify/database/migrations/` — Netlify applies migrations automatically at deploy time; never run `drizzle-kit push` or `migrate`.

## Environment Variables

None required for core functionality — Netlify Database and Netlify Blobs are auto-provisioned. The admin password is hardcoded as a product requirement, not an infrastructure secret.
