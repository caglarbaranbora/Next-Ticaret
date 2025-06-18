"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductGrid from "@/components/products/ProductGrid";
import ProductHero from "@/components/products/ProductHero";
import StickyFilters from "@/components/products/StickyFilters";

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  category: {
    id?: string;
    name: string;
    slug: string;
  };
  averageRating?: number;
  reviewCount?: number;
  tags?: string[];
}

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("featured");
  const [totalProducts, setTotalProducts] = useState(0);

  // Fetch data when sort changes
  useEffect(() => {
    fetchProducts();
  }, [sortBy, searchParams]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      params.set("sort", sortBy);

      const search = searchParams.get("search");
      const category = searchParams.get("category");
      const gender = searchParams.get("gender");

      if (search) params.set("search", search);
      if (category) params.set("category", category);
      if (gender) params.set("gender", gender);

      const response = await fetch(`/api/products?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
        setTotalProducts(data.total || 0);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  };

  const getPageTitle = () => {
    const search = searchParams.get("search");
    const category = searchParams.get("category");
    const gender = searchParams.get("gender");

    if (search) return `Search results for "${search}"`;

    // Gender-based titles
    if (gender === "women") {
      if (category === "shoes") return "WOMEN SHOES";
      if (category === "handbags") return "WOMEN HANDBAGS";
      if (category === "clothing") return "WOMEN CLOTHING";
      return "WOMEN";
    }

    if (gender === "men") {
      if (category === "shoes") return "MEN SHOES";
      if (category === "handbags") return "MEN BAGS";
      if (category === "clothing") return "MEN CLOTHING";
      return "MEN";
    }

    // Category-based titles
    if (category === "handbags") return "HANDBAGS";
    if (category === "shoes") return "SHOES";
    if (category === "clothing") return "CLOTHING";

    return "HANDBAGS";
  };

  const getSubtitle = () => {
    const category = searchParams.get("category");
    const gender = searchParams.get("gender");

    if (gender && category) {
      return `${gender.toUpperCase()} ${category.toUpperCase()}`;
    }

    return "";
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <ProductHero title={getPageTitle()} subtitle={getSubtitle()} />

      {/* Sticky Filters */}
      <StickyFilters
        sortBy={sortBy}
        onSortChange={setSortBy}
        totalProducts={totalProducts}
        categoryTitle={getPageTitle()}
      />

      {/* Main Content */}
      <div className="w-full px-4 py-8" id="products-content">
        {/* Products Grid */}
        <ProductGrid products={products} loading={loading} />
      </div>
    </div>
  );
}
