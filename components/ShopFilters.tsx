"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { CATEGORIES, MAX_PRICES, SORTS } from "@/lib/site";
import { SearchIcon } from "@/components/icons";

export type ShopParams = { category?: string; q?: string; sort?: string; max?: string; stock?: string };


export default function ShopFilters({ params, count }: { params: ShopParams; count: number }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(params.q ?? "");

  const update = (patch: Partial<ShopParams>) => {
    const next = new URLSearchParams(Object.entries({ ...params, ...patch }).filter(([, v]) => v) as [string, string][]);
    start(() => router.replace(`/shop${next.size ? `?${next}` : ""}`, { scroll: false }));
  };

  // Debounced search-as-you-type.
  useEffect(() => {
    if (q === (params.q ?? "")) return;
    const t = setTimeout(() => update({ q }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className={`space-y-5 transition-opacity ${pending ? "opacity-60" : ""}`}>
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0 [scrollbar-width:none]">
        {["All", ...CATEGORIES].map((c) => {
          const on = c === "All" ? !params.category : params.category === c;
          return (
            <button key={c} onClick={() => update({ category: c === "All" ? undefined : c })} className={`chip relative shrink-0 ${on ? "chip-on" : ""}`}>
              {on && <motion.span layoutId="cat-pill" className="absolute inset-0 rounded-full ring-1 ring-gold" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              {c}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-y border-white/10 py-4">
        <label className="relative min-w-[220px] flex-1 md:max-w-xs">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-white/40" width={16} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search designs…" className="input rounded-full py-2.5 pl-10" aria-label="Search" />
        </label>

        <div className="-mx-5 flex w-[calc(100%+2.5rem)] gap-2 overflow-x-auto px-5 md:mx-0 md:w-auto md:flex-wrap md:px-0 [scrollbar-width:none]">
          {MAX_PRICES.map((m) => (
            <button key={m} onClick={() => update({ max: params.max === m ? undefined : m })} className={`chip shrink-0 text-xs ${params.max === m ? "chip-on" : ""}`}>
              Under ₹{Number(m).toLocaleString("en-IN")}
            </button>
          ))}
          <button onClick={() => update({ stock: params.stock ? undefined : "1" })} className={`chip shrink-0 text-xs ${params.stock ? "chip-on" : ""}`}>
            In stock only
          </button>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm text-white/45">{count} {count === 1 ? "piece" : "pieces"}</span>
          <select value={params.sort ?? "featured"} onChange={(e) => update({ sort: e.target.value === "featured" ? undefined : e.target.value })}
            className="input w-auto cursor-pointer rounded-full py-2.5 text-base md:text-sm" aria-label="Sort">
            {Object.entries(SORTS).map(([v, l]) => <option key={v} value={v} className="bg-[#120d09]">{l}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}
