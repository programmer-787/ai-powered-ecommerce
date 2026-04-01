"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { formatPrice } from "@/lib/utils";

function EasypaisaSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [paymentStatus, setPaymentStatus] = useState<"success" | "pending" | "failed">("pending");
  const [paymentData, setPaymentData] = useState<{
    referenceNumber: string;
    orderId: string;
    amount: number;
  } | null>(null);

  useEffect(() => {
    async function checkPaymentStatus() {
      const ref = searchParams.get("ref");
      if (!ref) {
        router.push("/");
        return;
      }

      try {
        // In production, fetch from API instead of direct Firestore
        const response = await fetch(`/api/payment/status?ref=${ref}`);
        if (response.ok) {
          const data = await response.json();
          setPaymentData({
            referenceNumber: data.referenceNumber,
            orderId: data.orderId,
            amount: data.amount,
          });
          setPaymentStatus(data.status === "completed" ? "success" : data.status === "failed" ? "failed" : "pending");
        } else {
          // Fallback: show pending status
          setPaymentData({
            referenceNumber: ref,
            orderId: "ORDER-" + ref.slice(-8),
            amount: 0,
          });
        }
      } catch (error) {
        console.error("Failed to check payment status:", error);
      } finally {
        setIsLoading(false);
      }
    }

    checkPaymentStatus();
  }, [searchParams, router]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 lg:px-8">
        <div className="flex flex-col items-center justify-center text-center">
          <svg className="h-16 w-16 animate-spin text-zinc-900 dark:text-white" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">Checking payment status...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-24 lg:px-8">
      <div className="text-center">
        {paymentStatus === "success" ? (
          <>
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
              <svg className="h-10 w-10 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Payment Successful!
            </h1>
            <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
              Thank you! Your Easypaisa payment has been confirmed.
            </p>
          </>
        ) : paymentStatus === "failed" ? (
          <>
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
              <svg className="h-10 w-10 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Payment Failed
            </h1>
            <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
              Your Easypaisa payment could not be processed. Please try again.
            </p>
          </>
        ) : (
          <>
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/30">
              <svg className="h-10 w-10 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Payment Pending
            </h1>
            <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
              Your payment is being processed. You will receive a confirmation email shortly.
            </p>
          </>
        )}

        {paymentData && (
          <div className="mt-8 rounded-2xl border border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="text-left">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Order Number</p>
                <p className="font-mono font-semibold text-zinc-900 dark:text-white">
                  #{paymentData.orderId.slice(-8).toUpperCase()}
                </p>
              </div>
              <div className="text-left">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Reference</p>
                <p className="font-mono text-sm text-zinc-900 dark:text-white">
                  {paymentData.referenceNumber}
                </p>
              </div>
              <div className="text-left">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Amount Paid</p>
                <p className="text-lg font-semibold text-zinc-900 dark:text-white">
                  {paymentData.amount > 0 ? formatPrice(paymentData.amount) : "Pending"}
                </p>
              </div>
              <div className="text-left">
                <p className="text-sm text-zinc-500 dark:text-zinc-400">Payment Method</p>
                <p className="font-medium text-zinc-900 dark:text-white">Easypaisa</p>
              </div>
            </div>
          </div>
        )}

        <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
          A confirmation email has been sent to your email address with order details.
        </p>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link href="/dashboard/orders">
            <Button>View Order</Button>
          </Link>
          <Link href="/products">
            <Button variant="outline">Continue Shopping</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function EasypaisaSuccessPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <svg className="h-10 w-10 animate-spin text-zinc-900 dark:text-white" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading...</p>
        </div>
      </div>
    }>
      <EasypaisaSuccessContent />
    </Suspense>
  );
}
