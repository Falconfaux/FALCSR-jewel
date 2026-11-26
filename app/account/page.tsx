import { logout } from "@/app/actions";
import OrderList from "@/components/OrderList";
import { requireUser } from "@/lib/auth";
import { dbRead, type Order, type OrderItem } from "@/lib/db";
import Gold from "@/components/Gold";

export const metadata = { title: "My account" };

export default async function Account({ searchParams }: PageProps<"/account">) {
  const user = await requireUser();
  const { placed } = await searchParams;
  const db = await dbRead();
  const orders = await db.q<Order>("SELECT * FROM orders WHERE user_id = $1 ORDER BY id DESC", [user.id]);
  const items = await db.q<OrderItem>("SELECT oi.* FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.user_id = $1", [user.id]);

  return (
    <div className="page max-w-5xl space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="font-display text-5xl md:text-6xl">Hello, <Gold>{user.name.split(" ")[0]}</Gold></h1>
          <p className="text-white/50">{user.email}</p>
        </div>
        <form action={logout}><button className="chip">Log out</button></form>
      </div>
      {typeof placed === "string" && /^\d+$/.test(placed) && (
        <p className="card border-gold/40 bg-gold/10 p-5 text-gold">
          Thank you! Order #{placed} is placed. We&apos;ll call you to confirm — pay cash on delivery.
        </p>
      )}
      <h2 className="font-display text-3xl">My orders</h2>
      <OrderList orders={orders} items={items} />
    </div>
  );
}
