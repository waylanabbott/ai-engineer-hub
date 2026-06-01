import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Playfair_Display } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "David AI — Progress Hub",
    template: "%s — Progress Hub",
  },
  description:
    "Track your AI Engineer curriculum from Intern to Senior. Courses, projects, audits, and presentations.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://progress.getdavid.ai"
  ),
  openGraph: {
    title: "David AI — Progress Hub",
    description:
      "Track your AI Engineer curriculum from Intern to Senior. Courses, projects, audits, and presentations.",
    type: "website",
    siteName: "Progress Hub",
  },
  twitter: {
    card: "summary_large_image",
  },
  other: {
    "theme-color": "#0f0f12",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
