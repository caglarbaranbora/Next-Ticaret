"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Heart } from "lucide-react";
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
  category: {
    name: string;
    slug: string;
  };
}

interface RelatedProductsProps {
  productSlug: string;
}

export default function RelatedProducts({ productSlug }: RelatedProductsProps) {
  const [products, setProducts] = useState<RelatedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startScrollLeft, setStartScrollLeft] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startScrollLeftRef = useRef(0);
  const { addItem } = useCartStore();
  const { toggleFavorite, isFavorite } = useFavoritesStore();

  useEffect(() => {
    fetchRelatedProducts();
  }, [productSlug]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      const handleScroll = () => {
        const scrollLeft = container.scrollLeft;
        const maxScrollLeft = container.scrollWidth - container.clientWidth;
        setScrollPosition(scrollLeft);
        setMaxScroll(maxScrollLeft);
      };

      container.addEventListener("scroll", handleScroll);
      // Initial calculation
      handleScroll();

      return () => container.removeEventListener("scroll", handleScroll);
    }
  }, [products]);

  // Cleanup global event listeners on unmount
  useEffect(() => {
    return () => {
      document.removeEventListener("mousemove", handleGlobalMouseMove);
      document.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, []);

  const fetchRelatedProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/products/${productSlug}/related`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } catch (error) {
      console.error("Failed to fetch related products:", error);
    } finally {
      setLoading(false);
    }
  };

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -300,
        behavior: "smooth",
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 300,
        behavior: "smooth",
      });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    if (scrollContainerRef.current) {
      const startXValue = e.pageX;
      const startScrollLeftValue = scrollContainerRef.current.scrollLeft;

      setIsDragging(true);
      setStartX(startXValue);
      setStartScrollLeft(startScrollLeftValue);

      isDraggingRef.current = true;
      startXRef.current = startXValue;
      startScrollLeftRef.current = startScrollLeftValue;

      scrollContainerRef.current.style.cursor = "grabbing";

      // Global mouse events ekle
      document.addEventListener("mousemove", handleGlobalMouseMove);
      document.addEventListener("mouseup", handleGlobalMouseUp);
    }
  };

  const handleGlobalMouseMove = (e: MouseEvent) => {
    if (!isDraggingRef.current || !scrollContainerRef.current) return;
    e.preventDefault();

    const x = e.pageX;
    const walk = (x - startXRef.current) * 1.5; // Scroll speed multiplier
    scrollContainerRef.current.scrollLeft = startScrollLeftRef.current - walk;
  };

  const handleGlobalMouseUp = () => {
    isDraggingRef.current = false;
    setIsDragging(false);

    if (scrollContainerRef.current) {
      scrollContainerRef.current.style.cursor = "grab";
    }

    // Global event listeners'ı kaldır
    document.removeEventListener("mousemove", handleGlobalMouseMove);
    document.removeEventListener("mouseup", handleGlobalMouseUp);
  };

  const handleMouseLeave = () => {
    // Mouse leave'de dragging'i durdurmuyoruz, sadece cursor'u resetliyoruz
    if (scrollContainerRef.current && !isDragging) {
      scrollContainerRef.current.style.cursor = "grab";
    }
  };

  const addToCart = (product: RelatedProduct) => {
    addItem(
      {
        id: `${product.id}-default`,
        productId: product.id,
        title: product.title,
        slug: product.slug,
        price: product.price,
        comparePrice: product.comparePrice,
        image: product.images?.[0],
        stock: 999,
        variantInfo: undefined,
      },
      1
    );
    toast.success("Added to shopping bag");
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
      stock: 999,
      addedAt: new Date(),
    });
    toast.success(
      isFavorite(product.id) ? "Removed from favorites" : "Added to favorites"
    );
  };

  if (loading) {
    return (
      <div className="py-16">
        <div className="max-w-7xl mx-auto px-8">
          <h2 className="text-2xl font-light tracking-wider uppercase mb-12 text-center">
            YOU MAY ALSO LIKE
          </h2>
          <div className="flex gap-4 overflow-hidden">
            {[...Array(5)].map((_, index) => (
              <div key={index} className="flex-shrink-0 w-80">
                <div className="aspect-[3/4] bg-gray-200 animate-pulse mb-4"></div>
                <div className="h-4 bg-gray-200 animate-pulse mb-2"></div>
                <div className="h-4 bg-gray-200 animate-pulse w-2/3"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return null;
  }

  const progressPercentage =
    maxScroll > 0 ? (scrollPosition / maxScroll) * 100 : 0;

  return (
    <div className="py-8 bg-white">
      <div className="max-w-10xl mx-auto px-8">
        {/* Title */}
        <h2 className="text-2xl font-light tracking-wider uppercase mb-12 text-center text-black">
          YOU MAY ALSO LIKE
        </h2>

        {/* Carousel Container */}
        <div className="relative">
          {/* Navigation Arrows */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-gray-700 bg-opacity-50 hover:bg-gray-600 hover:bg-opacity-60 rounded-full shadow-lg disabled:invisible transition-all duration-200"
            onClick={scrollLeft}
            disabled={scrollPosition <= 0}
          >
            <ChevronLeft className="h-12 w-12 text-white" />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-gray-700 bg-opacity-50 hover:bg-gray-600 hover:bg-opacity-60 rounded-full shadow-lg disabled:invisible transition-all duration-200"
            onClick={scrollRight}
            disabled={scrollPosition >= maxScroll}
          >
            <ChevronRight className="h-12 w-12 text-white" />
          </Button>

          {/* Products Scroll Container */}
          <div
            ref={scrollContainerRef}
            className="flex gap-px overflow-x-auto cursor-grab select-none"
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            style={{ userSelect: "none" }}
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="flex-shrink-0 w-80 group cursor-pointer"
                onClick={(e) => {
                  if (isDragging) {
                    e.preventDefault();
                    e.stopPropagation();
                  }
                }}
              >
                <Card className="border-0 shadow-none bg-transparent overflow-hidden">
                  <Link
                    href={`/products/${product.slug}`}
                    onClick={(e) => {
                      if (isDragging) {
                        e.preventDefault();
                      }
                    }}
                  >
                    <CardContent className="p-0">
                      {/* Product Image */}
                      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 mb-4">
                        <Image
                          src={product.images[0] || "/placeholder-product.jpg"}
                          alt={product.title}
                          fill
                          className="object-cover transition-transform duration-300"
                        />
                      </div>

                      {/* Product Info */}
                      <div className="pl-1">
                        <h3 className="text-sm font-medium uppercase tracking-wider mb-2 text-black">
                          {product.title}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-black">
                            ₺{product.price.toLocaleString("tr-TR")}
                          </span>
                          {product.comparePrice && (
                            <span className="text-sm text-gray-500 line-through">
                              ₺{product.comparePrice.toLocaleString("tr-TR")}
                            </span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              </div>
            ))}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-8 flex justify-center">
          <div className="w-48 h-1 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-black transition-all duration-300 ease-out"
              style={{ width: `${Math.min(progressPercentage, 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
