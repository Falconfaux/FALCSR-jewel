import Link from "next/link";

// Auth is checked in every admin page and action (layouts don't re-run on client navigation).
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="page">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="font-display text-5xl">Admin</h1>
        </div>
        <nav className="flex flex-wrap gap-2">
          <Link href="/admin" className="chip">Orders</Link>
          <Link href="/admin/products" className="chip">Products</Link>
          <Link href="/admin/products/new" className="btn-gold px-5 py-2">+ Add product</Link>
        </nav>
      </div>
      {children}
    </div>
  );
}
