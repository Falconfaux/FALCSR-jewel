# Riya Jewellers

Shop + admin panel for imitation jewellery. Next.js 16, Postgres (Neon), Vercel Blob, ReactBits UI, a real-time 3D ring (three.js), scroll-driven 3D effects (motion) and smooth scrolling (Lenis).

**Store details** (WhatsApp number, Instagram, address, announcement bar, promises) live in [`lib/site.ts`](lib/site.ts). Fill in `whatsapp` to switch on the WhatsApp buttons.

## Run

```bash
npm install
npm run dev        # http://localhost:3002
```

Admin login comes from `.env.local` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`). Change the password there and restart; it's re-applied on boot.

## Admin (`/admin`)
- **Products**: add / edit / delete, up to 8 photos each (≤5 MB, first is the cover, reorder with ← →), price, MRP (shows % off), stock, "feature on home page". Products without photos show gold placeholder artwork.
- **Orders**: filter by status, change status. Cancelling an order puts the stock back.

## Customers
Search (⌘K), filters & sorting, wishlist, slide-out bag, sign up / log in, checkout with Cash on Delivery, order history at `/account`.

## Data & hosting

- Live at https://falcsr-jewel.vercel.app (Vercel project `falcsr-jewel`). Every push to `main` deploys to production.
- **Database:** Neon Postgres (`falcsr-jewel-db`, Singapore), via `DATABASE_URL`. Tables and starter products are created automatically on first request.
- **Photos:** Vercel Blob (`falcsr-jewel-photos`) when `BLOB_READ_WRITE_TOKEN` is set; otherwise saved to `data/uploads/` locally.
- **Admin login:** `ADMIN_EMAIL` / `ADMIN_PASSWORD`, set in Vercel project env vars (and in `.env.local` for local dev). Change them there and redeploy.
- Local dev (`npm run dev`) uses the same database and photo store as the live site, because `.env.local` holds the production credentials. Orders and products you create locally are real.
