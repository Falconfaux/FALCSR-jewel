import WishlistView from "@/components/WishlistView";

export const metadata = { title: "Wishlist" };

export default function Wishlist() {
  return (
    <div className="page">
      <p className="eyebrow">Saved for later</p>
      <h1 className="mb-12 font-display text-6xl md:text-7xl">Your <span className="italic text-gold-grad">wishlist</span></h1>
      <WishlistView />
    </div>
  );
}
