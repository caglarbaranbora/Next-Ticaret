export interface CartItem {
  id: string;
  productId: string;
  title: string;
  slug: string;
  price: number;
  comparePrice?: number;
  image?: string;
  stock: number;
  sku?: string;
  variantInfo?: Record<string, string>; // Varyant bilgileri
  quantity?: number;
}

export interface CartState {
  items: (CartItem & { quantity: number })[];
  total: number;
  itemCount: number;
}

export interface CartStore extends CartState {
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getItem: (id: string) => (CartItem & { quantity: number }) | undefined;
}
