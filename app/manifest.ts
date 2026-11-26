import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Lets shoppers "Add to Home Screen" and open the shop like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: "Riya",
    description: `${SITE.tagline}. Cash on Delivery available.`,
    start_url: "/",
    display: "standalone",
    background_color: "#0b0908",
    theme_color: "#0b0908",
    orientation: "portrait",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Shop all", url: "/shop" },
      { name: "Bridal sets", url: "/shop?category=Sets" },
      { name: "My bag", url: "/cart" },
    ],
  };
}
