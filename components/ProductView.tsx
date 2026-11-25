"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import ProductImage from "@/components/ProductImage";
import { Stepper } from "@/components/CartDrawer";
import { HeartIcon, WhatsAppIcon } from "@/components/icons";
import type { ProductSummary } from "@/lib/db";
import { SITE, rupees } from "@/lib/site";
import { addToCart, toggleWish, wishlist } from "@/lib/store";

/** Main photo with hover zoom that follows the cursor, plus thumbnails. */
export function ProductGallery({ photos, category, name }: { photos: string[]; category: string; name: string }) {
  const list = photos.length ? photos : [null];
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {list.length > 1 && (
        <div className="flex gap-3 overflow-x-auto md:flex-col">
          {list.map((src, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}
              className={`shrink-0 overflow-hidden rounded-2xl border transition ${k === i ? "border-gold" : "border-white/10 opacity-60 hover:opacity-100"}`}>
              <ProductImage src={src} category={category} alt="" className="h-24 w-20" />
            </button>
          ))}
        </div>
      )}
      <div
        ref={box}
        onMouseMove={(e) => {
          const r = box.current!.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
        className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-[32px] border border-white/10 bg-[#120d09]"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={i} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} className="absolute inset-0">
            <ProductImage src={list[i]} category={category} alt={name} eager
              className="size-full transition-transform duration-200 ease-out"
              style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function BuyBox({ p }: { p: ProductSummary }) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const wished = wishlist.use().includes(p.id);
  const soldOut = p.stock === 0;

  const whatsapp = () => {
    const text = `Hi! I'm interested in "${p.name}" (${rupees(p.price)}).\n${window.location.href}`;
    window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  return (
    <div className="space-y-4">
      {!soldOut && (
        <div className="flex items-center gap-4">
          <span className="text-xs tracking-widest text-white/50 uppercase">Qty</span>
          <Stepper qty={qty} max={Math.min(p.stock, 20)} onChange={(q) => setQty(Math.max(1, q))} />
          <span className={`text-sm ${p.stock <= 3 ? "text-amber-300" : "text-white/45"}`}>
            {p.stock <= 3 ? `Hurry — only ${p.stock} left` : "In stock"}
          </span>
        </div>
      )}
      <div className="flex gap-3">
        <button disabled={soldOut} onClick={() => addToCart(p, qty)} className="btn-gold flex-1 py-4">
          {soldOut ? "Sold out" : "Add to bag"}
        </button>
        <motion.button whileTap={{ scale: 0.85 }} onClick={() => toggleWish(p)} aria-pressed={wished}
          aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
          className={`grid size-[52px] place-items-center rounded-full border transition ${wished ? "border-gold bg-gold text-black" : "border-white/20 hover:border-gold hover:text-gold"}`}>
          <HeartIcon fill={wished ? "currentColor" : "none"} />
        </motion.button>
      </div>
      {!soldOut && (
        <button onClick={() => { addToCart(p, qty); router.push("/cart"); }} className="btn-ghost w-full py-4 text-sm">
          Buy now — Cash on Delivery
        </button>
      )}
      {SITE.whatsapp && (
        <button onClick={whatsapp} className="flex w-full items-center justify-center gap-2 rounded-full border border-[#25d366]/40 py-3.5 text-sm text-[#5ce08f] transition hover:bg-[#25d366]/10">
          <WhatsAppIcon /> Ask about this on WhatsApp
        </button>
      )}
    </div>
  );
}
