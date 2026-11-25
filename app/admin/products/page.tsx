import Link from "next/link";
import { deleteProduct } from "@/app/actions";
import ProductImage from "@/components/ProductImage";
import { rupees } from "@/lib/site";
import { requireAdmin } from "@/lib/auth";
import { dbRead, photos, type Product } from "@/lib/db";

export const metadata = { title: "Products" };

export default async function AdminProducts() {
  await requireAdmin();
  const db = await dbRead();
  const products = await db.q<Product>("SELECT * FROM products ORDER BY id DESC");
  return (
    <div className="card overflow-x-auto p-4">
      <table className="w-full text-left text-sm">
        <thead className="text-xs tracking-wider text-white/45 uppercase">
          <tr><th className="p-3"></th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Photos</th><th>Featured</th><th></th></tr>
        </thead>
        <tbody className="divide-y divide-white/10">
          {products.map((p) => (
            <tr key={p.id}>
              <td className="p-3"><ProductImage src={photos(p)[0]} category={p.category} alt={p.name} className="size-14 rounded-xl" /></td>
              <td><Link href={`/product/${p.id}`} className="font-medium hover:text-gold">{p.name}</Link></td>
              <td>{p.category}</td>
              <td>{rupees(p.price)}</td>
              <td className={p.stock <= 2 ? "text-red-400" : ""}>{p.stock}</td>
              <td>{photos(p).length || <span className="text-amber-300">none</span>}</td>
              <td className="text-gold">{p.featured ? "★" : ""}</td>
              <td className="space-x-3 whitespace-nowrap text-right">
                <Link href={`/admin/products/${p.id}`} className="text-gold hover:underline">Edit</Link>
                <form action={deleteProduct} className="inline">
                  <input type="hidden" name="id" value={p.id} />
                  <button className="text-red-400 hover:underline">Delete</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
