# PixelMart Client

Frontend web application for **PixelMart**, a digital product marketplace built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **shadcn/ui** (`@base-ui/react`).

---

## Features

- **Storefront & Discovery**: Dark-accent hero with live showcase and search, trending products, verified customer reviews, and an Explore page with search, category, price range, minimum rating, file type, on-sale filters, sorting, and pagination.
- **Product Details**: Thumbnail + selectable preview image gallery with deterministic category-art fallback, sale/discount pricing, seller name & verified indicator, file type & size, verified-purchase reviews, and Cart / Buy Now actions.
- **Authentication & Profile**: Email/password sign-in & sign-up, optional profile photo upload/URL with live preview, conditional Google OAuth button, safe `?redirect=` return URLs, and `/profile` management for updating display name and avatar.
- **Buyer Dashboard (`/buyer`)**: Overview stats, order history, order detail with Stripe payment retry and signed digital file downloads, saved cart, and My Reviews.
- **Seller Dashboard (`/seller`)**: Revenue & 10%/90% commission breakdown, sales ledger, product creation/editing (private file upload + public thumbnail upload), and customer reviews view.
- **Admin Dashboard (`/admin`)**: MongoDB-aggregated platform analytics & charts, pending product approval/rejection, seller application approval/rejection, user role & block management, read-only order and payment ledgers, and review moderation with restore.
- **Cart & Checkout**: Persistent buyer cart synced with a live navbar item count badge, server-calculated order summary, Stripe Checkout redirect, and verified Order Success / Failed / Cancelled pages.

---

## Technology Stack

- **Framework**: Next.js 16.5 (App Router, Turbopack, Cache Components)
- **UI**: React 19, Tailwind CSS v4, shadcn/ui (`@base-ui/react`), Lucide icons
- **Language**: TypeScript 5
- **Auth Client**: Better Auth React client (`better-auth/react`)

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
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of `pixelmart-server` (e.g. `http://localhost:5000`) |
| `BETTER_AUTH_URL` | Recommended | Auth server URL matching backend (`http://localhost:5000`) |
| `BETTER_AUTH_SECRET` | Recommended | Shared Better Auth secret (never commit actual secrets) |
| `MONGODB_URI` | Optional | MongoDB URI if using Next-side auth route |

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

- All API calls use `credentials: "include"` against `NEXT_PUBLIC_API_URL` (`src/lib/api.ts`).
- `authClient` (`src/lib/auth-client.ts`) connects to Better Auth on `pixelmart-server` and infers `user.role` and `user.isBlocked`.
- Private routes (`/profile`, `/cart`, `/checkout`, `/orders/*`, `/buyer/*`, `/seller/*`, `/admin/*`) enforce authentication and role checks and redirect guests to `/login?redirect=...`.
- Checkout redirects to Stripe's hosted checkout page (`*.stripe.com`), and `/orders/success` verifies payment server-side via `POST /api/payments/stripe/confirm` before displaying a paid status.

---

## Deployment

1. Deploy `pixelmart-server` first and note its public HTTPS URL.
2. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL and ensure the frontend origin is included in the backend's `CLIENT_URL` / `CLIENT_ORIGINS`.
3. Build and start:
   ```bash
   npm ci
   npm run build
   npm start
   ```
