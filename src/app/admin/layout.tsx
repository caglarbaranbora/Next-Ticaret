"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "ADMIN";
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { theme, isDark } = useAdminTheme();

  const checkAuth = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", {
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        const userData = await res.json();

        if (!userData || !userData.role || userData.role !== "ADMIN") {
          router.push("/");
          return;
        }
        setUser(userData);
      } else {
        router.push("/login");
      }
    } catch (error) {
      console.error("Auth check error:", error);
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    let mounted = true;

    const performAuth = async () => {
      if (mounted) {
        await checkAuth();
      }
    };

    performAuth();

    return () => {
      mounted = false;
    };
  }, [checkAuth]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  if (loading) {
    return (
      <div
        className={cn(
          "min-h-screen flex items-center justify-center",
          isDark ? "bg-gray-900" : "bg-gray-50"
        )}
        data-admin-theme={theme}
      >
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className={cn("mt-4", isDark ? "text-gray-300" : "text-gray-600")}>
            Yükleniyor...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div
      className={cn("min-h-screen", isDark ? "bg-gray-900" : "bg-gray-50")}
      data-admin-theme={theme}
    >
      {/* Mobile menu overlay */}
      <div
        className={cn(
          "fixed inset-0 z-50 lg:hidden",
          isOpen ? "block" : "hidden"
        )}
      >
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
        <div
          className={cn(
            "fixed left-0 top-0 h-full w-64 shadow-xl border-r",
            isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
          )}
        >
          <AdminSidebar />
          <div className="absolute top-4 right-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
              className={cn(
                "hover:bg-gray-100",
                isDark
                  ? "text-gray-400 hover:text-gray-200 hover:bg-gray-700"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
        <AdminSidebar />
      </div>

      {/* Main content area */}
      <div className="lg:pl-64">
        {/* Top navigation - Admin Header */}
        <AdminHeader
          user={{
            id: user?.id || "",
            name: user?.name || "",
            email: user?.email || "",
            role: user?.role || "ADMIN",
          }}
          onMenuClick={() => setIsOpen(true)}
          onLogout={handleLogout}
        />

        <main className="py-8">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}
