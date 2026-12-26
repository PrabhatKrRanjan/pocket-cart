# PocketCart Frontend

Config-driven **React 19 + TypeScript (strict) + Vite 7 + Tailwind CSS v4 + Redux Toolkit / RTK Query** single-page application for PocketCart.

> **Live Demo**: [https://pocket-cart.pages.dev/](https://pocket-cart.pages.dev/) · **Live API**: [https://pocket-cart.onrender.com](https://pocket-cart.onrender.com) · See the [root README](../README.md) for monorepo setup and demo accounts.

---

## Architecture & Data Flow

```mermaid
flowchart TD
  Pages["Feature Pages (lazy-loaded via React Router 7)"]
  Comp["Config-Driven UI (RenderForm, ConfigTable, Quiet Retail UI)"]
  Hooks["Hooks (useCommerceActions, useCurrency, usePincodeLookup, useDebounce)"]
  RTK["RTK Query Slices (injectEndpoints using API_PATHS)"]
  Base["services/api.ts (timeout + single-flight 401 refresh mutex)"]
  API["Backend REST /api/v1 & Socket.IO"]

  Pages --> Comp
  Pages --> Hooks --> RTK --> Base --> API
  Pages -->|"Socket.IO (chat & order tracking)"| API
```

---

## Complete Folder & File Guide

```text
frontend/
├── .env.example                 # Minimal env template (origin-only VITE_API_BASE_URL)
├── .gitignore                   # Ignores node_modules, dist, .env, caches, logs, package-lock.json
├── index.html                   # HTML shell, theme-color (#c2410c), minimalist SVG favicon
├── eslint.config.js             # ESLint 9 rules (complexity, max-depth, no inline styles, no any)
├── package.json                 # Dependencies, scripts, Node >=24 engine
├── tsconfig.json                # Project references root
├── tsconfig.app.json            # App TypeScript compiler settings (strict)
├── tsconfig.node.json           # Vite config TS settings
├── vite.config.ts               # Tailwind v4 plugin, @ alias, dev proxy (/api & /socket.io -> :3000), manualChunks, sourcemap: false
├── public/
│   └── _redirects               # Cloudflare Pages SPA fallback (/* /index.html 200)
└── src/
    ├── main.tsx                 # App entry: loads @fontsource fonts (Outfit, Plus Jakarta Sans, JetBrains Mono) + index.css
    ├── index.css                # Tailwind v4 @theme palette (Quiet Retail warm terracotta), .surface-card, .product-well, scrollbars, select/search resets
    ├── app/
    │   ├── App.tsx              # Outermost ErrorBoundary + Redux Provider + RouterProvider + Toaster + TopProgressBar + OfflineBanner
    │   ├── RequireAuth.tsx      # RequireAuth & RequireRole(['SELLER','ADMIN']) route guards
    │   ├── hooks.ts             # Typed useAppDispatch & useAppSelector hooks
    │   ├── listeners.ts         # Syncs active currency formatting when user profile/country changes
    │   ├── router.tsx           # Lazy-loaded React Router 7 browser router tree
    │   ├── selectors.ts         # selectIsApiBusy selector driving TopProgressBar
    │   └── store.ts             # Redux store combining baseApi, auth, preferences, notifications
    ├── components/
    │   ├── commerce/
    │   │   ├── OrderPricingSummary.tsx  # Shared subtotal / discount / shipping / tax / total breakdown
    │   │   ├── ProductCard.tsx          # Uniform warm-stone product card with circular Wishlist heart & Cart quick-add
    │   │   └── ProductRail.tsx          # Horizontal snap-scrolling product carousel with progress scrollbar
    │   ├── feedback/
    │   │   ├── OfflineBanner.tsx        # Displays offline notice using useOnlineStatus
    │   │   ├── PageLoader.tsx           # Route Suspense fallback
    │   │   ├── RouteErrorPage.tsx       # React Router errorElement boundary
    │   │   └── TopProgressBar.tsx       # Global RTK Query activity bar
    │   ├── form/
    │   │   ├── FieldRenderer.tsx        # Maps FieldConfig types to UI inputs
    │   │   ├── RenderForm.tsx           # React Hook Form + Zod schema-driven form renderer
    │   │   └── types.ts                 # defineForm() & FieldConfig types
    │   ├── layout/
    │   │   ├── Footer.tsx               # Clean 4-column storefront footer with BrandLogo
    │   │   ├── MegaMenuPanel.tsx        # Desktop hover category mega-menu + Spotlight Deal card
    │   │   ├── MobileBottomNav.tsx      # 4-tab mobile bottom nav (Home, Categories, Account, Cart; hidden on PDP)
    │   │   ├── PageHeader.tsx           # Standard page title/subtitle/actions header
    │   │   ├── PortalLayout.tsx         # Sidebar shell for Seller/Admin Portal
    │   │   ├── ScrollToTop.tsx          # Resets window scroll on route change
    │   │   ├── SearchAutocomplete.tsx   # 300ms debounced search dropdown (products, categories, brands)
    │   │   ├── StoreLayout.tsx          # Storefront shell (navbar, main, footer, chat drawer, mobile bottom nav)
    │   │   └── StoreNavbar.tsx          # Single-line compact mobile header (no hamburger) + full mobile category strip + desktop nav
    │   ├── notifications/
    │   │   └── Toaster.tsx              # Animated toast stack with progress bar
    │   ├── table/
    │   │   ├── ConfigTable.tsx          # Schema-driven table with loading, empty, and error states
    │   │   └── types.ts                 # TableConfig & column types
    │   └── ui/
    │       ├── Badge.tsx                # Hairline pill badge (brand, neutral, success, warning, danger, dark)
    │       ├── BrandLogo.tsx            # Minimal geometric pocket-bag SVG monogram + wordmark (no boxy background)
    │       ├── Button.tsx               # Pill button variants (primary/brand terracotta, outline, secondary, danger, ghost)
    │       ├── Card.tsx                 # .surface-card wrapper
    │       ├── Checkbox.tsx             # Accessible styled checkbox
    │       ├── EmptyState.tsx           # Reusable empty state panel
    │       ├── ErrorState.tsx           # Reusable retryable error panel
    │       ├── FormField.tsx            # Label + control + hint/error wrapper
    │       ├── IconButton.tsx           # Circular/rounded icon button with loading spinner
    │       ├── Input.tsx                # Text/email/password input
    │       ├── Modal.tsx                # Portal modal with fixed body scroll lock & Escape handler
    │       ├── PriceTag.tsx             # Currency-formatted price + MRP strikethrough + calm inline % off
    │       ├── QuantityStepper.tsx      # Accessible -/+ quantity stepper
    │       ├── RatingStars.tsx          # Star rating display + review count
    │       ├── Select.tsx               # Styled native select (.pocket-select hides browser extra arrow)
    │       ├── Skeleton.tsx             # Pulse loading placeholder
    │       ├── Spinner.tsx              # Inline loading spinner
    │       ├── Textarea.tsx             # Styled multiline textarea
    │       ├── field.ts                 # Shared form control utility classes
    │       └── ui.test.tsx              # Unit tests for INR formatting, PriceTag, RatingStars
    ├── config/
    │   ├── currencies.ts                # 9 regions/currencies, rateFromUsd, detectDefaultCountry()
    │   ├── env.ts                       # Zod env loader; auto-appends /api/v1 & derives socketUrl from VITE_API_BASE_URL
    │   ├── navigation.ts                # Quick links & Portal sidebar nav config
    │   ├── notifications.ts             # Toast durations & defaults
    │   ├── routes.ts                    # Centralized ROUTES helpers (incl. sellerLogin & sellerRegister)
    │   ├── forms/                       # Config-driven Zod forms (auth, portal, product, review)
    │   └── tables/                      # Config-driven Portal tables (categories, orders, products, sellers)
    ├── constants/
    │   ├── domain.ts                    # UserRole, OrderStatus, TRACKING_STEPS, ORDER_STATUS_BADGE, SORT_OPTIONS
    │   └── messages.ts                  # Shared UI taglines & empty-state copy
    ├── features/
    │   ├── auth/
    │   │   ├── authApi.ts               # Login, register, refresh, logout, profile & address mutations
    │   │   ├── authSlice.ts             # Redux auth state (user, accessToken)
    │   │   ├── authStorage.ts           # Safe localStorage persistence for access token/user
    │   │   ├── locationApi.ts           # RTK Query PIN/postal lookup endpoint
    │   │   ├── components/
    │   │   │   ├── AddressFormWithPincode.tsx  # Add/edit address form with automatic PIN pre-fill
    │   │   │   └── AuthSplitCard.tsx           # Reusable Flipkart-style two-panel auth card (shopper & seller variants)
    │   │   └── pages/
    │   │       ├── AccountPage.tsx      # Profile, region/currency preference, saved address CRUD
    │   │       ├── LoginPage.tsx        # /login (shopper) & /login?role=seller + dev-only quick-fill
    │   │       └── RegisterPage.tsx     # /register (shopper, no account-type dropdown) & /register?role=seller
    │   ├── cart/
    │   │   ├── cartApi.ts               # Cart CRUD, move-to-wishlist, coupons
    │   │   └── pages/CartPage.tsx       # Cart items, coupons, order summary, checkout CTA
    │   ├── catalog/
    │   │   ├── catalogApi.ts            # Home feed, categories, sellers, products, suggestions, reviews, recommendations
    │   │   ├── hooks/useImageZoom.ts    # In-place 2x / 2.8x / 3.6x zoom state & pointer/touch origin math
    │   │   ├── components/
    │   │   │   ├── BottomSummarySlider.tsx    # Slim single-line PDP sticky bar (Cart icon / Go to Cart + wide Buy Now)
    │   │   │   ├── MobileCategoryBrowser.tsx  # Flipkart-style split-pane mobile Categories explorer
    │   │   │   ├── ProductBuyBox.tsx          # Pricing, active seller summary, qty stepper, Add to Cart, Buy Now, Wishlist
    │   │   │   ├── ProductChatPanel.tsx       # Real-time Socket.IO product discussion panel
    │   │   │   ├── ProductDetailsTabs.tsx     # Unified Details/Specs, Compare Sellers, Warranty tabs
    │   │   │   ├── ProductGallery.tsx         # Snap-scroll gallery + thumbnail rail + in-place zoom
    │   │   │   ├── ProductReviews.tsx         # Star distribution bars, filters, sort, write-review modal
    │   │   │   └── SellerComparison.tsx       # Desktop seller matrix & mobile cards (lowest price / fastest delivery)
    │   │   └── pages/
    │   │       ├── HomePage.tsx               # Hero bento, category tiles, rails, Curated Picks, sellers, guarantees
    │   │       ├── CatalogPage.tsx            # Mobile split-pane (/products), compact Sort|Filter bar, desktop sidebar
    │   │       └── ProductDetailPage.tsx      # Full PDP tying gallery, buy box, tabs, reviews, chat, recs, bottom bar
    │   ├── chat/
    │   │   ├── chatApi.ts               # Chat rooms, product messages, send message mutation
    │   │   └── GlobalChatDrawer.tsx     # Unobtrusive frosted floating Chat button + room jumper drawer
    │   ├── notifications/
    │   │   └── notificationsSlice.ts    # Toast queue Redux slice (notify / dismiss)
    │   ├── orders/
    │   │   ├── ordersApi.ts             # Checkout, orders list, detail, cancel mutations
    │   │   └── pages/
    │   │       ├── CheckoutPage.tsx     # Address picker/form, payment method, order placement
    │   │       ├── OrdersPage.tsx       # Customer order history list
    │   │       └── OrderTrackingPage.tsx # Live Socket.IO tracking timeline, item breakdown, cancel order
    │   ├── portal/
    │   │   ├── portalApi.ts             # Dashboard, product/order/seller/category CRUD, dummy import
    │   │   └── pages/                   # PortalDashboardPage, PortalProductsPage, PortalProductFormPage, PortalOrdersPage, PortalSellersPage, PortalCategoriesPage, PortalImportPage
    │   ├── preferences/
    │   │   └── preferencesSlice.ts      # User UI preference state
    │   └── wishlist/
    │       ├── wishlistApi.ts           # Wishlist query, toggle, delete, move-to-cart
    │       └── pages/WishlistPage.tsx   # Saved favorites grid with move-to-cart & remove
    ├── hooks/
    │   ├── useCommerceActions.ts        # Shared login-gated addToCart, buyNow, toggleWishlist helpers
    │   ├── useCurrency.ts               # Formats USD-cent values in active user's currency
    │   ├── useDebounce.ts               # Debounces search input (300ms)
    │   ├── useGroupedCategories.ts      # Groups flat categories by parentGroup for mega-menu & split-pane browser
    │   ├── useOnlineStatus.ts           # Tracks browser online/offline state
    │   └── usePincodeLookup.ts          # Triggers debounced postal code auto-fill lookup
    ├── services/
    │   └── api.ts                       # RTK Query baseApi with timeout, retries, and single-flight 401 token refresh mutex
    ├── test-utils/
    │   └── setup.ts                     # Vitest DOM testing-library setup
    └── utils/
        ├── apiPaths.ts                  # Centralized API_PATHS constants used by all RTK Query slices
        ├── cn.ts                        # Conditional className joiner
        ├── cssVars.ts                   # Typed CSS custom property helper (zero inline style objects)
        ├── error.ts                     # Extracts readable messages from RTK Query/API errors
        └── format.ts                    # Currency, date, datetime, and delivery ETA formatters
```

---

## Application Routes

### Public Storefront
| Path | Page | Notes |
| :--- | :--- | :--- |
| `/` | `HomePage` | Hero bento, category tiles, rails, Curated Picks, verified sellers |
| `/products` | `CatalogPage` | **Mobile**: Flipkart-style split-pane Categories explorer; **Desktop**: full catalog + filters |
| `/categories/:slug` | `CatalogPage` | Filtered category listing with mobile `Sort \| Filter` toolbar & desktop sidebar |
| `/products/:slug` | `ProductDetailPage` | Gallery + zoom, buy box, tabs, reviews, live chat, recommendations, slim bottom bar |
| `/login` | `LoginPage` | Shopper login (`?role=seller` switches to Seller Login) |
| `/register` | `RegisterPage` | Shopper signup — no account-type dropdown (`?role=seller` switches to Seller signup) |

### Authenticated (`RequireAuth`)
| Path | Page | Notes |
| :--- | :--- | :--- |
| `/account` | `AccountPage` | Profile, pricing region/currency selector, address book CRUD + PIN auto-fill |
| `/wishlist` | `WishlistPage` | Saved favorites + move to cart |
| `/cart` | `CartPage` | Cart items, coupons (`POCKET10`, `FIRST20`, `FREESHIP`), pricing summary |
| `/checkout` | `CheckoutPage` | Address + payment (`UPI`, `CARD`, `COD`) + place order |
| `/orders` | `OrdersPage` | Customer order history |
| `/orders/:orderNumber` | `OrderTrackingPage` | Live Socket.IO checkpoint tracking + cancel order |

### Seller / Admin Portal (`RequireRole(['SELLER', 'ADMIN'])`)
| Path | Page | Notes |
| :--- | :--- | :--- |
| `/portal` | `PortalDashboardPage` | Revenue, orders, catalog, low-stock KPIs |
| `/portal/products` | `PortalProductsPage` | Product management table |
| `/portal/products/new` | `PortalProductFormPage` | Create product + seller offers |
| `/portal/products/:id/edit` | `PortalProductFormPage` | Edit existing product |
| `/portal/orders` | `PortalOrdersPage` | Update order tracking statuses (pushes live Socket.IO event) |
| `/portal/sellers` | `PortalSellersPage` | Seller directory & Admin CRUD |
| `/portal/categories` | `PortalCategoriesPage` | Category directory & Admin CRUD |
| `/portal/import` | `PortalImportPage` | External DummyJSON / Platzi product importer |

---

## Design System: "Quiet Retail"

- **Canvas**: `#f8f8f6` (warm alabaster) · **Surface**: `#ffffff` · **Product wells**: `#f4f4f0`
- **Borders**: `#e7e6e1` hairline · **Strong border**: `#d4d3cc`
- **Typography**: `Outfit` (display headings), `Plus Jakarta Sans` (body), `JetBrains Mono` (prices/SKUs/counts)
- **Accent**: Warm terracotta `#c2410c` (hover `#9a3412`, soft tint `#fff4ed`)
- **Semantic status**: Muted sage (`#2f6f4e`) reserved for confirmed/delivered states and success toasts; warm amber/terracotta for inline discounts & ratings; rose (`#be2d45`) for wishlist/danger states.
- **No inline style objects**: Dynamic values pass through `cssVars()` into Tailwind arbitrary properties.
- **No barrel `index.ts` files**: Components and configs are imported directly from their source files.

---

## Key Technical Conventions

- **Single-flight 401 refresh**: Concurrent `401` responses share one `/auth/refresh` request in [`src/services/api.ts`](./src/services/api.ts).
- **Centralized API paths**: All RTK Query slices read from `API_PATHS` in [`src/utils/apiPaths.ts`](./src/utils/apiPaths.ts).
- **Config-driven UI**: Forms live in `src/config/forms/*.form.ts`; tables live in `src/config/tables/*.table.tsx`; nav links live in `src/config/navigation.ts`.
- **Vendor chunk splitting**: `vite.config.ts` splits React, Redux, forms/Zod, icons, and Socket.IO into separate vendor chunks (`sourcemap: false` in prod).
- **Demo credential safety**: Demo quick-fill buttons on `/login` are gated behind `import.meta.env.DEV` and tree-shaken out of production bundles.

---

## Environment Variables

Validated at boot via Zod in [`src/config/env.ts`](./src/config/env.ts):

| Variable | Default | Notes |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | *(empty → `/api/v1`)* | Backend origin only (e.g. `https://pocket-cart.onrender.com`); `/api/v1` is appended automatically |
| `VITE_API_TIMEOUT_MS` | `15000` | Optional request timeout in milliseconds |
| `VITE_SOCKET_URL` | *(auto-derived)* | Optional override; derived automatically from `VITE_API_BASE_URL` origin |

---

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server on `http://localhost:5173` |
| `npm run build` | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run typecheck` | Run `tsc -b` |
| `npm run lint` | Run ESLint (`eslint src`) |
| `npm test` | Run Vitest + Testing Library unit tests |
| `npm run verify` | Run `typecheck`, `lint`, `test`, and `build` |

---

## Deployment Notes (Cloudflare Pages)

- **Root directory**: `frontend`
- **Build command**: `npm install && npm run build`
- **Build output directory**: `dist`
- **Environment variable**: `VITE_API_BASE_URL=https://pocket-cart.onrender.com` *(baked in at build time — redeploy if changed)*
- **SPA routing**: [`public/_redirects`](./public/_redirects) (`/* /index.html 200`) ensures deep links like `/products/...` and `/orders/...` load cleanly on refresh.
