import { Suspense } from "react";
import ProductsPageContent from "./ProductsPageContent";

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsLoading />}>
      <ProductsPageContent />
    </Suspense>
  );
}

function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
      <div className="border-b border-zinc-200 pb-8 dark:border-zinc-800">
        <div className="h-10 w-48 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="mt-4 h-6 w-96 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>
      <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900"
          >
            <div className="aspect-square rounded-xl bg-zinc-200 dark:bg-zinc-800" />
            <div className="mt-4 h-4 w-20 rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="mt-2 h-6 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="mt-2 h-6 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
