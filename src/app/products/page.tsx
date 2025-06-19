"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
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

interface PaginationInfo {
  current: number;
  total: number;
  hasNext: boolean;
  hasPrev: boolean;
  count: number;
}

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sortBy, setSortBy] = useState("featured");
  const [totalProducts, setTotalProducts] = useState(0);
  const [filters, setFilters] = useState<any>({});
  const [pagination, setPagination] = useState<PaginationInfo>({
    current: 1,
    total: 1,
    hasNext: false,
    hasPrev: false,
    count: 0,
  });

  // Fetch data when sort or filters change
  useEffect(() => {
    // Reset pagination when filters change
    setPagination((prev) => ({ ...prev, current: 1 }));
    setProducts([]);
    fetchProducts(1, true);
  }, [sortBy, searchParams, filters]);

  const fetchProducts = async (page: number = 1, reset: boolean = false) => {
    try {
      if (reset) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const params = new URLSearchParams();

      // Add pagination
      params.set("page", page.toString());
      params.set("limit", "20");

      // Add sort parameter
      params.set("sort", sortBy);

      const search = searchParams.get("search");
      const category = searchParams.get("category");
      const gender = searchParams.get("gender");
      const categories = searchParams.get("categories");
      const tags = searchParams.get("tags");

      if (search) params.set("search", search);
      if (category) params.set("category", category);
      if (gender) params.set("gender", gender);
      if (categories) params.set("categories", categories);
      if (tags) params.set("tags", tags);

      // Add filters to params
      if (filters.category) params.set("filterCategory", filters.category);
      if (filters.colors && filters.colors.length > 0) {
        params.set("colors", filters.colors.join(","));
      }
      if (filters.sizes && filters.sizes.length > 0) {
        params.set("sizes", filters.sizes.join(","));
      }
      if (filters.line) params.set("line", filters.line);

      const response = await fetch(`/api/products?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();

        if (reset) {
          setProducts(data.products || []);
        } else {
          // Append new products to existing ones
          setProducts((prev) => [...prev, ...(data.products || [])]);
        }

        setTotalProducts(data.total || 0);

        // Calculate pagination info from total
        const totalPages = Math.ceil((data.total || 0) / 20);
        setPagination({
          current: page,
          total: totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
          count: data.total || 0,
        });
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (pagination.hasNext && !loadingMore) {
      fetchProducts(pagination.current + 1, false);
    }
  };

  const handleFiltersChange = (newFilters: any) => {
    setFilters((prev: any) => ({ ...prev, ...newFilters }));
  };

  const getPageTitle = () => {
    const search = searchParams.get("search");
    const category = searchParams.get("category");
    const gender = searchParams.get("gender");
    const categories = searchParams.get("categories");
    const tags = searchParams.get("tags");

    if (search) return `SEARCH RESULTS`;

    // Tags-based titles
    if (tags === "SALE") return "SALE";

    // Categories-based titles (for multiple categories)
    if (categories) {
      if (categories.includes("ayakkabi")) return "SHOES";
      if (categories.includes("aksesuar") || categories.includes("taki"))
        return "ACCESSORIES & JEWELRY";
    }

    // Gender-based titles
    if (gender === "women") {
      if (category === "shoes") return "WOMEN SHOES";
      if (category === "handbags") return "WOMEN HANDBAGS";
      if (category === "clothing") return "WOMEN CLOTHING";
      return "WOMEN";
    }

    if (gender === "men") {
      if (category === "shoes") return "MEN SHOES";
      if (category === "accessories") return "MEN ACCESSORIES";
      if (category === "clothing") return "MEN CLOTHING";
      return "MEN";
    }

    // Category-based titles
    if (category === "handbags") return "HANDBAGS";
    if (category === "shoes") return "SHOES";
    if (category === "clothing") return "CLOTHING";
    if (category === "accessories") return "ACCESSORIES";

    // Default title when no parameters
    return "ALL PRODUCTS";
  };

  const getSubtitle = () => {
    const search = searchParams.get("search");
    const category = searchParams.get("category");
    const gender = searchParams.get("gender");
    const categories = searchParams.get("categories");
    const tags = searchParams.get("tags");

    if (search) {
      return `"${search.toUpperCase()}"`;
    }

    if (tags === "SALE") {
      return "DISCOUNTED ITEMS";
    }

    if (categories) {
      if (categories.includes("ayakkabi")) return "FOOTWEAR COLLECTION";
      if (categories.includes("aksesuar") || categories.includes("taki"))
        return "ACCESSORIES & JEWELRY COLLECTION";
    }

    if (gender && category) {
      return `${gender.toUpperCase()} ${category.toUpperCase()}`;
    }

    if (gender) {
      return gender.toUpperCase();
    }

    if (category) {
      return category.toUpperCase();
    }

    return "DISCOVER OUR COLLECTION";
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
        onFiltersChange={handleFiltersChange}
      />

      {/* Main Content */}
      <div className="w-full px-4 py-8" id="products-content">
        {/* Products Grid */}
        <ProductGrid products={products} loading={loading} />

        {/* Load More Button */}
        {!loading && products.length > 0 && pagination.hasNext && (
          <div className="flex justify-center mt-12 pt-8 border-t border-gray-200">
            <Button
              onClick={handleLoadMore}
              disabled={loadingMore}
              className="bg-black text-white hover:bg-gray-800 rounded-none px-12 py-4 uppercase tracking-wider text-sm font-light transition-all duration-200"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              {loadingMore ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  LOADING...
                </>
              ) : (
                "LOAD MORE PRODUCTS"
              )}
            </Button>
          </div>
        )}

        {/* No More Products Message */}
        {!loading &&
          products.length > 0 &&
          !pagination.hasNext &&
          pagination.count > 20 && (
            <div className="flex justify-center mt-12 pt-8 border-t border-gray-200">
              <p
                className="text-gray-600 uppercase tracking-wider text-sm"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                ALL PRODUCTS LOADED ({totalProducts} TOTAL)
              </p>
            </div>
          )}
      </div>
    </div>
  );
}
