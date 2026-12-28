# Zarge — E-Commerce Platform

Full-featured e-commerce platform for fashion, formal/semi-formal apparel, and home textiles, built end-to-end with Next.js. Includes a public storefront, a full admin dashboard, order/payment processing, and multi-channel customer notifications.

## Tech Stack

- **Next.js 14** (App Router)
- **React 18** + **TypeScript**
- **Tailwind CSS** (custom dark luxury theme) + **Shadcn/UI** + **Radix UI**
- **Framer Motion** & **Lenis** (animations & smooth scroll)
- **Neon Serverless PostgreSQL** (database, no ORM — raw SQL via `pg`/`@neondatabase/serverless`)
- **NextAuth v5** (admin authentication)
- **Vercel Blob** (image & media storage)
- **Stripe** (card payments) + manual bank transfer (with screenshot verification)
- **Resend** + **Nodemailer/Hostinger SMTP** (transactional email)
- **WhatsApp Cloud API** (order notifications)
- **Tiptap** (rich text editor for admin content)

## What's Been Built

### Storefront
- Home page with hero video/banner, featured products, promo banner
- Product listing, category pages, and search with filters (grid layout switcher, toolbar)
- Product detail pages with image gallery, variants (size/color/material), size charts, and FAQ sections
- Customer reviews with star ratings and review submission
- Cart (persisted via context) and multi-step checkout
- Stripe card checkout **and** manual bank transfer checkout (verified with the customer by phone)
- Order confirmation, order lookup/tracking by order number
- Static pages: About, Contact, Privacy Policy, Terms, Shipping Policy, Exchange Policy
- Contact form wired to email/database
- Auto-generated sitemaps (static, collections)

### Admin Dashboard (role-protected via NextAuth + middleware)
- Secure admin login, session-based route protection for `/admin` and `/api/admin`
- Product management: create/edit/delete, variants, images, categories, SEO fields, FAQs
- Category management with nested category tree
- Sales & discount code management (percentage/fixed codes, sale campaigns)
- Order management with status updates and audit trail
- Customer message inbox (from contact form)
- Review moderation
- Site settings: store name/branding, shipping rates, payment methods, checkout rates, promo banner, legal policy pages, size chart uploads
- Sitemap regeneration tool
- Admin password management

### Backend / Infrastructure
- Hand-written PostgreSQL schema (`scripts/schema.sql`) covering: users, accounts/sessions (NextAuth), categories, products, variants, product images, carts/cart items, orders/order items, audit logs, reviews, site settings, discount codes
- REST API routes under `app/api` for products, categories, cart, checkout, discount codes, sales, contact, settings (shipping/payment/checkout rates), uploads, and Stripe webhooks
- Automatic stock decrement on order placement
- Order notifications sent over email (Resend/SMTP) and WhatsApp (Meta Cloud API), with retry/backoff on WhatsApp sends
- Order email tells the customer the shop will call to verify and confirm the order (and any bank transfer)
- Image uploads via Vercel Blob with drag-and-drop (`react-dropzone`), including Next.js `Image`-optimized rendering
- DB migration runner and seed/setup scripts (admin creation, reviews table, discount codes table, site settings table, test product data)

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables** in `.env.local`:
   - `DATABASE_URL`, `DATABASE_URL_UNPOOLED` — Neon Postgres connection strings
   - `BLOB_READ_WRITE_TOKEN` — Vercel Blob storage
   - `NEXTAUTH_SECRET`, `NEXTAUTH_URL` — NextAuth admin auth
   - `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` — Stripe payments
   - `RESEND_API_KEY`, `RESEND_FROM_EMAIL` — transactional email (Resend)
   - `HOSTINGER_SMTP_HOST`, `HOSTINGER_SMTP_PORT`, `HOSTINGER_SMTP_USER`, `HOSTINGER_SMTP_PASS` — fallback/alternate SMTP
   - `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` — WhatsApp order notifications
   - `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SITE_URL` — public site URLs
   - `NEXT_PUBLIC_META_PIXEL_ID` — Meta pixel (optional; production falls back to `2420657445362074`, and `npm run dev` sends nothing unless this is set)

3. **Run database migrations:**
   ```bash
   npm run db:migrate
   ```

4. **Create an admin user:**
   ```bash
   npm run create-admin
   ```

5. **Start the development server:**
   ```bash
   npm run dev
   ```

## Database

This project uses **Neon Serverless PostgreSQL** directly (no Prisma/ORM). The schema lives in `scripts/schema.sql` and covers auth, catalog, cart, orders, reviews, discount codes, and site settings.

```bash
npm run db:migrate                    # apply schema.sql
npm run create-admin                  # create an admin user
npm run create-reviews-table          # add reviews table (if migrating an older DB)
npm run create-discount-codes-table   # add discount codes table (if migrating an older DB)
npm run add-bank-transfer-discount-column   # add the bank transfer discount to orders (if migrating an older DB)
```

## Project Structure

```
├── app/                        # Next.js App Router
│   ├── admin/                  # Admin dashboard (login + protected routes)
│   ├── api/                    # API routes (public + /admin)
│   ├── product/, category/, cart/, checkout/, orders/, search/, sale/
│   └── about, contact, privacy-policy, terms, shipping-policy, exchange-policy
├── components/
│   ├── admin/                  # Admin forms & management UIs
│   ├── product/, category/, home/, search/, seo/, layout/
│   └── ui/                     # Shadcn/Radix-based primitives
├── context/                    # Cart context (client state)
├── lib/                        # DB, auth, email, WhatsApp, blob, helpers
└── scripts/                    # Schema, migrations, seed/setup scripts
```

## Deployment

Deploy to Vercel:

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables (see Setup above)
4. Deploy

Database connections automatically use Neon's serverless connection pooling in production.
