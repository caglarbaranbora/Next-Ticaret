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
    return new Intl.DateTimeFormat("en-US", {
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
      toast.success("Added to cart");
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error("Failed to add to cart");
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
      toast.success("Product link copied!");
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
      <div className="min-h-screen bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center py-16">
            <Heart className="mx-auto h-16 w-16 text-gray-300 mb-8" />
            <h1 className="text-4xl font-light text-black mb-4 tracking-[0.1em] uppercase">
              NO FAVORITES YET
            </h1>
            <p className="text-gray-600 mb-8 text-sm tracking-wide max-w-md mx-auto">
              Add products you love to your favorites to easily find them later.
            </p>
            <Button
              asChild
              size="lg"
              className="bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase"
            >
              <Link href="/products">
                <ShoppingCart className="mr-2 h-5 w-5" />
                START SHOPPING
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-light text-black mb-4 tracking-[0.1em] uppercase">
            MY FAVORITES
          </h1>
          <p className="text-gray-600 text-sm tracking-wide">
            {getTotalItems()} favorite item{getTotalItems() > 1 ? "s" : ""}
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-4 py-2 border border-gray-200 rounded-lg bg-white text-black text-sm focus:border-black focus:ring-0 tracking-[0.02em] uppercase"
            >
              <option value="newest">NEWEST FIRST</option>
              <option value="oldest">OLDEST FIRST</option>
              <option value="price-low">PRICE: LOW TO HIGH</option>
              <option value="price-high">PRICE: HIGH TO LOW</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex border border-gray-200 rounded-lg">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className={`rounded-r-none border-0 ${
                  viewMode === "grid"
                    ? "bg-black text-white hover:bg-gray-800"
                    : "border-gray-200 text-black hover:bg-gray-50"
                }`}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
                className={`rounded-l-none border-0 ${
                  viewMode === "list"
                    ? "bg-black text-white hover:bg-gray-800"
                    : "border-gray-200 text-black hover:bg-gray-50"
                }`}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Clear All */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (confirm("Are you sure you want to clear all favorites?")) {
                clearFavorites();
              }
            }}
            className="border-gray-200 text-red-600 hover:bg-red-50 tracking-[0.05em] uppercase"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            CLEAR ALL
          </Button>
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
              className={`group hover:shadow-lg transition-all duration-300 border border-gray-200 bg-white ${
                viewMode === "list" ? "flex" : ""
              }`}
            >
              <div
                className={`relative overflow-hidden bg-gray-50 ${
                  viewMode === "list" ? "w-48 h-48" : "aspect-square"
                }`}
              >
                <Link href={`/products/${item.slug}`}>
                  <Image
                    src={item.image || "/placeholder-product.jpg"}
                    alt={item.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </Link>

                {/* Favorite Button */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeItem(item.id)}
                  className="absolute top-3 right-3 bg-white/80 hover:bg-white text-red-600 p-2 rounded-full shadow-sm"
                >
                  <Heart className="h-4 w-4 fill-current" />
                </Button>

                {/* Sale Badge */}
                {item.comparePrice && item.comparePrice > item.price && (
                  <Badge className="absolute top-3 left-3 bg-black text-white text-xs tracking-[0.05em] uppercase">
                    SALE
                  </Badge>
                )}
              </div>

              <CardContent
                className={`p-4 ${viewMode === "list" ? "flex-1" : ""}`}
              >
                <div className="space-y-3">
                  {/* Product Info */}
                  <div>
                    <Link href={`/products/${item.slug}`}>
                      <h3 className="font-medium text-black hover:text-gray-600 transition-colors tracking-[0.02em] line-clamp-2">
                        {item.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-gray-500 mt-1 tracking-[0.02em] uppercase">
                      Added {formatDate(item.addedAt)}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-medium text-black">
                      {formatCurrency(item.price)}
                    </span>
                    {item.comparePrice && item.comparePrice > item.price && (
                      <span className="text-sm text-gray-500 line-through">
                        {formatCurrency(item.comparePrice)}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      onClick={() => addToCart(item)}
                      className="flex-1 bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase text-xs"
                      size="sm"
                    >
                      <ShoppingCart className="mr-2 h-3 w-3" />
                      ADD TO CART
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => shareProduct(item)}
                      className="border-gray-200 text-black hover:bg-gray-50 p-2"
                    >
                      <Share2 className="h-3 w-3" />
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
