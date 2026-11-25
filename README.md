# Riya Jewellers

Shop + admin panel for imitation jewellery. Next.js 16, SQLite (`data/riya.db`), ReactBits UI, a real-time 3D ring (three.js), scroll-driven 3D effects (motion) and smooth scrolling (Lenis).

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

## Data
Everything lives in `data/` (database + uploaded photos). **Back this folder up.** It's git-ignored.
