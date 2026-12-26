# PocketCart

**[Try the Live Demo → https://pocket-cart.pages.dev/](https://pocket-cart.pages.dev/)**

**PocketCart** is a full-stack e-commerce marketplace inspired by **Myntra × Flipkart**, built with a strict layered Node.js/Express 5/TypeScript/MongoDB backend and a config-driven React 19/Vite 7/Tailwind CSS v4/RTK Query frontend. It features a warm-terracotta **Quiet Retail** UI, mobile-first navigation, Flipkart-style split-pane category browsing, multi-seller price comparison, live Socket.IO product chat and order tracking, region-based multi-currency pricing (default INR `₹`), free PIN/postal code address auto-fill, and a role-guarded Seller & Admin Portal.

## Live Deployments

| Service | Platform | URL |
| :--- | :--- | :--- |
| **Storefront (Frontend)** | Cloudflare Pages | [https://pocket-cart.pages.dev/](https://pocket-cart.pages.dev/) |
| **API & Socket.IO (Backend)** | Render | [https://pocket-cart.onrender.com](https://pocket-cart.onrender.com) |
| **Health Check** | Render | [https://pocket-cart.onrender.com/health/ready](https://pocket-cart.onrender.com/health/ready) |
| **Database** | MongoDB Atlas | `pocket_cart` |

---

## System Architecture

```mermaid
flowchart LR
  Browser["Browser / Mobile Web (React 19 + RTK Query)"]
  Pages["Cloudflare Pages (SPA + _redirects)"]
  API["Render Web Service (Express 5 + Socket.IO)"]
  DB["MongoDB Atlas (pocket_cart)"]
  Ext["External APIs (Postal/PIN + DummyJSON)"]

  Browser -->|"Static Assets"| Pages
  Browser -->|"REST /api/v1 (HTTPS + HTTP-only refresh cookie)"| API
  Browser -->|"WebSocket (chat & order tracking)"| API
  API -->|"Mongoose 8 (10 indexed models)"| DB
  API -->|"PIN lookup & catalog import"| Ext
```

- **Backend docs (every file, all REST routes, Socket.IO events, DB models)**: [`backend/README.md`](./backend/README.md)
- **Frontend docs (every file, routes, design system, hooks, forms, tables)**: [`frontend/README.md`](./frontend/README.md)
- **Initial roadmap**: [`ROADMAP.md`](./ROADMAP.md)

---

## Complete Feature Matrix

### Storefront & Discovery
- **Quiet Retail design system**: warm alabaster canvas (`#f8f8f6`), uniform stone product wells (`#f4f4f0`), hairline borders, warm terracotta primary accent (`#c2410c`), `Outfit` display + `Plus Jakarta Sans` body + `JetBrains Mono` prices/SKUs.
- **Home storefront (`/`)**: editorial hero bento, featured side drops, horizontal category tiles (desktop/tablet), scrollable product rails with custom progress bar, top-rated Curated Picks spotlight, alternating category grids/rails, Verified Sellers strip, and store guarantees.
- **Desktop navigation**: sticky header with minimalist `<BrandLogo />`, hover **Mega-Menu** grouped by department with live spotlight deal, 300ms debounced **search autocomplete** (products, categories, brands), wishlist/cart counters, and user menu.
- **Mobile-first UX (`< md`)**:
  - Compact `48px` single-line top header (logo monogram + inline search bar + Wishlist heart — no hamburger clutter).
  - Thin horizontally scrollable category strip listing **all 20+ categories** below the search bar.
  - **4-tab sticky bottom navigation bar** (`Home`, `Categories`, `Account`, `Cart`).
  - **Flipkart-style split-pane Categories browser (`/products`)**: left vertical department rail + right scrollable subcategory circles & live 2-column `Popular in ...` product preview cards.
  - **Compact category listing pages (`/categories/:slug`)**: single-line header + edge-to-edge `Sort | Filter` toolbar opening dedicated Sort and Filter modals.

### Product Detail Page (`/products/:slug`)
- **Multi-image gallery** with snap scrolling, thumbnail rail, keyboard arrows, and **in-place portion zoom** (`2×`, `2.8×`, `3.6×`, no dark backdrop modal).
- **Buy Box**: brand/SKU, ratings summary link, seller offer switcher, delivery ETA, stock availability, quantity stepper, Add to Cart, Buy Now, Wishlist toggle, and highlights.
- **Unified tabbed details**: `Product Details & Specs` | `Compare Sellers (N)` (desktop comparison table + mobile cards highlighting lowest price & fastest delivery) | `Warranty & Delivery`.
- **Reviews & Ratings**: star distribution filter bars, sort options (`newest`, `helpful`, `rating_desc`, `rating_asc`), verified-buyer badges, helpful voting, and modal review submission.
- **Live Product Chat**: real-time Socket.IO room per product with typing indicator, quick prompt chips, seller role badges, and automated helpful seller reply.
- **Recommendations**: `Pair It With` bought-together grid + `Similar Products You May Like` rail.
- **Slim single-line sticky bottom bar**: compact price + `% off` + circular Cart icon button (switches to `Go to Cart` when already in cart) + wide prominent `Buy Now` button (hides the 4-tab nav on PDP).

### Auth, Account & Localization
- **Flipkart-style split-card auth pages** with dedicated shopper vs. seller flows:
  - `/login` & `/register` — clean **Shopper** sign in and registration (no confusing account-type dropdown).
  - `/login?role=seller` & `/register?role=seller` — dedicated **Seller** sign in and registration (redirects straight to `/portal`).
- **Session security**: Argon2 password hashing, short-lived JWT access token (`1d` default), rotated HTTP-only refresh cookie (`sameSite: 'none'`, `secure: true` in production; `sameSite: 'lax'` locally), and single-flight 401 refresh mutex in RTK Query.
- **Dev-only demo quick-fill**: gated behind `import.meta.env.DEV` and completely stripped from production bundles (`sourcemap: false`).
- **Multi-currency pricing**: stored in USD cents in MongoDB and rendered in user's account region currency (`IN` / `INR ₹` default at `92.87` per `$1`; supports `IN`, `US`, `GB`, `EU`, `AE`, `SG`, `CA`, `AU`, `JP`). Configured exclusively in `/register` or `/account` — no region picker clutter in the storefront navbar.
- **Address Book + Free PIN/Postal Auto-Fill**: add, edit, delete, and default saved addresses with automatic city, district, state, and country pre-fill via `GET /api/v1/location/pincode/:code?country=IN` (e.g., `560038` → Bangalore, Karnataka).

### Wishlist, Cart, Checkout & Order Tracking
- **Wishlist (`/wishlist`)**: save/remove products, one-click move to cart.
- **Cart (`/cart`)**: adjust quantities, move items to wishlist, apply/remove coupon codes (`POCKET10`, `FIRST20`, `FREESHIP`), live subtotal/discount/shipping/tax calculation.
- **Checkout (`/checkout`)**: pick a saved address or add a new one with PIN auto-fill, choose payment method (`UPI`, `CARD`, `COD`), and place atomic stock-decrementing orders.
- **Orders & Live Tracking (`/orders`, `/orders/:orderNumber`)**: copyable order number, multi-stage checkpoint timeline (`PLACED → CONFIRMED → PACKED → SHIPPED → OUT_FOR_DELIVERY → DELIVERED` or `CANCELLED`), live Socket.IO status updates, and cancellation before dispatch.

### Seller & Admin Portal (`/portal`)
- **Role-guarded** (`SELLER` / `ADMIN`):
  - Dashboard KPIs (revenue, orders, products, sellers, low stock).
  - Products CRUD table + multi-offer form (`/portal/products`, `/portal/products/new`, `/portal/products/:id/edit`).
  - Order Management console with status & tracking updates that push live Socket.IO updates to shoppers (`/portal/orders`).
  - DummyJSON / Platzi external product importer (`/portal/import`).
  - Admin-only Seller CRUD (`/portal/sellers`) and Category CRUD (`/portal/categories`).

---

## Built-in Coupon Codes

| Code | Discount | Minimum Subtotal | Max Discount |
| :--- | :--- | :--- | :--- |
| `POCKET10` | `10%` off | `$25.00` (USD cents `2500`) | `$50.00` |
| `FIRST20` | `20%` off | `$40.00` (USD cents `4000`) | `$75.00` |
| `FREESHIP` | Free express shipping | Any order | `$4.99` |

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Runtime** | Node.js `>=24` (`engines.node` enforced in root, `frontend`, `backend`) |
| **Backend** | Express 5, TypeScript 5.8, Mongoose 8, MongoDB 8 / Atlas, Socket.IO 4.8, Zod 4, Argon2, JWT, Pino, Helmet, Compression, express-rate-limit |
| **Frontend** | React 19, Vite 7, TypeScript 5.8, Tailwind CSS v4, Redux Toolkit + RTK Query, React Router 7, React Hook Form + Zod, Phosphor Icons, Socket.IO Client, Fontsource (`Outfit`, `Plus Jakarta Sans`, `JetBrains Mono`) |
| **Testing & Lint** | Vitest 3, Supertest, Testing Library, ESLint 9 (type-aware backend lint, complexity & style rules on frontend) |

---

## Monorepo Layout

```text
pocket-cart/
├── package.json         # Root helper scripts (db:start, db:migrate, dev:*, build, verify)
├── .gitignore           # Root ignore rules (incl. .env, .data/, dist/, node_modules/, package-lock.json)
├── README.md            # This file
├── ROADMAP.md           # Initial build roadmap & milestones
├── backend/             # Express 5 + Mongoose + Socket.IO API (see backend/README.md)
│   ├── src/
│   │   ├── config/      # Env validation (Zod), DB connection, Pino logger, constants, currencies
│   │   ├── middlewares/ # Auth, RBAC, Zod validation, rate limiting, request ID, error handling
│   │   ├── modules/     # 12 layered domain modules (auth, user, location, category, seller, product, review, chat, wishlist, cart, order, portal)
│   │   ├── realtime/    # Socket.IO server (chat & order tracking events)
│   │   ├── routes/      # index.ts (/health/*) and v1.ts (/api/v1/*)
│   │   ├── scripts/     # Unified idempotent migrate.ts + offline fallback seedData.ts
│   │   ├── types/       # Express augmentation types
│   │   ├── utils/       # AppError, ApiResponse, commerce math, crypto, dummyImport, http, mongo, pagination, password
│   │   ├── app.ts       # Express app factory
│   │   ├── container.ts # Single DI composition root
│   │   └── server.ts    # HTTP + Socket.IO bootstrap & graceful shutdown
│   └── tests/           # Vitest + Supertest integration & commerce tests
└── frontend/            # React 19 + Vite 7 + Tailwind v4 SPA (see frontend/README.md)
    ├── public/
    │   └── _redirects   # Cloudflare Pages SPA fallback (/* /index.html 200)
    └── src/
        ├── app/         # App root, ErrorBoundary, store, router, RequireAuth, listeners, selectors
        ├── components/  # ui/, form/, table/, commerce/, feedback/, layout/, notifications/
        ├── config/      # env, routes, navigation, notifications, currencies, forms/, tables/
        ├── constants/   # Domain types/labels & UI copy
        ├── features/    # auth, catalog, wishlist, cart, orders, chat, portal, preferences, notifications
        ├── hooks/       # Reusable commerce, currency, debounce, online, pincode, category hooks
        ├── services/    # RTK Query baseApi with single-flight 401 refresh mutex
        ├── test-utils/  # Vitest DOM setup
        └── utils/       # apiPaths, cn, cssVars, error, format
```

---

## Local Development Setup

### Prerequisites
- **Node.js `>=24`** (if using `nvm`, run `nvm use 24`)
- **MongoDB** locally installed (`mongod`) **or** a MongoDB Atlas URI

### Step-by-Step

1. **Install dependencies**:
   ```bash
   npm --prefix backend install
   npm --prefix frontend install
   ```

2. **Create environment files**:
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```
   Generate a `JWT_ACCESS_SECRET` (minimum 32 characters; command emits 96 hex chars):
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
   Set `MONGO_URI` and `JWT_ACCESS_SECRET` inside `backend/.env`. Leave `VITE_API_BASE_URL` empty in `frontend/.env` for local dev so Vite proxies `/api` and `/socket.io` to `http://localhost:3000`.

3. **Start local MongoDB** *(skip if `MONGO_URI` points to Atlas)*:
   ```bash
   npm run db:start
   ```
   Runs `mongod` in the background using `.data/mongodb` on `127.0.0.1:27017` (logs to `.data/mongodb.log`). Stop it later with:
   ```bash
   pkill -f "mongod --dbpath .data/mongodb"
   ```

4. **Run the unified migration script**:
   ```bash
   npm run db:migrate            # sync indexes, backfill defaults, seed demo accounts, sellers & catalog (idempotent)
   npm run db:migrate:indexes    # sync indexes & backfills only (no demo data — ideal for clean prod Atlas DBs)
   npm run db:migrate:offline    # sync indexes & seed using local offline fallback dataset (no external network)
   ```

5. **Start both dev servers** *(in two separate terminals)*:
   ```bash
   npm run dev:backend    # http://localhost:3000 (health: http://localhost:3000/health/ready)
   npm run dev:frontend   # http://localhost:5173
   ```

### Root npm Scripts

| Command | Description |
| :--- | :--- |
| `npm run db:start` | Start local `mongod` daemon bound to `127.0.0.1:27017` |
| `npm run db:migrate` | Full idempotent migration (indexes + demo accounts + catalog) |
| `npm run db:migrate:indexes` | Index sync + backfill only (no seed data) |
| `npm run db:migrate:offline` | Index sync + offline seed fallback |
| `npm run dev:backend` | Start backend dev server with `tsx watch` |
| `npm run dev:frontend` | Start frontend Vite dev server on port `5173` |
| `npm run build` | Build both backend and frontend |
| `npm run verify` | Run full lint, typecheck, test, and build on both packages |

---

## Production Deployment (Atlas + Render + Cloudflare Pages)

1. **MongoDB Atlas**
   - Create a cluster and database user.
   - Under *Security → Network Access*, allow Render's outbound IPs (or `0.0.0.0/0` during initial setup).
   - Run `npm run db:migrate` (or `db:migrate:indexes` for a clean DB without demo users) once with your Atlas `MONGO_URI`.

2. **Backend on Render (Web Service)**
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build` *(build-time `typescript` and `@types/*` are in `dependencies` so `NODE_ENV=production` builds cleanly)*
   - **Start Command**: `npm start`
   - **Health Check Path**: `/health/ready`
   - **Environment Variables**:
     - `NODE_ENV=production`
     - `MONGO_URI=<Atlas connection string>`
     - `JWT_ACCESS_SECRET=<fresh 96-char secret>`
     - `CORS_ORIGINS=https://<your-app>.pages.dev` *(exact origin, comma-separated for multiple domains; trailing slashes are trimmed automatically)*
   - Built-in defaults in `backend/src/config/env.ts` handle `PORT` (`3000`, or Render's injected `PORT`), `LOG_LEVEL=info`, `MONGO_DB_NAME=pocket_cart`, `JWT_ACCESS_TTL=1d`, `REFRESH_TOKEN_TTL_DAYS=30`, `RATE_LIMIT_WINDOW_MS=900000`, and `RATE_LIMIT_MAX=1000`.

3. **Frontend on Cloudflare Pages**
   - **Root Directory**: `frontend`
   - **Build Command**: `npm install && npm run build`
   - **Build Output Directory**: `dist` *(includes `public/_redirects` for SPA deep-link routing)*
   - **Environment Variable** *(only 1 needed)*:
     - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com` *(code appends `/api/v1` and derives the Socket.IO origin automatically)*

---

## Demo Accounts (Local / Seeded DB)

All seeded accounts use password **`PocketDemo@123`** (region: India / INR `₹`). Demo quick-fill buttons appear **only in local development** (`import.meta.env.DEV`) and are stripped completely from production builds.

| Role | Email | Access |
| :--- | :--- | :--- |
| `CUSTOMER` | `ananya@pocketcart.demo` | Storefront, wishlist, cart, checkout, tracking, reviews, chat |
| `SELLER` | `seller@pocketcart.demo` | Customer features + Seller Portal (products, orders, importer) |
| `ADMIN` | `admin@pocketcart.demo` | Full Seller Portal + seller/category CRUD |

---

## Verification

```bash
npm --prefix backend run lint && npm --prefix backend run typecheck && NODE_ENV=production npm --prefix backend run build && npm --prefix backend run test -- src/
npm --prefix frontend run verify
```

*(Full backend integration tests in `backend/tests/api.test.ts` require local MongoDB running on `127.0.0.1:27017` and automatically target the isolated `pocket_cart_test` database via `backend/vitest.config.ts`.)*
