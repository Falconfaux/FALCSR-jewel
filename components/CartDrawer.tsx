"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import ProductImage from "@/components/ProductImage";
import { BagIcon, CloseIcon, MinusIcon, PlusIcon } from "@/components/icons";
import { rupees } from "@/lib/site";
import Money from "@/components/Money";
import { cart, setQty, ui, useCatalog } from "@/lib/store";

const close = () => ui.set((s) => ({ ...s, cart: false }));

export default function CartDrawer() {
  const { cart: isOpen } = ui.use();
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div key="shade" className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm" onClick={close}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside key="drawer"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", stiffness: 300, damping: 36 }}
            className="fixed inset-y-0 right-0 z-[61] flex w-full max-w-md flex-col border-l border-white/10 bg-[#0f0b08] shadow-2xl"
            role="dialog" aria-label="Shopping bag"
          >
            <Contents />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

/** Cart lines joined with the live catalog (current price + stock). */
export function useCartLines() {
  const lines = cart.use();
  const catalog = useCatalog();
  const items = catalog
    ? lines.flatMap((l) => {
        const p = catalog.find((c) => c.id === l.id);
        return p ? [{ ...p, qty: l.qty }] : [];
      })
    : null;
  const total = items?.reduce((s, i) => s + i.price * i.qty, 0) ?? 0;
  return { lines, items, total };
}

function Contents() {
  const { lines, items, total } = useCartLines();
  const count = lines.reduce((s, l) => s + l.qty, 0);
  return (
    <>
      <header className="flex items-center justify-between border-b border-white/10 px-6 py-5">
        <h2 className="font-display text-3xl">Your bag <span className="text-base text-white/55">({count})</span></h2>
        <button onClick={close} className="nav-icon" aria-label="Close bag"><CloseIcon /></button>
      </header>

      <div className="flex-1 overflow-y-auto px-6" data-lenis-prevent>
        {!lines.length ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <motion.div initial={{ rotate: -12, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }} className="grid size-20 place-items-center rounded-full border border-gold/30 text-gold">
              <BagIcon width={32} height={32} />
            </motion.div>
            <p className="font-display text-2xl">Your bag is empty</p>
            <p className="text-sm text-white/50">Find something that makes you shine.</p>
            <Link href="/shop" onClick={close} className="btn-gold mt-2">Start shopping</Link>
          </div>
        ) : !items ? (
          Array.from({ length: lines.length }).map((_, i) => <div key={i} className="my-4 h-24 animate-pulse rounded-2xl bg-white/5" />)
        ) : (
          <ul className="divide-y divide-white/10">
            <AnimatePresence initial={false}>
              {items.map((i) => (
                <motion.li key={i.id} layout exit={{ opacity: 0, x: 60, height: 0 }} className="flex gap-4 py-5">
                  <Link href={`/product/${i.id}`} onClick={close} className="shrink-0 overflow-hidden rounded-xl">
                    <ProductImage src={i.photos[0]} category={i.category} alt={i.name} className="h-24 w-20" sizes="80px" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <Link href={`/product/${i.id}`} onClick={close} className="leading-snug hover:text-gold">{i.name}</Link>
                      <span className="text-gold">{rupees(i.price * i.qty)}</span>
                    </div>
                    <span className="text-xs text-white/45">{i.category} · {rupees(i.price)} each</span>
                    {i.stock < i.qty && <span className="mt-1 text-xs text-red-400">{i.stock ? `Only ${i.stock} left` : "Out of stock"}</span>}
                    <div className="mt-auto flex items-center justify-between">
                      <Stepper qty={i.qty} max={Math.max(1, i.stock)} onChange={(q) => setQty(i.id, q)} />
                      <button onClick={() => setQty(i.id, 0)} className="text-xs text-white/45 hover:text-red-300">Remove</button>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      {lines.length > 0 && (
        <footer className="space-y-4 border-t border-white/10 bg-white/[0.02] px-6 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <div className="flex items-baseline justify-between">
            <span className="text-white/60">Subtotal</span>
            <Money value={total} className="font-display text-3xl text-gold" />
          </div>
          <p className="text-xs text-white/45">Cash on Delivery · Final price confirmed at checkout</p>
          <Link href="/cart" onClick={close} className="btn-gold block text-center">Checkout</Link>
          <button onClick={close} className="w-full text-sm text-white/55 hover:text-white">Continue shopping</button>
        </footer>
      )}
    </>
  );
}

export function Stepper({ qty, max, onChange }: { qty: number; max: number; onChange: (q: number) => void }) {
  return (
    <div className="flex items-center rounded-full border border-white/15">
      <button onClick={() => onChange(qty - 1)} className="grid size-8 place-items-center hover:text-gold" aria-label="Decrease"><MinusIcon width={14} /></button>
      <motion.span key={qty} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-6 text-center text-sm tabular-nums">{qty}</motion.span>
      <button onClick={() => onChange(Math.min(qty + 1, max))} disabled={qty >= max} className="grid size-8 place-items-center hover:text-gold disabled:opacity-30" aria-label="Increase"><PlusIcon width={14} /></button>
    </div>
  );
}
