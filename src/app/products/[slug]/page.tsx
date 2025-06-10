"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ShoppingCart,
  Heart,
  Star,
  Truck,
  Shield,
  RotateCcw,
  Plus,
  Minus,
  CheckCircle,
  Clock,
  Gift,
  Share2,
  MapPin,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useFavoritesStore } from "@/store/favoritesStore";
import { toast } from "sonner";
import Image from "next/image";
import Link from "next/link";
import RelatedProducts from "@/components/product/RelatedProducts";
import VariantSelector from "@/components/product/variant-selector";
import { ProductVariant, ProductVariantCombination } from "@/types/product";

interface Product {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number;
  stock: number;
  sku?: string;
  images: string[];
  tags: string[];
  isActive: boolean;
  isFeatured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  variants?: ProductVariant[];
  variantCombinations?: ProductVariantCombination[];
  viewCount: number;
  salesCount: number;
}

export default function ProductPage() {
  const params = useParams();
  const { slug } = params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariants, setSelectedVariants] = useState<
    Record<string, string>
  >({});
  const [selectedCombination, setSelectedCombination] =
    useState<ProductVariantCombination | null>(null);

  const { addItem } = useCartStore();
  const { toggleFavorite, isFavorite } = useFavoritesStore();

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/products/${slug}`);
      if (res.ok) {
        const data = await res.json();
        setProduct(data.product);
      }
    } catch (error) {
      console.error("Failed to fetch product:", error);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (slug) {
      fetchProduct();
    }
  }, [slug, fetchProduct]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
    }).format(amount);
  };

  const getTagText = (tag: string) => {
    switch (tag) {
      case "NEW":
        return "Yeni";
      case "SALE":
        return "İndirim";
      case "FEATURED":
        return "Öne Çıkan";
      case "LIMITED":
        return "Sınırlı";
      case "BESTSELLER":
        return "Çok Satan";
      default:
        return tag;
    }
  };

  const getTagColor = (tag: string) => {
    switch (tag) {
      case "NEW":
        return "bg-green-500";
      case "SALE":
        return "bg-red-500";
      case "FEATURED":
        return "bg-blue-600";
      case "LIMITED":
        return "bg-purple-500";
      case "BESTSELLER":
        return "bg-blue-500";
      default:
        return "bg-gray-500";
    }
  };

  const addToCart = async () => {
    if (!product) return;

    // Varyantlı ürün için varyant seçimi kontrolü
    if (
      product.variants &&
      product.variants.length > 0 &&
      !selectedCombination
    ) {
      toast.error("Lütfen ürün varyantlarını seçin!");
      return;
    }

    // Stok kontrolü
    const availableStock = selectedCombination
      ? selectedCombination.stock
      : product.stock;
    if (availableStock < quantity) {
      toast.error("Yeterli stok bulunmuyor!");
      return;
    }

    try {
      const currentPrice = selectedCombination?.price || product.price;
      const currentComparePrice =
        selectedCombination?.comparePrice || product.comparePrice;
      const currentSku = selectedCombination?.sku || product.sku;

      // Add to local cart store (with selected quantity and variant)
      addItem(
        {
          id: selectedCombination
            ? `${product.id}-${selectedCombination.id}`
            : `${product.id}-default`,
          productId: product.id,
          title: product.title,
          slug: product.slug,
          price: currentPrice,
          comparePrice: currentComparePrice,
          image: selectedCombination?.image || product.images?.[0],
          stock: availableStock,
          sku: currentSku,
          variantInfo: selectedCombination ? selectedVariants : undefined,
        },
        quantity
      );

      // Also try to add to backend if user is logged in
      await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId: product.id,
          variantCombinationId: selectedCombination?.id,
          quantity,
        }),
      });

      toast.success("Ürün sepete eklendi!");
    } catch (error) {
      console.error("Add to cart error:", error);
    }
  };

  const handleToggleFavorite = () => {
    if (!product) return;

    toggleFavorite({
      id: product.id,
      title: product.title,
      slug: product.slug,
      price: product.price,
      comparePrice: product.comparePrice,
      image: product.images?.[0],
      category: product.category.name,
      stock: product.stock,
      addedAt: new Date(),
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Image Skeleton */}
            <div className="space-y-4">
              <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
              <div className="grid grid-cols-4 gap-2">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="aspect-square bg-gray-200 dark:bg-gray-700 rounded animate-pulse"
                  ></div>
                ))}
              </div>
            </div>
            {/* Content Skeleton */}
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-2/3"></div>
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/3"></div>
              <div className="space-y-2">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Ürün Bulunamadı
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Aradığınız ürün mevcut değil veya kaldırılmış olabilir.
          </p>
          <Button asChild>
            <Link href="/products">Ürünlere Geri Dön</Link>
          </Button>
        </div>
      </div>
    );
  }

  const currentPrice = selectedCombination?.price || product.price;
  const currentComparePrice =
    selectedCombination?.comparePrice || product.comparePrice;
  const currentStock = selectedCombination?.stock || product.stock;
  const discount =
    currentComparePrice && currentComparePrice > currentPrice
      ? Math.round(
          ((currentComparePrice - currentPrice) / currentComparePrice) * 100
        )
      : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-600 dark:text-gray-400 mb-6">
          <Link href="/" className="hover:text-orange-600">
            Ana Sayfa
          </Link>
          <span className="mx-2">›</span>
          <Link href="/products" className="hover:text-orange-600">
            Ürünler
          </Link>
          <span className="mx-2">›</span>
          <Link
            href={`/products/category/${product.category.slug}`}
            className="hover:text-orange-600"
          >
            {product.category.name}
          </Link>
          <span className="mx-2">›</span>
          <span className="text-gray-900 dark:text-white">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Product Images */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              {/* Main Image */}
              <div className="relative aspect-square overflow-hidden rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                {product.images?.[selectedImage] ? (
                  <Image
                    src={product.images[selectedImage]}
                    alt={product.title}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-gray-400">Resim Yok</div>
                  </div>
                )}

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  {product.tags.slice(0, 2).map((tag) => (
                    <Badge
                      key={tag}
                      className={`${getTagColor(tag)} text-white`}
                    >
                      {getTagText(tag)}
                    </Badge>
                  ))}
                </div>

                {/* Share & Favorite */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-10 h-10 p-0 bg-white/90 hover:bg-white"
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="w-10 h-10 p-0 bg-white/90 hover:bg-white"
                    onClick={handleToggleFavorite}
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isFavorite(product.id)
                          ? "text-red-500 fill-red-500"
                          : "text-gray-600"
                      }`}
                    />
                  </Button>
                </div>
              </div>

              {/* Thumbnail Images */}
              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                        selectedImage === index
                          ? "border-orange-500"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                    >
                      <Image
                        src={image}
                        alt={`${product.title} ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Title and Rating */}
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {product.title}
              </h1>
              <div className="flex items-center gap-2 mb-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < 4 ? "text-yellow-400 fill-current" : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-blue-600 hover:underline cursor-pointer">
                  1,234 değerlendirme
                </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Marka:{" "}
                <span className="text-blue-600 hover:underline cursor-pointer">
                  NextTicaret
                </span>
              </p>
            </div>

            <Separator />

            {/* Price */}
            <div className="space-y-2">
              {discount > 0 && (
                <div className="text-sm text-red-600">-%{discount} indirim</div>
              )}
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-red-600">
                  {formatCurrency(currentPrice)}
                </span>
                {currentComparePrice && currentComparePrice > currentPrice && (
                  <span className="text-lg text-gray-500 line-through">
                    {formatCurrency(currentComparePrice)}
                  </span>
                )}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                KDV dahil • Ücretsiz kargo
              </div>
            </div>

            <Separator />

            {/* Variants */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-4">
                <VariantSelector
                  variants={product.variants}
                  variantCombinations={product.variantCombinations || []}
                  onVariantChange={(variants, combination) => {
                    setSelectedVariants(variants);
                    setSelectedCombination(combination);
                  }}
                />
              </div>
            )}

            {/* Stock Status */}
            <div className="flex items-center gap-2 text-sm">
              {currentStock > 0 ? (
                <>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span className="text-green-600 font-medium">Stokta var</span>
                  {currentStock <= 10 && (
                    <span className="text-orange-600">
                      (Sadece {currentStock} adet kaldı)
                    </span>
                  )}
                </>
              ) : (
                <>
                  <Clock className="h-4 w-4 text-red-600" />
                  <span className="text-red-600 font-medium">Stokta yok</span>
                </>
              )}
            </div>

            {/* Quantity and Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-10 w-10 p-0"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center font-medium">
                    {quantity}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-10 w-10 p-0"
                    onClick={() =>
                      setQuantity(Math.min(currentStock, quantity + 1))
                    }
                    disabled={quantity >= currentStock}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <Select
                  value={quantity.toString()}
                  onValueChange={(value) => setQuantity(parseInt(value))}
                >
                  <SelectTrigger className="w-20">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[...Array(Math.min(10, currentStock))].map((_, i) => (
                      <SelectItem key={i + 1} value={(i + 1).toString()}>
                        {i + 1}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={addToCart}
                  disabled={currentStock === 0}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white h-12 text-lg"
                >
                  <ShoppingCart className="h-5 w-5 mr-3" />
                  Sepete Ekle
                </Button>

                <Button
                  variant="outline"
                  className="w-full h-12 text-lg border-orange-500 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950"
                >
                  Şimdi Satın Al
                </Button>
              </div>
            </div>

            <Separator />

            {/* Delivery Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-gray-600" />
                <div className="text-sm">
                  <div className="font-medium text-gray-900 dark:text-white">
                    Teslimat Adresi
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    İstanbul, Türkiye
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Truck className="h-4 w-4 text-green-600" />
                <div className="text-sm">
                  <div className="font-medium text-green-600">
                    Ücretsiz Teslimat
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">
                    Yarın 23:59'a kadar sipariş verirseniz
                  </div>
                </div>
              </div>
            </div>

            <Separator />

            {/* Services */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <Shield className="h-4 w-4 text-blue-600" />
                <span className="text-gray-900 dark:text-white">
                  2 yıl garanti
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <RotateCcw className="h-4 w-4 text-green-600" />
                <span className="text-gray-900 dark:text-white">
                  30 gün koşulsuz iade
                </span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Gift className="h-4 w-4 text-purple-600" />
                <span className="text-gray-900 dark:text-white">
                  Ücretsiz hediye paketi
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Description */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="bg-white dark:bg-gray-800">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Ürün Açıklaması
                </h3>
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {product.description ||
                      "Bu ürün için açıklama henüz eklenmemiş."}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Product Features */}
            <Card className="bg-white dark:bg-gray-800 mt-6">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Ürün Özellikleri
                </h3>
                <ul className="space-y-2">
                  <li className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      SKU:
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {product.sku || "N/A"}
                    </span>
                  </li>
                  <li className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Kategori:
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {product.category.name}
                    </span>
                  </li>
                  <li className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Görüntülenme:
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {product.viewCount} kez
                    </span>
                  </li>
                  <li className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">
                      Satış:
                    </span>
                    <span className="text-gray-900 dark:text-white">
                      {product.salesCount} adet
                    </span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Seller Info */}
          <div>
            <Card className="bg-white dark:bg-gray-800">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                  Satıcı Bilgileri
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold">
                      NT
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">
                        NextTicaret
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        Resmi Satıcı
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className="h-3 w-3 text-yellow-400 fill-current"
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      (98% olumlu)
                    </span>
                  </div>

                  <Button variant="outline" className="w-full">
                    Satıcı Sayfası
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Related Products */}
        <div className="mt-12">
          <RelatedProducts productSlug={product.slug} />
        </div>
      </div>
    </div>
  );
}
