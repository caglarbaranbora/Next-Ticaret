import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { toast } from "sonner";

export interface FavoriteItem {
  id: string;
  title: string;
  slug: string;
  price: number;
  comparePrice?: number;
  image?: string;
  category: string;
  stock: number;
  addedAt: Date;
}

interface FavoritesStore {
  // State
  items: FavoriteItem[];
  isLoading: boolean;

  // Computed values
  getTotalItems: () => number;
  isFavorite: (productId: string) => boolean;

  // Actions
  addItem: (item: FavoriteItem) => void;
  removeItem: (productId: string) => void;
  clearFavorites: () => void;
  toggleFavorite: (item: FavoriteItem) => void;
}

export const useFavoritesStore = create<FavoritesStore>()(
  persist(
    (set, get) => ({
      // Initial state
      items: [],
      isLoading: false,

      // Computed values as functions
      getTotalItems: () => {
        return get().items.length;
      },

      isFavorite: (productId: string) => {
        return get().items.some((item) => item.id === productId);
      },

      // Actions
      addItem: (newItem) => {
        const items = get().items;
        const existingItem = items.find((item) => item.id === newItem.id);

        if (!existingItem) {
          set({
            items: [{ ...newItem, addedAt: new Date() }, ...items],
          });
          toast.success("Ürün favorilere eklendi!");
        }
      },

      removeItem: (productId) => {
        set({
          items: get().items.filter((item) => item.id !== productId),
        });
        toast.success("Ürün favorilerden çıkarıldı!");
      },

      clearFavorites: () => {
        set({
          items: [],
        });
        toast.success("Tüm favoriler temizlendi!");
      },

      toggleFavorite: (item) => {
        const { isFavorite, addItem, removeItem } = get();

        if (isFavorite(item.id)) {
          removeItem(item.id);
        } else {
          addItem(item);
        }
      },
    }),
    {
      name: "favorites-storage",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
