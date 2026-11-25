import type { ReactNode } from "react";
import { rupees } from "@/lib/site";
import type { Order, OrderItem } from "@/lib/db";

const COLORS: Record<string, string> = {
  pending: "text-amber-300", confirmed: "text-sky-300", shipped: "text-violet-300", delivered: "text-green-400", cancelled: "text-red-400",
};

export default function OrderList({ orders, items, actions }: {
  orders: Order[]; items: OrderItem[]; actions?: (o: Order) => ReactNode;
}) {
  if (!orders.length) return <p className="text-white/60">No orders yet.</p>;
  return (
    <ul className="space-y-4">
      {orders.map((o) => (
        <li key={o.id} className="card p-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-display text-2xl">Order #{o.id}</span>
            <span className="text-sm text-white/50">{new Date(o.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })}</span>
            <span className={`text-sm capitalize ${COLORS[o.status]}`}>● {o.status}</span>
            <span className="ml-auto font-display text-2xl text-gold">{rupees(o.total)}</span>
          </div>
          <ul className="mt-2 text-sm text-white/70">
            {items.filter((i) => i.order_id === o.id).map((i, n) => (
              <li key={n}>{i.qty} × {i.name} — {rupees(i.price)}</li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-white/50">{o.name} · {o.phone} · {o.address}</p>
          {actions?.(o)}
        </li>
      ))}
    </ul>
  );
}
