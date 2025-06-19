"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Eye,
  ArrowUpRight,
  AlertCircle,
  MessageSquare,
  Bell,
} from "lucide-react";
import { DashboardStats } from "@/types/admin";
import Link from "next/link";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";
import { cn } from "@/lib/utils";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { theme } = useAdminTheme();

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/dashboard", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Dashboard stats fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat("tr-TR").format(num);
  };

  // Grafik için örnek veri oluştur
  const generateMonthlyData = () => {
    if (stats?.monthlyStats) return stats.monthlyStats;

    const months = ["Oca", "Şub", "Mar", "Nis", "May", "Haz"];
    return months.map((month, index) => ({
      month,
      orders: Math.floor(Math.random() * 100) + 20,
      revenue: Math.floor(Math.random() * 50000) + 10000,
    }));
  };

  const generateCategoryData = () => {
    if (stats?.categoryStats) return stats.categoryStats;

    return [
      { name: "Giyim", value: 40, color: "#8884d8" },
      { name: "Ayakkabı", value: 30, color: "#82ca9d" },
      { name: "Aksesuar", value: 20, color: "#ffc658" },
      { name: "Çanta", value: 10, color: "#ff7300" },
    ];
  };

  const monthlyData = generateMonthlyData();
  const categoryData = generateCategoryData();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div
          className={`animate-spin rounded-full h-12 w-12 border-b-2 ${
            theme === "dark" ? "border-white" : "border-gray-900"
          }`}
        ></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1
            className={`text-3xl font-bold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}
          >
            Dashboard
          </h1>
          <p
            className={`${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}
          >
            Mağaza istatistiklerinizi görüntüleyin
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card
          className={`${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle
              className={`text-sm font-medium ${
                theme === "dark" ? "text-gray-300" : "text-gray-600"
              }`}
            >
              Toplam Siparişler
            </CardTitle>
            <ShoppingCart
              className={`h-4 w-4 ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}
            />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}
            >
              {formatNumber(stats?.totalOrders || 1234)}
            </div>
            <p
              className={`text-xs ${
                theme === "dark" ? "text-gray-400" : "text-gray-500"
              }`}
            >
              <span className="text-green-500">+12%</span> geçen aya göre
            </p>
          </CardContent>
        </Card>

        <Card
          className={`${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle
              className={`text-sm font-medium ${
                theme === "dark" ? "text-gray-300" : "text-gray-600"
              }`}
            >
              Toplam Gelir
            </CardTitle>
            <DollarSign
              className={`h-4 w-4 ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}
            />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}
            >
              {formatCurrency(stats?.totalRevenue || 125000)}
            </div>
            <p
              className={`text-xs ${
                theme === "dark" ? "text-gray-400" : "text-gray-500"
              }`}
            >
              <span className="text-green-500">+8%</span> geçen aya göre
            </p>
          </CardContent>
        </Card>

        <Card
          className={`${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle
              className={`text-sm font-medium ${
                theme === "dark" ? "text-gray-300" : "text-gray-600"
              }`}
            >
              Toplam Kullanıcılar
            </CardTitle>
            <Users
              className={`h-4 w-4 ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}
            />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}
            >
              {formatNumber(stats?.totalUsers || 856)}
            </div>
            <p
              className={`text-xs ${
                theme === "dark" ? "text-gray-400" : "text-gray-500"
              }`}
            >
              <span className="text-green-500">+3%</span> geçen aya göre
            </p>
          </CardContent>
        </Card>

        <Card
          className={`${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle
              className={`text-sm font-medium ${
                theme === "dark" ? "text-gray-300" : "text-gray-600"
              }`}
            >
              Toplam Ürünler
            </CardTitle>
            <Package
              className={`h-4 w-4 ${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              }`}
            />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                theme === "dark" ? "text-white" : "text-gray-900"
              }`}
            >
              {formatNumber(stats?.totalProducts || 243)}
            </div>
            <p
              className={`text-xs ${
                theme === "dark" ? "text-gray-400" : "text-gray-500"
              }`}
            >
              <span className="text-blue-500">+15</span> yeni ürün
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue Chart */}
        <Card
          className={`${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <CardHeader>
            <CardTitle
              className={`${theme === "dark" ? "text-white" : "text-gray-900"}`}
            >
              Aylık Gelir Trendi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme === "dark" ? "#374151" : "#e5e7eb"}
                  />
                  <XAxis
                    dataKey="month"
                    stroke={theme === "dark" ? "#9ca3af" : "#6b7280"}
                  />
                  <YAxis
                    stroke={theme === "dark" ? "#9ca3af" : "#6b7280"}
                    tickFormatter={(value) => `₺${(value / 1000).toFixed(0)}K`}
                  />
                  <Tooltip
                    formatter={(value: number) => [
                      formatCurrency(value),
                      "Gelir",
                    ]}
                    labelStyle={{
                      color: theme === "dark" ? "#ffffff" : "#000000",
                    }}
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#374151" : "#ffffff",
                      border: `1px solid ${
                        theme === "dark" ? "#4b5563" : "#e5e7eb"
                      }`,
                      borderRadius: "6px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Orders Chart */}
        <Card
          className={`${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <CardHeader>
            <CardTitle
              className={`${theme === "dark" ? "text-white" : "text-gray-900"}`}
            >
              Aylık Sipariş Sayısı
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={theme === "dark" ? "#374151" : "#e5e7eb"}
                  />
                  <XAxis
                    dataKey="month"
                    stroke={theme === "dark" ? "#9ca3af" : "#6b7280"}
                  />
                  <YAxis stroke={theme === "dark" ? "#9ca3af" : "#6b7280"} />
                  <Tooltip
                    formatter={(value: number) => [value, "Sipariş"]}
                    labelStyle={{
                      color: theme === "dark" ? "#ffffff" : "#000000",
                    }}
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#374151" : "#ffffff",
                      border: `1px solid ${
                        theme === "dark" ? "#4b5563" : "#e5e7eb"
                      }`,
                      borderRadius: "6px",
                    }}
                  />
                  <Bar dataKey="orders" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Distribution & Quick Actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Category Distribution */}
        <Card
          className={`${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <CardHeader>
            <CardTitle
              className={`${theme === "dark" ? "text-white" : "text-gray-900"}`}
            >
              Kategori Dağılımı
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [`${value}%`, "Oran"]}
                    labelStyle={{
                      color: theme === "dark" ? "#ffffff" : "#000000",
                    }}
                    contentStyle={{
                      backgroundColor: theme === "dark" ? "#374151" : "#ffffff",
                      border: `1px solid ${
                        theme === "dark" ? "#4b5563" : "#e5e7eb"
                      }`,
                      borderRadius: "6px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {categoryData.map((category, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span
                    className={`text-sm ${
                      theme === "dark" ? "text-gray-300" : "text-gray-600"
                    }`}
                  >
                    {category.name}: {category.value}%
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card
          className={`${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <CardHeader>
            <CardTitle
              className={`${theme === "dark" ? "text-white" : "text-gray-900"}`}
            >
              Bildirimler
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link
              href="/admin/orders"
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                theme === "dark"
                  ? "hover:bg-gray-700 border border-gray-700"
                  : "hover:bg-gray-50 border border-gray-200"
              }`}
            >
              <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-full">
                <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
              </div>
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}
                >
                  Bekleyen Siparişler
                </p>
                <p
                  className={`text-xs ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                >
                  {stats?.pendingOrders || 12} sipariş işlem bekliyor
                </p>
              </div>
            </Link>

            <Link
              href="/admin/messages"
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                theme === "dark"
                  ? "hover:bg-gray-700 border border-gray-700"
                  : "hover:bg-gray-50 border border-gray-200"
              }`}
            >
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-full">
                <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}
                >
                  Yeni Mesajlar
                </p>
                <p
                  className={`text-xs ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                >
                  {stats?.unreadMessages || 5} okunmamış mesaj
                </p>
              </div>
            </Link>

            <Link
              href="/admin/notifications"
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                theme === "dark"
                  ? "hover:bg-gray-700 border border-gray-700"
                  : "hover:bg-gray-50 border border-gray-200"
              }`}
            >
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-full">
                <Bell className="h-4 w-4 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <p
                  className={`text-sm font-medium ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}
                >
                  Sistem Bildirimleri
                </p>
                <p
                  className={`text-xs ${
                    theme === "dark" ? "text-gray-400" : "text-gray-500"
                  }`}
                >
                  {stats?.unreadNotifications || 3} yeni bildirim
                </p>
              </div>
            </Link>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card
          className={`${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <CardHeader>
            <CardTitle
              className={`${theme === "dark" ? "text-white" : "text-gray-900"}`}
            >
              Hızlı İşlemler
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link
              href="/admin/products/new"
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                theme === "dark"
                  ? "bg-blue-900 hover:bg-blue-800 border border-blue-800"
                  : "bg-blue-50 hover:bg-blue-100 border border-blue-200"
              }`}
            >
              <Package
                className={`h-5 w-5 ${
                  theme === "dark" ? "text-blue-400" : "text-blue-600"
                }`}
              />
              <span
                className={`font-medium ${
                  theme === "dark" ? "text-blue-300" : "text-blue-700"
                }`}
              >
                Yeni Ürün Ekle
              </span>
            </Link>

            <Link
              href="/admin/categories/new"
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                theme === "dark"
                  ? "bg-green-900 hover:bg-green-800 border border-green-800"
                  : "bg-green-50 hover:bg-green-100 border border-green-200"
              }`}
            >
              <TrendingUp
                className={`h-5 w-5 ${
                  theme === "dark" ? "text-green-400" : "text-green-600"
                }`}
              />
              <span
                className={`font-medium ${
                  theme === "dark" ? "text-green-300" : "text-green-700"
                }`}
              >
                Yeni Kategori Ekle
              </span>
            </Link>

            <Link
              href="/admin/orders"
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                theme === "dark"
                  ? "bg-purple-900 hover:bg-purple-800 border border-purple-800"
                  : "bg-purple-50 hover:bg-purple-100 border border-purple-200"
              }`}
            >
              <ShoppingCart
                className={`h-5 w-5 ${
                  theme === "dark" ? "text-purple-400" : "text-purple-600"
                }`}
              />
              <span
                className={`font-medium ${
                  theme === "dark" ? "text-purple-300" : "text-purple-700"
                }`}
              >
                Siparişleri Görüntüle
              </span>
            </Link>

            <Link
              href="/admin/settings"
              className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
                theme === "dark"
                  ? "bg-gray-700 hover:bg-gray-600 border border-gray-600"
                  : "bg-gray-50 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              <Eye
                className={`h-5 w-5 ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}
              />
              <span
                className={`font-medium ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}
              >
                Ayarları Düzenle
              </span>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
