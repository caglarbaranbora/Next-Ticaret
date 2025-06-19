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

export default function SearchPage() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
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
      params.set("sortBy", sortBy);
      params.set("sortOrder", "desc");

      // Get search parameters
      const query = searchParams.get("q");
      const category = searchParams.get("category");
      const minPrice = searchParams.get("minPrice");
      const maxPrice = searchParams.get("maxPrice");
      const inStock = searchParams.get("inStock");
      const tags = searchParams.get("tags");

      if (query) params.set("q", query);
      if (category) params.set("category", category);
      if (minPrice) params.set("minPrice", minPrice);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (inStock) params.set("inStock", inStock);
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

      const response = await fetch(`/api/search?${params.toString()}`);
      if (response.ok) {
        const data = await response.json();

        if (reset) {
          setProducts(data.products || []);
        } else {
          // Append new products to existing ones
          setProducts((prev) => [...prev, ...(data.products || [])]);
        }

        setTotalProducts(data.pagination?.count || 0);
        setPagination(
          data.pagination || {
            current: 1,
            total: 1,
            hasNext: false,
            hasPrev: false,
            count: 0,
          }
        );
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
    const query = searchParams.get("q");

    if (query) {
      return `SEARCH RESULTS`;
    }

    return "SEARCH";
  };

  const getSubtitle = () => {
    const query = searchParams.get("q");

    if (query) {
      return `"${query.toUpperCase()}"`;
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
