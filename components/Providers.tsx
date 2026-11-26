"use client";

import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Lenis from "lenis";
import { toasts, ui } from "@/lib/store";

let lenis: Lenis | null = null;

/** Smooth scrolling (Lenis), reduced-motion support, scroll lock for overlays, and toasts. */
export default function Providers() {
  const { cart, search, menu } = ui.use();
  const locked = cart || search || menu;

  useEffect(() => {
    // Phones keep native momentum scrolling (smoother and cheaper than JS smoothing).
    if (matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    lenis = new Lenis({ autoRaf: true, lerp: 0.09, anchors: true });
    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  useEffect(() => {
    if (locked) lenis?.stop();
    else lenis?.start();
    document.documentElement.style.overflow = locked ? "hidden" : "";
  }, [locked]);

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={null}><RouteReset /></Suspense>
      <Toaster />
    </MotionConfig>
  );
}

/** On every navigation: jump to top and close any open overlay. */
function RouteReset() {
  const pathname = usePathname();
  useEffect(() => {
    lenis?.scrollTo(0, { immediate: true, force: true });
    ui.set({ cart: false, search: false, menu: false });
  }, [pathname]);
  return null;
}

function Toaster() {
  const list = toasts.use();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-[90] flex flex-col items-center gap-2 px-4 lg:bottom-6" aria-live="polite">
      <AnimatePresence>
        {list.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: 24, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }} transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="pointer-events-auto flex items-center gap-4 rounded-full border border-white/10 bg-[#17120d]/90 py-2.5 pl-5 pr-2.5 text-sm shadow-2xl backdrop-blur-xl">
            <span className="text-gold">✦</span>
            <span>{t.text}</span>
            {t.action === "cart" ? (
              <button onClick={() => ui.set((s) => ({ ...s, cart: true }))} className="rounded-full bg-gold px-3 py-1 text-xs font-medium text-black">
                View bag
              </button>
            ) : <span className="w-1" />}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
