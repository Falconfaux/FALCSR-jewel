import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import db from "./db";

const COOKIE = "riya_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type User = { id: number; name: string; email: string; is_admin: boolean };

export function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`;
}

export function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const a = Buffer.from(hash, "hex");
  const b = scryptSync(pw, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  await db.q("INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, now() + make_interval(secs => $3))", [token, userId, MAX_AGE]);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.q("DELETE FROM sessions WHERE token = $1", [token]);
  jar.delete(COOKIE);
}

export async function getUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  return (await db.one<User>(
    `SELECT u.id, u.name, u.email, u.is_admin FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = $1 AND s.expires_at > now()`,
    [token],
  )) ?? null;
}

export async function requireUser(next = "/account") {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (!user.is_admin) redirect("/");
  return user;
}

// Create/refresh the admin account from ADMIN_EMAIL / ADMIN_PASSWORD (once per server instance, before a login).
let adminSynced: Promise<unknown> | null = null;
export function ensureAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return Promise.resolve();
  return (adminSynced ??= db
    .q(
      `INSERT INTO users (name, email, password, is_admin) VALUES ('Admin', $1, $2, true)
       ON CONFLICT (email) DO UPDATE SET is_admin = true, password = excluded.password`,
      [ADMIN_EMAIL.toLowerCase(), hashPassword(ADMIN_PASSWORD)],
    )
    .catch((e) => { adminSynced = null; throw e; }));
}
