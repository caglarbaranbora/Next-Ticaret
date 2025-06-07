export interface ProductVariant {
  id: string;
  productId: string;
  name: string; // renk, beden vb.
  value: string; // kırmızı, XL vb.
  price?: number;
  comparePrice?: number;
  cost?: number;
  stock: number;
  sku?: string;
  barcode?: string;
  weight?: number;
  image?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface ProductVariantCombination {
  id: string;
  productId: string;
  sku?: string;
  price?: number;
  comparePrice?: number;
  cost?: number;
  stock: number;
  isActive: boolean;
  image?: string;
  variantValues: Record<string, string>; // {"color": "red", "size": "L"}
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  price: number;
  comparePrice?: number;
  cost?: number;
  profit?: number;
  stock: number;
  sku?: string;
  barcode?: string;
  weight?: number;
  dimensions?: string;
  images: string[];
  tags: string[];
  isActive: boolean;
  isFeatured: boolean;
  isDigital: boolean;
  allowBackorder: boolean;
  trackQuantity: boolean;
  lowStockThreshold: number;
  categoryId: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords: string[];
  viewCount: number;
  salesCount: number;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  variants?: ProductVariant[];
  variantCombinations?: ProductVariantCombination[];
  attributes?: ProductAttribute[];
  reviews?: ProductReview[];
}

export interface ProductAttribute {
  id: string;
  productId: string;
  name: string;
  value: string;
  sortOrder: number;
}

export interface ProductReview {
  id: string;
  productId: string;
  userId?: string;
  name: string;
  email: string;
  rating: number;
  title?: string;
  comment: string;
  isApproved: boolean;
  createdAt: Date;
}

export interface VariantOption {
  name: string;
  values: string[];
}

export interface CreateProductVariantData {
  name: string;
  value: string;
  price?: number;
  comparePrice?: number;
  cost?: number;
  stock: number;
  sku?: string;
  image?: string;
  isActive: boolean;
}

export interface CreateVariantCombinationData {
  variantValues: Record<string, string>;
  price?: number;
  comparePrice?: number;
  cost?: number;
  stock: number;
  sku?: string;
  image?: string;
  isActive: boolean;
}
