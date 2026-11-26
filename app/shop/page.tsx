import ProductCard from "@/components/ProductCard";
import ShopFilters, { type ShopParams } from "@/components/ShopFilters";
import { Reveal } from "@/components/motion";
import { CATEGORIES, MAX_PRICES, SORTS } from "@/lib/site";
import { dbRead, summary, type Product } from "@/lib/db";
import Gold from "@/components/Gold";
import { RaysBackdrop } from "@/components/Ambient";

export const metadata = { title: "Shop" };

const ORDER: Record<string, string> = {
  featured: "stock = 0, featured DESC, id DESC",
  new: "stock = 0, id DESC",
  price_asc: "stock = 0, price ASC",
  price_desc: "stock = 0, price DESC",
};

export default async function Shop({ searchParams }: PageProps<"/shop">) {
  const sp = await searchParams;
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string).trim() : undefined);
  // Only accept known values — everything else is ignored.
  const params: ShopParams = {
    category: CATEGORIES.includes(one("category") ?? "") ? one("category") : undefined,
    q: one("q") || undefined,
    sort: Object.hasOwn(SORTS, one("sort") ?? "") ? one("sort") : undefined,
    max: MAX_PRICES.includes(one("max") ?? "") ? one("max") : undefined,
    stock: one("stock") ? "1" : undefined,
  };

  const db = await dbRead();
  const products = (await db.q<Product>(
    `SELECT * FROM products
     WHERE ($1::text IS NULL OR category = $1)
       AND ($2::text IS NULL OR name ILIKE '%' || $2 || '%' OR description ILIKE '%' || $2 || '%')
       AND ($3::int IS NULL OR price <= $3)
       AND ($4::text IS NULL OR stock > 0)
     ORDER BY ${ORDER[params.sort ?? "featured"]}`,
    [params.category ?? null, params.q ?? null, params.max ? Number(params.max) : null, params.stock ?? null],
  )).map(summary);

  return (
    <div className="page relative isolate">
      <RaysBackdrop />
      <header className="mb-10">
        <p className="eyebrow">{params.category ? "Collection" : "The shop"}</p>
        <h1 className="font-display text-6xl md:text-8xl">
          {params.category ?? <>All <Gold>jewellery</Gold></>}
        </h1>
      </header>
      <ShopFilters params={params} count={products.length} />
      {products.length ? (
        <section className="mt-10" aria-labelledby="products-heading">
          <h2 id="products-heading" className="sr-only">Products</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
            {products.map((p, i) => <Reveal key={p.id} i={i} instant={i < 4}><ProductCard p={p} eager={i < 2} /></Reveal>)}
          </div>
        </section>
      ) : (
        <div className="py-24 text-center">
          <p className="font-display text-3xl">Nothing matches those filters</p>
          <p className="mt-2 text-white/50">Try removing a filter or searching for something else.</p>
        </div>
      )}
    </div>
  );
}
