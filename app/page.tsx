import Link from "next/link";
import { Suspense } from "react";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import { Reveal, ScrollWords } from "@/components/motion";
import { BridalBanner, Collections3D, Gallery, Stats, StyleMarquee } from "@/components/HomeSections";
import { ArrowIcon } from "@/components/icons";
import { CATEGORIES, placeholderFor, thumb } from "@/lib/site";
import { dbRead, summary, type Product } from "@/lib/db";
import Gold from "@/components/Gold";
import { SilkBackdrop } from "@/components/Ambient";

async function ShopSections() {
  const db = await dbRead();
  const rows = await db.q<Product>("SELECT * FROM products ORDER BY featured DESC, id DESC");
  const all = rows.map(summary);
  const inStock = rows.filter((r) => r.stock > 0);
  // Featured first; fall back to newest in-stock pieces if nothing is marked featured.
  const featured = (inStock.some((r) => r.featured) ? inStock.filter((r) => r.featured) : inStock).slice(0, 8).map(summary);
  const cats = CATEGORIES.map((name) => {
    const ps = all.filter((p) => p.category === name);
    return { name, count: ps.length, cover: ps.find((p) => p.photos.length)?.photos[0] ?? null };
  });
  // Fan of bridal photos: Sets first, then other pieces; category art until real photos exist.
  const withPhotos = [...all.filter((p) => p.category === "Sets"), ...all.filter((p) => p.category !== "Sets")].filter((p) => p.photos.length);
  const fan = withPhotos.length >= 3
    ? withPhotos.slice(0, 5).map((p) => thumb(p.photos[0]))
    : ["Sets", "Necklaces", "Earrings", "Bangles", "Rings"].map(placeholderFor);

  return (
    <>
      <Collections3D cats={cats} />

      <section className="mx-auto max-w-7xl px-6 pt-10 pb-16 md:pt-16">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Handpicked</p>
            <h2 className="font-display text-5xl md:text-6xl">Featured <Gold>pieces</Gold></h2>
          </div>
          <Link href="/shop" className="group flex items-center gap-2 text-sm text-gold">
            View all <ArrowIcon className="transition group-hover:translate-x-1" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {featured.map((p, i) => (
            <Reveal key={p.id} i={i}><ProductCard p={p} /></Reveal>
          ))}
        </div>
      </section>

      <BridalBanner images={fan} />
      <Gallery products={all.slice(0, 12)} />
      <Stats designs={all.length} collections={cats.filter((c) => c.count).length} from={all.length ? Math.min(...all.map((p) => p.price)) : 0} />
    </>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <StyleMarquee />
      <section className="relative isolate mx-auto max-w-5xl px-6 pt-28 pb-10 md:pt-40 md:pb-16">
        <SilkBackdrop />
        <p className="eyebrow text-center">Our story</p>
        <ScrollWords
          className="justify-center text-center font-display text-4xl leading-[1.15] md:text-6xl"
          text="Every piece is chosen to make you feel *radiant* — at weddings, festivals and every day in between — without the price of *gold.*"
        />
      </section>
      <Suspense fallback={<div className="h-[100svh]" />}><ShopSections /></Suspense>
    </>
  );
}
