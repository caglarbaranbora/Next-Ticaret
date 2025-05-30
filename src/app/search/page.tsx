"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Search, Filter, Grid, List, Star, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number;
  stock: number;
  images: string[];
  tags: string[];
  category: {
    id: string;
    name: string;
    slug: string;
  };
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface SearchFilters {
  query: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock: boolean;
  tags: string[];
  sortBy: string;
  sortOrder: string;
}

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [pagination, setPagination] = useState({
    current: 1,
    total: 1,
    hasNext: false,
    hasPrev: false,
    count: 0,
  });

  const [filters, setFilters] = useState<SearchFilters>({
    query: searchParams.get("q") || "",
    category: searchParams.get("category") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    inStock: searchParams.get("inStock") === "true",
    tags: searchParams.get("tags")?.split(",").filter(Boolean) || [],
    sortBy: searchParams.get("sortBy") || "newest",
    sortOrder: searchParams.get("sortOrder") || "desc",
  });

  useEffect(() => {
    fetchCategories();
    fetchAvailableTags();
  }, []);

  useEffect(() => {
    const newFilters = {
      query: searchParams.get("q") || "",
      category: searchParams.get("category") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      inStock: searchParams.get("inStock") === "true",
      tags: searchParams.get("tags")?.split(",").filter(Boolean) || [],
      sortBy: searchParams.get("sortBy") || "newest",
      sortOrder: searchParams.get("sortOrder") || "desc",
    };
    setFilters(newFilters);
    fetchProducts(newFilters);
  }, [searchParams]);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const fetchAvailableTags = async () => {
    // Get unique tags from products (you might want to create a dedicated API for this)
    setAvailableTags(["NEW", "SALE", "FEATURED", "LIMITED", "BESTSELLER"]);
  };

  const fetchProducts = async (searchFilters: SearchFilters) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      if (searchFilters.query) params.set("q", searchFilters.query);
      if (searchFilters.category)
        params.set("category", searchFilters.category);
      if (searchFilters.minPrice)
        params.set("minPrice", searchFilters.minPrice);
      if (searchFilters.maxPrice)
        params.set("maxPrice", searchFilters.maxPrice);
      if (searchFilters.inStock) params.set("inStock", "true");
      if (searchFilters.tags.length > 0)
        params.set("tags", searchFilters.tags.join(","));
      params.set("sortBy", searchFilters.sortBy);
      params.set("sortOrder", searchFilters.sortOrder);

      const response = await fetch(`/api/search?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateFilters = (newFilters: Partial<SearchFilters>) => {
    const updatedFilters = { ...filters, ...newFilters };
    const params = new URLSearchParams();

    if (updatedFilters.query) params.set("q", updatedFilters.query);
    if (updatedFilters.category)
      params.set("category", updatedFilters.category);
    if (updatedFilters.minPrice)
      params.set("minPrice", updatedFilters.minPrice);
    if (updatedFilters.maxPrice)
      params.set("maxPrice", updatedFilters.maxPrice);
    if (updatedFilters.inStock) params.set("inStock", "true");
    if (updatedFilters.tags.length > 0)
      params.set("tags", updatedFilters.tags.join(","));
    params.set("sortBy", updatedFilters.sortBy);
    params.set("sortOrder", updatedFilters.sortOrder);

    router.push(`/search?${params.toString()}`);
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

  const clearFilters = () => {
    router.push("/search");
  };

  const activeFiltersCount =
    (filters.category ? 1 : 0) +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    (filters.inStock ? 1 : 0) +
    filters.tags.length;

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Category Filter */}
      <div>
        <Label className="text-sm font-medium">Kategori</Label>
        <Select
          value={filters.category}
          onValueChange={(value) =>
            updateFilters({ category: value === "all" ? "" : value })
          }
        >
          <SelectTrigger className="mt-2">
            <SelectValue placeholder="Tüm kategoriler" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tüm kategoriler</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.slug}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Price Range Filter */}
      <div>
        <Label className="text-sm font-medium">Fiyat Aralığı</Label>
        <div className="grid grid-cols-2 gap-2 mt-2">
          <Input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => updateFilters({ minPrice: e.target.value })}
          />
          <Input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => updateFilters({ maxPrice: e.target.value })}
          />
        </div>
      </div>

      {/* Stock Filter */}
      <div className="flex items-center space-x-2">
        <Checkbox
          id="inStock"
          checked={filters.inStock}
          onCheckedChange={(checked) =>
            updateFilters({ inStock: checked as boolean })
          }
        />
        <Label htmlFor="inStock" className="text-sm">
          Sadece stokta olanlar
        </Label>
      </div>

      {/* Tags Filter */}
      <div>
        <Label className="text-sm font-medium">Etiketler</Label>
        <div className="space-y-2 mt-2">
          {availableTags.map((tag) => (
            <div key={tag} className="flex items-center space-x-2">
              <Checkbox
                id={tag}
                checked={filters.tags.includes(tag)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    updateFilters({ tags: [...filters.tags, tag] });
                  } else {
                    updateFilters({
                      tags: filters.tags.filter((t) => t !== tag),
                    });
                  }
                }}
              />
              <Label htmlFor={tag} className="text-sm">
                {getTagText(tag)}
              </Label>
            </div>
          ))}
        </div>
      </div>

      {/* Clear Filters */}
      {activeFiltersCount > 0 && (
        <Button variant="outline" onClick={clearFilters} className="w-full">
          Filtreleri Temizle ({activeFiltersCount})
        </Button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {filters.query
              ? `"${filters.query}" için arama sonuçları`
              : "Ürün Arama"}
          </h1>
          <p className="text-gray-600">{pagination.count} ürün bulundu</p>
        </div>

        {/* Active Filters */}
        {activeFiltersCount > 0 && (
          <div className="mb-6">
            <div className="flex items-center space-x-2 flex-wrap gap-2">
              <span className="text-sm font-medium">Aktif filtreler:</span>
              {filters.category && (
                <Badge
                  variant="secondary"
                  className="flex items-center space-x-1"
                >
                  <span>
                    {categories.find((c) => c.slug === filters.category)?.name}
                  </span>
                  <button
                    onClick={() => updateFilters({ category: "" })}
                    className="ml-1 text-gray-500 hover:text-gray-700"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <Badge
                  variant="secondary"
                  className="flex items-center space-x-1"
                >
                  <span>
                    {filters.minPrice && filters.maxPrice
                      ? `${filters.minPrice}₺ - ${filters.maxPrice}₺`
                      : filters.minPrice
                      ? `${filters.minPrice}₺+`
                      : `${filters.maxPrice}₺'ye kadar`}
                  </span>
                  <button
                    onClick={() =>
                      updateFilters({ minPrice: "", maxPrice: "" })
                    }
                    className="ml-1 text-gray-500 hover:text-gray-700"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {filters.inStock && (
                <Badge
                  variant="secondary"
                  className="flex items-center space-x-1"
                >
                  <span>Stokta var</span>
                  <button
                    onClick={() => updateFilters({ inStock: false })}
                    className="ml-1 text-gray-500 hover:text-gray-700"
                  >
                    ×
                  </button>
                </Badge>
              )}
              {filters.tags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="flex items-center space-x-1"
                >
                  <span>{getTagText(tag)}</span>
                  <button
                    onClick={() =>
                      updateFilters({
                        tags: filters.tags.filter((t) => t !== tag),
                      })
                    }
                    className="ml-1 text-gray-500 hover:text-gray-700"
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Desktop Filters */}
          <div className="hidden lg:block">
            <Card>
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center">
                  <Filter className="mr-2 h-5 w-5" />
                  Filtreler
                </h2>
                <FilterContent />
              </CardContent>
            </Card>
          </div>

          {/* Products */}
          <div className="lg:col-span-3">
            {/* Mobile Filter & Sort Controls */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-2">
                {/* Mobile Filter Button */}
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm" className="lg:hidden">
                      <Filter className="mr-2 h-4 w-4" />
                      Filtreler{" "}
                      {activeFiltersCount > 0 && `(${activeFiltersCount})`}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-80">
                    <SheetHeader>
                      <SheetTitle>Filtreler</SheetTitle>
                      <SheetDescription>
                        Arama sonuçlarınızı daraltın
                      </SheetDescription>
                    </SheetHeader>
                    <div className="mt-6">
                      <FilterContent />
                    </div>
                  </SheetContent>
                </Sheet>

                {/* View Mode */}
                <div className="hidden sm:flex items-center space-x-1 border rounded">
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Sort */}
              <Select
                value={filters.sortBy}
                onValueChange={(value) => updateFilters({ sortBy: value })}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">En Yeni</SelectItem>
                  <SelectItem value="popular">En Popüler</SelectItem>
                  <SelectItem value="bestseller">En Çok Satan</SelectItem>
                  <SelectItem value="price">Fiyat (Düşük-Yüksek)</SelectItem>
                  <SelectItem value="price-desc">
                    Fiyat (Yüksek-Düşük)
                  </SelectItem>
                  <SelectItem value="name">İsim (A-Z)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Loading */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-lg shadow-sm p-4 animate-pulse"
                  >
                    <div className="w-full h-48 bg-gray-200 rounded mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              /* No Results */
              <div className="text-center py-12">
                <Search className="mx-auto h-24 w-24 text-gray-400 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Sonuç Bulunamadı
                </h2>
                <p className="text-gray-600 mb-8">
                  Arama kriterlerinizi değiştirmeyi deneyin
                </p>
                <Button onClick={clearFilters}>Filtreleri Temizle</Button>
              </div>
            ) : (
              /* Products Grid/List */
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                    : "space-y-4"
                }
              >
                {products.map((product) => (
                  <Card
                    key={product.id}
                    className="group hover:shadow-lg transition-shadow"
                  >
                    <CardContent
                      className={viewMode === "grid" ? "p-0" : "p-4"}
                    >
                      <div
                        className={viewMode === "grid" ? "" : "flex space-x-4"}
                      >
                        {/* Product Image */}
                        <div
                          className={`relative bg-gray-100 rounded-t-lg overflow-hidden ${
                            viewMode === "grid"
                              ? "aspect-square"
                              : "w-32 h-32 rounded"
                          }`}
                        >
                          {product.images?.[0] ? (
                            <Link href={`/products/${product.slug}`}>
                              <Image
                                src={product.images[0]}
                                alt={product.title}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform"
                              />
                            </Link>
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <ShoppingCart className="h-12 w-12" />
                            </div>
                          )}

                          {/* Tags */}
                          {product.tags.length > 0 && (
                            <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                              {product.tags.slice(0, 2).map((tag) => (
                                <Badge
                                  key={tag}
                                  variant="secondary"
                                  className="text-xs"
                                >
                                  {getTagText(tag)}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Product Info */}
                        <div className={viewMode === "grid" ? "p-4" : "flex-1"}>
                          <div className="mb-2">
                            <Link
                              href={`/products/${product.slug}`}
                              className="font-semibold text-gray-900 hover:text-blue-600 transition-colors"
                            >
                              {product.title}
                            </Link>
                            <p className="text-sm text-gray-600">
                              {product.category.name}
                            </p>
                          </div>

                          {viewMode === "list" && (
                            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                              {product.description}
                            </p>
                          )}

                          <div className="flex items-center space-x-2 mb-2">
                            <div className="flex text-yellow-400">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className="h-4 w-4 fill-current"
                                />
                              ))}
                            </div>
                            <span className="text-sm text-gray-600">(4.8)</span>
                          </div>

                          <div className="flex items-center justify-between">
                            <div>
                              <span className="text-lg font-bold text-gray-900">
                                {formatCurrency(product.price)}
                              </span>
                              {product.comparePrice &&
                                product.comparePrice > product.price && (
                                  <span className="text-sm text-gray-500 line-through ml-2">
                                    {formatCurrency(product.comparePrice)}
                                  </span>
                                )}
                            </div>
                            <div className="text-sm text-gray-600">
                              Stok: {product.stock}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Pagination */}
            {!loading && products.length > 0 && pagination.total > 1 && (
              <div className="flex items-center justify-center space-x-2 mt-8">
                <Button
                  variant="outline"
                  disabled={!pagination.hasPrev}
                  onClick={() => {
                    const params = new URLSearchParams(window.location.search);
                    params.set("page", String(pagination.current - 1));
                    router.push(`/search?${params.toString()}`);
                  }}
                >
                  Önceki
                </Button>
                <span className="text-sm text-gray-600">
                  Sayfa {pagination.current} / {pagination.total}
                </span>
                <Button
                  variant="outline"
                  disabled={!pagination.hasNext}
                  onClick={() => {
                    const params = new URLSearchParams(window.location.search);
                    params.set("page", String(pagination.current + 1));
                    router.push(`/search?${params.toString()}`);
                  }}
                >
                  Sonraki
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
