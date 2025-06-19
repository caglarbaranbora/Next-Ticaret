"use client";
import React from "react";
import Image from "next/image";

export default function Loading() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        {/* Logo with pulse animation */}
        <div className="relative w-32 h-32 mx-auto mb-8">
          <Image
            src="/assets/images/tiger.png"
            alt="secrète"
            fill
            className="object-contain animate-pulse"
          />
        </div>

        {/* Loading Text */}
        <div className="space-y-4">
          <h2 className="text-lg font-medium uppercase tracking-wider text-black">
            SECRÈTE
          </h2>

          {/* Loading Dots */}
          <div className="flex justify-center space-x-2">
            <div
              className="w-2 h-2 bg-black rounded-full animate-bounce"
              style={{ animationDelay: "0ms" }}
            ></div>
            <div
              className="w-2 h-2 bg-black rounded-full animate-bounce"
              style={{ animationDelay: "150ms" }}
            ></div>
            <div
              className="w-2 h-2 bg-black rounded-full animate-bounce"
              style={{ animationDelay: "300ms" }}
            ></div>
          </div>

          <p className="text-sm text-gray-500 uppercase tracking-wider">
            LOADING...
          </p>
        </div>
      </div>
    </div>
  );
}
