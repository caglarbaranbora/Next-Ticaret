"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
  ArrowRight,
  Tag,
  X,
  Truck,
  Shield,
  Gift,
  Heart,
  RotateCcw,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function CartPage() {
  const {
    items,
    getTotalItems,
    getSubtotal,
    getDiscountAmount,
    getTotal,
    appliedCoupon,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
    syncWithBackend,
  } = useCartStore();

  const totalItems = getTotalItems();
  const subtotal = getSubtotal();
  const discountAmount = getDiscountAmount();
  const total = getTotal();

  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(true);

  useEffect(() => {
    syncWithBackend();
  }, [syncWithBackend]);

  useEffect(() => {
    if (selectAll) {
      setSelectedItems(items.map((item) => item.id));
    } else {
      setSelectedItems([]);
    }
  }, [selectAll, items]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const handleQuantityChange = (itemId: string, newQuantity: number) => {
    updateQuantity(itemId, newQuantity);
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;

    try {
      setCouponLoading(true);
      const response = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code: couponCode,
          subtotal,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        applyCoupon(data.coupon);
        setCouponCode("");
        toast.success("Kupon başarıyla uygulandı!");
      } else {
        const error = await response.json();
        toast.error(error.error || "Kupon kodu geçersiz");
      }
    } catch (error) {
      console.error("Apply coupon error:", error);
      toast.error("Kupon kodu doğrulanamadı");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
  };

  const handleClearCart = () => {
    if (confirm("Sepetinizi temizlemek istediğinizden emin misiniz?")) {
      clearCart();
    }
  };

  const handleItemSelect = (itemId: string, checked: boolean) => {
    if (checked) {
      setSelectedItems([...selectedItems, itemId]);
    } else {
      setSelectedItems(selectedItems.filter((id) => id !== itemId));
      setSelectAll(false);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <div className="w-32 h-32 mx-auto bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mb-6">
              <ShoppingCart className="h-16 w-16 text-gray-400" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Sepetiniz Boş
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
              Alışverişe başlamak için binlerce ürünümüzü keşfedin
            </p>
            <Button
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white"
              asChild
            >
              <Link href="/products">Alışverişe Başla</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          <Link href="/" className="hover:text-orange-600">
            Ana Sayfa
          </Link>
          <span className="mx-2">›</span>
          <span className="text-gray-900 dark:text-white">Sepetiniz</span>
        </nav>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Alışveriş Sepeti
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {totalItems} ürün
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleClearCart}
            className="text-red-600 border-red-600 hover:bg-red-50 dark:hover:bg-red-950"
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Sepeti Temizle
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Cart Items */}
          <div className="lg:col-span-3">
            <Card className="bg-white dark:bg-gray-800 shadow-sm">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={selectAll}
                      onCheckedChange={handleSelectAll}
                    />
                    <Label className="text-sm font-medium text-gray-900 dark:text-white">
                      Tümünü Seç ({items.length} ürün)
                    </Label>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    Fiyat
                  </div>
                </div>
              </CardHeader>
              <Separator />
              <CardContent className="p-0">
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {items.map((item, index) => (
                    <div
                      key={item.id}
                      className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <div className="flex items-start space-x-4">
                        {/* Checkbox */}
                        <div className="pt-1">
                          <Checkbox
                            checked={selectedItems.includes(item.id)}
                            onCheckedChange={(checked) =>
                              handleItemSelect(item.id, checked as boolean)
                            }
                          />
                        </div>

                        {/* Product Image */}
                        <div className="w-24 h-24 relative bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <ShoppingCart className="h-8 w-8" />
                            </div>
                          )}
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <Link
                            href={`/products/${item.slug}`}
                            className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-medium text-sm line-clamp-2"
                          >
                            {item.title}
                          </Link>

                          {item.variantInfo && (
                            <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                              {Object.entries(item.variantInfo).map(
                                ([key, value]) => (
                                  <span key={key} className="mr-2">
                                    {key}: {value}
                                  </span>
                                )
                              )}
                            </div>
                          )}

                          <div className="mt-2 text-xs text-green-600">
                            <div className="flex items-center">
                              <Truck className="h-3 w-3 mr-1" />
                              Ücretsiz teslimat
                            </div>
                          </div>

                          {item.stock > 0 ? (
                            <div className="mt-1 text-xs text-green-600">
                              Stokta var
                            </div>
                          ) : (
                            <div className="mt-1 text-xs text-red-600">
                              Stokta yok
                            </div>
                          )}

                          {/* Quantity Controls */}
                          <div className="flex items-center gap-4 mt-3">
                            <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() =>
                                  handleQuantityChange(
                                    item.id,
                                    item.quantity - 1
                                  )
                                }
                                disabled={item.quantity <= 1}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="w-8 text-center text-sm">
                                {item.quantity}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                onClick={() =>
                                  handleQuantityChange(
                                    item.id,
                                    item.quantity + 1
                                  )
                                }
                                disabled={item.quantity >= item.stock}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>

                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(item.id)}
                              className="text-gray-600 hover:text-red-600 text-xs"
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Sil
                            </Button>

                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-gray-600 hover:text-orange-600 text-xs"
                            >
                              <Heart className="h-3 w-3 mr-1" />
                              Favoriler
                            </Button>
                          </div>
                        </div>

                        {/* Price */}
                        <div className="text-right flex-shrink-0">
                          <div className="text-lg font-bold text-gray-900 dark:text-white">
                            {formatCurrency(item.price * item.quantity)}
                          </div>
                          {item.comparePrice &&
                            item.comparePrice > item.price && (
                              <div className="text-sm text-gray-500 line-through">
                                {formatCurrency(
                                  item.comparePrice * item.quantity
                                )}
                              </div>
                            )}
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {formatCurrency(item.price)} / adet
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Services */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <Truck className="h-8 w-8 text-green-600" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Ücretsiz Teslimat
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    150₺ ve üzeri
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <RotateCcw className="h-8 w-8 text-blue-600" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Kolay İade
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    30 gün içinde
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                <Shield className="h-8 w-8 text-purple-600" />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    Güvenli Ödeme
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    256-bit SSL
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            {/* Coupon */}
            <Card className="bg-white dark:bg-gray-800 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-gray-900 dark:text-white">
                  <Tag className="inline h-5 w-5 mr-2" />
                  Kupon Kodu
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-green-800 dark:text-green-400">
                        {appliedCoupon.code}
                      </div>
                      <div className="text-xs text-green-600 dark:text-green-500">
                        {appliedCoupon.description}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveCoupon}
                      className="text-green-600 hover:text-green-800 p-1"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Input
                      placeholder="Kupon kodunuzu girin"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && handleApplyCoupon()
                      }
                    />
                    <Button
                      onClick={handleApplyCoupon}
                      disabled={!couponCode.trim() || couponLoading}
                      className="w-full"
                      variant="outline"
                    >
                      {couponLoading ? "Kontrol Ediliyor..." : "Kuponu Uygula"}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card className="bg-white dark:bg-gray-800 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-gray-900 dark:text-white">
                  Sipariş Özeti
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Ara Toplam ({totalItems} ürün)
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Teslimat
                    </span>
                    <span className="text-green-600 font-medium">Ücretsiz</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        İndirim
                      </span>
                      <span className="text-green-600">
                        -{formatCurrency(discountAmount)}
                      </span>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between text-lg font-bold">
                  <span className="text-gray-900 dark:text-white">Toplam</span>
                  <span className="text-red-600">{formatCurrency(total)}</span>
                </div>

                <div className="space-y-3 pt-2">
                  <Button
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12"
                    size="lg"
                  >
                    Satın Al ({selectedItems.length} ürün)
                  </Button>

                  <Button variant="outline" className="w-full h-10" asChild>
                    <Link href="/products">Alışverişe Devam Et</Link>
                  </Button>
                </div>

                <div className="pt-3 text-xs text-gray-600 dark:text-gray-400 space-y-1">
                  <p>• Tüm fiyatlara KDV dahildir</p>
                  <p>• Kargo 1-3 iş günü içinde teslim edilir</p>
                  <p>• 30 gün içinde koşulsuz iade hakkınız vardır</p>
                </div>
              </CardContent>
            </Card>

            {/* Recently Viewed */}
            <Card className="bg-white dark:bg-gray-800 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-gray-900 dark:text-white">
                  Önerilen Ürünler
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Gift className="h-12 w-12 mx-auto mb-2" />
                  <p className="text-sm">Önerilen ürünler yakında...</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
