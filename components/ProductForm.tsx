"use client";

import { useActionState, useState } from "react";
import { saveProduct } from "@/app/actions";
import ProductImage from "@/components/ProductImage";
import { CloseIcon, PlusIcon } from "@/components/icons";
import type { ProductSummary } from "@/lib/db";
import { CATEGORIES } from "@/lib/site";

export default function ProductForm({ p, description }: { p?: ProductSummary & { featured: boolean }; description?: string }) {
  const [state, action, pending] = useActionState(saveProduct, undefined);
  const [keep, setKeep] = useState<string[]>(p?.photos ?? []);
  const [previews, setPreviews] = useState<string[]>([]);
  const [shrinking, setShrinking] = useState(false);
  const move = (i: number, d: number) => setKeep((k) => { const n = [...k]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; });

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="card space-y-5 p-7">
        <h1 className="font-display text-4xl">{p ? "Edit product" : "Add a product"}</h1>
        {p && <input type="hidden" name="id" value={p.id} />}
        <label className="block"><span className="label">Name</span><input name="name" required defaultValue={p?.name} className="input" placeholder="e.g. Kundan Choker Set" /></label>
        <label className="block"><span className="label">Description</span>
          <textarea name="description" defaultValue={description} className="input min-h-36" placeholder="Material, finish, size, what's included…" />
        </label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block"><span className="label">Category</span>
            <select name="category" defaultValue={p?.category} className="input">
              {CATEGORIES.map((c) => <option key={c} className="bg-[#120d09]">{c}</option>)}
            </select>
          </label>
          <label className="block"><span className="label">Stock</span><input name="stock" type="number" min={0} required defaultValue={p?.stock ?? 1} className="input" /></label>
          <label className="block"><span className="label">Selling price (₹)</span><input name="price" type="number" min={0} required defaultValue={p?.price} className="input" /></label>
          <label className="block"><span className="label">MRP (₹) — optional, shows % off</span><input name="mrp" type="number" min={0} defaultValue={p?.mrp ?? ""} className="input" /></label>
        </div>
        <label className="flex items-center gap-3 text-sm"><input name="featured" type="checkbox" defaultChecked={p?.featured} className="size-4 accent-[#d4af37]" /> Feature on the home page</label>
      </div>

      <div className="space-y-5">
        <div className="card space-y-4 p-6">
          <div>
            <p className="font-display text-2xl">Photos</p>
            <p className="text-xs text-white/45">First photo is the cover. Up to 8, max 5 MB each.</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {keep.map((src, i) => (
              <div key={src} className="group relative overflow-hidden rounded-xl border border-white/10">
                <input type="hidden" name="keep" value={src} />
                <ProductImage src={src} category={p?.category ?? ""} alt="" className="aspect-square w-full" sizes="120px" />
                {i === 0 && <span className="absolute top-1 left-1 rounded-full bg-gold px-2 text-[9px] font-semibold text-black">COVER</span>}
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/70 opacity-0 transition group-hover:opacity-100">
                  <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="px-2 py-1 text-xs disabled:opacity-30" aria-label="Move left">←</button>
                  <button type="button" onClick={() => setKeep((k) => k.filter((x) => x !== src))} className="px-2 py-1 text-red-300" aria-label="Remove photo"><CloseIcon width={14} /></button>
                  <button type="button" disabled={i === keep.length - 1} onClick={() => move(i, 1)} className="px-2 py-1 text-xs disabled:opacity-30" aria-label="Move right">→</button>
                </div>
              </div>
            ))}
            {previews.map((url) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={url} src={url} alt="" className="aspect-square w-full rounded-xl border border-dashed border-gold/50 object-cover" />
            ))}
            <label className="grid aspect-square cursor-pointer place-items-center rounded-xl border border-dashed border-white/20 text-white/50 transition hover:border-gold hover:text-gold">
              <span className="flex flex-col items-center gap-1 text-xs"><PlusIcon />Add</span>
              <input name="images" type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif,image/gif" className="sr-only"
                onChange={async (e) => {
                  const input = e.currentTarget;
                  previews.forEach(URL.revokeObjectURL);
                  setShrinking(true);
                  // Shrink phone photos before upload: faster on mobile data, well under the 5 MB limit.
                  const files = await Promise.all(Array.from(input.files ?? []).map(shrink));
                  const dt = new DataTransfer();
                  files.forEach((f) => dt.items.add(f));
                  input.files = dt.files;
                  setPreviews(files.map((f) => URL.createObjectURL(f)));
                  setShrinking(false);
                }} />
            </label>
          </div>
          {previews.length > 0 && <p className="text-xs text-gold/80">{previews.length} new photo(s) will be added when you save. Picking again replaces this selection.</p>}
        </div>
        {state?.error && <p className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">{state.error}</p>}
        <button disabled={pending || shrinking} className="btn-gold w-full py-4">{shrinking ? "Preparing photos…" : pending ? "Saving…" : "Save product"}</button>
      </div>
    </form>
  );
}

/** Resize to at most 1600px on the long side and re-encode (WebP, or JPEG where WebP encoding isn't supported). */
async function shrink(file: File): Promise<File> {
  if (file.type === "image/gif") return file; // keep animation
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const toBlob = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.82));
    let blob = await toBlob("image/webp");
    if (!blob || blob.type !== "image/webp") blob = await toBlob("image/jpeg");
    if (!blob || blob.size >= file.size) return file; // already small — keep the original
    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + "." + ext, { type: blob.type });
  } catch {
    return file; // unsupported format: let the server validate it
  }
}
