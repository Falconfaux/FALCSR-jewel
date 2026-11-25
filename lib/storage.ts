import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { del, put } from "@vercel/blob";

export const IMAGE_EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif", "image/gif": "gif" };

// Vercel Blob when BLOB_READ_WRITE_TOKEN is set (production); local data/uploads otherwise (dev).
const blobEnabled = () => !!process.env.BLOB_READ_WRITE_TOKEN;

/** Stores a product photo; returns a full URL (Blob) or a local file name. */
export async function saveImage(file: File): Promise<string> {
  const name = `${randomBytes(12).toString("hex")}.${IMAGE_EXT[file.type]}`;
  if (blobEnabled()) {
    const blob = await put(`products/${name}`, file, { access: "public", contentType: file.type });
    return blob.url;
  }
  await mkdir("data/uploads", { recursive: true });
  await writeFile(`data/uploads/${name}`, Buffer.from(await file.arrayBuffer()));
  return name;
}

/** Best-effort removal; a missing file is not an error. */
export async function removeImages(srcs: string[]) {
  const urls = srcs.filter((s) => s.startsWith("https://"));
  const local = srcs.filter((s) => !s.startsWith("https://"));
  if (urls.length && blobEnabled()) await del(urls).catch(() => {});
  await Promise.all(local.map((n) => unlink(`data/uploads/${n}`).catch(() => {})));
}
