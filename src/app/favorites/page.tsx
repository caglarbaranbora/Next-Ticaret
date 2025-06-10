"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useFavoritesStore } from "@/store/favoritesStore";
import { useCartStore } from "@/store/cartStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  ShoppingCart,
  Trash2,
  Share2,
  Grid3X3,
  List,
  SortAsc,
} from "lucide-react";
import { toast } from "sonner";

export default function FavoritesPage() {
  const { items, removeItem, clearFavorites, getTotalItems } =
    useFavoritesStore();
  const { addItem } = useCartStore();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<
    "newest" | "oldest" | "price-low" | "price-high"
  >("newest");

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("tr-TR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(date));
  };

  const addToCart = (item: any) => {
    try {
      addItem(
        {
          id: `${item.id}-default`,
          productId: item.id,
          title: item.title,
          slug: item.slug,
          price: item.price,
          comparePrice: item.comparePrice,
          image: item.image,
          stock: item.stock,
          sku: undefined,
        },
        1
      );
    } catch (error) {
      console.error("Add to cart error:", error);
    }
  };

  const shareProduct = async (item: any) => {
    const url = `${window.location.origin}/products/${item.slug}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: item.title,
          text: `${item.title} - ${formatCurrency(item.price)}`,
          url: url,
        });
      } catch (error) {
        console.log("Sharing cancelled");
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(url);
      toast.success("Ürün linki kopyalandı!");
    }
  };

  // Sort favorites
  const sortedItems = [...items].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
      case "oldest":
        return new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime();
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      default:
        return 0;
    }
  });

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-16">
            <Heart className="mx-auto h-24 w-24 text-gray-400 mb-6" />
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Henüz favori ürününüz yok
            </h1>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Beğendiğiniz ürünleri favorilere ekleyerek daha sonra kolayca
              bulabilirsiniz.
            </p>
            <Button asChild size="lg">
              <Link href="/products">
                <ShoppingCart className="mr-2 h-5 w-5" />
                Alışverişe Başla
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Favorilerim</h1>
            <p className="text-gray-600">{getTotalItems()} favori ürün</p>
          </div>

          <div className="flex items-center gap-4">
            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm"
            >
              <option value="newest">En Yeni</option>
              <option value="oldest">En Eski</option>
              <option value="price-low">Fiyat: Düşük → Yüksek</option>
              <option value="price-high">Fiyat: Yüksek → Düşük</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex border border-gray-300 rounded-lg">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="rounded-r-none border-0"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="rounded-l-none border-0"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>

            {/* Clear All */}
            <Button
              variant="outline"
              size="sm"
              onClick={clearFavorites}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Tümünü Temizle
            </Button>
          </div>
        </div>

        {/* Products Grid/List */}
        <div
          className={
            viewMode === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              : "space-y-4"
          }
        >
          {sortedItems.map((item) => (
            <Card
              key={item.id}
              className={`group hover:shadow-lg transition-shadow ${
                viewMode === "list" ? "flex" : ""
              }`}
            >
              <div
                className={`relative overflow-hidden bg-gray-100 ${
                  viewMode === "list"
                    ? "w-32 h-32 flex-shrink-0 rounded-l-lg"
                    : "aspect-square rounded-t-lg"
                }`}
              >
                <Link href={`/products/${item.slug}`}>
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      Görsel Yok
                    </div>
                  )}
                </Link>

                {/* Quick Actions */}
                <div className="absolute top-2 right-2 flex flex-col gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 w-8 p-0 bg-white/90 hover:bg-white"
                    onClick={() => removeItem(item.id)}
                  >
                    <Heart className="h-4 w-4 fill-red-500 text-red-500" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 w-8 p-0 bg-white/90 hover:bg-white"
                    onClick={() => shareProduct(item)}
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>

                {/* Discount Badge */}
                {item.comparePrice && item.comparePrice > item.price && (
                  <div className="absolute top-2 left-2">
                    <Badge variant="destructive" className="text-xs">
                      %
                      {Math.round(
                        ((item.comparePrice - item.price) / item.comparePrice) *
                          100
                      )}{" "}
                      İndirim
                    </Badge>
                  </div>
                )}
              </div>

              <CardContent
                className={`p-4 ${viewMode === "list" ? "flex-1" : ""}`}
              >
                <div
                  className={
                    viewMode === "list" ? "flex justify-between h-full" : ""
                  }
                >
                  <div className={viewMode === "list" ? "flex-1" : ""}>
                    <Link href={`/products/${item.slug}`}>
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 hover:text-blue-600 transition-colors">
                        {item.title}
                      </h3>
                    </Link>

                    <p className="text-sm text-gray-600 mb-2">
                      {item.category}
                    </p>

                    <div className="flex items-baseline gap-2 mb-2">
                      <span className="text-lg font-bold text-gray-900">
                        {formatCurrency(item.price)}
                      </span>
                      {item.comparePrice && item.comparePrice > item.price && (
                        <span className="text-sm text-gray-500 line-through">
                          {formatCurrency(item.comparePrice)}
                        </span>
                      )}
                    </div>

                    <div className="text-xs text-gray-500 mb-3">
                      {formatDate(item.addedAt)} tarihinde eklendi
                    </div>
                  </div>

                  <div
                    className={
                      viewMode === "list"
                        ? "flex flex-col justify-between ml-4"
                        : ""
                    }
                  >
                    <div className="text-sm text-gray-500 mb-2">
                      {item.stock > 0 ? `${item.stock} adet` : "Stokta yok"}
                    </div>

                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => addToCart(item)}
                      disabled={item.stock === 0}
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      {item.stock === 0 ? "Stokta Yok" : "Sepete Ekle"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
