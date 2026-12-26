# PocketCart

Full-stack e-commerce marketplace featuring a Myntra × Flipkart-inspired storefront, multi-seller comparison, live Socket.IO product chat and order tracking, INR/multi-currency pricing based on account country, free PIN/postal code address auto-fill, and a Seller/Admin Portal.

## Monorepo Layout

- [`backend/`](./backend/README.md) — Express 5 + TypeScript + Mongoose + Socket.IO API (strict layered modules + DI composition root)
- [`frontend/`](./frontend/README.md) — Vite + React 19 + TypeScript + Tailwind CSS v4 + RTK Query (config-driven forms, tables, routes)
- [`ROADMAP.md`](./ROADMAP.md) — Initial feature roadmap and completed milestones

## Quick Start

1. **Start local MongoDB** (default DB `pocket_cart`):
   ```bash
   mkdir -p .data/mongodb
   mongod --dbpath .data/mongodb --bind_ip 127.0.0.1 --port 27017 --logpath .data/mongodb.log
   ```
2. **Backend** (`http://localhost:4000`):
   ```bash
   cd backend
   cp .env.example .env   # set MONGODB_URI (local or Atlas) and a 32+ char JWT_ACCESS_SECRET
   npm install
   npm run db:migrate     # syncs all indexes + seeds demo accounts, sellers & catalog (idempotent)
   npm run dev
   ```

### Database Migration Modes (Local & MongoDB Atlas)

- `npm run db:migrate` — syncs all collection indexes, backfills defaults, seeds demo accounts/sellers, and imports the catalog (safe to re-run).
- `npm run db:migrate:indexes` — syncs indexes and backfills only (no demo data — ideal for clean production Atlas databases).
- `npm run db:migrate:offline` — syncs indexes and seeds using the local offline fallback (no external API fetch).
3. **Frontend** (`http://localhost:5173`, proxies `/api` and `/socket.io` to port `4000`):
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```

## Demo Accounts

All seeded demo accounts use password `PocketDemo@123` (region: India / INR `₹`):

| Role | Email | Access |
| :--- | :--- | :--- |
| `CUSTOMER` | `ananya@pocketcart.demo` | Storefront, wishlist, cart, checkout, tracking, reviews, chat |
| `SELLER` | `seller@pocketcart.demo` | Customer features + Seller Portal (products, orders, DummyJSON import) |
| `ADMIN` | `admin@pocketcart.demo` | Full Seller Portal + seller/category management |

## Verification

```bash
npm --prefix backend run verify
npm --prefix frontend run verify
```
