# PocketCart Backend

Layered Express 5 + TypeScript + MongoDB (Mongoose) + Socket.IO API server. See the [root README](../README.md) for full-stack setup and demo accounts.

## Architecture

Strict downward flow: `routes -> controllers -> services -> repositories -> MongoDB`. All repositories, services, controllers, and routers are wired once in `src/container.ts`.

```text
src/
  config/       # Zod env (incl. MONGO_DB_NAME), explicit Mongo dbName connection, Pino logger, constants
  middlewares/  # Auth (JWT + requireUser), role guard, Zod validate, rate limiter, error handler
  modules/      # Feature modules (auth, user, location, category, seller, product, review, chat, wishlist, cart, order, portal)
                #   each split into *.model, *.types, *.validation, *.repository, *.service, *.controller, *.routes, __tests__/
  realtime/     # Socket.IO server (live chat + order tracking events)
  routes/       # index.ts (/health/live, /health/ready) + v1.ts (mounts routers from container.ts)
  scripts/      # Unified migrate.ts + compact offline seedData.ts
  utils/        # AppError, ApiResponse, pagination, http, mongo, dummyImport, password, tokens
  container.ts  # Single DI composition root (zero cross-module *.routes imports, zero circular imports)
tests/          # Vitest + Supertest integration tests & commerce unit tests
```

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start dev server with `tsx watch` |
| `npm run build` | Compile TypeScript via `tsconfig.build.json` |
| `npm start` | Run compiled `dist/server.js` |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run lint` | Run type-aware ESLint (`no-floating-promises`, `no-console`, `no-explicit-any`) |
| `npm test` | Run Vitest unit + Supertest integration tests |
| `npm run verify` | Run `lint`, `typecheck`, `test`, and `build` |
| `npm run db:migrate` | Sync all indexes, backfill defaults, and idempotently seed demo data & catalog |
| `npm run db:migrate:indexes` | Sync all indexes and backfills only (no demo data; ideal for production Atlas) |
| `npm run db:migrate:offline` | Sync indexes and seed using compact offline fallback dataset |

## Environment Variables

Validated at boot in `src/config/env.ts`:

| Variable | Default | Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | `development` | `development` \| `test` \| `production` |
| `PORT` | `3000` | HTTP + Socket.IO port |
| `LOG_LEVEL` | `info` | Pino log level |
| `MONGO_URI` | *required* | MongoDB connection string |
| `MONGO_DB_NAME` | `pocket_cart` | Explicit DB name passed to Mongoose |
| `JWT_ACCESS_SECRET` | *required* | Minimum 32 characters |
| `JWT_ACCESS_TTL` | `1d` | Access token lifetime |
| `REFRESH_TOKEN_TTL_DAYS` | `30` | HTTP-only refresh cookie lifetime |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed origins (set your Cloudflare URL in production) |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rate limiter window (15 min) |
| `RATE_LIMIT_MAX` | `1000` | Max requests per IP per window |
