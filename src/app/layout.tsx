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
import { ClerkProvider, SignInButton, SignUpButton, Show, UserButton } from "@clerk/nextjs";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Anti Tradehub | Premium Digital Marketplace",
  description: "The ultimate destination for premium digital subscriptions — streaming, AI tools, gaming, VPN and more. Instant delivery. No gatekeeping.",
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
        <ClerkProvider>
          <header className="fixed top-24 right-6 z-50 bg-[#0a0a0a]/80 backdrop-blur-md border border-white/10 rounded-2xl p-3 flex items-center gap-3 hidden">
            <Show when="signed-out">
              <SignInButton />
              <SignUpButton />
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </header>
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
        </ClerkProvider>
      </body>
    </html>
  );
}

