import {
  Product,
  Category,
  Order,
  User,
  Coupon,
  ProductVariant,
  OrderStatus,
  Role,
} from "@prisma/client";

export enum TagType {
  NEW = "NEW",
  SALE = "SALE",
  FEATURED = "FEATURED",
  LIMITED = "LIMITED",
  BESTSELLER = "BESTSELLER",
}

export type ProductWithRelations = Product & {
  category: Category;
  variants: ProductVariant[];
  _count: {
    orderItems: number;
    reviews: number;
  };
  salesCount: number;
  viewCount: number;
};

export type OrderWithRelations = Order & {
  user: {
    id: string;
    name: string;
    email: string;
  };
  address: {
    fullName: string;
    address: string;
    city: string;
    district: string;
  };
  items: {
    id: string;
    title: string;
    quantity: number;
    price: number;
    image: string | null;
  }[];
};

export type CategoryWithStats = Category & {
  _count: {
    products: number;
  };
  parent?: Category | null;
  children?: Category[];
};

export type CouponWithStats = Coupon & {
  usedCount: number;
  _count?: {
    orders: number;
  };
};

export type DashboardStats = {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  totalUsers: number;
  recentOrders: OrderWithRelations[];
  lowStockProducts: ProductWithRelations[];
  topSellingProducts: ProductWithRelations[];
  pendingOrders?: number;
  unreadMessages?: number;
  unreadNotifications?: number;
};

export type ProductFormData = {
  title: string;
  slug: string;
  description?: string;
  shortDescription?: string;
  price: number;
  comparePrice?: number;
  cost?: number;
  stock: number;
  sku?: string;
  barcode?: string;
  weight?: number;
  dimensions?: string;
  images: string[];
  tags: TagType[];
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
  variants: {
    name: string;
    value: string;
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
  }[];
  attributes: {
    name: string;
    value: string;
    sortOrder: number;
  }[];
};

export type CategoryFormData = {
  name: string;
  slug: string;
  description?: string;
  image?: string;
  parentId?: string;
  isActive: boolean;
  sortOrder: number;
  metaTitle?: string;
  metaDescription?: string;
};

export type CouponFormData = {
  code: string;
  description?: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minAmount?: number;
  maxDiscount?: number;
  usageLimit?: number;
  isActive: boolean;
  validFrom: Date;
  validUntil: Date;
};

export type FilterOptions = {
  search?: string;
  category?: string;
  status?: string;
  sortBy?: "title" | "price" | "createdAt" | "salesCount" | "viewCount";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
  tags?: TagType[];
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
};

export type PaginationInfo = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};
