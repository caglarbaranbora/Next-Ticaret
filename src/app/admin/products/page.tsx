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
        // Başarılı silme mesajı
        toast.success(responseData.message || "Ürün başarıyla silindi", {
          description: responseData.imagesDeletion
            ? `${responseData.imagesDeletion.totalImages} fotoğraftan ${responseData.imagesDeletion.deletedFromS3} tanesi S3'ten silindi`
            : undefined,
        });

        // Eğer bazı fotoğraflar silinemezse uyarı göster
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
        // Spesifik hata mesajları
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
    switch (tag) {
      case "NEW":
        return "bg-blue-100 text-blue-800";
      case "SALE":
        return "bg-red-100 text-red-800";
      case "FEATURED":
        return "bg-purple-100 text-purple-800";
      case "LIMITED":
        return "bg-orange-100 text-orange-800";
      case "BESTSELLER":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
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
          <h1 className="text-3xl font-bold text-gray-900">Ürünler</h1>
          <p className="text-gray-600">Mağazanızdaki ürünleri yönetin</p>
        </div>
        <Button asChild>
          <Link href="/admin/products/new">
            <Plus className="mr-2 h-4 w-4" />
            Yeni Ürün
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filtreler</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <Input
                  placeholder="Ürün ara..."
                  value={filters.search}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              Filtreler
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Ürün Listesi ({pagination.total} ürün)</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Görsel</TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("title")}
                        className="h-auto p-0 font-semibold"
                      >
                        Ürün Adı
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        onClick={() => handleSort("price")}
                        className="h-auto p-0 font-semibold"
                      >
                        Fiyat
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>Stok</TableHead>
                    <TableHead>Durum</TableHead>
                    <TableHead>Etiketler</TableHead>
                    <TableHead>İstatistikler</TableHead>
                    <TableHead className="text-right">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        <div className="w-16 h-16 relative rounded-lg overflow-hidden bg-gray-100">
                          {product.images && product.images.length > 0 ? (
                            <Image
                              src={product.images[0]}
                              alt={product.title}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <Package className="h-6 w-6" />
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{product.title}</p>
                          <p className="text-sm text-gray-500">
                            SKU: {product.sku || "Yok"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{product.category.name}</TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {formatCurrency(product.price)}
                          </p>
                          {product.comparePrice &&
                            product.comparePrice > product.price && (
                              <p className="text-sm text-gray-500 line-through">
                                {formatCurrency(product.comparePrice)}
                              </p>
                            )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            product.stock > 10
                              ? "default"
                              : product.stock > 0
                              ? "secondary"
                              : "destructive"
                          }
                        >
                          {product.stock} adet
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={product.isActive ? "default" : "secondary"}
                          >
                            {product.isActive ? "Aktif" : "Pasif"}
                          </Badge>
                          {product.isFeatured && (
                            <Badge
                              variant="outline"
                              className="text-purple-600 border-purple-200"
                            >
                              Öne Çıkan
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {product.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="secondary"
                              className={getTagColor(tag as TagType)}
                            >
                              {getTagText(tag as TagType)}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <p>👁️ {product.viewCount} görüntüleme</p>
                          <p>📦 {product.salesCount} satış</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/products/${product.slug}`}>
                                <Eye className="mr-2 h-4 w-4" />
                                Görüntüle
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/admin/products/${product.id}/edit`}>
                                <Edit className="mr-2 h-4 w-4" />
                                Düzenle
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => handleDelete(product.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Sil
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-gray-500">
                    {(pagination.page - 1) * pagination.limit + 1} -{" "}
                    {Math.min(
                      pagination.page * pagination.limit,
                      pagination.total
                    )}{" "}
                    / {pagination.total} ürün
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!pagination.hasPrev}
                      onClick={() => handlePageChange(pagination.page - 1)}
                    >
                      Önceki
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!pagination.hasNext}
                      onClick={() => handlePageChange(pagination.page + 1)}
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
