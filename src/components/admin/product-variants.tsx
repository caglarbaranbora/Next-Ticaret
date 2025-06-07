"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, X, Edit, Save } from "lucide-react";
import { VariantOption, CreateVariantCombinationData } from "@/types/product";

interface ProductVariantsProps {
  variants: VariantOption[];
  onVariantsChange: (variants: VariantOption[]) => void;
  combinations: CreateVariantCombinationData[];
  onCombinationsChange: (combinations: CreateVariantCombinationData[]) => void;
}

export default function ProductVariants({
  variants,
  onVariantsChange,
  combinations,
  onCombinationsChange,
}: ProductVariantsProps) {
  const [editingVariant, setEditingVariant] = useState<number | null>(null);
  const [newVariantName, setNewVariantName] = useState("");
  const [newVariantValue, setNewVariantValue] = useState("");
  const [editingCombination, setEditingCombination] = useState<number | null>(null);

  // Varyant tipi ekleme
  const addVariant = () => {
    if (newVariantName.trim()) {
      const newVariant: VariantOption = {
        name: newVariantName.trim(),
        values: [],
      };
      onVariantsChange([...variants, newVariant]);
      setNewVariantName("");
    }
  };

  // Varyant tipini kaldırma
  const removeVariant = (index: number) => {
    const updatedVariants = variants.filter((_, i) => i !== index);
    onVariantsChange(updatedVariants);
    
    // Bu varyant tipini kullanan kombinasyonları da kaldır
    const updatedCombinations = combinations.filter(combo => 
      !combo.variantValues.hasOwnProperty(variants[index].name)
    );
    onCombinationsChange(updatedCombinations);
  };

  // Varyant değeri ekleme
  const addVariantValue = (variantIndex: number) => {
    if (newVariantValue.trim()) {
      const updatedVariants = [...variants];
      updatedVariants[variantIndex].values.push(newVariantValue.trim());
      onVariantsChange(updatedVariants);
      setNewVariantValue("");
      setEditingVariant(null);
    }
  };

  // Varyant değerini kaldırma
  const removeVariantValue = (variantIndex: number, valueIndex: number) => {
    const updatedVariants = [...variants];
    const removedValue = updatedVariants[variantIndex].values[valueIndex];
    updatedVariants[variantIndex].values.splice(valueIndex, 1);
    onVariantsChange(updatedVariants);

    // Bu değeri kullanan kombinasyonları kaldır
    const variantName = variants[variantIndex].name;
    const updatedCombinations = combinations.filter(combo => 
      combo.variantValues[variantName] !== removedValue
    );
    onCombinationsChange(updatedCombinations);
  };

  // Tüm varyant kombinasyonlarını oluştur
  const generateCombinations = () => {
    if (variants.length === 0) return;

    const generateRecursive = (
      index: number,
      current: Record<string, string>
    ): Record<string, string>[] => {
      if (index >= variants.length) {
        return [current];
      }

      const variant = variants[index];
      const results: Record<string, string>[] = [];

      for (const value of variant.values) {
        const newCurrent = { ...current, [variant.name]: value };
        results.push(...generateRecursive(index + 1, newCurrent));
      }

      return results;
    };

    const allCombinations = generateRecursive(0, {});
    
    // Mevcut kombinasyonları koru, yeni olanları ekle
    const existingCombinations = new Set(
      combinations.map(combo => JSON.stringify(combo.variantValues))
    );

    const newCombinations = allCombinations
      .filter(combo => !existingCombinations.has(JSON.stringify(combo)))
      .map(variantValues => ({
        variantValues,
        stock: 0,
        isActive: true,
      } as CreateVariantCombinationData));

    onCombinationsChange([...combinations, ...newCombinations]);
  };

  // Kombinasyon güncelleme
  const updateCombination = (index: number, field: string, value: any) => {
    const updatedCombinations = [...combinations];
    updatedCombinations[index] = {
      ...updatedCombinations[index],
      [field]: value,
    };
    onCombinationsChange(updatedCombinations);
  };

  // Kombinasyon kaldırma
  const removeCombination = (index: number) => {
    const updatedCombinations = combinations.filter((_, i) => i !== index);
    onCombinationsChange(updatedCombinations);
  };

  return (
    <div className="space-y-6">
      {/* Varyant Tipleri */}
      <Card>
        <CardHeader>
          <CardTitle>Varyant Tipleri</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Yeni Varyant Ekleme */}
          <div className="flex gap-2">
            <Input
              placeholder="Varyant tipi (örn: Renk, Beden)"
              value={newVariantName}
              onChange={(e) => setNewVariantName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addVariant()}
            />
            <Button onClick={addVariant} size="sm">
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Mevcut Varyantlar */}
          {variants.map((variant, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">{variant.name}</h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeVariant(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Varyant Değerleri */}
              <div className="flex flex-wrap gap-2">
                {variant.values.map((value, valueIndex) => (
                  <Badge key={valueIndex} variant="secondary" className="gap-1">
                    {value}
                    <button
                      onClick={() => removeVariantValue(index, valueIndex)}
                      className="ml-1 hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>

              {/* Yeni Değer Ekleme */}
              {editingVariant === index ? (
                <div className="flex gap-2">
                  <Input
                    placeholder="Değer (örn: Kırmızı, L)"
                    value={newVariantValue}
                    onChange={(e) => setNewVariantValue(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && addVariantValue(index)}
                    autoFocus
                  />
                  <Button onClick={() => addVariantValue(index)} size="sm">
                    <Save className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setEditingVariant(null);
                      setNewVariantValue("");
                    }}
                    size="sm"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingVariant(index)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Değer Ekle
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Varyant Kombinasyonları */}
      {variants.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Varyant Kombinasyonları</CardTitle>
              <Button onClick={generateCombinations} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Kombinasyonları Oluştur
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {combinations.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                Henüz varyant kombinasyonu oluşturulmamış.
              </p>
            ) : (
              <div className="space-y-4">
                {combinations.map((combination, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex flex-wrap gap-2">
                        {Object.entries(combination.variantValues).map(([key, value]) => (
                          <Badge key={key} variant="outline">
                            {key}: {value}
                          </Badge>
                        ))}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeCombination(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <Label>Stok *</Label>
                        <Input
                          type="number"
                          min="0"
                          value={combination.stock}
                          onChange={(e) =>
                            updateCombination(index, "stock", parseInt(e.target.value) || 0)
                          }
                        />
                      </div>

                      <div>
                        <Label>Fiyat</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={combination.price || ""}
                          onChange={(e) =>
                            updateCombination(
                              index,
                              "price",
                              e.target.value ? parseFloat(e.target.value) : undefined
                            )
                          }
                          placeholder="Ana fiyatı kullan"
                        />
                      </div>

                      <div>
                        <Label>SKU</Label>
                        <Input
                          value={combination.sku || ""}
                          onChange={(e) =>
                            updateCombination(index, "sku", e.target.value || undefined)
                          }
                          placeholder="Otomatik oluşturulacak"
                        />
                      </div>

                      <div className="flex items-end">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={combination.isActive}
                            onChange={(e) =>
                              updateCombination(index, "isActive", e.target.checked)
                            }
                            className="rounded"
                          />
                          <span className="text-sm">Aktif</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
} 