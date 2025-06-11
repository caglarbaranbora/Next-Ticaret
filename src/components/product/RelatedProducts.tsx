"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { ShoppingCart, Heart } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/store/cartStore";
import { useFavoritesStore } from "@/store/favoritesStore";
import { toast } from "sonner";

interface RelatedProduct {
  id: string;
  title: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  tags: string[];
  isFeatured: boolean;
  category: {
    name: string;
    slug: string;
  };
  salesCount: number;
  viewCount: number;
}

interface RelatedProductsProps {
  productSlug: string;
}

export default function RelatedProducts({ productSlug }: RelatedProductsProps) {
  const [products, setProducts] = useState<RelatedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCartStore();
  const { toggleFavorite, isFavorite } = useFavoritesStore();

  useEffect(() => {
    fetchRelatedProducts();
  }, [productSlug]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchRelatedProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/products/${productSlug}/related`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products);
      }
    } catch (error) {
      console.error("Failed to fetch related products:", error);
    } finally {
      setLoading(false);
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

  const addToCart = async (product: RelatedProduct) => {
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
          stock: 999, // Default stock
          sku: undefined,
        },
        1
      );

      // Backend'e de ekle
      await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          quantity: 1,
        }),
      });

      toast.success("Ürün sepete eklendi!");
    } catch (error) {
      console.error("Add to cart error:", error);
    }
  };

  const handleToggleFavorite = (product: RelatedProduct) => {
    toggleFavorite({
      id: product.id,
      title: product.title,
      slug: product.slug,
      price: product.price,
      comparePrice: product.comparePrice,
      image: product.images?.[0],
      category: product.category.name,
      stock: 999, // Default stock for related products
      addedAt: new Date(),
    });
  };

  if (loading) {
    return (
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Benzer Ürünler
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, index) => (
            <Card key={index} className="animate-pulse">
              <div className="aspect-square bg-gray-200 rounded-t-lg"></div>
              <CardContent className="p-4">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-4 w-2/3"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Benzer Ürünler
      </h2>
      <Carousel className="w-full">
        <CarouselContent className="-ml-2 md:-ml-4">
          {products.map((product) => (
            <CarouselItem
              key={product.id}
              className="pl-2 md:pl-4 basis-1/2 md:basis-1/4"
            >
              <Card className="group hover:shadow-lg transition-shadow">
                <div className="relative aspect-square overflow-hidden rounded-t-lg bg-gray-100">
                  <Link href={`/products/${product.slug}`}>
                    {product.images?.[0] ? (
                      <Image
                        src={product.images[0]}
                        alt={product.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        Görsel Yok
                      </div>
                    )}
                  </Link>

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
                      className="h-8 w-8 p-0"
                      onClick={() => addToCart(product)}
                    >
                      <ShoppingCart className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="h-8 w-8 p-0"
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

                <CardContent className="p-4">
                  <div className="space-y-2">
                    <div className="text-xs text-gray-500">
                      {product.category.name}
                    </div>

                    <Link href={`/products/${product.slug}`} className="block">
                      <h3 className="font-medium text-gray-900 dark:text-white line-clamp-2 hover:text-blue-600 transition-colors">
                        {product.title}
                      </h3>
                    </Link>

                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="flex items-baseline gap-2">
                          <span className="font-bold text-gray-900 dark:text-white">
                            {formatCurrency(product.price)}
                          </span>
                          {product.comparePrice &&
                            product.comparePrice > product.price && (
                              <span className="text-sm text-gray-500 line-through">
                                {formatCurrency(product.comparePrice)}
                              </span>
                            )}
                        </div>

                        {product.comparePrice &&
                          product.comparePrice > product.price && (
                            <div className="text-xs text-green-600 font-medium">
                              %
                              {Math.round(
                                ((product.comparePrice - product.price) /
                                  product.comparePrice) *
                                  100
                              )}{" "}
                              İndirim
                            </div>
                          )}
                      </div>
                    </div>

                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => addToCart(product)}
                    >
                      <ShoppingCart className="mr-2 h-4 w-4" />
                      Sepete Ekle
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-2" />
        <CarouselNext className="right-2" />
      </Carousel>
    </div>
  );
}
