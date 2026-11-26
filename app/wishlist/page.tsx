import WishlistView from "@/components/WishlistView";
import Gold from "@/components/Gold";

export const metadata = { title: "Wishlist" };

export default function Wishlist() {
  return (
    <div className="page">
      <p className="eyebrow">Saved for later</p>
      <h1 className="mb-12 font-display text-6xl md:text-7xl">Your <Gold>wishlist</Gold></h1>
      <WishlistView />
    </div>
  );
}
