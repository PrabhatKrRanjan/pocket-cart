# PocketCart Backend

Layered **Express 5 + TypeScript + MongoDB (Mongoose 8) + Socket.IO** REST & realtime API server powering the PocketCart marketplace.

> **Live Demo**: [https://pocket-cart.pages.dev/](https://pocket-cart.pages.dev/) · **Live API**: [https://pocket-cart.onrender.com/health/ready](https://pocket-cart.onrender.com/health/ready) · See the [root README](../README.md) for monorepo setup and demo accounts.

---

## Architecture

PocketCart enforces a strict downward dependency flow inside every feature module, wired once in [`src/container.ts`](./src/container.ts):

```mermaid
flowchart TD
  R["Routes (*.routes.ts) — Express paths + middleware + Zod validate"]
  C["Controllers (*.controller.ts) — HTTP request/response mapping"]
  S["Services (*.service.ts) — Business logic, transactions, events"]
  Repo["Repositories (*.repository.ts) — All Mongoose queries"]
  DB[("MongoDB (pocket_cart)")]

  R --> C --> S --> Repo --> DB
```

**Design invariants**:
- Zero cross-module `*.routes.ts` imports.
- Zero direct `*Model` calls outside `*.repository.ts` (and `scripts/migrate.ts`).
- Zero `process.env` reads outside `src/config/env.ts`.
- Zero `console.*` calls (structured Pino logger with secret redaction).
- Type-aware ESLint with `@typescript-eslint/no-floating-promises: 'error'`.

---

## Complete Folder & File Guide

```text
backend/
├── .env.example                 # Minimal env template (required + optional defaults)
├── .gitignore                   # Ignores node_modules, dist, .env, .data, logs, package-lock.json
├── eslint.config.js             # Type-aware ESLint 9 rules
├── package.json                 # Scripts, Node >=24 engine; TS & runtime @types/* in dependencies for prod builds
├── tsconfig.json                # Full strict TS config (src + tests)
├── tsconfig.build.json          # Production build config (src only, excludes *.test.ts & __tests__)
├── vitest.config.ts             # Test env isolated to mongodb://127.0.0.1:27017/pocket_cart_test (PORT 3001)
├── tests/
│   ├── api.test.ts              # End-to-end Vitest + Supertest integration suite (requires local mongod)
│   └── commerce.test.ts         # Unit tests for pricing, discount, and coupon math
└── src/
    ├── server.ts                # Connects MongoDB, attaches Socket.IO, listens on env.PORT, graceful SIGTERM/SIGINT shutdown
    ├── app.ts                   # Express 5 factory (trust proxy, requestId, pinoHttp, helmet, CORS, compression, cookies, JSON 100kb limit, rate limiter, routers, errorHandler)
    ├── container.ts             # Single DI composition root wiring all repositories, services, controllers, and routers
    ├── config/
    │   ├── env.ts               # Zod-validated env loader (dotenv/config), exports env, isProd, isTest, isCorsDefault
    │   ├── database.ts          # Mongoose connection helper (explicit dbName: env.MONGO_DB_NAME), disconnect, pingDatabase
    │   ├── logger.ts            # Pino logger (redacts auth headers, cookies, tokens, passwords; pino-pretty in dev)
    │   ├── constants.ts         # Roles, order statuses, payment methods/statuses, pagination caps, shipping/tax, COUPON_RULES
    │   └── currencies.ts        # 9 supported country/currency definitions, COUNTRY_CODES, CURRENCY_CODES, currencyForCountry()
    ├── middlewares/
    │   ├── authenticate.ts      # JWT Bearer verification (authenticate & optionalAuthenticate)
    │   ├── authorize.ts         # RBAC guard (e.g. authorize('SELLER', 'ADMIN') or authorize('ADMIN'))
    │   ├── errorHandler.ts      # Maps AppError, ZodError, Mongoose Cast/Duplicate errors to uniform JSON envelope
    │   ├── notFound.ts          # 404 JSON fallback handler
    │   ├── rateLimiter.ts       # General /api limiter (env-configured) + stricter authRateLimiter
    │   ├── requestId.ts         # Attaches/echoes X-Request-Id header per request
    │   └── validate.ts          # Zod schema validator middleware for body, query, and params
    ├── realtime/
    │   └── socket.ts            # Socket.IO server lifecycle + emitChatMessage() / emitOrderUpdate()
    ├── routes/
    │   ├── index.ts             # rootRouter: GET /health/live, GET /health/ready, mounts /api/v1
    │   └── v1.ts                # Mounts all 12 domain module routers from container.ts
    ├── scripts/
    │   ├── migrate.ts           # Unified idempotent migration (--indexes-only | --offline | default full migrate)
    │   └── seedData.ts          # 5 demo sellers + compact offline fallback products
    ├── types/
    │   └── express.d.ts         # Augments Express.Request with req.id and req.user
    ├── utils/
    │   ├── ApiResponse.ts       # sendSuccess(), sendCreated(), sendNoContent() envelope helpers
    │   ├── AppError.ts          # Operational error hierarchy (BadRequest, Unauthorized, Forbidden, NotFound, Conflict)
    │   ├── commerce.ts          # Cents math, discount %, shipping, tax, coupon calculation helpers
    │   ├── crypto.ts            # Secure random token generation & SHA-256 hashing for refresh tokens
    │   ├── dummyImport.ts       # Fetches & normalizes products from DummyJSON or Platzi APIs into ProductModel
    │   ├── http.ts              # Route param & query coercion helpers
    │   ├── mongo.ts             # toObjectId() safe Mongoose ObjectId converter
    │   ├── pagination.ts        # Parses page/limit query params & builds pagination meta
    │   └── password.ts          # Argon2id hashPassword() & verifyPassword()
    └── modules/                 # Each domain follows *.model / *.types / *.validation / *.repository / *.service / *.controller / *.routes
        ├── auth/                # Register, login, refresh rotation (refreshToken.model/repo), logout, /me
        ├── user/                # Profile updates, region/currency sync, saved address CRUD
        ├── location/            # Free PIN/postal code lookup proxy (city, district, state, country)
        ├── category/            # Storefront categories list & slug detail
        ├── seller/              # Public seller directory & seller profile detail
        ├── product/             # Home feed, search suggestions, filtered catalog list, detail, recommendations
        ├── review/              # Product reviews, star distribution buckets, create, helpful vote toggle
        ├── chat/                # Live chat room listing, message history, post message + Socket.IO broadcast + seller auto-reply
        ├── wishlist/            # Saved favorites list, toggle, delete, move-to-cart
        ├── cart/                # Persistent cart, item CRUD, move-to-wishlist, coupons, clear
        ├── order/               # Atomic checkout (stock decrement), order history, tracking detail, cancellation
        └── portal/              # Role-guarded seller/admin dashboard, product/order/seller/category CRUD, external importer
```

---

## Response & Error Envelopes

**Success response**:
```json
{
  "success": true,
  "data": { ... },
  "meta": { "page": 1, "limit": 20, "total": 115, "totalPages": 6 }
}
```

**Error response**:
```json
{
  "success": false,
  "error": { "code": "VALIDATION_ERROR", "message": "..." },
  "message": "...",
  "requestId": "req-uuid"
}
```

---

## Complete REST API Reference

Base URL:
- **Local**: `http://localhost:3000`
- **Production**: `https://pocket-cart.onrender.com`

All API endpoints below are prefixed with `/api/v1` except `/health/*`.

### Health Checks

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health/live` | Public | Process liveness & uptime seconds |
| `GET` | `/health/ready` | Public | Readiness probe (`database: "up"` / `503` if disconnected) |

### Auth (`/api/v1/auth`)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public (rate-limited) | Register `CUSTOMER` or `SELLER`, sets HTTP-only `refreshToken` cookie |
| `POST` | `/auth/login` | Public (rate-limited) | Verify credentials (Argon2), return access JWT + refresh cookie |
| `POST` | `/auth/refresh` | Cookie / body | Rotate refresh token & issue new access JWT |
| `POST` | `/auth/logout` | Public | Revoke refresh token in DB & clear cookie |
| `GET` | `/auth/me` | Bearer JWT | Return authenticated user profile |

### Users & Addresses (`/api/v1/users`)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/users/me` | Bearer JWT | Get profile and addresses |
| `PATCH` | `/users/me` | Bearer JWT | Update name, phone, country (syncs display currency automatically) |
| `GET` | `/users/me/addresses` | Bearer JWT | List saved shipping addresses |
| `POST` | `/users/me/addresses` | Bearer JWT | Create new address (auto-manages `isDefault`) |
| `PATCH` | `/users/me/addresses/:addressId` | Bearer JWT | Update existing saved address |
| `DELETE` | `/users/me/addresses/:addressId` | Bearer JWT | Delete saved address |

### Location (`/api/v1/location`)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/location/pincode/:code?country=IN` | Public | Lookup city, district, state, and country from free postal/PIN API |

### Categories & Sellers

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/categories` | Public | List all categories ordered by `displayOrder` with product counts |
| `GET` | `/categories/:slug` | Public | Get single category details by slug |
| `GET` | `/sellers` | Public | List verified marketplace sellers |
| `GET` | `/sellers/:id` | Public | Get single seller profile by ID |

### Products (`/api/v1/products`)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products/home` | Public | Aggregated storefront feed (`categories`, `featured`, `trendingDeals`, `suggested`, `categoryShelves`, `sellers`) |
| `GET` | `/products/suggestions?q=&limit=6` | Public | Debounced search autocomplete (matching products, categories, brands) |
| `GET` | `/products` | Public | Paginated catalog with filters: `q`, `category`, `brand`, `minPrice`, `maxPrice`, `minRating`, `inStock`, `featured`, `suggested`, `sort`, `page`, `limit` |
| `GET` | `/products/:id/recommendations` | Public | `similar` and `boughtTogether` recommendations |
| `GET` | `/products/:slugOrId` | Public | Full product detail with populated `sellerOffers` |

### Reviews (`/api/v1/products/:productId/reviews` & `/api/v1/reviews`)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/products/:productId/reviews` | Optional JWT | List reviews (`rating`, `sort`, `page`, `limit`) + star distribution buckets |
| `POST` | `/products/:productId/reviews` | Bearer JWT | Create review (detects `verifiedPurchase`, updates product rating stats) |
| `POST` | `/reviews/:reviewId/helpful` | Bearer JWT | Toggle helpful vote on a review |

### Live Chat (`/api/v1/chat` & `/api/v1/products/:productId/chat`)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/chat/rooms` | Public | List active product discussion rooms with latest message preview |
| `GET` | `/products/:productId/chat` | Public | List message history for a product |
| `POST` | `/products/:productId/chat` | Bearer JWT | Save message, emit `chat:message` over Socket.IO, optionally append seller reply |

### Wishlist (`/api/v1/wishlist`)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/wishlist` | Bearer JWT | List saved items + `productIds` array |
| `POST` | `/wishlist/toggle` | Bearer JWT | Add/remove product from wishlist |
| `DELETE` | `/wishlist/:productId` | Bearer JWT | Remove specific item |
| `POST` | `/wishlist/:productId/move-to-cart` | Bearer JWT | Move saved item straight into cart |

### Cart (`/api/v1/cart`)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/cart` | Bearer JWT | Get cart items and calculated `pricing` breakdown |
| `POST` | `/cart/items` | Bearer JWT | Add product + seller offer + quantity to cart |
| `PATCH` | `/cart/items/:productId` | Bearer JWT | Update item quantity |
| `DELETE` | `/cart/items/:productId` | Bearer JWT | Remove item from cart |
| `POST` | `/cart/items/:productId/move-to-wishlist` | Bearer JWT | Move cart item into wishlist |
| `POST` | `/cart/coupon` | Bearer JWT | Apply coupon (`POCKET10`, `FIRST20`, `FREESHIP`) |
| `DELETE` | `/cart/coupon` | Bearer JWT | Remove applied coupon |
| `DELETE` | `/cart` | Bearer JWT | Empty entire cart |

### Orders & Tracking (`/api/v1/orders`)

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/orders/checkout` | Bearer JWT | Create order (supports cart checkout or direct Buy Now item), decrement stock, generate `PKT-YYYY-XXXXX` order number |
| `GET` | `/orders` | Bearer JWT | List authenticated user's orders |
| `GET` | `/orders/:orderNumberOrId` | Bearer JWT | Fetch order details & full tracking timeline |
| `POST` | `/orders/:orderNumberOrId/cancel` | Bearer JWT | Cancel order prior to dispatch & restore stock |

### Seller / Admin Portal (`/api/v1/portal`)

All endpoints require `Bearer JWT` + `SELLER` or `ADMIN` role (`ADMIN`-only routes noted below).

| Method | Path | Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/portal/dashboard` | `SELLER` / `ADMIN` | Revenue, orders, products, sellers, low-stock KPIs |
| `POST` | `/portal/products` | `SELLER` / `ADMIN` | Create new product with multi-seller offers |
| `PATCH` | `/portal/products/:id` | `SELLER` / `ADMIN` | Update product details, pricing, images, or offers |
| `DELETE` | `/portal/products/:id` | `SELLER` / `ADMIN` | Delete product |
| `GET` | `/portal/orders` | `SELLER` / `ADMIN` | List marketplace orders |
| `PATCH` | `/portal/orders/:id/status` | `SELLER` / `ADMIN` | Advance status/checkpoint & broadcast `order:updated` via Socket.IO |
| `POST` | `/portal/import-dummy` | `SELLER` / `ADMIN` | Import products from DummyJSON or Platzi external API |
| `POST` | `/portal/sellers` | `ADMIN` | Create seller |
| `PATCH` | `/portal/sellers/:id` | `ADMIN` | Update seller |
| `DELETE` | `/portal/sellers/:id` | `ADMIN` | Delete seller |
| `POST` | `/portal/categories` | `ADMIN` | Create category |
| `PATCH` | `/portal/categories/:id` | `ADMIN` | Update category |
| `DELETE` | `/portal/categories/:id` | `ADMIN` | Delete category |

---

## Socket.IO Realtime Events

Configured in [`src/realtime/socket.ts`](./src/realtime/socket.ts) with CORS driven by `env.CORS_ORIGINS`:

| Direction | Event | Payload | Purpose |
| :--- | :--- | :--- | :--- |
| Client → Server | `chat:join` | `productId: string` | Join room `product:<productId>` |
| Client → Server | `chat:leave` | `productId: string` | Leave room `product:<productId>` |
| Client → Server | `chat:typing` | `{ productId, userName, typing }` | Broadcast typing indicator to room |
| Server → Client | `chat:typing` | `{ userName, typing }` | Display live typing state |
| Server → Client | `chat:message` | `ChatMessageDTO` | Push new chat message / reply |
| Client → Server | `order:subscribe` | `orderNumber: string` | Join room `order:<ORDER_NUMBER>` |
| Client → Server | `order:unsubscribe` | `orderNumber: string` | Leave order tracking room |
| Server → Client | `order:updated` | `OrderDTO` | Push real-time status & checkpoint updates |

---

## MongoDB Collections (`pocket_cart`)

All 10 Mongoose models indexed by `npm run db:migrate`:

| Model | Purpose |
| :--- | :--- |
| `UserModel` | Accounts (`CUSTOMER`/`SELLER`/`ADMIN`), Argon2 password hash, country/currency, embedded shipping addresses |
| `RefreshTokenModel` | Hashed refresh tokens with expiry & revocation tracking |
| `CategoryModel` | Storefront categories with `parentGroup`, `slug`, `displayOrder`, banner tag |
| `SellerModel` | Verified merchant profiles, dispatch city, ratings, warranty/return policies |
| `ProductModel` | Catalog items with USD-cent pricing, specs, highlights, images, embedded `sellerOffers` |
| `ReviewModel` | Product reviews with star rating, `verifiedPurchase` flag, helpful voter IDs |
| `ChatMessageModel` | Product Q&A messages with sender role (`CUSTOMER`/`SELLER`/`SUPPORT`) |
| `WishlistModel` | Per-user saved product list |
| `CartModel` | Per-user persistent cart items & applied coupon code |
| `OrderModel` | Placed orders with immutable item snapshots, pricing breakdown, address snapshot, tracking timeline |

---

## Environment Variables

Validated strictly at boot in [`src/config/env.ts`](./src/config/env.ts):

| Variable | Default | Notes |
| :--- | :--- | :--- |
| `NODE_ENV` | `development` | `development` \| `test` \| `production` (enables `secure` + `sameSite: 'none'` cookies & JSON logs in prod) |
| `PORT` | `3000` | HTTP + Socket.IO listen port (injected automatically on Render) |
| `LOG_LEVEL` | `info` | `fatal` \| `error` \| `warn` \| `info` \| `debug` \| `trace` \| `silent` |
| `MONGO_URI` | *required* | MongoDB local or Atlas connection string (`mongodb://...` or `mongodb+srv://...`) |
| `MONGO_DB_NAME` | `pocket_cart` | Explicit DB name passed to `mongoose.connect()` |
| `JWT_ACCESS_SECRET` | *required* | Random string, minimum 32 characters |
| `JWT_ACCESS_TTL` | `1d` | Access token expiration |
| `REFRESH_TOKEN_TTL_DAYS` | `30` | HTTP-only refresh cookie lifetime in days |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed origins (trailing `/` trimmed automatically; set your Cloudflare URL in prod) |
| `RATE_LIMIT_WINDOW_MS` | `900000` | Rolling rate-limit window in ms (`900000` = 15 min) |
| `RATE_LIMIT_MAX` | `1000` | Max `/api/*` requests per IP per window |

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start dev server with `tsx watch src/server.ts` |
| `npm run build` | Compile `src/` → `dist/` via `tsconfig.build.json` |
| `npm start` | Run compiled `dist/server.js` |
| `npm run typecheck` | Type-check `src/` and `tests/` (`tsc --noEmit`) |
| `npm run lint` | Run type-aware ESLint (`eslint src tests`) |
| `npm test` | Run all Vitest unit + Supertest integration tests (`pocket_cart_test`) |
| `npm test -- src/` | Run DB-free service unit tests only |
| `npm run verify` | Run `lint`, `typecheck`, `test`, and `build` |
| `npm run db:migrate` | Sync indexes, backfill defaults, and idempotently seed demo data & catalog |
| `npm run db:migrate:indexes` | Sync indexes & backfills only (no demo data) |
| `npm run db:migrate:offline` | Sync indexes & seed offline fallback dataset |

---

## Production Notes (Render)

- **Build Command**: `npm install && npm run build` (`typescript` and runtime `@types/*` are in `dependencies` so builds succeed even when `NODE_ENV=production` is set).
- **Start Command**: `npm start`
- **Health Check Path**: `/health/ready`
- **Startup Guard**: Logs a warning in production if `CORS_ORIGINS` is still at the localhost default.
- **Cross-domain Cookies**: `refreshToken` uses `httpOnly: true`, `secure: true`, `sameSite: 'none'` in production so Cloudflare Pages (`*.pages.dev`) ↔ Render (`*.onrender.com`) silent token refresh works seamlessly.
