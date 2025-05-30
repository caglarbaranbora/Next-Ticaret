"use client";

import { useCartStore } from "@/store/cartStore";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

export function CartIcon() {
  const { getTotalItems, syncWithBackend } = useCartStore();
  const totalItems = getTotalItems();

  useEffect(() => {
    // Sync with backend on mount
    syncWithBackend();
  }, [syncWithBackend]);

  return (
    <Button variant="ghost" size="sm" className="relative" asChild>
      <Link href="/cart">
        <ShoppingCart className="h-5 w-5" />
        {totalItems > 0 && (
          <Badge
            variant="destructive"
            className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs"
          >
            {totalItems > 99 ? "99+" : totalItems}
          </Badge>
        )}
      </Link>
    </Button>
  );
}
