import { imageUrl } from "@/lib/site";

/** Product photo, or category artwork when no photo has been uploaded yet. */
export default function ProductImage({ src, category, alt, className = "", eager, style }: {
  src?: string | null; category: string; alt: string; className?: string; eager?: boolean; style?: React.CSSProperties;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imageUrl(src, category)} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async"
      className={`object-cover ${className}`} style={style} draggable={false} />
  );
}
