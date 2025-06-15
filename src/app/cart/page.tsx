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
        toast.success("Coupon applied successfully!");
      } else {
        const error = await response.json();
        toast.error(error.error || "Invalid coupon code");
      }
    } catch (error) {
      console.error("Apply coupon error:", error);
      toast.error("Failed to validate coupon");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    removeCoupon();
  };

  const handleClearCart = () => {
    if (confirm("Are you sure you want to clear your cart?")) {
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
      <div className="min-h-screen bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center py-16">
            <div className="w-32 h-32 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-8">
              <ShoppingCart className="h-16 w-16 text-gray-300" />
            </div>
            <h1 className="text-4xl font-light text-black mb-4 tracking-[0.1em] uppercase">
              YOUR CART IS EMPTY
            </h1>
            <p className="text-gray-600 mb-8 text-sm tracking-wide">
              Discover thousands of products to start shopping
            </p>
            <Button
              size="lg"
              className="bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase"
              asChild
            >
              <Link href="/products">START SHOPPING</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-light text-black mb-4 tracking-[0.1em] uppercase">
            SHOPPING CART
          </h1>
          <p className="text-gray-600 text-sm tracking-wide">
            {totalItems} item{totalItems > 1 ? "s" : ""} in your cart
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <Card className="border border-gray-200 bg-white shadow-sm">
              <CardHeader className="border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-medium text-black tracking-[0.05em] uppercase">
                    CART ITEMS
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearCart}
                    className="border-gray-200 text-red-600 hover:bg-red-50 tracking-[0.05em] uppercase"
                  >
                    <Trash2 className="mr-2 h-3 w-3" />
                    CLEAR ALL
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-100">
                  {items.map((item) => (
                    <div key={item.id} className="p-6">
                      <div className="flex items-start gap-4">
                        {/* Product Image */}
                        <div className="relative w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={item.image || "/placeholder-product.jpg"}
                            alt={item.title}
                            fill
                            className="object-cover"
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-black font-medium tracking-[0.02em] mb-2">
                            {item.title}
                          </h3>
                          <p className="text-sm text-gray-600 mb-3">
                            SKU: {item.sku || "N/A"}
                          </p>

                          {/* Price */}
                          <div className="flex items-center gap-2 mb-4">
                            <span className="text-lg font-medium text-black">
                              {formatCurrency(item.price)}
                            </span>
                            {item.comparePrice &&
                              item.comparePrice > item.price && (
                                <span className="text-sm text-gray-500 line-through">
                                  {formatCurrency(item.comparePrice)}
                                </span>
                              )}
                          </div>

                          {/* Quantity Controls */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center border border-gray-200 rounded-lg">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  handleQuantityChange(
                                    item.id,
                                    item.quantity - 1
                                  )
                                }
                                disabled={item.quantity <= 1}
                                className="h-8 w-8 p-0 hover:bg-gray-50"
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="px-3 py-1 text-sm font-medium text-black min-w-[2rem] text-center">
                                {item.quantity}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  handleQuantityChange(
                                    item.id,
                                    item.quantity + 1
                                  )
                                }
                                disabled={item.quantity >= item.stock}
                                className="h-8 w-8 p-0 hover:bg-gray-50"
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-lg font-medium text-black">
                                {formatCurrency(item.price * item.quantity)}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeItem(item.id)}
                                className="text-red-600 hover:bg-red-50 p-2"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="border border-gray-200 bg-white shadow-sm sticky top-8">
              <CardHeader className="border-b border-gray-100">
                <CardTitle className="text-lg font-medium text-black tracking-[0.05em] uppercase">
                  ORDER SUMMARY
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {/* Coupon Code */}
                <div>
                  <Label className="text-sm font-medium text-black tracking-[0.02em] uppercase mb-3 block">
                    PROMO CODE
                  </Label>
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Tag className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-green-800 tracking-[0.02em] uppercase">
                          {appliedCoupon.code}
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveCoupon}
                        className="text-green-600 hover:bg-green-100 p-1"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        placeholder="Enter code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value)}
                        className="border-gray-200 focus:border-black focus:ring-0 bg-white text-black"
                      />
                      <Button
                        onClick={handleApplyCoupon}
                        disabled={couponLoading || !couponCode.trim()}
                        className="bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase whitespace-nowrap"
                      >
                        {couponLoading ? "..." : "APPLY"}
                      </Button>
                    </div>
                  )}
                </div>

                <Separator className="bg-gray-200" />

                {/* Price Breakdown */}
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 tracking-[0.02em] uppercase">
                      Subtotal
                    </span>
                    <span className="text-black font-medium">
                      {formatCurrency(subtotal)}
                    </span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600 tracking-[0.02em] uppercase">
                        Discount
                      </span>
                      <span className="text-green-600 font-medium">
                        -{formatCurrency(discountAmount)}
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 tracking-[0.02em] uppercase">
                      Shipping
                    </span>
                    <span className="text-black font-medium">FREE</span>
                  </div>
                </div>

                <Separator className="bg-gray-200" />

                {/* Total */}
                <div className="flex justify-between">
                  <span className="text-lg font-medium text-black tracking-[0.05em] uppercase">
                    Total
                  </span>
                  <span className="text-xl font-medium text-black">
                    {formatCurrency(total)}
                  </span>
                </div>

                {/* Checkout Button */}
                <Button
                  size="lg"
                  className="w-full bg-black text-white hover:bg-gray-800 tracking-[0.05em] uppercase"
                  asChild
                >
                  <Link href="/checkout">
                    PROCEED TO CHECKOUT
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>

                {/* Features */}
                <div className="space-y-3 pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Truck className="h-4 w-4" />
                    <span className="tracking-[0.02em]">
                      Free shipping on orders over $100
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Shield className="h-4 w-4" />
                    <span className="tracking-[0.02em]">Secure payment</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <RotateCcw className="h-4 w-4" />
                    <span className="tracking-[0.02em]">
                      30-day return policy
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
