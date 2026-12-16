# The Threaded Bloom & Petals — Handcrafted Soy Candles, Bouquets & Table Decor

A complete, animated, mobile-first Next.js App Router e-commerce storefront and studio admin dashboard built for an artisanal candle and flower bouquet brand in India (customisable for any `[BRAND NAME]` and `[CITY, INDIA]` via `src/config/brand.ts` and `.env`).

## Tech Stack
- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS with warm cream (`#FBF5EC`), blush pink, dusty rose, sage green, gold, and charcoal palette + `Cormorant Garamond`, `Playfair Display`, and `DM Sans`
- **Motion & Scroll**: Framer Motion, GSAP ScrollTrigger (pinned horizontal candle shelf), Lenis inertia smooth scroll, custom desktop cursor, magnetic buttons, intro candle preloader, fly-to-cart & petal-burst animations
- **Database**: Supabase PostgreSQL (`supabase/schema.sql`) with automatic in-memory seeded demo fallback when Supabase keys are not yet set
- **Media**: Cloudinary WebP helper (`src/lib/cloudinary.ts`) with bespoke local SVG studio illustrations in `public/images/`
- **Payments**: Razorpay (UPI, cards, netbanking + optional Cash on Delivery) with server-side HMAC verification

## Folder Structure
```text
├── public/images/                 # Editorial SVG studio artwork for candles, bouquets, combos, occasions, story & IG
├── supabase/schema.sql            # Complete PostgreSQL schema + RLS policies for Supabase
├── src/
│   ├── app/
│   │   ├── api/                   # REST endpoints (products, reviews, orders, custom-orders, pincodes, coupons, blocked-dates, razorpay, admin/auth)
│   │   ├── admin/                 # Password-protected Studio Admin Dashboard
│   │   ├── bouquets/              # Bouquet catalog & [slug] detail page with Product JSON-LD
│   │   ├── candles/               # Candle catalog & [slug] detail page with Product JSON-LD
│   │   ├── cart/                  # Full cart page
│   │   ├── checkout/              # Delivery calendar, gift options, coupon & Razorpay checkout
│   │   ├── combos/                # Discounted candle + bouquet gift bundles
│   │   ├── contact/               # Studio contact page
│   │   ├── custom-orders/         # Bespoke candle & bouquet brief builder + image upload
│   │   ├── faq/                   # Accordion FAQs
│   │   ├── legal/[slug]/          # Privacy, Terms, Refund, Shipping, Payment & Cookie policies
│   │   ├── occasions/             # Occasions index & [slug] landing pages
│   │   ├── orders/                # Live order tracker (by Order ID or phone number)
│   │   ├── our-story/             # Founder story & animated stats
│   │   ├── stores/                # Local outlets, pincode checker & Google Maps embeds
│   │   ├── globals.css            # Design tokens, grain texture, candle glow & reduced-motion guards
│   │   ├── layout.tsx             # Fonts, providers, header, footer, LocalBusiness JSON-LD
│   │   ├── loading.tsx            # Skeleton loading state
│   │   ├── not-found.tsx          # Custom 404 page
│   │   ├── page.tsx               # 15-section animated homepage
│   │   ├── robots.ts              # Robots.txt generator
│   │   └── sitemap.ts             # Dynamic sitemap.xml
│   ├── components/
│   │   ├── admin/                 # AdminDashboardClient
│   │   ├── animations/            # PreloaderIntro, CustomCursor, RouteTransition, FlyToCartOverlay, ScrollReveal
│   │   ├── home/                  # All homepage sections
│   │   ├── layout/                # Header, Footer, CartDrawer, FloatingWhatsApp
│   │   ├── providers/             # LenisProvider
│   │   ├── shop/                  # CatalogListingClient, ProductDetailClient
│   │   └── ui/                    # ProductCard, QuickViewModal, PincodeCheckerWidget, MagneticButton, SmartImage, FloralOrnaments
│   ├── config/brand.ts            # Central brand config (name, city, stores, WhatsApp numbers, thresholds)
│   ├── context/StoreContext.tsx   # Persistent localStorage cart & wishlist + animation triggers
│   ├── data/seed.ts               # 12 candles, 12 bouquets, 4 combos, 6 occasions, 6 reviews, 6 FAQs, pincodes, coupons
│   ├── lib/                       # admin-auth.ts, cloudinary.ts, store.ts, supabase.ts, utils.ts
│   └── types/index.ts             # Shared TypeScript interfaces
```

## Setup Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your credentials (the storefront also runs immediately out-of-the-box in seeded preview mode before keys are added):
   ```bash
   cp .env.example .env.local
   ```

3. **Provision Supabase (Optional for live persistence)**
   - Create a Supabase project.
   - Paste and execute `supabase/schema.sql` inside the Supabase SQL Editor.
   - Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`.

4. **Run locally**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
   - Try Order Tracking with demo ID `VP-2026-1042` or phone `9714681606`.
   - Try Pincode Checker with `395007` (Surat — eligible for Table Decor & same-day) or any Indian pincode like `400001` (All-India Candles & Bouquets delivery).
   - Try Coupons `WARM10`, `BLOOM150`, or `FIRSTGLOW`.
   - Access Studio Admin at `/admin` (default password: `velapetal-admin-2026` unless overridden via `ADMIN_PASSWORD`).

5. **Production Build**
   ```bash
   npm run typecheck
   npm run build
   npm run start
   ```

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical URL used for Open Graph, `sitemap.xml`, and `robots.txt` |
| `NEXT_PUBLIC_BRAND_NAME` | No | Overrides default brand name (`The Threaded Bloom & Petals`) |
| `NEXT_PUBLIC_BRAND_CITY` | No | Overrides default city (`Surat, India`) |
| `NEXT_PUBLIC_WHATSAPP_PRIMARY` | Yes | Studio WhatsApp number (`919714681606`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Live DB | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Live DB | Supabase public anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Live DB | Supabase service role key (server-side API routes only) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Media | Cloudinary cloud name for WebP delivery & uploads |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Media | Unsigned upload preset for `/admin` and `/custom-orders` |
| `CLOUDINARY_API_KEY` | Optional | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Optional | Cloudinary API secret |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Payments | Razorpay publishable key ID |
| `RAZORPAY_KEY_SECRET` | Payments | Razorpay secret used in `/api/razorpay/verify` |
| `ADMIN_PASSWORD` | Admin | Password for `/admin` dashboard login |
| `ADMIN_SESSION_SECRET` | Admin | Secret key used to HMAC-sign admin session cookies |
| `RESEND_API_KEY` | Optional | Resend API key for HTML order confirmation emails |
| `ORDER_FROM_EMAIL` | Optional | Sender email address for order receipts |
# The-Threaded-Bloom-Petals
# The-Threaded-Bloom-Petals
