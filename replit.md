# Pay Review Secure Banking — Full Stack Neobank

A polished neobank-style mobile wallet + admin panel. The app pairs a
complete Expo UI with a real Stripe Checkout flow, an Express API, and a
separate React admin dashboard. ALL transactions are clearly labeled as
**simulated sandbox** — no real money transfers occur.

## Artifacts

### `artifacts/mobile` — Expo (React Native) app titled "Pay Review"

**Screens / Routes:**
- `app/login.tsx` — Signup/Sign-in with name, email, password. Persists session via `AuthContext`.
- `app/(tabs)/index.tsx` — Home dashboard: balance card, quick actions, services grid (Bitcoin/Loan/Tax/Bills), payment networks, beneficiaries, recent transactions, KYC banner.
- `app/(tabs)/send.tsx` — 3-step send/request flow: pick network → pick contact → enter amount. Networks: Bank Transfer, Cash App, Chime, PayPal, Internal.
- `app/(tabs)/activity.tsx` — Transaction history with filter and search.
- `app/(tabs)/profile.tsx` — Editable profile (name/email/phone), KYC status, security toggles, sign-out, reset wallet.
- `app/bitcoin.tsx` — Buy Bitcoin (simulated BTC purchase, market info tab).
- `app/loan.tsx` — Personal loan application (3 steps: select/details/review), sandbox disbursement.
- `app/tax.tsx` — Tax center: summary, documents, quick actions.
- `app/kyc.tsx` — Multi-step KYC verification flow (5 steps).
- `app/notifications.tsx` — Notification center (credit/debit/system/promo alerts).
- `app/add-funds.tsx` — Stripe Checkout flow for adding funds.
- `app/transaction/[id].tsx` — Transaction detail modal.
- `app/payment-result.tsx` — Stripe return / deposit confirmation.

**Contexts:**
- `contexts/AuthContext.tsx` — User profile (name/email/phone/avatarColor/memberSince), AsyncStorage persistence, signIn/signOut/updateProfile.
- `contexts/WalletContext.tsx` — Wallet balance (seed: $524,670.00), transactions, addFunds/sendMoney/requestMoney/payBill/buyBitcoin/resetWallet.
- `contexts/NotificationsContext.tsx` — WebSocket client connecting to `wss://{domain}/api/ws`. Handles credit/debit/system events, exponential backoff reconnect (3s→30s), AppState foreground/background lifecycle, unseenCount badge, and banner trigger.

**Components:**
- `components/InAppNotification.tsx` — Floating animated slide-down banner for real-time WS push notifications. Auto-dismisses after 4 s. Shows sandbox pill badge.

**Transaction types:** send, receive, topup, bill, bitcoin, loan.

### `artifacts/admin` — React + Vite admin panel

Pages at `/admin/`:
- **Dashboard** — User count, total balance, transaction count, KYC verified stats.
- **Users** — Table with freeze/unfreeze, inline balance editing.
- **Transactions** — All transactions with sandbox badges.
- **Sandbox Credits** — Broadcast real-time credit/debit events to all connected mobile WS clients. Shows live client count (polled every 3 s). Logs sent broadcasts with client count reached.
- **Notifications** — System alerts (credit/freeze/KYC/system).
- **Audit Logs** — Immutable record of admin actions.

### `artifacts/api-server` — Express API

- `src/routes/payments.ts` — Stripe Checkout Sessions + return page deep-link.
- `src/routes/events.ts` — `POST /api/events/broadcast` (send WS event to all clients), `GET /api/events/status` (live client count).
- `src/ws/index.ts` — WebSocket manager: broadcast, heartbeat ping every 30 s, auto-cleanup disconnected clients.
- HTTP server wraps Express; `attachWebSocketServer` upgrades `/api/ws` connections.
- Reads `STRIPE_SECRET_KEY` from environment.

## Stripe Flow

1. `app/add-funds.tsx` → `POST /api/payments/checkout` with `{ amount, returnUrl }`.
2. Server creates Checkout Session; success/cancel → `/api/payments/return`.
3. Return page redirects to mobile deep link with `status` + `session_id`.
4. Mobile polls `GET /api/payments/session/:id`, credits wallet, pushes `/payment-result`.

## Sandbox Design

Every feature that involves money is clearly labeled:
- Balance card: "PAY REVIEW BANKING • All transactions simulated • Not real money"
- Send screen: "SIMULATED TRANSFERS — No real money moves" banner
- Bitcoin: "SANDBOX SIMULATION — No real BTC purchased"
- Loan: "SANDBOX — No real loan issued"
- Tax: "SIMULATED DATA — Not real tax advice"
- Admin: "SANDBOX MODE — All data is simulated" on every page

## Conventions

- Colors: `constants/colors.ts`, accessed via `useColors()`. Deep navy `#050b1f`, primary blue `#2a7fff`, accent gold `#f5b800`, success green `#34d399`.
- Fonts: Inter 400/500/600/700, preloaded in `_layout.tsx`.
- Icons: `@expo/vector-icons` (Feather set).
- API contract: `lib/api-spec/openapi.yaml`. Run codegen after changes.

## Workflows

- `artifacts/admin: web` — Vite React admin panel on port 23744 (proxied at `/admin/`).
- `artifacts/api-server: API Server` — Express on port 8080 (proxied at `/api`).
- `artifacts/mobile: expo` — Expo Go on port 18115. React Compiler disabled in `app.json`.
- `artifacts/mockup-sandbox: Component Preview Server` — Canvas mockup server.
