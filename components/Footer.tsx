import Link from "next/link";
import { CATEGORIES, SITE } from "@/lib/site";
import { InstagramIcon, WhatsAppIcon } from "@/components/icons";

export default function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden border-t border-white/10 pt-20">
      <div className="pointer-events-none absolute inset-x-0 -top-40 h-80 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,.12),transparent_70%)]" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="font-display text-4xl text-gold-grad">{SITE.name}</p>
          <p className="mt-3 max-w-xs text-sm text-white/50">{SITE.tagline}. Designed to shine at every celebration.</p>
          <div className="mt-6 flex gap-2">
            {SITE.whatsapp && <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer" className="nav-icon border border-white/10" aria-label="WhatsApp"><WhatsAppIcon /></a>}
            {SITE.instagram && <a href={SITE.instagram} target="_blank" rel="noreferrer" className="nav-icon border border-white/10" aria-label="Instagram"><InstagramIcon /></a>}
          </div>
        </div>
        <FooterCol title="Shop" links={CATEGORIES.map((c) => [c, `/shop?category=${c}`])} />
        <FooterCol title="Account" links={[["My orders", "/account"], ["Wishlist", "/wishlist"], ["Bag", "/cart"], ["Sign in", "/login"]]} />
        <div>
          <p className="eyebrow">Visit us</p>
          <p className="text-sm whitespace-pre-line text-white/55">{SITE.address || "Shop online — we deliver to your door."}</p>
          {SITE.whatsapp && <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-gold hover:underline">Chat on WhatsApp →</a>}
        </div>
      </div>
      {/* Decorative wordmark as SVG, so it isn't treated as low-contrast body text. */}
      <svg aria-hidden viewBox="0 0 600 170" className="pointer-events-none mx-auto mt-16 block w-[88vw] max-w-6xl select-none">
        <text x="300" y="140" textAnchor="middle" fontSize="190" className="fill-white/[0.03] font-display">Riya</text>
      </svg>
      <div className="border-t border-white/10 py-6 text-center text-xs text-white/55">
        © {SITE.name} · Imitation jewellery — not real gold or silver · Cash on Delivery available
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <p className="eyebrow">{title}</p>
      <ul className="space-y-2 text-sm text-white/60">
        {links.map(([label, href]) => <li key={label}><Link href={href} className="transition hover:text-gold">{label}</Link></li>)}
      </ul>
    </div>
  );
}
