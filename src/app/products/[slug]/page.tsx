"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ShoppingCart,
  Heart,
  Star,
  Truck,
  Shield,
  RotateCcw,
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Ürün Bulunamadı
          </h1>
          <p className="text-gray-600 mb-8">Aradığınız ürün mevcut değil.</p>
          <Button asChild>
            <Link href="/products">Ürünlere Dön</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex mb-8" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-3">
            <li>
              <Link href="/" className="text-gray-500 hover:text-gray-700">
                Anasayfa
              </Link>
            </li>
            <li>
              <span className="mx-2 text-gray-500">/</span>
              <Link
                href="/products"
                className="text-gray-500 hover:text-gray-700"
              >
                Ürünler
              </Link>
            </li>
            <li>
              <span className="mx-2 text-gray-500">/</span>
              <Link
                href={`/categories/${product.category.slug}`}
                className="text-gray-500 hover:text-gray-700"
              >
                {product.category.name}
              </Link>
            </li>
            <li>
              <span className="mx-2 text-gray-500">/</span>
              <span className="text-gray-900">{product.title}</span>
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-white rounded-lg overflow-hidden">
              {product.images.length > 0 ? (
                <Image
                  src={product.images[selectedImage]}
                  alt={product.title}
                  width={600}
                  height={600}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  Görsel Yok
                </div>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square bg-white rounded-lg overflow-hidden border-2 ${
                      selectedImage === index
                        ? "border-blue-500"
                        : "border-gray-200"
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.title} ${index + 1}`}
                      width={150}
                      height={150}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                {product.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {getTagText(tag)}
                  </Badge>
                ))}
              </div>
              <h1 className="text-3xl font-bold text-gray-900">
                {product.title}
              </h1>
              <p className="text-gray-600 mt-2">SKU: {product.sku || "Yok"}</p>
            </div>

            <div className="flex items-center space-x-2">
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 fill-current" />
                ))}
              </div>
              <span className="text-gray-600">(4.8 - 124 değerlendirme)</span>
            </div>

            <div className="space-y-2">
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-bold text-gray-900">
                  {formatCurrency(selectedCombination?.price || product.price)}
                </span>
                {(selectedCombination?.comparePrice || product.comparePrice) &&
                  (selectedCombination?.comparePrice || product.comparePrice)! >
                    (selectedCombination?.price || product.price) && (
                    <span className="text-lg text-gray-500 line-through">
                      {formatCurrency(
                        selectedCombination?.comparePrice ||
                          product.comparePrice!
                      )}
                    </span>
                  )}
              </div>
              {(selectedCombination?.comparePrice || product.comparePrice) &&
                (selectedCombination?.comparePrice || product.comparePrice)! >
                  (selectedCombination?.price || product.price) && (
                  <div className="text-green-600 font-medium">
                    %
                    {Math.round(
                      (((selectedCombination?.comparePrice ||
                        product.comparePrice)! -
                        (selectedCombination?.price || product.price)) /
                        (selectedCombination?.comparePrice ||
                          product.comparePrice)!) *
                        100
                    )}{" "}
                    İndirim
                  </div>
                )}
            </div>

            {/* Varyant Seçici */}
            {product.variants &&
              product.variants.length > 0 &&
              product.variantCombinations && (
                <div className="border-t border-b py-6">
                  <VariantSelector
                    variants={product.variants}
                    variantCombinations={product.variantCombinations}
                    onVariantChange={(variants, combination) => {
                      setSelectedVariants(variants);
                      setSelectedCombination(combination);
                    }}
                  />
                </div>
              )}

            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <span className="text-gray-700">Adet:</span>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    -
                  </Button>
                  <span className="w-12 text-center">{quantity}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setQuantity(Math.min(product.stock, quantity + 1))
                    }
                  >
                    +
                  </Button>
                </div>
                <span className="text-sm text-gray-600">
                  (
                  {selectedCombination
                    ? selectedCombination.stock
                    : product.stock}{" "}
                  adet stokta)
                </span>
              </div>

              <div className="flex space-x-4">
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={addToCart}
                  disabled={
                    (selectedCombination
                      ? selectedCombination.stock
                      : product.stock) === 0 ||
                    (product.variants &&
                      product.variants.length > 0 &&
                      !selectedCombination)
                  }
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  {(selectedCombination
                    ? selectedCombination.stock
                    : product.stock) === 0
                    ? "Stokta Yok"
                    : product.variants &&
                      product.variants.length > 0 &&
                      !selectedCombination
                    ? "Varyant Seçin"
                    : "Sepete Ekle"}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleToggleFavorite}
                  className="min-w-fit"
                >
                  <Heart
                    className={`mr-2 h-5 w-5 ${
                      isFavorite(product.id) ? "fill-red-500 text-red-500" : ""
                    }`}
                  />
                  {isFavorite(product.id)
                    ? "Favorilerden Çıkar"
                    : "Favorilere Ekle"}
                </Button>
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <Truck className="h-5 w-5 text-green-600" />
                <span className="text-sm text-gray-600">Ücretsiz Kargo</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-blue-600" />
                <span className="text-sm text-gray-600">2 Yıl Garanti</span>
              </div>
              <div className="flex items-center space-x-2">
                <RotateCcw className="h-5 w-5 text-orange-600" />
                <span className="text-sm text-gray-600">14 Gün İade</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Description */}
        <div className="mt-12">
          <Card>
            <CardContent className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Ürün Açıklaması
              </h2>
              <p className="text-gray-700 leading-relaxed">
                {product.description ||
                  "Bu ürün için açıklama bulunmamaktadır."}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Related Products */}
        <RelatedProducts productSlug={product.slug} />
      </div>
    </div>
  );
}
