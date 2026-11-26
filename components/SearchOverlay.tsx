"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import ProductImage from "@/components/ProductImage";
import { ArrowIcon, SearchIcon } from "@/components/icons";
import { CATEGORIES, rupees } from "@/lib/site";
import { ui, useCatalog } from "@/lib/store";

const close = () => ui.set((s) => ({ ...s, search: false }));

export default function SearchOverlay() {
  const { search } = ui.use();
  return <AnimatePresence>{search && <Panel />}</AnimatePresence>;
}

function Panel() {
  const router = useRouter();
  const catalog = useCatalog();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!catalog) return [];
    if (!t) return catalog.slice(0, 6);
    return catalog.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(t)).slice(0, 8);
  }, [catalog, q]);

  const go = (href: string) => {
    close();
    router.push(href);
  };

  return (
    <motion.div className="fixed inset-0 z-[70] flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-md"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
      <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.97, rotateX: 12 }} animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        exit={{ opacity: 0, y: -10, scale: 0.98 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformPerspective: 1000 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-3xl border border-white/10 bg-[#110d0a]/95 shadow-[0_40px_120px_-20px_rgba(0,0,0,.9)]"
        role="dialog" aria-label="Search products"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go(results[active] && q ? `/product/${results[active].id}` : `/shop?q=${encodeURIComponent(q)}`);
          }}
          className="flex items-center gap-3 border-b border-white/10 px-5"
        >
          <SearchIcon className="text-gold" />
          <input
            autoFocus value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            }}
            placeholder="Search necklaces, jhumkas, bangles…"
            className="h-16 flex-1 bg-transparent text-lg outline-none placeholder:text-white/35"
          />
          <kbd className="rounded border border-white/15 px-1.5 py-0.5 text-[10px] text-white/40">ESC</kbd>
        </form>

        {!q && (
          <div className="flex flex-wrap gap-2 px-5 pt-4">
            {CATEGORIES.map((c) => <button key={c} onClick={() => go(`/shop?category=${c}`)} className="chip">{c}</button>)}
          </div>
        )}

        <p className="px-5 pt-4 pb-2 text-[10px] tracking-[0.3em] text-white/60 uppercase">{q ? `${results.length} results` : "Popular right now"}</p>
        <ul className="max-h-[50vh] overflow-y-auto px-2 pb-3" data-lenis-prevent>
          {!catalog && Array.from({ length: 3 }).map((_, i) => <li key={i} className="m-2 h-16 animate-pulse rounded-2xl bg-white/5" />)}
          {results.map((p, i) => (
            <li key={p.id}>
              <button onMouseEnter={() => setActive(i)} onClick={() => go(`/product/${p.id}`)}
                className={`flex w-full items-center gap-4 rounded-2xl p-2.5 text-left transition ${active === i ? "bg-white/[0.06]" : ""}`}>
                <ProductImage src={p.photos[0]} category={p.category} alt="" className="size-14 rounded-xl" sizes="56px" />
                <span className="flex-1">
                  <span className="block">{p.name}</span>
                  <span className="text-xs text-white/45">{p.category}</span>
                </span>
                <span className="text-gold">{rupees(p.price)}</span>
                <ArrowIcon className={`transition ${active === i ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0"}`} />
              </button>
            </li>
          ))}
          {catalog && q && !results.length && <li className="px-4 py-8 text-center text-white/50">Nothing found for “{q}”.</li>}
        </ul>
      </motion.div>
    </motion.div>
  );
}
