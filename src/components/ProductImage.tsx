"use client";

import type { Product } from "@/lib/products";

interface Props {
  product: Product;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const STATIC_FRUIT_IMAGES: Record<string, string> = {
  dragon: "/hero-dragon.png",
  kitsune: "/hero-kitsune.png",
  rumble: "/hero-rumble.png",
  magnet: "/hero-magnet.png",
};

export default function ProductImage({ product, size = "md", className = "" }: Props) {
  const src =
    product.imageData ||
    product.imageUrl ||
    STATIC_FRUIT_IMAGES[product.slug.toLowerCase()];
  const fontSize =
    size === "sm"
      ? "text-4xl"
      : size === "md"
        ? "text-6xl sm:text-7xl"
        : size === "lg"
          ? "text-[112px]"
          : "text-[140px] sm:text-[180px]";

  if (src) {
    return (
      <img
        src={src}
        alt={product.name}
        className={`absolute inset-0 w-full h-full object-cover ${className}`}
        loading="lazy"
      />
    );
  }

  return (
    <div
      className={`absolute inset-0 flex items-center justify-center ${className}`}
      style={{ background: product.gradient }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.12),rgba(8,8,8,0.45)_75%)]"
      />
      <span
        aria-hidden="true"
        className={`relative z-10 ${fontSize} drop-shadow-[0_14px_28px_rgba(0,0,0,0.55)] select-none`}
      >
        {product.emoji}
      </span>
    </div>
  );
}
