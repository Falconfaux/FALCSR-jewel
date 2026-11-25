import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { getUser } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";
import { SITE } from "@/lib/site";
import "./globals.css";

const heading = Cormorant_Garamond({ variable: "--font-heading", subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"] });
const body = Inter({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: `${SITE.name} — ${SITE.tagline}`, template: `%s · ${SITE.name}` },
  description: "Beautiful imitation jewellery — necklaces, jhumkas, bangles, rings and bridal sets at honest prices. Cash on Delivery available.",
};
export const viewport: Viewport = { themeColor: "#0b0908" };

async function NavWithUser() {
  const u = await getUser();
  return <Navbar user={u && { name: u.name, isAdmin: !!u.is_admin }} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable} antialiased`}>
      <body className="flex min-h-svh flex-col font-sans">
        <Suspense fallback={<Navbar user={undefined} />}><NavWithUser /></Suspense>
        <main className="flex-1">{children}</main>
        <Footer />
        <Providers />
      </body>
    </html>
  );
}
