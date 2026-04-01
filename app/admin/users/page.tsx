"use client";

import { AdminRoute } from "@/components/admin/AdminRoute";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { getAllUsers, updateUserRole } from "@/lib/firebase/admin";
import { useState, useEffect } from "react";
import type { UserProfile } from "@/types";

export const dynamic = "force-dynamic";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      const data = await getAllUsers();
      setUsers(data);
    } catch (error) {
      console.error("Failed to load users:", error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRoleChange(userId: string, newRole: "customer" | "admin") {
    if (!confirm(`Are you sure you want to make this user an ${newRole}?`)) return;

    setUpdatingId(userId);
    try {
      await updateUserRole(userId, newRole);
      await loadUsers();
    } catch (error) {
      console.error("Failed to update user role:", error);
    } finally {
      setUpdatingId(null);
    }
  }

  const adminCount = users.filter((u) => u.role === "admin").length;
  const customerCount = users.filter((u) => u.role === "customer").length;

  return (
    <AdminRoute>
      <AdminLayout>
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">Users</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Manage user accounts and permissions
          </p>
        </div>

        {/* Stats */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Total Users</p>
            <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-white">{users.length}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Admins</p>
            <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-white">{adminCount}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-sm text-zinc-500 dark:text-zinc-400">Customers</p>
            <p className="mt-1 text-2xl font-bold text-zinc-900 dark:text-white">{customerCount}</p>
          </div>
        </div>

        {/* Users Table */}
        <div className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
          {isLoading ? (
            <div className="p-6">
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="h-12 w-12 animate-pulse rounded-full bg-zinc-100 dark:bg-zinc-800" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-48 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
                      <div className="h-3 w-32 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800">
                    <th className="px-6 py-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Joined
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {user.photoURL ? (
                            <img src={user.photoURL} alt={user.displayName} className="h-10 w-10 rounded-full object-cover" />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 text-sm font-medium text-white dark:bg-white dark:text-zinc-900">
                              {user.displayName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <span className="font-medium text-zinc-900 dark:text-white">{user.displayName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-600 dark:text-zinc-400">{user.email}</td>
                      <td className="px-6 py-4">
                        <select
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value as "customer" | "admin")}
                          disabled={updatingId === user.id}
                          className="rounded-full border-0 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 focus:ring-2 focus:ring-zinc-500 dark:bg-zinc-800 dark:text-zinc-300"
                        >
                          <option value="customer">Customer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-500 dark:text-zinc-400">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
                            title="View details"
                          >
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                        </div>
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </div>
              <h3 className="font-medium text-zinc-900 dark:text-white">No users found</h3>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
                Users will appear here when they sign up.
              </p>
            </div>
          )}
        </div>
      </AdminLayout>
    </AdminRoute>
  );
}
