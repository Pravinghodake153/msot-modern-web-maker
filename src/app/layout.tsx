import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Website Transformation Studio | Premium Redesign in Seconds",
  description:
    "Transform any website into a modern, high-converting masterpiece. AI-powered auditing, redesign, and one-click Vercel deployment.",
  keywords: ["AI website builder", "website redesign", "UI/UX audit", "website transformation"],
  openGraph: {
    title: "AI Website Transformation Studio",
    description: "Transform any website into a modern, high-converting masterpiece.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="min-h-screen bg-[#0a0a0a] text-[#ededed] antialiased">
        {children}
      </body>
    </html>
  );
}
