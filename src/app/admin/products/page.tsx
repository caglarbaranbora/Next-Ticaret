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
  Eye,
  Filter,
  MoreHorizontal,
  ArrowUpDown,
  Package,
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
import {
  ProductWithRelations,
  FilterOptions,
  PaginationInfo,
  TagType,
} from "@/types/admin";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";

export default function ProductsPage() {
  const [products, setProducts] = useState<ProductWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  });
  const [filters, setFilters] = useState<FilterOptions>({
    search: "",
    sortBy: "createdAt",
    sortOrder: "desc",
    page: 1,
    limit: 10,
  });
  const { theme } = useAdminTheme();

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();

      if (filters.search) queryParams.set("search", filters.search);
      if (filters.sortBy) queryParams.set("sortBy", filters.sortBy);
      if (filters.sortOrder) queryParams.set("sortOrder", filters.sortOrder);
      queryParams.set("page", filters.page?.toString() || "1");
      queryParams.set("limit", filters.limit?.toString() || "10");

      const res = await fetch(`/api/admin/products?${queryParams}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (search: string) => {
    setFilters((prev) => ({ ...prev, search, page: 1 }));
  };

  const handleSort = (sortBy: string) => {
    setFilters((prev) => ({
      ...prev,
      sortBy: sortBy as any,
      sortOrder:
        prev.sortBy === sortBy && prev.sortOrder === "asc" ? "desc" : "asc",
      page: 1,
    }));
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        "Bu ürünü silmek istediğinizden emin misiniz?\n\nBu işlem ürün fotoğraflarını da kalıcı olarak silecektir."
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
      });

      const responseData = await res.json();

      if (res.ok) {
        toast.success(responseData.message || "Ürün başarıyla silindi", {
          description: responseData.imagesDeletion
            ? `${responseData.imagesDeletion.totalImages} fotoğraftan ${responseData.imagesDeletion.deletedFromS3} tanesi S3'ten silindi`
            : undefined,
        });

        if (responseData.imagesDeletion?.failedToDelete > 0) {
          toast.warning(
            `${responseData.imagesDeletion.failedToDelete} fotoğraf S3'ten silinemedi`,
            {
              description: "Manuel olarak kontrol edilebilir",
            }
          );
        }

        fetchProducts();
      } else {
        switch (responseData.code) {
          case "HAS_ORDERS":
            toast.error("Bu ürünün siparişleri var", {
              description:
                "Siparişi olan ürünler silinemez, sadece pasif yapılabilir",
            });
            break;
          case "FOREIGN_KEY_CONSTRAINT":
            toast.error("Bu ürün başka kayıtlar tarafından kullanılıyor", {
              description: "Ürünü silmeden önce ilgili kayıtları kontrol edin",
            });
            break;
          default:
            toast.error(responseData.error || "Ürün silinirken hata oluştu");
        }
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("Bağlantı hatası", {
        description: "Ürün silinirken ağ hatası oluştu. Lütfen tekrar deneyin.",
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const getTagColor = (tag: TagType) => {
    const colors = {
      NEW:
        theme === "dark"
          ? "bg-blue-900 text-blue-200"
          : "bg-blue-100 text-blue-800",
      SALE:
        theme === "dark"
          ? "bg-red-900 text-red-200"
          : "bg-red-100 text-red-800",
      FEATURED:
        theme === "dark"
          ? "bg-purple-900 text-purple-200"
          : "bg-purple-100 text-purple-800",
      LIMITED:
        theme === "dark"
          ? "bg-orange-900 text-orange-200"
          : "bg-orange-100 text-orange-800",
      BESTSELLER:
        theme === "dark"
          ? "bg-green-900 text-green-200"
          : "bg-green-100 text-green-800",
    };
    return (
      colors[tag] ||
      (theme === "dark"
        ? "bg-gray-700 text-gray-200"
        : "bg-gray-100 text-gray-800")
    );
  };

  const getTagText = (tag: TagType) => {
    switch (tag) {
      case "NEW":
        return "Yeni";
      case "SALE":
        return "İndirim";
      case "FEATURED":
        return "Öne Çıkan";
      case "LIMITED":
        return "Sınırlı";
      case "BESTSELLER":
        return "Çok Satan";
      default:
        return tag;
    }
  };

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
            Ürünler
          </h1>
          <p
            className={`${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}
          >
            Mağaza ürünlerini yönetin
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="mr-2 h-4 w-4" />
            Yeni Ürün
          </Link>
        </Button>
      </div>

      {/* Search and Filters */}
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
            Ürün Ara ve Filtrele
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
                  placeholder="Ürün adı, açıklama veya SKU ara..."
                  value={filters.search}
                  onChange={(e) => handleSearch(e.target.value)}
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

      {/* Products Table */}
      <Card
        className={`${
          theme === "dark"
            ? "bg-gray-800 border-gray-700"
            : "bg-white border-gray-200"
        }`}
      >
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle
              className={`${theme === "dark" ? "text-white" : "text-gray-900"}`}
            >
              Ürün Listesi ({pagination.total} ürün)
            </CardTitle>
            <div className="flex items-center gap-2">
              <Package
                className={`h-5 w-5 ${
                  theme === "dark" ? "text-gray-400" : "text-gray-500"
                }`}
              />
              <span
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-500"
                }`}
              >
                Sayfa {pagination.page} / {pagination.totalPages}
              </span>
            </div>
          </div>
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
            <>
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
                      Görsel
                    </TableHead>
                    <TableHead
                      className={`${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("title")}
                        className={`p-0 h-auto font-medium ${
                          theme === "dark"
                            ? "text-gray-300 hover:bg-transparent hover:text-white"
                            : "text-gray-700 hover:bg-transparent hover:text-gray-900"
                        }`}
                      >
                        Ürün Adı
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead
                      className={`${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      Kategori
                    </TableHead>
                    <TableHead
                      className={`${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("price")}
                        className={`p-0 h-auto font-medium ${
                          theme === "dark"
                            ? "text-gray-300 hover:bg-transparent hover:text-white"
                            : "text-gray-700 hover:bg-transparent hover:text-gray-900"
                        }`}
                      >
                        Fiyat
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead
                      className={`${
                        theme === "dark" ? "text-gray-300" : "text-gray-700"
                      }`}
                    >
                      Stok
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
                  {products.map((product) => (
                    <TableRow
                      key={product.id}
                      className={`${
                        theme === "dark"
                          ? "border-gray-700 hover:bg-gray-700"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <TableCell>
                        <div
                          className={`w-16 h-16 relative rounded-lg overflow-hidden ${
                            theme === "dark" ? "bg-gray-700" : "bg-gray-100"
                          }`}
                        >
                          {product.images.length > 0 ? (
                            <Image
                              src={product.images[0]}
                              alt={product.title}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package
                                className={`h-6 w-6 ${
                                  theme === "dark"
                                    ? "text-gray-400"
                                    : "text-gray-400"
                                }`}
                              />
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p
                            className={`font-medium ${
                              theme === "dark" ? "text-white" : "text-gray-900"
                            }`}
                          >
                            {product.title}
                          </p>
                          <p
                            className={`text-sm ${
                              theme === "dark"
                                ? "text-gray-400"
                                : "text-gray-500"
                            }`}
                          >
                            SKU: {product.sku}
                          </p>
                          {product.tags.length > 0 && (
                            <div className="flex gap-1 mt-1">
                              {product.tags.slice(0, 2).map((tag) => (
                                <Badge
                                  key={tag}
                                  className={`text-xs ${getTagColor(
                                    tag as TagType
                                  )}`}
                                >
                                  {getTagText(tag as TagType)}
                                </Badge>
                              ))}
                              {product.tags.length > 2 && (
                                <Badge
                                  variant="outline"
                                  className={`text-xs ${
                                    theme === "dark"
                                      ? "border-gray-600 text-gray-300"
                                      : "border-gray-300 text-gray-700"
                                  }`}
                                >
                                  +{product.tags.length - 2}
                                </Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`${
                            theme === "dark"
                              ? "border-gray-600 text-gray-300"
                              : "border-gray-300 text-gray-700"
                          }`}
                        >
                          {product.category.name}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p
                            className={`font-medium ${
                              theme === "dark" ? "text-white" : "text-gray-900"
                            }`}
                          >
                            {formatCurrency(product.price)}
                          </p>
                          {product.comparePrice &&
                            product.comparePrice > product.price && (
                              <p
                                className={`text-sm line-through ${
                                  theme === "dark"
                                    ? "text-gray-400"
                                    : "text-gray-500"
                                }`}
                              >
                                {formatCurrency(product.comparePrice)}
                              </p>
                            )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p
                            className={`font-medium ${
                              product.stock === 0
                                ? theme === "dark"
                                  ? "text-red-400"
                                  : "text-red-600"
                                : product.stock < 10
                                ? theme === "dark"
                                  ? "text-yellow-400"
                                  : "text-yellow-600"
                                : theme === "dark"
                                ? "text-white"
                                : "text-gray-900"
                            }`}
                          >
                            {product.stock}
                          </p>
                          <p
                            className={`text-xs ${
                              theme === "dark"
                                ? "text-gray-400"
                                : "text-gray-500"
                            }`}
                          >
                            {product.stock === 0
                              ? "Tükendi"
                              : product.stock < 10
                              ? "Az kaldı"
                              : "Stokta"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={product.isActive ? "default" : "secondary"}
                          className={
                            product.isActive
                              ? ""
                              : `${
                                  theme === "dark"
                                    ? "bg-gray-600 text-gray-300"
                                    : "bg-gray-200 text-gray-700"
                                }`
                          }
                        >
                          {product.isActive ? "Aktif" : "Pasif"}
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
                              <Link href={`/products/${product.slug}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Görüntüle
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              asChild
                              className={`${
                                theme === "dark"
                                  ? "text-white hover:bg-gray-600"
                                  : "text-gray-900 hover:bg-gray-100"
                              }`}
                            >
                              <Link href={`/admin/products/${product.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Düzenle
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDelete(product.id)}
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
                  {products.length === 0 && !loading && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        <p
                          className={`${
                            theme === "dark" ? "text-gray-400" : "text-gray-500"
                          }`}
                        >
                          {filters.search
                            ? "Arama kriterinize uygun ürün bulunamadı."
                            : "Henüz ürün eklenmemiş."}
                        </p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between space-x-2 py-4">
                  <div
                    className={`text-sm ${
                      theme === "dark" ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    {pagination.total} üründen{" "}
                    {(pagination.page - 1) * pagination.limit + 1}-
                    {Math.min(
                      pagination.page * pagination.limit,
                      pagination.total
                    )}{" "}
                    arası gösteriliyor
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={!pagination.hasPrev}
                      className={`${
                        theme === "dark"
                          ? "border-gray-600 text-gray-300 hover:bg-gray-600 disabled:opacity-50"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                      }`}
                    >
                      Önceki
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.page + 1)}
                      disabled={!pagination.hasNext}
                      className={`${
                        theme === "dark"
                          ? "border-gray-600 text-gray-300 hover:bg-gray-600 disabled:opacity-50"
                          : "border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                      }`}
                    >
                      Sonraki
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
