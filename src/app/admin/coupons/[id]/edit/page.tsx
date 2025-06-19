"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Save, Loader2 } from "lucide-react";
import Link from "next/link";
import { useAdminTheme } from "@/lib/hooks/useAdminTheme";

interface CouponData {
  id: string;
  code: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minAmount: number | null;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  validFrom: string;
  validUntil: string;
  createdAt: string;
  updatedAt: string;
}

export default function EditCouponPage() {
  const router = useRouter();
  const params = useParams();
  const { theme } = useAdminTheme();
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [coupon, setCoupon] = useState<CouponData | null>(null);
  const [formData, setFormData] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
    discountValue: "",
    minAmount: "",
    maxDiscount: "",
    usageLimit: "",
    isActive: true,
    validFrom: "",
    validUntil: "",
  });

  useEffect(() => {
    if (params.id) {
      fetchCoupon();
    }
  }, [params.id]);

  const fetchCoupon = async () => {
    try {
      setFetchLoading(true);
      const res = await fetch(`/api/admin/coupons/${params.id}`, {
        credentials: "include",
      });

      if (res.ok) {
        const couponData = await res.json();
        setCoupon(couponData);

        // Populate form data
        setFormData({
          code: couponData.code,
          description: couponData.description || "",
          discountType: couponData.discountType,
          discountValue: couponData.discountValue.toString(),
          minAmount: couponData.minAmount
            ? couponData.minAmount.toString()
            : "",
          maxDiscount: couponData.maxDiscount
            ? couponData.maxDiscount.toString()
            : "",
          usageLimit: couponData.usageLimit
            ? couponData.usageLimit.toString()
            : "",
          isActive: couponData.isActive,
          validFrom: new Date(couponData.validFrom).toISOString().slice(0, 16),
          validUntil: new Date(couponData.validUntil)
            .toISOString()
            .slice(0, 16),
        });
      } else {
        toast.error("Kupon bulunamadı");
        router.push("/admin/coupons");
      }
    } catch (error) {
      console.error("Failed to fetch coupon:", error);
      toast.error("Kupon yüklenirken hata oluştu");
      router.push("/admin/coupons");
    } finally {
      setFetchLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.code.trim()) {
      toast.error("Kupon kodu gerekli");
      return;
    }

    if (!formData.discountValue || parseFloat(formData.discountValue) <= 0) {
      toast.error("İndirim değeri gerekli ve 0'dan büyük olmalı");
      return;
    }

    if (!formData.validFrom || !formData.validUntil) {
      toast.error("Başlangıç ve bitiş tarihleri gerekli");
      return;
    }

    if (new Date(formData.validFrom) >= new Date(formData.validUntil)) {
      toast.error("Bitiş tarihi başlangıç tarihinden sonra olmalı");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        code: formData.code.trim().toUpperCase(),
        description: formData.description.trim() || null,
        discountType: formData.discountType,
        discountValue: parseFloat(formData.discountValue),
        minAmount: formData.minAmount ? parseFloat(formData.minAmount) : null,
        maxDiscount: formData.maxDiscount
          ? parseFloat(formData.maxDiscount)
          : null,
        usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : null,
        isActive: formData.isActive,
        validFrom: new Date(formData.validFrom).toISOString(),
        validUntil: new Date(formData.validUntil).toISOString(),
      };

      const res = await fetch(`/api/admin/coupons/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success("Kupon başarıyla güncellendi");
        router.push("/admin/coupons");
      } else {
        const error = await res.json();
        toast.error(error.error || "Kupon güncellenirken hata oluştu");
      }
    } catch (error) {
      console.error("Failed to update coupon:", error);
      toast.error("Kupon güncellenirken hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (fetchLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin" />
          <span
            className={`${theme === "dark" ? "text-white" : "text-gray-900"}`}
          >
            Kupon yükleniyor...
          </span>
        </div>
      </div>
    );
  }

  if (!coupon) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className={`${
            theme === "dark"
              ? "text-gray-300 hover:bg-gray-700"
              : "text-gray-700 hover:bg-gray-100"
          }`}
        >
          <Link href="/admin/coupons">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Geri
          </Link>
        </Button>
        <div>
          <h1
            className={`text-3xl font-bold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}
          >
            Kupon Düzenle
          </h1>
          <p
            className={`${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}
          >
            {coupon.code} kuponunu düzenleyin
          </p>
        </div>
      </div>

      {/* Usage Stats */}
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
            Kullanım İstatistikleri
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Toplam Kullanım
              </p>
              <p
                className={`text-2xl font-bold ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                {coupon.usedCount}
              </p>
            </div>
            <div>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Kullanım Limiti
              </p>
              <p
                className={`text-2xl font-bold ${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                {coupon.usageLimit || "∞"}
              </p>
            </div>
            <div>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Oluşturulma
              </p>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}
              >
                {new Date(coupon.createdAt).toLocaleDateString("tr-TR")}
              </p>
            </div>
            <div>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-400" : "text-gray-600"
                }`}
              >
                Son Güncelleme
              </p>
              <p
                className={`text-sm ${
                  theme === "dark" ? "text-gray-300" : "text-gray-700"
                }`}
              >
                {new Date(coupon.updatedAt).toLocaleDateString("tr-TR")}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Temel Bilgiler */}
          <Card
            className={`${
              theme === "dark"
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <CardHeader>
              <CardTitle
                className={`${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                Temel Bilgiler
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label
                  htmlFor="code"
                  className={`${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Kupon Kodu *
                </Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => handleInputChange("code", e.target.value)}
                  placeholder="INDIRIM20"
                  className={`${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                      : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
                  }`}
                />
                {coupon.usedCount > 0 && (
                  <p
                    className={`text-xs mt-1 ${
                      theme === "dark" ? "text-yellow-400" : "text-yellow-600"
                    }`}
                  >
                    ⚠️ Bu kupon {coupon.usedCount} kez kullanıldığı için kod
                    değişikliği önerilmez
                  </p>
                )}
              </div>

              <div>
                <Label
                  htmlFor="description"
                  className={`${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Açıklama
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    handleInputChange("description", e.target.value)
                  }
                  placeholder="Kupon açıklaması..."
                  rows={3}
                  className={`${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                      : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
                  }`}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label
                  className={`${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Aktif
                </Label>
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(checked) =>
                    handleInputChange("isActive", checked)
                  }
                />
              </div>
            </CardContent>
          </Card>

          {/* İndirim Ayarları */}
          <Card
            className={`${
              theme === "dark"
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <CardHeader>
              <CardTitle
                className={`${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                İndirim Ayarları
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label
                  className={`${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  İndirim Türü *
                </Label>
                <Select
                  value={formData.discountType}
                  onValueChange={(value: "PERCENTAGE" | "FIXED") =>
                    handleInputChange("discountType", value)
                  }
                >
                  <SelectTrigger
                    className={`${
                      theme === "dark"
                        ? "bg-gray-700 border-gray-600 text-white"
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
                      value="PERCENTAGE"
                      className={`${
                        theme === "dark"
                          ? "text-white hover:bg-gray-600"
                          : "text-gray-900 hover:bg-gray-100"
                      }`}
                    >
                      Yüzde (%)
                    </SelectItem>
                    <SelectItem
                      value="FIXED"
                      className={`${
                        theme === "dark"
                          ? "text-white hover:bg-gray-600"
                          : "text-gray-900 hover:bg-gray-100"
                      }`}
                    >
                      Sabit Tutar (₺)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label
                  htmlFor="discountValue"
                  className={`${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  İndirim Değeri *{" "}
                  {formData.discountType === "PERCENTAGE" ? "(%)" : "(₺)"}
                </Label>
                <Input
                  id="discountValue"
                  type="number"
                  min="0"
                  step={formData.discountType === "PERCENTAGE" ? "1" : "0.01"}
                  max={
                    formData.discountType === "PERCENTAGE" ? "100" : undefined
                  }
                  value={formData.discountValue}
                  onChange={(e) =>
                    handleInputChange("discountValue", e.target.value)
                  }
                  placeholder={
                    formData.discountType === "PERCENTAGE" ? "20" : "50.00"
                  }
                  className={`${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                      : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
                  }`}
                />
              </div>

              <div>
                <Label
                  htmlFor="minAmount"
                  className={`${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Minimum Tutar (₺)
                </Label>
                <Input
                  id="minAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.minAmount}
                  onChange={(e) =>
                    handleInputChange("minAmount", e.target.value)
                  }
                  placeholder="100.00"
                  className={`${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                      : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
                  }`}
                />
              </div>

              {formData.discountType === "PERCENTAGE" && (
                <div>
                  <Label
                    htmlFor="maxDiscount"
                    className={`${
                      theme === "dark" ? "text-gray-300" : "text-gray-700"
                    }`}
                  >
                    Maksimum İndirim (₺)
                  </Label>
                  <Input
                    id="maxDiscount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.maxDiscount}
                    onChange={(e) =>
                      handleInputChange("maxDiscount", e.target.value)
                    }
                    placeholder="200.00"
                    className={`${
                      theme === "dark"
                        ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                        : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
                    }`}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Kullanım Ayarları */}
          <Card
            className={`${
              theme === "dark"
                ? "bg-gray-800 border-gray-700"
                : "bg-white border-gray-200"
            }`}
          >
            <CardHeader>
              <CardTitle
                className={`${
                  theme === "dark" ? "text-white" : "text-gray-900"
                }`}
              >
                Kullanım Ayarları
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label
                  htmlFor="usageLimit"
                  className={`${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Kullanım Limiti
                </Label>
                <Input
                  id="usageLimit"
                  type="number"
                  min="1"
                  value={formData.usageLimit}
                  onChange={(e) =>
                    handleInputChange("usageLimit", e.target.value)
                  }
                  placeholder="Sınırsız için boş bırakın"
                  className={`${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white placeholder:text-gray-400"
                      : "bg-white border-gray-300 text-gray-900 placeholder:text-gray-500"
                  }`}
                />
                {coupon.usedCount > 0 &&
                  formData.usageLimit !== "" &&
                  parseInt(formData.usageLimit) < coupon.usedCount && (
                    <p
                      className={`text-xs mt-1 ${
                        theme === "dark" ? "text-red-400" : "text-red-600"
                      }`}
                    >
                      ⚠️ Kullanım limiti mevcut kullanım sayısından (
                      {coupon.usedCount}) az olamaz
                    </p>
                  )}
              </div>

              <div>
                <Label
                  htmlFor="validFrom"
                  className={`${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Başlangıç Tarihi *
                </Label>
                <Input
                  id="validFrom"
                  type="datetime-local"
                  value={formData.validFrom}
                  onChange={(e) =>
                    handleInputChange("validFrom", e.target.value)
                  }
                  className={`${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  }`}
                />
              </div>

              <div>
                <Label
                  htmlFor="validUntil"
                  className={`${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Bitiş Tarihi *
                </Label>
                <Input
                  id="validUntil"
                  type="datetime-local"
                  value={formData.validUntil}
                  onChange={(e) =>
                    handleInputChange("validUntil", e.target.value)
                  }
                  className={`${
                    theme === "dark"
                      ? "bg-gray-700 border-gray-600 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  }`}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/coupons")}
            className={`${
              theme === "dark"
                ? "border-gray-600 text-gray-300 hover:bg-gray-700"
                : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            İptal
          </Button>
          <Button
            type="submit"
            disabled={
              loading ||
              (coupon.usedCount > 0 &&
                formData.usageLimit !== "" &&
                parseInt(formData.usageLimit) < coupon.usedCount)
            }
            className={`${loading ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Güncelleniyor...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Kupon Güncelle
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
