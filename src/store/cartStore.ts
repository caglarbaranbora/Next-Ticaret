import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { toast } from "sonner";

export interface CartItem {
  id: string;
  productId: string;
  title: string;
  slug: string;
  price: number;
  comparePrice?: number;
  image?: string;
  quantity: number;
  stock: number;
  sku?: string;
  variantInfo?: Record<string, string>; // Varyant bilgileri
}

export interface Coupon {
  id: string;
  code: string;
  description?: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minimumAmount?: number;
  maxDiscount?: number;
  isValid: boolean;
}

interface CartStore {
  // State
  items: CartItem[];
  appliedCoupon: Coupon | null;
  isLoading: boolean;
  showNotification: boolean;
  lastAddedItem: CartItem | null;

  // Computed values (as functions)
  getTotalItems: () => number;
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTotal: () => number;

  // Actions
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: Coupon) => void;
  removeCoupon: () => void;
  syncWithBackend: () => Promise<void>;
  loadFromLocalStorage: () => void;
  hideNotification: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      // Initial state
      items: [],
      appliedCoupon: null,
      isLoading: false,
      showNotification: false,
      lastAddedItem: null,

      // Computed values as functions
      getTotalItems: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getSubtotal: () => {
        return get().items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },

      getDiscountAmount: () => {
        const state = get();
        const subtotal = state.getSubtotal();
        if (!state.appliedCoupon || !state.appliedCoupon.isValid) return 0;

        if (state.appliedCoupon.discountType === "PERCENTAGE") {
          const discount = (subtotal * state.appliedCoupon.discountValue) / 100;
          return state.appliedCoupon.maxDiscount
            ? Math.min(discount, state.appliedCoupon.maxDiscount)
            : discount;
        } else if (state.appliedCoupon.discountType === "FIXED") {
          return state.appliedCoupon.discountValue;
        }

        return 0;
      },

      getTotal: () => {
        const state = get();
        const subtotal = state.getSubtotal();
        const discountAmount = state.getDiscountAmount();
        return Math.max(0, subtotal - discountAmount);
      },

      // Actions
      addItem: (newItem, quantity = 1) => {
        const items = get().items;
        const existingItemIndex = items.findIndex(
          (item) => item.id === newItem.id // Varyantlı ürünler için id ile karşılaştır
        );

        if (existingItemIndex >= 0) {
          // Item already exists, increase quantity
          const updatedItems = [...items];
          const existingItem = updatedItems[existingItemIndex];
          const newQuantity = existingItem.quantity + quantity;

          if (newQuantity <= existingItem.stock) {
            updatedItems[existingItemIndex] = {
              ...existingItem,
              quantity: newQuantity,
            };
            set({
              items: updatedItems,
              showNotification: true,
              lastAddedItem: { ...existingItem, quantity: newQuantity },
            });
          } else {
            toast.error("Bu ürünün stok miktarını aştınız!");
          }
        } else {
          // New item
          if (newItem.stock > 0) {
            const addedItem = { ...newItem, quantity };
            set({
              items: [...items, addedItem],
              showNotification: true,
              lastAddedItem: addedItem,
            });
          } else {
            toast.error("Bu ürün stokta yok!");
          }
        }
      },

      removeItem: (itemId) => {
        set({
          items: get().items.filter((item) => item.id !== itemId),
        });
      },

      updateQuantity: (itemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(itemId);
          return;
        }

        const items = get().items;
        const itemIndex = items.findIndex((item) => item.id === itemId);

        if (itemIndex >= 0) {
          const item = items[itemIndex];
          if (quantity <= item.stock) {
            const updatedItems = [...items];
            updatedItems[itemIndex] = { ...item, quantity };
            set({ items: updatedItems });
          } else {
            toast.error("Bu ürünün stok miktarını aştınız!");
          }
        }
      },

      clearCart: () => {
        set({
          items: [],
          appliedCoupon: null,
        });
      },

      applyCoupon: (coupon) => {
        const state = get();
        const subtotal = state.getSubtotal();

        // Check minimum amount
        if (coupon.minimumAmount && subtotal < coupon.minimumAmount) {
          toast.error(
            `Bu kupon için minimum ${coupon.minimumAmount}₺ alışveriş yapmalısınız!`
          );
          return;
        }

        set({ appliedCoupon: coupon });
      },

      removeCoupon: () => {
        set({ appliedCoupon: null });
      },

      syncWithBackend: async () => {
        try {
          set({ isLoading: true });

          // If user is logged in, sync with backend
          const authToken = document.cookie
            .split("; ")
            .find((row) => row.startsWith("auth-token="));

          if (authToken) {
            const token = authToken.split("=")[1];

            // Get cart from backend
            const response = await fetch("/api/cart", {
              headers: {
                Cookie: `auth-token=${token}`,
              },
            });

            if (response.ok) {
              const backendCart = await response.json();

              // Merge with local cart
              const localItems = get().items;
              const mergedItems = [...backendCart.items];

              localItems.forEach((localItem) => {
                const existsInBackend = mergedItems.find(
                  (backendItem) => backendItem.productId === localItem.productId
                );

                if (!existsInBackend) {
                  mergedItems.push(localItem);
                }
              });

              set({ items: mergedItems });

              // Update backend with merged cart
              await fetch("/api/cart/sync", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Cookie: `auth-token=${token}`,
                },
                body: JSON.stringify({ items: mergedItems }),
              });
            }
          }
        } catch (error) {
          console.error("Cart sync error:", error);
        } finally {
          set({ isLoading: false });
        }
      },

      loadFromLocalStorage: () => {
        // This is handled by persist middleware automatically
      },

      hideNotification: () => {
        set({
          showNotification: false,
          lastAddedItem: null,
        });
      },
    }),
    {
      name: "cart-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        appliedCoupon: state.appliedCoupon,
      }),
    }
  )
);
