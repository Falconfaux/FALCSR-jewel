import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { getUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";
import Sparkle from "@/components/Sparkle";
import { SITE } from "@/lib/site";
import "./globals.css";

const heading = Cormorant_Garamond({ variable: "--font-heading", subsets: ["latin"], weight: ["400", "500"], style: ["normal", "italic"] });
const body = Inter({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s · ${SITE.name}` },
  description: "Beautiful imitation jewellery — necklaces, jhumkas, bangles, rings and bridal sets at honest prices. Cash on Delivery available.",
  appleWebApp: { capable: true, title: "Riya", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { themeColor: "#0b0908", viewportFit: "cover" }; // cover → env(safe-area-inset-*) works on notched phones

async function NavWithUser() {
  const u = await getUser();
  return <Navbar user={u && { name: u.name, isAdmin: !!u.is_admin }} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable} antialiased`}>
      <body className="flex min-h-svh flex-col font-sans max-lg:pb-[calc(4rem+env(safe-area-inset-bottom))]">
        <Suspense fallback={<Navbar user={undefined} />}><NavWithUser /></Suspense>
        <main className="flex flex-1 flex-col"><Sparkle>{children}</Sparkle></main>
        <Footer />
        <Providers />
      </body>
    </html>
  );
}
