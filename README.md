# PixelMart Client

Frontend web application for **PixelMart**, a digital product marketplace built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **shadcn/ui** (`@base-ui/react`).

---

## Live Site

| | URL |
|---|---|
| **Frontend (live URL)** | _deployment pending — paste the production URL here before submission_ |
| **Backend API (live URL)** | _deployment pending — paste the production API URL here before submission_ |

> Replace both placeholders as soon as the deployment exists. During local
> development the app runs on `http://localhost:3000` (client) against
> `http://localhost:5000` (server).

---

## Features

- **Storefront & Discovery**: Live search, six newest approved featured products, sales-ranked trending products, featured creators, AI recommendations sourced from approved listings, verified customer reviews, and a fully filtered Explore page.
- **Creator Profiles**: Public creator profiles with published products, linked from product details.
- **Product Details**: Thumbnail + selectable preview image gallery with deterministic category-art fallback, sale/discount pricing, seller name & verified indicator, file type & size, verified-purchase reviews, and Cart / Buy Now actions.
- **Authentication & Profile**: Email/password sign-in & sign-up, profile photo upload/URL, optional Google OAuth, safe `?redirect=` return URLs, and `/profile` management for display name, image, private phone, and creator bio (email remains read-only).
- **Buyer Dashboard (`/buyer`)**: Overview stats, order history, order detail with Stripe payment retry and signed digital file downloads, saved cart, and My Reviews.
- **Seller Dashboard (`/seller`)**: MongoDB-aggregated monthly sales/earnings chart, best-selling products, 10%/90% revenue breakdown, sales ledger, product management, and customer reviews.
- **Admin Dashboard (`/admin`)**: MongoDB-aggregated analytics, product queues for all moderation statuses with approve/reject/archive/delete, seller application management, user role & block management, and review moderation.
- **Cart & Checkout**: Persistent buyer cart synced with a live navbar item count badge, server-calculated order summary, Stripe Checkout redirect, and verified Order Success / Failed / Cancelled pages.

---

## Technology Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack, Cache Components)
- **UI**: React 19, Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide icons, Framer Motion
- **Language**: TypeScript 5
- **Auth Client**: Better Auth React client (`better-auth/react`)

---

## npm Packages

**Runtime dependencies**

| Package | Purpose |
|---|---|
| `next` | App Router framework (React 19, Turbopack) |
| `react`, `react-dom` | UI runtime |
| `better-auth`, `@better-auth/mongo-adapter` | Authentication client + MongoDB adapter (shared with the server) |
| `framer-motion` | Viewport reveals and hover animations |
| `lucide-react` | Icon set (including the X/Twitter mark) |
| `sonner` | Toast notifications |
| `tailwind-merge`, `clsx`, `class-variance-authority`, `cn` | Tailwind class utilities |
| `@base-ui/react` | Headless primitives behind shadcn/ui |
| `shadcn` | shadcn/ui component tooling |
| `mongodb` | Types/shared driver utilities |
| `tw-animate-css` | Tailwind animation helpers |

**Dev dependencies**: `typescript`, `eslint`, `eslint-config-next`, `tailwindcss`, `@tailwindcss/turbopack`, `@types/react`, `@types/react-dom`, `@types/node`, `babel-plugin-react-compiler`.

---

## Folder Structure

```text
pixelmart-client/
├── src/
│   ├── app/
│   │   ├── admin/                  # Admin dashboard routes (overview, products, applications, users, orders, payments, reviews)
│   │   ├── buyer/                  # Buyer dashboard routes (overview, orders, downloads, cart, reviews)
│   │   ├── seller/                 # Seller dashboard routes (overview, products, new, edit, sales)
│   │   ├── cart/ & checkout/       # Cart & Checkout summary pages
│   │   ├── orders/                 # Order history, detail, success, failed, cancelled pages
│   │   ├── products/               # Explore products & dynamic /products/[id] details
│   │   ├── creators/[id]/          # Public creator profiles
│   │   ├── login/, signup/, profile/
│   │   ├── about/, contact/, privacy/, terms/, become-a-seller/, unauthorized/
│   │   ├── globals.css             # Tailwind v4 & semantic design tokens
│   │   └── layout.tsx              # Root layout with Navbar & Footer
│   ├── components/
│   │   ├── admin/                  # Admin dashboard views & shell
│   │   ├── auth/                   # Login, signup, Google button, auth shell
│   │   ├── buyer/                  # Buyer dashboard views & shell
│   │   ├── cart/ & checkout/       # Cart & checkout views
│   │   ├── dashboard/              # Shared DashboardShell, sidebar, stat cards
│   │   ├── home/                   # Hero showcase, search, trending, featured reviews
│   │   ├── layout/                 # Navbar (with live cart badge), ProfileMenu, Footer
│   │   ├── orders/                 # Order list, detail, status badge, result views
│   │   ├── products/               # ProductCard, ProductDetails, ProductMediaGallery, ProductReviews
│   │   ├── profile/                # ProfileView
│   │   ├── seller/                 # Seller dashboard views & product form
│   │   └── ui/                     # Reusable UI primitives (Button, Card, Badge, Input, UserAvatar)
│   ├── hooks/                      # usePagedList shared pagination hook
│   └── lib/                        # Typed API clients & helpers (products, cart, orders, admin, seller, buyer, images, auth-client)
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Installation

```bash
cd pixelmart-client
npm install
```

Create `.env` (or `.env.local`) in `pixelmart-client/`:

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes in production | Backend origin used by the production same-origin `/api/*` rewrite; direct backend origin in development |

Configure `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, and `MONGODB_URI` only in
`pixelmart-server`. In production, `BETTER_AUTH_URL` must be the frontend origin
because the browser reaches Better Auth through the same-origin API rewrite.

AI provider keys belong only in the backend environment. Set `GEMINI_API_KEY`
in `pixelmart-server`; never expose these through
`NEXT_PUBLIC_*` variables. If neither is configured, the recommendation panel
shows the API's not-configured message.

---

## Development Commands

```bash
npm run dev        # Start Next.js dev server on http://localhost:3000
npm run typecheck  # TypeScript check (tsc --noEmit)
npm run lint       # ESLint check
npm run build      # Production build (next build)
npm start          # Serve production build
```

---

## API & Auth Integration

- Production API calls use same-origin `/api/*` and are rewritten by Next.js to `NEXT_PUBLIC_API_URL`; this keeps auth cookies first-party. Development calls use the backend origin directly.
- `authClient` (`src/lib/auth-client.ts`) connects to the proxied Better Auth endpoints and infers `user.role` and `user.isBlocked`.
- Private routes (`/profile`, `/cart`, `/checkout`, `/orders/*`, `/buyer/*`, `/seller/*`, `/admin/*`) enforce authentication and role checks and redirect guests to `/login?redirect=...`.
- Checkout redirects to Stripe's hosted checkout page (`*.stripe.com`), and `/orders/success` verifies payment server-side via `POST /api/payments/stripe/confirm` before displaying a paid status.

---

## Deployment

1. Deploy `pixelmart-server` first and note its public HTTPS URL.
2. Set the frontend's production `NEXT_PUBLIC_API_URL` to that backend origin.
3. Set backend `CLIENT_URL` to the frontend origin and `BETTER_AUTH_URL` to that same frontend origin. Keep `API_PUBLIC_URL` pointed at the backend for payment callbacks.
4. If using Google OAuth, register `{BETTER_AUTH_URL}/api/auth/callback/google` as the Google authorized redirect URI.
5. Build and start:
   ```bash
   npm ci
   npm run build
   npm start
   ```
