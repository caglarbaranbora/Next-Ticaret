"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Star,
  Grid3X3,
  List,
  Filter,
  X,
  ChevronDown,
  ChevronRight,
  Heart,
  ShoppingCart,
  Package,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  tags: string[];
  isFeatured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    parent?: {
      id: string;
      name: string;
      slug: string;
    };
  };
  viewCount: number;
  salesCount: number;
  averageRating?: number;
  reviewCount?: number;
}

interface Category {
  id: string;
  name: string;
  slug: string;
  productCount: number;
  parent?: {
    id: string;
    name: string;
    slug: string;
  };
}

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState("featured");
  const [showFilters, setShowFilters] = useState(false);
  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedGender, setSelectedGender] = useState<string>("");
  const [selectedRatings, setSelectedRatings] = useState<number[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Get initial filters from URL
  useEffect(() => {
    const category = searchParams.get("category");
    const gender = searchParams.get("gender");

    if (category) {
      setSelectedCategories([category]);
    }
    if (gender) {
      setSelectedGender(gender);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [
    searchParams,
    sortBy,
    selectedCategories,
    selectedGender,
    selectedRatings,
    priceRange,
    currentPage,
  ]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      params.set("page", currentPage.toString());
      params.set("limit", itemsPerPage.toString());
      params.set("sort", sortBy);
      params.set("minPrice", priceRange[0].toString());
      params.set("maxPrice", priceRange[1].toString());

      if (selectedCategories.length > 0) {
        params.set("categories", selectedCategories.join(","));
      }

      if (selectedGender) {
        params.set("gender", selectedGender);
      }

      if (selectedRatings.length > 0) {
        params.set("ratings", selectedRatings.join(","));
      }

      // Search params from URL
      const search = searchParams.get("search");
      const category = searchParams.get("category");
      if (search) params.set("search", search);
      if (category && !selectedCategories.includes(category)) {
        params.set("category", category);
      }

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

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories");
      if (response.ok) {
        const data = await response.json();
        setCategories(data.categories || []);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  };

  const handleCategoryChange = (categorySlug: string, checked: boolean) => {
    if (checked) {
      setSelectedCategories((prev) => [...prev, categorySlug]);
    } else {
      setSelectedCategories((prev) =>
        prev.filter((slug) => slug !== categorySlug)
      );
    }
    setCurrentPage(1);
  };

  const handleGenderChange = (gender: string) => {
    setSelectedGender(gender);
    setCurrentPage(1);

    // Update URL
    const params = new URLSearchParams(searchParams.toString());
    if (gender) {
      params.set("gender", gender);
    } else {
      params.delete("gender");
    }
    router.push(`/products?${params.toString()}`);
  };

  const handleRatingChange = (rating: number, checked: boolean) => {
    if (checked) {
      setSelectedRatings((prev) => [...prev, rating]);
    } else {
      setSelectedRatings((prev) => prev.filter((r) => r !== rating));
    }
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedGender("");
    setSelectedRatings([]);
    setPriceRange([0, 2000]);
    setCurrentPage(1);
    router.push("/products");
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getTagText = (tag: string) => {
    switch (tag) {
      case "NEW":
        return "NEW";
      case "SALE":
        return "SALE";
      case "FEATURED":
        return "FEATURED";
      case "LIMITED":
        return "LIMITED";
      case "BESTSELLER":
        return "BESTSELLER";
      default:
        return tag;
    }
  };

  const getTagColor = (tag: string) => {
    switch (tag) {
      case "NEW":
        return "bg-green-600";
      case "SALE":
        return "bg-red-600";
      case "FEATURED":
        return "bg-black";
      case "LIMITED":
        return "bg-purple-600";
      case "BESTSELLER":
        return "bg-blue-600";
      default:
        return "bg-gray-600";
    }
  };

  const getPageTitle = () => {
    const category = searchParams.get("category");
    const gender = selectedGender || searchParams.get("gender");

    if (gender === "women") return "WOMEN'S COLLECTION";
    if (gender === "men") return "MEN'S COLLECTION";
    if (category) {
      const cat = categories.find((c) => c.slug === category);
      return cat ? cat.name.toUpperCase() : "PRODUCTS";
    }
    return "ALL PRODUCTS";
  };

  const totalPages = Math.ceil(totalProducts / itemsPerPage);

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Menu */}
      <div className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-center space-x-8 py-4">
            <Link
              href="/products?gender=women"
              className={`text-sm font-medium tracking-[0.1em] uppercase transition-colors hover:text-black ${
                selectedGender === "women" ? "text-black" : "text-gray-600"
              }`}
            >
              WOMEN
            </Link>
            <Link
              href="/products?gender=men"
              className={`text-sm font-medium tracking-[0.1em] uppercase transition-colors hover:text-black ${
                selectedGender === "men" ? "text-black" : "text-gray-600"
              }`}
            >
              MEN
            </Link>
            <Link
              href="/products?categories=erkek-ayakkabi,kadin-ayakkabi"
              className={`text-sm font-medium tracking-[0.1em] uppercase transition-colors hover:text-black ${
                selectedCategories.some((cat) => cat.includes("ayakkabi"))
                  ? "text-black"
                  : "text-gray-600"
              }`}
            >
              SHOES
            </Link>
            <Link
              href="/products?categories=erkek-aksesuar,kadin-aksesuar"
              className={`text-sm font-medium tracking-[0.1em] uppercase transition-colors hover:text-black ${
                selectedCategories.some((cat) => cat.includes("aksesuar"))
                  ? "text-black"
                  : "text-gray-600"
              }`}
            >
              ACCESSORIES
            </Link>
            <Link
              href="/products?sort=price_desc"
              className={`text-sm font-medium tracking-[0.1em] uppercase transition-colors hover:text-black ${
                sortBy === "price_desc" ? "text-black" : "text-gray-600"
              }`}
            >
              SALE
            </Link>
          </nav>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <nav className="flex items-center text-sm text-gray-600 tracking-wide">
            <Link
              href="/"
              className="hover:text-black transition-colors uppercase"
            >
              HOME
            </Link>
            <ChevronRight className="h-4 w-4 mx-3" />
            <span className="text-black uppercase tracking-[0.05em]">
              {getPageTitle()}
            </span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-light text-black mb-4 tracking-[0.1em] uppercase">
            {getPageTitle()}
          </h1>
          <p className="text-gray-600 text-sm tracking-wide">
            {totalProducts} PRODUCTS FOUND
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-12">
          {/* Gender Filter - Only show if no specific gender in URL */}
          {!searchParams.get("gender") && (
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-black tracking-[0.05em] uppercase mr-4">
                GENDER:
              </span>
              <Button
                variant={selectedGender === "" ? "default" : "outline"}
                size="sm"
                onClick={() => handleGenderChange("")}
                className={`tracking-[0.05em] uppercase text-xs ${
                  selectedGender === ""
                    ? "bg-black text-white hover:bg-gray-800"
                    : "border-gray-200 text-black hover:bg-gray-50"
                }`}
              >
                ALL
              </Button>
              <Button
                variant={selectedGender === "women" ? "default" : "outline"}
                size="sm"
                onClick={() => handleGenderChange("women")}
                className={`tracking-[0.05em] uppercase text-xs ${
                  selectedGender === "women"
                    ? "bg-black text-white hover:bg-gray-800"
                    : "border-gray-200 text-black hover:bg-gray-50"
                }`}
              >
                WOMEN
              </Button>
              <Button
                variant={selectedGender === "men" ? "default" : "outline"}
                size="sm"
                onClick={() => handleGenderChange("men")}
                className={`tracking-[0.05em] uppercase text-xs ${
                  selectedGender === "men"
                    ? "bg-black text-white hover:bg-gray-800"
                    : "border-gray-200 text-black hover:bg-gray-50"
                }`}
              >
                MEN
              </Button>
            </div>
          )}

          <div className="flex items-center gap-4">
            {/* View Mode Toggle */}
            <div className="flex items-center border border-gray-200 rounded">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className={`rounded-r-none ${
                  viewMode === "grid"
                    ? "bg-black text-white hover:bg-gray-800"
                    : "text-black hover:bg-gray-50"
                }`}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className={`rounded-l-none ${
                  viewMode === "list"
                    ? "bg-black text-white hover:bg-gray-800"
                    : "text-black hover:bg-gray-50"
                }`}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48 border-gray-200 focus:border-black">
                <SelectValue placeholder="SORT BY" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">FEATURED</SelectItem>
                <SelectItem value="price_asc">PRICE: LOW TO HIGH</SelectItem>
                <SelectItem value="price_desc">PRICE: HIGH TO LOW</SelectItem>
                <SelectItem value="name_asc">NAME: A TO Z</SelectItem>
                <SelectItem value="name_desc">NAME: Z TO A</SelectItem>
                <SelectItem value="newest">NEWEST</SelectItem>
                <SelectItem value="bestseller">BESTSELLERS</SelectItem>
              </SelectContent>
            </Select>

            {/* Mobile Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase"
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              FILTERS
            </Button>
          </div>
        </div>

        <div className="flex gap-12">
          {/* Sidebar Filters */}
          <div
            className={`lg:w-80 lg:block ${
              showFilters ? "block" : "hidden"
            } lg:relative absolute top-0 left-0 right-0 z-10 bg-white lg:bg-transparent p-6 lg:p-0 border-r lg:border-0 border-gray-200`}
          >
            <div className="flex items-center justify-between mb-8 lg:hidden">
              <h3 className="text-lg font-medium text-black tracking-[0.05em] uppercase">
                FILTERS
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowFilters(false)}
                className="text-black hover:bg-gray-50"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-8">
              {/* Price Range */}
              <div>
                <h3 className="text-sm font-medium text-black mb-4 tracking-[0.05em] uppercase">
                  PRICE RANGE
                </h3>
                <div className="space-y-4">
                  <Slider
                    value={priceRange}
                    onValueChange={setPriceRange}
                    max={2000}
                    step={25}
                    className="w-full"
                  />
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>{formatCurrency(priceRange[0])}</span>
                    <span>{formatCurrency(priceRange[1])}</span>
                  </div>
                </div>
              </div>

              {/* Categories */}
              <div>
                <h3 className="text-sm font-medium text-black mb-4 tracking-[0.05em] uppercase">
                  CATEGORIES
                </h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {categories
                    .filter((category) => {
                      // Filter categories based on selected gender
                      if (selectedGender === "women") {
                        return (
                          category.slug.includes("kadin") ||
                          category.slug.includes("women")
                        );
                      }
                      if (selectedGender === "men") {
                        return (
                          category.slug.includes("erkek") ||
                          category.slug.includes("men")
                        );
                      }
                      return true;
                    })
                    .map((category) => (
                      <div
                        key={category.id}
                        className="flex items-center space-x-3"
                      >
                        <Checkbox
                          id={category.id}
                          checked={selectedCategories.includes(category.slug)}
                          onCheckedChange={(checked) =>
                            handleCategoryChange(
                              category.slug,
                              checked as boolean
                            )
                          }
                          className="border-gray-300 data-[state=checked]:bg-black data-[state=checked]:border-black"
                        />
                        <label
                          htmlFor={category.id}
                          className="text-sm text-gray-700 cursor-pointer flex-1 tracking-wide"
                        >
                          {category.name} ({category.productCount})
                        </label>
                      </div>
                    ))}
                </div>
              </div>

              {/* Ratings */}
              <div>
                <h3 className="text-sm font-medium text-black mb-4 tracking-[0.05em] uppercase">
                  RATING
                </h3>
                <div className="space-y-3">
                  {[5, 4, 3, 2, 1].map((rating) => (
                    <div key={rating} className="flex items-center space-x-3">
                      <Checkbox
                        id={`rating-${rating}`}
                        checked={selectedRatings.includes(rating)}
                        onCheckedChange={(checked) =>
                          handleRatingChange(rating, checked as boolean)
                        }
                        className="border-gray-300 data-[state=checked]:bg-black data-[state=checked]:border-black"
                      />
                      <label
                        htmlFor={`rating-${rating}`}
                        className="flex items-center cursor-pointer"
                      >
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3 w-3 ${
                                i < rating
                                  ? "text-yellow-400 fill-current"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="ml-2 text-sm text-gray-600">& UP</span>
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              {(selectedCategories.length > 0 ||
                selectedGender ||
                selectedRatings.length > 0 ||
                priceRange[0] > 0 ||
                priceRange[1] < 2000) && (
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="w-full border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase"
                >
                  <X className="h-4 w-4 mr-2" />
                  CLEAR FILTERS
                </Button>
              )}
            </div>
          </div>

          {/* Products Grid/List */}
          <div className="flex-1">
            {loading ? (
              <div
                className={`grid gap-8 ${
                  viewMode === "grid"
                    ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                    : "grid-cols-1"
                }`}
              >
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse border-gray-200">
                    <div className="aspect-[3/4] bg-gray-200 rounded-t"></div>
                    <CardContent className="p-6">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded mb-4"></div>
                      <div className="h-6 bg-gray-200 rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-gray-300 mb-6">
                  <Package className="h-16 w-16 mx-auto" />
                </div>
                <h3 className="text-2xl font-light text-black mb-4 tracking-[0.05em] uppercase">
                  NO PRODUCTS FOUND
                </h3>
                <p className="text-gray-600 mb-8 tracking-wide">
                  No products match your search criteria. Try adjusting your
                  filters.
                </p>
                <Button
                  onClick={clearFilters}
                  className="bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase"
                >
                  CLEAR FILTERS
                </Button>
              </div>
            ) : (
              <>
                <div
                  className={`grid gap-8 ${
                    viewMode === "grid"
                      ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                      : "grid-cols-1"
                  }`}
                >
                  {products.map((product) => (
                    <Card
                      key={product.id}
                      className={`group hover:shadow-lg transition-all duration-300 border-gray-200 bg-white ${
                        viewMode === "list" ? "flex" : ""
                      }`}
                    >
                      <div
                        className={`relative overflow-hidden ${
                          viewMode === "list" ? "w-64" : ""
                        }`}
                      >
                        <Link href={`/products/${product.slug}`}>
                          <img
                            src={
                              product.images?.[0] || "/placeholder-image.jpg"
                            }
                            alt={product.title}
                            className={`object-cover transition-transform duration-300 group-hover:scale-105 ${
                              viewMode === "list"
                                ? "w-full h-64 rounded-l rounded-tr-none"
                                : "w-full aspect-[3/4] rounded-t"
                            }`}
                          />
                        </Link>

                        {product.tags.length > 0 && (
                          <Badge
                            className={`absolute top-4 left-4 ${getTagColor(
                              product.tags[0]
                            )} text-white text-xs tracking-[0.05em] uppercase`}
                          >
                            {getTagText(product.tags[0])}
                          </Badge>
                        )}

                        {product.comparePrice &&
                          product.comparePrice > product.price && (
                            <Badge className="absolute top-4 right-4 bg-red-600 text-white text-xs tracking-[0.05em] uppercase">
                              {Math.round(
                                ((product.comparePrice - product.price) /
                                  product.comparePrice) *
                                  100
                              )}
                              % OFF
                            </Badge>
                          )}

                        {/* Hover Actions */}
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                          <div className="flex gap-3">
                            <Button
                              size="sm"
                              className="bg-white text-black hover:bg-gray-100 h-10 w-10 p-0"
                            >
                              <Heart className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              className="bg-black text-white hover:bg-gray-800 h-10 w-10 p-0"
                            >
                              <ShoppingCart className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      <CardContent
                        className={`p-6 ${viewMode === "list" ? "flex-1" : ""}`}
                      >
                        <Link href={`/products/${product.slug}`}>
                          <h3 className="font-medium text-black mb-2 line-clamp-2 hover:text-gray-600 transition-colors tracking-wide">
                            {product.title}
                          </h3>
                        </Link>

                        {product.averageRating && (
                          <div className="flex items-center gap-2 mb-3">
                            <div className="flex items-center">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-3 w-3 ${
                                    i < Math.round(product.averageRating!)
                                      ? "text-yellow-400 fill-current"
                                      : "text-gray-300"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-xs text-gray-600">
                              ({product.reviewCount || 0})
                            </span>
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <span className="text-lg font-medium text-black">
                              {formatCurrency(product.price)}
                            </span>
                            {product.comparePrice &&
                              product.comparePrice > product.price && (
                                <span className="text-sm text-gray-500 line-through">
                                  {formatCurrency(product.comparePrice)}
                                </span>
                              )}
                          </div>
                          <div className="text-xs text-gray-600 tracking-wide uppercase">
                            FREE SHIPPING
                          </div>
                        </div>

                        {viewMode === "list" && (
                          <div className="mt-6">
                            <p className="text-sm text-gray-600 line-clamp-3 mb-4 leading-relaxed">
                              Premium quality{" "}
                              {product.category.name.toLowerCase()} from our
                              exclusive collection.
                            </p>
                            <div className="flex gap-3">
                              <Button
                                size="sm"
                                className="bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase"
                              >
                                <ShoppingCart className="h-4 w-4 mr-2" />
                                ADD TO CART
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-gray-200 text-black hover:bg-gray-50"
                              >
                                <Heart className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-16">
                    <Button
                      variant="outline"
                      onClick={() =>
                        setCurrentPage((prev) => Math.max(prev - 1, 1))
                      }
                      disabled={currentPage === 1}
                      className="border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase"
                    >
                      PREVIOUS
                    </Button>

                    {[...Array(Math.min(5, totalPages))].map((_, i) => {
                      const pageNum = Math.max(
                        1,
                        Math.min(currentPage - 2 + i, totalPages - 4 + i)
                      );
                      return (
                        <Button
                          key={pageNum}
                          variant={
                            currentPage === pageNum ? "default" : "outline"
                          }
                          onClick={() => setCurrentPage(pageNum)}
                          className={
                            currentPage === pageNum
                              ? "bg-black text-white hover:bg-gray-800"
                              : "border-gray-200 text-black hover:bg-gray-50"
                          }
                        >
                          {pageNum}
                        </Button>
                      );
                    })}

                    <Button
                      variant="outline"
                      onClick={() =>
                        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                      }
                      disabled={currentPage === totalPages}
                      className="border-gray-200 text-black hover:bg-gray-50 tracking-[0.05em] uppercase"
                    >
                      NEXT
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
