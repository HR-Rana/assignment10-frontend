# Bechedaw.com — Frontend (`bechedaw-client`)

**Bechedaw.com** (বেচে দাও — “sell it”) is a community buy & sell marketplace for Bangladesh. Verified sellers list pre-loved and new items, buyers search, chat with **Bechedaw Assistant**, pay through a server-verified checkout, and track delivery — while admins moderate users, listings, categories, orders, payments and reviews from a rich analytics dashboard.

This repository is the **Next.js App Router frontend**. The Express + MongoDB API lives in a separate repository: [`HR-Rana/assignment10-backend`](https://github.com/HR-Rana/assignment10-backend).

| | |
|---|---|
| **Project** | Bechedaw.com — Community Buy & Sell Marketplace |
| **Frontend repo** | https://github.com/HR-Rana/assignment10-frontend |
| **Backend repo** | https://github.com/HR-Rana/assignment10-backend |
| **Live site URL** | _Not deployed yet — placeholder: `https://bechedaw.vercel.app` (replace after deploying with the steps below)_ |
| **Live API URL** | _Placeholder: `https://bechedaw-api.onrender.com`_ |
| **Stack** | Next.js 16 (App Router), React 19, JavaScript/JSX only (**no TypeScript**), Tailwind CSS v4, DaisyUI 5, Motion, Recharts, BetterAuth React client |

---

## 1. Purpose

The frontend turns every marketplace rule into a clear, responsive, Bengali-flavoured but professional English experience:

- **Buyers** discover listings with URL-synced search, filters, sort and pagination, add items to a wishlist, check out, pay, confirm delivery and review sellers.
- **Sellers** apply for a seller account (with document upload), list items with photos, edit or remove them safely, and ship / deliver paid orders from a sales workspace.
- **Admins** see platform-wide analytics and moderate every part of the marketplace: users, seller applications, listings, categories, orders, refunds, transactions and reviews.
- **Everyone** gets a helpful AI shopping assistant that only ever recommends real, live listings returned by the backend.

---

## 2. Key features

### Public site
- **Home** — animated hero (“Start Selling”, “Explore Listings”), dynamic featured listings (skeleton + empty states), 4-step How It Works, popular categories, Why Choose Bechedaw, dynamic testimonials and a closing CTA.
- **Browse Listings** — full-text search (title/description), category, min/max price, condition, location, sort by newest / price ↑ / price ↓ / popularity (views) and pagination. All filter state is synced to the URL so back/forward and sharing work; at least 2 pages of results.
- **Listing Details** — image gallery, price, condition, seller trust card with rating and reviews, wishlist button, view counter and a **Buy now** checkout dialog.
- **Category Page** — active categories directory and per-category listings.
- **Bechedaw Assistant** — floating chat widget available on every public page. Calls only the backend (`/api/assistant/chat`); replies stream in with loading and error states; recommended listing cards are real database listings.
- **Auth pages** — Login and Register (choose **Buy** or **Sell** role) with client + server validation, password rules (min 6 chars, upper + lowercase), unique email errors and safe `?next=` redirects.
- **Become a Seller** — public marketing page with guidelines and the in-dashboard application flow (business details + NID/document upload).
- **About, Contact, Terms** (with privacy section), custom **404**, **Unauthorized (403)** and loading skeletons.
- **Navbar** — logo, Home / Browse Listings / Categories / About / Contact, search box, Login / Register. After login: notification bell dropdown and profile-image dropdown (role dashboard, My Listings for sellers, My Orders, Profile Settings, Logout). Mobile hamburger menu included.
- **Footer** — logo + description, quick links, About / Contact / Terms, contact details, social icons (including the **new X logo**), copyright and a newsletter UI.

### Dashboards (role-aware, responsive, with sidebar + header + charts)
- **Buyer (`/dashboard/user`)** — overview stats, spending trend, order-status breakdown, recent orders and reviews; My Orders (list + detail with timeline, payments, cancel and confirm-delivery actions), Wishlist, My Reviews, Become a Seller application flow.
- **Seller (`/dashboard/seller`)** — sales analytics (monthly revenue trend, order mix, listing health, top listings, rating strip), My Listings (search/status/sort, create/edit listing with up to 5 images, soft-delete with confirmation), Orders / Sales workspace (filter by status and payment, ship / mark delivered with a note, sale detail modal).
- **Admin (`/dashboard/admin`)** —
  - **Overview**: revenue trend, order-status donut, new listings vs new users, seller application approvals vs rejections, listing status, popular categories, payment health and quick moderation links.
  - **Users**: search + role / sellerStatus / banned filters, promote to seller, ban / unban, pagination, account detail page with orders, listings, reviews, applications (approve / reject with document preview) and contact/business info.
  - **Sellers**: seller cards with stats, application document preview and approve / reject dialogs with a required reason.
  - **Listings**: search, status / category / condition / featured filters, seller deep-link, approve, reject with reason, feature / unfeature, soft-remove (order history preserved) and an “include removed” toggle.
  - **Categories**: create / edit (name, description, cover image URL or upload, active toggle), inline enable / disable, and delete with server-side protection — categories with listings return a friendly `409` message and an “Deactivate instead” shortcut.
  - **Orders**: search, status, payment status and date range filters; order detail with buyer/seller contacts, item snapshot, delivery address, status timeline, payment records with gateway responses, review and a **Refund** dialog for paid orders.
  - **Transactions**: filtered totals (attempted / paid / refunded) plus every payment attempt with gateway, status and links to its order.
  - **Reviews**: search + rating filter, delete abusive reviews with confirmation and automatic rating recalculation on the server.
- **Profile Settings (`/dashboard/profile`)** — shared profile editor (name, phone, address, profile image; approved sellers can also edit business name/description).

### UX & engineering
- Loading skeletons, error states with retry, empty states, toast notifications (sonner) and confirmation dialogs for destructive actions.
- Fully responsive layouts, accessible labels/focus styles, reduced motion friendly.
- All API calls go through `useFetch` / `authedApi` with `Authorization: Bearer <jwt>`; a `401` triggers one token refresh, a `403` for banned accounts signs the user out with the server's message.
- Safe redirect helper `safeNext()` only allows same-origin paths (open-redirect protection).

---

## 3. npm packages used

| Package | Version | Why |
|---|---|---|
| `next` | 16.5.3 | App Router, server components, rewrites, metadata, fonts |
| `react`, `react-dom` | 19.3.1 | UI runtime |
| `better-auth` | 1.7.32 | React auth client (sign-in/up/out, session cookie, JWT token fetch) |
| `tailwindcss` + `@tailwindcss/postcss` | 4.3.5 | Utility-first styling (v4 CSS-first config) |
| `daisyui` | 5.8.3 | Component classes on a custom `bechedaw` theme |
| `motion` | 15.0.3 | Entrance, hover and hero animations |
| `recharts` | 3.11.3 | Dashboard charts (area, bar, stacked bar, donut) |
| `lucide-react` | 1.96.0 | Icon set (brand icons such as X are inline SVGs) |
| `sonner` | 2.0.8 | Toast notifications |
| `react-hook-form` + `@hookform/resolvers` | 7.71.1 / 5.2.2 | Performant forms with field-level errors |
| `zod` | 4.6.7 | Client-side schema validation mirroring the server |

No TypeScript packages, no AI SDK on the client (Gemini is called **only** from the backend).

---

## 4. Route map

| Area | Routes |
|---|---|
| Public | `/`, `/listings`, `/listings/[id]`, `/categories`, `/categories/[slug]`, `/about`, `/contact`, `/become-seller`, `/terms`, `/login`, `/register`, `/unauthorized`, `not-found` |
| Buyer | `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/orders/[id]`, `/dashboard/user/wishlist`, `/dashboard/user/reviews`, `/dashboard/user/become-seller` |
| Seller | `/dashboard/seller`, `/dashboard/seller/listings`, `/dashboard/seller/listings/new`, `/dashboard/seller/listings/[id]/edit`, `/dashboard/seller/orders`, `/dashboard/seller/sales`, `/dashboard/seller/profile` (redirects to shared profile) |
| Admin | `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/users/[id]`, `/dashboard/admin/sellers`, `/dashboard/admin/listings`, `/dashboard/admin/categories`, `/dashboard/admin/orders`, `/dashboard/admin/orders/[id]`, `/dashboard/admin/transactions`, `/dashboard/admin/reviews` |
| Shared | `/dashboard` (redirects to the role home), `/dashboard/profile`, `/checkout/mock/[transactionId]` (local mock gateway) |

---

## 5. Running locally

```bash
npm install
# create .env.local with the variables below (never committed)
npm run dev                    # http://localhost:3000
```

The client proxies `/api/*` to the Express API via a Next.js rewrite in `next.config.mjs`, so BetterAuth cookies stay **first-party**. Start the backend first (zero-config option):

```bash
# in the backend repo
npm install
npm run dev:memory             # API on http://localhost:5000 with persistent local MongoDB (backend/.mongo-memory), auto-seeded
```

Environment variables (create `.env.local` locally and add the same keys in the Vercel dashboard):

| Variable | Description |
|---|---|
| `BACKEND_URL` | URL of the Express API (default `http://localhost:5000`). All `/api/*` requests are rewritten here. |
| `NEXT_PUBLIC_APP_URL` | Public URL of this site (used for metadata and the BetterAuth browser client). Leave empty locally. |

Production build: `npm run build && npm start`.

---

## 6. Test credentials

Seeded by the backend (`npm run seed` or `npm run dev:memory`):

| Role | Email | Password | What to try |
|---|---|---|---|
| **Admin** | `admin@bechedaw.com` | `Admin@12345` | Full admin dashboard: moderate users, sellers, listings, categories, orders, refunds, transactions and reviews |
| **Buyer** | `buyer@bechedaw.com` | `Demo@12345` | Orders, wishlist, reviews, confirm delivery, become-seller application |
| **Seller (approved)** | `seller@bechedaw.com` | `Demo@12345` | Seller dashboard, listings (create / edit / delete), sales and shipping |
| Buyer 2 | `rahim@bechedaw.com` | `Demo@12345` | Additional order history |
| Seller 2 (approved) | `seller2@bechedaw.com` | `Demo@12345` | Second shop for cross-seller testing |
| Applicant (pending) | `applicant@bechedaw.com` | `Demo@12345` | Pending seller application for admin approval testing |
| Rejected applicant | `rejected@bechedaw.com` | `Demo@12345` | Re-apply flow |

---

## 7. Project structure

```
frontend/
├─ public/images/seed/       # Seed listing photos, category covers, avatars
├─ src/
│  ├─ app/                   # App Router routes (see route map), loading/error/not-found
│  ├─ components/
│  │  ├─ admin/              # DocView, ApplicationDecisionDialog
│  │  ├─ assistant/          # Bechedaw Assistant widget, open bus
│  │  ├─ auth/               # Shared auth form pieces
│  │  ├─ charts/             # Recharts wrappers (TrendAreaChart, GroupedBarChart, DonutChart)
│  │  ├─ dashboard/          # DashboardShell, shared UI (Panel, SearchInput, FilterSelect, PillTabs, InfoRow, BarMeter…)
│  │  ├─ home/               # Landing page sections
│  │  ├─ layout/             # Navbar, Footer
│  │  ├─ listings/           # Listing cards, filters, PurchaseDialog
│  │  ├─ providers/          # AuthProvider (user + JWT + authedApi)
│  │  ├─ seller/             # ListingForm, SalesClient
│  │  └─ ui/                 # Buttons, Modal, ConfirmDialog, Pagination, StatusBadge, Skeleton, SmartImage…
│  └─ lib/                   # api.js, auth-client.js, hooks.js, format.js, constants.js, useCheckout.js
├─ next.config.mjs           # /api/* rewrite to BACKEND_URL, image config
└─ jsconfig.json             # "@/*" path alias
```

---

## 8. How auth works in the browser

1. `AuthProvider` calls `authClient.getSession()` and, when a session exists, `fetchJwtToken()` (`GET /api/auth/token` through the same-origin rewrite).
2. `authedApi(path, options)` sends `Authorization: Bearer <jwt>`, shows JSON or `FormData`, and on `401` refreshes the token once and retries.
3. The backend verifies the JWT against BetterAuth's JWKS and loads the user fresh from MongoDB on every request, so role changes, bans and seller approvals apply immediately.
4. `AuthProvider` exposes helpers (`isAdmin`, `isApprovedSeller`, `refreshUser`, `signOut`) used by the dashboard shell to gate routes and redirect to `/unauthorized` when needed.

---

## 9. Payments in the UI

- **Local / demo (`PAYMENT_MODE=mock`)**: after “Buy now”, the buyer is sent to `/checkout/mock/[transactionId]` where they can confirm or cancel the payment. The backend marks the payment `paid`/`failed` and moves the order forward. Mock payments are rejected by the server whenever `NODE_ENV=production`.
- **Production (`PAYMENT_MODE=sslcommerz`)**: the backend returns the SSLCommerz gateway URL and the browser is redirected there. SSLCommerz returns the buyer to the backend callback URLs, which re-verify the payment server-side before the buyer is sent back to `/dashboard/user/orders/[id]`.

---

## 10. Deployment guidelines (Vercel)

1. Push this repository to GitHub (already at `HR-Rana/assignment10-frontend`).
2. In Vercel: **Add New → Project → Import** this repo. Framework preset: **Next.js** (build `npm run build`, install `npm install`, output auto-detected).
3. Environment variables:
   - `BACKEND_URL` = public HTTPS URL of the deployed Express API (e.g. `https://bechedaw-api.onrender.com`).
   - `NEXT_PUBLIC_APP_URL` = the public site URL (e.g. `https://bechedaw.vercel.app`).
4. On the backend set `CLIENT_URL`, `BETTER_AUTH_URL` and `BETTER_AUTH_TRUSTED_ORIGINS` to the same public site URL so cookies and JWT issuer/audience match.
5. SPA refresh safety: every page is a real Next.js route; dynamic pages (`/listings/[id]`, `/categories/[slug]`, `/dashboard/**/[id]`) are server-rendered on demand, so refreshing or opening a deep link directly never 404s on the host.
6. Verify after deploy: sign in with each role, refresh a dashboard deep link, and (with SSLCommerz sandbox credentials) complete a test payment.

> Live deployment is pending hosting credentials; the steps above are the complete checklist. Mock payments are automatically disabled in production by the backend.

---

## 11. Notes & limitations

- **No live URL yet** — the assignment environment had no Vercel/Atlas/SSLCommerz/Gemini accounts or credentials, so the live URL fields above are placeholders. Everything else (build, API integration, mock payment flow) is verified locally.
- The custom “bechedaw” DaisyUI theme and utility components live in `src/app/globals.css`; brand icons in the footer are inline SVGs because `lucide-react` does not ship brand logos.
- The floating assistant degrades gracefully: when no `GEMINI_API_KEY` is configured on the backend, it still replies with deterministic recommendations from real listings and reports `provider: "local"`.
