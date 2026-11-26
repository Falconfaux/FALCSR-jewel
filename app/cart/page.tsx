import Checkout from "@/components/Checkout";
import { getUser } from "@/lib/auth";
import Gold from "@/components/Gold";

export const metadata = { title: "Checkout" };

export default async function CartPage() {
  const user = await getUser();
  return (
    <div className="page">
      <p className="eyebrow">Checkout</p>
      <h1 className="mb-12 font-display text-6xl md:text-7xl">Your <Gold>bag</Gold></h1>
      <Checkout loggedIn={!!user} />
    </div>
  );
}
