import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { BuyBox, ProductGallery } from "@/components/ProductView";
import { Reveal } from "@/components/motion";
import { ChatIcon, GemIcon, TruckIcon } from "@/components/icons";
import { dbRead, summary, type Product } from "@/lib/db";
import { discount, imageUrl, rupees } from "@/lib/site";
import Gold from "@/components/Gold";

async function load(id: string) {
  const db = await dbRead();
  const n = Number(id);
  return Number.isInteger(n) && n > 0 && n < 2 ** 31 ? db.one<Product>("SELECT * FROM products WHERE id = $1", [n]) : undefined;
}

export async function generateMetadata({ params }: PageProps<"/product/[id]">): Promise<Metadata> {
  const p = await load((await params).id);
  if (!p) return {};
  const s = summary(p);
  return {
    title: p.name,
    description: p.description || `${p.name} — ${p.category} at ${rupees(p.price)}`,
    openGraph: { images: [imageUrl(s.photos[0], p.category)] },
  };
}

export default async function ProductPage({ params }: PageProps<"/product/[id]">) {
  const row = await load((await params).id);
  if (!row) notFound();
  const p = summary(row);
  const off = discount(p.price, p.mrp);
  const db = await dbRead();
  const related = (await db.q<Product>("SELECT * FROM products WHERE category = $1 AND id <> $2 ORDER BY stock = 0, featured DESC, id DESC LIMIT 4",
    [p.category, p.id])).map(summary);

  return (
    <div className="page">
      <nav className="mb-8 flex gap-2 text-xs tracking-wider text-white/60 uppercase max-md:mb-5" aria-label="Breadcrumb">
        <Link href="/shop" className="hover:text-gold">Shop</Link>/
        <Link href={`/shop?category=${p.category}`} className="hover:text-gold">{p.category}</Link>/
        <span className="truncate text-white/70">{p.name}</span>
      </nav>

      <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <ProductGallery photos={p.photos} category={p.category} name={p.name} />

        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="eyebrow">{p.category}</p>
          <h1 className="font-display text-5xl leading-[1.02] md:text-6xl">{p.name}</h1>
          <div className="mt-6 flex items-baseline gap-4">
            <span className="font-display text-4xl text-gold-grad">{rupees(p.price)}</span>
            {off > 0 && (
              <>
                <s className="text-lg text-white/55">{rupees(p.mrp!)}</s>
                <span className="rounded-full bg-gold/15 px-3 py-1 text-xs text-gold">Save {off}%</span>
              </>
            )}
          </div>

          {row.description && <p className="mt-8 leading-relaxed whitespace-pre-line text-white/70">{row.description}</p>}

          <div className="mt-8"><BuyBox p={p} /></div>

          <ul className="mt-10 grid gap-3 border-t border-white/10 pt-8 text-sm text-white/60">
            <li className="flex items-center gap-3"><TruckIcon className="text-gold" /> Cash on Delivery available</li>
            <li className="flex items-center gap-3"><GemIcon className="text-gold" /> Imitation jewellery — not real gold or silver</li>
            <li className="flex items-center gap-3"><ChatIcon className="text-gold" /> Questions? We&apos;re happy to help before you order</li>
          </ul>
          <details className="group mt-6 border-t border-white/10 pt-6 text-sm text-white/60">
            <summary className="flex cursor-pointer list-none items-center justify-between text-white/80">Care tips <span className="transition group-open:rotate-45">+</span></summary>
            <p className="mt-3 leading-relaxed">Keep away from water, perfume and sprays. Store in an airtight pouch and wipe gently with a soft dry cloth after wearing.</p>
          </details>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-32">
          <h2 className="mb-10 font-display text-4xl md:text-5xl">You may also <Gold>love</Gold></h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {related.map((r, i) => <Reveal key={r.id} i={i}><ProductCard p={r} /></Reveal>)}
          </div>
        </section>
      )}
    </div>
  );
}
