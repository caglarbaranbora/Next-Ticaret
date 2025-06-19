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
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";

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
  const [editingCombination, setEditingCombination] = useState<number | null>(
    null
  );
  const { theme } = useAdminTheme();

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
    const updatedCombinations = combinations.filter(
      (combo) => !combo.variantValues.hasOwnProperty(variants[index].name)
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
    const updatedCombinations = combinations.filter(
      (combo) => combo.variantValues[variantName] !== removedValue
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
      combinations.map((combo) => JSON.stringify(combo.variantValues))
    );

    const newCombinations = allCombinations
      .filter((combo) => !existingCombinations.has(JSON.stringify(combo)))
      .map(
        (variantValues) =>
          ({
            variantValues,
            stock: 0,
            isActive: true,
          } as CreateVariantCombinationData)
      );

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
      <Card
        className={`${
          theme === "dark"
            ? "bg-gray-800 border-gray-700"
            : "bg-white border-gray-200"
        }`}
      >
        <CardHeader>
          <CardTitle
            className={`${theme === "dark" ? "text-white" : "text-gray-900"}`}
          >
            Varyant Tipleri
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Yeni Varyant Ekleme */}
          <div className="flex gap-2">
            <Input
              placeholder="Varyant tipi (örn: Renk, Beden)"
              value={newVariantName}
              onChange={(e) => setNewVariantName(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && addVariant()}
              className={`${
                theme === "dark"
                  ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                  : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
              }`}
            />
            <Button onClick={addVariant} size="sm">
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Mevcut Varyantlar */}
          {variants.map((variant, index) => (
            <div
              key={index}
              className={`border rounded-lg p-4 space-y-3 ${
                theme === "dark"
                  ? "border-gray-600 bg-gray-700"
                  : "border-gray-300 bg-gray-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <h4
                  className={`font-medium ${
                    theme === "dark" ? "text-white" : "text-gray-900"
                  }`}
                >
                  {variant.name}
                </h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => removeVariant(index)}
                  className={`${
                    theme === "dark"
                      ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                      : "border-gray-300 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Varyant Değerleri */}
              <div className="flex flex-wrap gap-2">
                {variant.values.map((value, valueIndex) => (
                  <Badge
                    key={valueIndex}
                    variant="secondary"
                    className={`gap-1 ${
                      theme === "dark"
                        ? "bg-gray-600 text-gray-200 hover:bg-gray-500"
                        : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                    }`}
                  >
                    {value}
                    <button
                      onClick={() => removeVariantValue(index, valueIndex)}
                      className={`ml-1 hover:text-red-500 ${
                        theme === "dark" ? "text-gray-300" : "text-gray-600"
                      }`}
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
                    onKeyPress={(e) =>
                      e.key === "Enter" && addVariantValue(index)
                    }
                    className={`${
                      theme === "dark"
                        ? "bg-gray-600 border-gray-500 text-white placeholder:text-gray-300"
                        : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
                    }`}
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
                    className={`${
                      theme === "dark"
                        ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                        : "border-gray-300 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingVariant(index)}
                  className={`${
                    theme === "dark"
                      ? "border-gray-600 text-gray-300 hover:bg-gray-600"
                      : "border-gray-300 text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Değer Ekle
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Kombinasyon Oluştur */}
      {variants.length > 0 && (
        <Card
          className={`${
            theme === "dark"
              ? "bg-gray-800 border-gray-700"
              : "bg-white border-gray-200"
          }`}
        >
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle
                className={`${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                Varyant Kombinasyonları
              </CardTitle>
              <Button onClick={generateCombinations} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Kombinasyonları Oluştur
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {combinations.length === 0 ? (
              <p
                className={`text-center py-8 ${
                  theme === "dark" ? "text-gray-400" : "text-gray-500"
                }`}
              >
                Henüz kombinasyon oluşturulmamış.
                <br />
                Yukarıdaki butona tıklayarak tüm kombinasyonları otomatik
                oluşturabilirsiniz.
              </p>
            ) : (
              <div className="space-y-4">
                {combinations.map((combination, index) => (
                  <div
                    key={index}
                    className={`border rounded-lg p-4 ${
                      theme === "dark"
                        ? "border-gray-600 bg-gray-700"
                        : "border-gray-300 bg-gray-50"
                    }`}
                  >
                    <div className="flex flex-col md:flex-row gap-4">
                      {/* Varyant Değerleri */}
                      <div className="flex-1">
                        <div className="flex flex-wrap gap-2 mb-2">
                          {Object.entries(combination.variantValues).map(
                            ([key, value]) => (
                              <Badge
                                key={key}
                                variant="outline"
                                className={`${
                                  theme === "dark"
                                    ? "border-gray-500 text-gray-200"
                                    : "border-gray-400 text-gray-700"
                                }`}
                              >
                                {key}: {value}
                              </Badge>
                            )
                          )}
                        </div>
                      </div>

                      {/* Stok Bilgisi */}
                      <div className="flex items-center gap-2">
                        <Label
                          className={`text-sm ${
                            theme === "dark" ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          Stok:
                        </Label>
                        <Input
                          type="number"
                          value={combination.stock}
                          onChange={(e) =>
                            updateCombination(
                              index,
                              "stock",
                              parseInt(e.target.value) || 0
                            )
                          }
                          className={`w-20 ${
                            theme === "dark"
                              ? "bg-gray-600 border-gray-500 text-white"
                              : "bg-white border-gray-300 text-gray-900"
                          }`}
                        />
                      </div>

                      {/* Aktif/Pasif */}
                      <div className="flex items-center gap-2">
                        <Label
                          className={`text-sm ${
                            theme === "dark" ? "text-gray-300" : "text-gray-700"
                          }`}
                        >
                          Durum:
                        </Label>
                        <Select
                          value={combination.isActive ? "active" : "inactive"}
                          onValueChange={(value) =>
                            updateCombination(
                              index,
                              "isActive",
                              value === "active"
                            )
                          }
                        >
                          <SelectTrigger
                            className={`w-32 ${
                              theme === "dark"
                                ? "bg-gray-600 border-gray-500 text-white"
                                : "bg-white border-gray-300 text-gray-900"
                            }`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent
                            className={`${
                              theme === "dark"
                                ? "bg-gray-700 border-gray-600"
                                : "bg-white border-gray-300"
                            }`}
                          >
                            <SelectItem
                              value="active"
                              className={`${
                                theme === "dark"
                                  ? "text-white hover:bg-gray-600"
                                  : "text-gray-900 hover:bg-gray-100"
                              }`}
                            >
                              Aktif
                            </SelectItem>
                            <SelectItem
                              value="inactive"
                              className={`${
                                theme === "dark"
                                  ? "text-white hover:bg-gray-600"
                                  : "text-gray-900 hover:bg-gray-100"
                              }`}
                            >
                              Pasif
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Sil Butonu */}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeCombination(index)}
                        className={`${
                          theme === "dark"
                            ? "border-gray-600 text-red-400 hover:bg-red-900 hover:border-red-700"
                            : "border-gray-300 text-red-600 hover:bg-red-50 hover:border-red-300"
                        }`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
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
