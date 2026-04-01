"use client";

import { Toaster } from "sonner";

export function Toast() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: "var(--toast-bg)",
          color: "var(--toast-color)",
          border: "1px solid var(--toast-border)",
          backdropFilter: "blur(12px)",
        },
        classNames: {
          toast:
            "rounded-2xl shadow-2xl border-zinc-200/50 dark:border-zinc-800/50 backdrop-blur-xl",
          success: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
          error: "bg-red-500/10 text-red-600 dark:text-red-400",
          warning: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
          info: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
          loading: "bg-zinc-100 dark:bg-zinc-800",
        },
      }}
      theme="system"
      richColors
    />
  );
}
