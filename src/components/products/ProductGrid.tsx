"use client";

import ProductCard from "./ProductCard";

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

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
}

export default function ProductGrid({
  products,
  loading = false,
}: ProductGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-gray-200">
        {[...Array(12)].map((_, index) => (
          <div
            key={index}
            className="aspect-[3/4] bg-white border border-gray-200 p-4"
          >
            {/* Image Skeleton */}
            <div className="w-full h-[70%] bg-gray-200 animate-pulse mb-4" />

            {/* Title Skeleton */}
            <div className="h-4 bg-gray-200 animate-pulse mb-2" />

            {/* Price Skeleton */}
            <div className="h-4 bg-gray-200 animate-pulse w-16" />
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 text-lg">No products found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-gray-200">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
