// Store details — edit these freely. Safe to import from client and server code.
export const SITE = {
  name: "Riya Jewellers",
  tagline: "Handpicked imitation jewellery",
  announcement: "Cash on Delivery available · Order on WhatsApp",
  // WhatsApp number with country code, digits only, e.g. "919876543210". Leave "" to hide WhatsApp buttons.
  whatsapp: "",
  instagram: "", // e.g. "https://instagram.com/riyajewellers"
  address: "", // shop address shown in the footer
  styles: ["Kundan", "Polki", "Temple", "American Diamond", "Oxidised", "Pearl", "Meenakari"],
  promises: [
    { title: "Cash on Delivery", text: "Pay when your jewellery reaches you." },
    { title: "Handpicked designs", text: "Every piece is chosen for finish and comfort." },
    { title: "Talk to us", text: "Questions about a piece? Message us any time." },
  ],
};

export const CATEGORIES = ["Necklaces", "Earrings", "Bangles", "Rings", "Anklets", "Sets"];
export const SORTS: Record<string, string> = { featured: "Featured", new: "Newest", price_asc: "Price: low to high", price_desc: "Price: high to low" };
export const MAX_PRICES = ["500", "1000", "2000", "5000"];
export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

/** Placeholder artwork until real photos are uploaded. */
export const placeholderFor = (category: string) =>
  `/placeholders/${CATEGORIES.includes(category) ? category.toLowerCase() : "default"}.svg`;

// Photos are full Blob URLs in production, or local file names (served by /img) in development.
export const imageUrl = (src: string | null | undefined, category: string) =>
  !src ? placeholderFor(category) : src.startsWith("https://") ? src : `/img/${src}`;

/** Small optimized copy of an uploaded photo via Next's image optimizer (for decorative card stacks). */
export const thumb = (src: string, width = 384) =>
  src.startsWith("https://") ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75` : imageUrl(src, "");

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const discount = (price: number, mrp: number | null) => (mrp && mrp > price ? Math.round((1 - price / mrp) * 100) : 0);
