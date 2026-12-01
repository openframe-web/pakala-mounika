# Madhuram · Heritage Telugu Kitchen

A complete, production-ready e-commerce store for handmade laddus, Telugu sweets, snacks, pickles and podis.

**Stack:** Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · PostgreSQL (Supabase) via Drizzle ORM · Razorpay · Resend.

## What's included

**Storefront**
- Homepage: rotating offer bar, hero, bestsellers, categories, why-us, process, laddu collection, brand story, reviews / trust, festive gifting, Instagram grid, newsletter, full footer
- Shop with live search (press `/` or ⌘K), category tabs, veg-only, in-stock, price and sort filters
- Product pages: gallery with zoom, pack sizes with live stock, garlic and jar options, quantity, Add to cart / Buy now, PIN code delivery-date checker, ingredients / allergens / nutrition / storage, reviews with moderation, FAQs, related products, sticky mobile buy bar, Product + Breadcrumb JSON-LD
- Slide-out cart with free-delivery meter; full cart page with coupons
- Guest or signed-in checkout: contact, address with saved addresses, gift message, PIN-code-based delivery charge and ETA, UPI / cards / net banking / wallets (Razorpay), optional cash on delivery
- Order confirmation and tracking page (status timeline, courier link), plus order lookup at `/track`
- Accounts: register / sign in, order history, saved addresses, wishlist synced to the account
- WhatsApp ordering and support throughout; gifting quote form that opens WhatsApp
- Our Story, Gifting, FAQ (FAQPage schema), Contact, Shipping / Refunds / Privacy / Terms
- SEO: per-page metadata, canonical URLs, sitemap.xml, robots.txt, Open Graph image, web manifest
- Google Analytics 4 with e-commerce events (view_item, add_to_cart, begin_checkout, add_payment_info, purchase)

**Admin dashboard** (`/admin`)
- Dashboard: revenue, orders, AOV, customers, revenue chart, top products, low stock, setup checklist
- Orders: filter, search, bulk status, order detail, status + courier tracking (customer is emailed), packing-slip print, WhatsApp the customer
- Products: create / edit / delete, image upload (multiple, set main), pack sizes with price, MRP, stock and SKU, ingredients / allergens / nutrition, SEO fields, visibility flags
- Categories, coupons (percent / flat / free delivery, minimum order, cap, usage limit, first-order-only, date window), review moderation, homepage banners, customers (with spend), sales reports with CSV export, email outbox, delivery-charge and COD settings

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no `DATABASE_URL`, an embedded Postgres (PGlite) is created in `./data` and seeded with the catalogue.

- Admin: http://localhost:3000/admin · `admin@example.com` / `admin12345` (development only; set `ADMIN_EMAIL` / `ADMIN_PASSWORD` for production).
- Payments run in **test mode** until Razorpay keys are added: checkout goes to a simulated gateway page, and no money moves.
- Delete `./data` to reset the local database.

## Go live

1. **Database (Supabase):** create a project and copy the connection string into `DATABASE_URL`. Tables are created automatically on first request (migrations in `./drizzle`), then the starter catalogue is seeded. You can also run the SQL in `drizzle/0000_init.sql` yourself.
2. **Images:** create a *public* Supabase Storage bucket and set `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_BUCKET`. Without them, uploads are stored in the database.
3. **Payments (Razorpay):** set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and add a webhook to `https://<site>/api/payments/razorpay/webhook` for `payment.captured` and `order.paid` with `RAZORPAY_WEBHOOK_SECRET`. Payments are verified by signature on the server, and the webhook backs up the browser callback.
4. **Email (Resend):** set `RESEND_API_KEY`, `EMAIL_FROM` (a verified domain) and optionally `ADMIN_NOTIFY_EMAIL`.
5. **Secrets:** set `AUTH_SECRET` (long random string), `NEXT_PUBLIC_SITE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
6. **Deploy (Vercel):** import the GitHub repository (`vercel.json` marks it as a Next.js app), add the variables above under **Settings → Environment Variables**, and set the production branch. Every push then deploys automatically. Any other Node host works too; all variables are listed in `.env.example`.

> On serverless hosts always set `DATABASE_URL`; the embedded local database is for development only.

## Before launch: content to confirm

This build is an original brand ("Madhuram"), so replace the placeholders with your business's real details:

- **Brand & contact:** name, phone, WhatsApp, email, address, FSSAI licence number, social links (`.env`, see `src/lib/brand.ts`).
- **Catalogue:** product names, pack sizes, prices and shelf-life figures are starting values taken from the market reference (an existing Hyderabad home-kitchen store, December 2026). Confirm each one in Admin → Products. Stock levels are placeholders (100 per size).
- **Ingredients, allergens, nutrition:** intentionally left empty. Product pages show "ask us on WhatsApp" until you add verified information.
- **Photography:** products show art-directed illustrations until you upload real photos in Admin → Products. Professional photography of your actual laddus and packaging will make the biggest difference to conversion.
- **Reviews:** none are pre-filled. Real customer reviews appear after you approve them.
- **Promises & policies:** check the delivery charges (Admin → Settings), "dispatched within 1–2 days", the 48-hour damage window, and the policy pages against how you actually operate, and have the policies legally reviewed.
- **Coupons:** `WELCOME10` (10% off first order above ₹600, capped at ₹300) and `FREESHIP` are examples; edit them in Admin → Coupons.

## Project structure

```
src/app/(store)/      storefront pages
src/app/admin/        admin dashboard
src/app/api/          cart quote, checkout, payments, search, PIN code, reviews, wishlist, newsletter
src/lib/              db (schema, seed), pricing, shipping, orders, payments, email, auth, reports
src/components/       UI components
public/art/           product illustrations (regenerate with `npm run art`)
drizzle/              SQL migrations (`npm run db:generate` after schema changes)
```

Prices are always recalculated on the server from the database. The browser cart is only a list of items.
