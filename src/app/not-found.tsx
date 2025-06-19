"use client";
import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  useEffect(() => {
    // Hide header and footer
    const header = document.querySelector("header");
    const footer = document.querySelector("footer");

    if (header) header.style.display = "none";
    if (footer) footer.style.display = "none";

    // Cleanup on unmount
    return () => {
      if (header) header.style.display = "";
      if (footer) footer.style.display = "";
    };
  }, []);

  return (
    <div className="min-h-screen relative flex items-center justify-center">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/assets/images/blackPanther.png"
          alt="Background"
          fill
          className="object-cover opacity-20"
          priority
        />
        <div className="absolute inset-0 bg-white/70" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-8 py-16 text-center">
        {/* 404 Text */}
        <div className="mb-8">
          <h1 className="text-8xl font-light text-black mb-4 tracking-widest">
            404
          </h1>
          <h2 className="text-2xl font-medium uppercase tracking-wider text-black mb-6">
            PAGE NOT FOUND
          </h2>
          <p className="text-gray-600 leading-relaxed max-w-lg mx-auto mb-8">
            The page you are looking for might have been removed, had its name
            changed, or is temporarily unavailable.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/">
            <Button className="bg-red-800 text-white hover:bg-gray-800 rounded-none px-8 py-3 font-medium uppercase tracking-wider transition-all duration-300">
              GO TO HOMEPAGE
            </Button>
          </Link>
        </div>

        {/* Additional Links */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 uppercase tracking-wider mb-4">
            OR EXPLORE
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <Link
              href="/products?gender=men"
              className="text-black hover:text-gray-600 uppercase tracking-wider transition-colors"
            >
              MEN
            </Link>
            <Link
              href="/products?gender=women"
              className="text-black hover:text-gray-600 uppercase tracking-wider transition-colors"
            >
              WOMEN
            </Link>
            <Link
              href="/contact"
              className="text-black hover:text-gray-600 uppercase tracking-wider transition-colors"
            >
              CONTACT
            </Link>
            <Link
              href="/about"
              className="text-black hover:text-gray-600 uppercase tracking-wider transition-colors"
            >
              ABOUT
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
