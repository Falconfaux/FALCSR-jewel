import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page grid min-h-[70svh] place-items-center text-center">
      <div>
        <p className="font-display text-[9rem] leading-none text-gold-grad">404</p>
        <p className="mt-4 font-display text-3xl">This piece has gone missing</p>
        <p className="mt-2 text-white/50">The page you&apos;re looking for doesn&apos;t exist or was moved.</p>
        <Link href="/shop" className="btn-gold mt-8 inline-block">Browse the collection</Link>
      </div>
    </div>
  );
}
