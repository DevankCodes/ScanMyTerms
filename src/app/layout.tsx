import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const grotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-grotesk" });

export const metadata: Metadata = {
  title: "Scan My Terms — Document Intelligence",
  description:
    "Upload any PDF or paste a URL. Know what could hurt you, what benefits you, and what to read before you sign.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${grotesk.variable} dark`}>
      <body className="font-sans min-h-screen antialiased">{children}</body>
    </html>
  );
}
