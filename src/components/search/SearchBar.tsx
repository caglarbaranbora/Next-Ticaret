"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, X } from "lucide-react";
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
}

export function SearchBar({ placeholder = "Ürün ara..." }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [suggestions, setSuggestions] = useState<SearchSuggestions>({
    products: [],
    categories: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchSuggestions = async (searchQuery: string) => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/search/autocomplete?q=${encodeURIComponent(searchQuery)}`
      );
      if (response.ok) {
        const data = await response.json();
        setSuggestions(data.suggestions);
      }
    } catch (error) {
      console.error("Failed to fetch suggestions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (value: string) => {
    setQuery(value);
    setIsOpen(value.length > 0);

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
      setIsOpen(false);
      setQuery("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  return (
    <div
      ref={searchRef}
      className="relative flex-1 max-w-xl mx-4"
      suppressHydrationWarning
    >
      {mounted ? (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder={placeholder}
              value={query}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => query.length > 0 && setIsOpen(true)}
              className="pl-10 pr-10 h-10"
            />
            {query && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setIsOpen(false);
                }}
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Search Suggestions Dropdown */}
          {isOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border z-50 max-h-96 overflow-y-auto">
              {isLoading ? (
                <div className="p-4 text-center text-gray-500">Aranıyor...</div>
              ) : (
                <>
                  {/* Categories */}
                  {suggestions.categories.length > 0 && (
                    <div className="p-2 border-b">
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Kategoriler
                      </h3>
                      {suggestions.categories.map((category) => (
                        <Link
                          key={category.id}
                          href={`/search?category=${category.slug}`}
                          onClick={() => setIsOpen(false)}
                          className="block px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 rounded"
                        >
                          {category.name}
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Products */}
                  {suggestions.products.length > 0 && (
                    <div className="p-2">
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Ürünler
                      </h3>
                      {suggestions.products.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center space-x-3 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded"
                        >
                          <div className="w-10 h-10 relative bg-gray-100 dark:bg-gray-600 rounded overflow-hidden">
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
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                              {product.title}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {formatCurrency(product.price)}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Search All Results */}
                  {query && (
                    <div className="p-2 border-t">
                      <button
                        onClick={() => handleSearch()}
                        className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded flex items-center"
                      >
                        <Search className="h-4 w-4 mr-2" />"{query}" için tüm
                        sonuçları göster
                      </button>
                    </div>
                  )}

                  {/* No Results */}
                  {!isLoading &&
                    suggestions.products.length === 0 &&
                    suggestions.categories.length === 0 &&
                    query.length >= 2 && (
                      <div className="p-4 text-center text-gray-500">
                        Sonuç bulunamadı
                      </div>
                    )}
                </>
              )}
            </div>
          )}
        </>
      ) : (
        /* Server-side fallback */
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            type="text"
            placeholder={placeholder}
            className="pl-10 pr-10 h-10"
            disabled
          />
        </div>
      )}
    </div>
  );
}
