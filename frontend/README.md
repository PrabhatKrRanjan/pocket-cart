# PocketCart Frontend

Config-driven React 19 + TypeScript (strict) + Vite + Tailwind CSS v4 + Redux Toolkit / RTK Query application. See the [root README](../README.md) for full-stack setup and demo accounts.

## Architecture

```text
src/
  app/          # App (ErrorBoundary outermost), store, hooks, selectors (selectIsApiBusy), RequireAuth, router (lazy routes), listeners
  components/   # ui/, form/ (RenderForm), table/ (ConfigTable), commerce/, feedback/ (TopProgressBar, OfflineBanner), layout/, notifications/
  config/       # env (Zod safeParse), routes, navigation, notifications, currencies, forms/*.form.ts, tables/*.table.tsx
  constants/    # Domain enums/labels & UI copy
  features/     # auth, catalog, wishlist, cart, orders, chat, portal, preferences, notifications
  hooks/        # useCommerceActions, useCurrency, useDebounce, useGroupedCategories, useOnlineStatus, usePincodeLookup
  services/     # RTK Query baseApi (env.apiTimeoutMs, single-flight 401 refresh mutex, retry guard)
  utils/        # apiPaths.ts (centralized API_PATHS), cn, cssVars, error, format
```

## Key Conventions

- **Centralized API paths**: All RTK Query slices import `API_PATHS` from `@/utils/apiPaths`.
- **Single-flight token refresh**: Parallel `401` responses share one `/auth/refresh` call in `src/services/api.ts`.
- **Config-driven UI**: Forms live in `src/config/forms/*.form.ts`, tables live in `src/config/tables/*.table.tsx`, and nav items live in `src/config/navigation.ts`.
- **Vendor chunk splitting**: `vite.config.ts` splits React, Redux, forms/Zod, icons, and Socket.IO into separate vendor chunks.
- **Pricing currency**: Defaults to `IN` / `INR` (`₹92.87` per `$1`), configured exclusively in `/register` or `/account`.

## Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server on `http://localhost:5173` |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run typecheck` | Run `tsc -b` |
| `npm run lint` | Run ESLint (`complexity`, `max-depth`, no inline styles, no `any`) |
| `npm test` | Run Vitest + Testing Library unit tests |
| `npm run verify` | Run `typecheck`, `lint`, `test`, and `build` |

## Environment Variables

| Variable | Default | Notes |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | *(empty → `/api/v1`)* | Backend origin only (e.g. `https://pocket-cart.onrender.com`); `/api/v1` is appended automatically |
| `VITE_API_TIMEOUT_MS` | `15000` | Optional request timeout in ms |
| `VITE_SOCKET_URL` | *(auto-derived)* | Optional override; derived automatically from `VITE_API_BASE_URL` origin |
