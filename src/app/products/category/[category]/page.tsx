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
import { ShoppingCart, Star, Grid, List, Heart } from "lucide-react";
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

  const { toggleFavorite, isFavorite } = useFavoritesStore();
  const { addItem } = useCartStore();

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

        // Get category info from first product or fetch separately
        if (data.products && data.products.length > 0) {
          setCategory(data.products[0].category);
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
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch category products:", error);
    } finally {
      setLoading(false);
    }
  }, [categorySlug, sortBy]);

  useEffect(() => {
    if (categorySlug) {
      fetchCategoryProducts();
    }
  }, [categorySlug, fetchCategoryProducts]);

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
          <p className="text-gray-600 mt-1">{products.length} ürün bulundu</p>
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
        {products.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingCart className="mx-auto h-24 w-24 text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Bu kategoride ürün bulunamadı
            </h2>
            <p className="text-gray-600 mb-8">
              Diğer kategorilere göz atabilirsiniz
            </p>
            <Button asChild>
              <Link href="/products">Tüm Ürünler</Link>
            </Button>
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                : "space-y-4"
            }
          >
            {products.map((product) => (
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

                      {/* Quick Actions - hover durumunda görünecek */}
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
                            <Star key={i} className="h-4 w-4 fill-current" />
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
      </div>
    </div>
  );
}
