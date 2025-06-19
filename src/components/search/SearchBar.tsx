"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  images: string[];
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface SearchSuggestions {
  products: Product[];
  categories: Category[];
}

interface SearchBarProps {
  placeholder?: string;
  onClose?: () => void;
  isOpen: boolean;
}

export function SearchBar({
  placeholder = "Search for products...",
  onClose,
  isOpen,
}: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<SearchSuggestions>({
    products: [],
    categories: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Handle click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        onClose?.();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  const fetchSuggestions = async (searchQuery: string) => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/search/autocomplete?q=${encodeURIComponent(searchQuery)}`
      );
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data.suggestions || { products: [], categories: [] });
      }
    } catch (error) {
      console.error("Failed to fetch suggestions:", error);
      setSuggestions({ products: [], categories: [] });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (value: string) => {
    setQuery(value);
    setShowDropdown(value.length > 0);

    // Clear previous timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Debounce search
    if (value.length >= 2) {
      timeoutRef.current = setTimeout(() => {
        fetchSuggestions(value);
      }, 300);
    } else {
      setSuggestions({ products: [], categories: [] });
    }
  };

  const handleSearch = (searchQuery: string = query) => {
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      onClose?.();
      setQuery("");
      setShowDropdown(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  const handleItemClick = () => {
    onClose?.();
    setQuery("");
    setShowDropdown(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-transparent backdrop-blur-2xl bg-opacity-50">
      <div className="p-6 pt-8">
        <div className="max-w-4xl mx-auto">
          <div ref={searchRef} className="relative">
            {/* Search Input */}
            <div className="relative bg-white">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 " />
              <Input
                ref={inputRef}
                type="text"
                placeholder={placeholder}
                value={query}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                className="pl-12 pr-12 h-14 text-lg border-1 border-gray-200 text-black focus:outline-none focus:ring-0 focus:shadow-none focus:border-none rounded-none shadow-none outline-none"
                style={{ fontFamily: "Inter, sans-serif" }}
              />
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
                {isLoading && (
                  <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onClose}
                  className="h-8 w-8 p-0 hover:bg-gray-100"
                >
                  <X className="h-5 w-5 text-black" />
                </Button>
              </div>
            </div>

            {/* Search Results Dropdown */}
            {showDropdown && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-gray-100 shadow-xl max-h-96 overflow-y-auto">
                {isLoading ? (
                  <div className="p-4">
                    {/* Categories Skeleton */}
                    <div className="border-b border-gray-100 pb-4 mb-4">
                      <div className="h-4 bg-gray-200 rounded w-24 mb-3 animate-pulse" />
                      <div className="space-y-2">
                        {[1, 2, 3].map((_, index) => (
                          <div
                            key={index}
                            className="h-8 bg-gray-200 rounded animate-pulse"
                          />
                        ))}
                      </div>
                    </div>

                    {/* Products Skeleton */}
                    <div>
                      <div className="h-4 bg-gray-200 rounded w-24 mb-3 animate-pulse" />
                      <div className="space-y-3">
                        {[1, 2, 3, 4].map((_, index) => (
                          <div
                            key={index}
                            className="flex items-center space-x-3 px-3 py-3"
                          >
                            <div className="w-12 h-12 bg-gray-200 rounded animate-pulse flex-shrink-0" />
                            <div className="flex-1 space-y-2">
                              <div className="h-4 bg-gray-200 rounded animate-pulse" />
                              <div className="h-3 bg-gray-200 rounded w-16 animate-pulse" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Categories */}
                    {suggestions.categories &&
                      suggestions.categories.length > 0 && (
                        <div className="p-4 border-b border-gray-100 text-black">
                          <h3
                            className="text-sm font-medium text-gray-700 mb-3 uppercase tracking-wider"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          >
                            CATEGORIES
                          </h3>
                          <div className="space-y-1">
                            {suggestions.categories.map((category) => (
                              <Link
                                key={category.id}
                                href={`/products?category=${category.slug}`}
                                onClick={handleItemClick}
                                className="block px-3 py-2 text-sm hover:bg-gray-50 rounded transition-colors"
                                style={{ fontFamily: "Inter, sans-serif" }}
                              >
                                {category.name.toUpperCase()}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                    {/* Products */}
                    {suggestions.products &&
                      suggestions.products.length > 0 && (
                        <div className="p-4">
                          <h3
                            className="text-sm font-medium text-gray-700 mb-3 uppercase tracking-wider"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          >
                            PRODUCTS
                          </h3>
                          <div className="space-y-2">
                            {suggestions.products.map((product) => (
                              <Link
                                key={product.id}
                                href={`/products/${product.slug}`}
                                onClick={handleItemClick}
                                className="flex items-center space-x-3 px-3 py-3 hover:bg-gray-50 rounded transition-colors"
                              >
                                <div className="w-12 h-12 relative bg-gray-100 rounded overflow-hidden flex-shrink-0">
                                  {product.images?.[0] ? (
                                    <Image
                                      src={product.images[0]}
                                      alt={product.title}
                                      fill
                                      className="object-cover"
                                    />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                                      <Search className="h-4 w-4" />
                                    </div>
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p
                                    className="text-sm font-medium text-gray-900 truncate"
                                    style={{ fontFamily: "Inter, sans-serif" }}
                                  >
                                    {product.title}
                                  </p>
                                  <p
                                    className="text-sm text-gray-600 font-medium"
                                    style={{ fontFamily: "Inter, sans-serif" }}
                                  >
                                    {formatCurrency(product.price)}
                                  </p>
                                </div>
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}

                    {/* Search All Results */}
                    {query && (
                      <div className="p-4 border-t border-gray-100">
                        <button
                          onClick={() => handleSearch()}
                          className="w-full flex items-center px-3 py-3 text-sm text-black hover:bg-gray-50 rounded transition-colors"
                          style={{ fontFamily: "Inter, sans-serif" }}
                        >
                          <Search className="h-4 w-4 mr-3" />
                          <span className="font-medium">
                            VIEW ALL RESULTS FOR "{query.toUpperCase()}"
                          </span>
                        </button>
                      </div>
                    )}

                    {/* No Results */}
                    {!isLoading &&
                      suggestions.products.length === 0 &&
                      suggestions.categories.length === 0 &&
                      query.length >= 2 && (
                        <div className="p-6 text-center text-gray-500">
                          <Search className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                          <p style={{ fontFamily: "Inter, sans-serif" }}>
                            No results found for "{query}"
                          </p>
                        </div>
                      )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
