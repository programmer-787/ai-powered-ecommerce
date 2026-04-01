"use client";

import dynamic from "next/dynamic";

// Lazy load heavy components
export const ProductCard = dynamic(
  () => import("@/components/products/ProductCard").then((mod) => ({ default: mod.ProductCard })),
  {
    loading: () => (
      <div className="animate-pulse rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900">
        <div className="aspect-square rounded-xl bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-4 space-y-2">
          <div className="h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-6 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="h-6 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      </div>
    ),
  }
);

export const AIChatbot = dynamic(
  () => import("@/components/ai/AIChatbot").then((mod) => ({ default: mod.AIChatbot })),
  {
    ssr: false,
    loading: () => null,
  }
);

export const CartSidebar = dynamic(
  () => import("@/components/cart/CartSidebar").then((mod) => ({ default: mod.CartSidebar })),
  {
    ssr: false,
  }
);

export const AdminLayout = dynamic(
  () => import("@/components/admin/AdminLayout").then((mod) => ({ default: mod.AdminLayout })),
  {
    loading: () => (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-300 border-t-zinc-900 dark:border-zinc-700 dark:border-t-white" />
      </div>
    ),
  }
);
