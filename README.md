# PixelMart Client

PixelMart is a multi-vendor digital product marketplace where users can discover, purchase, and download digital products. Sellers can publish and manage their products, while administrators manage users, seller applications, products, and platform activity.

The frontend is built with **Next.js 16**, **React 19**, **TypeScript**, **Tailwind CSS v4**, and **shadcn/ui**.

---

## Live Links

| Service | URL |
|---|---|
| Frontend | https://pixelmart-client-iota.vercel.app |
| Backend API | https://pixelmart-server-rho.vercel.app |

---

## Main Features

### Storefront & Product Discovery
- Responsive homepage with hero section and product search.
- Featured and trending approved products.
- Featured creators and verified customer reviews.
- AI-powered product recommendations.
- Explore page with search, filtering, sorting, and pagination.

### Product Details
- Product preview image gallery.
- Product descriptions and pricing.
- Discount and sale pricing information.
- Seller information and creator profiles.
- File type and file size information.
- Verified-purchase reviews.
- Add to Cart and Buy Now functionality.

### Authentication & User Profiles
- Email and password registration and login.
- Google OAuth authentication.
- Role-based navigation.
- Buyer, Seller, and Admin roles.
- Profile photo and personal profile management.
- Protected routes and authentication checks.

### Buyer Dashboard
- Buyer dashboard overview and statistics.
- Order history and order details.
- Digital product downloads.
- Cart management.
- Payment retry functionality.
- My Reviews management.

### Seller Dashboard
- Seller dashboard overview.
- Product creation and management.
- Product approval status.
- Sales and earnings analytics.
- Monthly sales and earnings charts.
- Sales history and customer reviews.
- Revenue breakdown with a 10% platform commission.

### Admin Dashboard
- Admin analytics and dashboard statistics.
- User management and role management.
- Block and unblock users.
- Seller application approval and rejection.
- Product moderation.
- Order and payment management.
- Review moderation.

### Cart & Payment
- Persistent shopping cart.
- Live cart item count.
- Server-calculated checkout summary.
- Stripe Checkout integration.
- Payment success, failed, and cancelled pages.
- Server-side payment confirmation.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Frontend framework and App Router |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling |
| shadcn/ui | Reusable UI components |
| Base UI | Accessible UI primitives |
| Framer Motion | Animations and transitions |
| Lucide React | Icons |
| Better Auth | Authentication client |
| MongoDB | Database integration |
| Stripe | Payment processing |
| Vercel | Frontend deployment |

---

## npm Packages

### Runtime Dependencies

| Package | Purpose |
|---|---|
| `next` | Next.js application framework |
| `react` | UI library |
| `react-dom` | React DOM rendering |
| `better-auth` | Authentication client |
| `@better-auth/mongo-adapter` | Better Auth MongoDB adapter |
| `mongodb` | MongoDB driver |
| `framer-motion` | Animations |
| `lucide-react` | Icon library |
| `sonner` | Toast notifications |
| `@base-ui/react` | Headless UI primitives |
| `tailwind-merge` | Tailwind class merging |
| `clsx` | Conditional class names |
| `class-variance-authority` | Component variants |
| `tw-animate-css` | Animation utilities |

### Development Dependencies

- `typescript`
- `eslint`
- `eslint-config-next`
- `tailwindcss`
- `@tailwindcss/turbopack`
- `@types/react`
- `@types/react-dom`
- `@types/node`
- `babel-plugin-react-compiler`
- `shadcn`

---

## Project Structure

```text
pixelmart-client/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   ├── buyer/
│   │   ├── seller/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── orders/
│   │   ├── products/
│   │   ├── creators/
│   │   ├── login/
│   │   ├── signup/
│   │   ├── profile/
│   │   ├── about/
│   │   ├── contact/
│   │   ├── privacy/
│   │   ├── terms/
│   │   ├── become-a-seller/
│   │   ├── unauthorized/
│   │   ├── globals.css
│   │   └── layout.tsx
│   │
│   ├── components/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── buyer/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── dashboard/
│   │   ├── home/
│   │   ├── layout/
│   │   ├── orders/
│   │   ├── products/
│   │   ├── profile/
│   │   ├── seller/
│   │   └── ui/
│   │
│   ├── hooks/
│   └── lib/
│
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

## Installation

Clone the frontend repository:

```bash
git clone https://github.com/mohammadroni0187-arch/pixelmart-client.git
```

Navigate to the project directory:

```bash
cd pixelmart-client
```

Install dependencies:

```bash
npm install
```

---

## Environment Variables

Create a `.env.local` file in the frontend project root.

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Backend API origin |

Example:

```env
NEXT_PUBLIC_API_URL=https://pixelmart-server-rho.vercel.app
```

**Important:**
- Keep private API keys and database credentials in the backend environment.
- Never expose secret keys through `NEXT_PUBLIC_` variables.
- Configure Better Auth and MongoDB environment variables in the backend project.
- Configure `GEMINI_API_KEY` in the backend environment for AI recommendations.

---

## Development Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run typecheck` | Run TypeScript checks |
| `npm run lint` | Run ESLint |
| `npm run build` | Create a production build |
| `npm start` | Start the production server |

Start the local development server:

```bash
npm run dev
```

Frontend runs at:

```text
http://localhost:3000
```

The backend development server runs at:

```text
http://localhost:5000
```

---

## API & Authentication Integration

- Production API requests use same-origin `/api/*` routes through Next.js rewrites.
- Next.js forwards API requests to the configured backend origin.
- Development API requests use the backend origin directly.
- Better Auth handles user authentication and session management.
- User roles and account status are used for role-based navigation and protected routes.
- Protected pages require the appropriate authentication and authorization.
- Checkout uses Stripe's hosted checkout page.
- Payment confirmation is verified by the backend before showing a successful payment status.

---

## Deployment

### Frontend Deployment

The frontend is deployed on Vercel.

Live URL:

https://pixelmart-client-iota.vercel.app

Configure the following environment variable in Vercel:

```env
NEXT_PUBLIC_API_URL=https://pixelmart-server-rho.vercel.app
```

### Backend Deployment

The backend is deployed separately.

Live API URL:

https://pixelmart-server-rho.vercel.app

Configure the required backend environment variables, including:

- `MONGODB_URI`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `CLIENT_URL`
- `API_PUBLIC_URL`
- `GEMINI_API_KEY`
- Stripe credentials
- Cloudinary credentials
- Google OAuth credentials (if Google Login is enabled)

Keep all secret values private.

### Google OAuth Configuration

For Google OAuth, configure the frontend origin and the Better Auth callback URL in Google Cloud Console.

Authorized JavaScript origin:

```text
https://pixelmart-client-iota.vercel.app
```

Authorized redirect URI:

```text
https://pixelmart-client-iota.vercel.app/api/auth/callback/google
```

---

## Related Repository

**Backend Repository:**  
https://github.com/mohammadroni0187-arch/pixelmart-server

**Frontend Repository:**  
https://github.com/mohammadroni0187-arch/pixelmart-client

---

## License

This project was developed as an educational full-stack marketplace project.