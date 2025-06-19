"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Ruler,
  Plus,
  Minus,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/store/cartStore";
import { useFavoritesStore } from "@/store/favoritesStore";
import { toast } from "sonner";
import RelatedProducts from "@/components/product/RelatedProducts";
import ProductComments from "@/components/product/ProductComments";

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
  colors?: Array<{
    name: string;
    value: string;
    code: string;
  }>;
  variations?: Array<{
    id: string;
    title: string;
    slug: string;
    image: string;
    price: number;
  }>;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  viewCount: number;
  salesCount: number;
}

const SIZES = [
  { label: "XXS", value: "xxs" },
  { label: "XS", value: "xs" },
  { label: "S", value: "s" },
  { label: "M", value: "m" },
  { label: "L", value: "l" },
  { label: "XL", value: "xl" },
  { label: "XXL", value: "xxl" },
];

const SIZE_GUIDE = {
  xxs: { chest: "78-82", waist: "58-62", hip: "84-88" },
  xs: { chest: "82-86", waist: "62-66", hip: "88-92" },
  s: { chest: "86-90", waist: "66-70", hip: "92-96" },
  m: { chest: "90-94", waist: "70-74", hip: "96-100" },
  l: { chest: "94-98", waist: "74-78", hip: "100-104" },
  xl: { chest: "98-102", waist: "78-82", hip: "104-108" },
  xxl: { chest: "102-106", waist: "82-86", hip: "108-112" },
};

export default function ProductPage() {
  const params = useParams();
  const { slug } = params;
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [variationsOpen, setVariationsOpen] = useState(false);
  const [variationScrollPosition, setVariationScrollPosition] = useState(0);
  const [variationMaxScroll, setVariationMaxScroll] = useState(0);
  const [isSliding, setIsSliding] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [modalImageIndex, setModalImageIndex] = useState(0);

  const { addItem } = useCartStore();
  const { toggleFavorite, isFavorite } = useFavoritesStore();

  // Yorumlar kısmına scroll etmek için ref
  const commentsRef = useRef<HTMLDivElement>(null);
  // Varyasyon carousel için ref
  const variationScrollRef = useRef<HTMLDivElement>(null);

  // Yorumlardan ortalama rating bilgisini almak için callback
  const handleRatingUpdate = useCallback((average: number, count: number) => {
    setAverageRating(average);
    setReviewCount(count);
  }, []);

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/products/${slug}`);
      if (res.ok) {
        const data = await res.json();
        // Test için sample data ekle
        const productWithExtras = {
          ...data.product,
          colors: [
            { name: "Black", value: "black", code: "#000000" },
            { name: "White", value: "white", code: "#ffffff" },
            { name: "Grey", value: "grey", code: "#808080" },
          ],
          variations: [
            {
              id: "v1",
              title: "Cotton Shirt - Blue",
              slug: "cotton-shirt-blue",
              image: "/assets/images/man1.jpg",
              price: 1299,
            },
            {
              id: "v2",
              title: "Cotton Shirt - Red",
              slug: "cotton-shirt-red",
              image: "/assets/images/woman1.jpg",
              price: 1399,
            },
            {
              id: "v3",
              title: "Cotton Shirt - Green",
              slug: "cotton-shirt-green",
              image: "/assets/images/shoes1.jpg",
              price: 1199,
            },
            {
              id: "v4",
              title: "Cotton Shirt - Navy",
              slug: "cotton-shirt-navy",
              image: "/assets/images/accessories1.jpg",
              price: 1499,
            },
            {
              id: "v5",
              title: "Cotton Shirt - Pink",
              slug: "cotton-shirt-pink",
              image: "/assets/images/sale1.jpg",
              price: 1299,
            },
          ],
        };
        setProduct(productWithExtras);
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

  // İlk rengi otomatik seç
  useEffect(() => {
    if (product?.colors && product.colors.length > 0 && !selectedColor) {
      setSelectedColor(product.colors[0].value);
    }
  }, [product, selectedColor]);

  const nextImage = () => {
    if (!product || isSliding) return;
    setIsSliding(true);

    // Smooth transition with a subtle slide effect
    setTimeout(() => {
      setCurrentImageIndex((prev) =>
        prev === product.images.length - 1 ? 0 : prev + 1
      );
    }, 200);

    setTimeout(() => {
      setIsSliding(false);
    }, 600);
  };

  const prevImage = () => {
    if (!product || isSliding) return;
    setIsSliding(true);

    // Smooth transition with a subtle slide effect
    setTimeout(() => {
      setCurrentImageIndex((prev) =>
        prev === 0 ? product.images.length - 1 : prev - 1
      );
    }, 200);

    setTimeout(() => {
      setIsSliding(false);
    }, 600);
  };

  const addToCart = () => {
    if (!product) return;

    if (product.stock <= 0) {
      toast.error("Ürün stokta yok", {
        description: "Bu ürün şu anda stokta bulunmamaktadır.",
        duration: 3000,
      });
      return;
    }

    if (!selectedSize) {
      toast.error("Lütfen bir beden seçin", {
        description: "Ürünü sepete eklemek için beden seçimi zorunludur.",
        duration: 3000,
      });
      return;
    }

    addItem(
      {
        id: `${product.id}-${selectedSize}`,
        productId: product.id,
        title: product.title,
        slug: product.slug,
        price: product.price,
        comparePrice: product.comparePrice,
        image: product.images[0],
        stock: product.stock,
        variantInfo: { size: selectedSize },
      },
      1
    );
  };

  const handleToggleFavorite = () => {
    if (!product) return;
    toggleFavorite({
      id: product.id,
      title: product.title,
      slug: product.slug,
      price: product.price,
      comparePrice: product.comparePrice,
      image: product.images[0],
      category: product.category.name,
      stock: product.stock,
      addedAt: new Date(),
    });
    const isFav = isFavorite(product.id);
    toast.success(isFav ? "Favorilerden çıkarıldı" : "Favorilere eklendi", {
      description: isFav
        ? `${product.title} favorilerinizden çıkarıldı.`
        : `${product.title} favorilerinize eklendi.`,
      duration: 3000,
    });
  };

  const openImageModal = (index: number) => {
    setModalImageIndex(index);
    setImageModalOpen(true);
  };

  const nextModalImage = () => {
    if (!product) return;
    setModalImageIndex((prev) =>
      prev === product.images.length - 1 ? 0 : prev + 1
    );
  };

  const prevModalImage = () => {
    if (!product) return;
    setModalImageIndex((prev) =>
      prev === 0 ? product.images.length - 1 : prev - 1
    );
  };

  const handleKeyPress = (e: KeyboardEvent) => {
    if (imageModalOpen) {
      if (e.key === "Escape") {
        setImageModalOpen(false);
      } else if (e.key === "ArrowRight") {
        nextModalImage();
      } else if (e.key === "ArrowLeft") {
        prevModalImage();
      }
    }
  };

  useEffect(() => {
    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [imageModalOpen, product]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        {/* Skeleton for Main Product Section */}
        <div className="relative h-screen flex">
          {/* Left Image Skeleton */}
          <div className="relative w-1/2 h-full overflow-hidden">
            <div className="w-full h-full bg-gray-200 animate-pulse" />
          </div>

          {/* Right Image Skeleton */}
          <div className="relative w-1/2 h-full overflow-hidden">
            <div className="w-full h-full bg-gray-200 animate-pulse" />
          </div>

          {/* Product Info Card Skeleton - Center */}
          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20">
            <div className="w-96 bg-white/95 backdrop-blur-sm shadow-2xl border-0 rounded-none p-8">
              {/* Title Skeleton */}
              <div className="h-6 bg-gray-200 rounded mb-6 animate-pulse" />

              {/* Price Skeleton */}
              <div className="h-6 bg-gray-200 rounded w-24 mx-auto mb-8 animate-pulse" />

              {/* Color Selection Skeleton */}
              <div className="h-12 bg-gray-200 rounded mb-6 animate-pulse" />

              {/* Size Selection Skeleton */}
              <div className="h-12 bg-gray-200 rounded mb-6 animate-pulse" />

              {/* Add to Cart Button Skeleton */}
              <div className="h-12 bg-gray-200 rounded animate-pulse" />
            </div>
          </div>

          {/* Navigation Arrows Skeleton */}
          <div className="absolute left-6 top-1/2 transform -translate-y-1/2 w-[100px] h-[100px] bg-white/10 backdrop-blur-sm rounded-full animate-pulse" />
          <div className="absolute right-6 top-1/2 transform -translate-y-1/2 w-[100px] h-[100px] bg-white/10 backdrop-blur-sm rounded-full animate-pulse" />

          {/* Image Indicators Skeleton */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
            <div className="flex gap-2 bg-black/30 backdrop-blur-sm rounded-full px-4 py-2">
              {[1, 2, 3].map((_, index) => (
                <div
                  key={index}
                  className="w-2 h-2 rounded-full bg-white/50 animate-pulse"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Accordion Section Skeleton */}
        <div className="py-16 px-8">
          <div className="max-w-10xl mx-auto flex flex-col lg:flex-row gap-12">
            {/* Left Side - Accordion Skeleton */}
            <div className="w-full lg:w-[70%] space-y-0">
              {[1, 2, 3].map((_, index) => (
                <div key={index} className="border-b border-gray-200 py-6">
                  <div className="h-6 bg-gray-200 rounded animate-pulse" />
                </div>
              ))}
            </div>

            {/* Right Side - Product Details Skeleton */}
            <div className="w-full lg:w-[30%] space-y-8 border-1 border-gray-100 p-5">
              <div className="flex items-center justify-center">
                <div className="w-[100px] h-[150px] bg-gray-200 rounded animate-pulse" />
              </div>
              <div className="space-y-4">
                <div className="h-6 bg-gray-200 rounded animate-pulse" />
                <div className="h-4 bg-gray-200 rounded animate-pulse" />
                <div className="h-20 bg-gray-200 rounded animate-pulse" />
                <div className="space-y-2">
                  {[1, 2, 3, 4, 5, 6].map((_, index) => (
                    <div
                      key={index}
                      className="h-4 bg-gray-200 rounded animate-pulse"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Skeleton */}
        <div className="py-16 px-8">
          <div className="max-w-7xl mx-auto">
            <div className="h-8 bg-gray-200 rounded w-48 mx-auto mb-12 animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((_, index) => (
                <div key={index} className="space-y-4">
                  <div className="aspect-square bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 bg-gray-200 rounded animate-pulse" />
                  <div className="h-4 bg-gray-200 rounded w-20 animate-pulse" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-medium mb-4">Product not found</h1>
          <p className="text-gray-600">
            The product you're looking for doesn't exist.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Main Product Section */}
      <div className="relative h-screen flex">
        {/* Left Image */}
        <div
          className="relative w-1/2 h-full overflow-hidden cursor-pointer group"
          onClick={() => openImageModal(currentImageIndex)}
        >
          <div className="relative w-full h-full">
            <Image
              src={
                product.images[currentImageIndex] || "/placeholder-product.jpg"
              }
              alt={product.title}
              fill
              className={`object-cover transition-all duration-500 ease-in-out transform ${
                isSliding
                  ? "scale-105 opacity-80 translate-x-1"
                  : "scale-100 opacity-100 translate-x-0"
              } group-hover:scale-105`}
              priority
            />
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
            {/* Subtle overlay during transition */}
            <div
              className={`absolute inset-0 bg-black transition-opacity duration-300 ${
                isSliding ? "opacity-5" : "opacity-0"
              }`}
            />
          </div>
        </div>

        {/* Right Image */}
        <div
          className="relative w-1/2 h-full overflow-hidden cursor-pointer group"
          onClick={() =>
            openImageModal(
              currentImageIndex + 1 < product.images.length
                ? currentImageIndex + 1
                : 0
            )
          }
        >
          <div className="relative w-full h-full">
            <Image
              src={product.images[currentImageIndex + 1] || product.images[0]}
              alt={product.title}
              fill
              className={`object-cover transition-all duration-500 ease-in-out transform ${
                isSliding
                  ? "scale-105 opacity-80 -translate-x-1"
                  : "scale-100 opacity-100 translate-x-0"
              } group-hover:scale-105`}
            />
            {/* Hover overlay */}
            <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
            {/* Subtle overlay during transition */}
            <div
              className={`absolute inset-0 bg-black transition-opacity duration-300 ${
                isSliding ? "opacity-5" : "opacity-0"
              }`}
            />
          </div>
        </div>

        {/* Navigation Arrows */}
        <Button
          variant="link"
          size="icon"
          className={`absolute left-6 top-1/2 transform -translate-y-1/2 rounded-full z-10 h-[100px] w-[100px] 
            transition-all duration-300 ease-in-out hover:scale-110 hover:opacity-90 
            ${
              isSliding
                ? "opacity-50 cursor-not-allowed"
                : "opacity-70 hover:opacity-100"
            }
            bg-white/10 backdrop-blur-sm hover:bg-white/20`}
          onClick={prevImage}
          disabled={isSliding}
        >
          <Image
            src={"/assets/chevron-left.svg"}
            width={80}
            height={80}
            alt="chevron-left"
            className="transition-transform duration-300 ease-in-out hover:scale-110"
          />
        </Button>

        <Button
          variant="link"
          size="icon"
          className={`absolute right-6 top-1/2 transform -translate-y-1/2 rounded-full z-10 h-[100px] w-[100px] 
            transition-all duration-300 ease-in-out hover:scale-110 hover:opacity-90 
            ${
              isSliding
                ? "opacity-50 cursor-not-allowed"
                : "opacity-70 hover:opacity-100"
            }
            bg-white/10 backdrop-blur-sm hover:bg-white/20`}
          onClick={nextImage}
          disabled={isSliding}
        >
          <Image
            src={"/assets/chevron-right.svg"}
            width={80}
            height={80}
            alt="chevron-right"
            className="transition-transform duration-300 ease-in-out hover:scale-110"
          />
        </Button>

        {/* Image Indicators */}
        {product.images.length > 1 && (
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10">
            <div className="flex gap-2 bg-black/30 backdrop-blur-sm rounded-full px-4 py-2">
              {product.images.map((_, index) => (
                <button
                  key={index}
                  onClick={() => {
                    if (!isSliding) {
                      setIsSliding(true);
                      setTimeout(() => {
                        setCurrentImageIndex(index);
                      }, 200);
                      setTimeout(() => {
                        setIsSliding(false);
                      }, 600);
                    }
                  }}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ease-in-out ${
                    index === currentImageIndex
                      ? "bg-white scale-125"
                      : "bg-white/50 hover:bg-white/80 hover:scale-110"
                  } ${isSliding ? "opacity-50" : "opacity-100"}`}
                  disabled={isSliding}
                />
              ))}
            </div>
          </div>
        )}

        {/* Product Info Card - Center */}
        <div
          className={`absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20 
          transition-all duration-300 ease-in-out ${
            isSliding ? "scale-98 opacity-95" : "scale-100 opacity-100"
          }`}
        >
          <Card
            className="w-96 bg-white/95 backdrop-blur-sm shadow-2xl border-0 rounded-none 
            transition-all duration-300 ease-in-out hover:shadow-3xl hover:bg-white/98"
          >
            <CardContent className="p-8 text-center">
              {/* Product Title */}
              <h1 className="text-lg font-medium uppercase tracking-wider mb-6 text-black">
                {product.title}
              </h1>

              {/* Price */}
              <div className="mb-8">
                <span className="text-lg font-medium text-black">
                  ₺{product.price.toLocaleString("tr-TR")}
                </span>
                {product.comparePrice && (
                  <span className="text-sm text-gray-600 line-through ml-2">
                    ₺{product.comparePrice.toLocaleString("tr-TR")}
                  </span>
                )}
              </div>

              {/* Color Selection */}
              {product.colors && product.colors.length > 0 && (
                <div className="mb-6">
                  <button
                    onClick={() => setVariationsOpen(!variationsOpen)}
                    className="flex items-center gap-3 w-full p-3 border border-gray-300 hover:border-gray-500 transition-colors"
                  >
                    {selectedColor && (
                      <div
                        className="w-4 h-4 rounded-full border border-gray-300"
                        style={{
                          backgroundColor: product.colors.find(
                            (c) => c.value === selectedColor
                          )?.code,
                        }}
                      />
                    )}
                    <span className="text-sm text-black capitalize">
                      {selectedColor
                        ? product.colors.find((c) => c.value === selectedColor)
                            ?.name
                        : "Select Color"}
                    </span>
                    <ChevronRight
                      className={`h-4 w-4 ml-auto transition-transform ${
                        variationsOpen ? "rotate-90" : ""
                      }`}
                    />
                  </button>

                  {/* Variations Carousel */}
                  {variationsOpen &&
                    product.variations &&
                    product.variations.length > 0 && (
                      <div className="mt-4 relative">
                        {/* Navigation Arrows */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-gray-700 bg-opacity-50 hover:bg-gray-600 hover:bg-opacity-60 rounded-full shadow-lg disabled:invisible transition-all duration-200"
                          onClick={() => {
                            if (variationScrollRef.current) {
                              variationScrollRef.current.scrollBy({
                                left: -200,
                                behavior: "smooth",
                              });
                            }
                          }}
                          disabled={variationScrollPosition <= 0}
                        >
                          <ChevronLeft className="h-4 w-4 text-white" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-gray-700 bg-opacity-50 hover:bg-gray-600 hover:bg-opacity-60 rounded-full shadow-lg disabled:invisible transition-all duration-200"
                          onClick={() => {
                            if (variationScrollRef.current) {
                              variationScrollRef.current.scrollBy({
                                left: 200,
                                behavior: "smooth",
                              });
                            }
                          }}
                          disabled={
                            variationScrollPosition >= variationMaxScroll
                          }
                        >
                          <ChevronRight className="h-4 w-4 text-white" />
                        </Button>

                        {/* Color Selection Row */}
                        <div className="flex gap-2 mb-3">
                          {product.colors.map((color) => (
                            <button
                              key={color.value}
                              onClick={() => setSelectedColor(color.value)}
                              className={`w-6 h-6 rounded-full border-2 transition-all duration-200 ${
                                selectedColor === color.value
                                  ? "border-black scale-110 shadow-lg"
                                  : "border-gray-300 hover:border-gray-500"
                              }`}
                              style={{ backgroundColor: color.code }}
                              title={color.name}
                            />
                          ))}
                        </div>

                        {/* Variations Scroll Container */}
                        <div
                          ref={variationScrollRef}
                          className="flex gap-2 overflow-x-auto py-2"
                          onScroll={() => {
                            if (variationScrollRef.current) {
                              const scrollLeft =
                                variationScrollRef.current.scrollLeft;
                              const maxScrollLeft =
                                variationScrollRef.current.scrollWidth -
                                variationScrollRef.current.clientWidth;
                              setVariationScrollPosition(scrollLeft);
                              setVariationMaxScroll(maxScrollLeft);
                            }
                          }}
                        >
                          {product.variations.map((variation) => (
                            <Link
                              key={variation.id}
                              href={`/products/${variation.slug}`}
                              className="flex-shrink-0 group cursor-pointer"
                            >
                              <div className="w-16 h-20 overflow-hidden bg-gray-100">
                                <Image
                                  src={
                                    variation.image ||
                                    "/placeholder-product.jpg"
                                  }
                                  alt={variation.title}
                                  width={64}
                                  height={80}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              )}

              {/* Size Selection */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-black">Size</span>
                  <Dialog open={sizeGuideOpen} onOpenChange={setSizeGuideOpen}>
                    <DialogTrigger asChild>
                      <Button
                        variant="link"
                        className="text-xs underline p-0 h-auto text-black hover:text-gray-600"
                      >
                        <Ruler className="h-3 w-3 mr-1" />
                        Size Guide
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                      <DialogHeader>
                        <DialogTitle>Size Guide</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="grid grid-cols-4 gap-2 text-sm font-medium border-b pb-2">
                          <span>Size</span>
                          <span>Chest (cm)</span>
                          <span>Waist (cm)</span>
                          <span>Hip (cm)</span>
                        </div>
                        {Object.entries(SIZE_GUIDE).map(
                          ([size, measurements]) => (
                            <div
                              key={size}
                              className="grid grid-cols-4 gap-2 text-sm"
                            >
                              <span className="font-medium uppercase">
                                {size}
                              </span>
                              <span>{measurements.chest}</span>
                              <span>{measurements.waist}</span>
                              <span>{measurements.hip}</span>
                            </div>
                          )
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                <Select value={selectedSize} onValueChange={setSelectedSize}>
                  <SelectTrigger className="w-full rounded-none border-black">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    {SIZES.map((size) => (
                      <SelectItem key={size.value} value={size.value}>
                        {size.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Add to Cart Button */}
              <Button
                onClick={addToCart}
                className="w-full bg-black text-white hover:bg-gray-800 rounded-none py-3 mb-4 font-medium tracking-wide"
              >
                ADD TO SHOPPING BAG
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Favorite Button - Bottom Left */}
        <div className="absolute bottom-6 right-6 z-20">
          <Button
            variant="link"
            size="icon"
            onClick={handleToggleFavorite}
            className="text-black p-2 h-12 w-12 rounded-full"
          >
            <Heart
              className={`h-6 w-6 transition-all duration-200 ${
                isFavorite(product.id)
                  ? "fill-black text-black"
                  : "text-black hover:fill-black"
              }`}
            />
          </Button>
        </div>
      </div>

      {/* Accordion Menu and Product Details Section */}
      <div className="py-16 px-8">
        <div className="max-w-10xl mx-auto flex flex-col lg:flex-row gap-12">
          {/* Left Side - Accordion Menu (70%) */}
          <div className="w-full lg:w-[70%] space-y-0 text-black">
            {/* Shipping, Returns & Exchanges */}
            <Collapsible
              open={openAccordion === "shipping"}
              onOpenChange={(isOpen) =>
                setOpenAccordion(isOpen ? "shipping" : null)
              }
            >
              <CollapsibleTrigger className="flex w-full items-center justify-between py-6 border-b border-gray-200 text-left">
                <span className="text-lg font-medium uppercase tracking-wider">
                  SHIPPING, RETURNS & EXCHANGES
                </span>
                <Plus className="h-4 w-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-45" />
              </CollapsibleTrigger>
              <CollapsibleContent className="pb-6 pt-2">
                <div className="text-sm text-gray-700 space-y-4">
                  <p>Free shipping on orders over ₺500.</p>
                  <p>Standard delivery: 2-5 business days</p>
                  <p>Express delivery: 1-2 business days</p>
                  <p>Returns accepted within 30 days of purchase.</p>
                  <p>Items must be in original condition with tags attached.</p>
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Payment Options */}
            <Collapsible
              open={openAccordion === "payment"}
              onOpenChange={(isOpen) =>
                setOpenAccordion(isOpen ? "payment" : null)
              }
            >
              <CollapsibleTrigger className="flex w-full items-center justify-between py-6 border-b border-gray-200 text-left">
                <span className="text-lg font-medium uppercase tracking-wider">
                  PAYMENT OPTIONS
                </span>
                <Plus className="h-4 w-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-45" />
              </CollapsibleTrigger>
              <CollapsibleContent className="pb-6 pt-2">
                <div className="text-sm text-gray-700 space-y-2">
                  <p>• Credit Cards (Visa, Mastercard, American Express)</p>
                  <p>• PayPal</p>
                  <p>• Apple Pay</p>
                  <p>• Google Pay</p>
                  <p>• Bank Transfer</p>
                  <p>• Installment options available</p>
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Luxury Packaging */}
            <Collapsible
              open={openAccordion === "packaging"}
              onOpenChange={(isOpen) =>
                setOpenAccordion(isOpen ? "packaging" : null)
              }
            >
              <CollapsibleTrigger className="flex w-full items-center justify-between py-6 border-b border-gray-200 text-left">
                <span className="text-lg font-medium uppercase tracking-wider">
                  LUXURY PACKAGING
                </span>
                <Plus className="h-4 w-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-45" />
              </CollapsibleTrigger>
              <CollapsibleContent className="pb-6 pt-2">
                <div className="text-sm text-gray-700 space-y-4">
                  <p>Each item comes in signature luxury packaging.</p>
                  <p>Includes premium gift box and shopping bag.</p>
                  <p>Perfect for gifting or personal collection.</p>
                  <p>Sustainable and eco-friendly materials used.</p>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Right Side - Product Details (30%) */}
          <div className="w-full lg:w-[30%] space-y-8 text-black border-1 border-gray-100 p-5">
            <div className="flex items-center justify-center ">
              <Image
                src={product.images[0]}
                width={100}
                height={150}
                alt="image"
              />
            </div>
            <div>
              <h2 className="text-lg font-medium uppercase tracking-wider mb-6">
                PRODUCT DETAILS
              </h2>

              <div className="space-y-4 text-sm">
                <p className="text-gray-800 font-medium">Style {product.sku}</p>

                <div className="text-gray-700 leading-relaxed">
                  <p>
                    {product.description ||
                      "The archival Flora print from the 1960s comes to life on ready-to-wear, exploring fresh hues and gradients for Pre-Fall 2025 with a romantic touch. A faded version of the motif appears atop this classic shirt silhouette."}
                  </p>
                </div>

                <ul className="space-y-2 text-gray-700">
                  <li>▪ White and multicolor cotton poplin</li>
                  <li>▪ Allover Flora print</li>
                  <li>▪ Unlined</li>
                  <li>▪ Point collar</li>
                  <li>▪ Button closure</li>
                  <li>▪ Made in Italy</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <RelatedProducts productSlug={product.slug} />

      {/* Full Screen Image Modal */}
      {imageModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-white backdrop-blur-lg flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setImageModalOpen(false);
            }
          }}
        >
          {/* Close Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setImageModalOpen(false);
            }}
            className="absolute top-6 right-6 text-black hover:text-gray-600 transition-colors z-20 bg-white/80 backdrop-blur-sm rounded-full p-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
              className="w-6 h-6"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          {/* Image Container */}
          <div
            className="relative w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative max-w-[90vw] max-h-[90vh] w-full h-full">
              <Image
                src={
                  product.images[modalImageIndex] || "/placeholder-product.jpg"
                }
                alt={product.title}
                fill
                className="object-contain"
                priority
              />
            </div>

            {/* Navigation Arrows */}
            {product.images.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    prevModalImage();
                  }}
                  className="absolute left-6 top-1/2 transform -translate-y-1/2 text-black hover:text-gray-600 transition-all duration-300 hover:scale-110 z-10"
                >
                  <div className="bg-white/80 backdrop-blur-sm rounded-full p-3 shadow-lg">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 19.5L8.25 12l7.5-7.5"
                      />
                    </svg>
                  </div>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    nextModalImage();
                  }}
                  className="absolute right-6 top-1/2 transform -translate-y-1/2 text-black hover:text-gray-600 transition-all duration-300 hover:scale-110 z-10"
                >
                  <div className="bg-white/80 backdrop-blur-sm rounded-full p-3 shadow-lg">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8.25 4.5l7.5 7.5-7.5 7.5"
                      />
                    </svg>
                  </div>
                </button>
              </>
            )}

            {/* Image Counter */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 text-black bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 text-sm z-10 shadow-lg">
              {modalImageIndex + 1} / {product.images.length}
            </div>

            {/* Image Indicators */}
            {product.images.length > 1 && (
              <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-10">
                <div className="flex gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
                  {product.images.map((_, index) => (
                    <button
                      key={index}
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalImageIndex(index);
                      }}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        index === modalImageIndex
                          ? "bg-black scale-125"
                          : "bg-black/50 hover:bg-black/80 hover:scale-110"
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
