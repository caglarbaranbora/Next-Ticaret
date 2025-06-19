"use client";

import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { useSearchParams } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Category {
  id: string;
  name: string;
  slug: string;
  children?: Category[];
}

interface FilterData {
  categories: Category[];
  variants: { [key: string]: string[] };
  lines: string[];
  priceRange: {
    min: number;
    max: number;
  };
  gender?: string;
}

interface StickyFiltersProps {
  sortBy: string;
  onSortChange: (value: string) => void;
  totalProducts: number;
  categoryTitle: string;
  onFiltersChange?: (filters: any) => void;
}

export default function StickyFilters({
  sortBy,
  onSortChange,
  totalProducts,
  categoryTitle,
  onFiltersChange,
}: StickyFiltersProps) {
  const [isSticky, setIsSticky] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [filterData, setFilterData] = useState<FilterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Filter selections state
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);

  const searchParams = useSearchParams();
  const gender = searchParams.get("gender");

  useEffect(() => {
    const handleScroll = () => {
      const heroHeight = 500;
      setIsSticky(window.scrollY > heroHeight);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    fetchFilters();
  }, [gender, selectedCategory]);

  const fetchFilters = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (gender) params.append("gender", gender);
      if (selectedCategory) params.append("selectedCategory", selectedCategory);

      const response = await fetch(
        `/api/products/filters?${params.toString()}`
      );
      if (response.ok) {
        const data = await response.json();
        setFilterData(data);

        // Kategori değiştiğinde seçili filtreleri temizle
        if (selectedCategory) {
          setSelectedColors([]);
          setSelectedSizes([]);
          if (onFiltersChange) {
            onFiltersChange({ colors: [], sizes: [] });
          }
        }
      }
    } catch (error) {
      console.error("Failed to fetch filters:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMouseEnter = (dropdown: string) => {
    setActiveDropdown(dropdown);
  };

  const handleMouseLeave = () => {
    setActiveDropdown(null);
  };

  const handleFilterChange = (filterType: string, value: string) => {
    if (filterType === "category") {
      setSelectedCategory(value);
    }
    if (onFiltersChange) {
      onFiltersChange({ [filterType]: value });
    }
  };

  const handleColorChange = (color: string, isChecked: boolean) => {
    let newSelectedColors;
    if (isChecked) {
      newSelectedColors = [...selectedColors, color];
    } else {
      newSelectedColors = selectedColors.filter((c) => c !== color);
    }
    setSelectedColors(newSelectedColors);

    if (onFiltersChange) {
      onFiltersChange({ colors: newSelectedColors });
    }
  };

  const handleSizeChange = (size: string, isChecked: boolean) => {
    let newSelectedSizes;
    if (isChecked) {
      newSelectedSizes = [...selectedSizes, size];
    } else {
      newSelectedSizes = selectedSizes.filter((s) => s !== size);
    }
    setSelectedSizes(newSelectedSizes);

    if (onFiltersChange) {
      onFiltersChange({ sizes: newSelectedSizes });
    }
  };

  const clearFilters = () => {
    setSelectedColors([]);
    setSelectedSizes([]);
    setSelectedCategory(null);
    if (onFiltersChange) {
      onFiltersChange({ colors: [], sizes: [], category: null });
    }
  };

  if (loading || !filterData) {
    return (
      <>
        {isSticky && <div className="h-20" />}
        <div
          className={`w-full bg-white border-b border-gray-200 transition-all duration-300 z-40 ${
            isSticky ? "fixed top-16 shadow-sm" : "relative"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <div className="animate-pulse flex space-x-4">
                <div className="h-4 bg-gray-200 rounded w-32"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
              <div className="animate-pulse flex space-x-4">
                <div className="h-4 bg-gray-200 rounded w-20"></div>
                <div className="h-4 bg-gray-200 rounded w-20"></div>
                <div className="h-4 bg-gray-200 rounded w-20"></div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {/* Spacer for sticky position */}
      {isSticky && <div className="h-20" />}

      <div
        className={`w-full bg-white border-b border-gray-200 transition-all duration-300 z-40 ${
          isSticky ? "fixed top-16 shadow-sm" : "relative"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            {/* Left side - Category and count */}
            <div className="flex items-center gap-6">
              <h2
                className="text-lg font-light tracking-wide uppercase text-black"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                {categoryTitle}
              </h2>
              <span
                className="text-sm text-gray-500"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                ({totalProducts} products)
              </span>
            </div>

            {/* Right side - Filters */}
            <div className="flex items-center gap-6">
              {/* Category dropdown */}
              {filterData.categories.length > 0 && (
                <div
                  className="relative group"
                  onMouseEnter={() => handleMouseEnter("category")}
                  onMouseLeave={handleMouseLeave}
                >
                  <button
                    className="flex items-center gap-2 text-sm font-light tracking-wide uppercase text-black hover:text-gray-600 transition-colors"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    CATEGORY
                    <ChevronDown size={14} />
                  </button>
                  {activeDropdown === "category" && (
                    <div className="absolute top-full left-0 pt-2 w-48 z-50">
                      <div className="bg-white border border-gray-200 shadow-lg">
                        <div className="py-2">
                          {filterData.categories.map((category) => (
                            <button
                              key={category.id}
                              onClick={() =>
                                handleFilterChange("category", category.slug)
                              }
                              className={`block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 ${
                                selectedCategory === category.slug
                                  ? "bg-black text-white"
                                  : "text-black"
                              }`}
                              style={{ fontFamily: "Inter, sans-serif" }}
                            >
                              {category.name.toUpperCase()}
                              {selectedCategory === category.slug && (
                                <span className="ml-2">✓</span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Lines dropdown */}
              {filterData.lines.length > 0 && (
                <div
                  className="relative group"
                  onMouseEnter={() => handleMouseEnter("line")}
                  onMouseLeave={handleMouseLeave}
                >
                  <button
                    className="flex items-center gap-2 text-sm font-light tracking-wide uppercase text-black hover:text-gray-600 transition-colors"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    LINE
                    <ChevronDown size={14} />
                  </button>
                  {activeDropdown === "line" && (
                    <div className="absolute top-full left-0 pt-2 w-48 z-50">
                      <div className="bg-white border border-gray-200 shadow-lg">
                        <div className="py-2">
                          {filterData.lines.slice(0, 8).map((line) => (
                            <button
                              key={line}
                              onClick={() => handleFilterChange("line", line)}
                              className="block w-full text-left px-4 py-2 text-sm text-black hover:bg-gray-50"
                              style={{ fontFamily: "Inter, sans-serif" }}
                            >
                              {line.toUpperCase()}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Filters dropdown */}
              <div
                className="relative group"
                onMouseEnter={() => handleMouseEnter("filters")}
                onMouseLeave={handleMouseLeave}
              >
                <button
                  className="flex items-center gap-2 text-sm font-light tracking-wide uppercase text-black hover:text-gray-600 transition-colors"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  FILTERS
                  <ChevronDown size={14} />
                </button>
                {activeDropdown === "filters" && (
                  <div className="absolute top-full right-0 pt-2 w-64 z-50">
                    <div className="bg-white border border-gray-200 shadow-lg">
                      <div className="py-4 px-6">
                        {/* Clear Filters Button */}
                        {(selectedColors.length > 0 ||
                          selectedSizes.length > 0) && (
                          <div className="mb-4 pb-3 border-b border-gray-200">
                            <button
                              onClick={clearFilters}
                              className="text-xs text-gray-600 hover:text-black uppercase tracking-wider"
                              style={{ fontFamily: "Inter, sans-serif" }}
                            >
                              CLEAR ALL FILTERS
                            </button>
                          </div>
                        )}

                        <div className="space-y-6">
                          {/* Selected Filters Display */}
                          {(selectedColors.length > 0 ||
                            selectedSizes.length > 0) && (
                            <div>
                              <h4
                                className="text-sm font-medium text-black mb-2"
                                style={{ fontFamily: "Inter, sans-serif" }}
                              >
                                SELECTED FILTERS
                              </h4>
                              <div className="flex flex-wrap gap-2">
                                {selectedColors.map((color) => (
                                  <span
                                    key={`color-${color}`}
                                    className="inline-flex items-center gap-1 px-2 py-1 bg-black text-white text-xs uppercase tracking-wider"
                                  >
                                    {color}
                                    <button
                                      onClick={() =>
                                        handleColorChange(color, false)
                                      }
                                      className="ml-1 hover:bg-gray-800 rounded-full w-3 h-3 flex items-center justify-center"
                                    >
                                      ×
                                    </button>
                                  </span>
                                ))}
                                {selectedSizes.map((size) => (
                                  <span
                                    key={`size-${size}`}
                                    className="inline-flex items-center gap-1 px-2 py-1 bg-black text-white text-xs uppercase tracking-wider"
                                  >
                                    {size}
                                    <button
                                      onClick={() =>
                                        handleSizeChange(size, false)
                                      }
                                      className="ml-1 hover:bg-gray-800 rounded-full w-3 h-3 flex items-center justify-center"
                                    >
                                      ×
                                    </button>
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Color filter */}
                          {filterData.variants.renk &&
                            filterData.variants.renk.length > 0 && (
                              <div>
                                <h4
                                  className="text-sm font-medium text-black mb-3"
                                  style={{ fontFamily: "Inter, sans-serif" }}
                                >
                                  COLOR ({selectedColors.length} selected)
                                </h4>
                                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                  {filterData.variants.renk.map((color) => (
                                    <label
                                      key={color}
                                      className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-1 rounded transition-colors"
                                    >
                                      <input
                                        type="checkbox"
                                        className="w-4 h-4 text-black focus:ring-black border-gray-300 rounded"
                                        checked={selectedColors.includes(color)}
                                        onChange={(e) =>
                                          handleColorChange(
                                            color,
                                            e.target.checked
                                          )
                                        }
                                      />
                                      <div className="flex items-center gap-2">
                                        {/* Color preview dot */}
                                        <div
                                          className="w-3 h-3 rounded-full border border-gray-300"
                                          style={{
                                            backgroundColor:
                                              color.toLowerCase() === "beyaz" ||
                                              color.toLowerCase() === "white"
                                                ? "#ffffff"
                                                : color.toLowerCase() ===
                                                    "siyah" ||
                                                  color.toLowerCase() ===
                                                    "black"
                                                ? "#000000"
                                                : color.toLowerCase() ===
                                                    "kırmızı" ||
                                                  color.toLowerCase() === "red"
                                                ? "#dc2626"
                                                : color.toLowerCase() ===
                                                    "mavi" ||
                                                  color.toLowerCase() === "blue"
                                                ? "#2563eb"
                                                : color.toLowerCase() ===
                                                    "yeşil" ||
                                                  color.toLowerCase() ===
                                                    "green"
                                                ? "#16a34a"
                                                : color.toLowerCase() ===
                                                    "sarı" ||
                                                  color.toLowerCase() ===
                                                    "yellow"
                                                ? "#eab308"
                                                : color.toLowerCase() ===
                                                    "mor" ||
                                                  color.toLowerCase() ===
                                                    "purple"
                                                ? "#9333ea"
                                                : color.toLowerCase() ===
                                                    "pembe" ||
                                                  color.toLowerCase() === "pink"
                                                ? "#ec4899"
                                                : color.toLowerCase() ===
                                                    "gri" ||
                                                  color.toLowerCase() === "gray"
                                                ? "#6b7280"
                                                : color.toLowerCase() ===
                                                    "kahverengi" ||
                                                  color.toLowerCase() ===
                                                    "brown"
                                                ? "#92400e"
                                                : "#9ca3af",
                                          }}
                                        />
                                        <span
                                          className="text-sm text-black capitalize"
                                          style={{
                                            fontFamily: "Inter, sans-serif",
                                          }}
                                        >
                                          {color}
                                        </span>
                                      </div>
                                    </label>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* Size filter */}
                          {filterData.variants.beden &&
                            filterData.variants.beden.length > 0 && (
                              <div>
                                <h4
                                  className="text-sm font-medium text-black mb-3"
                                  style={{ fontFamily: "Inter, sans-serif" }}
                                >
                                  {selectedCategory === "erkek-ayakkabi" ||
                                  selectedCategory === "kadin-ayakkabi"
                                    ? `SHOE SIZE (${selectedSizes.length} selected)`
                                    : `CLOTHING SIZE (${selectedSizes.length} selected)`}
                                </h4>
                                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                  {filterData.variants.beden.map((size) => (
                                    <label
                                      key={size}
                                      className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 p-1 rounded transition-colors"
                                    >
                                      <input
                                        type="checkbox"
                                        className="w-4 h-4 text-black focus:ring-black border-gray-300 rounded"
                                        checked={selectedSizes.includes(size)}
                                        onChange={(e) =>
                                          handleSizeChange(
                                            size,
                                            e.target.checked
                                          )
                                        }
                                      />
                                      <span
                                        className="text-sm text-black uppercase font-medium"
                                        style={{
                                          fontFamily: "Inter, sans-serif",
                                        }}
                                      >
                                        {size}
                                      </span>
                                    </label>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* Price Range */}
                          <div className="pt-4 border-t border-gray-200">
                            <h4
                              className="text-sm font-medium text-black mb-2"
                              style={{ fontFamily: "Inter, sans-serif" }}
                            >
                              PRICE RANGE
                            </h4>
                            <div className="text-xs text-gray-600">
                              ₺
                              {filterData.priceRange.min.toLocaleString(
                                "tr-TR"
                              )}{" "}
                              - ₺
                              {filterData.priceRange.max.toLocaleString(
                                "tr-TR"
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Sort dropdown */}
              <div className="flex items-center gap-2">
                <span
                  className="text-sm font-light tracking-wide uppercase text-black"
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  Sort by:
                </span>
                <Select value={sortBy} onValueChange={onSortChange}>
                  <SelectTrigger
                    className="w-40 border-none bg-transparent text-sm font-light uppercase text-black focus:ring-0 focus:outline-none"
                    style={{
                      fontFamily: "Inter, sans-serif",
                      boxShadow: "none",
                    }}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent
                    className="border border-gray-200"
                    style={{ boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)" }}
                  >
                    <SelectItem
                      value="featured"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      NEWEST
                    </SelectItem>
                    <SelectItem
                      value="price-low"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      PRICE: LOW TO HIGH
                    </SelectItem>
                    <SelectItem
                      value="price-high"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      PRICE: HIGH TO LOW
                    </SelectItem>
                    <SelectItem
                      value="name"
                      style={{ fontFamily: "Inter, sans-serif" }}
                    >
                      NAME A-Z
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
