"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { BagIcon, GridIcon, HeartIcon, HomeIcon, SearchIcon } from "@/components/icons";
import { cart, ui, wishlist } from "@/lib/store";

/** App-style bottom navigation for phones/tablets: everything within thumb reach. */
export default function TabBar() {
  return (
    <Suspense fallback={<Bar pathname={null} />}>
      <BarWithPath />
    </Suspense>
  );
}

function BarWithPath() {
  return <Bar pathname={usePathname()} />;
}

function Bar({ pathname }: { pathname: string | null }) {
  const bag = cart.use().reduce((s, l) => s + l.qty, 0);
  const saved = wishlist.use().length;
  // Product pages show a sticky "Add to bag" bar in this spot instead.
  if (pathname?.startsWith("/product/")) return null;

  const openUi = (key: "cart" | "search") => ui.set((s) => ({ ...s, [key]: true }));
  const items = [
    { label: "Home", href: "/", icon: HomeIcon, active: pathname === "/" },
    { label: "Shop", href: "/shop", icon: GridIcon, active: !!pathname?.startsWith("/shop") },
    { label: "Search", onClick: () => openUi("search"), icon: SearchIcon, active: false },
    { label: "Wishlist", href: "/wishlist", icon: HeartIcon, active: pathname === "/wishlist", count: saved },
    { label: "Bag", onClick: () => openUi("cart"), icon: BagIcon, active: pathname === "/cart", count: bag },
  ];

  return (
    <nav aria-label="Quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0d0a08]/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <ul className="grid h-16 grid-cols-5">
        {items.map(({ label, href, onClick, icon: Icon, active, count }) => {
          const inner = (
            <>
              {active && <motion.span layoutId="tab-dot" className="absolute top-0 h-0.5 w-8 rounded-full bg-gold" />}
              <span className="relative">
                <Icon width={22} height={22} />
                {!!count && (
                  <motion.span key={count} initial={{ scale: 0.4 }} animate={{ scale: 1 }}
                    className="absolute -top-1.5 -right-2.5 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] leading-4 font-semibold text-black">
                    {count}
                  </motion.span>
                )}
              </span>
              <span className="text-[10px] tracking-wide">{label}</span>
            </>
          );
          const cls = `relative flex h-full w-full flex-col items-center justify-center gap-1 transition active:scale-90 ${active ? "text-gold" : "text-white/65"}`;
          return (
            <li key={label}>
              {href ? <Link href={href} className={cls} aria-current={active ? "page" : undefined}>{inner}</Link>
                : <button onClick={onClick} className={cls}>{inner}</button>}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
