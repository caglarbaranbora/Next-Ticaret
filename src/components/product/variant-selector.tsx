"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductVariant, ProductVariantCombination } from "@/types/product";

interface VariantSelectorProps {
  variants: ProductVariant[];
  variantCombinations: ProductVariantCombination[];
  onVariantChange: (selectedVariants: Record<string, string>, combination: ProductVariantCombination | null) => void;
}

export default function VariantSelector({
  variants,
  variantCombinations,
  onVariantChange,
}: VariantSelectorProps) {
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [availableCombination, setAvailableCombination] = useState<ProductVariantCombination | null>(null);

  // Varyant tiplerini grupla
  const variantTypes = variants.reduce((acc, variant) => {
    if (!acc[variant.name]) {
      acc[variant.name] = [];
    }
    acc[variant.name].push(variant.value);
    return acc;
  }, {} as Record<string, string[]>);

  // Seçilen varyantlara göre mevcut kombinasyonu bul
  useEffect(() => {
    const variantTypeNames = Object.keys(variantTypes);
    const selectedVariantNames = Object.keys(selectedVariants);

    // Tüm varyant tipleri seçildi mi kontrol et
    if (selectedVariantNames.length === variantTypeNames.length) {
      const combination = variantCombinations.find(combo => {
        return Object.entries(selectedVariants).every(([key, value]) => 
          combo.variantValues[key] === value
        );
      });
      setAvailableCombination(combination || null);
      onVariantChange(selectedVariants, combination || null);
    } else {
      setAvailableCombination(null);
      onVariantChange(selectedVariants, null);
    }
  }, [selectedVariants, variantCombinations, variantTypes, onVariantChange]);

  // Varyant seçimi
  const handleVariantSelect = (variantType: string, value: string) => {
    setSelectedVariants(prev => ({
      ...prev,
      [variantType]: value,
    }));
  };

  // Belirli bir varyant değerinin seçilebilir olup olmadığını kontrol et
  const isVariantAvailable = (variantType: string, value: string) => {
    const testSelection = { ...selectedVariants, [variantType]: value };
    
    // Bu seçimle uyumlu en az bir kombinasyon var mı?
    return variantCombinations.some(combo => {
      return Object.entries(testSelection).every(([key, val]) => 
        combo.variantValues[key] === val
      ) && combo.stock > 0 && combo.isActive;
    });
  };

  if (Object.keys(variantTypes).length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {Object.entries(variantTypes).map(([variantType, values]) => (
        <div key={variantType} className="space-y-3">
          <div className="flex items-center gap-2">
            <h4 className="font-medium text-gray-900">{variantType}:</h4>
            {selectedVariants[variantType] && (
              <Badge variant="secondary">
                {selectedVariants[variantType]}
              </Badge>
            )}
          </div>
          
          <div className="flex flex-wrap gap-2">
            {values.map((value) => {
              const isSelected = selectedVariants[variantType] === value;
              const isAvailable = isVariantAvailable(variantType, value);
              
              return (
                <Button
                  key={value}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  disabled={!isAvailable}
                  onClick={() => handleVariantSelect(variantType, value)}
                  className={`
                    ${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}
                    ${isSelected ? 'ring-2 ring-blue-500' : ''}
                  `}
                >
                  {value}
                  {!isAvailable && (
                    <span className="ml-1 text-xs">(Stokta Yok)</span>
                  )}
                </Button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Seçilen kombinasyon bilgisi */}
      {availableCombination && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-800">
                Seçilen Varyant
              </p>
              <div className="flex gap-2 mt-1">
                {Object.entries(selectedVariants).map(([key, value]) => (
                  <Badge key={key} variant="outline" className="text-green-700 border-green-300">
                    {key}: {value}
                  </Badge>
                ))}
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-green-600">
                Stok: {availableCombination.stock} adet
              </p>
              {availableCombination.price && (
                <p className="text-lg font-bold text-green-800">
                  {new Intl.NumberFormat("tr-TR", {
                    style: "currency",
                    currency: "TRY",
                  }).format(availableCombination.price)}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Varyant seçimi tamamlanmadıysa uyarı */}
      {Object.keys(selectedVariants).length < Object.keys(variantTypes).length && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800">
            Lütfen tüm varyant seçeneklerini seçin.
          </p>
        </div>
      )}
    </div>
  );
} 