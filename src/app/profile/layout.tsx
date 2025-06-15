"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { User, MapPin, ShoppingBag, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

const navigation = [
  { name: "PROFILE", href: "/profile", icon: User },
  { name: "ADDRESSES", href: "/profile/addresses", icon: MapPin },
  { name: "MY ORDERS", href: "/profile/orders", icon: ShoppingBag },
  { name: "SETTINGS", href: "/profile/settings", icon: Settings },
];

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push("/login");
    } else {
      setLoading(false);
    }
  }, [user, router]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 shadow-sm p-8">
              {/* User Info */}
              <div className="flex items-center space-x-4 mb-8 pb-8 border-b border-gray-100">
                <div>
                  <h3 className="font-medium text-black text-lg tracking-[0.02em] uppercase">
                    {user.name}
                  </h3>
                  <p className="text-sm text-gray-600 tracking-wide">
                    {user.email}
                  </p>
                </div>
              </div>

              {/* Navigation */}
              <nav className="space-y-2 mb-8">
                {navigation.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={cn(
                        "flex items-center px-4 py-3 text-sm font-medium tracking-[0.05em] uppercase transition-all",
                        isActive
                          ? "bg-black text-white"
                          : "text-black hover:bg-gray-50"
                      )}
                    >
                      <item.icon className="mr-4 h-4 w-4" />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>

              {/* Logout */}
              <div className="pt-8 border-t border-gray-100">
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50 tracking-[0.05em] uppercase"
                >
                  <LogOut className="mr-4 h-4 w-4" />
                  SIGN OUT
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">{children}</div>
        </div>
      </div>
    </div>
  );
}
