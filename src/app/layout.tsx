import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";

export const metadata: Metadata = {
  title: "ClownBros HQ — Creative Engineering Studio Console",
  description:
    "Editorial admin console for ClownBros Creative Engineering Studio — manage inquiries, services, careers, and ecosystem nodes.",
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
      <body className="bg-[var(--bg-paper)] text-[var(--text-ink)] min-h-screen antialiased selection:bg-[var(--accent-orange)] selection:text-[#F2EFE7]">
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}
