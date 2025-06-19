"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { CartItem } from "@/store/cartStore";

interface CartNotificationProps {
  isOpen: boolean;
  onClose: () => void;
  addedItem: CartItem | null;
}

export function CartNotification({
  isOpen,
  onClose,
  addedItem,
}: CartNotificationProps) {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000); // 5 saniye sonra otomatik kapan

      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen || !addedItem) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] flex justify-center">
      <div className="relative mt-4 mx-4">
        <div className="bg-white border border-gray-200 shadow-lg rounded-sm max-w-md w-full">
          <div className="p-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-900 uppercase tracking-wider">
                ADDED TO SHOPPING BAG
              </h3>
              <Button
                variant="ghost"
                size="icon"
                className="h-4 w-4 p-0"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Product Info */}
            <div className="flex gap-3 mb-4">
              <div className="relative w-16 h-16 bg-gray-100 rounded-sm flex-shrink-0">
                <Image
                  src={addedItem.image || "/placeholder-product.jpg"}
                  alt={addedItem.title}
                  fill
                  className="object-cover rounded-sm"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900 uppercase tracking-wide">
                  {addedItem.title}
                </h4>
                <p className="text-sm text-gray-600 mt-1">
                  ₺{addedItem.price.toLocaleString("tr-TR")}
                </p>
                <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                  <span>Quantity: {addedItem.quantity}</span>
                  {addedItem.variantInfo &&
                    Object.entries(addedItem.variantInfo).map(
                      ([key, value]) => (
                        <span key={key}>
                          {key}: {value}
                        </span>
                      )
                    )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1 text-xs uppercase tracking-wider"
                asChild
              >
                <Link href="/cart">VIEW SHOPPING BAG</Link>
              </Button>
              <Button
                size="sm"
                className="flex-1 text-xs uppercase tracking-wider bg-black text-white hover:bg-gray-800"
                asChild
              >
                <Link href="/checkout">CHECKOUT</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
