"use client";

import { useState, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StickyFiltersProps {
  sortBy: string;
  onSortChange: (value: string) => void;
  totalProducts: number;
  categoryTitle: string;
}

export default function StickyFilters({
  sortBy,
  onSortChange,
  totalProducts,
  categoryTitle,
}: StickyFiltersProps) {
  const [isSticky, setIsSticky] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const heroHeight = 500;
      setIsSticky(window.scrollY > heroHeight);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleMouseEnter = (dropdown: string) => {
    setActiveDropdown(dropdown);
  };

  const handleMouseLeave = () => {
    setActiveDropdown(null);
  };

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
              <div
                className="relative"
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
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-200 shadow-lg z-50">
                    <div className="py-2">
                      <a
                        href="#"
                        className="block px-4 py-2 text-sm text-black hover:bg-gray-50"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        HANDBAGS
                      </a>
                      <a
                        href="#"
                        className="block px-4 py-2 text-sm text-black hover:bg-gray-50"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        SHOES
                      </a>
                      <a
                        href="#"
                        className="block px-4 py-2 text-sm text-black hover:bg-gray-50"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        CLOTHING
                      </a>
                      <a
                        href="#"
                        className="block px-4 py-2 text-sm text-black hover:bg-gray-50"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        ACCESSORIES
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Line dropdown */}
              <div
                className="relative"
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
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-200 shadow-lg z-50">
                    <div className="py-2">
                      <a
                        href="#"
                        className="block px-4 py-2 text-sm text-black hover:bg-gray-50"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        GG MARMONT
                      </a>
                      <a
                        href="#"
                        className="block px-4 py-2 text-sm text-black hover:bg-gray-50"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        DIONYSUS
                      </a>
                      <a
                        href="#"
                        className="block px-4 py-2 text-sm text-black hover:bg-gray-50"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        JACKIE 1961
                      </a>
                      <a
                        href="#"
                        className="block px-4 py-2 text-sm text-black hover:bg-gray-50"
                        style={{ fontFamily: "Inter, sans-serif" }}
                      >
                        HORSEBIT 1955
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {/* Filters dropdown */}
              <div
                className="relative"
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
                  <div className="absolute top-full right-0 mt-2 w-64 bg-white border border-gray-200 shadow-lg z-50">
                    <div className="py-4 px-6">
                      <div className="space-y-4">
                        <div>
                          <h4
                            className="text-sm font-medium text-black mb-2"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          >
                            COLOR
                          </h4>
                          <div className="space-y-1">
                            <label className="flex items-center gap-2">
                              <input type="checkbox" className="w-4 h-4" />
                              <span
                                className="text-sm text-black"
                                style={{ fontFamily: "Inter, sans-serif" }}
                              >
                                Black
                              </span>
                            </label>
                            <label className="flex items-center gap-2">
                              <input type="checkbox" className="w-4 h-4" />
                              <span
                                className="text-sm text-black"
                                style={{ fontFamily: "Inter, sans-serif" }}
                              >
                                Brown
                              </span>
                            </label>
                            <label className="flex items-center gap-2">
                              <input type="checkbox" className="w-4 h-4" />
                              <span
                                className="text-sm text-black"
                                style={{ fontFamily: "Inter, sans-serif" }}
                              >
                                White
                              </span>
                            </label>
                          </div>
                        </div>
                        <div>
                          <h4
                            className="text-sm font-medium text-black mb-2"
                            style={{ fontFamily: "Inter, sans-serif" }}
                          >
                            SIZE
                          </h4>
                          <div className="space-y-1">
                            <label className="flex items-center gap-2">
                              <input type="checkbox" className="w-4 h-4" />
                              <span
                                className="text-sm text-black"
                                style={{ fontFamily: "Inter, sans-serif" }}
                              >
                                Small
                              </span>
                            </label>
                            <label className="flex items-center gap-2">
                              <input type="checkbox" className="w-4 h-4" />
                              <span
                                className="text-sm text-black"
                                style={{ fontFamily: "Inter, sans-serif" }}
                              >
                                Medium
                              </span>
                            </label>
                            <label className="flex items-center gap-2">
                              <input type="checkbox" className="w-4 h-4" />
                              <span
                                className="text-sm text-black"
                                style={{ fontFamily: "Inter, sans-serif" }}
                              >
                                Large
                              </span>
                            </label>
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
