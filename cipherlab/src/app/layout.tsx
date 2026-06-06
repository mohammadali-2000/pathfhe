import type { Metadata } from "next";
import { Inter, Geist } from "next/font/google";
import "./globals.css";
import { PathFHEProvider } from "@/context/CipherLabContext";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PathFHE Analytics | Secure Healthcare Intelligence",
  description:
    "Privacy-preserving healthcare analytics powered by Fully Homomorphic Encryption on the Fhenix Helium Testnet.",
  keywords: ["FHE", "healthcare", "privacy", "analytics", "blockchain"],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)} suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 antialiased font-sans" suppressHydrationWarning>
        <PathFHEProvider>{children}</PathFHEProvider>
      </body>
    </html>
  );
}
