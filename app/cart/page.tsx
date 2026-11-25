import Checkout from "@/components/Checkout";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Checkout" };

export default async function CartPage() {
  const user = await getUser();
  return (
    <div className="page">
      <p className="eyebrow">Checkout</p>
      <h1 className="mb-12 font-display text-6xl md:text-7xl">Your <span className="italic text-gold-grad">bag</span></h1>
      <Checkout loggedIn={!!user} />
    </div>
  );
}
