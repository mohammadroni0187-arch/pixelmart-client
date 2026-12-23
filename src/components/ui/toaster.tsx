"use client";

import { Toaster as SonnerToaster } from "sonner";

/**
 * Global toast host for PixelMart.
 *
 * Mounted once in the root layout so every form, mutation and API call can
 * surface success / error / loading / info feedback through `toast()` from
 * `sonner` without each view mounting its own notifier (which would duplicate
 * toasts). `richColors` gives success/error their semantic colours and
 * `closeButton` lets users dismiss long-running messages.
 */
export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      richColors
      closeButton
      duration={4000}
      gap={10}
      toastOptions={{
        style: { fontFamily: "var(--font-geist-sans), sans-serif" },
      }}
    />
  );
}
