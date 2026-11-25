import { Pool, type PoolClient } from "pg";
import { attachDatabasePool } from "@vercel/functions";
import { connection } from "next/server";

// Postgres (Neon on Vercel). DATABASE_URL comes from the Neon integration / `vercel env pull`.
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, idleTimeoutMillis: 5_000 });
attachDatabasePool(pool); // lets Vercel Fluid compute release idle connections cleanly

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL, is_admin BOOLEAN NOT NULL DEFAULT false, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TIMESTAMPTZ NOT NULL);
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', category TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price >= 0), mrp INTEGER, stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  images TEXT NOT NULL DEFAULT '[]', featured BOOLEAN NOT NULL DEFAULT false, created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS orders (
  id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), name TEXT NOT NULL, phone TEXT NOT NULL,
  address TEXT NOT NULL, total INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS order_items (
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
  name TEXT NOT NULL, price INTEGER NOT NULL, qty INTEGER NOT NULL CHECK (qty > 0));
`;

// Placeholders so a brand-new shop isn't empty — replace from /admin.
const SEED: [string, string, string, number, number, number, boolean][] = [
  ["Kundan Bridal Necklace Set", "Gold-plated kundan set with matching earrings.", "Sets", 2499, 3999, 5, true],
  ["Pearl Jhumka Earrings", "Lightweight jhumkas with faux pearl drops.", "Earrings", 499, 799, 20, true],
  ["Antique Temple Bangles (Set of 4)", "Oxidised gold finish, size 2.6.", "Bangles", 899, 1299, 12, true],
  ["American Diamond Ring", "Adjustable AD stone cocktail ring.", "Rings", 349, 599, 30, false],
  ["Silver-tone Payal", "Pair of anklets with ghungroo.", "Anklets", 399, 599, 15, false],
  ["Choker with Emerald Stones", "Faux emerald choker, adjustable dori.", "Necklaces", 1299, 1999, 8, true],
];

// Created on first query (not at import) so `next build` never needs a database.
let ready: Promise<void> | null = null;
const init = () =>
  (ready ??= (async () => {
    const c = await pool.connect();
    try {
      await c.query("BEGIN");
      await c.query("SELECT pg_advisory_xact_lock(7240)"); // one instance migrates/seeds at a time
      await c.query(SCHEMA);
      const { rows } = await c.query("SELECT 1 FROM products LIMIT 1");
      if (!rows.length)
        for (const p of SEED)
          await c.query("INSERT INTO products (name, description, category, price, mrp, stock, featured) VALUES ($1,$2,$3,$4,$5,$6,$7)", p);
      await c.query("COMMIT");
    } catch (e) {
      await c.query("ROLLBACK");
      ready = null; // retry on the next request
      throw e;
    } finally {
      c.release();
    }
  })());

type Runner = Pick<Pool | PoolClient, "query">;
const helpers = (r: Runner) => ({
  /** All rows. Use $1, $2… placeholders. */
  q: async <T>(text: string, params: unknown[] = []) => (await r.query(text, params)).rows as T[],
  /** First row or undefined. */
  one: async <T>(text: string, params: unknown[] = []) => (await r.query(text, params)).rows[0] as T | undefined,
});
export type Db = ReturnType<typeof helpers>;

const base = helpers(pool);
const db = {
  q: async <T>(text: string, params?: unknown[]) => (await init(), base.q<T>(text, params)),
  one: async <T>(text: string, params?: unknown[]) => (await init(), base.one<T>(text, params)),
  /** Runs fn inside a transaction on one connection; rolls back if it throws. */
  async tx<T>(fn: (t: Db) => Promise<T>): Promise<T> {
    await init();
    const c = await pool.connect();
    try {
      await c.query("BEGIN");
      const out = await fn(helpers(c));
      await c.query("COMMIT");
      return out;
    } catch (e) {
      await c.query("ROLLBACK");
      throw e;
    } finally {
      c.release();
    }
  },
};

export type Product = {
  id: number; name: string; description: string; category: string; price: number;
  mrp: number | null; stock: number; images: string; featured: boolean; created_at: Date;
};
export type Order = {
  id: number; user_id: number; name: string; phone: string; address: string;
  total: number; status: string; created_at: Date;
};
export type OrderItem = { order_id: number; product_id: number | null; name: string; price: number; qty: number };

/** Parsed photo list of a product; first one is the cover. */
export const photos = (p: Pick<Product, "images">): string[] => JSON.parse(p.images);

/** Slim, serialisable shape passed to client components. */
export type ProductSummary = {
  id: number; name: string; category: string; price: number; mrp: number | null; stock: number; photos: string[];
};
export const summary = (p: Product): ProductSummary => ({
  id: p.id, name: p.name, category: p.category, price: p.price, mrp: p.mrp, stock: p.stock, photos: photos(p),
});

/** Use in pages: marks the render as request-time so database reads aren't baked into the build. */
export async function dbRead() {
  await connection();
  return db;
}

export default db;
