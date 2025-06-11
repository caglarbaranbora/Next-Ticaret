"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Star,
  Grid3X3,
  List,
  Filter,
  X,
  ChevronDown,
  ChevronRight,
  Heart,
  ShoppingCart,
  Package,
} from "lucide-react";
import Link from "next/link";

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  tags: string[];
  isFeatured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  viewCount: number;
  salesCount: number;
  averageRating: number;
  reviewCount: number;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  productCount: number;
}

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedRatings, setSelectedRatings] = useState<number[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [
    searchParams,
    sortBy,
    selectedCategories,
    selectedRatings,
    priceRange,
    currentPage,
  ]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      params.set("page", currentPage.toString());
      params.set("limit", itemsPerPage.toString());
      params.set("sort", sortBy);
      params.set("minPrice", priceRange[0].toString());
      params.set("maxPrice", priceRange[1].toString());

      if (selectedCategories.length > 0) {
        params.set("categories", selectedCategories.join(","));
      }

      if (selectedRatings.length > 0) {
        params.set("ratings", selectedRatings.join(","));
      }

      // Search params from URL
      const search = searchParams.get("search");
      const category = searchParams.get("category");
      if (search) params.set("search", search);
      if (category) params.set("category", category);

      const response = await fetch(`/api/products?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
        setTotalProducts(data.total || 0);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        // Kıyafet kategorilerine özel filtreleme
        const clothingCategories =
          data.categories?.filter((cat: Category) =>
            [
              "kadin-giyim",
              "erkek-giyim",
              "elbise",
              "t-shirt",
              "pantolon",
              "gomlek",
              "ayakkabi",
              "aksesuar",
            ].includes(cat.slug)
          ) || [];
        setCategories(clothingCategories);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    if (checked) {
      setSelectedCategories((prev) => [...prev, categoryId]);
    } else {
      setSelectedCategories((prev) => prev.filter((id) => id !== categoryId));
    }
    setCurrentPage(1); // Reset to first page
  };

  const handleRatingChange = (rating: number, checked: boolean) => {
    if (checked) {
      setSelectedRatings((prev) => [...prev, rating]);
    } else {
      setSelectedRatings((prev) => prev.filter((r) => r !== rating));
    }
    setCurrentPage(1); // Reset to first page
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedRatings([]);
    setPriceRange([0, 5000]);
    setCurrentPage(1);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const getTagText = (tag: string) => {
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

  const getTagColor = (tag: string) => {
    switch (tag) {
      case "NEW":
        return "bg-green-500";
      case "SALE":
        return "bg-red-500";
      case "FEATURED":
        return "bg-blue-600";
      case "LIMITED":
        return "bg-purple-500";
      case "BESTSELLER":
        return "bg-blue-500";
      default:
        return "bg-gray-500";
    }
  };

  const totalPages = Math.ceil(totalProducts / itemsPerPage);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Breadcrumb */}
      <div className="bg-white dark:bg-gray-800 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center text-sm text-gray-600 dark:text-gray-400">
            <Link
              href="/"
              className="hover:text-blue-600 dark:hover:text-blue-400"
            >
              Ana Sayfa
            </Link>
            <ChevronRight className="h-4 w-4 mx-2" />
            <span className="text-gray-900 dark:text-white">Ürünler</span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Kıyafet & Aksesuar
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {totalProducts} ürün bulundu
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* View Mode Toggle */}
            <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className={
                  viewMode === "grid" ? "bg-blue-600 hover:bg-blue-700" : ""
                }
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className={
                  viewMode === "list" ? "bg-blue-600 hover:bg-blue-700" : ""
                }
              >
                <List className="h-4 w-4" />
              </Button>
            </div>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sıralama" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Öne Çıkanlar</SelectItem>
                <SelectItem value="price_asc">
                  Fiyat (Düşük → Yüksek)
                </SelectItem>
                <SelectItem value="price_desc">
                  Fiyat (Yüksek → Düşük)
                </SelectItem>
                <SelectItem value="name_asc">İsim (A → Z)</SelectItem>
                <SelectItem value="name_desc">İsim (Z → A)</SelectItem>
                <SelectItem value="newest">En Yeniler</SelectItem>
                <SelectItem value="bestseller">En Çok Satanlar</SelectItem>
              </SelectContent>
            </Select>

            {/* Mobile Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="md:hidden"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filtreler
            </Button>
          </div>
        </div>

        <div className="flex gap-6">
          {/* Sidebar Filters */}
          <div
            className={`md:w-64 md:block ${
              showFilters ? "block" : "hidden"
            } md:relative absolute top-0 left-0 right-0 z-10 bg-white dark:bg-gray-800 md:bg-transparent md:dark:bg-transparent p-4 md:p-0 border-r md:border-0 border-gray-200 dark:border-gray-700`}
          >
            <div className="flex items-center justify-between mb-4 md:hidden">
              <h3 className="font-semibold">Filtreler</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFilters(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-6">
              {/* Price Range */}
              <div>
                <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">
                  Fiyat Aralığı
                </h3>
                <div className="space-y-3">
                  <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    max={5000}
                    step={50}
                    className="w-full"
                  />
                  <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                    <span>{formatCurrency(priceRange[0])}</span>
                    <span>{formatCurrency(priceRange[1])}</span>
                  </div>
                </div>
              </div>

              {/* Categories */}
              <div>
                <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">
                  Kategori
                </h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {categories.map((category) => (
                    <div
                      key={category.id}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={category.id}
                        checked={selectedCategories.includes(category.id)}
                        onCheckedChange={(checked) =>
                          handleCategoryChange(category.id, checked as boolean)
                        }
                      />
                      <label
                        htmlFor={category.id}
                        className="text-sm text-gray-700 dark:text-gray-300 cursor-pointer flex-1"
                      >
                        {category.name} ({category.productCount})
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ratings */}
              <div>
                <h3 className="font-semibold mb-3 text-gray-900 dark:text-white">
                  Değerlendirme
                </h3>
                <div className="space-y-2">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <div key={rating} className="flex items-center space-x-2">
                      <Checkbox
                        id={`rating-${rating}`}
                        checked={selectedRatings.includes(rating)}
                        onCheckedChange={(checked) =>
                          handleRatingChange(rating, checked as boolean)
                        }
                      />
                      <label
                        htmlFor={`rating-${rating}`}
                        className="flex items-center cursor-pointer"
                      >
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3 w-3 ${
                                i < rating
                                  ? "text-yellow-400 fill-current"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                          ve üzeri
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              {(selectedCategories.length > 0 ||
                selectedRatings.length > 0 ||
                priceRange[0] > 0 ||
                priceRange[1] < 5000) && (
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="w-full text-blue-600 border-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:border-blue-400 dark:hover:bg-blue-900/10"
                >
                  <X className="h-4 w-4 mr-2" />
                  Filtreleri Temizle
                </Button>
              )}
            </div>
          </div>

          {/* Products Grid/List */}
          <div className="flex-1">
            {loading ? (
              <div
                className={`grid gap-6 ${
                  viewMode === "grid"
                    ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    : "grid-cols-1"
                }`}
              >
                {[...Array(8)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                      <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 dark:text-gray-600 mb-4">
                  <Package className="h-12 w-12 mx-auto" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Ürün bulunamadı
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Arama kriterlerinize uygun ürün bulunamadı. Filtreleri
                  değiştirmeyi deneyin.
                </p>
                <Button
                  onClick={clearFilters}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Filtreleri Temizle
                </Button>
              </div>
            ) : (
              <>
                <div
                  className={`grid gap-6 ${
                    viewMode === "grid"
                      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                      : "grid-cols-1"
                  }`}
                >
                  {products.map((product) => (
                    <Card
                      key={product.id}
                      className={`group hover:shadow-lg transition-shadow relative ${
                        viewMode === "list" ? "flex" : ""
                      }`}
                    >
                      <div
                        className={`relative ${
                          viewMode === "list" ? "w-48" : ""
                        }`}
                      >
                        <Link href={`/products/${product.slug}`}>
                          <img
                            src={
                              product.images?.[0] || "/placeholder-image.jpg"
                            }
                            alt={product.title}
                            className={`object-cover rounded-t-lg ${
                              viewMode === "list"
                                ? "w-full h-48 rounded-l-lg rounded-tr-none"
                                : "w-full h-48"
                            }`}
                          />
                        </Link>

                        {product.tags.length > 0 && (
                          <Badge
                            className={`absolute top-2 left-2 ${getTagColor(
                              product.tags[0]
                            )} text-white`}
                          >
                            {getTagText(product.tags[0])}
                          </Badge>
                        )}

                        {product.comparePrice &&
                          product.comparePrice > product.price && (
                            <Badge className="absolute top-2 right-2 bg-red-500 text-white">
                              %
                              {Math.round(
                                ((product.comparePrice - product.price) /
                                  product.comparePrice) *
                                  100
                              )}{" "}
                              İndirim
                            </Badge>
                          )}

                        {/* Hover Actions - Sağ üst köşede */}
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            className="w-8 h-8 p-0 bg-white/90 hover:bg-white"
                          >
                            <Heart className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            className="w-8 h-8 p-0 bg-white/90 hover:bg-white"
                          >
                            <ShoppingCart className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      <CardContent
                        className={`p-4 ${viewMode === "list" ? "flex-1" : ""}`}
                      >
                        <Link href={`/products/${product.slug}`}>
                          <h3 className="font-medium text-sm mb-2 line-clamp-2 text-gray-900 dark:text-white hover:text-blue-600">
                            {product.title}
                          </h3>
                        </Link>

                        <div className="flex items-center gap-1 mb-2">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3 w-3 ${
                                  i < Math.round(product.averageRating)
                                    ? "text-yellow-400 fill-current"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">
                            ({product.reviewCount})
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                              {formatCurrency(product.price)}
                            </span>
                            {product.comparePrice &&
                              product.comparePrice > product.price && (
                                <span className="text-sm text-gray-500 line-through">
                                  {formatCurrency(product.comparePrice)}
                                </span>
                              )}
                          </div>
                          <div className="text-xs text-green-600">
                            Ücretsiz Kargo
                          </div>
                        </div>

                        {viewMode === "list" && (
                          <div className="mt-4">
                            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                              {product.category.name} kategorisindeki bu ürün en
                              çok tercih edilen ürünler arasında yer alıyor.
                            </p>
                            <div className="flex gap-2 mt-3">
                              <Button
                                size="sm"
                                className="bg-blue-600 hover:bg-blue-700"
                              >
                                <ShoppingCart className="h-4 w-4 mr-1" />
                                Sepete Ekle
                              </Button>
                              <Button size="sm" variant="outline">
                                <Heart className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-8">
                    <Button
                      variant="outline"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={currentPage === 1}
                    >
                      Önceki
                    </Button>

                    {[...Array(Math.min(5, totalPages))].map((_, i) => {
                      const pageNum = Math.max(
                        1,
                        Math.min(currentPage - 2 + i, totalPages - 4 + i)
                      );
                      return (
                        <Button
                          key={pageNum}
                          variant={
                            currentPage === pageNum ? "default" : "outline"
                          }
                          onClick={() => setCurrentPage(pageNum)}
                          className={
                            currentPage === pageNum
                              ? "bg-blue-600 hover:bg-blue-700"
                              : ""
                          }
                        >
                          {pageNum}
                        </Button>
                      );
                    })}

                    <Button
                      variant="outline"
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                      }
                      disabled={currentPage === totalPages}
                    >
                      Sonraki
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
