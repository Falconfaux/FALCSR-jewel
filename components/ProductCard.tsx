"use client";

import Link from "next/link";
import { motion } from "motion/react";
import ProductImage from "@/components/ProductImage";
import { BagIcon, HeartIcon, PlusIcon } from "@/components/icons";
import { Tilt } from "@/components/motion";
import type { ProductSummary } from "@/lib/db";
import { discount, rupees } from "@/lib/site";
import { addToCart, toggleWish, wishlist } from "@/lib/store";

export default function ProductCard({ p, eager }: { p: ProductSummary; eager?: boolean }) {
  const wished = wishlist.use().includes(p.id);
  const off = discount(p.price, p.mrp);
  const [cover, alt] = p.photos;

  return (
    <div className="group">
      <Tilt className="rounded-[22px]">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] border border-white/10 bg-[#120d09]">
          <Link href={`/product/${p.id}`} aria-label={p.name} className="absolute inset-0">
            <ProductImage src={cover} category={p.category} alt={p.name} eager={eager}
              className={`absolute inset-0 size-full transition duration-[1.2s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-110 ${alt ? "group-hover:opacity-0" : ""}`} />
            {alt && <ProductImage src={alt} category={p.category} alt="" className="absolute inset-0 size-full scale-110 opacity-0 transition duration-[1.2s] group-hover:scale-100 group-hover:opacity-100" />}
            <span className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          </Link>

          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between">
            <span className="flex flex-col gap-1">
              {off > 0 && <span className="rounded-full bg-gold px-2.5 py-1 text-[10px] font-semibold tracking-wider text-black">{off}% OFF</span>}
              {p.stock === 0 && <span className="rounded-full bg-black/70 px-2.5 py-1 text-[10px] tracking-wider text-white/80 backdrop-blur">SOLD OUT</span>}
              {p.stock > 0 && p.stock <= 3 && <span className="rounded-full bg-black/60 px-2.5 py-1 text-[10px] tracking-wider text-amber-200 backdrop-blur">ONLY {p.stock} LEFT</span>}
            </span>
            <motion.button whileTap={{ scale: 0.8 }} onClick={() => toggleWish(p)}
              className={`pointer-events-auto grid size-11 place-items-center lg:size-9 rounded-full backdrop-blur-md transition ${wished ? "bg-gold text-black" : "bg-black/40 text-white hover:bg-black/60"}`}
              aria-label={wished ? "Remove from wishlist" : "Save to wishlist"} aria-pressed={wished}>
              <HeartIcon width={16} height={16} fill={wished ? "currentColor" : "none"} />
            </motion.button>
          </div>

          {p.stock > 0 && (
            <>
              {/* Desktop: full-width button slides up on hover. */}
              <button onClick={() => addToCart(p)}
                className="absolute inset-x-3 bottom-3 hidden translate-y-[130%] items-center justify-center gap-2 rounded-full bg-white/90 py-2.5 text-sm font-medium text-black backdrop-blur transition duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0 hover:bg-gold lg:flex">
                <PlusIcon width={16} height={16} /> Add to bag
              </button>
              {/* Touch: compact round button that keeps the photo visible. */}
              <motion.button whileTap={{ scale: 0.85 }} onClick={() => addToCart(p)} aria-label={`Add ${p.name} to bag`}
                className="absolute right-2.5 bottom-2.5 grid size-11 place-items-center rounded-full bg-gold text-black shadow-lg shadow-black/40 lg:hidden">
                <BagIcon width={18} height={18} />
              </motion.button>
            </>
          )}
        </div>
      </Tilt>
      <Link href={`/product/${p.id}`} className="mt-4 block space-y-1 px-1">
        <p className="text-[10px] tracking-[0.25em] text-white/60 uppercase">{p.category}</p>
        <h3 className="font-display text-lg leading-tight transition group-hover:text-gold md:text-xl">{p.name}</h3>
        <p className="flex items-baseline gap-2">
          <span className="text-gold">{rupees(p.price)}</span>
          {off > 0 && <s className="text-sm text-white/55">{rupees(p.mrp!)}</s>}
        </p>
      </Link>
    </div>
  );
}
