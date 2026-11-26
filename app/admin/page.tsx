import Link from "next/link";
import { setOrderStatus } from "@/app/actions";
import { ORDER_STATUSES, SITE, rupees } from "@/lib/site";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";

// Indian 10-digit mobile numbers need the 91 country code for wa.me links.
const waNumber = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.length === 10 ? `91${d}` : d.replace(/^0+/, "");
};
import OrderList from "@/components/OrderList";
import { requireAdmin } from "@/lib/auth";
import { dbRead, type Order, type OrderItem } from "@/lib/db";

export const metadata = { title: "Admin" };

export default async function AdminOrders({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = typeof status === "string" && ORDER_STATUSES.includes(status) ? status : null;
  const db = await dbRead();
  // ponytail: loads every order; add pagination once there are thousands.
  const orders = await db.q<Order>("SELECT * FROM orders WHERE $1::text IS NULL OR status = $1 ORDER BY id DESC", [filter]);
  const items = await db.q<OrderItem>("SELECT * FROM order_items WHERE order_id = ANY($1::int[])", [orders.map((o) => o.id)]);
  const s = (await db.one<Record<string, number>>(`SELECT
      (SELECT COUNT(*)::int FROM orders) AS orders,
      (SELECT COUNT(*)::int FROM orders WHERE status = 'pending') AS pending,
      (SELECT COALESCE(SUM(total), 0)::int FROM orders WHERE status <> 'cancelled') AS revenue,
      (SELECT COUNT(*)::int FROM products WHERE stock <= 2) AS low,
      (SELECT COUNT(*)::int FROM users) AS customers`))!; // ::int — Postgres COUNT/SUM are bigint, which pg returns as strings

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {[["Orders", s.orders], ["Pending", s.pending], ["Revenue", rupees(s.revenue)], ["Low stock", s.low], ["Accounts", s.customers]].map(([k, v]) => (
          <div key={k} className="card p-5"><p className="text-xs tracking-wider text-white/45 uppercase">{k}</p><p className="mt-1 font-display text-4xl text-gold-grad">{v}</p></div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link href="/admin" className={`chip ${!filter ? "chip-on" : ""}`}>All</Link>
        {ORDER_STATUSES.map((st) => (
          <Link key={st} href={`/admin?status=${st}`} className={`chip capitalize ${filter === st ? "chip-on" : ""}`}>{st}</Link>
        ))}
      </div>
      <OrderList
        orders={orders}
        items={items}
        actions={(o) => (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <form action={setOrderStatus} className="flex gap-2">
              <input type="hidden" name="id" value={o.id} />
              <select name="status" defaultValue={o.status} className="input w-auto py-2! text-base capitalize md:text-sm">
                {ORDER_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
              <button className="chip">Update</button>
            </form>
            {/* One tap to confirm a Cash on Delivery order with the customer. */}
            <a href={`tel:${o.phone.replace(/[^\d+]/g, "")}`} className="chip inline-flex items-center gap-1.5"><PhoneIcon width={16} /> Call</a>
            <a href={`https://wa.me/${waNumber(o.phone)}?text=${encodeURIComponent(`Hi ${o.name}, this is ${SITE.name} about your order #${o.id} (${rupees(o.total)}). `)}`}
              target="_blank" rel="noreferrer" className="chip inline-flex items-center gap-1.5 text-[#5ce08f]!"><WhatsAppIcon width={16} /> WhatsApp</a>
          </div>
        )}
      />
    </div>
  );
}
