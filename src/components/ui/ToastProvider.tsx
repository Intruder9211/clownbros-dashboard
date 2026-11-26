"use client";

import { Toaster } from "sonner";

export function ToastProvider() {
  return (
    <Toaster
      position="bottom-right"
      theme="dark"
      toastOptions={{
        style: {
          background: "#171817",
          border: "1px solid rgba(242, 239, 231, 0.14)",
          color: "#F2EFE7",
          fontFamily: "var(--font-body), Inter, sans-serif",
          boxShadow: "0 12px 30px -6px rgba(23, 24, 23, 0.35)",
        },
        className: "studio-toast",
      }}
    />
  );
}
