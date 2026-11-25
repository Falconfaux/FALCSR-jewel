"use client";

import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { Reveal } from "@/components/motion";
import { useCatalog, wishlist } from "@/lib/store";

export default function WishlistView() {
  const ids = wishlist.use();
  const catalog = useCatalog();
  const items = catalog?.filter((p) => ids.includes(p.id)) ?? null;

  if (!ids.length)
    return (
      <div className="py-24 text-center">
        <p className="font-display text-4xl">No saved pieces yet</p>
        <p className="mt-2 text-white/50">Tap the heart on any design to save it here.</p>
        <Link href="/shop" className="btn-gold mt-8 inline-block">Discover designs</Link>
      </div>
    );

  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
      {!items && ids.map((id) => <div key={id} className="aspect-[4/5] animate-pulse rounded-[22px] bg-white/5" />)}
      {items?.map((p, i) => <Reveal key={p.id} i={i}><ProductCard p={p} /></Reveal>)}
    </div>
  );
}
