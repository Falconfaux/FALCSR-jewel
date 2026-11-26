import Image from "next/image";
import { imageUrl } from "@/lib/site";

/**
 * Product photo, or category artwork when no photo has been uploaded yet.
 * Uploaded (Blob) photos go through next/image, so phones download a resized WebP/AVIF
 * that fits the slot (`sizes`) instead of the full original.
 */
export default function ProductImage({ src, category, alt, className = "", eager, style, sizes = "(max-width: 768px) 50vw, 25vw" }: {
  src?: string | null; category: string; alt: string; className?: string; eager?: boolean; style?: React.CSSProperties; sizes?: string;
}) {
  const url = imageUrl(src, category);
  const common = { className: `object-cover ${className}`, style, draggable: false } as const;
  if (url.startsWith("https://"))
    return <Image src={url} alt={alt} width={1200} height={1500} sizes={sizes} priority={eager} loading={eager ? undefined : "lazy"} {...common} />;
  // Local placeholder art / dev uploads: tiny SVGs or local files, served as-is.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async" {...common} />;
}
