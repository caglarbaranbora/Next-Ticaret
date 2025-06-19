"use client";

import { useCartStore } from "@/store/cartStore";
import { CartNotification } from "./CartNotification";

export function CartNotificationProvider() {
  const { showNotification, lastAddedItem, hideNotification } = useCartStore();

  return (
    <CartNotification
      isOpen={showNotification}
      onClose={hideNotification}
      addedItem={lastAddedItem}
    />
  );
}
