"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useAuthStore } from "@/store/authStore";
import { useFavoritesStore } from "@/store/favoritesStore";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CartIcon } from "@/components/cart/CartIcon";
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
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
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
  ChevronDown,
  Globe,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  children?: Category[];
}

export default function Header() {
  const { user, logout, checkAuth, isLoading } = useAuthStore();
  const { getTotalItems } = useFavoritesStore();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentLanguage, setCurrentLanguage] = useState("TR");
  const pathname = usePathname();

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
  }, [checkAuth]);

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
      <header className="bg-blue-600 dark:bg-blue-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold text-white">
                NextTicaret
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-blue-500 rounded animate-pulse"></div>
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

  const toggleTheme = () => {
    if (!mounted) return;
    setTheme(theme === "light" ? "dark" : "light");
  };

  const languages = [
    { code: "TR", name: "Türkçe", flag: "🇹🇷" },
    { code: "EN", name: "English", flag: "🇺🇸" },
    { code: "DE", name: "Deutsch", flag: "🇩🇪" },
    { code: "FR", name: "Français", flag: "🇫🇷" },
  ];

  return (
    <div>
      {/* Main Header */}
      <header className="bg-blue-600 dark:bg-blue-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16 gap-4">
            {/* Logo */}
            <Link
              href="/"
              className="text-xl font-bold text-white hover:text-blue-100 transition-colors min-w-fit"
            >
              NextTicaret
            </Link>

            {/* Language Selector */}
            <div className="hidden lg:flex">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:text-blue-100 hover:bg-blue-700 dark:hover:bg-blue-800 px-2"
                  >
                    <Globe className="h-4 w-4 mr-1" />
                    <div className="flex items-center gap-1">
                      <span className="text-sm">
                        {
                          languages.find((l) => l.code === currentLanguage)
                            ?.flag
                        }
                      </span>
                      <span className="text-sm font-medium">
                        {currentLanguage}
                      </span>
                      <ChevronDown className="h-3 w-3" />
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  className="bg-white dark:bg-gray-800"
                >
                  {languages.map((lang) => (
                    <DropdownMenuItem
                      key={lang.code}
                      onClick={() => setCurrentLanguage(lang.code)}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                      {currentLanguage === lang.code && (
                        <span className="ml-auto text-blue-600">✓</span>
                      )}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Search Bar - Center */}
            <div className="flex-1 max-w-2xl mx-4">
              <SearchBar />
            </div>

            {/* Right side actions */}
            <div className="flex items-center space-x-2">
              {/* Theme Toggle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleTheme}
                className="w-9 h-9 px-0 text-white hover:text-blue-100 hover:bg-blue-700 dark:hover:bg-blue-800"
                suppressHydrationWarning
              >
                {mounted && theme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
                <span className="sr-only">Temayı değiştir</span>
              </Button>

              {/* User Account */}
              {isLoading ? (
                <div className="w-8 h-8 bg-blue-500 rounded-full animate-pulse"></div>
              ) : user ? (
                <div className="flex items-center space-x-2">
                  {/* Wishlist */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="relative text-white hover:text-blue-100 hover:bg-blue-700 dark:hover:bg-blue-800 px-2"
                    asChild
                  >
                    <Link
                      href="/favorites"
                      className="flex flex-col items-center"
                    >
                      <Heart className="h-4 w-4" />
                      <span className="text-xs">Favoriler</span>
                      {getTotalItems() > 0 && (
                        <Badge
                          variant="destructive"
                          className="absolute -top-1 -right-1 h-4 w-4 flex items-center justify-center text-xs p-0"
                        >
                          {getTotalItems()}
                        </Badge>
                      )}
                    </Link>
                  </Button>

                  {/* Orders */}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:text-blue-100 hover:bg-blue-700 dark:hover:bg-blue-800 px-2"
                    asChild
                  >
                    <Link href="/orders" className="flex flex-col items-center">
                      <Package className="h-4 w-4" />
                      <span className="text-xs">Siparişler</span>
                    </Link>
                  </Button>

                  {/* User Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="text-white hover:text-blue-100 hover:bg-blue-700 dark:hover:bg-blue-800 px-2 h-12"
                      >
                        <div className="flex flex-col items-start">
                          <span className="text-xs">
                            Merhaba, {user.name.split(" ")[0]}
                          </span>
                          <div className="flex items-center">
                            <span className="text-sm font-semibold">
                              Hesap & Listeler
                            </span>
                            <ChevronDown className="h-3 w-3 ml-1" />
                          </div>
                        </div>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      className="w-56 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                      align="end"
                      forceMount
                    >
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none text-gray-900 dark:text-gray-100">
                            {user.name}
                          </p>
                          <p className="text-xs leading-none text-gray-600 dark:text-gray-400">
                            {user.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-700" />
                      <DropdownMenuItem asChild>
                        <Link
                          href="/profile"
                          className="flex items-center text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <User className="mr-2 h-4 w-4" />
                          <span>Hesabım</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          href="/orders"
                          className="flex items-center text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <Package className="mr-2 h-4 w-4" />
                          <span>Siparişlerim</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          href="/favorites"
                          className="flex items-center text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <Heart className="mr-2 h-4 w-4" />
                          <span>Favorilerim</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link
                          href="/profile/settings"
                          className="flex items-center text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400"
                        >
                          <Settings className="mr-2 h-4 w-4" />
                          <span>Ayarlar</span>
                        </Link>
                      </DropdownMenuItem>
                      {/* Admin Panel Link - Sadece admin kullanıcılar için */}
                      {user.role === "ADMIN" && (
                        <>
                          <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-700" />
                          <DropdownMenuItem asChild>
                            <Link
                              href="/admin"
                              className="flex items-center text-blue-600 dark:text-blue-400"
                            >
                              <Shield className="mr-2 h-4 w-4" />
                              <span>Admin Panel</span>
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-700" />
                      <DropdownMenuItem
                        onClick={handleLogout}
                        className="text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Çıkış Yap</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-white hover:text-blue-100 hover:bg-blue-700 dark:hover:bg-blue-800"
                    asChild
                  >
                    <Link href="/login" className="flex flex-col items-center">
                      <User className="h-4 w-4" />
                      <span className="text-xs">Giriş</span>
                    </Link>
                  </Button>
                </div>
              )}

              {/* Cart */}
              <CartIcon />

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden w-9 h-9 px-0 text-white hover:text-blue-100 hover:bg-blue-700"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Secondary Navigation - Categories with Dropdown */}
      <nav className="bg-blue-700 dark:bg-blue-800 border-t border-blue-500 dark:border-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-12">
            <NavigationMenu className="hidden lg:flex">
              <NavigationMenuList className="flex items-center space-x-1">
                <NavigationMenuItem>
                  <Link href="/products" legacyBehavior passHref>
                    <NavigationMenuLink
                      className={cn(
                        navigationMenuTriggerStyle(),
                        "bg-transparent text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white data-[active]:bg-blue-600 data-[active]:text-white data-[state=open]:bg-blue-600 data-[state=open]:text-white h-10"
                      )}
                    >
                      Tüm Kategoriler
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>

                {/* Kadın Giyim with Dropdown */}
                <NavigationMenuItem>
                  <NavigationMenuTrigger
                    className={cn(
                      navigationMenuTriggerStyle(),
                      "bg-transparent text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white data-[active]:bg-blue-600 data-[active]:text-white data-[state=open]:bg-blue-600 data-[state=open]:text-white h-10"
                    )}
                  >
                    <Link
                      href="/products/category/kadin-giyim"
                      className="flex items-center"
                    >
                      Kadın Giyim
                    </Link>
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="w-[800px] p-4">
                      <div className="grid grid-cols-3 gap-6">
                        {categories
                          .find((cat) => cat.slug === "kadin-giyim")
                          ?.children?.map((subCategory) => (
                            <div key={subCategory.id} className="space-y-3">
                              <Link
                                href={`/products/category/${subCategory.slug}`}
                                className="block text-sm font-semibold text-gray-900 hover:text-blue-600 border-b border-gray-200 pb-2"
                              >
                                {subCategory.name}
                              </Link>
                              <div className="space-y-1">
                                {subCategory.children?.map((detailCategory) => (
                                  <Link
                                    key={detailCategory.id}
                                    href={`/products/category/${detailCategory.slug}`}
                                    className="block text-sm text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded px-2 py-1 transition-colors"
                                  >
                                    {detailCategory.name}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {/* Erkek Giyim with Dropdown */}
                <NavigationMenuItem>
                  <NavigationMenuTrigger
                    className={cn(
                      navigationMenuTriggerStyle(),
                      "bg-transparent text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white data-[active]:bg-blue-600 data-[active]:text-white data-[state=open]:bg-blue-600 data-[state=open]:text-white h-10"
                    )}
                  >
                    <Link
                      href="/products/category/erkek-giyim"
                      className="flex items-center"
                    >
                      Erkek Giyim
                    </Link>
                  </NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <div className="w-[800px] p-4">
                      <div className="grid grid-cols-3 gap-6">
                        {categories
                          .find((cat) => cat.slug === "erkek-giyim")
                          ?.children?.map((subCategory) => (
                            <div key={subCategory.id} className="space-y-3">
                              <Link
                                href={`/products/category/${subCategory.slug}`}
                                className="block text-sm font-semibold text-gray-900 hover:text-blue-600 border-b border-gray-200 pb-2"
                              >
                                {subCategory.name}
                              </Link>
                              <div className="space-y-1">
                                {subCategory.children?.map((detailCategory) => (
                                  <Link
                                    key={detailCategory.id}
                                    href={`/products/category/${detailCategory.slug}`}
                                    className="block text-sm text-gray-600 hover:text-blue-600 hover:bg-gray-50 rounded px-2 py-1 transition-colors"
                                  >
                                    {detailCategory.name}
                                  </Link>
                                ))}
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>

                {/* Direct category links */}
                <NavigationMenuItem>
                  <Link
                    href="/products/category/tisort"
                    legacyBehavior
                    passHref
                  >
                    <NavigationMenuLink
                      className={cn(
                        navigationMenuTriggerStyle(),
                        "bg-transparent text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white data-[active]:bg-blue-600 data-[active]:text-white data-[state=open]:bg-blue-600 data-[state=open]:text-white h-10"
                      )}
                    >
                      T-Shirt
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link
                    href="/products/category/pantolon"
                    legacyBehavior
                    passHref
                  >
                    <NavigationMenuLink
                      className={cn(
                        navigationMenuTriggerStyle(),
                        "bg-transparent text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white data-[active]:bg-blue-600 data-[active]:text-white data-[state=open]:bg-blue-600 data-[state=open]:text-white h-10"
                      )}
                    >
                      Pantolon
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link
                    href="/products/category/ayakkabi"
                    legacyBehavior
                    passHref
                  >
                    <NavigationMenuLink
                      className={cn(
                        navigationMenuTriggerStyle(),
                        "bg-transparent text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white data-[active]:bg-blue-600 data-[active]:text-white data-[state=open]:bg-blue-600 data-[state=open]:text-white h-10"
                      )}
                    >
                      Ayakkabı
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>

                <NavigationMenuItem>
                  <Link href="/deals" legacyBehavior passHref>
                    <NavigationMenuLink
                      className={cn(
                        navigationMenuTriggerStyle(),
                        "bg-transparent text-white hover:bg-blue-600 hover:text-white focus:bg-blue-600 focus:text-white data-[active]:bg-blue-600 data-[active]:text-white data-[state=open]:bg-blue-600 data-[state=open]:text-white h-10"
                      )}
                    >
                      Günün Fırsatları
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>

            {/* Mobile horizontal scroll */}
            <div className="lg:hidden flex items-center space-x-6 overflow-x-auto">
              <Link
                href="/products"
                className="text-white hover:text-blue-100 text-sm font-medium whitespace-nowrap"
              >
                Tüm Kategoriler
              </Link>
              <Link
                href="/products/category/kadin-giyim"
                className="text-white hover:text-blue-100 text-sm whitespace-nowrap"
              >
                Kadın Giyim
              </Link>
              <Link
                href="/products/category/erkek-giyim"
                className="text-white hover:text-blue-100 text-sm whitespace-nowrap"
              >
                Erkek Giyim
              </Link>
              <Link
                href="/products/category/tisort"
                className="text-white hover:text-blue-100 text-sm whitespace-nowrap"
              >
                T-Shirt
              </Link>
              <Link
                href="/products/category/pantolon"
                className="text-white hover:text-blue-100 text-sm whitespace-nowrap"
              >
                Pantolon
              </Link>
              <Link
                href="/products/category/ayakkabi"
                className="text-white hover:text-blue-100 text-sm whitespace-nowrap"
              >
                Ayakkabı
              </Link>
              <Link
                href="/deals"
                className="text-white hover:text-blue-100 text-sm whitespace-nowrap"
              >
                Günün Fırsatları
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-gray-900 border-t">
          <div className="px-4 py-4 space-y-3">
            {/* Language Selector for Mobile */}
            <div className="border-b border-gray-200 dark:border-gray-700 pb-3">
              <div className="flex items-center gap-2 mb-2">
                <Globe className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  Dil Seçimi
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setCurrentLanguage(lang.code)}
                    className={`flex items-center gap-2 p-2 rounded text-sm ${
                      currentLanguage === lang.code
                        ? "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400"
                        : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    <span>{lang.flag}</span>
                    <span>{lang.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <Link
              href="/products"
              className="block text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 font-medium border-b border-gray-200 dark:border-gray-700 pb-3 mb-3"
              onClick={() => setMobileMenuOpen(false)}
            >
              Tüm Kategoriler
            </Link>

            {/* Kadın Giyim kategorileri */}
            <div className="mb-4">
              <Link
                href="/products/category/kadin-giyim"
                className="block text-gray-900 dark:text-white font-semibold text-lg mb-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Kadın Giyim
              </Link>
              <div className="ml-4 space-y-1">
                {categories
                  .find((cat) => cat.slug === "kadin-giyim")
                  ?.children?.map((subCategory) => (
                    <div key={subCategory.id} className="mb-3">
                      <Link
                        href={`/products/category/${subCategory.slug}`}
                        className="block text-gray-700 dark:text-gray-300 font-medium text-sm mb-1"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {subCategory.name}
                      </Link>
                      <div className="ml-4 space-y-1">
                        {subCategory.children?.map((detailCategory) => (
                          <Link
                            key={detailCategory.id}
                            href={`/products/category/${detailCategory.slug}`}
                            className="block text-gray-600 dark:text-gray-400 text-sm hover:text-blue-600 dark:hover:text-blue-400"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            {detailCategory.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Erkek Giyim kategorileri */}
            <div className="mb-4">
              <Link
                href="/products/category/erkek-giyim"
                className="block text-gray-900 dark:text-white font-semibold text-lg mb-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Erkek Giyim
              </Link>
              <div className="ml-4 space-y-1">
                {categories
                  .find((cat) => cat.slug === "erkek-giyim")
                  ?.children?.map((subCategory) => (
                    <div key={subCategory.id} className="mb-3">
                      <Link
                        href={`/products/category/${subCategory.slug}`}
                        className="block text-gray-700 dark:text-gray-300 font-medium text-sm mb-1"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {subCategory.name}
                      </Link>
                      <div className="ml-4 space-y-1">
                        {subCategory.children?.map((detailCategory) => (
                          <Link
                            key={detailCategory.id}
                            href={`/products/category/${detailCategory.slug}`}
                            className="block text-gray-600 dark:text-gray-400 text-sm hover:text-blue-600 dark:hover:text-blue-400"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            {detailCategory.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-3 space-y-2">
              <Link
                href="/products/category/tisort"
                className="block text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400"
                onClick={() => setMobileMenuOpen(false)}
              >
                T-Shirt
              </Link>
              <Link
                href="/deals"
                className="block text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400"
                onClick={() => setMobileMenuOpen(false)}
              >
                Günün Fırsatları
              </Link>
            </div>

            {!user && (
              <div className="pt-3 border-t border-gray-200 dark:border-gray-700 space-y-2">
                <Link
                  href="/login"
                  className="block text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Giriş Yap / Kayıt Ol
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
