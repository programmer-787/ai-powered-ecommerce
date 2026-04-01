"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

interface AdminRouteProps {
  children: React.ReactNode;
}

export function AdminRoute({ children }: AdminRouteProps) {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace(`/auth/login?callbackUrl=${encodeURIComponent(pathname)}`);
      } else if (!isAdmin) {
        router.replace("/dashboard");
      }
    }
  }, [isAuthenticated, isAdmin, isLoading, router, pathname]);

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <svg className="h-10 w-10 animate-spin text-zinc-900 dark:text-white" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading...</p>
        </div>
      </div>
    );
  }

  // If not authenticated or not admin, don't render children
  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return <>{children}</>;
}

// HOC for protecting admin pages
export function withAdmin<P extends object>(
  WrappedComponent: React.ComponentType<P>
) {
  return function AdminComponent(props: P) {
    return (
      <AdminRoute>
        <WrappedComponent {...props} />
      </AdminRoute>
    );
  };
}
