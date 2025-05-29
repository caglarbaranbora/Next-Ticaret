"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  requireAdmin?: boolean;
  redirectTo?: string;
}

export default function AuthGuard({
  children,
  requireAuth = false,
  requireAdmin = false,
  redirectTo = "/login",
}: AuthGuardProps) {
  const { user, isLoading, checkAuth } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (!isLoading) {
      if (requireAuth && !user) {
        router.push(redirectTo);
      } else if (requireAdmin && user?.role !== "ADMIN") {
        router.push("/");
      }
    }
  }, [user, isLoading, requireAuth, requireAdmin, redirectTo, router]);

  // Show loading spinner while checking auth
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Don't render children if auth requirements not met
  if (requireAuth && !user) return null;
  if (requireAdmin && user?.role !== "ADMIN") return null;

  return <>{children}</>;
}
