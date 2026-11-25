import { readFile } from "node:fs/promises";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", gif: "image/gif" };

export async function GET(_: Request, ctx: RouteContext<"/img/[name]">) {
  const { name } = await ctx.params;
  const m = /^[a-f0-9]{24}\.(jpg|png|webp|avif|gif)$/.exec(name); // blocks path traversal
  if (!m) return new Response("Not found", { status: 404 });
  try {
    const body = await readFile(`data/uploads/${name}`);
    return new Response(body, { headers: { "Content-Type": TYPES[m[1]], "Cache-Control": "public, max-age=31536000, immutable" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
