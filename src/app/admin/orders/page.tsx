"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Eye, Filter, Search, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { OrderWithRelations } from "@/types/admin";
import Link from "next/link";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";

export default function OrdersPage() {
  const [orders, setOrders] = useState<OrderWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { theme } = useAdminTheme();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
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

  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  };

  const getStatusColor = (status: string) => {
    const colors = {
      PENDING:
        theme === "dark"
          ? "bg-yellow-900 text-yellow-200"
          : "bg-yellow-100 text-yellow-800",
      PROCESSING:
        theme === "dark"
          ? "bg-blue-900 text-blue-200"
          : "bg-blue-100 text-blue-800",
      SHIPPED:
        theme === "dark"
          ? "bg-purple-900 text-purple-200"
          : "bg-purple-100 text-purple-800",
      DELIVERED:
        theme === "dark"
          ? "bg-green-900 text-green-200"
          : "bg-green-100 text-green-800",
      CANCELLED:
        theme === "dark"
          ? "bg-red-900 text-red-200"
          : "bg-red-100 text-red-800",
    };
    return (
      colors[status as keyof typeof colors] ||
      (theme === "dark"
        ? "bg-gray-700 text-gray-200"
        : "bg-gray-100 text-gray-800")
    );
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "PENDING":
        return "Beklemede";
      case "PROCESSING":
        return "Hazırlanıyor";
      case "SHIPPED":
        return "Kargoda";
      case "DELIVERED":
        return "Teslim Edildi";
      case "CANCELLED":
        return "İptal Edildi";
      default:
        return status;
    }
  };

  const filteredOrders = orders.filter(
    (order) =>
      order.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      order.user.name.toLowerCase().includes(search.toLowerCase()) ||
      order.user.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className={`text-3xl font-bold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}
          >
            Siparişler
          </h1>
          <p
            className={`${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}
          >
            Tüm siparişleri yönetin
          </p>
        </div>
      </div>

      {/* Search */}
      <Card
        className={`${
          theme === "dark"
            ? "bg-gray-800 border-gray-700"
            : "bg-white border-gray-200"
        }`}
      >
        <CardHeader>
          <CardTitle
            className={`text-lg ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}
          >
            Sipariş Ara
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search
                  className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
                    theme === "dark" ? "text-gray-400" : "text-gray-400"
                  }`}
                />
                <Input
                  placeholder="Sipariş numarası, müşteri adı veya email ara..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={`pl-10 ${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                      : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
                  }`}
                />
              </div>
            </div>
            <Button
              variant="outline"
              className={`${
                theme === "dark"
                  ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                  : "border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filtreler
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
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
            Sipariş Listesi ({filteredOrders.length} sipariş)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div
                className={`animate-spin rounded-full h-8 w-8 border-b-2 ${
                  theme === "dark" ? "border-white" : "border-gray-900"
                }`}
              ></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow
                  className={`${
                    theme === "dark" ? "border-gray-700" : "border-gray-200"
                  }`}
                >
                  <TableHead
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Sipariş No
                  </TableHead>
                  <TableHead
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Müşteri
                  </TableHead>
                  <TableHead
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Toplam Tutar
                  </TableHead>
                  <TableHead
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Durum
                  </TableHead>
                  <TableHead
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Ödeme
                  </TableHead>
                  <TableHead
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Tarih
                  </TableHead>
                  <TableHead
                    className={`text-right ${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    İşlemler
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrders.map((order) => (
                  <TableRow
                    key={order.id}
                    className={`${
                      theme === "dark"
                        ? "border-gray-700 hover:bg-gray-700"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <TableCell>
                      <div>
                        <p
                          className={`font-medium ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}
                        >
                          #{order.orderNumber}
                        </p>
                        <p
                          className={`text-sm ${
                            theme === "dark" ? "text-gray-400" : "text-gray-500"
                          }`}
                        >
                          {order.items.length} ürün
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p
                          className={`font-medium ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}
                        >
                          {order.user.name}
                        </p>
                        <p
                          className={`text-sm ${
                            theme === "dark" ? "text-gray-400" : "text-gray-500"
                          }`}
                        >
                          {order.user.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p
                          className={`font-medium ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}
                        >
                          {formatCurrency(order.totalAmount)}
                        </p>
                        {order.shippingFee > 0 && (
                          <p
                            className={`text-sm ${
                              theme === "dark"
                                ? "text-gray-400"
                                : "text-gray-500"
                            }`}
                          >
                            Kargo: {formatCurrency(order.shippingFee)}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(order.status)}>
                        {getStatusText(order.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={order.isPaid ? "default" : "secondary"}
                        className={
                          !order.isPaid && theme === "dark"
                            ? "bg-gray-600 text-gray-300"
                            : ""
                        }
                      >
                        {order.isPaid ? "Ödendi" : "Ödenmedi"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p
                        className={`text-sm ${
                          theme === "dark" ? "text-gray-300" : "text-gray-600"
                        }`}
                      >
                        {formatDate(order.createdAt.toString())}
                      </p>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className={`${
                              theme === "dark"
                                ? "text-gray-300 hover:bg-gray-700"
                                : "text-gray-700 hover:bg-gray-100"
                            }`}
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className={`${
                            theme === "dark"
                              ? "bg-gray-700 border-gray-600"
                              : "bg-white border-gray-300"
                          }`}
                        >
                          <DropdownMenuItem
                            asChild
                            className={`${
                              theme === "dark"
                                ? "text-white hover:bg-gray-600"
                                : "text-gray-900 hover:bg-gray-100"
                            }`}
                          >
                            <Link href={`/admin/orders/${order.id}`}>
                              <Eye className="mr-2 h-4 w-4" />
                              Detayları Gör
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredOrders.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <p
                        className={`${
                          theme === "dark" ? "text-gray-400" : "text-gray-500"
                        }`}
                      >
                        {search
                          ? "Arama kriterinize uygun sipariş bulunamadı."
                          : "Henüz sipariş yok."}
                      </p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
