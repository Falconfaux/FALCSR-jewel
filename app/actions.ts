"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import db, { photos, type Product } from "@/lib/db";
import { CATEGORIES, ORDER_STATUSES } from "@/lib/site";
import { endSession, ensureAdmin, getUser, hashPassword, requireAdmin, startSession, verifyPassword } from "@/lib/auth";
import { IMAGE_EXT, removeImages, saveImage } from "@/lib/storage";

type FormState = { error?: string; orderId?: number } | undefined;

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
// Only allow same-site relative redirects after login.
const safeNext = (n: string) => (n.startsWith("/") && !n.startsWith("//") ? n : "/account");

/* ---------- auth ---------- */

export async function register(_: FormState, f: FormData): Promise<FormState> {
  const name = str(f, "name"), email = str(f, "email").toLowerCase(), password = String(f.get("password") ?? "");
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter your name and a valid email." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  const created = await db.one<{ id: number }>(
    "INSERT INTO users (name, email, password) VALUES ($1, $2, $3) ON CONFLICT (email) DO NOTHING RETURNING id",
    [name, email, hashPassword(password)],
  );
  if (!created) return { error: "An account with this email already exists." };
  await startSession(created.id);
  redirect(safeNext(str(f, "next")));
}

export async function login(_: FormState, f: FormData): Promise<FormState> {
  await ensureAdmin();
  const user = await db.one<{ id: number; password: string }>("SELECT id, password FROM users WHERE email = $1", [str(f, "email").toLowerCase()]);
  if (!user || !verifyPassword(String(f.get("password") ?? ""), user.password)) return { error: "Wrong email or password." };
  await startSession(user.id);
  redirect(safeNext(str(f, "next")));
}

export async function logout() {
  await endSession();
  redirect("/");
}

/* ---------- checkout ---------- */

export async function placeOrder(_: FormState, f: FormData): Promise<FormState> {
  const user = await getUser();
  if (!user) redirect("/login?next=/cart");

  const name = str(f, "name"), phone = str(f, "phone"), address = str(f, "address");
  if (!name || !/^[0-9+\s-]{10,15}$/.test(phone) || address.length < 10)
    return { error: "Please fill in your name, a valid phone number and full address." };

  let items: { id: number; qty: number }[];
  try {
    items = JSON.parse(str(f, "items"));
    if (!Array.isArray(items) || !items.length || !items.every((i) => Number.isInteger(i.id) && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 20))
      throw 0;
  } catch {
    return { error: "Your cart is empty or invalid." };
  }

  // Prices and stock come from the DB, never from the browser.
  try {
    const orderId = await db.tx(async (t) => {
      const lines = [];
      for (const i of items) {
        // FOR UPDATE locks the row so two shoppers can't both buy the last piece.
        const p = await t.one<Product>("SELECT * FROM products WHERE id = $1 FOR UPDATE", [i.id]);
        if (!p) throw new Error("A product in your cart is no longer available.");
        if (p.stock < i.qty) throw new Error(p.stock ? `Only ${p.stock} left of "${p.name}".` : `"${p.name}" is sold out.`);
        lines.push({ p, qty: i.qty });
      }
      const total = lines.reduce((s, l) => s + l.p.price * l.qty, 0);
      const order = await t.one<{ id: number }>(
        "INSERT INTO orders (user_id, name, phone, address, total) VALUES ($1, $2, $3, $4, $5) RETURNING id",
        [user.id, name, phone, address, total],
      );
      for (const { p, qty } of lines) {
        await t.q("INSERT INTO order_items (order_id, product_id, name, price, qty) VALUES ($1, $2, $3, $4, $5)", [order!.id, p.id, p.name, p.price, qty]);
        await t.q("UPDATE products SET stock = stock - $1 WHERE id = $2", [qty, p.id]);
      }
      return order!.id;
    });
    return { orderId };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

/* ---------- admin ---------- */

const MAX_PHOTOS = 8;

export async function saveProduct(_: FormState, f: FormData): Promise<FormState> {
  await requireAdmin();
  const id = Number(f.get("id")) || null;
  const name = str(f, "name"), category = str(f, "category");
  const price = Number(f.get("price")), stock = Number(f.get("stock"));
  const mrp = f.get("mrp") ? Number(f.get("mrp")) : null;
  if (!name || !CATEGORIES.includes(category)) return { error: "Name and category are required." };
  if (!Number.isInteger(price) || price < 0 || !Number.isInteger(stock) || stock < 0 || (mrp !== null && (!Number.isInteger(mrp) || mrp < 0)))
    return { error: "Price, MRP and stock must be whole numbers ≥ 0." };

  const existing = id ? await db.one<Pick<Product, "images">>("SELECT images FROM products WHERE id = $1", [id]) : undefined;
  if (id && !existing) return { error: "That product no longer exists." };
  const before = existing ? photos(existing) : [];
  // Keep only photos that really belong to this product, in the order the form sent them.
  const keep = f.getAll("keep").map(String).filter((k) => before.includes(k));

  const files = f.getAll("images").filter((x): x is File => x instanceof File && x.size > 0);
  if (keep.length + files.length > MAX_PHOTOS) return { error: `Up to ${MAX_PHOTOS} photos per product.` };
  for (const file of files) {
    if (!IMAGE_EXT[file.type]) return { error: `"${file.name}" must be JPG, PNG, WEBP, AVIF or GIF.` };
    if (file.size > 5 * 1024 * 1024) return { error: `"${file.name}" is over 5 MB.` };
  }
  const added = await Promise.all(files.map(saveImage));
  const images = JSON.stringify([...keep, ...added]);

  const vals = [name, str(f, "description"), category, price, mrp, stock, !!f.get("featured"), images];
  if (id) {
    await db.q("UPDATE products SET name=$1, description=$2, category=$3, price=$4, mrp=$5, stock=$6, featured=$7, images=$8 WHERE id=$9", [...vals, id]);
    await removeImages(before.filter((b) => !keep.includes(b)));
  } else {
    await db.q("INSERT INTO products (name, description, category, price, mrp, stock, featured, images) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)", vals);
  }
  redirect("/admin/products");
}

export async function deleteProduct(f: FormData) {
  await requireAdmin();
  const row = await db.one<Pick<Product, "images">>("DELETE FROM products WHERE id = $1 RETURNING images", [Number(f.get("id"))]);
  if (row) await removeImages(photos(row));
  revalidatePath("/admin/products");
}

export async function setOrderStatus(f: FormData) {
  await requireAdmin();
  const id = Number(f.get("id")), status = str(f, "status");
  if (!ORDER_STATUSES.includes(status)) return;
  await db.tx(async (t) => {
    const prev = (await t.one<{ status: string }>("SELECT status FROM orders WHERE id = $1 FOR UPDATE", [id]))?.status;
    if (!prev || prev === status) return;
    // Put stock back when an order is cancelled (and take it again if un-cancelled).
    const sign = status === "cancelled" ? 1 : prev === "cancelled" ? -1 : 0;
    if (sign)
      await t.q(
        `UPDATE products p SET stock = GREATEST(0, p.stock + $1 * oi.qty)
         FROM (SELECT product_id, SUM(qty)::int AS qty FROM order_items WHERE order_id = $2 GROUP BY product_id) oi
         WHERE p.id = oi.product_id`,
        [sign, id],
      );
    await t.q("UPDATE orders SET status = $1 WHERE id = $2", [status, id]);
  });
  revalidatePath("/admin");
}
