"use client";
import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);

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
  }, [error]);

  return (
    <div className="min-h-screen relative flex items-center justify-center">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <Image
          src="/assets/images/whiteTiger.png"
          alt="Background"
          fill
          className="object-cover opacity-15"
          priority
        />
        <div className="absolute inset-0 bg-white/80" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-8 py-16 text-center">
        {/* Error Text */}
        <div className="mb-8">
          <h1 className="text-8xl font-light text-black mb-4 tracking-widest">
            500
          </h1>
          <h2 className="text-2xl font-medium uppercase tracking-wider text-black mb-6">
            SOMETHING WENT WRONG
          </h2>
          <p className="text-gray-600 leading-relaxed max-w-lg mx-auto mb-8">
            We apologize for the inconvenience. Our team has been notified and
            is working to resolve this issue.
          </p>

          {/* Error Details (only in development) */}
          {process.env.NODE_ENV === "development" && (
            <div className="bg-gray-100 p-4 rounded-none text-left text-sm text-gray-700 max-w-2xl mx-auto mb-8">
              <strong>Error Details:</strong>
              <br />
              {error.message}
              {error.digest && (
                <>
                  <br />
                  <strong>Digest:</strong> {error.digest}
                </>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link href="/">
            <Button
              variant="link"
              className="bg-red-800 text-white hover:bg-gray-800  rounded-none px-8 py-3 font-medium uppercase tracking-wider transition-all duration-300"
            >
              GO TO HOMEPAGE
            </Button>
          </Link>
        </div>

        {/* Additional Actions */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 uppercase tracking-wider mb-4">
            NEED HELP?
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <Link
              href="/contact"
              className="text-black hover:text-gray-600 uppercase tracking-wider transition-colors"
            >
              CONTACT SUPPORT
            </Link>
            <Link
              href="/products"
              className="text-black hover:text-gray-600 uppercase tracking-wider transition-colors"
            >
              BROWSE PRODUCTS
            </Link>
            <button
              onClick={() => window.location.reload()}
              className="text-black hover:text-gray-600 uppercase tracking-wider transition-colors"
            >
              RELOAD PAGE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
