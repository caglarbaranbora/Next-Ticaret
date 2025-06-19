"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, LogOut, User, Settings, Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";
import { cn } from "@/lib/utils";

interface AdminHeaderProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  onMenuClick?: () => void;
  onLogout?: () => void;
}

export default function AdminHeader({
  user,
  onMenuClick,
  onLogout,
}: AdminHeaderProps) {
  const [notifications, setNotifications] = useState<number>(0);
  const router = useRouter();
  const { isDark } = useAdminTheme();

  useEffect(() => {
    // Fetch notification count
    fetchNotificationCount();
  }, []);

  const fetchNotificationCount = async () => {
    try {
      const res = await fetch("/api/admin/notifications/count");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.count || 0);
      }
    } catch (error) {
      console.error("Failed to fetch notification count:", error);
    }
  };

  const handleLogout = async () => {
    if (onLogout) {
      onLogout();
    } else {
      try {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/");
      } catch (error) {
        console.error("Logout failed:", error);
      }
    }
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8",
        isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
      )}
    >
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "lg:hidden",
          isDark
            ? "text-gray-300 hover:text-white hover:bg-gray-700"
            : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"
        )}
        onClick={onMenuClick}
      >
        <Menu className="h-5 w-5" />
      </Button>

      <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
        {/* Search area - can be expanded later */}
        <div className="flex flex-1" />

        {/* Right side actions */}
        <div className="flex items-center gap-x-4 lg:gap-x-6">
          {/* Notifications */}
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "relative",
              isDark
                ? "text-gray-300 hover:text-white hover:bg-gray-700"
                : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"
            )}
            onClick={() => router.push("/admin/notifications")}
          >
            <Bell className="h-5 w-5" />
            {notifications > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs p-0 min-w-0 bg-red-500 text-white hover:bg-red-500"
              >
                {notifications > 9 ? "9+" : notifications}
              </Badge>
            )}
          </Button>

          {/* User menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "h-8 w-8 rounded-full p-0",
                  isDark
                    ? "text-gray-300 hover:bg-gray-700"
                    : "text-gray-700 hover:bg-gray-100"
                )}
              >
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <User className="h-4 w-4 text-blue-600" />
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className={cn(
                "w-56 border",
                isDark
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-gray-200"
              )}
              align="end"
            >
              <div className="px-2 py-1.5">
                <p
                  className={cn(
                    "text-sm font-medium",
                    isDark ? "text-white" : "text-gray-900"
                  )}
                >
                  {user.name || "Admin"}
                </p>
                <p
                  className={cn(
                    "text-xs",
                    isDark ? "text-gray-400" : "text-gray-600"
                  )}
                >
                  {user.email || "admin@example.com"}
                </p>
                <Badge
                  variant="secondary"
                  className={cn(
                    "mt-1 text-xs",
                    isDark
                      ? "bg-blue-900 text-blue-300 hover:bg-blue-900"
                      : "bg-blue-100 text-blue-800 hover:bg-blue-100"
                  )}
                >
                  {user.role}
                </Badge>
              </div>
              <DropdownMenuSeparator
                className={cn(isDark ? "bg-gray-700" : "bg-gray-200")}
              />
              <DropdownMenuItem
                onClick={() => router.push("/admin/settings")}
                className={cn(
                  "cursor-pointer",
                  isDark
                    ? "text-gray-300 hover:bg-gray-700 focus:bg-gray-700"
                    : "text-gray-700 hover:bg-gray-100 focus:bg-gray-100"
                )}
              >
                <Settings className="mr-2 h-4 w-4" />
                Ayarlar
              </DropdownMenuItem>
              <DropdownMenuSeparator
                className={cn(isDark ? "bg-gray-700" : "bg-gray-200")}
              />
              <DropdownMenuItem
                onClick={handleLogout}
                className={cn(
                  "cursor-pointer",
                  isDark
                    ? "text-red-400 hover:bg-red-900/20 focus:bg-red-900/20"
                    : "text-red-600 hover:bg-red-50 focus:bg-red-50"
                )}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Çıkış Yap
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
