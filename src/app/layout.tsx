import type { Metadata } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/store";
import { AuthProvider } from "@/lib/auth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ShawlTrail from "@/components/ShawlTrail";
import SmoothScroll from "@/components/SmoothScroll";
import { Toaster } from "sonner";
import { getCategories } from "@/lib/data";
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://antitradehub.shop'),
  title: {
    default: "Anti Tradehub | Premium Digital Marketplace",
    template: "%s | Anti Tradehub",
  },
  description: "The ultimate destination for premium digital subscriptions. Discover exclusive access to top-tier streaming services, elite AI tools, premium gaming passes, and secure VPNs—all delivered instantly. No gatekeeping, just elite digital assets.",
  keywords: ["digital marketplace", "streaming subscriptions", "premium AI tools", "gaming passes", "software licenses", "instant delivery"],
  authors: [{ name: "Anti Tradehub" }],
  creator: "Anti Tradehub",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://antitradehub.shop",
    siteName: "Anti Tradehub",
    title: "Anti Tradehub | The Premium Digital Marketplace",
    description: "Unlock elite digital assets. Instant delivery on premium streaming, AI tools, and gaming subscriptions.",
    images: [
      {
        url: "https://antitradehub.shop/og-image.jpg", // You can upload an actual image here later
        width: 1200,
        height: 630,
        alt: "Anti Tradehub Command Center",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Anti Tradehub | Premium Digital Subscriptions",
    description: "Instant delivery on elite streaming, AI tools, and gaming passes. No gatekeeping.",
    creator: "@antitradehub",
    images: ["https://antitradehub.shop/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let categories: any[] = [];
  try {
    categories = await getCategories();
  } catch (e) {
    // categories will use mock fallback from data.ts
  }

  return (
    <html
      lang="en"
      className={`${bricolage.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-[#0a0a0a] text-white selection:bg-[#BAFF66] selection:text-black antialiased">
          <CartProvider>
            <AuthProvider>
              <SmoothScroll>
                {/* Ambient Green Spots */}
                <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-60">
                  <div className="absolute top-[-10%] left-[-5%] w-[40vw] h-[40vw] bg-[#BAFF66]/30 blur-[120px] rounded-full" />
                  <div className="absolute bottom-[10%] right-[-10%] w-[50vw] h-[50vw] bg-[#BAFF66]/30 blur-[140px] rounded-full" />
                  <div className="absolute top-[40%] left-[20%] w-[30vw] h-[30vw] bg-[#BAFF66]/20 blur-[100px] rounded-full" />
                </div>
                <div className="relative z-10">
                  <Toaster position="bottom-right" toastOptions={{ className: "border border-white/10 bg-[#0a0a0a] text-white font-medium shadow-lg rounded-2xl p-4" }} />
                  <ShawlTrail />
                  <Navbar initialCategories={categories} />
                  <main className="flex-grow">
                    {children}
                  </main>
                  <Footer initialCategories={categories} />
                </div>
              </SmoothScroll>
            </AuthProvider>
          </CartProvider>
      </body>
    </html>
  );
}

