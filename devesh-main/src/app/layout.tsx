import type { Metadata } from "next";
import { Cormorant_Garamond, Caveat, Inter } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "For radhey — Happy Girlfriend's Day ❤️",
  description: "A handcrafted digital experience made with love.",
  openGraph: {
    title: "For Toshi — Happy Girlfriend's Day",
    description: "A handcrafted digital love experience.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${cormorant.variable} ${caveat.variable} ${inter.variable}`}>
      <body className="bg-[#04030a] text-white overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
