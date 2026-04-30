# Pay Review Secure Banking — Mobile Wallet

A polished neobank-style mobile digital wallet built with Expo + Express. The
app pairs a hand-built UI (welcome onboarding, balance card, send/receive,
activity history, profile) with a real Stripe Checkout flow for adding funds.

## Artifacts

- `artifacts/mobile` — Expo (React Native) app titled **Pay Review**.
  - Onboarding/welcome screen using the marketing graphic at
    `assets/images/welcome.png`.
  - Branded card surfaces use the square logo at `assets/images/logo.png`.
  - App icon + splash use `assets/images/icon.png`.
  - Tabs: Home, Send, Activity, Profile.
  - Modal routes: `/add-funds`, `/payment-result`, `/transaction/[id]`.
  - State: `contexts/WalletContext.tsx` persists balance + transactions to
    AsyncStorage and seeds demo data.
  - Networking: uses generated hooks from `@workspace/api-client-react`. The
    API base URL is set in `app/_layout.tsx` from `EXPO_PUBLIC_DOMAIN`.
- `artifacts/api-server` — Express API.
  - `src/routes/payments.ts` creates Stripe Checkout Sessions and serves an
    HTML return page that deep-links back to the mobile app.
  - Reads `STRIPE_SECRET_KEY` from environment.

## Stripe flow

1. Mobile screen `app/add-funds.tsx` calls `POST /api/payments/checkout` with
   `{ amount, returnUrl }` (returnUrl built via `Linking.createURL`).
2. Server creates a Stripe Checkout Session whose success/cancel URLs land on
   `/api/payments/return`. That page redirects via `window.location.replace`
   to the mobile deep link with `status` + `session_id` query params.
3. Mobile uses `WebBrowser.openAuthSessionAsync(stripeUrl, returnUrl)`. When
   the deep link fires, the browser sheet closes and the app polls
   `GET /api/payments/session/:id` to confirm payment, then credits the wallet
   and pushes `/payment-result`.

`EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY` is provided but unused in this flow
(checkout is fully hosted by Stripe).

## Conventions

- All colors live in `artifacts/mobile/constants/colors.ts` and are accessed
  via `useColors()`. Palette: deep navy background `#050b1f`, primary blue
  `#2a7fff`, accent gold `#f5b800`.
- Inter font weights (400/500/600/700) preloaded in `app/_layout.tsx`.
- Icons come from `@expo/vector-icons` (Feather set).
- API contract is owned by `lib/api-spec/openapi.yaml`. After changes, run
  `pnpm --filter @workspace/api-spec run codegen`.

## Workflows

- `artifacts/api-server: API Server` — Express dev server on port 8080
  (proxied at `/api`).
- `artifacts/mobile: expo` — Expo Go dev server on port 18115. React Compiler
  is **disabled** in `app.json` to avoid slow startup that trips Replit's port
  detection.

## Open ends / future ideas

- Persist transactions on the server instead of AsyncStorage.
- Real authentication (currently demo-only with a hardcoded "John Doe").
- Stripe webhook to credit the wallet server-side instead of polling.
