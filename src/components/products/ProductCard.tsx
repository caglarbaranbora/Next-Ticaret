"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart } from "lucide-react";
import { useState } from "react";

interface Product {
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
  averageRating?: number;
  reviewCount?: number;
  tags?: string[];
}

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const [isHovered, setIsHovered] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);

  // İkinci fotoğraf varsa kullan, yoksa birinci fotoğrafı kullan
  const secondImage = product.images[1] || product.images[0];

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Card
        className="group cursor-pointer border-0 bg-white overflow-hidden rounded-none relative m-0 p-0"
        style={{ margin: 0, padding: 0 }}
      >
        <Link href={`/products/${product.slug}`} className="block">
          <CardContent className="p-0 m-0 relative">
            {/* Image Container */}
            <div className="relative aspect-[9/10] overflow-hidden bg-gray-50 m-0 p-0">
              {/* Main Image */}
              <Image
                src={product.images[0] || "/placeholder-product.jpg"}
                alt={product.title}
                fill
                className={`object-cover transition-opacity duration-300 ${
                  isHovered && product.images[1] ? "opacity-0" : "opacity-100"
                }`}
              />

              {/* Second Image - Only show on hover if exists */}
              {product.images[1] && (
                <Image
                  src={secondImage}
                  alt={`${product.title} - alternate view`}
                  fill
                  className={`object-cover transition-opacity duration-300 ${
                    isHovered ? "opacity-100" : "opacity-0"
                  }`}
                />
              )}

              {/* Favorite Button - Always visible, top right */}
              <Button
                variant="link"
                size="icon"
                className="absolute top-4 right-4 bg-transparent z-10 p-1 hover:fill-black"
                onClick={(e) => {
                  e.preventDefault();
                  setIsFavorited(!isFavorited);
                }}
              >
                <Heart
                  className={`h-5 w-5 text-black transition-all duration-200 ${
                    isFavorited ? "fill-black" : "hover:fill-black"
                  }`}
                />
              </Button>
            </div>
          </CardContent>
        </Link>
      </Card>

      {/* Product Info - Absolute positioned, only visible on hover */}
      {isHovered && (
        <div className="absolute top-full left-0 right-0 bg-white border-t border-gray-200 z-50 rounded-none">
          <div className="p-4 text-center">
            {/* Product Title */}
            <h3 className="text-sm font-medium text-gray-900 mb-3 uppercase tracking-wider">
              {product.title}
            </h3>

            {/* Price */}
            <div className="mb-4">
              <span className="text-sm text-gray-900">
                ₺{product.price.toLocaleString("tr-TR")}
              </span>
            </div>

            {/* Shop This Button */}
            <Button
              className="text-xs font-medium tracking-wider uppercase border-b border-gray-900 bg-transparent text-gray-900 hover:bg-gray-50 rounded-none px-0 py-1 h-auto shadow-none"
              onClick={(e) => {
                e.preventDefault();
                router.push(`/products/${product.slug}`);
              }}
            >
              SHOP THIS
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
