"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  MoreHorizontal,
  Percent,
} from "lucide-react";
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
import { CouponWithStats } from "@/types/admin";
import Link from "next/link";
import { toast } from "sonner";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<CouponWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { theme } = useAdminTheme();

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/coupons");
      if (res.ok) {
        const data = await res.json();
        setCoupons(Array.isArray(data) ? data : data.coupons || []);
      }
    } catch (error) {
      console.error("Failed to fetch coupons:", error);
      toast.error("Kuponlar yüklenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu kuponu silmek istediğinizden emin misiniz?")) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/coupons?id=${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (res.ok) {
        toast.success("Kupon başarıyla silindi");
        fetchCoupons();
      } else {
        const error = await res.json();
        toast.error(error.error || "Kupon silinirken hata oluştu");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Kupon silinirken hata oluştu");
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const getDiscountText = (coupon: CouponWithStats) => {
    if (coupon.discountType === "PERCENTAGE") {
      return `%${coupon.discountValue}`;
    } else {
      return formatCurrency(coupon.discountValue);
    }
  };

  const getStatusColor = (isActive: boolean, validUntil?: string) => {
    if (!isActive) {
      return theme === "dark"
        ? "bg-gray-700 text-gray-300"
        : "bg-gray-100 text-gray-600";
    }

    if (validUntil && new Date(validUntil) < new Date()) {
      return theme === "dark"
        ? "bg-red-900 text-red-200"
        : "bg-red-100 text-red-800";
    }

    return theme === "dark"
      ? "bg-green-900 text-green-200"
      : "bg-green-100 text-green-800";
  };

  const getStatusText = (isActive: boolean, validUntil?: string) => {
    if (!isActive) return "Pasif";
    if (validUntil && new Date(validUntil) < new Date()) return "Süresi Doldu";
    return "Aktif";
  };

  const filteredCoupons = coupons.filter(
    (coupon) =>
      coupon.code.toLowerCase().includes(search.toLowerCase()) ||
      coupon.description?.toLowerCase().includes(search.toLowerCase())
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
            Kuponlar
          </h1>
          <p
            className={`${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}
          >
            İndirim kuponlarını yönetin
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/coupons/new">
            <Plus className="mr-2 h-4 w-4" />
            Yeni Kupon
          </Link>
        </Button>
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
            Kupon Ara
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search
              className={`absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
                theme === "dark" ? "text-gray-400" : "text-gray-400"
              }`}
            />
            <Input
              placeholder="Kupon kodu veya açıklama ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={`pl-10 ${
                theme === "dark"
                  ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                  : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
              }`}
            />
          </div>
        </CardContent>
      </Card>

      {/* Coupons Table */}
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
            Kupon Listesi ({filteredCoupons.length} kupon)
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
                    Kupon Kodu
                  </TableHead>
                  <TableHead
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    İndirim
                  </TableHead>
                  <TableHead
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Kullanım
                  </TableHead>
                  <TableHead
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Süre
                  </TableHead>
                  <TableHead
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Durum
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
                {filteredCoupons.map((coupon) => (
                  <TableRow
                    key={coupon.id}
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
                          {coupon.code}
                        </p>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={
                                coupon.discountType === "PERCENTAGE"
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {coupon.discountType === "PERCENTAGE" ? "%" : "₺"}
                              {coupon.discountValue}
                            </Badge>
                          </div>
                          <p
                            className={`text-sm ${
                              theme === "dark"
                                ? "text-gray-300"
                                : "text-gray-600"
                            }`}
                          >
                            {coupon.description || "Açıklama yok"}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div
                          className={`p-2 rounded-full ${
                            theme === "dark" ? "bg-blue-900" : "bg-blue-100"
                          }`}
                        >
                          <Percent
                            className={`h-4 w-4 ${
                              theme === "dark"
                                ? "text-blue-400"
                                : "text-blue-600"
                            }`}
                          />
                        </div>
                        <span
                          className={`font-medium ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}
                        >
                          {getDiscountText(coupon)}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p
                          className={`font-medium ${
                            theme === "dark" ? "text-white" : "text-gray-900"
                          }`}
                        >
                          {coupon.usedCount} / {coupon.usageLimit || "∞"}
                        </p>
                        <p
                          className={`text-sm ${
                            theme === "dark" ? "text-gray-400" : "text-gray-500"
                          }`}
                        >
                          kullanım
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        {coupon.validUntil ? (
                          <>
                            <p
                              className={`font-medium ${
                                theme === "dark"
                                  ? "text-white"
                                  : "text-gray-900"
                              }`}
                            >
                              {new Date(coupon.validUntil).toLocaleDateString(
                                "tr-TR"
                              )}
                            </p>
                            <p
                              className={`text-sm ${
                                theme === "dark"
                                  ? "text-gray-400"
                                  : "text-gray-500"
                              }`}
                            >
                              son tarih
                            </p>
                          </>
                        ) : (
                          <p
                            className={`text-sm ${
                              theme === "dark"
                                ? "text-gray-400"
                                : "text-gray-500"
                            }`}
                          >
                            Süresiz
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={getStatusColor(
                          coupon.isActive,
                          coupon.validUntil
                            ? coupon.validUntil.toString()
                            : undefined
                        )}
                      >
                        {getStatusText(
                          coupon.isActive,
                          coupon.validUntil
                            ? coupon.validUntil.toString()
                            : undefined
                        )}
                      </Badge>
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
                            <Link href={`/admin/coupons/${coupon.id}/edit`}>
                              <Edit className="mr-2 h-4 w-4" />
                              Düzenle
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(coupon.id)}
                            className={`${
                              theme === "dark"
                                ? "text-red-400 hover:bg-red-900"
                                : "text-red-600 hover:bg-red-50"
                            }`}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Sil
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredCoupons.length === 0 && !loading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <p
                        className={`${
                          theme === "dark" ? "text-gray-400" : "text-gray-500"
                        }`}
                      >
                        {search
                          ? "Arama kriterinize uygun kupon bulunamadı."
                          : "Henüz kupon eklenmemiş."}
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
