"use client";

import { AdminRoute } from "@/components/admin/AdminRoute";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { formatPrice } from "@/lib/utils";
import { getDashboardAnalytics } from "@/lib/firebase/admin";
import { useEffect, useState } from "react";

export const dynamic = "force-dynamic";

interface Analytics {
  today: { orders: number; revenue: number };
  week: { orders: number; revenue: number };
  month: { orders: number; revenue: number };
  ordersByStatus: Record<string, number>;
  recentOrders: Array<{
    id: string;
    email: string;
    total: number;
    status: string;
    createdAt: string;
  }>;
  salesByCategory: Record<string, number>;
  totalOrders: number;
  totalRevenue: number;
}

export default function AdminDashboardPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const data = await getDashboardAnalytics();
        setAnalytics(data);
      } catch (error) {
        console.error("Failed to load analytics:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  const stats = [
    {
      label: "Today's Revenue",
      value: analytics ? formatPrice(analytics.today.revenue) : "--",
      change: "+12.5%",
      isPositive: true,
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      label: "Today's Orders",
      value: analytics ? analytics.today.orders.toString() : "--",
      change: "+8.2%",
      isPositive: true,
      icon: "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
    },
    {
      label: "Total Revenue",
      value: analytics ? formatPrice(analytics.totalRevenue) : "--",
      change: "+23.1%",
      isPositive: true,
      icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
    },
    {
      label: "Total Orders",
      value: analytics ? analytics.totalOrders.toString() : "--",
      change: "+15.3%",
      isPositive: true,
      icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
    },
  ];

  return (
    <AdminRoute>
      <AdminLayout>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Dashboard Overview</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Welcome to your admin dashboard. Here&apos;s what&apos;s happening today.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-zinc-900 dark:text-white">{stat.value}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <svg className="h-6 w-6 text-zinc-600 dark:text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={stat.icon} />
                  </svg>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2">
                <span className={`text-sm font-medium ${stat.isPositive ? "text-green-600" : "text-red-600"}`}>
                  {stat.change}
                </span>
                <span className="text-sm text-zinc-500 dark:text-zinc-400">vs last period</span>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Orders by Status */}
          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-white">Orders by Status</h2>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-8 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
                ))}
              </div>
            ) : analytics ? (
              <div className="space-y-4">
                {Object.entries(analytics.ordersByStatus).map(([status, count]) => {
                  const percentage = analytics.totalOrders > 0 ? (count / analytics.totalOrders) * 100 : 0;
                  const colors: Record<string, string> = {
                    pending: "bg-amber-500",
                    processing: "bg-blue-500",
                    shipped: "bg-purple-500",
                    delivered: "bg-green-500",
                    cancelled: "bg-red-500",
                  };
                  return (
                    <div key={status}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="capitalize text-zinc-600 dark:text-zinc-400">{status}</span>
                        <span className="font-medium text-zinc-900 dark:text-white">{count}</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                          className={`h-full ${colors[status] || "bg-zinc-500"} transition-all duration-500`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">No data available</p>
            )}
          </div>

          {/* Sales by Category */}
          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
            <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-white">Sales by Category</h2>
            {isLoading ? (
              <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-8 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
                ))}
              </div>
            ) : analytics && Object.keys(analytics.salesByCategory).length > 0 ? (
              <div className="space-y-4">
                {Object.entries(analytics.salesByCategory)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([category, amount], index) => {
                    const maxAmount = Math.max(...Object.values(analytics.salesByCategory));
                    const percentage = maxAmount > 0 ? (amount / maxAmount) * 100 : 0;
                    const colors = ["bg-zinc-900", "bg-zinc-700", "bg-zinc-500", "bg-zinc-400", "bg-zinc-300"];
                    return (
                      <div key={category}>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-zinc-600 dark:text-zinc-400">{category}</span>
                          <span className="font-medium text-zinc-900 dark:text-white">{formatPrice(amount)}</span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                          <div
                            className={`h-full ${colors[index % colors.length]} transition-all duration-500`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">No data available</p>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-white">Recent Orders</h2>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
              ))}
            </div>
          ) : analytics && analytics.recentOrders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800">
                    <th className="pb-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">Order ID</th>
                    <th className="pb-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">Customer</th>
                    <th className="pb-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">Total</th>
                    <th className="pb-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">Status</th>
                    <th className="pb-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.recentOrders.map((order) => (
                    <tr key={order.id} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800/50">
                      <td className="py-3 text-sm font-mono text-zinc-900 dark:text-white">
                        #{order.id.slice(-8).toUpperCase()}
                      </td>
                      <td className="py-3 text-sm text-zinc-600 dark:text-zinc-400">{order.email}</td>
                      <td className="py-3 text-sm font-medium text-zinc-900 dark:text-white">
                        {formatPrice(order.total)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            order.status === "delivered"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : order.status === "cancelled"
                              ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                              : order.status === "shipped"
                              ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
                              : order.status === "processing"
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                              : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-sm text-zinc-500 dark:text-zinc-400">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">No recent orders</p>
          )}
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
