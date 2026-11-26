"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import ProductImage from "@/components/ProductImage";
import { Stepper } from "@/components/CartDrawer";
import { CloseIcon, ExpandIcon, HeartIcon, WhatsAppIcon } from "@/components/icons";
import type { ProductSummary } from "@/lib/db";
import { SITE, rupees } from "@/lib/site";
import { addToCart, toggleWish, wishlist } from "@/lib/store";

/** Phones: swipeable photos + full-screen viewer. Desktop: thumbnails + hover zoom that follows the cursor. */
export function ProductGallery({ photos, category, name }: { photos: string[]; category: string; name: string }) {
  const list = photos.length ? photos : [null];
  return (
    <>
      <SwipeGallery list={list} category={category} name={name} />
      <DesktopGallery list={list} category={category} name={name} />
    </>
  );
}

type GalleryProps = { list: (string | null)[]; category: string; name: string };

function SwipeGallery({ list, category, name }: GalleryProps) {
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const onScroll = () => {
    const el = track.current!;
    setI(Math.round(el.scrollLeft / el.clientWidth));
  };
  return (
    <div className="relative md:hidden">
      <div ref={track} onScroll={onScroll}
        className="-mx-5 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {list.map((src, k) => (
          <button key={k} onClick={() => setFull(true)} aria-label={`View photo ${k + 1} full screen`}
            className="relative aspect-[4/5] w-full shrink-0 snap-center px-5">
            <ProductImage src={src} category={category} alt={k ? "" : name} eager={k === 0} sizes="100vw"
              className="size-full rounded-[28px] border border-white/10" />
          </button>
        ))}
      </div>
      <span className="pointer-events-none absolute top-3 right-3 grid size-9 place-items-center rounded-full bg-black/50 text-white/80 backdrop-blur">
        <ExpandIcon width={16} height={16} />
      </span>
      {list.length > 1 && (
        <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
          {list.map((_, k) => <span key={k} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-gold" : "w-1.5 bg-white/25"}`} />)}
        </div>
      )}
      <AnimatePresence>{full && <Lightbox {...{ list, category, name }} start={i} close={() => setFull(false)} />}</AnimatePresence>
    </div>
  );
}

/** Full-screen photos: swipe between them, pinch to zoom (native), tap × to close. */
function Lightbox({ list, category, name, start, close }: GalleryProps & { start: number; close: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(start);
  useEffect(() => {
    track.current!.scrollLeft = start * track.current!.clientWidth;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => { document.documentElement.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [start, close]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] flex flex-col bg-black" role="dialog" aria-label={`${name} photos`} data-lenis-prevent>
      <div className="flex items-center justify-between px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-2 text-sm text-white/70">
        <span>{i + 1} / {list.length}</span>
        <button onClick={close} className="nav-icon" aria-label="Close photos"><CloseIcon /></button>
      </div>
      <div ref={track} onScroll={() => setI(Math.round(track.current!.scrollLeft / track.current!.clientWidth))}
        className="flex flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {list.map((src, k) => (
          <div key={k} className="flex w-full shrink-0 snap-center items-center justify-center px-2 pb-[env(safe-area-inset-bottom)]">
            <ProductImage src={src} category={category} alt={k ? "" : name} sizes="100vw" className="max-h-full w-full object-contain!" />
          </div>
        ))}
      </div>
    </motion.div>
  );
}

function DesktopGallery({ list, category, name }: GalleryProps) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);

  return (
    <div className="hidden gap-4 md:flex">
      {list.length > 1 && (
        <div className="flex flex-col gap-3">
          {list.map((src, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}
              className={`shrink-0 overflow-hidden rounded-2xl border transition ${k === i ? "border-gold" : "border-white/10 opacity-60 hover:opacity-100"}`}>
              <ProductImage src={src} category={category} alt="" className="h-24 w-20" sizes="80px" />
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
            <ProductImage src={list[i]} category={category} alt={name} sizes="50vw"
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
  const actions = useRef<HTMLDivElement>(null);
  const [actionsVisible, setActionsVisible] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setActionsVisible(e.isIntersecting));
    io.observe(actions.current!);
    return () => io.disconnect();
  }, []);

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
      <div ref={actions} className="flex gap-3">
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

      {/* Phones: once the main button scrolls away, keep price + Add to bag within thumb reach. */}
      <AnimatePresence>
        {!actionsVisible && (
          <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-white/10 bg-[#0d0a08]/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs text-white/55">{p.name}</p>
              <p className="font-display text-2xl leading-none text-gold">{rupees(p.price)}</p>
            </div>
            <button onClick={() => toggleWish(p)} aria-pressed={wished} aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
              className={`grid size-12 shrink-0 place-items-center rounded-full border ${wished ? "border-gold bg-gold text-black" : "border-white/20"}`}>
              <HeartIcon fill={wished ? "currentColor" : "none"} />
            </button>
            <button disabled={soldOut} onClick={() => addToCart(p, qty)} className="btn-gold shrink-0 px-6 py-3.5">
              {soldOut ? "Sold out" : "Add to bag"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
