"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart } from "lucide-react";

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
  return (
    <Card className="group cursor-pointer border-0 bg-white overflow-hidden">
      <Link href={`/products/${product.slug}`}>
        <CardContent className="p-0 relative">
          {/* Image Container */}
          <div className="relative aspect-[3/4] overflow-hidden bg-gray-50">
            <Image
              src={product.images[0] || "/placeholder-product.jpg"}
              alt={product.title}
              fill
              className="object-cover"
            />

            {/* Favorite Button - Always visible, top right */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-4 right-4 bg-transparent hover:bg-gray-100/50 z-10"
              onClick={(e) => {
                e.preventDefault();
                // Favorite functionality
              }}
            >
              <Heart className="h-5 w-5 text-gray-700" />
            </Button>
          </div>

          {/* Product Info - Only visible on hover */}
          <div className="hidden group-hover:block bg-white border-t border-gray-200">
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
                  // Navigate to product
                }}
              >
                SHOP THIS
              </Button>
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
