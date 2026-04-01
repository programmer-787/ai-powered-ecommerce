"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function CheckoutSuccessPage() {
  const [orderNumber, setOrderNumber] = useState<string>("");

  // Generate order number on mount (client-side only)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOrderNumber("LUM-" + Math.random().toString(36).substring(2, 8).toUpperCase());
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-6 py-24 lg:px-8">
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
          <svg
            className="h-10 w-10 text-green-600 dark:text-green-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
          Order Confirmed!
        </h1>
        <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
          Thank you for your purchase. Your order has been received and is being processed.
        </p>

        <div className="mt-8 rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Order Number</span>
            <span className="font-mono font-semibold text-zinc-900 dark:text-white">
              {orderNumber || "Generating..."}
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-zinc-500 dark:text-zinc-400">Estimated Delivery</span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              3-5 Business Days
            </span>
          </div>
        </div>

        <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
          A confirmation email has been sent to your email address with order details and tracking information.
        </p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link href="/products">
            <Button>Continue Shopping</Button>
          </Link>
          <Link href="/">
            <Button variant="outline">Back to Home</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
