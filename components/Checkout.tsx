"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { placeOrder } from "@/app/actions";
import ProductImage from "@/components/ProductImage";
import { Stepper, useCartLines } from "@/components/CartDrawer";
import { rupees } from "@/lib/site";
import Money from "@/components/Money";
import { cart, setQty } from "@/lib/store";

export default function Checkout({ loggedIn }: { loggedIn: boolean }) {
  const router = useRouter();
  const { lines, items, total } = useCartLines();
  const [state, action, pending] = useActionState(placeOrder, undefined);

  useEffect(() => {
    if (state?.orderId) {
      cart.set([]);
      router.push(`/account?placed=${state.orderId}`);
    }
  }, [state, router]);

  if (!lines.length)
    return (
      <div className="py-24 text-center">
        <p className="font-display text-4xl">Your bag is empty</p>
        <p className="mt-2 text-white/50">Add a few pieces you love, then come back here.</p>
        <Link href="/shop" className="btn-gold mt-8 inline-block">Browse the collection</Link>
      </div>
    );

  const problem = items?.some((i) => i.stock < i.qty);

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_440px]">
      <ul className="divide-y divide-white/10 border-y border-white/10">
        {!items && lines.map((l) => <li key={l.id} className="my-4 h-28 animate-pulse rounded-2xl bg-white/5" />)}
        <AnimatePresence initial={false}>
          {items?.map((i) => (
            <motion.li key={i.id} layout exit={{ opacity: 0, x: -40 }} className="flex gap-5 py-6">
              <Link href={`/product/${i.id}`} className="shrink-0 overflow-hidden rounded-2xl">
                <ProductImage src={i.photos[0]} category={i.category} alt={i.name} className="h-32 w-26" sizes="104px" />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <div>
                    <p className="text-[10px] tracking-[0.25em] text-white/60 uppercase">{i.category}</p>
                    <Link href={`/product/${i.id}`} className="font-display text-2xl hover:text-gold">{i.name}</Link>
                  </div>
                  <span className="text-lg text-gold">{rupees(i.price * i.qty)}</span>
                </div>
                {i.stock < i.qty && <p className="mt-1 text-sm text-red-400">{i.stock ? `Only ${i.stock} left — please reduce the quantity` : "Sold out — please remove"}</p>}
                <div className="mt-auto flex items-center justify-between pt-3">
                  <Stepper qty={i.qty} max={Math.max(1, i.stock)} onChange={(q) => setQty(i.id, q)} />
                  <button onClick={() => setQty(i.id, 0)} className="text-sm text-white/45 hover:text-red-300">Remove</button>
                </div>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <form action={action} className="card h-fit space-y-5 p-7 lg:sticky lg:top-32">
        <h2 className="font-display text-3xl">Order summary</h2>
        <div className="space-y-2 text-sm">
          <p className="flex justify-between text-white/60"><span>Items</span><span>{lines.reduce((s, l) => s + l.qty, 0)}</span></p>
          <p className="flex justify-between text-white/60"><span>Payment</span><span>Cash on Delivery</span></p>
          <p className="flex items-baseline justify-between border-t border-white/10 pt-3 text-lg">
            <span>Total</span><Money value={total} className="font-display text-3xl text-gold" />
          </p>
        </div>

        {loggedIn ? (
          <>
            <input type="hidden" name="items" value={JSON.stringify(lines)} />
            <label className="block"><span className="label">Full name</span><input name="name" required className="input" autoComplete="name" /></label>
            <label className="block"><span className="label">Phone</span><input name="phone" required type="tel" inputMode="tel" className="input" autoComplete="tel" placeholder="10-digit mobile number" /></label>
            <label className="block"><span className="label">Delivery address</span>
              <textarea name="address" required className="input min-h-28" autoComplete="street-address" placeholder="House no., street, area, city, pincode" />
            </label>
            {state?.error && <p className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">{state.error}</p>}
            <button disabled={pending || !items || problem} className="btn-gold w-full py-4">
              {pending ? "Placing your order…" : `Place order · ${rupees(total)}`}
            </button>
            <p className="text-center text-xs text-white/55">We&apos;ll call to confirm before dispatch. Pay in cash when it arrives.</p>
          </>
        ) : (
          <>
            <p className="text-sm text-white/60">Sign in so you can track your order.</p>
            <Link href="/login?next=/cart" className="btn-gold block w-full py-4">Sign in to checkout</Link>
            <Link href="/register?next=/cart" className="btn-ghost block w-full text-sm">Create an account</Link>
          </>
        )}
      </form>
    </div>
  );
}
