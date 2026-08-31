"use client";

import { Toaster } from "sonner";

export function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      theme="dark"
      toastOptions={{
        style: {
          background: "#211E1A",
          border: "1px solid #3A352E",
          color: "#F5F0E8",
          fontFamily: "var(--font-inter), sans-serif",
          boxShadow: "0 10px 30px -5px rgba(0, 0, 0, 0.5), 0 0 1px 1px rgba(220, 199, 161, 0.2)",
        },
        className: "luxury-toast",
      }}
    />
  );
}
