"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  ArrowRight,
  Star,
  Truck,
  Shield,
  RotateCcw,
  ChevronRight,
  Gift,
  Zap,
  Heart,
  ShoppingCart,
} from "lucide-react";
import { useEffect, useState } from "react";

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  tags: string[];
  isFeatured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  viewCount: number;
  salesCount: number;
  averageRating: number;
  reviewCount: number;
}

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [todaysDeals, setTodaysDeals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      // Öne çıkan ürünleri getir
      const featuredResponse = await fetch(
        "/api/products?featured=true&limit=8"
      );
      if (featuredResponse.ok) {
        const featuredData = await featuredResponse.json();
        setFeaturedProducts(featuredData.products || []);
      }

      // Günün fırsatları için rastgele ürünler getir
      const dealsResponse = await fetch("/api/products?random=true&limit=8");
      if (dealsResponse.ok) {
        const dealsData = await dealsResponse.json();
        setTodaysDeals(dealsData.products || []);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  };

  // Hero banners for main carousel
  const heroBanners = [
    {
      id: 1,
      title: "Yeni Sezon Koleksiyonu",
      subtitle: "En trendyol parçalarla stilinizi yenileyin",
      image:
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=400&fit=crop",
      cta: "Koleksiyonu İncele",
      href: "/products",
    },
    {
      id: 2,
      title: "Kış Koleksiyonunda %50'ye Varan İndirim",
      subtitle: "Soğuk havalarda tarzınızı koruyun",
      image:
        "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200&h=400&fit=crop",
      cta: "Fırsatları Gör",
      href: "/products/category/kis-giyim",
    },
    {
      id: 3,
      title: "Ücretsiz Kargo",
      subtitle: "150₺ ve üzeri tüm siparişlerde",
      image:
        "https://images.unsplash.com/photo-1566663896161-6d8f7e1c7d11?w=1200&h=400&fit=crop",
      cta: "Alışverişe Başla",
      href: "/products",
    },
  ];

  // Clothing categories
  const categories = [
    {
      name: "Kadın Giyim",
      image:
        "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=150&h=150&fit=crop",
      href: "/products/category/kadin-giyim",
    },
    {
      name: "Erkek Giyim",
      image:
        "https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?w=150&h=150&fit=crop",
      href: "/products/category/erkek-giyim",
    },
    {
      name: "Elbise",
      image:
        "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=150&h=150&fit=crop",
      href: "/products/category/elbise",
    },
    {
      name: "T-Shirt",
      image:
        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=150&h=150&fit=crop",
      href: "/products/category/t-shirt",
    },
    {
      name: "Pantolon",
      image:
        "https://images.unsplash.com/photo-1542272604-787c3835535d?w=150&h=150&fit=crop",
      href: "/products/category/pantolon",
    },
    {
      name: "Gömlek",
      image:
        "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=150&h=150&fit=crop",
      href: "/products/category/gomlek",
    },
    {
      name: "Ayakkabı",
      image:
        "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=150&h=150&fit=crop",
      href: "/products/category/ayakkabi",
    },
    {
      name: "Aksesuar",
      image:
        "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=150&h=150&fit=crop",
      href: "/products/category/aksesuar",
    },
  ];

  const services = [
    {
      icon: Truck,
      title: "Ücretsiz Teslimat",
      description: "150₺ ve üzeri siparişlerde",
    },
    {
      icon: RotateCcw,
      title: "Kolay İade",
      description: "30 gün içinde koşulsuz iade",
    },
    {
      icon: Shield,
      title: "Güvenli Alışveriş",
      description: "256-bit SSL güvenlik",
    },
    {
      icon: Gift,
      title: "Hediye Paketi",
      description: "Ücretsiz hediye paketi seçeneği",
    },
  ];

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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Carousel */}
      <div className="relative bg-white dark:bg-gray-800">
        <Carousel className="w-full max-w-7xl mx-auto">
          <CarouselContent>
            {heroBanners.map((banner) => (
              <CarouselItem key={banner.id}>
                <div className="relative h-[300px] md:h-[400px] overflow-hidden rounded-lg">
                  <img
                    src={banner.image}
                    alt={banner.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="absolute inset-0 flex items-center">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                      <div className="max-w-lg text-white">
                        <h1 className="text-2xl md:text-4xl font-bold mb-4">
                          {banner.title}
                        </h1>
                        <p className="text-lg mb-6 opacity-90">
                          {banner.subtitle}
                        </p>
                        <Button
                          asChild
                          size="lg"
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <Link href={banner.href}>{banner.cta}</Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-4" />
          <CarouselNext className="right-4" />
        </Carousel>
      </div>

      {/* Categories Grid */}
      <section className="py-8 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
            Kategoriler
          </h2>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
            {categories.map((category, index) => (
              <Link
                key={index}
                href={category.href}
                className="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
              >
                <div className="w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden mb-3 group-hover:scale-105 transition-transform">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="text-sm font-medium text-center text-gray-900 dark:text-white">
                  {category.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Today's Deals */}
      <section className="py-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Zap className="h-6 w-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Günün Fırsatları
              </h2>
            </div>
            <Link
              href="/deals"
              className="text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium"
            >
              Tümünü Gör <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse border-0 shadow-sm">
                  <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {todaysDeals.map((product) => (
                <Card
                  key={product.id}
                  className="group hover:shadow-lg transition-shadow border-0 shadow-sm relative"
                >
                  <Link href={`/products/${product.slug}`}>
                    <div className="relative">
                      <img
                        src={product.images?.[0] || "/placeholder-image.jpg"}
                        alt={product.title}
                        className="w-full h-48 object-cover rounded-t-lg"
                      />
                      {product.tags.length > 0 && (
                        <Badge
                          className={`absolute top-2 left-2 ${getTagColor(
                            product.tags[0]
                          )} text-white`}
                        >
                          {getTagText(product.tags[0])}
                        </Badge>
                      )}
                      {product.comparePrice &&
                        product.comparePrice > product.price && (
                          <Badge className="absolute top-2 right-2 bg-red-500 text-white">
                            %
                            {Math.round(
                              ((product.comparePrice - product.price) /
                                product.comparePrice) *
                                100
                            )}{" "}
                            İndirim
                          </Badge>
                        )}
                    </div>
                  </Link>

                  {/* Hover Actions - Sağ üst köşede */}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="w-8 h-8 p-0 bg-white/90 hover:bg-white"
                    >
                      <Heart className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="w-8 h-8 p-0 bg-white/90 hover:bg-white"
                    >
                      <ShoppingCart className="h-4 w-4" />
                    </Button>
                  </div>

                  <CardContent className="p-4">
                    <Link href={`/products/${product.slug}`}>
                      <h3 className="font-medium text-sm mb-2 line-clamp-2 text-gray-900 dark:text-white hover:text-blue-600">
                        {product.title}
                      </h3>
                    </Link>

                    <div className="flex items-center gap-1 mb-2">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < Math.round(product.averageRating)
                                ? "text-yellow-400 fill-current"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-gray-600 dark:text-gray-400">
                        ({product.reviewCount})
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-red-600">
                          {formatCurrency(product.price)}
                        </span>
                        {product.comparePrice &&
                          product.comparePrice > product.price && (
                            <span className="text-sm text-gray-500 line-through">
                              {formatCurrency(product.comparePrice)}
                            </span>
                          )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-8 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Öne Çıkan Ürünler
            </h2>
            <Link
              href="/products"
              className="text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium"
            >
              Tümünü Gör <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <Card key={i} className="animate-pulse border-0 shadow-sm">
                  <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Carousel className="w-full">
              <CarouselContent className="-ml-2 md:-ml-4">
                {featuredProducts.map((product) => (
                  <CarouselItem
                    key={product.id}
                    className="pl-2 md:pl-4 basis-1/2 md:basis-1/4"
                  >
                    <Card className="group hover:shadow-lg transition-shadow border-0 shadow-sm relative">
                      <Link href={`/products/${product.slug}`}>
                        <div className="relative">
                          <img
                            src={
                              product.images?.[0] || "/placeholder-image.jpg"
                            }
                            alt={product.title}
                            className="w-full h-48 object-cover rounded-t-lg"
                          />
                          <Badge className="absolute top-2 left-2 bg-blue-600 text-white">
                            Öne Çıkan
                          </Badge>
                        </div>
                      </Link>

                      {/* Hover Actions - Sağ üst köşede */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          className="w-8 h-8 p-0 bg-white/90 hover:bg-white"
                        >
                          <Heart className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          className="w-8 h-8 p-0 bg-white/90 hover:bg-white"
                        >
                          <ShoppingCart className="h-4 w-4" />
                        </Button>
                      </div>

                      <CardContent className="p-4">
                        <Link href={`/products/${product.slug}`}>
                          <h3 className="font-medium text-sm mb-2 line-clamp-2 text-gray-900 dark:text-white hover:text-blue-600">
                            {product.title}
                          </h3>
                        </Link>

                        <div className="flex items-center gap-1 mb-2">
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`h-3 w-3 ${
                                  i < Math.round(product.averageRating)
                                    ? "text-yellow-400 fill-current"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-gray-600 dark:text-gray-400">
                            ({product.reviewCount})
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-lg font-bold text-gray-900 dark:text-white">
                            {formatCurrency(product.price)}
                          </span>
                          <div className="flex items-center gap-1 text-xs text-green-600">
                            <Truck className="h-3 w-3" />
                            <span>Ücretsiz Kargo</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious className="left-2" />
              <CarouselNext className="right-2" />
            </Carousel>
          )}
        </div>
      </section>

      {/* Services */}
      <section className="py-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {services.map((service, index) => (
              <div
                key={index}
                className="flex flex-col items-center text-center p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm"
              >
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4">
                  <service.icon className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  {service.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-12 bg-gray-800 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            Özel Fırsatları Kaçırmayın
          </h2>
          <p className="text-gray-300 mb-8">
            Yeni koleksiyonlar, özel indirimler ve kampanyalardan ilk siz
            haberdar olun
          </p>
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
            <input
              type="email"
              placeholder="E-posta adresiniz"
              className="flex-1 px-4 py-3 rounded-lg border border-gray-600 bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8">
              Abone Ol
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
