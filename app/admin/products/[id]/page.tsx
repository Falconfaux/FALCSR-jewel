import { notFound } from "next/navigation";
import ProductForm from "@/components/ProductForm";
import { requireAdmin } from "@/lib/auth";
import { dbRead, summary, type Product } from "@/lib/db";

export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const db = await dbRead();
  const n = Number(id);
  const p = Number.isInteger(n) && n > 0 && n < 2 ** 31 ? await db.one<Product>("SELECT * FROM products WHERE id = $1", [n]) : undefined;
  if (!p) notFound();
  return <ProductForm p={{ ...summary(p), featured: !!p.featured }} description={p.description} />;
}
