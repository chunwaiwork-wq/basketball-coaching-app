import type { Metadata, Viewport } from "next";
import { Manrope, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "413 Basketball Academy — Elite Basketball Training & Coaching",
  description: "Train like a pro with 413 Basketball Academy. Access NBA-style drills, pro training videos, progress tracking, and expert coaching. Start your free trial or get your free shooting guide.",
  openGraph: {
    title: "413 Basketball Academy — Elite Basketball Training",
    description: "Train like NBA. Professional basketball coaching platform with pro-level drills and progress tracking.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#171717",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
