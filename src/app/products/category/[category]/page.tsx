"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ShoppingCart, Star, Grid, List, Heart, Filter, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useFavoritesStore } from "@/store/favoritesStore";
import { useCartStore } from "@/store/cartStore";
import { toast } from "sonner";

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
  averageRating: number;
  reviewCount: number;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export default function CategoryPage() {
  const params = useParams();
  const categorySlug = params.category as string;

  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("newest");

  // Filtreleme state'leri
  const [filters, setFilters] = useState({
    gender: "all", // all, erkek, kadin
    priceRange: "all", // all, 0-100, 100-300, 300-500, 500+
    brand: "all", // all, specific brand
  });
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const { toggleFavorite, isFavorite } = useFavoritesStore();
  const { addItem } = useCartStore();

  // Markaları çıkarma fonksiyonu
  const extractBrands = useCallback((products: Product[]) => {
    const brands = new Set<string>();
    products.forEach((product) => {
      // Ürün açıklamasından marka çıkarma (basit regex)
      const description = product.description;
      const brandMatch = description.match(/(\w+)\s+markalı/);
      if (brandMatch) {
        brands.add(brandMatch[1]);
      }
    });
    setAvailableBrands(Array.from(brands).sort());
  }, []);

  // Filtreleme fonksiyonu
  const applyFilters = useCallback(() => {
    let filtered = [...products];

    // Cinsiyet filtresi
    if (filters.gender !== "all") {
      filtered = filtered.filter((product) => {
        const categoryName = product.category.name.toLowerCase();
        if (filters.gender === "erkek") {
          return categoryName.includes("erkek");
        } else if (filters.gender === "kadin") {
          return categoryName.includes("kadın");
        }
        return true;
      });
    }

    // Fiyat aralığı filtresi
    if (filters.priceRange !== "all") {
      filtered = filtered.filter((product) => {
        const price = product.price;
        switch (filters.priceRange) {
          case "0-100":
            return price <= 100;
          case "100-300":
            return price > 100 && price <= 300;
          case "300-500":
            return price > 300 && price <= 500;
          case "500+":
            return price > 500;
          default:
            return true;
        }
      });
    }

    // Marka filtresi
    if (filters.brand !== "all") {
      filtered = filtered.filter((product) => {
        // Ürün açıklamasından marka çıkarma (basit yaklaşım)
        const description = product.description.toLowerCase();
        return description.includes(filters.brand.toLowerCase());
      });
    }

    setFilteredProducts(filtered);
  }, [products, filters]);

  // Karışık kategori kontrolü (hem erkek hem kadın ürünleri var mı?)
  const hasMixedGenderProducts = useCallback(() => {
    const hasErkek = products.some((product) =>
      product.category.name.toLowerCase().includes("erkek")
    );
    const hasKadin = products.some((product) =>
      product.category.name.toLowerCase().includes("kadın")
    );
    return hasErkek && hasKadin;
  }, [products]);

  const fetchCategoryProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.set("category", categorySlug);
      params.set("sortBy", sortBy);

      const response = await fetch(`/api/search?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
        extractBrands(data.products || []);

        // Özel kategoriler için başlık belirleme
        const specialCategories: {
          [key: string]: { name: string; description: string };
        } = {
          tisort: {
            name: "T-Shirt",
            description: "Kadın ve erkek tişört koleksiyonu",
          },
          "t-shirt": {
            name: "T-Shirt",
            description: "Kadın ve erkek tişört koleksiyonu",
          },
          pantolon: {
            name: "Pantolon",
            description: "Kadın ve erkek pantolon koleksiyonu",
          },
          ayakkabi: {
            name: "Ayakkabı",
            description: "Kadın ve erkek ayakkabı koleksiyonu",
          },
          gomlek: {
            name: "Gömlek",
            description: "Kadın ve erkek gömlek koleksiyonu",
          },
          elbise: {
            name: "Elbise",
            description: "Kadın elbise koleksiyonu",
          },
          aksesuar: {
            name: "Aksesuar",
            description: "Kadın ve erkek aksesuar koleksiyonu",
          },
        };

        // Özel kategori mi kontrol et
        if (specialCategories[categorySlug]) {
          setCategory({
            id: categorySlug,
            name: specialCategories[categorySlug].name,
            slug: categorySlug,
            description: specialCategories[categorySlug].description,
          });
        } else {
          // Normal kategori işlemi
          if (data.products && data.products.length > 0) {
            // Ana kategori için ürünlerin kategorisinden çıkarım yap
            if (
              categorySlug === "kadin-giyim" ||
              categorySlug === "erkek-giyim"
            ) {
              setCategory({
                id: categorySlug,
                name:
                  categorySlug === "kadin-giyim"
                    ? "Kadın Giyim"
                    : "Erkek Giyim",
                slug: categorySlug,
                description: `${
                  categorySlug === "kadin-giyim" ? "Kadın" : "Erkek"
                } giyim ürünleri`,
              });
            } else {
              // İlk ürünün kategorisini kullan (alt kategoriler için)
              setCategory(data.products[0].category);
            }
          } else {
            // Kategori bilgisini ayrıca çek
            try {
              const categoryResponse = await fetch(
                `/api/categories/by-slug/${categorySlug}`
              );
              if (categoryResponse.ok) {
                const categoryData = await categoryResponse.json();
                setCategory(categoryData.category);
              }
            } catch (err) {
              console.log("Could not fetch category info:", err);
              // Fallback: slug'dan başlık oluştur
              setCategory({
                id: categorySlug,
                name: categorySlug
                  .split("-")
                  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" "),
                slug: categorySlug,
              });
            }
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch category products:", error);
    } finally {
      setLoading(false);
    }
  }, [categorySlug, sortBy, extractBrands]);

  useEffect(() => {
    if (categorySlug) {
      fetchCategoryProducts();
    }
  }, [categorySlug, fetchCategoryProducts]);

  // Filtreleri uygula
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // Karışık kategori değilse cinsiyet filtresini otomatik ayarla
  useEffect(() => {
    if (products.length > 0 && !hasMixedGenderProducts()) {
      const hasErkek = products.some((product) =>
        product.category.name.toLowerCase().includes("erkek")
      );
      const hasKadin = products.some((product) =>
        product.category.name.toLowerCase().includes("kadın")
      );

      if (hasErkek && filters.gender === "all") {
        setFilters((prev) => ({ ...prev, gender: "erkek" }));
      } else if (hasKadin && filters.gender === "all") {
        setFilters((prev) => ({ ...prev, gender: "kadin" }));
      }
    }
  }, [products, hasMixedGenderProducts, filters.gender]);

  // Filtreleri sıfırlama fonksiyonu
  const resetFilters = () => {
    setFilters({
      gender: hasMixedGenderProducts() ? "all" : filters.gender, // Karışık kategori değilse cinsiyet filtresini korur
      priceRange: "all",
      brand: "all",
    });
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

  const handleToggleFavorite = (product: Product) => {
    toggleFavorite({
      id: product.id,
      title: product.title,
      slug: product.slug,
      price: product.price,
      comparePrice: product.comparePrice,
      image: product.images?.[0],
      category: product.category.name,
      stock: product.stock,
      addedAt: new Date(),
    });
  };

  const addToCart = (product: Product) => {
    try {
      addItem(
        {
          id: `${product.id}-default`,
          productId: product.id,
          title: product.title,
          slug: product.slug,
          price: product.price,
          comparePrice: product.comparePrice,
          image: product.images?.[0],
          stock: product.stock,
          sku: undefined,
        },
        1
      );

      toast.success("Ürün sepete eklendi!");
    } catch (error) {
      console.error("Add to cart error:", error);
    }
  };

  // Aktif filtre sayısını hesapla (cinsiyet filtresi karışık kategorilerde sayılır)
  const activeFiltersCount = Object.entries(filters).filter(([key, value]) => {
    if (key === "gender" && !hasMixedGenderProducts()) {
      return false; // Karışık kategori değilse cinsiyet filtresini sayma
    }
    return value !== "all";
  }).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <nav className="flex mb-4" aria-label="Breadcrumb">
            <ol className="inline-flex items-center space-x-1 md:space-x-3">
              <li>
                <Link href="/" className="text-gray-500 hover:text-gray-700">
                  Anasayfa
                </Link>
              </li>
              <li>
                <span className="mx-2 text-gray-500">/</span>
                <Link
                  href="/products"
                  className="text-gray-500 hover:text-gray-700"
                >
                  Ürünler
                </Link>
              </li>
              <li>
                <span className="mx-2 text-gray-500">/</span>
                <span className="text-gray-900">
                  {category?.name || categorySlug}
                </span>
              </li>
            </ol>
          </nav>

          <h1 className="text-3xl font-bold text-gray-900">
            {category?.name || categorySlug}
          </h1>
          {category?.description && (
            <p className="text-gray-600 mt-2">{category.description}</p>
          )}
          <p className="text-gray-600 mt-1">
            {filteredProducts.length} / {products.length} ürün gösteriliyor
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              Filtreler
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>

            {activeFiltersCount > 0 && (
              <Button
                variant="ghost"
                onClick={resetFilters}
                className="text-sm"
              >
                <X className="h-4 w-4 mr-1" />
                Filtreleri Temizle
              </Button>
            )}
          </div>

          {showFilters && (
            <Card className="p-4 mb-6">
              <div
                className={`grid grid-cols-1 gap-4 ${
                  hasMixedGenderProducts() && availableBrands.length > 0
                    ? "md:grid-cols-3"
                    : hasMixedGenderProducts() || availableBrands.length > 0
                    ? "md:grid-cols-2"
                    : "md:grid-cols-1"
                }`}
              >
                {/* Cinsiyet Filtresi - Sadece karışık kategorilerde göster */}
                {hasMixedGenderProducts() && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cinsiyet
                    </label>
                    <Select
                      value={filters.gender}
                      onValueChange={(value) =>
                        setFilters({ ...filters, gender: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tümü</SelectItem>
                        <SelectItem value="erkek">Erkek</SelectItem>
                        <SelectItem value="kadin">Kadın</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Fiyat Aralığı Filtresi */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fiyat Aralığı
                  </label>
                  <Select
                    value={filters.priceRange}
                    onValueChange={(value) =>
                      setFilters({ ...filters, priceRange: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tüm Fiyatlar</SelectItem>
                      <SelectItem value="0-100">0₺ - 100₺</SelectItem>
                      <SelectItem value="100-300">100₺ - 300₺</SelectItem>
                      <SelectItem value="300-500">300₺ - 500₺</SelectItem>
                      <SelectItem value="500+">500₺+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Marka Filtresi */}
                {availableBrands.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Marka
                    </label>
                    <Select
                      value={filters.brand}
                      onValueChange={(value) =>
                        setFilters({ ...filters, brand: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Tüm Markalar</SelectItem>
                        {availableBrands.map((brand) => (
                          <SelectItem key={brand} value={brand}>
                            {brand}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-1 border rounded">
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

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">En Yeni</SelectItem>
              <SelectItem value="popular">En Popüler</SelectItem>
              <SelectItem value="bestseller">En Çok Satan</SelectItem>
              <SelectItem value="price">Fiyat (Düşük-Yüksek)</SelectItem>
              <SelectItem value="price-desc">Fiyat (Yüksek-Düşük)</SelectItem>
              <SelectItem value="name">İsim (A-Z)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Products */}
        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingCart className="mx-auto h-24 w-24 text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {products.length === 0
                ? "Bu kategoride ürün bulunamadı"
                : "Filtrelere uygun ürün bulunamadı"}
            </h2>
            <p className="text-gray-600 mb-8">
              {products.length === 0
                ? "Diğer kategorilere göz atabilirsiniz"
                : "Filtreleri değiştirerek tekrar deneyin"}
            </p>
            {products.length === 0 ? (
              <Button asChild>
                <Link href="/products">Tüm Ürünler</Link>
              </Button>
            ) : (
              <Button onClick={resetFilters}>Filtreleri Temizle</Button>
            )}
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                : "space-y-4"
            }
          >
            {filteredProducts.map((product) => (
              <Card
                key={product.id}
                className="group hover:shadow-lg transition-shadow"
              >
                <CardContent className={viewMode === "grid" ? "p-0" : "p-4"}>
                  <div className={viewMode === "grid" ? "" : "flex space-x-4"}>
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

                      {/* Quick Actions */}
                      <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-8 w-8 p-0 bg-white/90 hover:bg-white"
                          onClick={(e) => {
                            e.preventDefault();
                            addToCart(product);
                          }}
                          disabled={product.stock === 0}
                        >
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-8 w-8 p-0 bg-white/90 hover:bg-white"
                          onClick={(e) => {
                            e.preventDefault();
                            handleToggleFavorite(product);
                          }}
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              isFavorite(product.id)
                                ? "fill-red-500 text-red-500"
                                : ""
                            }`}
                          />
                        </Button>
                      </div>
                    </div>

                    {/* Product Info */}
                    <div className={viewMode === "grid" ? "p-4" : "flex-1"}>
                      <Link href={`/products/${product.slug}`}>
                        <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-2">
                          {product.title}
                        </h3>
                      </Link>

                      <p className="text-sm text-gray-600 mt-1">
                        {product.category.name}
                      </p>

                      {/* Rating */}
                      <div className="flex items-center mt-2">
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < Math.floor(product.averageRating)
                                  ? "text-yellow-400 fill-current"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600 ml-1">
                          ({product.reviewCount})
                        </span>
                      </div>

                      {/* Price */}
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-bold text-gray-900">
                            {formatCurrency(product.price)}
                          </span>
                          {product.comparePrice && (
                            <span className="text-sm text-gray-500 line-through">
                              {formatCurrency(product.comparePrice)}
                            </span>
                          )}
                        </div>

                        {viewMode === "list" && (
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              onClick={() => addToCart(product)}
                              disabled={product.stock === 0}
                            >
                              <ShoppingCart className="h-4 w-4 mr-1" />
                              Sepete Ekle
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Stock Status */}
                      {product.stock === 0 && (
                        <Badge variant="destructive" className="mt-2">
                          Stokta Yok
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
