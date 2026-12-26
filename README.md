# Bechedaw — Client

**Bechedaw** (Bengali *“বেচে দাও”*, “sell it for me”) is a two-sided marketplace for second-hand and small-business goods in Bangladesh. Buyers browse moderated listings, save favourites, compare items side by side, message sellers and pay by card or local mobile wallet. Sellers apply for approval, publish listings that pass human moderation, and drive each order through a status pipeline. Admins moderate listings and sellers, manage roles and watch the whole marketplace on a single analytics dashboard.

This repository is the **client** — Next.js 16 (App Router, TypeScript, `src/`). The Express API lives in the companion repo **bechedaw-server**.

- **Live URL (reference site):** https://bechedaw-client-seven.vercel.app/
- **Local URL:** http://localhost:3000 (API at http://localhost:8000) — the deployed build talks to https://bechedaw-server-sigma-one.vercel.app.
- **GitHub repositories:** Client https://github.com/zamanic/bechedaw-client · Server https://github.com/zamanic/bechedaw-server
- **API base URL:** `http://localhost:8000` locally, via `NEXT_PUBLIC_API_URL` (never hard-coded).

---

## Feature highlights

1. **Animated public storefront** — a live-parity hero card (`/market-hero.png`, primary `Start selling` CTA and secondary `Explore listings` CTA), four dynamically fetched featured listings showing image, title, short description, price, category, condition badge, location and `View Details` button, an interactive category grid, a four-step “How Bechedaw.com Works” band, five `Why Choose Bechedaw.com` benefits (Verified sellers, Moderated listings, Secure payments, Community reviews, AI shopping assistant), DB-backed testimonials and a selling CTA. Animations use Framer Motion with a `useReducedMotion` path.
2. **Server-side discovery** — `/listings` search, category, price, condition and location filters plus sort and pagination all execute in MongoDB and live in the URL, so any result set is shareable and survives a reload (`page=2` returns different rows). `/listings/[id]` shows the gallery, specs, seller card, reviews and a Buy Now action.
3. **BetterAuth + JWT-by-JWKS auth with three roles** — email/password and Google sign-in. The Express API never sees a shared secret: it verifies the BetterAuth-issued JWT against the client’s `/api/auth/jwks`. `proxy.ts` (the Next 16 proxy convention) plus per-role server guards gate the private routes, sending anonymous visitors to `/sign-in?redirectTo=…` and cross-role access to `/unauthorized`.
4. **Seller lifecycle** — an approved-seller application flow (`/become-a-seller`), a seller dashboard with its own analytics, listing create/edit (any edit re-enters moderation), and a public storefront at `/sellers/[id]` that any visitor can browse.
5. **Order pipeline and payments through one adapter** — orders move `pending → confirmed → shipped → delivered` (or `cancelled` / `refunded`) with every transition enforced on the server. Checkout runs through Stripe **or** SSLCommerz depending on the server’s `PAYMENT_PROVIDER`; the client UI never branches on the provider, and the amount is always read from the stored order.
6. **Admin console with real charts** — one `$facet` aggregation on the API feeds the dashboard, rendered with Recharts from API data only. Moderation covers sellers, listings, every order, every transaction, reviews and users (never your own account).
7. **Three dashboards, four challenges** — the user, seller and admin trees each render MongoDB-aggregation analytics; the floating **Bechedaw Assistant** (`/api/chat` Next.js backend route, `GEMINI_API_KEY` server-only) is grounded on real active listings fetched from Express/MongoDB plus verified platform FAQs and returns clickable listing recommendations without inventing listings; advanced backend search/filter/sort/pagination and JWT-by-JWKS + RBAC cover the other challenges.
8. **Craft floor** — light/dark theme toggle, skeleton loaders, empty states with CTAs, a custom 404 with “Return to Home”, an error boundary, equal-height card grids, `aspect-[4/3]` gallery images, toast feedback via Sonner (never `alert()`), and full mobile/tablet/desktop responsiveness.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js **16.4.6** (App Router, `src/`, webpack build) |
| React | React **19.3** with the **React Compiler** |
| Language | TypeScript 5 |
| Next features | Cache Components, Partial Prefetching, `proxy.ts` |
| Styling | Tailwind CSS **v4** + `tw-animate-css`, shadcn (Base UI / Nova) components |
| Animation | Framer Motion 14 |
| Charts | Recharts 3 |
| Auth | BetterAuth 1.7 + `@better-auth/mongo-adapter` + `jwt()` plugin |
| Feedback | Sonner 2, custom dialogs |
| Theme | `next-themes` |
| Icons | `lucide-react` |
| Data | `mongodb` driver 7 (BetterAuth persistence only — all app data goes through the Express API) |

**Companion server:** Express 5 (ESM) · MongoDB driver 7 · `jose` 6 (JWKS verification) · `stripe` + `sslcommerz-lts` · `@google/genai` · `pdfkit` · `nodemailer`.

---

## Project structure

```
src/
├─ app/
│  ├─ page.tsx                      # landing (hero slider, featured, how it works)
│  ├─ listings/                     # /listings explore + /listings/[id] detail
│  ├─ categories/ · sellers/[id]/    # category landing · public seller storefront
│  ├─ orders/                       # buyer order history
│  ├─ checkout/                     # /checkout/[orderId] + success · cancel
│  ├─ notifications/
│  ├─ about/ · contact/ · terms/ · sell/ · become-a-seller/
│  ├─ sign-in/ · sign-up/ · unauthorized/
│  ├─ dashboard/
│  │  ├─ user/                      # overview · orders · payments · wishlist · reviews · become-seller · profile
│  │  ├─ seller/                    # overview · listings (+ create/edit) · sales · purchases · profile · status
│  │  ├─ admin/                     # overview · categories · listings · orders · reviews · sellers · users (+ [id]) · transactions
│  │  └─ profile/                   # shared profile (also mounted at user/profile and seller/profile)
│  ├─ api/auth/[...all]/route.ts    # BetterAuth handler (also serves /api/auth/jwks)
│  ├─ error.tsx · not-found.tsx
│  └─ layout.tsx · globals.css      # design tokens (light + dark)
├─ components/                      # ui/ primitives + feature components
├─ lib/
│  ├─ auth.ts                       # BetterAuth server config (jwt plugin, mongo adapter)
│  ├─ auth-client.ts · auth-server.ts · guards.ts
│  ├─ api.ts · server-api.ts        # fetch helpers (client / server components)
│  ├─ motion/variants.ts            # the single motion vocabulary
│  └─ compare-store.ts              # wishlist/compare client stores
└─ proxy.ts                         # route protection (Next 16 proxy convention)
```

---

## Getting started

### Prerequisites

- **Node.js 20+** (developed on Node 26)
- A **MongoDB Atlas** cluster (or a local MongoDB) — the same database is used by both apps
- A **Google OAuth** client (only needed for the Google button)
- A **Stripe** test account and/or **SSLCommerz** sandbox store (only needed for the payment flow)

### 1. Start the API (bechedaw-server)

```bash
cd ../bechedaw-server
npm install
cp .env.example .env      # then fill in MONGODB_URI, CLIENT_URL, payment + Gemini keys
npm run seed              # idempotent demo data: 6 categories, 27 listings, 9 accounts
npm run dev               # nodemon index.js  → http://localhost:8000
```

`GET http://localhost:8000/` returns `{ ok: true, service: "bechedaw-api" }`.

### 2. Start the client

```bash
cd ../bechedaw-client
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev                  # → http://localhost:3000
```

> Both apps must run **together**. The Express server verifies JWTs by fetching the JWKS from `${CLIENT_URL}/api/auth/jwks`, so it cannot authenticate anyone while the client is down.

### Environment variables (`.env.local`)

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Express API origin, e.g. `http://localhost:8000` |
| `NEXT_PUBLIC_APP_URL` / `BETTER_AUTH_URL` | This app’s origin — also the JWT issuer/audience |
| `BETTER_AUTH_TRUSTED_ORIGINS` | Origins allowed to call BetterAuth |
| `BETTER_AUTH_SECRET` | BetterAuth signing secret |
| `BETTER_AUTH_DB_URL` / `MONGODB_URI` | MongoDB Atlas connection string |
| `DB_NAME` | Database name — `bechedaw` |
| `BETTER_AUTH_GOOGLE_CLIENT_ID` / `_SECRET` | Google OAuth credentials |
| `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED` | `true` to show the Google button |
| `NEXT_PUBLIC_IMGBB_API_KEY` | ImgBB key used by listing photo uploads |

The server-side keys it needs (`MONGODB_URI`, `DB_NAME`, `CLIENT_URL`, `PAYMENT_PROVIDER`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SSLCOMMERZ_*`, `GEMINI_API_KEY`, `SMTP_*`, `ALLOW_TEST_PAYMENTS`, `PORT`) are documented in the server repo’s `.env.example`.

### Available scripts

```bash
npm run dev        # dev server (Turbopack)
npm run build      # production build (webpack — see next.config.ts)
npm start          # serve the production build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

---

## npm packages and why each is here

### Client — dependencies

| Package | Purpose |
| --- | --- |
| `next`, `react`, `react-dom` | Framework, UI runtime (React 19.3, React Compiler on). |
| `@base-ui/react` | Unstyled accessible primitives behind the shadcn components (dialogs, menus, selects, sheets). |
| `better-auth` + `@better-auth/mongo-adapter` | Email/password + Google auth; the `jwt()` plugin issues the token the API verifies; the Mongo adapter persists sessions to Atlas. |
| `mongodb` | Driver used **only** by the BetterAuth adapter — no app data is read directly. |
| `tailwindcss`, `@tailwindcss/postcss`, `tw-animate-css` | Styling and the small set of utility keyframes the components rely on. |
| `shadcn` | Component generator / registry CLI matching the Base UI + Nova setup. |
| `class-variance-authority`, `cn` | Variant-typed class composition and conditional class merging. |
| `framer-motion` | Every animation: hero cross-fade, scroll reveals, card lift, staggered grids, popover/sheet transitions, error shake. |
| `lucide-react` | The single icon set (including the new X logo used in the footer — never the old Twitter bird). |
| `recharts` | Dashboard charts, fed exclusively by API aggregation results. |
| `sonner` | Toast notifications for every success/error (no native `alert()` anywhere). |
| `next-themes` | Light/dark theme provider and toggle. |
| `swiper` | Installed for a future touch-carousel surface; the current hero uses Framer Motion, so nothing imports it yet. |

### Client — dev dependencies

| Package | Purpose |
| --- | --- |
| `typescript`, `@types/node`, `@types/react`, `@types/react-dom` | Type checking. |
| `eslint`, `eslint-config-next` | Lint rules (`npm run lint`). |
| `babel-plugin-react-compiler` | Enables the React Compiler transform in `next.config.ts`. |

### Server — dependencies (companion repo)

| Package | Purpose |
| --- | --- |
| `express`, `cors`, `dotenv` | HTTP server, CORS allow-list, env loading. |
| `mongodb` | Official driver against Atlas (no ORM). |
| `jose` | `createRemoteJWKSet` + `jwtVerify` against the client’s JWKS. |
| `stripe`, `sslcommerz-lts` | The two payment providers behind one adapter. |
| `@google/genai` | Grounded assistant (server-only key). |
| `pdfkit` | Branded BDT PDF receipts for paid orders. |
| `nodemailer` | Optional email notifications (graceful no-op when SMTP is unset). |

---

## Examiner test accounts

The seed in `bechedaw-server` creates one account per role. Passwords differ per role as shown.

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bechedaw.com` | `Admin123` |
| Seller (approved) | `seller@bechedaw.com` | `Seller123` |
| Seller (pending) | `pending@bechedaw.com` | `Seller123` |
| Buyer | `buyer@bechedaw.com` | `Buyer123` |

Sign in with each to see the matching dashboard. The seed also includes two more approved sellers (`rima@bechedaw.com`, `sakib@bechedaw.com`) and three more buyers (`maya@bechedaw.com`, `arif@bechedaw.com`, `rumi@bechedaw.com`) so cross-account isolation can be checked, plus orders in several statuses.

**Card payments** use Stripe’s test card **`4242 4242 4242 4242`** (any future expiry, any CVC). The `pending@bechedaw.com` login is the one to use to see the “awaiting approval” seller state.

Admin Email: admin@bechedaw.com
Admin Password: Admin123
Live Site Link: https://bechedaw-client-seven.vercel.app
GitHub Repository (Server): https://github.com/zamanic/bechedaw-server
GitHub Repository (Client): https://github.com/zamanic/bechedaw-client
Server= https://bechedaw-server-sigma-one.vercel.app

---

## Additional features (beyond Assignment-10)

Optional / extra features below go beyond the core pages (most are listed in Assignment-10's optional requirements: real-time messaging, wishlist, PDF receipts, featured listings and email notifications). The graded requirements are all implemented as well; these are additions built to make the marketplace feel like a real product.

- **Dual payment adapter** — the assignment called for one gateway; this ships **both Stripe and SSLCommerz** behind a single server-side adapter (`lib/paymentProvider.js`), switchable by the `PAYMENT_PROVIDER` env var. The client never branches on the provider.
- **PDF receipts** — a branded BDT receipt PDF (`pdfkit`) is generated and download-able for every paid order.
- **Wishlist price-drop alerts** — saved items are watched, and a notification is raised when a seller lowers the price.
- **Public seller storefront** — `/sellers/[id]` gives every approved seller a shareable profile page with their live listings and rating.
- **Side-by-side compare drawer** — up to four listings can be compared on Price, Condition, Category, Location and Seller in a single slide-over, persisted in `localStorage`.
- **Real-time buyer–seller messaging** — an in-app messaging drawer threads buyer/seller conversation per order (HTTP polling, no socket infrastructure).
- **Email notifications** — the notification feed can also deliver by email through `nodemailer` when SMTP is configured; it no-ops cleanly when it is not.
- **Notification bell and centre** — a header bell with an unread badge plus a full `/notifications` page, covering moderation results, order events, payments, reviews and price drops.

---

## Deployment

Both apps run on **Vercel** (client and API). The server ships a `vercel.json` that routes to the Express export and skips `app.listen()` when `VERCEL` is set; the client needs no extra config beyond its environment variables.

**Deployed pair (project `zamanics-projects/bechedaw-client` → `https://bechedaw-client-seven.vercel.app`):**

| Variable (client, Production) | Value |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://bechedaw-server-sigma-one.vercel.app` |
| `NEXT_PUBLIC_SERVER_URL` | `https://bechedaw-server-sigma-one.vercel.app` |
| `NEXT_PUBLIC_APP_URL` | `https://bechedaw-client-seven.vercel.app` |
| `BETTER_AUTH_URL` | `https://bechedaw-client-seven.vercel.app` |
| `BETTER_AUTH_TRUSTED_ORIGINS` | `https://bechedaw-client-seven.vercel.app` |

`BETTER_AUTH_URL` (client) and `CLIENT_URL` (server, Production) **must be the exact same public origin** — that pair is the JWT issuer/audience the API verifies, and the API fetches `/api/auth/jwks` from it. After changing either, redeploy both projects. The same origin must also be allowed by the server's CORS list (it reads `CLIENT_URL`).

Deploy flow: `vercel link --yes --project bechedaw-client` (a stale `.vercel/project.json` pointing at a deleted project makes `vercel deploy` fail with a project-name error), then set env vars with `vercel env add <KEY> production --value <value> --yes --force` (`NEXT_PUBLIC_*` keys that look like credentials need `--no-sensitive`), then `vercel --prod`.

Client project environment: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_TRUSTED_ORIGINS`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_DB_URL` (or `MONGODB_URI`), `DB_NAME`, `BETTER_AUTH_GOOGLE_CLIENT_ID` / `BETTER_AUTH_GOOGLE_SECRET`, `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED`, `NEXT_PUBLIC_IMGBB_API_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `CHATBOT_REQUIRE_AUTH`. `.vercelignore` keeps `node_modules`, `.next*`, `.vercel` and `.env*` out of the upload.

> The payment webhook must be registered against `POST <api>/api/payments/webhook` with its signing secret set as `STRIPE_WEBHOOK_SECRET`; until then the success page confirms payment through `GET /api/payments/verify`.
