"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { ProductSummary } from "@/lib/db";

type Listener = () => void;

/** Tiny external store; `persist` keeps it in localStorage (synced across tabs). */
function store<T>(initial: T, persist?: string) {
  let value = initial;
  let loaded = !persist;
  const listeners = new Set<Listener>();
  const get = () => {
    if (!loaded && typeof window !== "undefined") {
      loaded = true;
      try {
        value = JSON.parse(localStorage.getItem(persist!) ?? "null") ?? initial;
      } catch {}
    }
    return value;
  };
  const set = (next: T | ((v: T) => T)) => {
    value = typeof next === "function" ? (next as (v: T) => T)(get()) : next;
    if (persist) localStorage.setItem(persist, JSON.stringify(value));
    listeners.forEach((l) => l());
  };
  const subscribe = (l: Listener) => {
    listeners.add(l);
    const onStorage = (e: StorageEvent) => {
      if (e.key === persist) {
        loaded = false;
        l();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", onStorage);
    };
  };
  const use = () => useSyncExternalStore(subscribe, get, () => initial);
  return { get, set, use };
}

export type CartLine = { id: number; qty: number };
export const cart = store<CartLine[]>([], "riya_cart_v2");
export const wishlist = store<number[]>([], "riya_wishlist");
export const ui = store({ cart: false, search: false, menu: false });
export const toasts = store<{ id: number; text: string; action?: "cart" }[]>([]);

export const MAX_QTY = 20;

export function toast(text: string, action?: "cart") {
  const id = Date.now() + Math.random();
  toasts.set((t) => [...t.slice(-2), { id, text, action }]);
  setTimeout(() => toasts.set((t) => t.filter((x) => x.id !== id)), 3200);
}

export function addToCart(p: { id: number; name: string }, qty = 1) {
  cart.set((lines) => {
    const hit = lines.find((l) => l.id === p.id);
    return hit
      ? lines.map((l) => (l.id === p.id ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
      : [...lines, { id: p.id, qty: Math.min(MAX_QTY, qty) }];
  });
  toast(`${p.name} added to your bag`, "cart");
}

export const setQty = (id: number, qty: number) =>
  cart.set((lines) => (qty < 1 ? lines.filter((l) => l.id !== id) : lines.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, qty) } : l))));

export function toggleWish(p: { id: number; name: string }) {
  const had = wishlist.get().includes(p.id);
  wishlist.set((w) => (had ? w.filter((x) => x !== p.id) : [...w, p.id]));
  toast(had ? "Removed from wishlist" : `${p.name} saved to wishlist`);
}

/* ---- live catalog (prices/stock straight from the server) ---- */
let catalog: ProductSummary[] | null = null;
let pending: Promise<ProductSummary[]> | null = null;
const loadCatalog = (fresh = false) => {
  if (fresh || !pending) pending = fetch("/api/products").then((r) => r.json()).then((d: ProductSummary[]) => (catalog = d));
  return pending;
};

export function useCatalog(fresh = false) {
  const [data, setData] = useState<ProductSummary[] | null>(fresh ? null : catalog);
  useEffect(() => {
    let live = true;
    loadCatalog(fresh).then((d) => live && setData(d)).catch(() => live && setData([]));
    return () => {
      live = false;
    };
  }, [fresh]);
  return data;
}
