# PocketCart — Full-Stack E-Commerce Roadmap & Architecture Plan

> **Vision:** A standout, Myntra × Flipkart-depth e-commerce platform combining crisp editorial-retail design with a production-grade layered Node.js + MongoDB backend and config-driven React + RTK Query frontend.
> **Brand:** `PocketCart` — *"Curated goods. Transparent sellers. Tracked to your door."*

---

## 1. Design Read & Visual Direction

**Design Read:** Modern multi-category fashion, tech, and lifestyle marketplace for everyday online shoppers, with a crisp editorial-retail language (`#FFFFFF` / `#F5F6F8` surfaces, `#0E1116` obsidian ink, locked `#1D4ED8` cobalt-royal primary accent with `#0F766E` emerald for discounts/verified/delivered), avoiding warm-beige clichés and AI-purple gradients.

| Token | Value | Usage |
| :--- | :--- | :--- |
| Canvas | `#F6F7F9` | Page background |
| Surface | `#FFFFFF` | Cards, panels, sticky bars |
| Border | `#E5E7EB` | Subtle 1px structural rules |
| Ink Primary | `#0E1116` | Headlines, prices, primary buttons |
| Ink Secondary | `#525866` | Descriptions, metadata |
| Accent (locked) | `#1D4ED8` (hover `#1E40AF`) | Links, active states, primary accents, focus rings |
| Semantic Emerald | `#0F766E` / `#ECFDF5` | Discounts, verified seller/purchase, delivered |
| Semantic Amber | `#B45309` / `#FFFBEB` | Rating stars, low stock, transit status |
| Semantic Rose | `#BE123C` / `#FFF1F2` | Wishlist active heart, destructive errors |
| Display / UI Font | `Plus Jakarta Sans` (`@fontsource`) | Headlines, body, controls (self-hosted, zero CDN wait) |
| Mono Font | `JetBrains Mono` (`@fontsource`) | Order IDs, SKUs, tracking timestamps, tabular prices |
| Icons | `@phosphor-icons/react` | Single icon family, consistent stroke weights |
| Shape System | `rounded-xl` cards, `rounded-lg` buttons/inputs, `rounded-full` badges only | Strict consistency across storefront & portal |

---

## 2. Dummy Product API Research & Seeding Strategy

We evaluated the top free dummy e-commerce APIs for bootstrapping the catalog:

| API | Base URL | Multiple Images | Categories | Reviews / Ratings | Pros & Limitations |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **DummyJSON (Primary)** | `https://dummyjson.com/products` | Yes (`images[]` + `thumbnail`) | Yes (24+ slugs) | Yes (full `reviews[]` array with rating, comment, reviewerName, date) | Richest schema: includes `brand`, `sku`, `stock`, `discountPercentage`, `warrantyInformation`, `shippingInformation`, `returnPolicy`, `dimensions`, `tags`. Best fit for PocketCart. |
| **Platzi Fake Store API (Secondary Importer)** | `https://api.escuelajs.co/api/v1/products` | Yes (`images[]`) | Yes (objects with images) | No | Clean CRUD and category images; supported as an optional import source in the Admin/Seller Portal. |
| **FakeStoreAPI** | `https://fakestoreapi.com/products` | No (single `image`) | Yes | Partial (`rate` + `count` only) | Too minimal for multi-image PDP galleries and written review feeds. |

### Seeding & Import Strategy
1. **Primary Seed (`backend/src/scripts/seed.ts`)**: Idempotent script that upserts demo users (Customer, Seller, Admin), 8 curated categories, 5 verified marketplace sellers, and products.
   - When network access is available, it can fetch live data from `https://dummyjson.com/products?limit=60` and enrich each product with **2–4 competing seller offers**, grouped specification tiles, and authentic highlights.
   - When offline or seeding locally without external HTTP, it seamlessly uses a rich **offline curated catalog (`seedData.ts`)** with 32 products across 8 categories, multiple gallery images per product, realistic specs, reviews, and competing seller offers.
2. **Live Dummy API Importer inside `/portal`**: Admins/Sellers can pull products directly from **DummyJSON** or **Platzi Fake Store API** with preview, category filter, count limit, and one-click bulk import into MongoDB (automatically assigning default seller offers).

---

## 3. Tech Stack & Local Database Decision

- **Database:** **Local MongoDB 8.2.7** (already installed at `/opt/homebrew/bin/mongod`) via **Mongoose 8**.
  - Default URI: `mongodb://127.0.0.1:27017/pocket_cart`
  - Workspace-contained launcher script: `npm run db:start` starts `mongod --dbpath ./.data/mongodb` on `127.0.0.1:27017` without polluting system directories.
  - Note: Mongoose `.lean()` for fast read queries, explicit indexes on every FK/filter/sort predicate, `select: false` on `passwordHash`, integer cents (`priceCents`) for all monetary values (never floats), and duplicate-key (`11000`) error mapping to `409 Conflict`.
- **Backend (`backend/`) — adheres to `node-dev` skill:**
  - Node.js 24 LTS, TypeScript (strict, `NodeNext` ESM), Express 5
  - Validation: Zod (`.strict()` schemas on `body`, `query`, `params`)
  - Logging & Security: Pino (secret redaction, pretty dev transport), Helmet, CORS allow-list, `express-rate-limit`, `cookie-parser`, `compression`, `100kb` body limit
  - Auth: `argon2` (`argon2id`) password hashing, algorithm-pinned HS256 JWT access tokens (`15m`), opaque 256-bit rotating refresh tokens stored as SHA-256 hashes in HttpOnly `SameSite=Strict` cookies with family reuse revocation
  - Real-Time: `socket.io` server attached to HTTP server in `server.ts` for instant product chat + live order tracking status pushes (with full REST fallback & persistence)
  - Testing: Vitest + Supertest
- **Frontend (`frontend/`) — adheres to `react-dev` skill:**
  - Vite + React 19 + TypeScript (strict) + Tailwind CSS v4 (`@tailwindcss/vite`)
  - Routing: React Router 7 with `lazy()` pages + `<Suspense>` + `ErrorBoundary`
  - State & Data: Redux Toolkit + RTK Query (`services/api.ts` single base API + `injectEndpoints` per feature) + central listener middleware (`app/listeners.ts`) for automatic error/success toasts and session persistence
  - Forms & Tables: Config-driven `RenderForm` (`defineForm` + React Hook Form + Zod) and `ConfigTable` (`defineTable`)
  - Zero inline style objects (`cssVars()` helper enforced by ESLint)
  - Real-Time: `socket.io-client` for live chat drawer and tracking updates
  - Testing: Vitest + Testing Library + jsdom

---

## 4. Database Schema (MongoDB Collections & Indexes)

| Collection | Key Fields | Indexes |
| :--- | :--- | :--- |
| `users` | `name`, `email` (unique, lowercase), `passwordHash` (`select: false`), `role` (`CUSTOMER` \| `SELLER` \| `ADMIN`), `phone`, `avatarUrl`, `addresses[]` (label, fullName, phone, line1, line2, city, state, postalCode, country, isDefault) | `{ email: 1 }` unique, `{ role: 1 }` |
| `refresh_tokens` | `userId`, `familyId`, `tokenHash` (unique), `expiresAt`, `revokedAt`, `userAgent`, `ip` | `{ tokenHash: 1 }` unique, `{ familyId: 1 }`, `{ userId: 1 }`, `{ expiresAt: 1 }` |
| `categories` | `name`, `slug` (unique), `description`, `imageUrl`, `bannerTag`, `displayOrder`, `isFeatured` | `{ slug: 1 }` unique, `{ displayOrder: 1 }` |
| `sellers` | `name`, `slug` (unique), `ownerUserId?`, `tagline`, `rating`, `reviewCount`, `totalOrders`, `verified`, `dispatchCity`, `responseTime`, `returnPolicy`, `warrantySummary` | `{ slug: 1 }` unique, `{ verified: 1, rating: -1 }` |
| `products` | `title`, `slug` (unique), `sku` (unique), `brand`, `categoryId`, `categorySlug`, `summary`, `description`, `highlights[]`, `specs[{group, label, value}]`, `tags[]`, `images[]`, `thumbnail`, `basePriceCents`, `mrpCents`, `discountPercent`, `rating`, `reviewCount`, `totalStock`, `isFeatured`, `isSuggested`, `externalSource?`, `externalId?`, `sellerOffers[{sellerId, priceCents, mrpCents, stock, deliveryDays, shippingLabel, codAvailable, warranty, returnPolicy, active}]`, `createdByUserId?` | `{ slug: 1 }` unique, `{ sku: 1 }` unique, `{ categorySlug: 1, basePriceCents: 1 }`, `{ isFeatured: 1, rating: -1 }`, `{ isSuggested: 1 }`, text index `{ title, brand, description, tags }` |
| `reviews` | `productId`, `userId?`, `reviewerName`, `rating` (1–5), `title`, `comment`, `verifiedPurchase`, `helpfulCount`, `helpfulBy[]`, `createdAt` | `{ productId: 1, createdAt: -1 }`, `{ productId: 1, rating: -1 }` |
| `wishlists` | `userId` (unique), `items[{productId, sellerId?, addedAt}]` | `{ userId: 1 }` unique |
| `carts` | `userId` (unique), `items[{productId, sellerId, quantity, addedAt}]`, `couponCode?` | `{ userId: 1 }` unique |
| `orders` | `orderNumber` (unique, e.g. `PKT-2026-10042`), `userId`, `status` (`PLACED` \| `CONFIRMED` \| `PACKED` \| `SHIPPED` \| `OUT_FOR_DELIVERY` \| `DELIVERED` \| `CANCELLED`), `items[{productId, slug, title, thumbnail, brand, sellerId, sellerName, quantity, unitPriceCents, mrpCents}]`, `shippingAddress`, `paymentMethod` (`UPI` \| `CARD` \| `COD`), `paymentStatus` (`PAID` \| `PENDING` \| `REFUNDED`), `pricing{subtotalCents, mrpTotalCents, productDiscountCents, couponDiscountCents, shippingCents, taxCents, totalCents, couponCode?}`, `courierName`, `trackingCode`, `estimatedDelivery`, `trackingEvents[{status, title, description, location, timestamp, updatedBy}]`, `cancelledReason?` | `{ orderNumber: 1 }` unique, `{ userId: 1, createdAt: -1 }`, `{ status: 1, createdAt: -1 }` |
| `chat_messages` | `productId`, `roomId`, `senderId?`, `senderName`, `senderRole` (`CUSTOMER` \| `SELLER` \| `SUPPORT`), `message`, `replyToId?`, `createdAt` | `{ productId: 1, createdAt: 1 }`, `{ roomId: 1, createdAt: 1 }` |

### Supported Coupons (server-side validated)
- `POCKET10` — 10% off subtotal (orders ≥ $25, cap $50)
- `FIRST20` — 20% off subtotal (orders ≥ $40, cap $75)
- `FREESHIP` — waives shipping fee

---

## 5. Folder Structures (Skill-Compliant)

### Backend (`backend/`) — `node-dev` Feature-Module Architecture
```text
backend/
├── src/
│   ├── config/
│   │   ├── env.ts                  # Single Zod-validated process.env boundary
│   │   ├── database.ts             # Mongoose singleton connect/disconnect/ping
│   │   ├── logger.ts               # Pino logger with secret redaction
│   │   └── constants.ts            # Roles, order transitions, coupons, pagination
│   ├── modules/
│   │   ├── auth/                   # register, login, refresh, logout, me + RefreshToken repo
│   │   ├── user/                   # User model, repo, service, saved addresses CRUD
│   │   ├── category/               # Category model, repo, service, controller, routes
│   │   ├── seller/                 # Seller model, repo, service, controller, routes
│   │   ├── product/                # Product model (with sellerOffers), repo, service, controller, routes, recommendations
│   │   ├── review/                 # Review model, repo, service, controller, routes (aggregates rating back to product)
│   │   ├── wishlist/               # Wishlist model, toggle/add/remove/move-to-cart
│   │   ├── cart/                   # Cart model, add/update qty/remove/coupon/move-to-wishlist/clear
│   │   ├── order/                  # Order model, checkout, direct buy-now, tracking timeline, status transitions, cancel
│   │   ├── chat/                   # ChatMessage model, REST history/send + Socket.IO room bridge
│   │   └── portal/                 # Admin/Seller KPI stats, dummy API import (DummyJSON & Platzi)
│   ├── middlewares/
│   │   ├── requestId.ts
│   │   ├── authenticate.ts         # required + optional auth
│   │   ├── authorize.ts            # RBAC guard (CUSTOMER, SELLER, ADMIN)
│   │   ├── validate.ts             # Zod body/query/params replacement
│   │   ├── rateLimiter.ts
│   │   ├── notFound.ts
│   │   └── errorHandler.ts
│   ├── realtime/
│   │   └── socket.ts               # Socket.IO setup (product chat rooms + order tracking events)
│   ├── routes/
│   │   ├── index.ts                # /health/live, /health/ready, /api/v1 mount
│   │   └── v1.ts
│   ├── scripts/
│   │   ├── seed.ts                 # Idempotent DB seeder (DummyJSON online + offline fallback)
│   │   └── seedData.ts             # Curated 32-product offline catalog, 8 categories, 5 sellers
│   ├── utils/
│   │   ├── AppError.ts
│   │   ├── ApiResponse.ts
│   │   ├── password.ts             # argon2id hash/verify
│   │   ├── crypto.ts               # sha256 + randomToken
│   │   ├── money.ts                # integer cents helpers
│   │   ├── pagination.ts
│   │   └── slugify.ts
│   ├── types/
│   │   └── express.d.ts
│   ├── app.ts                      # Pure Express factory (createApp) for Supertest
│   └── server.ts                   # HTTP + Socket.IO boot + graceful shutdown
├── package.json
├── tsconfig.json
├── tsconfig.build.json
├── eslint.config.js
├── vitest.config.ts
└── .env.example
```

### Frontend (`frontend/`) — `react-dev` Config-Driven Architecture
```text
frontend/
├── src/
│   ├── app/
│   │   ├── store.ts                # makeStore factory (RTK + listeners)
│   │   ├── hooks.ts                # typed useAppDispatch / useAppSelector
│   │   ├── listeners.ts            # centralized error/success toasts + session sync
│   │   ├── router.tsx              # lazy() routes + Suspense + RequireAuth / RequireRole
│   │   └── App.tsx                 # Provider + ErrorBoundary + RouterProvider + Toaster
│   ├── components/
│   │   ├── ui/                     # Button, Input, Select, Textarea, Checkbox, Badge, Card, Modal, Drawer, Spinner, Skeleton, EmptyState, ErrorState, FormField, RatingStars, QuantityStepper, PriceTag
│   │   ├── form/                   # RenderForm, FieldRenderer, FormActions, types (defineForm)
│   │   ├── table/                  # ConfigTable, types (defineTable)
│   │   ├── feedback/               # ErrorBoundary, RouteErrorPage, PageLoader
│   │   ├── notifications/          # Toaster, ToastItem
│   │   ├── layout/                 # StoreLayout, StoreNavbar (single-line, search, badges), Footer, PortalLayout, PageHeader
│   │   └── commerce/               # ProductCard, ProductRail (custom scrollbar + arrows), CategoryChipBar
│   ├── config/
│   │   ├── env.ts                  # Zod-validated VITE_* env
│   │   ├── routes.ts               # Route path constants
│   │   ├── navigation.ts           # Nav & portal sidebar config
│   │   ├── notifications.ts        # Mutation endpoint -> success toast map
│   │   ├── forms/                  # login, register, address, review, checkout, product, seller, category, trackingUpdate, importDummy
│   │   └── tables/                 # portalProducts, portalOrders, portalSellers, portalCategories
│   ├── constants/
│   │   ├── messages.ts
│   │   └── domain.ts               # Roles, order status labels/steps, payment methods, sort options
│   ├── features/
│   │   ├── auth/                   # authApi, authSlice, authStorage, RequireAuth, LoginPage, RegisterPage, AccountPage
│   │   ├── catalog/                # catalogApi, HomePage, CatalogPage, CategoryPage, ProductDetailPage + gallery/sticky-slider/sellers/reviews/recommendations components
│   │   ├── chat/                   # chatApi, ProductChatPanel, GlobalChatDrawer, useProductChat (Socket.IO)
│   │   ├── wishlist/               # wishlistApi, WishlistPage
│   │   ├── cart/                   # cartApi, CartPage
│   │   ├── orders/                 # ordersApi, CheckoutPage, OrdersPage, OrderTrackingPage + TrackingTimeline
│   │   ├── portal/                 # portalApi, PortalDashboardPage, PortalProductsPage, PortalProductFormPage, PortalOrdersPage, PortalSellersPage, PortalCategoriesPage, PortalImportPage
│   │   └── notifications/          # notificationsSlice
│   ├── hooks/                      # useDebounce, useSocket, useHorizontalScroll
│   ├── services/
│   │   └── api.ts                  # Single RTK Query base API with 401 refresh rotation
│   ├── utils/                      # cn, cssVars, formatMoney, formatDate, error
│   ├── test-utils/                 # setup, renderWithProviders
│   ├── index.css                   # Tailwind v4 + @theme tokens + custom scrollbar styling
│   └── main.tsx
├── package.json
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts
├── eslint.config.js
└── .env.example
```

---

## 6. REST API Contract (`/api/v1`) & Socket.IO Events

### Auth (`/api/v1/auth`)
- `POST /register` — create account (`CUSTOMER` default, or `SELLER` toggle), issue access token + refresh cookie
- `POST /login` — authenticate, issue access token + refresh cookie
- `POST /refresh` — rotate refresh cookie, issue new access token
- `POST /logout` — revoke refresh family & clear cookie
- `GET /me` — current authenticated user profile

### Users (`/api/v1/users`)
- `GET /me` / `PATCH /me` — profile read/update
- `GET /me/addresses` / `POST /me/addresses` / `PATCH /me/addresses/:addressId` / `DELETE /me/addresses/:addressId`

### Catalog (`/api/v1/categories`, `/api/v1/sellers`, `/api/v1/products`)
- `GET /categories` — all categories ordered by `displayOrder`
- `GET /categories/:slug` — single category
- `GET /sellers` — all verified marketplace sellers
- `GET /products` — paginated, searchable, filterable (`q`, `category`, `brand`, `minPrice`, `maxPrice`, `minRating`, `inStock`, `featured`, `suggested`, `sort`: `featured` | `price_asc` | `price_desc` | `rating` | `newest` | `discount`, `page`, `limit`)
- `GET /products/home` — single aggregated payload for Home page (featured hero products, horizontal scroll rail, suggested products, category-wise shelves, top sellers)
- `GET /products/:slugOrId` — full PDP payload with populated sellers, rating breakdown histogram, and initial reviews
- `GET /products/:id/recommendations` — similar category/tag/brand items + frequently bought together

### Reviews (`/api/v1/products/:productId/reviews`, `/api/v1/reviews`)
- `GET /products/:productId/reviews` — paginated, filterable by star rating, sortable (`newest` | `helpful` | `rating_desc` | `rating_asc`), returns rating distribution `1..5`
- `POST /products/:productId/reviews` (auth) — create review, auto-detects `verifiedPurchase` from delivered/placed orders, recalculates product `rating` & `reviewCount`
- `POST /reviews/:reviewId/helpful` (auth) — toggle helpful vote

### Wishlist (`/api/v1/wishlist`)
- `GET /wishlist` (auth) — hydrated product list
- `POST /wishlist/toggle` (auth) — toggle product in/out of wishlist
- `DELETE /wishlist/:productId` (auth) — remove item
- `POST /wishlist/:productId/move-to-cart` (auth) — add to cart with seller offer & remove from wishlist

### Cart (`/api/v1/cart`)
- `GET /cart` (auth) — hydrated cart with live seller prices, stock check, coupon, and full pricing breakdown
- `POST /cart/items` (auth) — add item (`productId`, `sellerId`, `quantity`)
- `PATCH /cart/items/:productId` (auth) — update quantity (body includes `sellerId`, `quantity`)
- `DELETE /cart/items/:productId` (auth) — remove item (query/body `sellerId`)
- `POST /cart/items/:productId/move-to-wishlist` (auth) — move cart item straight to wishlist
- `POST /cart/coupon` / `DELETE /cart/coupon` (auth) — apply or remove coupon code
- `DELETE /cart` (auth) — clear cart

### Orders & Tracking (`/api/v1/orders`)
- `POST /orders/checkout` (auth) — place order from cart OR direct `buyNow` item (`productId`, `sellerId`, `quantity`), atomic stock decrement per seller offer, clears cart when checking out cart, generates `orderNumber`, `trackingCode`, initial `PLACED` event
- `GET /orders` (auth) — customer's paginated order history
- `GET /orders/:orderNumberOrId` (auth) — full order details + tracking events (owner, seller of an item, or admin)
- `POST /orders/:orderNumberOrId/cancel` (auth) — cancel order if `PLACED` or `CONFIRMED`, restores seller stock

### Chat (`/api/v1/products/:productId/chat`)
- `GET /products/:productId/chat` — room message history (paginated)
- `POST /products/:productId/chat` (auth) — send message (persisted in MongoDB + broadcast via Socket.IO room; auto-generates helpful seller quick-reply simulation if customer asks a seller question and no human seller responds)
- `GET /chat/rooms` (auth) — recent product conversations for the global floating inbox / portal support

### Seller / Admin Portal (`/api/v1/portal` — `SELLER` or `ADMIN`)
- `GET /portal/dashboard` — KPI summary (products, orders, revenue, low stock, active chats, status breakdown)
- `POST /portal/products` / `PATCH /portal/products/:id` / `DELETE /portal/products/:id` — full product CRUD with multi-image URLs, specs, and multiple `sellerOffers`
- `GET /portal/orders` — all orders (or seller's orders) with status/search filters
- `PATCH /portal/orders/:id/status` — advance/update tracking status with custom `title`, `description`, `location`, `courierName`, `estimatedDelivery`; emits real-time Socket.IO `order:updated` event
- `POST /portal/sellers` / `PATCH /portal/sellers/:id` / `DELETE /portal/sellers/:id`
- `POST /portal/categories` / `PATCH /portal/categories/:id` / `DELETE /portal/categories/:id`
- `POST /portal/import-dummy` — fetch & import products from `dummyjson` or `platzi` (with preview mode option)

### Socket.IO Events
- `chat:join` / `chat:leave` (`productId`)
- `chat:message` (broadcast new persisted message to room)
- `chat:typing` (broadcast typing indicator)
- `order:subscribe` (`orderNumber`) / `order:updated` (live tracking timeline push)

---

## 7. Key UX Flows & Standout Features

1. **Home Page (`/`)**:
   - Crisp single-line sticky navbar: Brand mark, Category mega-pill links, debounced live Search bar, Portal link, Orders/Track link, Wishlist icon (live count badge), Cart icon (live count badge), Account/Login button.
   - Above-the-fold asymmetric Hero featuring curated flagship showcase + direct CTAs (max 4 text elements, fits inside desktop viewport).
   - **Horizontal Product Feed with Visible Custom Scrollbar**: smooth custom-styled scrollbar track + thumb, left/right arrow controls, snap-scrolling product cards showing discount badge, rating pill, wishlist heart, seller count, and quick Add to Cart.
   - **Category-Wise Product Sections**: dedicated horizontal shelves per category (Fashion, Footwear, Audio & Tech, Smartphones, Home & Living, Beauty & Fragrance, Watches, Travel & Bags) with "View all" navigation.
   - **Suggested For You** bento/grid section with live filter tabs.
   - Subtle floating **Community & Seller Chat** launcher button.
2. **Product Detail Page (`/products/:slug`)**:
   - **Multi-Image Gallery**: vertical tap thumbnails (desktop) + horizontal scroll-snap gallery with dot indicators, arrow controls, and click-to-open full-screen **Lightbox Zoom**.
   - **Buy Box & Summary**: brand, title, star rating link, price + MRP + % discount, highlights, delivery ETA checker, **Seller Offer Selector** (live switching of price/stock/ETA/warranty), quantity stepper, `Add to Cart`, `Buy Now` (jumps straight to `/checkout?mode=buyNow`), and `Save to Wishlist`.
   - **Bottom Sticky Slider / Expandable Summary Drawer**: appears as a sleek bottom dock showing thumbnail, product title, active seller price, quantity, Wishlist heart, Add to Cart, Buy Now, plus a **toggle slider handle** that smoothly slides up an interactive summary panel (specs preview, selected seller policy, shipping ETA, price math) on both desktop and mobile!
   - **Grouped Specification Cards**: clean 2-column grouped spec tiles (no boring hairline-every-row table).
   - **Compare All Sellers Panel**: full list of sellers offering this product with rating, verified badge, dispatch city, return policy, warranty, price delta, and instant "Choose / Buy from Seller" action.
   - **Reviews & Ratings**: overall score + 5-star histogram bars + star filter chips + helpful vote toggle + `RenderForm` review submission modal/panel + Verified Purchase badges.
   - **Live Product Chat Tab / Slide-Over Drawer**: real-time Socket.IO chat room scoped to that product so buyers can ask sellers or other shoppers questions (sizing, warranty, authenticity, delivery) with instant message sync and typing indicator.
   - **Recommendations Below**: "Similar Products" horizontal scroll rail + "Frequently Bought Together" bundle strip with one-click Add Bundle to Cart.
3. **Wishlist (`/wishlist`) & Cart (`/cart`)**:
   - Wishlist page with grid cards, live seller price, stock status, one-click `Move to Cart` and `Remove`.
   - Cart page with item list showing selected seller, quantity stepper, **Move to Wishlist** action on every row, remove, coupon input (`POCKET10` / `FIRST20` / `FREESHIP`), sticky price breakdown, and `Proceed to Checkout`.
4. **Checkout (`/checkout`) & Order Tracking (`/orders/:orderNumber`)**:
   - Supports both full Cart checkout and direct single-item `Buy Now` checkout.
   - Saved address selector + inline `RenderForm` add-new-address modal, payment method selector (`UPI`, `Credit/Debit Card`, `Cash on Delivery`), live order summary, instant order confirmation.
   - **Visual Tracking Timeline**: interactive 6-stage progress bar (`Placed → Confirmed → Packed → Shipped → Out for Delivery → Delivered`), detailed timestamped checkpoint log, courier & tracking code copy button, live Socket.IO updates whenever the Portal updates status, and Cancel Order option while eligible.
5. **Separate Seller / Admin Portal (`/portal`)**:
   - Distinct clean workspace shell with sidebar (`Dashboard`, `Products`, `Orders & Tracking`, `Sellers`, `Categories`, `Dummy API Import`, back to Storefront).
   - KPI summary cards with real MongoDB aggregations.
   - Config-driven `ConfigTable` + `RenderForm` for creating/editing products with **multiple image URLs**, specs, and **multiple competing seller offers**.
   - **Orders & Tracking Console**: view all orders, advance status step-by-step with custom location & note (immediately reflected on the customer's live tracking screen!).
   - **Dummy API Importer**: pull live catalogs from DummyJSON or Platzi Fake Store API with one click.

---

## 8. Implementation Phases

- [x] **Phase 1: Plan & Roadmap** — Research dummy APIs, inspect local DB & skills, write `ROADMAP.md`.
- [x] **Phase 2: Backend Foundation** — Configure `backend/` (`package.json`, `tsconfig`, ESLint, Vitest, `.env.example`), start local MongoDB daemon (`.data/mongodb`), implement `config/`, `utils/`, `middlewares/`, `app.ts`, `server.ts`, health endpoints.
- [x] **Phase 3: Backend Feature Modules & Seed Data** — Implement `auth`, `user`, `category`, `seller`, `product`, `review`, `wishlist`, `cart`, `order`, `chat`, `portal`, `realtime/socket.ts`, plus `seedData.ts`, `seed.ts`, and `syncRealPhotos.ts` (seed local MongoDB with real DummyJSON catalog).
- [x] **Phase 4: Frontend Foundation & Design System** — Scaffold `frontend/` (Vite + React 19 + Tailwind v4 + RTK Query + React Router 7 + Phosphor Icons + `@fontsource` fonts), build `components/ui/`, `RenderForm`, `ConfigTable`, `Toaster`, `ErrorBoundary`, `StoreLayout`, `PortalLayout`.
- [x] **Phase 5: Storefront Discovery, PDP, Live Chat & Wishlist** — Build `HomePage`, `CatalogPage`, `CategoryPage`, `ProductDetailPage` (multi-image gallery + lightbox, bottom sticky slider/drawer, sellers list, specs, reviews, recommendations, real-time Socket.IO chat), `WishlistPage`, Auth & Account pages.
- [x] **Phase 6: Cart, Checkout, Order Tracking & Portal** — Build `CartPage` (Move to Wishlist, coupons), `CheckoutPage` (Cart + direct Buy Now), `OrdersPage`, `OrderTrackingPage` (live Socket.IO stepper), and full `/portal` suite (Dashboard, Products, Orders/Tracking updates, Sellers, Categories, Dummy API Import).
- [x] **Phase 7: Automated Verification** — Run backend `lint`, `typecheck`, `test` (Vitest + Supertest against MongoDB / unit tests), `build`; run frontend `lint`, `typecheck`, `test`, `build`.
- [x] **Phase 8: Live Full-Stack E2E Testing & Visual Polish** — Boot MongoDB, backend, and frontend; verify live flows in browser (login, home carousels & persistent cobalt scrollbar, PDP multi-image & bottom slider & sellers & reviews & chat, wishlist, cart move-to-wishlist, checkout & Buy Now, order tracking, portal add product & advance order status reflecting live on tracking page); fix visual polish defects.

---

## 9. Demo Credentials (Seeded)

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Customer** | `ananya@pocketcart.demo` | `PocketDemo@123` | Storefront, wishlist, cart, checkout, reviews, chat, order tracking |
| **Seller** | `seller@pocketcart.demo` | `PocketDemo@123` | Storefront + `/portal` (products, orders, tracking, chat replies) |
| **Admin** | `admin@pocketcart.demo` | `PocketDemo@123` | Full Storefront + `/portal` (including sellers, categories, Dummy API import) |

*(Displayed cleanly as one-click demo fill buttons on the Login screen for effortless testing.)*
