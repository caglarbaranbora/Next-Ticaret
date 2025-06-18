"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FilterCategory {
  id: string;
  name: string;
  slug: string;
  productCount: number;
}

interface ProductFiltersProps {
  categories: FilterCategory[];
  selectedCategories: string[];
  onCategoryChange: (category: string, checked: boolean) => void;
  selectedGender: string;
  onGenderChange: (gender: string) => void;
  priceRange: [number, number];
  onPriceChange: (range: [number, number]) => void;
  onClearFilters: () => void;
}

export default function ProductFilters({
  categories,
  selectedCategories,
  onCategoryChange,
  selectedGender,
  onGenderChange,
  priceRange,
  onPriceChange,
  onClearFilters,
}: ProductFiltersProps) {
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    gender: true,
    price: true,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const genderOptions = [
    { value: "", label: "All" },
    { value: "women", label: "Women" },
    { value: "men", label: "Men" },
    { value: "unisex", label: "Unisex" },
  ];

  return (
    <div className="w-full max-w-xs space-y-6">
      {/* Category Filter */}
      <div className="border-b border-gray-200 pb-6">
        <button
          onClick={() => toggleSection("category")}
          className="flex items-center justify-between w-full text-left font-medium text-black mb-4"
        >
          CATEGORY
          {expandedSections.category ? (
            <ChevronUp size={16} />
          ) : (
            <ChevronDown size={16} />
          )}
        </button>

        {expandedSections.category && (
          <div className="space-y-3">
            {categories.map((category) => (
              <label
                key={category.id}
                className="flex items-center space-x-3 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category.slug)}
                  onChange={(e) =>
                    onCategoryChange(category.slug, e.target.checked)
                  }
                  className="w-4 h-4 border border-gray-300 rounded-none accent-black"
                />
                <span className="text-sm text-gray-700 group-hover:text-black transition-colors">
                  {category.name} ({category.productCount})
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Gender Filter */}
      <div className="border-b border-gray-200 pb-6">
        <button
          onClick={() => toggleSection("gender")}
          className="flex items-center justify-between w-full text-left font-medium text-black mb-4"
        >
          GENDER
          {expandedSections.gender ? (
            <ChevronUp size={16} />
          ) : (
            <ChevronDown size={16} />
          )}
        </button>

        {expandedSections.gender && (
          <div className="space-y-3">
            {genderOptions.map((option) => (
              <label
                key={option.value}
                className="flex items-center space-x-3 cursor-pointer group"
              >
                <input
                  type="radio"
                  name="gender"
                  value={option.value}
                  checked={selectedGender === option.value}
                  onChange={() => onGenderChange(option.value)}
                  className="w-4 h-4 border border-gray-300 accent-black"
                />
                <span className="text-sm text-gray-700 group-hover:text-black transition-colors">
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Price Filter */}
      <div className="border-b border-gray-200 pb-6">
        <button
          onClick={() => toggleSection("price")}
          className="flex items-center justify-between w-full text-left font-medium text-black mb-4"
        >
          PRICE
          {expandedSections.price ? (
            <ChevronUp size={16} />
          ) : (
            <ChevronDown size={16} />
          )}
        </button>

        {expandedSections.price && (
          <div className="space-y-4">
            <div className="px-3">
              <input
                type="range"
                min="0"
                max="5000"
                step="100"
                value={priceRange[1]}
                onChange={(e) =>
                  onPriceChange([priceRange[0], parseInt(e.target.value)])
                }
                className="w-full h-1 bg-gray-200 rounded-none appearance-none cursor-pointer accent-black"
              />
            </div>
            <div className="flex items-center justify-between text-sm text-gray-600">
              <span>₺{priceRange[0]}</span>
              <span>₺{priceRange[1]}</span>
            </div>
          </div>
        )}
      </div>

      {/* Clear Filters */}
      <Button
        onClick={onClearFilters}
        variant="outline"
        className="w-full border-black text-black hover:bg-black hover:text-white transition-colors"
      >
        CLEAR ALL FILTERS
      </Button>
    </div>
  );
}
