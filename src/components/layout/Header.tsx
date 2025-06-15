"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useAuthStore } from "@/store/authStore";
import { useFavoritesStore } from "@/store/favoritesStore";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/search/SearchBar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  User,
  LogOut,
  Settings,
  Package,
  Heart,
  Bell,
  Moon,
  Sun,
  Shield,
  Menu,
  X,
  Search,
  ShoppingBag,
  Globe,
  CreditCard,
  MapPin,
  Calendar,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  children?: Category[];
  parentId?: string;
}

export default function Header() {
  const { user, logout, checkAuth, isLoading } = useAuthStore();
  const { getTotalItems } = useFavoritesStore();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  // Ana sayfa kontrolü
  const isHomePage = pathname === "/";

  // Sayfalar listesi - header'ın gizleneceği sayfalar
  const hideHeaderPaths = [
    "/admin",
    "/login",
    "/register",
    "/verify-email",
    "/verify-otp",
    "/forgot-password",
    "/reset-password",
  ];

  // Header'ın gizlenip gizlenmeyeceğini kontrol et
  const shouldHideHeader = hideHeaderPaths.some(
    (path) => pathname === path || pathname.startsWith("/admin/")
  );

  useEffect(() => {
    setMounted(true);
    checkAuth();
    fetchCategories();

    // Ana sayfaya gidildiğinde en üste scroll
    if (isHomePage) {
      window.scrollTo(0, 0);
    }

    // Sepet sayısını localStorage'dan al
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    setCartCount(
      cart.reduce((total: number, item: any) => total + item.quantity, 0)
    );

    // Favori sayısını store'dan al
    setFavoriteCount(getTotalItems());

    // Scroll event listener - sadece ana sayfa için
    const handleScroll = () => {
      const scrollPosition = window.scrollY;
      if (isHomePage) {
        setScrolled(scrollPosition > 100);
      } else {
        setScrolled(true); // Diğer sayfalarda her zaman scrolled görünüm
      }
    };

    handleScroll(); // İlk yüklemede çalıştır
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [checkAuth, getTotalItems, isHomePage]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories/hierarchy");
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  // Header gizlenecekse null döndür
  if (shouldHideHeader) {
    return null;
  }

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <header className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold text-black">
                secrète
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  // Ana kategorileri dinamik olarak oluştur
  const getMainCategories = () => {
    return [
      {
        name: "WOMEN",
        href: `/products?gender=women`,
      },
      {
        name: "MEN",
        href: `/products?gender=men`,
      },
      {
        name: "SHOES",
        href: `/products?categories=erkek-ayakkabi,kadin-ayakkabi`,
      },
      {
        name: "ACCESSORIES",
        href: `/products?categories=erkek-aksesuar,kadin-aksesuar`,
      },
      {
        name: "SALE",
        href: `/products?sort=price_desc`,
      },
    ];
  };

  const mainCategories = getMainCategories();

  return (
    <>
      {/* Main Header*/}
      <header
        className={cn(
          "sticky top-0 z-[100] transition-all duration-300",
          scrolled || !isHomePage
            ? "bg-white border-b border-gray-100"
            : "bg-transparent"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Header Section */}
          <div
            className={cn(
              "flex items-center justify-between transition-all duration-300",
              isHomePage ? (scrolled ? "h-16 mt-0" : "h-32 mt-8") : "h-16 mt-0"
            )}
          >
            {/* Left Side - Contact Us (only when scrolled or not home) */}
            <div className="flex items-center">
              {(scrolled || !isHomePage) && (
                <Link
                  href="/about"
                  className="hidden lg:block text-xs font-medium text-black hover:text-gray-600 transition-colors tracking-[0.1em] uppercase"
                >
                  + About Us
                </Link>
              )}
              <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="lg:hidden p-2 hover:bg-transparent"
                  >
                    <Menu
                      className={cn(
                        "h-5 w-5 transition-colors",
                        scrolled || !isHomePage ? "text-black" : "text-white"
                      )}
                    />
                  </Button>
                </SheetTrigger>
              </Sheet>
            </div>

            {/* Center - Logo */}
            <Link href="/" className="flex items-center">
              <Image
                src={
                  scrolled || !isHomePage
                    ? "/assets/images/secrete.png"
                    : "/assets/images/secreteWhite.png"
                }
                alt="secrète"
                width={isHomePage && !scrolled ? 600 : 120}
                height={isHomePage && !scrolled ? 200 : 40}
                className="transition-all duration-300"
                priority
              />
            </Link>

            {/* Right Side - Actions */}
            <div className="flex items-center space-x-1">
              {/* Shopping Bag */}
              <Link href="/cart" className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  className="p-2 hover:bg-transparent"
                >
                  <ShoppingBag
                    className={cn(
                      "h-4 w-4 transition-colors",
                      scrolled || !isHomePage ? "text-black" : "text-white"
                    )}
                  />
                  {cartCount > 0 && (
                    <Badge
                      className={cn(
                        "absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 text-xs text-[10px]",
                        scrolled || !isHomePage
                          ? "bg-black text-white"
                          : "bg-white text-black"
                      )}
                    >
                      {cartCount}
                    </Badge>
                  )}
                </Button>
              </Link>

              {/* User Account */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-2 hover:bg-transparent"
                    >
                      <User
                        className={cn(
                          "h-4 w-4 transition-colors",
                          scrolled || !isHomePage ? "text-black" : "text-white"
                        )}
                      />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-64 p-0 bg-white border border-gray-200"
                  >
                    {/* Header */}
                    <div className="p-4 border-b border-gray-100 bg-white">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium text-black uppercase tracking-[0.05em]">
                          {user.name}
                        </p>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="p-2 bg-white">
                      <DropdownMenuItem
                        asChild
                        className="p-3 cursor-pointer hover:bg-gray-50"
                      >
                        <Link
                          href="/orders"
                          className="flex items-center w-full text-black hover:text-black"
                        >
                          <Package className="mr-3 h-4 w-4 text-black" />
                          <span className="text-sm uppercase tracking-[0.05em] text-black">
                            MY ORDERS
                          </span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        asChild
                        className="p-3 cursor-pointer hover:bg-gray-50"
                      >
                        <Link
                          href="/profile"
                          className="flex items-center w-full text-black hover:text-black"
                        >
                          <Settings className="mr-3 h-4 w-4 text-black" />
                          <span className="text-sm uppercase tracking-[0.05em] text-black">
                            ACCOUNT SETTINGS
                          </span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        asChild
                        className="p-3 cursor-pointer hover:bg-gray-50"
                      >
                        <Link
                          href="/profile/addresses"
                          className="flex items-center w-full text-black hover:text-black"
                        >
                          <MapPin className="mr-3 h-4 w-4 text-black" />
                          <span className="text-sm uppercase tracking-[0.05em] text-black">
                            ADDRESS BOOK
                          </span>
                        </Link>
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        asChild
                        className="p-3 cursor-pointer hover:bg-gray-50"
                      >
                        <Link
                          href="/favorites"
                          className="flex items-center w-full text-black hover:text-black"
                        >
                          <Heart className="mr-3 h-4 w-4 text-black" />
                          <span className="text-sm uppercase tracking-[0.05em] text-black">
                            SAVED ITEMS
                          </span>
                        </Link>
                      </DropdownMenuItem>

                      {user.role === "ADMIN" && (
                        <>
                          <DropdownMenuSeparator className="bg-gray-100" />
                          <DropdownMenuItem
                            asChild
                            className="p-3 cursor-pointer hover:bg-gray-50"
                          >
                            <Link
                              href="/admin"
                              className="flex items-center w-full text-red-600 hover:text-red-700"
                            >
                              <Shield className="mr-3 h-4 w-4" />
                              <span className="text-sm uppercase tracking-[0.05em]">
                                GO TO ADMIN
                              </span>
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}

                      {/* Sign Out Button */}
                      <DropdownMenuItem
                        className="p-3 cursor-pointer hover:bg-gray-50"
                        onClick={handleLogout}
                      >
                        <div className="flex items-center w-full text-red-600 hover:text-red-700">
                          <LogOut className="mr-3 h-4 w-4" />
                          <span className="text-sm uppercase tracking-[0.05em]">
                            SIGN OUT
                          </span>
                        </div>
                      </DropdownMenuItem>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link href="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="p-2 hover:bg-transparent"
                  >
                    <User
                      className={cn(
                        "h-4 w-4 transition-colors",
                        scrolled || !isHomePage ? "text-black" : "text-white"
                      )}
                    />
                  </Button>
                </Link>
              )}

              {/* Search */}
              <Button
                variant="ghost"
                size="sm"
                className="p-2 hover:bg-transparent"
                onClick={() => setSearchOpen(!searchOpen)}
              >
                <Search
                  className={cn(
                    "h-4 w-4 transition-colors",
                    scrolled || !isHomePage ? "text-black" : "text-white"
                  )}
                />
              </Button>

              {/* Menu for larger screens */}
              {(scrolled || !isHomePage) && (
                <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                  <SheetTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="hidden lg:block p-2 hover:bg-transparent"
                    >
                      <span className="text-xs font-medium text-black tracking-[0.1em] uppercase">
                        MENU
                      </span>
                    </Button>
                  </SheetTrigger>
                </Sheet>
              )}
            </div>
          </div>
        </div>

        {/* Search Bar Overlay */}
        {searchOpen && (
          <div className="absolute top-full left-0 right-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="relative max-w-2xl mx-auto">
                <input
                  type="text"
                  placeholder="Search"
                  className="w-full px-0 py-3 text-lg bg-transparent text-black border-0 border-b border-gray-300 focus:outline-none focus:border-black placeholder-gray-500"
                  autoFocus
                />
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-1/2 transform -translate-y-1/2 p-2 hover:bg-transparent"
                  onClick={() => setSearchOpen(false)}
                >
                  <X className="h-4 w-4 text-white" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Sidebar Menu */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetContent side="right" className="w-80 p-0 bg-white z-[9999]">
          <SheetHeader className="p-6 border-b border-gray-100 bg-white">
            <SheetTitle className="text-lg font-medium text-black tracking-[0.1em] uppercase">
              MENU
            </SheetTitle>
          </SheetHeader>

          <div className="flex flex-col h-full bg-white">
            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 bg-white">
              <div className="space-y-8">
                {/* Collections */}
                <div>
                  <h3 className="text-sm font-medium text-black mb-4 tracking-[0.1em] uppercase">
                    Collections
                  </h3>
                  <div className="space-y-3">
                    {mainCategories.map((category) => (
                      <Link
                        key={category.name}
                        href={category.href}
                        className="block text-sm text-black hover:text-gray-600 transition-colors tracking-[0.05em] uppercase"
                        onClick={() => setSidebarOpen(false)}
                      >
                        {category.name}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Services */}
                <div>
                  <h3 className="text-sm font-medium text-black mb-4 tracking-[0.1em] uppercase">
                    Services
                  </h3>
                  <div className="space-y-3">
                    <Link
                      href="/favorites"
                      className="flex items-center text-sm text-black hover:text-gray-600 transition-colors tracking-[0.05em] uppercase"
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Heart className="h-4 w-4 mr-2 text-black" />
                      Favorites
                      {favoriteCount > 0 && (
                        <Badge className="ml-2 bg-black text-white text-xs">
                          {favoriteCount}
                        </Badge>
                      )}
                    </Link>

                    {user ? (
                      <>
                        <Link
                          href="/profile"
                          className="block text-sm text-black hover:text-gray-600 transition-colors tracking-[0.05em] uppercase"
                          onClick={() => setSidebarOpen(false)}
                        >
                          My Account
                        </Link>
                        <Link
                          href="/orders"
                          className="block text-sm text-black hover:text-gray-600 transition-colors tracking-[0.05em] uppercase"
                          onClick={() => setSidebarOpen(false)}
                        >
                          My Orders
                        </Link>
                        {user.role === "ADMIN" && (
                          <Link
                            href="/admin"
                            className="flex items-center text-sm text-red-600 hover:text-red-700 transition-colors tracking-[0.05em] uppercase font-medium"
                            onClick={() => setSidebarOpen(false)}
                          >
                            <Shield className="h-4 w-4 mr-2" />
                            Go to Admin
                          </Link>
                        )}
                      </>
                    ) : (
                      <>
                        <Link
                          href="/login"
                          className="block text-sm text-black hover:text-gray-600 transition-colors tracking-[0.05em] uppercase"
                          onClick={() => setSidebarOpen(false)}
                        >
                          Sign In
                        </Link>
                        <Link
                          href="/register"
                          className="block text-sm text-black hover:text-gray-600 transition-colors tracking-[0.05em] uppercase"
                          onClick={() => setSidebarOpen(false)}
                        >
                          Create Account
                        </Link>
                      </>
                    )}

                    <Link
                      href="/about"
                      className="block text-sm text-black hover:text-gray-600 transition-colors tracking-[0.05em] uppercase"
                      onClick={() => setSidebarOpen(false)}
                    >
                      About Us
                    </Link>
                    <Link
                      href="/contact"
                      className="block text-sm text-black hover:text-gray-600 transition-colors tracking-[0.05em] uppercase"
                      onClick={() => setSidebarOpen(false)}
                    >
                      Contact Us
                    </Link>

                    {/* Sign Out Link - Inline with other links */}
                    {user && (
                      <button
                        onClick={() => {
                          handleLogout();
                          setSidebarOpen(false);
                        }}
                        className="block text-sm text-red-600 hover:text-red-700 transition-colors tracking-[0.05em] uppercase text-left w-full"
                      >
                        Sign Out
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
