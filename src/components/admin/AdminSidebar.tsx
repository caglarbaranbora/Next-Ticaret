"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  Tags,
  Ticket,
  Bell,
  Image,
  AlertTriangle,
  MessageSquare,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Ürünler", href: "/admin/products", icon: Package },
  { name: "Kategoriler", href: "/admin/categories", icon: Tags },
  { name: "Medya", href: "/admin/media", icon: Image },
  { name: "Siparişler", href: "/admin/orders", icon: ShoppingCart },
  { name: "Kullanıcılar", href: "/admin/users", icon: Users },
  { name: "Kuponlar", href: "/admin/coupons", icon: Ticket },
  { name: "Bildirimler", href: "/admin/notifications", icon: Bell },
  { name: "Hata Raporları", href: "/admin/error-reports", icon: AlertTriangle },
  { name: "Mesajlar", href: "/admin/messages", icon: MessageSquare },
  { name: "Ayarlar", href: "/admin/settings", icon: Settings },
];

interface AdminSidebarProps {
  className?: string;
}

export default function AdminSidebar({ className }: AdminSidebarProps) {
  const pathname = usePathname();
  const { isDark } = useAdminTheme();

  return (
    <div
      className={cn(
        "flex grow flex-col gap-y-5 overflow-y-auto border-r shadow-sm",
        isDark ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200",
        className
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          "flex h-16 shrink-0 items-center px-4 border-b",
          isDark ? "border-gray-700" : "border-gray-200"
        )}
      >
        <Link href="/admin" className="flex items-center group">
          <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center shadow-sm">
            <span className="text-white font-bold text-sm">S</span>
          </div>
          <span
            className={cn(
              "ml-2 text-xl font-bold group-hover:text-blue-600 transition-colors",
              isDark ? "text-white" : "text-gray-900"
            )}
          >
            Admin Panel
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col px-4 pb-4">
        <ul role="list" className="flex flex-1 flex-col gap-y-1">
          {navigation.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/admin" && pathname.startsWith(item.href));

            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "group flex gap-x-3 rounded-lg p-3 text-sm leading-6 font-medium transition-all duration-200 hover:shadow-sm",
                    isActive
                      ? isDark
                        ? "bg-blue-900/50 text-blue-300 border border-blue-700 shadow-sm"
                        : "bg-blue-50 text-blue-700 border border-blue-200 shadow-sm"
                      : isDark
                      ? "text-gray-300 hover:text-blue-400 hover:bg-blue-900/30 hover:border hover:border-blue-800"
                      : "text-gray-700 hover:text-blue-700 hover:bg-blue-50 hover:border hover:border-blue-100"
                  )}
                >
                  <item.icon
                    className={cn(
                      "h-5 w-5 shrink-0 transition-colors duration-200",
                      isActive
                        ? isDark
                          ? "text-blue-400"
                          : "text-blue-600"
                        : isDark
                        ? "text-gray-400 group-hover:text-blue-400"
                        : "text-gray-500 group-hover:text-blue-600"
                    )}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Bottom section */}
        <div
          className={cn(
            "mt-auto pt-6 border-t",
            isDark ? "border-gray-700" : "border-gray-200"
          )}
        >
          <div className="px-3 py-2">
            <p
              className={cn(
                "text-xs uppercase tracking-wider font-medium",
                isDark ? "text-gray-400" : "text-gray-500"
              )}
            >
              Secrète Admin v1.0
            </p>
            <p
              className={cn(
                "text-xs mt-1",
                isDark ? "text-gray-500" : "text-gray-400"
              )}
            >
              © 2024 Tüm hakları saklıdır
            </p>
          </div>
        </div>
      </nav>
    </div>
  );
}
