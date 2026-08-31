import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";

export const metadata: Metadata = {
  title: "ClownBros HQ — Standalone Admin Engine",
  description: "Mission-critical editorial admin dashboard for ClownBros Modern Engineering & Technology Studio",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
      { url: "/favicon.png", type: "image/png", sizes: "32x32" },
    ],
    shortcut: "/favicon.svg",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#FAF8F4] text-[#222222] min-h-screen antialiased selection:bg-[#DCC7A1]/40 selection:text-[#1A1816]">
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}
