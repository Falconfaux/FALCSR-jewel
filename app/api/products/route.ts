import { dbRead, summary, type Product } from "@/lib/db";

// Lightweight catalog for search, cart and wishlist (live prices + stock).
export async function GET() {
  const db = await dbRead();
  const rows = await db.q<Product>("SELECT * FROM products ORDER BY featured DESC, id DESC");
  return Response.json(rows.map(summary), { headers: { "Cache-Control": "no-store" } });
}
