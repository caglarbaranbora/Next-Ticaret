"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, ShoppingCart, Loader2, Heart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useFavoritesStore } from "@/store/favoritesStore";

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
  isActive: boolean;
  isFeatured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  viewCount: number;
  salesCount: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  const { toggleFavorite, isFavorite } = useFavoritesStore();

  const ITEMS_PER_PAGE = 30;

  useEffect(() => {
    fetchProducts(1, true);
  }, []);

  const fetchProducts = async (page: number = 1, reset: boolean = false) => {
    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const params = new URLSearchParams();
      params.set("page", page.toString());
      params.set("limit", ITEMS_PER_PAGE.toString());
      params.set("sortBy", "createdAt");
      params.set("sortOrder", "desc");

      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();

        if (reset) {
          setProducts(data.products || []);
          setAllProducts(data.products || []);
        } else {
          const newProducts = data.products || [];
          setProducts((prev) => [...prev, ...newProducts]);
          setAllProducts((prev) => [...prev, ...newProducts]);
        }

        setPagination(data.pagination);
        setCurrentPage(page);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const loadMoreProducts = () => {
    if (pagination?.hasNext && !loadingMore) {
      fetchProducts(currentPage + 1, false);
    }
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

  // Arama filtreleme (sadece yüklenmiş ürünler içinde)
  const filteredProducts = allProducts.filter((product) =>
    product.title.toLowerCase().includes(search.toLowerCase())
  );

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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Ürünlerimiz</h1>
          <p className="text-lg text-gray-600">En kaliteli ürünleri keşfedin</p>
          {pagination && (
            <p className="text-sm text-gray-500 mt-2">
              Toplam {pagination.total} ürün • {products.length} ürün yüklendi
            </p>
          )}
        </div>

        {/* Search & Filters */}
        <div className="mb-8">
          <div className="flex gap-4 items-center">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Ürün ara..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              Filtreler
            </Button>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="aspect-square bg-gray-200 rounded-t-lg"></div>
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="h-6 bg-gray-200 rounded"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <Card
                  key={product.id}
                  className="group hover:shadow-lg transition-shadow duration-200"
                >
                  <Link href={`/products/${product.slug}`}>
                    <div className="aspect-square relative bg-gray-100 rounded-t-lg overflow-hidden">
                      {product.images.length > 0 ? (
                        <Image
                          src={product.images[0]}
                          alt={product.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-200"
                        />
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

                      {/* Favorite Button */}
                      <Button
                        size="sm"
                        variant="outline"
                        className="absolute top-2 right-2 h-8 w-8 p-0 bg-white/90 hover:bg-white"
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
                  </Link>

                  <CardContent className="p-4">
                    <Link href={`/products/${product.slug}`}>
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 hover:text-blue-600 transition-colors">
                        {product.title}
                      </h3>
                    </Link>

                    <p className="text-sm text-gray-600 mb-2">
                      {product.category.name}
                    </p>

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
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm text-gray-500">
                        {product.stock > 0
                          ? `${product.stock} adet`
                          : "Stokta yok"}
                      </span>
                      <span className="text-sm text-gray-500">
                        {product.viewCount} görüntüleme
                      </span>
                    </div>

                    <Button
                      className="w-full mt-3"
                      disabled={product.stock === 0}
                      asChild
                    >
                      <Link href={`/products/${product.slug}`}>
                        {product.stock === 0 ? "Stokta Yok" : "İncele"}
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Load More Button */}
            {!search && pagination?.hasNext && (
              <div className="flex justify-center mt-12">
                <Button
                  onClick={loadMoreProducts}
                  disabled={loadingMore}
                  size="lg"
                  className="min-w-48"
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Yükleniyor...
                    </>
                  ) : (
                    `Daha Fazla Ürün (${
                      pagination.total - products.length
                    } kaldı)`
                  )}
                </Button>
              </div>
            )}

            {/* When searching, show load more info */}
            {search && (
              <div className="text-center mt-8">
                <p className="text-sm text-gray-500">
                  Arama sonuçları yüklenmiş {products.length} ürün içinden
                  gösteriliyor.
                  {pagination?.hasNext && (
                    <>
                      {" "}
                      Daha fazla ürün görmek için aramayı temizleyin ve "Daha
                      Fazla Ürün" butonunu kullanın.
                    </>
                  )}
                </p>
              </div>
            )}
          </>
        )}

        {!loading && filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <ShoppingCart className="mx-auto h-24 w-24 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {search ? "Arama sonucu bulunamadı" : "Ürün bulunamadı"}
            </h3>
            <p className="text-gray-600">
              {search
                ? "Arama kriterlerinize uygun ürün bulunmuyor."
                : "Henüz hiç ürün eklenmemiş."}
            </p>
            {search && (
              <Button
                variant="outline"
                onClick={() => setSearch("")}
                className="mt-4"
              >
                Aramayı Temizle
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
