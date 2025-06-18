"use client";

import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Heart, ShoppingCart, Star } from "lucide-react";
import { useEffect, useState } from "react";

interface Product {
  id: string;
  title: string;
  slug: string;
  price: number;
  comparePrice?: number;
  images: string[];
  category: {
    name: string;
    slug: string;
  };
  averageRating: number;
  reviewCount: number;
  tags: string[];
}

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [todaysDeals, setTodaysDeals] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const [featuredRes, dealsRes] = await Promise.all([
        fetch("/api/products?featured=true&limit=8"),
        fetch("/api/products?deals=true&limit=6"),
      ]);

      if (featuredRes.ok) {
        const featuredData = await featuredRes.json();
        setFeaturedProducts(featuredData.products || []);
      }

      if (dealsRes.ok) {
        const dealsData = await dealsRes.json();
        setTodaysDeals(dealsData.products || []);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      {/* Hero Section - Full Screen - Starts from very top */}
      <section className="fixed top-0 left-0 w-full h-screen z-0">
        {/* Background Image - Full Screen */}
        <div className="absolute inset-0 w-full h-full">
          <Image
            src="/assets/images/hero.png"
            alt="secrète Collection"
            fill
            className="object-cover w-full h-full"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-black/30"></div>
        </div>

        {/* Content Overlay */}
        <div className="relative z-10 flex items-center justify-center h-full w-full">
          <div className="text-center text-white max-w-4xl mx-auto px-4">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-light tracking-[0.2em] uppercase mb-8">
              DIscover Luxury
            </h1>
            <p className="text-lg md:text-xl lg:text-2xl font-light tracking-[0.1em] mb-12 max-w-2xl mx-auto">
              Explore our exclusive collection
            </p>
            <Button
              asChild
              className="bg-white text-black hover:bg-gray-100 px-8 md:px-12 py-3 md:py-4 text-sm md:text-lg font-medium tracking-[0.1em] uppercase"
            >
              <Link href="/products">Shop Now</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Content starts after hero */}
      <div className="relative z-20 bg-white" style={{ marginTop: "100vh" }}>
        {/* Gender Collections - Elite Section */}
        <section className="py-12 px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-10xl mx-auto">
            {/* Women's Section */}
            <div className="relative group cursor-pointer overflow-hidden rounded-lg shadow-lg">
              <Link href="/products?gender=women">
                <div className="relative aspect-[2/3]">
                  <Image
                    src="/assets/images/woman.png"
                    alt="Women's Collection"
                    fill
                    className="object-cover transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-black/20  transition-all duration-500"></div>

                  {/* Content Overlay */}
                  <div className="absolute inset-0 flex flex-col justify-center items-center text-white">
                    <div className="text-center">
                      <h2 className="text-4xl md:text-6xl font-light tracking-[0.3em] uppercase mb-6">
                        Women
                      </h2>
                      <div className="w-20 h-px bg-white mx-auto mb-6"></div>
                      <p className="text-base md:text-lg font-light tracking-[0.2em] uppercase mb-8">
                        DIscover the Collection
                      </p>
                      <div className="border border-white px-6 py-2 hover:bg-white hover:text-black transition-all duration-300">
                        <span className="text-sm font-medium tracking-[0.1em] uppercase">
                          Shop Women
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </div>

            {/* Men's Section */}
            <div className="relative group cursor-pointer overflow-hidden rounded-lg shadow-lg">
              <Link href="/products?gender=men">
                <div className="relative aspect-[2/3]">
                  <Image
                    src="/assets/images/man.png"
                    alt="Men's Collection"
                    fill
                    className="object-cover transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-black/20 transition-all duration-500"></div>

                  {/* Content Overlay */}
                  <div className="absolute inset-0 flex flex-col justify-center items-center text-white">
                    <div className="text-center">
                      <h2 className="text-4xl md:text-6xl font-light tracking-[0.3em] uppercase mb-6">
                        Men
                      </h2>
                      <div className="w-20 h-px bg-white mx-auto mb-6"></div>
                      <p className="text-base md:text-lg font-light tracking-[0.2em] uppercase mb-8">
                        DIscover the Collection
                      </p>
                      <div className="border border-white px-6 py-2 hover:bg-white hover:text-black transition-all duration-300">
                        <span className="text-sm font-medium tracking-[0.1em] uppercase">
                          Shop Men
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* secrète Services */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-light tracking-[0.3em] uppercase text-black mb-4">
                secrète Services
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Book an Appointment */}
              <div className="text-center group">
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 mb-8">
                  <Image
                    src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&h=450&fit=crop"
                    alt="Book an Appointment"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  {/* Play button overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center group-hover:bg-white transition-colors duration-300">
                      <div className="w-0 h-0 border-l-[12px] border-l-black border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent ml-1"></div>
                    </div>
                  </div>
                </div>
                <h3 className="text-xl font-medium tracking-[0.1em] uppercase text-black mb-4">
                  Book an Appointment
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-8 max-w-sm mx-auto">
                  Enjoy priority access to the boutique of your choice at the
                  time and date that suits you. When you arrive, your Client
                  Advisor will guide you through a hand-picked selection of
                  pieces for you to try-on and style.
                </p>
                <Button
                  variant="outline"
                  className="border-black text-black hover:bg-black hover:text-white px-8 py-2 text-sm font-medium tracking-[0.1em] uppercase"
                >
                  Book an In Store Appointment
                </Button>
              </div>

              {/* Complimentary Shipping & Returns */}
              <div className="text-center group">
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 mb-8">
                  <Image
                    src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=450&fit=crop"
                    alt="Complimentary Shipping & Returns"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  {/* Play button overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center group-hover:bg-white transition-colors duration-300">
                      <div className="w-0 h-0 border-l-[12px] border-l-black border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent ml-1"></div>
                    </div>
                  </div>
                </div>
                <h3 className="text-xl font-medium tracking-[0.1em] uppercase text-black mb-4">
                  Complimentary Shipping & Returns
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-8 max-w-sm mx-auto">
                  Enjoy shipping in 1 — 2 business days, complimentary returns
                  and streamlined exchanges with no extra cost.
                </p>
                <Button
                  variant="outline"
                  className="border-black text-black hover:bg-black hover:text-white px-8 py-2 text-sm font-medium tracking-[0.1em] uppercase"
                >
                  Complimentary Shipping
                </Button>
              </div>

              {/* Personalisation */}
              <div className="text-center group">
                <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 mb-8">
                  <Image
                    src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=450&fit=crop"
                    alt="Personalisation"
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  {/* Play button overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center group-hover:bg-white transition-colors duration-300">
                      <div className="w-0 h-0 border-l-[12px] border-l-black border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent ml-1"></div>
                    </div>
                  </div>
                </div>
                <h3 className="text-xl font-medium tracking-[0.1em] uppercase text-black mb-4">
                  Personalisation
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-8 max-w-sm mx-auto">
                  Emboss select bags, luggage, belts, leather accessories, and
                  items from the pet's collection with initials to create a
                  truly unique piece.
                </p>
                <Button
                  variant="outline"
                  className="border-black text-black hover:bg-black hover:text-white px-8 py-2 text-sm font-medium tracking-[0.1em] uppercase"
                >
                  Discover The Collection
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 border-b border-gray-800 bg-black">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-light tracking-[0.3em] uppercase mb-8">
              Sign up for secrète Updates
            </h2>
            <p className="text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
              Get exclusive updates on the collection's launch, personalised
              communication and the House's latest news.
            </p>
            <div className="mb-8">
              <button className="text-sm font-medium tracking-[0.1em] uppercase border-b border-white pb-1 hover:border-gray-300 transition-colors">
                + Subscribe
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
