"use client";

import Image from "next/image";

interface ProductHeroProps {
  title: string;
  subtitle?: string;
}

export default function ProductHero({ title, subtitle }: ProductHeroProps) {
  return (
    <div className="relative h-96 md:h-[500px] overflow-hidden">
      <Image
        src="/assets/images/tiger.png"
        alt={title}
        fill
        className="object-cover"
        priority
      />

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <h1
          className="text-4xl md:text-6xl font-light tracking-[0.2em] uppercase mb-4"
          style={{ fontFamily: "Inter, sans-serif" }}
        >
          {title}
        </h1>
        {subtitle && (
          <p
            className="text-lg md:text-xl font-light tracking-wider"
            style={{ fontFamily: "Inter, sans-serif" }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
