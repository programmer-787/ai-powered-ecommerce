"use client";

import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export function Skeleton({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-gradient-to-r from-zinc-200 via-zinc-100 to-zinc-200 dark:from-zinc-800 dark:via-zinc-700 dark:to-zinc-800",
        className
      )}
      {...props}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white p-4 shadow-lg dark:bg-zinc-900">
      <Skeleton className="aspect-square w-full" />
      <div className="mt-4 space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-6 w-16" />
        </div>
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}

export function SkeletonProductCard() {
  return (
    <div className="group overflow-hidden rounded-2xl bg-white shadow-lg transition-all duration-300 hover:shadow-xl dark:bg-zinc-900">
      <Skeleton className="aspect-square w-full" />
      <div className="p-4">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="mt-2 h-5 w-full" />
        <div className="mt-3 flex items-center justify-between">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-5 w-12" />
        </div>
        <Skeleton className="mt-4 h-10 w-full" />
      </div>
    </div>
  );
}

export function SkeletonNavbar() {
  return (
    <div className="flex h-16 items-center justify-between border-b border-zinc-200/50 bg-white/80 px-6 backdrop-blur-xl dark:border-zinc-800/50 dark:bg-zinc-950/80">
      <Skeleton className="h-8 w-24" />
      <div className="flex items-center gap-6">
        <Skeleton className="hidden h-4 w-32 md:block" />
        <div className="flex items-center gap-4">
          <Skeleton className="h-5 w-5" />
          <Skeleton className="h-5 w-5" />
          <Skeleton className="h-8 w-24" />
        </div>
      </div>
    </div>
  );
}

export function SkeletonHero() {
  return (
    <div className="mx-auto max-w-7xl px-6 py-24">
      <div className="flex flex-col items-center text-center">
        <Skeleton className="h-16 w-3/4 sm:h-20" />
        <Skeleton className="mt-6 h-6 w-full max-w-2xl" />
        <Skeleton className="mt-4 h-6 w-2/3 max-w-2xl" />
        <div className="mt-10 flex gap-4">
          <Skeleton className="h-12 w-32" />
          <Skeleton className="h-12 w-32" />
        </div>
      </div>
    </div>
  );
}
