"use client";

import { AdminRoute } from "@/components/admin/AdminRoute";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { formatPrice } from "@/lib/utils";
import { getPaymentStats, getRecentPayments } from "@/lib/payments/payments";
import { useState, useEffect } from "react";
import type { PaymentRecord } from "@/lib/payments/easypaisa/config";

export const dynamic = "force-dynamic";

const statusColors: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  processing: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  completed: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  failed: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  refunded: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
};

const methodIcons: Record<string, string> = {
  easypaisa: "M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z",
  card: "M3 10h18M7 15h.01M11 15h2M15 15h2M19 15h.01M4 6h16a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V8a2 2 0 012-2z",
  paypal: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z",
  apple_pay: "M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.21-1.96 1.07-3.11-1.05.05-2.31.72-3.06 1.61-.69.82-1.27 2.05-1.12 3.15 1.17.09 2.38-.82 3.11-1.65z",
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [stats, setStats] = useState<{
    totalPayments: number;
    completedPayments: number;
    failedPayments: number;
    pendingPayments: number;
    totalRevenue: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [paymentsData, statsData] = await Promise.all([
        getRecentPayments(50),
        getPaymentStats(),
      ]);
      setPayments(paymentsData);
      setStats(statsData);
    } catch (error) {
      console.error("Failed to load payments:", error);
    } finally {
      setIsLoading(false);
    }
  }

  const filteredPayments = filter === "all" ? payments : payments.filter((p) => p.status === filter);

  return (
    <AdminRoute>
      <AdminLayout>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Payments</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Monitor all payment transactions
          </p>
        </div>

        {/* Stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Total Revenue</p>
            <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-white">
              {stats ? formatPrice(stats.totalRevenue) : "--"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Total Payments</p>
            <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-white">
              {stats?.totalPayments ?? "--"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Completed</p>
            <p className="mt-1 text-2xl font-bold text-green-600 dark:text-green-400">
              {stats?.completedPayments ?? "--"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Pending</p>
            <p className="mt-1 text-2xl font-bold text-amber-600 dark:text-amber-400">
              {stats?.pendingPayments ?? "--"}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Failed</p>
            <p className="mt-1 text-2xl font-bold text-red-600 dark:text-red-400">
              {stats?.failedPayments ?? "--"}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-2">
          {[
            { value: "all", label: "All" },
            ...Object.keys(statusColors).map((s) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) })),
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setFilter(option.value)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                filter === option.value
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                  : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        {/* Payments Table */}
        <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          {isLoading ? (
            <div className="p-6">
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
                ))}
              </div>
            </div>
          ) : filteredPayments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800">
                    <th className="px-6 py-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Transaction ID
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Order
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Method
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Amount
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPayments.map((payment) => (
                    <tr key={payment.id} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800/50">
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm text-zinc-900 dark:text-white">
                          {payment.referenceNumber.slice(0, 16)}...
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-sm text-zinc-900 dark:text-white">
                          #{payment.orderId.slice(-8).toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <svg className="h-5 w-5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={methodIcons[payment.method] || methodIcons.card} />
                          </svg>
                          <span className="capitalize text-zinc-600 dark:text-zinc-400">{payment.method}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-zinc-900 dark:text-white">
                        {formatPrice(payment.amount)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColors[payment.status]}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-500 dark:text-zinc-400">
                        {new Date(payment.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 rounded-full bg-zinc-100 p-6 dark:bg-zinc-800">
                <svg className="h-12 w-12 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <h3 className="font-medium text-zinc-900 dark:text-white">No payments found</h3>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Payments will appear here as customers make purchases.
              </p>
            </div>
          )}
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
